import {
  BadRequestException, ConflictException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma.service';

const userSelect = { id: true, fullName: true, email: true, reportingCurrency: true, createdAt: true } as const;
const sha = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(input: { fullName: string; email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email hii tayari imesajiliwa.');
    const user = await this.prisma.user.create({
      data: { fullName: input.fullName.trim(), email, passwordHash: await hash(input.password, 12) },
      select: userSelect,
    });
    return { user, ...(await this.createSession(user.id, user.email)) };
  }

  async login(emailInput: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: emailInput.trim().toLowerCase() } });
    if (!user || !(await compare(password, user.passwordHash))) throw new UnauthorizedException('Email au password si sahihi.');
    return { user: { id:user.id, fullName:user.fullName, email:user.email, reportingCurrency:user.reportingCurrency, createdAt:user.createdAt }, ...(await this.createSession(user.id,user.email)) };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException('Session imeisha. Tafadhali ingia tena.');
    const session = await this.prisma.userSession.findFirst({ where: { refreshTokenHash: sha(refreshToken), revokedAt: null, expiresAt: { gt: new Date() } }, include: { user: true } });
    if (!session) throw new UnauthorizedException('Session si halali. Tafadhali ingia tena.');
    const next = randomBytes(48).toString('hex');
    await this.prisma.$transaction([
      this.prisma.userSession.update({ where: { id: session.id }, data: { revokedAt: new Date() } }),
      this.prisma.userSession.create({ data: { userId: session.userId, refreshTokenHash: sha(next), expiresAt: new Date(Date.now()+30*24*60*60*1000) } }),
    ]);
    return { accessToken: await this.jwt.signAsync({ sub: session.user.id, email: session.user.email }), refreshToken: next, user: { id:session.user.id, fullName:session.user.fullName, email:session.user.email, reportingCurrency:session.user.reportingCurrency, createdAt:session.user.createdAt } };
  }

  async logout(refreshToken?: string) {
    if (refreshToken) await this.prisma.userSession.updateMany({ where: { refreshTokenHash: sha(refreshToken), revokedAt: null }, data: { revokedAt: new Date() } });
    return { success: true };
  }

  async logoutAll(userId: string) {
    await this.prisma.userSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    return { success: true };
  }

  async profile(userId: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id:userId }, select:userSelect });
  }

  async updateProfile(userId: string, input: { fullName?: string; email?: string; reportingCurrency?: string }) {
    const data: any = {};
    if (input.fullName !== undefined) data.fullName = input.fullName.trim();
    if (input.email !== undefined) data.email = input.email.trim().toLowerCase();
    if (input.reportingCurrency !== undefined) data.reportingCurrency = input.reportingCurrency;
    try { return await this.prisma.user.update({ where:{id:userId}, data, select:userSelect }); }
    catch (e:any) { if (e?.code === 'P2002') throw new ConflictException('Email hiyo inatumika na akaunti nyingine.'); throw e; }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where:{id:userId} });
    if (!(await compare(currentPassword,user.passwordHash))) throw new UnauthorizedException('Password ya sasa si sahihi.');
    await this.prisma.user.update({ where:{id:userId}, data:{passwordHash:await hash(newPassword,12)} });
    await this.logoutAll(userId);
    return { success:true, message:'Password imebadilishwa. Tafadhali ingia tena kwenye vifaa vyako.' };
  }

  async requestPasswordReset(emailInput: string) {
    const email=emailInput.trim().toLowerCase();
    const user=await this.prisma.user.findUnique({where:{email}});
    // Do not reveal whether an email is registered.
    if (!user) return { success:true, message:'Kama email imesajiliwa, utapokea maelekezo ya kurejesha password.' };
    const token=randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({data:{userId:user.id,tokenHash:sha(token),expiresAt:new Date(Date.now()+20*60*1000)}});
    // Token is returned only for local development. Production must deliver it through verified email.
    return { success:true, resetToken:token, message:'Token ya majaribio imetengenezwa. Katika production itatumwa kwa email.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const record=await this.prisma.passwordResetToken.findUnique({where:{tokenHash:sha(token)}});
    if (!record || record.usedAt || record.expiresAt < new Date()) throw new BadRequestException('Reset token si sahihi au muda wake umeisha.');
    await this.prisma.$transaction([
      this.prisma.user.update({where:{id:record.userId},data:{passwordHash:await hash(newPassword,12)}}),
      this.prisma.passwordResetToken.update({where:{id:record.id},data:{usedAt:new Date()}}),
      this.prisma.userSession.updateMany({where:{userId:record.userId,revokedAt:null},data:{revokedAt:new Date()}}),
    ]);
    return {success:true,message:'Password mpya imehifadhiwa. Ingia tena.'};
  }

  private async createSession(userId:string,email:string) {
    const refreshToken=randomBytes(48).toString('hex');
    await this.prisma.userSession.create({data:{userId,refreshTokenHash:sha(refreshToken),expiresAt:new Date(Date.now()+30*24*60*60*1000)}});
    return {accessToken:await this.jwt.signAsync({sub:userId,email}),refreshToken};
  }
}
