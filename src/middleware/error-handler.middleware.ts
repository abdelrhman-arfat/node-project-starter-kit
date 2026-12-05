import { NextFunction, Request, Response } from 'express';
import { logger } from '../services/logging';
import { AppError, NotFoundError } from '../utils/app-error.util';
import { translateError } from '../utils/i18n.util';
import { apiResponse } from '../utils/response.util';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response {
  void _next;

  if (err instanceof AppError) {
    const localizedMessage = translateError(req, err.messageKey, err.message);
    return apiResponse(res, {
      message: localizedMessage,
      key: err.key,
      code: err.statusCode,
      error: true,
      validationErrors: err.validationErrors,
    });
  }

  logger.error('Unhandled server error', {
    method: req.method,
    path: req.originalUrl,
    error: err instanceof Error ? err.message : String(err),
  });

  return apiResponse(res, {
    message: translateError(req, 'errors.internal_server_error', 'Internal server error'),
    key: 'exception',
    code: 500,
    error: true,
  });
}
