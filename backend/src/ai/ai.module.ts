import { getJwtSecret } from '../auth/jwt-secret';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [JwtModule.register({ secret: getJwtSecret() })],
  controllers: [AiController],
  providers: [AiService, JwtAuthGuard],
})
export class AiModule {}
