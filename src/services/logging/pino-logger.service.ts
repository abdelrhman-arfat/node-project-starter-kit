import fs from 'node:fs';
import pino, { Logger as PinoInstance } from 'pino';
import { LoggerConfig } from '../../@interfaces/config/logger.interface';
import { LogSanitizerInterface } from '../../@interfaces/services/logging/log-sanitizer.interface';
import { LoggerServiceInterface } from '../../@interfaces/services/logging/logger.interface';
import { LogContext } from '../../@types/services/logging.types';
import { loggerConfig } from '../../config/logger.config';
import { BaseLoggerService } from './base-logger.service';
import { LogSanitizerService } from './log-sanitizer.service';

function createPinoInstance(config: LoggerConfig): PinoInstance {
  if (!config.enabled) {
    return pino({ enabled: false });
  }

  fs.mkdirSync(config.logDir, { recursive: true });
  const filePath = BaseLoggerService.buildDailyLogPath(config.logDir);
  const destination = pino.destination({ dest: filePath, sync: false });

  return pino({ level: config.level }, destination);
}

export class PinoLoggerService extends BaseLoggerService {
  private readonly client: PinoInstance;
  private readonly config: LoggerConfig;

  constructor(
    config: LoggerConfig = loggerConfig,
    client?: PinoInstance,
    sanitizer?: LogSanitizerInterface,
  ) {
    super(sanitizer ?? new LogSanitizerService(config.sensitiveKeys));
    this.config = config;
    this.client = client ?? createPinoInstance(config);
  }

  public debug(message: string, context: LogContext = {}): void {
    this.client.debug(this.sanitizeContext(context), message);
  }

  public info(message: string, context: LogContext = {}): void {
    this.client.info(this.sanitizeContext(context), message);
  }

  public warn(message: string, context: LogContext = {}): void {
    this.client.warn(this.sanitizeContext(context), message);
  }

  public error(message: string, context: LogContext = {}): void {
    this.client.error(this.sanitizeContext(context), message);
  }

  public child(bindings: LogContext): LoggerServiceInterface {
    const safeBindings = this.sanitizeContext(bindings);
    return new PinoLoggerService(this.config, this.client.child(safeBindings), this.sanitizer);
  }
}
