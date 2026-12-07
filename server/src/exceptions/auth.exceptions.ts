import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidCredentialsException extends HttpException {
  constructor() {
    super('login.errors.invalidCredentials', HttpStatus.UNAUTHORIZED);
  }
}

export class UserNameTakenException extends HttpException {
  constructor() {
    super('register.errors.usernameTaken', HttpStatus.BAD_REQUEST);
  }
}

export class UserEmailTakenException extends HttpException {
  constructor() {
    super('register.errors.emailTaken', HttpStatus.BAD_REQUEST);
  }
}

export class InvalidCurrentPasswordException extends HttpException {
  constructor() {
    super('settings.errors.invalidCurrentPassword', HttpStatus.BAD_REQUEST);
  }
}

class AttemptsLockedException extends HttpException {
  constructor(message: string, retryAfterSeconds: number) {
    super(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message,
        retryAfter: retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS
    );
  }
}

export class AccountLockedException extends AttemptsLockedException {
  constructor(retryAfterSeconds: number) {
    super('login.errors.accountLocked', retryAfterSeconds);
  }
}

export class PasswordChangeLockedException extends AttemptsLockedException {
  constructor(retryAfterSeconds: number) {
    super('settings.errors.passwordChangeLocked', retryAfterSeconds);
  }
}
