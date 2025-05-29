import {
  Controller,
  Post,
  Body,
  Res,
  Get,
  Req,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiCookieAuth,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthGuard } from './guards/auth.guard';
import { Response, Request } from 'express';
import { formatResponse } from '../../utils/response.util';
import { setTokenCookies } from '../../utils/cookie.util';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: SignupDto })
  async signup(@Body() signupDto: SignupDto, @Res() res: Response) {
    const result = await this.authService.signup(signupDto);
    setTokenCookies(res, result.accessToken, result.refreshToken);

    return res.status(HttpStatus.CREATED).json(
      formatResponse(true, HttpStatus.CREATED, 'User signed up successfully', {
        userId: result.userId,
        email: result.email,
        role: result.role,
      }),
    );
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    const result = await this.authService.login(loginDto);
    setTokenCookies(res, result.accessToken, result.refreshToken);

    return res.status(HttpStatus.OK).json(
      formatResponse(true, HttpStatus.OK, 'User logged in successfully', {
        userId: result.userId,
        email: result.email,
        role: result.role,
      }),
    );
  }

  @Get('logout')
  @UseGuards(AuthGuard)
  @ApiCookieAuth('accessToken')
  @ApiOperation({ summary: 'Logout current user' })
  async logout(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    await this.authService.logout(refreshToken);

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return res
      .status(HttpStatus.OK)
      .json(
        formatResponse(
          true,
          HttpStatus.OK,
          'User logged out successfully',
          null,
        ),
      );
  }

  @Get('refresh')
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid refresh token',
  })
  async refresh(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    const result = await this.authService.refresh(refreshToken);

    setTokenCookies(res, result.accessToken, result.refreshToken);

    return res.status(HttpStatus.OK).json(
      formatResponse(true, HttpStatus.OK, 'Tokens refreshed successfully', {
        userId: result.userId,
        email: result.email,
        role: result.role,
      }),
    );
  }

  @Get('verify')
  @UseGuards(AuthGuard)
  @ApiCookieAuth('accessToken')
  @ApiOperation({ summary: 'Verify authentication status' })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized',
  })
  async verify(@Req() req: Request) {
    return formatResponse(true, HttpStatus.OK, 'User is authenticated', {
      userId: req.user?.id,
      email: req.user?.email,
      role: req.user?.role,
    });
  }
}
