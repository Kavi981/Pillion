import { Request, Response } from 'express';
import { getDirections } from '../services/googleMapsService';

export const getRoute = async (req: Request, res: Response) => {
  const { origin, destination, waypoints = '' } = req.query;
  if (typeof origin !== 'string' || typeof destination !== 'string') {
    res.status(400).json({ error: 'origin and destination are required.' });
    return;
  }

  try {
    const waypointList = typeof waypoints === 'string' && waypoints.length > 0
      ? waypoints.split('|')
      : [];
    res.json(await getDirections(origin, destination, waypointList));
  } catch (error) {
    res.status(502).json({
      error: error instanceof Error ? error.message : 'Unable to reach Google Maps.',
    });
  }
};
