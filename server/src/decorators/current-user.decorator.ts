import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { LoggedUser } from 'src/entities/user.entity';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): LoggedUser => context.switchToHttp().getRequest().user
);
