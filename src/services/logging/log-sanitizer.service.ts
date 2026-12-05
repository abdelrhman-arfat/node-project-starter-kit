import { LogSanitizerInterface } from '../../@interfaces/services/logging/log-sanitizer.interface';
import { LogContext } from '../../@types/services/logging.types';
import { DEFAULT_SENSITIVE_KEYS } from '../../config/logger.config';

export class LogSanitizerService implements LogSanitizerInterface {
  private readonly sensitiveKeys: string[];

  constructor(sensitiveKeys: readonly string[] = DEFAULT_SENSITIVE_KEYS) {
    this.sensitiveKeys = sensitiveKeys.map((key) => key.toLowerCase());
  }

  public maskValue(raw: unknown): string {
    if (raw === null || raw === undefined) {
      return '';
    }
    const text = String(raw);
    if (text.length === 0) {
      return '';
    }
    if (text.length <= 2) {
      return '*'.repeat(text.length);
    }
    const stars = '*'.repeat(Math.min(text.length - 2, 12));
    return `${text[0]}${stars}${text[text.length - 1]}`;
  }

  public sanitize(context: LogContext): LogContext {
    const visited = new WeakSet<object>();
    return this.sanitizeRecord(context, visited);
  }

  private isSensitiveKey(key: string): boolean {
    const normalized = key.toLowerCase();
    return this.sensitiveKeys.some((sensitive) => normalized.includes(sensitive));
  }

  private sanitizeRecord(record: LogContext, visited: WeakSet<object>): LogContext {
    if (visited.has(record)) {
      return { circular: '[Circular]' };
    }
    visited.add(record);

    const sanitized: LogContext = {};
    for (const [key, value] of Object.entries(record)) {
      sanitized[key] = this.isSensitiveKey(key)
        ? this.maskValue(value)
        : this.sanitizeUnknown(value, visited);
    }
    return sanitized;
  }

  private sanitizeUnknown(value: unknown, visited: WeakSet<object>): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.sanitizeUnknown(item, visited));
    }
    if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
      return this.sanitizeRecord(value as LogContext, visited);
    }
    return value;
  }
}
