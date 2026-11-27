import { Controller, Get, Patch, Param, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}
  @Get() list(@Req() req: any) { return this.service.list(req.user.sub); }
  @Get('unread-count') count(@Req() req: any) { return this.service.unreadCount(req.user.sub); }
  @Patch(':id/read') read(@Req() req: any, @Param('id') id: string) { return this.service.markRead(req.user.sub, id); }
  @Patch('read-all') readAll(@Req() req: any) { return this.service.markAllRead(req.user.sub); }
}
