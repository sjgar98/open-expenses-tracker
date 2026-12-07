import { Column, Entity, Index, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { UserSettings } from './user-settings.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @Index('IDX_user_username', { unique: true })
  @Column({ type: 'varchar', length: 64, charset: 'utf8mb4', collation: 'utf8mb4_general_ci' })
  username: string;

  @Column({ type: 'text', nullable: true })
  email?: string;

  @Column({ type: 'boolean', default: false })
  isAdmin: boolean;

  @Column({ type: 'text' })
  passwordHash: string;

  @Column({ type: 'int', default: 0 })
  tokenVersion: number;

  @OneToOne(() => UserSettings, (settings) => settings.user, { nullable: false, cascade: true })
  @JoinColumn()
  settings: UserSettings;
}

export interface LoggedUser extends Omit<User, 'passwordHash'> {}
