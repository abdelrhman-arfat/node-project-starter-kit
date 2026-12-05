import path from 'node:path';
import { LogSanitizerInterface } from '../../@interfaces/services/logging/log-sanitizer.interface';
import { LoggerServiceInterface } from '../../@interfaces/services/logging/logger.interface';
import { LogContext } from '../../@types/services/logging.types';
import { LogSanitizerService } from './log-sanitizer.service';

export abstract class BaseLoggerService implements LoggerServiceInterface {
  protected readonly sanitizer: LogSanitizerInterface;

  constructor(sanitizer: LogSanitizerInterface = new LogSanitizerService()) {
    this.sanitizer = sanitizer;
  }

  public abstract debug(message: string, context?: LogContext): void;
  public abstract info(message: string, context?: LogContext): void;
  public abstract warn(message: string, context?: LogContext): void;
  public abstract error(message: string, context?: LogContext): void;
  public abstract child(bindings: LogContext): LoggerServiceInterface;

  protected sanitizeContext(context: LogContext = {}): LogContext {
    return this.sanitizer.sanitize(context);
  }

  public static formatLogDate(date: Date = new Date()): string {
    return date.toISOString().slice(0, 10);
  }

  public static buildDailyLogPath(logDir: string, date: Date = new Date()): string {
    const dateSlug = BaseLoggerService.formatLogDate(date);
    return path.join(logDir, `${dateSlug}.log`);
  }
}
