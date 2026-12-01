export interface RouteResponse {
  polyline: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface LocationUpdate {
  progressPercent: number;
  location: { lat: number; lng: number };
  updatedAt: string;
}

const request = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `API request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
};

export const getRoute = (origin: string, destination: string, waypoints: string[]) => {
  const params = new URLSearchParams({ origin, destination });
  if (waypoints.length) params.set('waypoints', waypoints.join('|'));
  return request<RouteResponse>(`/api/routes?${params.toString()}`);
};

export const getLiveLocation = (tripId: string) =>
  request<LocationUpdate | null>(`/api/trips/${encodeURIComponent(tripId)}/location`);

export const updateLiveLocation = (
  tripId: string,
  progressPercent: number,
  location: { lat: number; lng: number },
) => request<LocationUpdate>(`/api/trips/${encodeURIComponent(tripId)}/location`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ progressPercent, location }),
});
