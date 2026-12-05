import { ResponseKey, ValidationErrors } from '../../@types/api.types';

export interface ResponseStatus {
  error: boolean;
  validation_errors: ValidationErrors;
}

export interface PaginationMeta {
  page: number;
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ApiEnvelope<T> {
  key: ResponseKey;
  message: string;
  code: number;
  response_status: ResponseStatus;
  data: T;
  meta?: PaginationMeta;
}

export interface ResponseOptions<T> {
  message: string;
  data?: T;
  key?: ResponseKey;
  code?: number;
  error?: boolean;
  validationErrors?: ValidationErrors;
  meta?: PaginationMeta;
}

export interface HealthPayload {
  status: 'ok';
  environment: string;
  uptimeSeconds: number;
}
