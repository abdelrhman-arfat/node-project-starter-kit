export type ResponseKey =
  | 'success'
  | 'fail'
  | 'unauthenticated'
  | 'unauthorized'
  | 'blocked'
  | 'needActive'
  | 'not_found'
  | 'exception';

export type ValidationErrors = Record<string, string[]>;
