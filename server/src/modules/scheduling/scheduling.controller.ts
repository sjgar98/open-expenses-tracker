import { Controller, Post, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { ScheduledSyncResult, SchedulingService } from './scheduling.service';

@Controller('scheduling')
@UseGuards(ProtectedAuthGuard)
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Post('sync')
  async syncScheduledEvents(@CurrentUser() user: LoggedUser): Promise<ScheduledSyncResult> {
    return this.schedulingService.syncUser(user);
  }
}
