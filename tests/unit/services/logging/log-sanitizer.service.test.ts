import { LogSanitizerService } from '../../../../src/services/logging/log-sanitizer.service';

describe('LogSanitizerService', () => {
  const sanitizer = new LogSanitizerService();

  it('masks sensitive strings keeping first and last character with asterisks', () => {
    expect(sanitizer.maskValue('secret123')).toBe('s*******3');
    expect(sanitizer.maskValue('ab')).toBe('**');
    expect(sanitizer.maskValue('a')).toBe('*');
    expect(sanitizer.maskValue('')).toBe('');
    expect(sanitizer.maskValue(null)).toBe('');
  });

  it('sanitizes nested objects and arrays for password, token, secret, and apiKey', () => {
    const sanitized = sanitizer.sanitize({
      user: 'pluto',
      password: 'myPassword1!',
      auth: {
        accessToken: 'jwt-token-xyz',
        refreshToken: 'refresh-9876',
        nested: [{ clientSecret: 'super-secret-value' }],
      },
      apiKey: 'key_live_12345',
    });

    expect(sanitized).toEqual({
      user: 'pluto',
      password: 'm**********!',
      auth: {
        accessToken: 'j***********z',
        refreshToken: 'r**********6',
        nested: [{ clientSecret: 's************e' }],
      },
      apiKey: 'k************5',
    });
  });

  it('handles circular references safely without infinite recursion', () => {
    const payload: Record<string, unknown> = { token: 'abc12345' };
    payload.self = payload;

    const sanitized = sanitizer.sanitize(payload);

    expect(sanitized.token).toBe('a******5');
    expect(sanitized.self).toEqual({ circular: '[Circular]' });
  });
});
