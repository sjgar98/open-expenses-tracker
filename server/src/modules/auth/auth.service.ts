import { Injectable, OnModuleInit } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { compare, hash } from 'bcrypt';
import { randomBytes } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoggedUser } from 'src/entities/user.entity';
import { SignUpDto } from 'src/dto/auth.dto';
import { AccountLockedException, InvalidCredentialsException } from 'src/exceptions/auth.exceptions';
import { ApiKeysService } from '../api-keys/api-keys.service';
import { LoginAttemptsService } from '../login-attempts/login-attempts.service';
import { loginAttemptScopes } from 'src/utils/login-attempt.utils';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private usersService: UsersService,
    private apiKeysService: ApiKeysService,
    private jwtService: JwtService,
    private loginAttemptsService: LoginAttemptsService,
    private configService: ConfigService
  ) {}

  private dummyHash: string;

  async onModuleInit() {
    this.dummyHash = await hash(
      randomBytes(16).toString('hex'),
      this.configService.getOrThrow<number>('BCRYPT_ROUNDS')
    );
  }

  async login(user: LoggedUser) {
    const payload = { sub: user.uuid, username: user.username, isAdmin: user.isAdmin, ver: user.tokenVersion };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(signUpDto: SignUpDto) {
    const savedNewUser = await this.usersService.saveNewUser({
      username: signUpDto.username,
      password: signUpDto.password,
      email: signUpDto.email,
      isAdmin: false,
    });
    return this.login(savedNewUser);
  }

  async requestApiKey(user: LoggedUser): Promise<string> {
    const { uuid } = await this.apiKeysService.createApiKey(user);
    return uuid;
  }

  async validateUser(username: string, pass: string, clientNetwork: string): Promise<LoggedUser> {
    const scopes = loginAttemptScopes(username, clientNetwork);
    const reservation = await this.loginAttemptsService.reserve(scopes);
    if (reservation.isLocked) throw new AccountLockedException(reservation.retryAfterSeconds);
    const user = await this.usersService.findUserByUsername(username);
    const matches = await compare(pass, user?.passwordHash ?? this.dummyHash);
    if (!user || !matches) {
      if (reservation.reachedLimit) throw new AccountLockedException(reservation.retryAfterSeconds);
      throw new InvalidCredentialsException();
    }
    await this.loginAttemptsService.clear(scopes);
    await this.usersService.rehashPasswordIfOutdated(user, pass);
    const { passwordHash, ...result } = user;
    return result;
  }

  async validateJwtUuid(uuid: string, tokenVersion: number | undefined): Promise<LoggedUser> {
    const user = await this.usersService.findUserByUUID(uuid);
    if (!user || (tokenVersion ?? 0) !== user.tokenVersion) throw new InvalidCredentialsException();
    const { passwordHash, ...result } = user;
    return result;
  }

  async validateApiKey(apiKey: string): Promise<LoggedUser> {
    const apiKeyEntity = await this.apiKeysService.validateApiKey(apiKey);
    if (!apiKeyEntity) {
      throw new InvalidCredentialsException();
    }
    const user = apiKeyEntity.user;
    const { passwordHash, ...result } = user;
    return result;
  }
}
