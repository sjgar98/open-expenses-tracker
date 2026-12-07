import { IsAlphanumeric, IsEmail, IsEmpty, IsNotEmpty, IsOptional, IsString, IsStrongPassword, MaxLength, ValidateIf, } from 'class-validator';

export const STRONG_PASSWORD_OPTIONS = {
  minLength: 8,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 1,
};

export const USERNAME_MAX_LENGTH = 64;
export const PASSWORD_MAX_LENGTH = 256;

export class SignInDto {
  @IsString({ message: 'login.errors.invalidCredentials' })
  @MaxLength(USERNAME_MAX_LENGTH, { message: 'login.errors.invalidCredentials' })
  @IsAlphanumeric(undefined, { message: 'login.errors.invalidCredentials' })
  username: string;

  @IsString({ message: 'login.errors.invalidCredentials' })
  @IsNotEmpty({ message: 'login.errors.invalidCredentials' })
  @MaxLength(PASSWORD_MAX_LENGTH, { message: 'login.errors.invalidCredentials' })
  password: string;
}

export class SignUpDto {
  @MaxLength(USERNAME_MAX_LENGTH, { message: 'register.errors.usernameTooLong' })
  @IsAlphanumeric(undefined, { message: 'register.errors.usernameAlphanumeric' })
  username: string;

  @MaxLength(PASSWORD_MAX_LENGTH, { message: 'register.errors.passwordTooLong' })
  @IsStrongPassword(STRONG_PASSWORD_OPTIONS, { message: 'register.errors.passwordComposition' })
  password: string;

  @ValidateIf((o) => o.password !== o.repeatPassword)
  @IsNotEmpty()
  @IsEmpty({ message: 'register.errors.passwordMismatch' })
  repeatPassword: string;

  @IsOptional()
  @IsEmail(undefined, { message: 'register.errors.emailInvalid' })
  email?: string;
}
