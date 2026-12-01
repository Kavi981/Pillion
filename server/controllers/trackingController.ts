import { Request, Response } from 'express';
import { getLiveLocation, saveLiveLocation } from '../services/liveLocationService';

export const readLocation = (req: Request, res: Response) => {
  res.json(getLiveLocation(req.params.tripId));
};

export const writeLocation = (req: Request, res: Response) => {
  const progressPercent = Number(req.body.progressPercent) || 0;
  const lat = Number(req.body.location?.lat);
  const lng = Number(req.body.location?.lng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    res.status(400).json({ error: 'A valid location with lat and lng is required.' });
    return;
  }

  res.status(202).json(saveLiveLocation(req.params.tripId, progressPercent, { lat, lng }));
};
