import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import type { Request } from 'express';
import type { Auth, SessionData } from './auth.instance';
import { AUTH_INSTANCE } from './auth.tokens';
import { IS_PUBLIC_KEY } from './decorators';

export interface AuthenticatedRequest extends Request {
  user: SessionData['user'];
  session: SessionData['session'];
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH_INSTANCE) private readonly auth: Auth,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const session = await this.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    
    if (!session) {
      console.error('[AuthGuard] Authentication failed. Headers:', JSON.stringify(request.headers, null, 2));
      throw new UnauthorizedException('Authentication required');
    }

    request.user = session.user;
    request.session = session.session;
    return true;
  }
}
