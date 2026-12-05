import { Router } from 'express';
import { getHealth } from '../../controller/v1/health.controller';

const healthRouter = Router();

healthRouter.get('/health', getHealth);

export { healthRouter };
