import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';
import { User } from '../user/entities/user.entity';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { Tokens } from './interfaces/tokens.interface';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(user: User): Promise<Tokens> {
    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
      expiresIn: `${this.configService.getOrThrow<number>('jwt.refreshAgeSeconds')}s`,
    });

    return { accessToken, refreshToken };
  }

  async findTokenByUserId(userId: string) {
    return this.refreshTokenRepository.findOne({
      where: { user: { id: userId } },
    });
  }

  async saveRefreshTokenWithTransaction(
    userId: string,
    refreshToken: string,
    manager: EntityManager,
  ) {
    const existingToken = await manager.findOne(RefreshToken, {
      where: { user: { id: userId } },
    });

    if (existingToken) {
      await manager.update(RefreshToken, existingToken.id, { refreshToken });
    } else {
      await manager.save(RefreshToken, {
        refreshToken,
        user: { id: userId },
      });
    }
  }

  async saveRefreshToken(userId: string, refreshToken: string) {
    const existingToken = await this.findTokenByUserId(userId);

    if (existingToken) {
      await this.refreshTokenRepository.update(existingToken.id, {
        refreshToken,
      });
    } else {
      await this.refreshTokenRepository.save({
        refreshToken,
        user: { id: userId },
      });
    }
  }

  async removeRefreshToken(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.delete({ refreshToken });
  }

  async refreshTokens(refreshToken: string) {
    let userData: JwtPayload;

    try {
      userData = this.jwtService.verify(refreshToken, {
        secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
      }) as JwtPayload;
    } catch (e) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    const tokenFromDb = await this.refreshTokenRepository.findOne({
      where: { refreshToken },
    });

    if (!userData || !tokenFromDb) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    const user = {
      id: userData.id,
      email: userData.email,
      role: userData.role,
    } as User;
    const tokens = await this.generateTokens(user);

    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  validateAccessToken(token: string): JwtPayload {
    return this.jwtService.verify(token) as JwtPayload;
  }
}
