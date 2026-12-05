import { HealthPayload } from '../../@interfaces/api/response.interface';

export const HealthResource = {
  toJSON(payload: HealthPayload): HealthPayload {
    return {
      status: payload.status,
      environment: payload.environment,
      uptimeSeconds: payload.uptimeSeconds,
    };
  },
};
