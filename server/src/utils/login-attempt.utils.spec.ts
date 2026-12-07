import { AttemptReservation, LOGIN_NETWORK_LIMIT, LOGIN_USERNAME_LIMIT, attemptKey, loginAttemptScopes, } from './login-attempt.utils';

describe('login attempt utils', () => {
  const now = new Date('2026-12-07T12:00:00Z');
  const inMinutes = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

  describe('loginAttemptScopes', () => {
    it('keys usernames case-insensitively', () => {
      expect(loginAttemptScopes('Redeven', '10.0.0.1')).toEqual(loginAttemptScopes('REDEVEN', '10.0.0.1'));
    });

    it('separates networks but shares the username scope', () => {
      const [networkA, usernameA] = loginAttemptScopes('alice', '10.0.0.1');
      const [networkB, usernameB] = loginAttemptScopes('alice', '10.0.0.2');
      expect(networkA.key).not.toBe(networkB.key);
      expect(usernameA.key).toBe(usernameB.key);
    });

    it('produces fixed-size keys', () => {
      expect(attemptKey('scope', 'a'.repeat(10_000))).toHaveLength(64);
    });

    it('does not let parts collide across boundaries', () => {
      expect(attemptKey('s', 'ab', 'c')).not.toBe(attemptKey('s', 'a', 'bc'));
    });
  });

  describe('AttemptReservation', () => {
    it('allows attempts up to the limit', () => {
      const reservation = new AttemptReservation(
        [{ limit: LOGIN_NETWORK_LIMIT, failures: LOGIN_NETWORK_LIMIT.maxFailures - 1, expiresAt: inMinutes(10) }],
        now
      );
      expect(reservation.isLocked).toBe(false);
      expect(reservation.reachedLimit).toBe(false);
    });

    it('reports the last allowed attempt as reaching the limit', () => {
      const reservation = new AttemptReservation(
        [{ limit: LOGIN_NETWORK_LIMIT, failures: LOGIN_NETWORK_LIMIT.maxFailures, expiresAt: inMinutes(10) }],
        now
      );
      expect(reservation.isLocked).toBe(false);
      expect(reservation.reachedLimit).toBe(true);
      expect(reservation.retryAfterSeconds).toBe(600);
    });

    it('locks past the limit in any scope and uses the latest expiry', () => {
      const reservation = new AttemptReservation(
        [
          { limit: LOGIN_NETWORK_LIMIT, failures: LOGIN_NETWORK_LIMIT.maxFailures + 1, expiresAt: inMinutes(5) },
          { limit: LOGIN_USERNAME_LIMIT, failures: LOGIN_USERNAME_LIMIT.maxFailures + 1, expiresAt: inMinutes(40) },
        ],
        now
      );
      expect(reservation.isLocked).toBe(true);
      expect(reservation.retryAfterSeconds).toBe(2400);
    });

    it('never reports less than one second', () => {
      const reservation = new AttemptReservation(
        [{ limit: LOGIN_NETWORK_LIMIT, failures: LOGIN_NETWORK_LIMIT.maxFailures + 1, expiresAt: now }],
        now
      );
      expect(reservation.retryAfterSeconds).toBe(1);
    });
  });
});
