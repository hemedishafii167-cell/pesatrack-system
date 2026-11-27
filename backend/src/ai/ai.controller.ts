import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { AiChatDto } from './dto/chat.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Get('status') status() { return this.ai.status(); }

  @Post('chat') chat(@Req() req: any, @Body() body: AiChatDto) {
    return this.ai.chat(req.user.sub, body);
  }
}
