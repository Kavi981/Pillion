import { Router } from 'express';
import { getRoute } from '../controllers/mapController';

export const mapRoutes = Router();
mapRoutes.get('/', getRoute);
