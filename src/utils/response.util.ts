import { Response } from 'express';
import {
  ApiEnvelope,
  PaginationMeta,
  ResponseOptions,
} from '../@interfaces/api/response.interface';

export function buildPaginationMeta(page: number, perPage: number, total: number): PaginationMeta {
  const safePerPage = Math.max(1, perPage);
  const lastPage = Math.max(1, Math.ceil(total / safePerPage));
  const currentPage = Math.min(Math.max(1, page), lastPage);

  return {
    page: currentPage,
    current_page: currentPage,
    per_page: safePerPage,
    total,
    last_page: lastPage,
    has_next: currentPage < lastPage,
    has_prev: currentPage > 1,
  };
}

export function buildEnvelope<T>(options: ResponseOptions<T>): ApiEnvelope<T | null> {
  const key = options.key ?? (options.error ? 'fail' : 'success');
  const isError = options.error ?? key !== 'success';
  const code = options.code ?? (isError ? 400 : 200);

  return {
    key,
    message: options.message,
    code,
    response_status: {
      error: isError,
      validation_errors: options.validationErrors ?? {},
    },
    data: options.data ?? null,
    ...(options.meta !== undefined ? { meta: options.meta } : {}),
  };
}

export function apiResponse<T = null>(res: Response, options: ResponseOptions<T>): Response {
  const envelope = buildEnvelope(options);
  return res.status(envelope.code).json(envelope);
}
