import { Request, Response } from 'express';
import { env } from '../config/env';

export const getHealth = (_req: Request, res: Response) => {
  res.json({ ok: true, googleMapsConfigured: Boolean(env.googleMapsServerKey) });
};
