import { Response } from 'express';
import {
  AppError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../../src/utils/app-error.util';
import { apiResponse, buildEnvelope, buildPaginationMeta } from '../../../src/utils/response.util';

describe('response.util', () => {
  it('builds a success envelope with default code 200 and error=false', () => {
    const envelope = buildEnvelope({ message: 'OK', data: { id: 1 } });

    expect(envelope).toEqual({
      key: 'success',
      message: 'OK',
      code: 200,
      response_status: {
        error: false,
        validation_errors: {},
      },
      data: { id: 1 },
    });
  });

  it('builds a failure envelope when key is fail', () => {
    const envelope = buildEnvelope({
      message: 'Invalid payload',
      key: 'fail',
      validationErrors: { email: ['Email is required'] },
    });

    expect(envelope).toEqual({
      key: 'fail',
      message: 'Invalid payload',
      code: 400,
      response_status: {
        error: true,
        validation_errors: { email: ['Email is required'] },
      },
      data: null,
    });
  });

  it('includes meta pagination object when meta is provided', () => {
    const meta = buildPaginationMeta(2, 10, 25);
    const envelope = buildEnvelope({ message: 'List', data: [], meta });

    expect(meta).toEqual({
      page: 2,
      current_page: 2,
      per_page: 10,
      total: 25,
      last_page: 3,
      has_next: true,
      has_prev: true,
    });
    expect(envelope.meta).toEqual(meta);
  });

  it('sends status and JSON envelope via unified apiResponse', () => {
    const json = jest.fn().mockReturnThis();
    const status = jest.fn().mockReturnValue({ json });
    const mockRes = { status } as unknown as Response;

    apiResponse(mockRes, { message: 'Created', code: 201, data: { id: 10 } });

    expect(status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'success',
        message: 'Created',
        code: 201,
        data: { id: 10 },
      }),
    );
  });
});

describe('app-error.util', () => {
  it('sets NotFoundError, ValidationError, UnauthorizedError, and ForbiddenError defaults', () => {
    const notFound = new NotFoundError();
    const validation = new ValidationError('Bad input', { name: ['Required'] });
    const unauth = new UnauthorizedError();
    const forbidden = new ForbiddenError();

    expect(notFound).toBeInstanceOf(AppError);
    expect(notFound.messageKey).toBe('errors.not_found');
    expect(validation.statusCode).toBe(400);
    expect(validation.validationErrors).toEqual({ name: ['Required'] });
    expect(unauth.statusCode).toBe(401);
    expect(forbidden.statusCode).toBe(403);
  });
});
