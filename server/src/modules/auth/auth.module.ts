import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';
import { RefreshToken } from './entities/refresh-token.entity';
import { User } from '../user/entities/user.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserModule } from '../user/user.module';
import { TokenService } from './token.service';
import { AuthController } from './auth.controller';
import { OptionalAuthGuard } from './guards/optional-auth.guard';
import { AdminGuard } from './guards/admin.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.getOrThrow<string>('jwt.accessSecret'),
          signOptions: {
            expiresIn: `${configService.getOrThrow<number>('jwt.accessAgeSeconds')}s`,
          },
        };
      },
    }),
    forwardRef(() => UserModule),
  ],
  providers: [
    AuthService,
    TokenService,
    AuthGuard,
    OptionalAuthGuard,
    AdminGuard,
    JwtStrategy,
  ],
  controllers: [AuthController],
  exports: [
    AuthService,
    AuthGuard,
    OptionalAuthGuard,
    AdminGuard,
    TokenService,
  ],
})
export class AuthModule {}
