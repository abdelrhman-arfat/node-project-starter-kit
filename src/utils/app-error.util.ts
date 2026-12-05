import { AppErrorOptions } from '../@interfaces/utils/app-error.interface';
import { ResponseKey, ValidationErrors } from '../@types/api.types';
import { ErrorMessageKey } from '../@types/i18n.types';

export class AppError extends Error {
  public readonly key: ResponseKey;
  public readonly statusCode: number;
  public readonly messageKey?: ErrorMessageKey;
  public readonly validationErrors: ValidationErrors;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = new.target.name;
    this.key = options.key;
    this.statusCode = options.statusCode;
    this.messageKey = options.messageKey;
    this.validationErrors = options.validationErrors ?? {};
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', messageKey: ErrorMessageKey = 'errors.not_found') {
    super({ message, key: 'not_found', statusCode: 404, messageKey });
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    validationErrors: ValidationErrors = {},
    messageKey: ErrorMessageKey = 'errors.validation_failed',
  ) {
    super({ message, key: 'fail', statusCode: 400, messageKey, validationErrors });
  }
}

export class UnauthorizedError extends AppError {
  constructor(
    message = 'Authentication required',
    messageKey: ErrorMessageKey = 'errors.unauthenticated',
  ) {
    super({ message, key: 'unauthenticated', statusCode: 401, messageKey });
  }
}

export class ForbiddenError extends AppError {
  constructor(
    message = 'You are not authorized to perform this action',
    messageKey: ErrorMessageKey = 'errors.unauthorized',
  ) {
    super({ message, key: 'unauthorized', statusCode: 403, messageKey });
  }
}
