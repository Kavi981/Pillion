import React, { useState, useEffect } from 'react';
import { Trip, IncidentAlert } from '../types';
import { useApp } from '../context/AppContext';
import { RouteMapVisualizer } from './RouteMapVisualizer';
import { updateLiveLocation } from '../lib/api';
import {
  X,
  AlertTriangle,
  Share2,
  Navigation,
  PhoneCall,
  ShieldAlert,
  Clock,
  MapPin,
  Check,
  Radio,
  Flame,
  Volume2,
  VolumeX
} from 'lucide-react';

interface LiveTrackingModalProps {
  trip: Trip;
  onClose: () => void;
}

export const LiveTrackingModal: React.FC<LiveTrackingModalProps> = ({ trip, onClose }) => {
  const { currentUser, triggerSos, incidentAlerts, resolveSos } = useApp();

  // Progress simulation (0 to 100%)
  const [progress, setProgress] = useState(38);
  const [currentSpeed, setCurrentSpeed] = useState(72);
  const [isCopied, setIsCopied] = useState(false);
  
  // Emergency SOS state
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [activeAlert, setActiveAlert] = useState<IncidentAlert | null>(
    incidentAlerts.find(a => a.tripId === trip.id && a.status === 'ACTIVE') || null
  );
  const [isSirenPlaying, setIsSirenPlaying] = useState(false);

  // Simulated GPS movement
  useEffect(() => {
    let lastLocation = { lat: 14.1523, lng: 75.6412 };
    const watchId = navigator.geolocation?.watchPosition(position => {
      lastLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    });

    const timer = setInterval(() => {
      setProgress(prev => {
        const nextProgress = prev >= 100 ? 15 : prev + 0.5;
        void updateLiveLocation(trip.id, nextProgress, lastLocation);
        return nextProgress;
      });
      // Natural speed variation around 70-80 km/h
      setCurrentSpeed(68 + Math.floor(Math.sin(Date.now() / 1500) * 8));
    }, 2000);
    return () => {
      clearInterval(timer);
      if (watchId !== undefined) navigator.geolocation?.clearWatch(watchId);
    };
  }, [trip.id]);

  // SOS Countdown handler
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sosCountdown !== null && sosCountdown > 0) {
      interval = setInterval(() => {
        setSosCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else if (sosCountdown === 0) {
      const alert = triggerSos(trip.id, {
        lat: 14.1523,
        lng: 75.6412,
        address: `${trip.origin.split(',')[0]} - ${trip.destination.split(',')[0]} Highway NH48 (KM 294 near Toll Plaza)`,
      });
      setActiveAlert(alert);
      setSosCountdown(null);
      playSiren();
    }
    return () => clearInterval(interval);
  }, [sosCountdown]);

  // Audio tone siren generator using Web Audio API (robust, zero dependencies)
  const playSiren = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1000, ctx.currentTime + 0.4);
      osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.8);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.5);
      setIsSirenPlaying(true);
      setTimeout(() => setIsSirenPlaying(false), 2500);
    } catch {
      // Audio not permitted without interaction or in headless mode
    }
  };

  const handleCopyShareLink = () => {
    const trackingUrl = `https://pillion.travel/live/${trip.id}?token=gps_${Date.now().toString(36)}`;
    navigator.clipboard?.writeText(trackingUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const remainingKm = Math.round(trip.distanceKm * (1 - progress / 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden my-6">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/90">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <div>
              <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                Live GPS Active Tracking
              </span>
              <h2 className="text-base font-bold text-white tracking-tight">
                {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyShareLink}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Link Copied' : 'Share Live Link'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Active SOS Banner if triggered */}
          {activeAlert && activeAlert.status === 'ACTIVE' && (
            <div className="p-4 rounded-xl bg-red-950/80 border-2 border-red-500/80 text-white space-y-3 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-red-200 uppercase tracking-wide">
                      Emergency Alert Active (SOS Broadcasted)
                    </h3>
                    <p className="text-xs text-neutral-300 mt-0.5">
                      Live coordinates dispatched to emergency contacts & police hotline.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    resolveSos(activeAlert.id);
                    setActiveAlert(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-700 text-xs font-semibold text-neutral-300 hover:text-white"
                >
                  I Am Safe (Cancel Alert)
                </button>
              </div>

              <div className="text-xs bg-black/40 p-2.5 rounded-lg space-y-1 font-mono">
                <p>📍 Location: {activeAlert.location.address}</p>
                <p>🛰️ Coordinates: {activeAlert.location.lat.toFixed(4)}, {activeAlert.location.lng.toFixed(4)}</p>
                <p>📲 Notified: {activeAlert.notifiedContacts.join(', ')}</p>
              </div>
            </div>
          )}

          {/* Interactive Route Map with Live Marker */}
          <RouteMapVisualizer trip={trip} progressPercent={progress} />

          {/* Live Telemetry Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 text-xs">
            <div>
              <span className="text-neutral-400 block">Current Highway Speed</span>
              <span className="text-xl font-bold text-amber-400 mt-0.5 block tabular-nums font-mono">
                {currentSpeed} km/h
              </span>
              <span className="text-emerald-400 text-[10px]">Cruise Speed · Smooth</span>
            </div>

            <div>
              <span className="text-neutral-400 block">Distance Remaining</span>
              <span className="text-xl font-bold text-white mt-0.5 block tabular-nums font-mono">
                {remainingKm} km
              </span>
              <span className="text-neutral-400 text-[10px]">{Math.round(progress)}% of route completed</span>
            </div>

            <div>
              <span className="text-neutral-400 block">Next Scheduled Stop</span>
              <span className="font-semibold text-neutral-200 mt-1 block truncate">
                {trip.waypoints[0]?.name || 'Destination Junction'}
              </span>
              <span className="text-neutral-400 text-[10px]">ETA: in ~22 mins</span>
            </div>

            <div>
              <span className="text-neutral-400 block">Vehicle & Host</span>
              <span className="font-semibold text-neutral-200 mt-1 block truncate">
                {trip.vehicleModel}
              </span>
              <span className="text-neutral-400 text-[10px]">{trip.licensePlate}</span>
            </div>
          </div>

          {/* Emergency Safety Actions & Panic SOS */}
          <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  <span>Pillion 24x7 Safety & Incident Shield</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Real-time location is monitored. Trigger SOS instantly if you feel unsafe or encounter roadside emergency.
                </p>
              </div>

              {/* Siren audio indicator */}
              <button
                onClick={playSiren}
                title="Test safety chime"
                className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
              >
                {isSirenPlaying ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            {/* Quick Emergency Hotlines & SOS Panic Button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              {/* SOS Panic Trigger */}
              {sosCountdown !== null ? (
                <div className="w-full sm:w-1/2 p-3 rounded-xl bg-red-600 border border-red-500 text-center text-white space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Sending SOS in {sosCountdown} seconds...
                  </p>
                  <p className="text-[11px] text-red-100">
                    Broadcasting live coordinates to {currentUser.emergencyContacts.length} contacts
                  </p>
                  <button
                    onClick={() => setSosCountdown(null)}
                    className="px-4 py-1.5 rounded-lg bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-900"
                  >
                    Cancel (False Alarm)
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSosCountdown(3)}
                  className="w-full sm:w-1/2 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Trigger Emergency SOS Panic Button</span>
                </button>
              )}

              {/* Direct Dial Emergency Hotline */}
              <div className="w-full sm:w-1/2 flex items-center gap-2">
                <a
                  href="tel:112"
                  className="flex-1 py-3 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-center text-xs font-semibold text-neutral-200 transition-colors flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <span>Police / EMS (112)</span>
                </a>

                <a
                  href="tel:1033"
                  className="flex-1 py-3 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-center text-xs font-semibold text-neutral-200 transition-colors flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-amber-400" />
                  <span>Highway Patrol (1033)</span>
                </a>
              </div>
            </div>

            {/* Emergency Contacts List */}
            <div className="pt-2 text-xs text-neutral-400">
              <span className="font-medium text-neutral-300">Registered Emergency Contacts: </span>
              {currentUser.emergencyContacts.map((c, i) => (
                <span key={i}>
                  {c.name} ({c.phone}){i < currentUser.emergencyContacts.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
