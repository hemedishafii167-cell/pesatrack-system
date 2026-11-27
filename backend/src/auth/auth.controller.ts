import { Body, Controller, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { IsEmail, IsIn, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';

class RefreshDto { @IsString() refreshToken!: string; }
class LogoutDto { @IsOptional() @IsString() refreshToken?: string; }
class ProfileDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(120) fullName?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsIn(['TZS','USD','EUR','GBP','KES','UGX','ZAR']) reportingCurrency?: string;
}
class ChangePasswordDto {
  @IsString() currentPassword!: string;
  @IsString() @MinLength(10) newPassword!: string;
}
class ForgotPasswordDto { @IsEmail() email!: string; }
class ResetPasswordDto { @IsString() token!: string; @IsString() @MinLength(10) newPassword!: string; }

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') register(@Body() body: RegisterDto) { return this.auth.register(body); }
  @Post('login') login(@Body() body: LoginDto) { return this.auth.login(body.email, body.password); }
  @Post('refresh') refresh(@Body() body: RefreshDto) { return this.auth.refresh(body.refreshToken); }
  @Post('logout') logout(@Body() body: LogoutDto) { return this.auth.logout(body.refreshToken); }
  @Post('forgot-password') forgot(@Body() body: ForgotPasswordDto) { return this.auth.requestPasswordReset(body.email); }
  @Post('reset-password') reset(@Body() body: ResetPasswordDto) { return this.auth.resetPassword(body.token,body.newPassword); }
  @UseGuards(JwtAuthGuard)
  @Get('me') me(@Req() req: any) { return this.auth.profile(req.user.sub); }
  @UseGuards(JwtAuthGuard)
  @Put('me') update(@Req() req: any,@Body() body: ProfileDto) { return this.auth.updateProfile(req.user.sub,body); }
  @UseGuards(JwtAuthGuard)
  @Post('change-password') changePassword(@Req() req:any,@Body() body:ChangePasswordDto) { return this.auth.changePassword(req.user.sub,body.currentPassword,body.newPassword); }
  @UseGuards(JwtAuthGuard)
  @Post('logout-all') logoutAll(@Req() req:any) { return this.auth.logoutAll(req.user.sub); }
}
