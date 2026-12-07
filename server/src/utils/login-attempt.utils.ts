import { createHash } from 'crypto';

export interface AttemptLimit {
  maxFailures: number;
  windowMs: number;
}

export interface AttemptScope {
  key: string;
  limit: AttemptLimit;
}

export interface AttemptState {
  limit: AttemptLimit;
  failures: number;
  expiresAt: Date;
}

export const LOGIN_NETWORK_LIMIT: AttemptLimit = { maxFailures: 5, windowMs: 15 * 60 * 1000 };
export const LOGIN_USERNAME_LIMIT: AttemptLimit = { maxFailures: 50, windowMs: 60 * 60 * 1000 };
export const PASSWORD_CHANGE_LIMIT: AttemptLimit = { maxFailures: 5, windowMs: 15 * 60 * 1000 };

export function attemptKey(scope: string, ...parts: string[]): string {
  return createHash('sha256')
    .update([scope, ...parts].join('\0'))
    .digest('hex');
}

export function loginAttemptScopes(username: string, clientNetwork: string): AttemptScope[] {
  const normalizedUsername = username.toLowerCase();
  return [
    { key: attemptKey('login-network', normalizedUsername, clientNetwork), limit: LOGIN_NETWORK_LIMIT },
    { key: attemptKey('login-username', normalizedUsername), limit: LOGIN_USERNAME_LIMIT },
  ];
}

export function passwordChangeAttemptScopes(userUuid: string): AttemptScope[] {
  return [{ key: attemptKey('password-change', userUuid), limit: PASSWORD_CHANGE_LIMIT }];
}

export class AttemptReservation {
  constructor(
    private readonly states: AttemptState[],
    private readonly now: Date
  ) {}

  get isLocked(): boolean {
    return this.states.some((state) => state.failures > state.limit.maxFailures);
  }

  get reachedLimit(): boolean {
    return this.limitedStates.length > 0;
  }

  get retryAfterSeconds(): number {
    const latestExpiry = Math.max(...this.limitedStates.map((state) => state.expiresAt.getTime()));
    return Math.max(1, Math.ceil((latestExpiry - this.now.getTime()) / 1000));
  }

  private get limitedStates(): AttemptState[] {
    return this.states.filter((state) => state.failures >= state.limit.maxFailures);
  }
}
