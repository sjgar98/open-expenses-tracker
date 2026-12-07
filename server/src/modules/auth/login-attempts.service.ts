import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { AccountLockedException } from 'src/exceptions/auth.exceptions';
import { LoginAttemptTracker } from 'src/utils/login-attempt.tracker';

@Injectable()
export class LoginAttemptsService {
  private readonly tracker = new LoginAttemptTracker();

  assertNotLocked(username: string): void {
    const seconds = this.tracker.lockedForSeconds(username);
    if (seconds !== null) throw new AccountLockedException(seconds);
  }

  recordFailure(username: string): void {
    this.tracker.recordFailure(username);
  }

  recordSuccess(username: string): void {
    this.tracker.recordSuccess(username);
  }

  @Interval(60000)
  removeExpired(): void {
    this.tracker.removeExpired();
  }
}
