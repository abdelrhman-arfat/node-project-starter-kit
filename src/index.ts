import express, { Express } from 'express';
import { appConfig } from './config/app.config';
import { i18nMiddleware } from './config/i18n.config';
import { errorHandler, notFoundHandler } from './middleware/error-handler.middleware';
import { v1Router } from './routes/v1';

export function createApp(): Express {
  const app = express();
  app.use(express.json());
  app.use(i18nMiddleware);
  app.use('/api/v1', v1Router);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export const app = createApp();

if (require.main === module) {
  app.listen(appConfig.port, () => {
    console.log(`Server listening on port ${appConfig.port} (${appConfig.nodeEnv})`);
  });
}
