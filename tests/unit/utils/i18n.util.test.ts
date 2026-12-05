import { Request } from 'express';
import { i18n } from '../../../src/config/i18n.config';
import { translateError, translateKey } from '../../../src/utils/i18n.util';

describe('i18n.util (i18next)', () => {
  it('uses req.t when attached by i18next-http-middleware', () => {
    const reqWithAr = { t: i18n.getFixedT('ar') } as unknown as Request;
    const reqWithEn = { t: i18n.getFixedT('en') } as unknown as Request;

    expect(translateError(reqWithAr, 'errors.not_found', 'Fallback')).toBe('العنصر غير موجود');
    expect(translateError(reqWithEn, 'errors.not_found', 'Fallback')).toBe('Resource not found');
  });

  it('falls back to default i18n instance and fallback message when messageKey is omitted', () => {
    const bareReq = {} as Request;

    expect(translateKey(bareReq, 'health.ok', 'Fallback')).toBe('Service is healthy');
    expect(translateError(bareReq, undefined, 'Custom error')).toBe('Custom error');
  });
});
