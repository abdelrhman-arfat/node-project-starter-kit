import { LogLevel } from '../../@types/services/logging.types';

export interface LoggerConfig {
  level: LogLevel;
  logDir: string;
  enabled: boolean;
  sensitiveKeys?: string[];
}
