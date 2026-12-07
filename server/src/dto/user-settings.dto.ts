import { IsBoolean, IsISO4217CurrencyCode, IsNotEmpty, IsString, IsStrongPassword, MaxLength, ValidateBy, ValidateIf, } from 'class-validator';
import { PASSWORD_MAX_LENGTH, STRONG_PASSWORD_OPTIONS } from './auth.dto';

const isChangingPassword = (o: UserSettingsDto) => !!(o.currentPassword || o.newPassword || o.repeatPassword);

export class UserSettingsDto {
  @IsISO4217CurrencyCode()
  displayCurrency: string;

  @IsBoolean()
  showDeletedOptions: boolean;

  @ValidateIf(isChangingPassword)
  @MaxLength(PASSWORD_MAX_LENGTH, { message: 'settings.errors.invalidCurrentPassword' })
  @IsString({ message: 'settings.errors.invalidCurrentPassword' })
  @IsNotEmpty({ message: 'settings.errors.passwordFieldsRequired' })
  currentPassword?: string;

  @ValidateIf(isChangingPassword)
  @MaxLength(PASSWORD_MAX_LENGTH, { message: 'register.errors.passwordTooLong' })
  @IsStrongPassword(STRONG_PASSWORD_OPTIONS, { message: 'register.errors.passwordComposition' })
  @IsNotEmpty({ message: 'settings.errors.passwordFieldsRequired' })
  newPassword?: string;

  @ValidateIf(isChangingPassword)
  @ValidateBy(
    {
      name: 'matchesNewPassword',
      validator: { validate: (value, args) => value === (args?.object as UserSettingsDto).newPassword },
    },
    { message: 'register.errors.passwordMismatch' }
  )
  @IsNotEmpty({ message: 'settings.errors.passwordFieldsRequired' })
  repeatPassword?: string;
}
