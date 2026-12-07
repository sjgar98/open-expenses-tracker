import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity()
export class LoginAttempt {
  @PrimaryColumn({ type: 'char', length: 64 })
  key: string;

  @Column({ type: 'int' })
  failures: number;

  @Index('IDX_login_attempt_expiresAt')
  @Column({ type: 'datetime', precision: 3 })
  expiresAt: Date;
}
