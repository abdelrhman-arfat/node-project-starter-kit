import { LogContext } from '../../../@types/services/logging.types';

export interface LogSanitizerInterface {
  maskValue(raw: unknown): string;
  sanitize(context: LogContext): LogContext;
}
