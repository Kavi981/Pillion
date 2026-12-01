export interface Location {
  lat: number;
  lng: number;
}

export interface LocationUpdate {
  progressPercent: number;
  location: Location;
  updatedAt: string;
}

export interface RouteResult {
  polyline: string;
  distanceMeters: number;
  durationSeconds: number;
}
