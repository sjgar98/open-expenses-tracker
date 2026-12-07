import { Module } from '@nestjs/common';
import { UserSettingsController } from './user-settings.controller';
import { UserSettingsService } from './user-settings.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSettings } from 'src/entities/user-settings.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { LoginAttemptsModule } from '../login-attempts/login-attempts.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserSettings]), UsersModule, AuthModule, LoginAttemptsModule],
  controllers: [UserSettingsController],
  providers: [UserSettingsService],
})
export class UserSettingsModule {}
