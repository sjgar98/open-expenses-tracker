import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { AuthService } from '../auth.service';
import { LoggedUser } from 'src/entities/user.entity';
import { SignInDto } from 'src/dto/auth.dto';
import { InvalidCredentialsException } from 'src/exceptions/auth.exceptions';
import { toClientNetwork } from 'src/utils/client-network.utils';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ passReqToCallback: true });
  }

  // Guards run before the ValidationPipe, so the credentials are validated here.
  async validate(req: Request, username: unknown, password: unknown): Promise<LoggedUser> {
    const credentials = plainToInstance(SignInDto, { username, password });
    if (validateSync(credentials).length > 0) throw new InvalidCredentialsException();
    return this.authService.validateUser(credentials.username, credentials.password, toClientNetwork(req.ip));
  }
}
