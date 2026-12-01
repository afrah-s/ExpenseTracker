import { Request, Response, NextFunction } from 'express';

const sanitizeObject = (obj: any): any => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  const cleanObj: Record<string, any> = {};

  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      continue; // Strip dollar operators and dot paths from inputs
    }
    cleanObj[key] = sanitizeObject(obj[key]);
  }

  return cleanObj;
};

export const mongoSanitize = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  next();
};
