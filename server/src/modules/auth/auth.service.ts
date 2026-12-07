import { Injectable, OnModuleInit } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { compare, hash } from 'bcrypt';
import { randomBytes } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoggedUser } from 'src/entities/user.entity';
import { SignUpDto } from 'src/dto/auth.dto';
import { InvalidCredentialsException } from 'src/exceptions/auth.exceptions';
import { ApiKeysService } from '../api-keys/api-keys.service';
import { LoginAttemptsService } from './login-attempts.service';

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
    const payload = { sub: user.uuid, username: user.username, isAdmin: user.isAdmin };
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
    const payload = { sub: savedNewUser.uuid, username: savedNewUser.username, isAdmin: savedNewUser.isAdmin };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async requestApiKey(user: LoggedUser): Promise<string> {
    const { uuid } = await this.apiKeysService.createApiKey(user);
    return uuid;
  }

  async validateUser(username: string, pass: string): Promise<LoggedUser> {
    this.loginAttemptsService.assertNotLocked(username);
    const user = await this.usersService.findUserByUsername(username);
    const matches = await compare(pass, user?.passwordHash ?? this.dummyHash);
    if (!user || !matches) {
      this.loginAttemptsService.recordFailure(username);
      this.loginAttemptsService.assertNotLocked(username);
      throw new InvalidCredentialsException();
    }
    this.loginAttemptsService.recordSuccess(username);
    await this.usersService.rehashPasswordIfOutdated(user, pass);
    const { passwordHash, ...result } = user;
    return result;
  }

  async validateJwtUuid(uuid: string): Promise<LoggedUser> {
    const user = await this.usersService.findUserByUUID(uuid);
    if (!user) throw new InvalidCredentialsException();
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
