import React, { useEffect, useRef, useState } from 'react';
import { Trip, Waypoint } from '../types';
import { MapPin, Navigation, Mountain, Coffee, Camera, ShieldCheck } from 'lucide-react';
import { getLiveLocation, getRoute, LocationUpdate, RouteResponse } from '../lib/api';

interface RouteMapVisualizerProps {
  trip: Trip;
  progressPercent?: number; // 0 to 100 for live rides
  interactive?: boolean;
}

const loadGoogleMaps = (): Promise<void> => new Promise((resolve, reject) => {
  if (window.google?.maps) {
    resolve();
    return;
  }

  const existingScript = document.querySelector('script[data-google-maps="true"]');
  if (existingScript) {
    existingScript.addEventListener('load', () => resolve(), { once: true });
    existingScript.addEventListener('error', () => reject(new Error('Google Maps failed to load.')), { once: true });
    return;
  }

  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY}&libraries=geometry`;
  script.async = true;
  script.defer = true;
  script.dataset.googleMaps = 'true';
  script.onload = () => resolve();
  script.onerror = () => reject(new Error('Google Maps failed to load.'));
  document.head.appendChild(script);
});

const GoogleRouteMap: React.FC<{ trip: Trip; liveLocation: LocationUpdate | null }> = ({ trip, liveLocation }) => {
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const vehicleMarker = useRef<google.maps.Marker | null>(null);
  const [route, setRoute] = useState<RouteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const waypoints = trip.waypoints.map(waypoint => waypoint.name);
    Promise.all([loadGoogleMaps(), getRoute(trip.origin, trip.destination, waypoints)])
      .then(([, routeData]) => {
        if (!cancelled) setRoute(routeData);
      })
      .catch(reason => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load route.');
      });
    return () => { cancelled = true; };
  }, [trip]);

  useEffect(() => {
    if (!mapElement.current || !route || !window.google?.maps) return;
    const path = google.maps.geometry.encoding.decodePath(route.polyline);
    const bounds = new google.maps.LatLngBounds();
    path.forEach(point => bounds.extend(point));
    map.current = new google.maps.Map(mapElement.current, {
      center: path[0],
      zoom: 7,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }],
    });
    map.current.fitBounds(bounds);
    new google.maps.Polyline({ map: map.current, path, strokeColor: '#f59e0b', strokeOpacity: 0.9, strokeWeight: 5 });
    vehicleMarker.current = new google.maps.Marker({ map: map.current, position: path[0], title: 'Live journey location' });
  }, [route]);

  useEffect(() => {
    if (liveLocation && vehicleMarker.current) {
      vehicleMarker.current.setPosition(new google.maps.LatLng(liveLocation.location.lat, liveLocation.location.lng));
    }
  }, [liveLocation]);

  return (
    <div className="relative w-full h-64 sm:h-80 my-2 overflow-hidden rounded-xl bg-neutral-950">
      <div ref={mapElement} className="w-full h-full" />
      {(!route || error) && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-950/75 text-xs text-neutral-300">
          {error || 'Loading Google route...'}
        </div>
      )}
    </div>
  );
};

export const RouteMapVisualizer: React.FC<RouteMapVisualizerProps> = ({
  trip,
  progressPercent = 0,
}) => {
  const [liveLocation, setLiveLocation] = useState<LocationUpdate | null>(null);

  useEffect(() => {
    if (trip.status !== 'IN_TRANSIT') return;
    let cancelled = false;
    const refresh = () => {
      getLiveLocation(trip.id).then(location => {
        if (!cancelled && location) setLiveLocation(location);
      }).catch(() => undefined);
    };
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [trip.id, trip.status]);

  if (import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY) {
    return (
      <div className="relative w-full rounded-2xl bg-neutral-900/90 border border-neutral-800 p-4 overflow-hidden">
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-neutral-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-200">Google Maps Journey</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="text-neutral-400 tabular-nums">{trip.distanceKm} km</span>
          </div>
          {trip.status === 'IN_TRANSIT' && <span className="text-emerald-400 font-medium">Live GPS Active</span>}
        </div>
        <GoogleRouteMap trip={trip} liveLocation={liveLocation} />
      </div>
    );
  }

  // SVG coordinates for a graceful curved highway line
  const startX = 60;
  const startY = 140;
  const endX = 540;
  const endY = 80;
  
  // Calculate intermediate points for waypoints
  const waypointsCount = trip.waypoints.length;
  const waypointsPositions = trip.waypoints.map((wp, i) => {
    const t = (i + 1) / (waypointsCount + 1);
    // Cubic bezier curve approximation
    const cx1 = 200;
    const cy1 = 200;
    const cx2 = 380;
    const cy2 = 30;
    
    // Bezier formula
    const x = Math.round(
      Math.pow(1 - t, 3) * startX +
      3 * Math.pow(1 - t, 2) * t * cx1 +
      3 * (1 - t) * Math.pow(t, 2) * cx2 +
      Math.pow(t, 3) * endX
    );
    const y = Math.round(
      Math.pow(1 - t, 3) * startY +
      3 * Math.pow(1 - t, 2) * t * cy1 +
      3 * (1 - t) * Math.pow(t, 2) * cx2 +
      Math.pow(t, 3) * endY
    );
    return { ...wp, x, y };
  });

  // Calculate vehicle live position if in transit
  const progressRatio = Math.max(0, Math.min(100, progressPercent)) / 100;
  const carX = Math.round(
    Math.pow(1 - progressRatio, 3) * startX +
    3 * Math.pow(1 - progressRatio, 2) * progressRatio * 200 +
    3 * (1 - progressRatio) * Math.pow(progressRatio, 2) * 380 +
    Math.pow(progressRatio, 3) * endX
  );
  const carY = Math.round(
    Math.pow(1 - progressRatio, 3) * startY +
    3 * Math.pow(1 - progressRatio, 2) * progressRatio * 200 +
    3 * (1 - progressRatio) * Math.pow(progressRatio, 2) * 380 +
    Math.pow(progressRatio, 3) * endY
  );

  return (
    <div className="relative w-full rounded-2xl bg-neutral-900/90 border border-neutral-800 p-4 overflow-hidden">
      {/* Background Topographic Contour Grid */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] bg-size-[16px_16px]"></div>

      {/* Header bar within map */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-neutral-800/80 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-neutral-200">Interactive Highway Route</span>
          <span aria-hidden="true" className="text-neutral-600">·</span>
          <span className="text-neutral-400 tabular-nums">{trip.distanceKm} km</span>
          <span aria-hidden="true" className="text-neutral-600">·</span>
          <span className="text-neutral-400">{trip.estimatedDuration}</span>
        </div>

        {trip.status === 'IN_TRANSIT' && (
          <div className="flex items-center gap-1.5 text-emerald-400 font-medium text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>Live GPS Active</span>
          </div>
        )}
      </div>

      {/* SVG Canvas Map */}
      <div className="relative w-full h-44 sm:h-52 my-2">
        <svg
          viewBox="0 0 600 220"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>

            <linearGradient id="elevationGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
            
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Elevation Profile Silhouette below the highway */}
          <path
            d="M 60 140 C 200 200, 380 30, 540 80 L 540 210 L 60 210 Z"
            fill="url(#elevationGrad)"
          />

          {/* Subtle Secondary Feeder Roads */}
          <path
            d="M 120 210 Q 180 180 200 160"
            stroke="#27272a"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M 400 40 Q 420 80 460 100"
            stroke="#27272a"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Main Highway Path Background Outline */}
          <path
            d="M 60 140 C 200 200, 380 30, 540 80"
            stroke="#262626"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Main Active Highway Track */}
          <path
            d="M 60 140 C 200 200, 380 30, 540 80"
            stroke="url(#routeGradient)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#glow)"
          />

          {/* Start Origin Pin */}
          <circle cx={startX} cy={startY} r="8" fill="#10b981" />
          <circle cx={startX} cy={startY} r="3" fill="#ffffff" />
          <text x={startX - 10} y={startY + 26} fill="#a3a3a3" fontSize="11" fontWeight="600">
            {trip.origin.split(',')[0]}
          </text>

          {/* Waypoints Along Route */}
          {waypointsPositions.map((wp, index) => (
            <g key={index} className="transition-all hover:scale-110">
              <circle
                cx={wp.x}
                cy={wp.y}
                r="5"
                fill="#18181b"
                stroke={wp.isScenic ? '#f59e0b' : '#71717a'}
                strokeWidth="2"
              />
              {wp.isScenic && (
                <circle cx={wp.x} cy={wp.y} r="9" stroke="#f59e0b" strokeWidth="1" opacity="0.4" />
              )}
              <text
                x={wp.x}
                y={index % 2 === 0 ? wp.y - 12 : wp.y + 18}
                textAnchor="middle"
                fill={wp.isScenic ? '#fde68a' : '#a1a1aa'}
                fontSize="10"
                fontWeight="500"
              >
                {wp.name.split(' ')[0]} ({wp.eta})
              </text>
            </g>
          ))}

          {/* Destination Pin */}
          <circle cx={endX} cy={endY} r="8" fill="#f43f5e" />
          <circle cx={endX} cy={endY} r="3" fill="#ffffff" />
          <text x={endX - 25} y={endY - 14} fill="#f43f5e" fontSize="11" fontWeight="600">
            {trip.destination.split(',')[0]}
          </text>

          {/* Live Vehicle Pulse (when active / simulated progress) */}
          {progressPercent > 0 && (
            <g transform={`translate(${carX}, ${carY})`}>
              <circle r="12" fill="#38bdf8" opacity="0.3" className="animate-ping" />
              <circle r="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>

      {/* Waypoint Milestones List */}
      <div className="relative z-10 pt-2 border-t border-neutral-800/80">
        <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-2">
          Stops & Highway Waypoints
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-800/70 border border-neutral-700/60 text-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="font-medium">{trip.originLandmark || trip.origin}</span>
          </div>

          {trip.waypoints.map((wp, idx) => (
            <React.Fragment key={idx}>
              <span className="text-neutral-600">→</span>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-800/40 text-neutral-400">
                {wp.isScenic && <Camera className="w-3 h-3 text-amber-400" />}
                <span>{wp.name}</span>
                <span className="text-[10px] text-neutral-500 tabular-nums">({wp.eta})</span>
              </div>
            </React.Fragment>
          ))}

          <span className="text-neutral-600">→</span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-800/70 border border-neutral-700/60 text-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span className="font-medium">{trip.destinationLandmark || trip.destination}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
