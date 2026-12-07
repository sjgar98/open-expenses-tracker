import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { compare, getRounds, hash } from 'bcrypt';
import { UserSettings } from 'src/entities/user-settings.entity';
import { LoggedUser, User } from 'src/entities/user.entity';
import { InvalidCurrentPasswordException, UserEmailTakenException, UserNameTakenException, } from 'src/exceptions/auth.exceptions';
import { NewUserBody } from 'src/types/users';
import { QueryFailedError, Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService
  ) {}

  private get bcryptRounds(): number {
    return this.configService.get<number>('BCRYPT_ROUNDS')!;
  }

  async findUserByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { username } });
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findUserByUUID(uuid: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { uuid }, relations: { settings: true } });
  }

  async saveNewUser(newUserBody: NewUserBody): Promise<User> {
    const existingUserName = await this.findUserByUsername(newUserBody.username);
    if (existingUserName) throw new UserNameTakenException();
    if (newUserBody.email) {
      const existingUserEmail = await this.findUserByEmail(newUserBody.email);
      if (existingUserEmail) throw new UserEmailTakenException();
    }
    const isFirstUser = (await this.userRepository.count()) === 0;
    const newUser = this.userRepository.create({
      username: newUserBody.username,
      passwordHash: await hash(newUserBody.password, this.bcryptRounds),
      email: newUserBody.email,
      isAdmin: isFirstUser || newUserBody.isAdmin,
      settings: new UserSettings(),
    });
    try {
      return await this.userRepository.save(newUser);
    } catch (error) {
      if (isDuplicateEntryError(error)) throw new UserNameTakenException();
      throw error;
    }
  }

  async rehashPasswordIfOutdated(user: User, password: string): Promise<void> {
    if (getRounds(user.passwordHash) === this.bcryptRounds) return;
    user.passwordHash = await hash(password, this.bcryptRounds);
    await this.userRepository.save(user);
  }

  async changePassword(uuid: string, currentPassword: string, newPassword: string): Promise<LoggedUser> {
    const user = await this.userRepository.findOneOrFail({ where: { uuid } });
    const matches = await compare(currentPassword, user.passwordHash);
    if (!matches) throw new InvalidCurrentPasswordException();
    user.passwordHash = await hash(newPassword, this.bcryptRounds);
    user.tokenVersion += 1;
    const { passwordHash, ...result } = await this.userRepository.save(user);
    return result;
  }
}

function isDuplicateEntryError(error: unknown): boolean {
  return error instanceof QueryFailedError && (error.driverError as { code?: string })?.code === 'ER_DUP_ENTRY';
}
