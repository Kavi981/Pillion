declare namespace google.maps {
  class Map {
    constructor(element: HTMLElement, options?: Record<string, unknown>);
    fitBounds(bounds: LatLngBounds): void;
  }

  class LatLng {
    constructor(lat: number, lng: number);
  }

  class LatLngBounds {
    extend(point: LatLng): void;
  }

  class Polyline {
    constructor(options?: Record<string, unknown>);
    setPath(path: unknown): void;
  }

  class Marker {
    constructor(options?: Record<string, unknown>);
    setPosition(position: LatLng): void;
  }

  namespace geometry.encoding {
    function decodePath(encodedPath: string): LatLng[];
  }
}

interface Window {
  google?: typeof google;
}
