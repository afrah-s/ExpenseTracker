import { Response } from 'express';
import { env } from '../config/env';

export const setRefreshCookie = (res: Response, token: string): void => {
  const isProduction = env.NODE_ENV === 'production';
  const sameSiteMode = isProduction ? 'none' : env.COOKIE_SAMESITE;

  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: isProduction || sameSiteMode === 'none',
    sameSite: sameSiteMode as 'lax' | 'strict' | 'none',
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearRefreshCookie = (res: Response): void => {
  const isProduction = env.NODE_ENV === 'production';
  const sameSiteMode = isProduction ? 'none' : env.COOKIE_SAMESITE;

  res.cookie('refreshToken', '', {
    httpOnly: true,
    secure: isProduction || sameSiteMode === 'none',
    sameSite: sameSiteMode as 'lax' | 'strict' | 'none',
    path: '/api/v1/auth',
    expires: new Date(0),
  });
};
