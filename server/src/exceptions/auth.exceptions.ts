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

export class AccountLockedException extends HttpException {
  constructor(retryAfterSeconds: number) {
    super(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message: 'login.errors.accountLocked',
        retryAfter: retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS
    );
  }
}
