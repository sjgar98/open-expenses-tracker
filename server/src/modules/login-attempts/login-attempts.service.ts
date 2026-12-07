import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Interval } from '@nestjs/schedule';
import { In, LessThanOrEqual, Repository } from 'typeorm';
import { LoginAttempt } from 'src/entities/login-attempt.entity';
import { AttemptReservation, AttemptScope, AttemptState } from 'src/utils/login-attempt.utils';

@Injectable()
export class LoginAttemptsService {
  constructor(
    @InjectRepository(LoginAttempt)
    private readonly loginAttemptRepository: Repository<LoginAttempt>
  ) {}

  /** Counts the attempt as a failure before it is verified, so parallel attempts cannot exceed the limit. */
  async reserve(scopes: AttemptScope[]): Promise<AttemptReservation> {
    const now = new Date();
    const states = await Promise.all(scopes.map((scope) => this.reserveScope(scope, now)));
    return new AttemptReservation(states, now);
  }

  async clear(scopes: AttemptScope[]): Promise<void> {
    await this.loginAttemptRepository.delete({ key: In(scopes.map((scope) => scope.key)) });
  }

  @Interval(60000)
  async removeExpired(): Promise<void> {
    await this.loginAttemptRepository.delete({ expiresAt: LessThanOrEqual(new Date()) });
  }

  // Each assignment reads only its own column (failures goes first so it sees the old expiresAt),
  // which keeps the upsert correct whether or not SIMULTANEOUS_ASSIGNMENT is enabled.
  private async reserveScope({ key, limit }: AttemptScope, now: Date): Promise<AttemptState> {
    const windowEnd = new Date(now.getTime() + limit.windowMs);
    await this.loginAttemptRepository.query(
      `INSERT INTO \`login_attempt\` (\`key\`, \`failures\`, \`expiresAt\`) VALUES (?, 1, ?)
       ON DUPLICATE KEY UPDATE
         \`failures\` = IF(\`expiresAt\` <= ?, 1, \`failures\` + 1),
         \`expiresAt\` = IF(\`expiresAt\` <= ?, ?, \`expiresAt\`)`,
      [key, windowEnd, now, now, windowEnd]
    );
    const { failures, expiresAt } = await this.loginAttemptRepository.findOneByOrFail({ key });
    return { limit, failures, expiresAt };
  }
}
