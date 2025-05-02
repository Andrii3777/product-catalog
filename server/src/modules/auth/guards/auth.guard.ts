import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from '../token.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const accessToken = request.cookies?.accessToken;

    if (!accessToken) {
      throw new UnauthorizedException('Unauthorized. No token is found');
    }

    try {
      const userData = this.tokenService.validateAccessToken(accessToken);
      request.user = userData;
      return true;
    } catch (e) {
      throw new UnauthorizedException('Unauthorized. Token is invalid');
    }
  }
}
