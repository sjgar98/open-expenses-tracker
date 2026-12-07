export const MAX_FAILED_LOGINS = 5;
export const LOCK_DURATION_MS = 15 * 60 * 1000;

interface AttemptRecord {
  failures: number;
  lastFailureAt: number;
  lockedUntil?: number;
}

export class LoginAttemptTracker {
  private readonly attempts = new Map<string, AttemptRecord>();

  lockedForSeconds(username: string): number | null {
    const record = this.getActiveRecord(this.toKey(username));
    if (!record?.lockedUntil) return null;
    return Math.max(1, Math.ceil((record.lockedUntil - Date.now()) / 1000));
  }

  recordFailure(username: string): void {
    const key = this.toKey(username);
    const now = Date.now();
    const record = this.getActiveRecord(key) ?? { failures: 0, lastFailureAt: now };
    record.failures += 1;
    record.lastFailureAt = now;
    if (record.failures >= MAX_FAILED_LOGINS) record.lockedUntil = now + LOCK_DURATION_MS;
    this.attempts.set(key, record);
  }

  recordSuccess(username: string): void {
    this.attempts.delete(this.toKey(username));
  }

  removeExpired(): void {
    for (const [key, record] of this.attempts) {
      if (this.isExpired(record)) this.attempts.delete(key);
    }
  }

  private getActiveRecord(key: string): AttemptRecord | undefined {
    const record = this.attempts.get(key);
    if (record && this.isExpired(record)) {
      this.attempts.delete(key);
      return undefined;
    }
    return record;
  }

  private isExpired(record: AttemptRecord): boolean {
    const expiresAt = record.lockedUntil ?? record.lastFailureAt + LOCK_DURATION_MS;
    return expiresAt <= Date.now();
  }

  private toKey(username: string): string {
    return username.trim().toLowerCase();
  }
}
