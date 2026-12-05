import { ResponseKey, ValidationErrors } from '../../@types/api.types';
import { ErrorMessageKey } from '../../@types/i18n.types';

export interface AppErrorOptions {
  message: string;
  key: ResponseKey;
  statusCode: number;
  messageKey?: ErrorMessageKey;
  validationErrors?: ValidationErrors;
}
