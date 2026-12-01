import { Location, LocationUpdate } from '../types/api';

const liveLocations = new Map<string, LocationUpdate>();

export const getLiveLocation = (tripId: string) => liveLocations.get(tripId) || null;

export const saveLiveLocation = (
  tripId: string,
  progressPercent: number,
  location: Location,
): LocationUpdate => {
  const update: LocationUpdate = {
    progressPercent: Math.max(0, Math.min(100, progressPercent)),
    location,
    updatedAt: new Date().toISOString(),
  };
  liveLocations.set(tripId, update);
  return update;
};
