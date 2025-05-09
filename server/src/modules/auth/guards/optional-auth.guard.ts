import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from '../token.service';

/**
 * This guard will allow the request to pass through even if the access token is invalid.
 * It's used for routes that don't require authentication but still want to get the user data if available.
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const accessToken = request.cookies?.accessToken;

    if (!accessToken) {
      return true;
    }

    try {
      const userData = this.tokenService.validateAccessToken(accessToken);
      request.user = userData;
      return true;
    } catch (e) {
      return true;
    }
  }
}
