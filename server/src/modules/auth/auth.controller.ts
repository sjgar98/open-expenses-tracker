import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { LocalAuthGuard } from './guards/local.guard';
import { AuthService } from './auth.service';
import { SignInDto, SignUpDto } from 'src/dto/auth.dto';
import { ProtectedAuthGuard } from './guards/protected.guard';
import { AdminGuard } from './guards/admin.guard';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Throttle({ default: { limit: 20, ttl: 300000 } })
  @Post('login')
  async login(@CurrentUser() user: LoggedUser, @Body() body: SignInDto) {
    return this.authService.login(user);
  }

  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  @Post('register')
  async register(@Body() body: SignUpDto) {
    return this.authService.register(body);
  }

  @Post('request-api-key')
  @UseGuards(ProtectedAuthGuard, AdminGuard)
  async requestApiKey(@CurrentUser() user: LoggedUser) {
    return this.authService.requestApiKey(user);
  }
}
