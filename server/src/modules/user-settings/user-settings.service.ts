import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSettingsDto } from 'src/dto/user-settings.dto';
import { UserSettings } from 'src/entities/user-settings.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';

@Injectable()
export class UserSettingsService {
  constructor(
    @InjectRepository(UserSettings)
    private readonly userSettingsRepository: Repository<UserSettings>,
    private readonly usersService: UsersService
  ) {}

  async getUserSettings(user: LoggedUser): Promise<UserSettings> {
    return (await this.userSettingsRepository.findOne({
      where: { user: { uuid: user.uuid } },
    }))!;
  }

  async updateUserSettings(user: LoggedUser, settingsDto: UserSettingsDto): Promise<UserSettings> {
    const { currentPassword, newPassword, displayCurrency, showDeletedOptions } = settingsDto;
    if (currentPassword && newPassword) {
      await this.usersService.changePassword(user.uuid, currentPassword, newPassword);
    }
    const userSettings = await this.getUserSettings(user);
    Object.assign(userSettings, { displayCurrency, showDeletedOptions });
    return this.userSettingsRepository.save(userSettings);
  }
}
