import { LoggerServiceInterface } from '../../@interfaces/services/logging/logger.interface';
import { PinoLoggerService } from './pino-logger.service';

export const logger: LoggerServiceInterface = new PinoLoggerService();
export { BaseLoggerService } from './base-logger.service';
export { LogSanitizerService } from './log-sanitizer.service';
export { PinoLoggerService } from './pino-logger.service';
