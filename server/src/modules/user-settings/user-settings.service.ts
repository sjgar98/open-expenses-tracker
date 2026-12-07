import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserSettingsDto } from 'src/dto/user-settings.dto';
import { UserSettings } from 'src/entities/user-settings.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { InvalidCurrentPasswordException, PasswordChangeLockedException } from 'src/exceptions/auth.exceptions';
import { passwordChangeAttemptScopes } from 'src/utils/login-attempt.utils';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { AuthService } from '../auth/auth.service';
import { LoginAttemptsService } from '../login-attempts/login-attempts.service';

@Injectable()
export class UserSettingsService {
  constructor(
    @InjectRepository(UserSettings)
    private readonly userSettingsRepository: Repository<UserSettings>,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly loginAttemptsService: LoginAttemptsService
  ) {}

  async getUserSettings(user: LoggedUser): Promise<UserSettings> {
    return (await this.userSettingsRepository.findOne({
      where: { user: { uuid: user.uuid } },
    }))!;
  }

  async updateUserSettings(
    user: LoggedUser,
    settingsDto: UserSettingsDto
  ): Promise<UserSettings & { access_token?: string }> {
    const { currentPassword, newPassword, displayCurrency, showDeletedOptions } = settingsDto;
    const accessToken =
      currentPassword && newPassword ? await this.changePassword(user, currentPassword, newPassword) : undefined;
    const userSettings = await this.getUserSettings(user);
    Object.assign(userSettings, { displayCurrency, showDeletedOptions });
    const savedSettings = await this.userSettingsRepository.save(userSettings);
    return accessToken ? { ...savedSettings, access_token: accessToken } : savedSettings;
  }

  private async changePassword(user: LoggedUser, currentPassword: string, newPassword: string): Promise<string> {
    const scopes = passwordChangeAttemptScopes(user.uuid);
    const reservation = await this.loginAttemptsService.reserve(scopes);
    if (reservation.isLocked) throw new PasswordChangeLockedException(reservation.retryAfterSeconds);
    let updatedUser: LoggedUser;
    try {
      updatedUser = await this.usersService.changePassword(user.uuid, currentPassword, newPassword);
    } catch (error) {
      if (error instanceof InvalidCurrentPasswordException && reservation.reachedLimit) {
        throw new PasswordChangeLockedException(reservation.retryAfterSeconds);
      }
      throw error;
    }
    await this.loginAttemptsService.clear(scopes);
    const { access_token } = await this.authService.login(updatedUser);
    return access_token;
  }
}
