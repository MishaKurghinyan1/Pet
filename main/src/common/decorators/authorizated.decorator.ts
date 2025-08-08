import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { User } from '@prisma/client';
import { type Request } from 'express';

export const Authorizated = createParamDecorator(
  (data: keyof User, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest() as Request & { user: User };
    const user = request.user;
    return data ? user[data] : user;
  },
);