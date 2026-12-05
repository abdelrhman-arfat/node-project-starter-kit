import { Request, Response } from 'express';
import { appConfig } from '../../config/app.config';
import { HealthResource } from '../../resources/v1/health.resource';
import { asyncHandler } from '../../utils/async-handler.util';
import { translateKey } from '../../utils/i18n.util';
import { apiResponse } from '../../utils/response.util';

export const getHealth = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const payload = HealthResource.toJSON({
    status: 'ok',
    environment: appConfig.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
  });

  apiResponse(res, {
    message: translateKey(req, 'health.ok', 'Service is healthy'),
    data: payload,
  });
});
