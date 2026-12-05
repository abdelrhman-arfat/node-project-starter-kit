import { Request } from 'express';
import { i18n } from '../config/i18n.config';
import { ErrorMessageKey } from '../@types/i18n.types';

export function translateKey(req: Request, key: string, fallbackMessage: string): string {
  if (typeof req.t === 'function') {
    return req.t(key, { defaultValue: fallbackMessage });
  }
  return i18n.t(key, { defaultValue: fallbackMessage });
}

export function translateError(
  req: Request,
  messageKey: ErrorMessageKey | undefined,
  fallbackMessage: string,
): string {
  if (!messageKey) {
    return fallbackMessage;
  }
  return translateKey(req, messageKey, fallbackMessage);
}
