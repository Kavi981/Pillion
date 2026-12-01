import { Router } from 'express';
import { readLocation, writeLocation } from '../controllers/trackingController';

export const trackingRoutes = Router();
trackingRoutes.get('/:tripId/location', readLocation);
trackingRoutes.post('/:tripId/location', writeLocation);
