import { Router } from 'express';
import { healthRouter } from './health.routes';

const v1Router = Router();

v1Router.use(healthRouter);

export { v1Router };
