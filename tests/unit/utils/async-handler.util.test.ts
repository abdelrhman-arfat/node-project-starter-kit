import { Request, Response } from 'express';
import { LoggerServiceInterface } from '../../../src/@interfaces/services/logging/logger.interface';
import { asyncHandler } from '../../../src/utils/async-handler.util';

function createMockLogger(): jest.Mocked<LoggerServiceInterface> {
  const mock: jest.Mocked<LoggerServiceInterface> = {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    child: jest.fn(),
  };
  mock.child.mockReturnValue(mock);
  return mock;
}

describe('asyncHandler', () => {
  const mockReq = { method: 'GET', originalUrl: '/api/v1/test' } as Request;
  const mockRes = {} as Response;

  it('logs and forwards rejected async errors to next()', async () => {
    const mockLogger = createMockLogger();
    const next = jest.fn();
    const boom = new Error('Async failure');

    const wrapped = asyncHandler(async () => {
      throw boom;
    }, mockLogger);

    wrapped(mockReq, mockRes, next);
    await new Promise((resolve) => setImmediate(resolve));

    expect(mockLogger.error).toHaveBeenCalledWith(
      'Async route handler failed',
      expect.objectContaining({
        method: 'GET',
        path: '/api/v1/test',
        errorMessage: 'Async failure',
      }),
    );
    expect(next).toHaveBeenCalledWith(boom);
  });

  it('logs and forwards synchronous throws to next()', async () => {
    const mockLogger = createMockLogger();
    const next = jest.fn();
    const syncErr = new Error('Sync boom');

    const wrapped = asyncHandler(() => {
      throw syncErr;
    }, mockLogger);

    wrapped(mockReq, mockRes, next);
    await new Promise((resolve) => setImmediate(resolve));

    expect(mockLogger.error).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(syncErr);
  });
});
