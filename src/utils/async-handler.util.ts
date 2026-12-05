import { NextFunction, Request, RequestHandler, Response } from 'express';
import { LoggerServiceInterface } from '../@interfaces/services/logging/logger.interface';
import { AsyncRequestHandler } from '../@types/utils/async-handler.types';
import { logger as defaultLogger } from '../services/logging';

function logHandlerFailure(log: LoggerServiceInterface, req: Request, error: unknown): void {
  const err = error instanceof Error ? error : new Error(String(error));
  log.error('Async route handler failed', {
    method: req.method,
    path: req.originalUrl,
    errorName: err.name,
    errorMessage: err.message,
  });
}

export function asyncHandler(
  handler: AsyncRequestHandler,
  log: LoggerServiceInterface = defaultLogger,
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve()
      .then(() => handler(req, res, next))
      .catch((error: unknown) => {
        logHandlerFailure(log, req, error);
        next(error);
      });
  };
}
