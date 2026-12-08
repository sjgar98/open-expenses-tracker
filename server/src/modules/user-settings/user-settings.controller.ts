import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { UserSettingsService } from './user-settings.service';
import { UserSettingsDto } from 'src/dto/user-settings.dto';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { Throttle } from '@nestjs/throttler';

@Controller('user-settings')
@UseGuards(ProtectedAuthGuard)
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @Get()
  async getUserSettings(@CurrentUser() user: LoggedUser) {
    return this.userSettingsService.getUserSettings(user);
  }

  @Put()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async updateUserSettings(@CurrentUser() user: LoggedUser, @Body() settingsDto: UserSettingsDto) {
    return this.userSettingsService.updateUserSettings(user, settingsDto);
  }
}
