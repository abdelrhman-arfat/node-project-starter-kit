import request from 'supertest';
import { app } from '../../../../src/index';

describe('API v1 Health & i18next Localized Error Envelope', () => {
  it('GET /api/v1/health returns 200 with standard success envelope', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      key: 'success',
      message: 'Service is healthy',
      code: 200,
      response_status: {
        error: false,
        validation_errors: {},
      },
      data: {
        status: 'ok',
        environment: expect.any(String),
        uptimeSeconds: expect.any(Number),
      },
    });
    expect(res.body).not.toHaveProperty('msg');
  });

  it('GET /api/v1/health returns Arabic message when ?lang=ar is provided', async () => {
    const res = await request(app).get('/api/v1/health?lang=ar');

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('الخدمة تعمل بشكل سليم');
  });

  it('GET /api/v1/non-existent falls back to English 404 for unsupported locale', async () => {
    const res = await request(app).get('/api/v1/non-existent').set('Accept-Language', 'fr');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      key: 'not_found',
      message: 'Resource not found',
      code: 404,
      response_status: {
        error: true,
        validation_errors: {},
      },
      data: null,
    });
  });

  it('GET /api/v1/non-existent returns localized Arabic 404 when Accept-Language is ar', async () => {
    const res = await request(app).get('/api/v1/non-existent').set('Accept-Language', 'ar');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      key: 'not_found',
      message: 'العنصر غير موجود',
      code: 404,
      response_status: {
        error: true,
        validation_errors: {},
      },
      data: null,
    });
  });
});
