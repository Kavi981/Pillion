import React from 'react';
import { Trip, User } from '../types';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  Zap,
  Bike,
  Car,
  Clock,
  MapPin,
  Luggage,
  Users,
  Heart,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface RideCardProps {
  trip: Trip;
  onSelect: (trip: Trip) => void;
}

export const RideCard: React.FC<RideCardProps> = ({ trip, onSelect }) => {
  const { allUsers, currentUser } = useApp();
  const driver = allUsers.find(u => u.id === trip.driverId);

  // Calculate vibe match count with current user
  const matchingVibes = trip.vibeTags.filter(v => currentUser.vibeTags.includes(v));

  const luggageLabel = {
    backpacks_only: 'Backpacks only (≤35L)',
    medium_bags: 'Medium duffels/bags',
    large_suitcases: 'Large suitcases welcome',
  }[trip.luggageLimit];

  const vehicleIcon = trip.vehicleType === 'bike' ? (
    <Bike className="w-4 h-4 text-amber-400" />
  ) : (
    <Car className="w-4 h-4 text-amber-400" />
  );

  return (
    <div
      onClick={() => onSelect(trip)}
      className="group relative rounded-2xl bg-neutral-900/80 border border-neutral-800 p-5 hover:border-neutral-700 hover:bg-neutral-900 transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Route & Cost per Seat */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Unboxed Metadata Header Line */}
            <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1.5 flex-wrap">
              <span className="font-semibold text-neutral-300 capitalize">{trip.vehicleType === 'bike' ? 'Pillion Motorcycle' : trip.vehicleType}</span>
              <span aria-hidden="true">·</span>
              <span>{trip.departureDate}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white font-medium">{trip.departureTime}</span>
              {trip.preferences.womenOnly && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-pink-400 font-semibold">Women-Only</span>
                </>
              )}
            </div>

            {/* Origin & Destination Display */}
            <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-amber-400 transition-colors truncate">
              {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
            </h3>
            <p className="text-xs text-neutral-400 truncate mt-0.5">
              via {trip.waypoints.map(w => w.name.split(' ')[0]).join(', ')}
            </p>
          </div>

          {/* Cost per seat */}
          <div className="text-right shrink-0">
            <div className="text-2xl font-bold text-amber-400 tabular-nums">
              ₹{trip.costBreakdown.totalPerSeat}
            </div>
            <p className="text-[11px] text-neutral-400">fuel & toll split / seat</p>
          </div>
        </div>

        {/* Route Details Line */}
        <div className="my-4 pt-3 border-t border-neutral-800/80 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[11px] text-neutral-400">Pickup Landmark</span>
            <span className="font-medium text-neutral-200 truncate block mt-0.5">
              {trip.originLandmark || trip.origin}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-neutral-400">Distance & Time</span>
            <span className="font-medium text-neutral-200 truncate block mt-0.5 tabular-nums">
              {trip.distanceKm} km · {trip.estimatedDuration}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="block text-[11px] text-neutral-400">Luggage Limit</span>
            <span className="font-medium text-neutral-200 truncate block mt-0.5">
              {luggageLabel}
            </span>
          </div>
        </div>

        {/* Vibe compatibility text indicator if matches */}
        {matchingVibes.length > 0 && (
          <div className="mb-4 text-xs text-amber-300/90 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{matchingVibes.length} shared vibe tags with you (e.g. {matchingVibes.map(v => v.replace('_', ' ')).slice(0, 2).join(', ')})</span>
          </div>
        )}
      </div>

      {/* Driver Footer Row */}
      <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between gap-3">
        {/* Driver identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-full overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
            <img
              src={driver?.profilePicUrl}
              alt={driver?.fullName || 'Driver'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-white truncate">
                {driver?.fullName}
              </span>
              {driver?.isVerified && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
              <span className="tabular-nums">★ {driver?.trustScore.toFixed(2)}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{trip.vehicleModel}</span>
            </div>
          </div>
        </div>

        {/* Available seats & Action */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-xs font-semibold text-white tabular-nums">
              {trip.availableSeats} of {trip.totalSeats}
            </span>
            <span className="text-[11px] text-neutral-400 block">seats left</span>
          </div>

          <button
            onClick={e => {
              e.stopPropagation();
              onSelect(trip);
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-neutral-800 text-white group-hover:bg-amber-400 group-hover:text-neutral-950 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            {trip.preferences.instantBooking ? (
              <>
                <Zap className="w-3.5 h-3.5 text-amber-400 group-hover:text-neutral-950" />
                <span>Instant Book</span>
              </>
            ) : (
              <>
                <span>View Route</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
