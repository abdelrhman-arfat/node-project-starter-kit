import path from 'node:path';
import { LoggerConfig } from '../@interfaces/config/logger.interface';
import { LogLevel } from '../@types/services/logging.types';

export const DEFAULT_SENSITIVE_KEYS: readonly string[] = [
  'password',
  'password_confirmation',
  'token',
  'secret',
  'apikey',
  'api_key',
  'authorization',
  'cookie',
  'privatekey',
  'private_key',
  'jwt',
  'pin',
  'otp',
];

function parseLogLevel(raw: string | undefined): LogLevel {
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') {
    return raw;
  }
  return 'info';
}

export const loggerConfig: LoggerConfig = {
  level: parseLogLevel(process.env.LOG_LEVEL),
  logDir: process.env.LOG_DIR ?? path.resolve(process.cwd(), 'storage/logs'),
  enabled: process.env.LOG_ENABLED !== 'false',
  sensitiveKeys: [...DEFAULT_SENSITIVE_KEYS],
};
