import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import logger from '../utils/logger';
import { env } from '../config/env';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  if (!(error instanceof AppError)) {
    const statusCode = (err as { statusCode?: number }).statusCode || 500;
    const message = err.message || 'An unexpected error occurred';
    error = new AppError(message, statusCode, 'INTERNAL_SERVER_ERROR');
  }

  const appErr = error as AppError;

  if (appErr.statusCode >= 500) {
    logger.error('Unhandled Server Error:', err);
  } else {
    logger.warn(`Operational Error [${appErr.statusCode}] ${appErr.errorCode}: ${appErr.message}`);
  }

  res.status(appErr.statusCode).json({
    success: false,
    error: {
      code: appErr.errorCode,
      message: appErr.message,
      ...(appErr.details ? { details: appErr.details } : {}),
      ...(env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    },
  });
};
