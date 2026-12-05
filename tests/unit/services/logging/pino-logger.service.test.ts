import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pino from 'pino';
import { BaseLoggerService } from '../../../../src/services/logging/base-logger.service';
import { PinoLoggerService } from '../../../../src/services/logging/pino-logger.service';

describe('PinoLoggerService & BaseLoggerService', () => {
  it('builds daily .log file path formatted as YYYY-MM-DD.log', () => {
    const fixedDate = new Date('2026-12-05T10:00:00.000Z');
    const logPath = BaseLoggerService.buildDailyLogPath('/tmp/logs', fixedDate);

    expect(logPath).toBe(path.join('/tmp/logs', '2026-12-05.log'));
  });

  it('creates daily log directory/file and supports child loggers', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-pm-env-logs-'));

    try {
      const service = new PinoLoggerService({
        level: 'debug',
        logDir: tempDir,
        enabled: true,
      });
      const child = service.child({ module: 'test' });

      service.info('Bootstrapped');
      child.error('Failure recorded', { code: 500 });

      const expectedFile = BaseLoggerService.buildDailyLogPath(tempDir);
      expect(fs.existsSync(expectedFile)).toBe(true);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('masks password, token, and secret before writing to Pino destination', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-pm-env-mask-'));
    const logFile = BaseLoggerService.buildDailyLogPath(tempDir);

    try {
      const syncDestination = pino.destination({ dest: logFile, sync: true });
      const client = pino({ level: 'info' }, syncDestination);
      const service = new PinoLoggerService(
        { level: 'info', logDir: tempDir, enabled: true },
        client,
      );

      service.info('Login attempt', {
        email: 'user@example.com',
        password: 'MySecretPassword9',
        token: 'tok_abcdef123',
        secret: 'sec_998877',
      });

      const content = fs.readFileSync(logFile, 'utf8');
      expect(content).toContain('user@example.com');
      expect(content).toContain('M************9');
      expect(content).toContain('t***********3');
      expect(content).toContain('s********7');
      expect(content).not.toContain('MySecretPassword9');
      expect(content).not.toContain('tok_abcdef123');
      expect(content).not.toContain('sec_998877');
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
