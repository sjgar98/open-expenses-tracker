import { LOCK_DURATION_MS, LoginAttemptTracker, MAX_FAILED_LOGINS } from './login-attempt.tracker';

describe('LoginAttemptTracker', () => {
  let tracker: LoginAttemptTracker;

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-07T12:00:00Z') });
    tracker = new LoginAttemptTracker();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function failTimes(username: string, times: number) {
    for (let i = 0; i < times; i++) tracker.recordFailure(username);
  }

  it('locks after the maximum number of failures', () => {
    failTimes('alice', MAX_FAILED_LOGINS - 1);
    expect(tracker.lockedForSeconds('alice')).toBeNull();
    tracker.recordFailure('alice');
    expect(tracker.lockedForSeconds('alice')).toBe(LOCK_DURATION_MS / 1000);
  });

  it('reports the remaining lock time', () => {
    failTimes('alice', MAX_FAILED_LOGINS);
    jest.advanceTimersByTime(60_000);
    expect(tracker.lockedForSeconds('alice')).toBe(LOCK_DURATION_MS / 1000 - 60);
  });

  it('unlocks and starts a fresh count once the lock expires', () => {
    failTimes('alice', MAX_FAILED_LOGINS);
    jest.advanceTimersByTime(LOCK_DURATION_MS);
    expect(tracker.lockedForSeconds('alice')).toBeNull();
    tracker.recordFailure('alice');
    expect(tracker.lockedForSeconds('alice')).toBeNull();
  });

  it('forgets old failures', () => {
    failTimes('alice', MAX_FAILED_LOGINS - 1);
    jest.advanceTimersByTime(LOCK_DURATION_MS);
    tracker.recordFailure('alice');
    expect(tracker.lockedForSeconds('alice')).toBeNull();
  });

  it('resets the count on success', () => {
    failTimes('alice', MAX_FAILED_LOGINS - 1);
    tracker.recordSuccess('alice');
    tracker.recordFailure('alice');
    expect(tracker.lockedForSeconds('alice')).toBeNull();
  });

  it('treats usernames case-insensitively', () => {
    failTimes('Alice ', MAX_FAILED_LOGINS);
    expect(tracker.lockedForSeconds('alice')).not.toBeNull();
  });
});
