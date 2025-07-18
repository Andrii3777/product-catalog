import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { TokenService } from './token.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
  ) {}

  async signup(signupDto: SignupDto) {
    return this.userService.transaction(async (manager) => {
      const { email, password, name } = signupDto;

      const existingUser = await this.userService.getUserByEmail(
        email,
        manager,
      );
      if (existingUser) {
        throw new BadRequestException('That email is already in use');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await this.userService.createUserWithTransaction(
        {
          email,
          name,
          passwordHash: hashedPassword,
        },
        manager,
      );

      const tokens = await this.tokenService.generateTokens(newUser);
      await this.tokenService.saveRefreshTokenWithTransaction(
        newUser.id,
        tokens.refreshToken,
        manager,
      );

      return {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    });
  }

  async login(loginDto: LoginDto) {
    return this.userService.transaction(async (manager) => {
      const { email, password } = loginDto;

      const user = await this.userService.getUserByEmail(email, manager);

      if (!user) {
        throw new UnauthorizedException('Email or password is incorrect');
      }

      const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordMatch) {
        throw new UnauthorizedException('Email or password is incorrect');
      }

      const tokens = await this.tokenService.generateTokens(user);

      await this.tokenService.saveRefreshTokenWithTransaction(
        user.id,
        tokens.refreshToken,
        manager,
      );

      return {
        userId: user.id,
        email: user.email,
        role: user.role,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    });
  }

  async logout(refreshToken: string) {
    return this.tokenService.removeRefreshToken(refreshToken);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('No refresh token is found');
    }
    return this.tokenService.refreshTokens(refreshToken);
  }
}
