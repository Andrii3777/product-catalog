import { Response } from 'express';

export const setTokenCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
): void => {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    maxAge: Number(process.env.ACCESS_TOKEN_AGE_SECONDS) * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    maxAge: Number(process.env.REFRESH_TOKEN_AGE_SECONDS) * 1000,
  });
};
