import express from 'express';
import { healthRoutes } from './routes/healthRoutes';
import { mapRoutes } from './routes/mapRoutes';
import { trackingRoutes } from './routes/trackingRoutes';

export const createApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/health', healthRoutes);
  app.use('/api/routes', mapRoutes);
  app.use('/api/trips', trackingRoutes);
  return app;
};
