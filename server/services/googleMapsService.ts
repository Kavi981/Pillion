import { env } from '../config/env';
import { RouteResult } from '../types/api';

interface DirectionsResponse {
  status: string;
  error_message?: string;
  routes?: Array<{
    overview_polyline?: { points: string };
    legs?: Array<{
      distance?: { value: number };
      duration?: { value: number };
    }>;
  }>;
}

export const getDirections = async (
  origin: string,
  destination: string,
  waypoints: string[],
): Promise<RouteResult> => {
  if (!env.googleMapsServerKey) {
    throw new Error('GOOGLE_MAPS_SERVER_KEY is not configured.');
  }

  const params = new URLSearchParams({
    origin,
    destination,
    key: env.googleMapsServerKey,
  });
  if (waypoints.length) params.set('waypoints', waypoints.join('|'));

  const response = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${params}`);
  const data = await response.json() as DirectionsResponse;
  const route = data.routes?.[0];

  if (data.status !== 'OK' || !route) {
    throw new Error(data.error_message || `Google Directions returned ${data.status}.`);
  }

  return {
    polyline: route.overview_polyline?.points || '',
    distanceMeters: route.legs?.reduce((sum, leg) => sum + (leg.distance?.value || 0), 0) || 0,
    durationSeconds: route.legs?.reduce((sum, leg) => sum + (leg.duration?.value || 0), 0) || 0,
  };
};
