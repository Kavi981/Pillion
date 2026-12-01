import React, { useState } from 'react';
import { Trip, User } from '../types';
import { useApp } from '../context/AppContext';
import { RouteMapVisualizer } from './RouteMapVisualizer';
import {
  X,
  ShieldCheck,
  Zap,
  MapPin,
  Clock,
  Car,
  Bike,
  Luggage,
  AlertCircle,
  MessageCircle,
  CheckCircle2,
  Users,
  Sparkles,
  Info
} from 'lucide-react';

interface RideDetailsModalProps {
  trip: Trip;
  onClose: () => void;
}

export const RideDetailsModal: React.FC<RideDetailsModalProps> = ({ trip, onClose }) => {
  const {
    currentUser,
    allUsers,
    requestBooking,
    bookings,
    setActiveChatTrip,
    setIsVerificationModalOpen,
  } = useApp();

  const driver = allUsers.find(u => u.id === trip.driverId);
  const existingBooking = bookings.find(
    b => b.tripId === trip.id && b.travelerId === currentUser.id
  );

  const [requestedSeats, setRequestedSeats] = useState(1);
  const [travelerNote, setTravelerNote] = useState('');
  const [pickupPoint, setPickupPoint] = useState(trip.originLandmark || trip.origin);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const isUserDriver = trip.driverId === currentUser.id;

  const handleBooking = () => {
    requestBooking(trip.id, requestedSeats, travelerNote, pickupPoint);
    setBookingSuccess(true);
  };

  const luggageExplanation = {
    backpacks_only: 'Strictly 1 backpack (≤35L) per traveler. Ideal for motorcycle pillion or compact boots.',
    medium_bags: '1 cabin-sized trolley or medium duffel bag per traveler + 1 small laptop/camera backpack.',
    large_suitcases: 'Full-sized suitcases allowed. Ample boot and roof rack space available.',
  }[trip.luggageLimit];

  const totalCost = trip.costBreakdown.totalPerSeat * requestedSeats;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden my-6">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div>
            <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              Ride Details & Fuel Split
            </span>
            <h2 className="text-lg font-bold text-white tracking-tight">
              {trip.origin.split(',')[0]} to {trip.destination.split(',')[0]}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Interactive Route Map */}
          <RouteMapVisualizer trip={trip} />

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 text-xs">
            <div>
              <span className="text-neutral-400 block">Departure</span>
              <span className="font-semibold text-white mt-0.5 block">{trip.departureDate}</span>
              <span className="text-neutral-400 font-medium block">{trip.departureTime}</span>
            </div>
            <div>
              <span className="text-neutral-400 block">Duration & Distance</span>
              <span className="font-semibold text-white mt-0.5 block tabular-nums">{trip.distanceKm} km</span>
              <span className="text-neutral-400 font-medium block">{trip.estimatedDuration}</span>
            </div>
            <div>
              <span className="text-neutral-400 block">Vehicle Spec</span>
              <span className="font-semibold text-white mt-0.5 block truncate">{trip.vehicleModel}</span>
              <span className="text-neutral-400 font-medium block">{trip.licensePlate}</span>
            </div>
            <div>
              <span className="text-neutral-400 block">Seats Available</span>
              <span className="font-semibold text-amber-400 mt-0.5 block tabular-nums">
                {trip.availableSeats} of {trip.totalSeats} seats
              </span>
              <span className="text-neutral-400 font-medium block">
                {trip.preferences.instantBooking ? 'Instant Booking' : 'Driver Approval'}
              </span>
            </div>
          </div>

          {/* Fuel & Toll Split Cost Breakdown */}
          <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-neutral-200">
                Automated Fair-Share Cost Breakdown
              </span>
              <span className="text-xs text-neutral-400">P2P No-Profit Formula</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-neutral-300">
                <span>Calculated Fuel Split (based on highway mileage)</span>
                <span className="tabular-nums font-mono">₹{trip.costBreakdown.fuelCost}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Fastag Highway Tolls & Expressways</span>
                <span className="tabular-nums font-mono">₹{trip.costBreakdown.tollEstimate}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Pillion Community Safety & Incident Cover</span>
                <span className="tabular-nums font-mono">₹{trip.costBreakdown.platformSafetyFee}</span>
              </div>
              <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-sm font-bold text-white">
                <span>Cost Per Seat</span>
                <span className="text-amber-400 tabular-nums font-mono">₹{trip.costBreakdown.totalPerSeat}</span>
              </div>
            </div>
          </div>

          {/* Driver Profile & Trust Verification */}
          <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
                  <img
                    src={driver?.profilePicUrl}
                    alt={driver?.fullName || 'Driver'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-white">{driver?.fullName}</h4>
                    {driver?.isVerified && (
                      <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-0.5">
                        <ShieldCheck className="w-3.5 h-3.5" /> ID Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                    <span className="text-amber-400 font-semibold tabular-nums">★ {driver?.trustScore.toFixed(2)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{driver?.totalTripsHosted} rides hosted</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{driver?.gender} ({driver?.age}y)</span>
                  </div>
                </div>
              </div>

              {existingBooking?.status === 'ACCEPTED' && (
                <button
                  onClick={() => {
                    onClose();
                    setActiveChatTrip(trip);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Open Chat</span>
                </button>
              )}
            </div>

            <p className="mt-3 text-xs text-neutral-300 leading-relaxed italic">
              "{driver?.bio}"
            </p>

            {/* Driver Vibe Tags */}
            <div className="mt-3 pt-3 border-t border-neutral-800/80">
              <span className="text-[11px] text-neutral-400 block mb-1.5">Host Vibes & Preferences</span>
              <div className="flex flex-wrap gap-1.5">
                {trip.vibeTags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 capitalize"
                  >
                    {tag.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Luggage Policy & Guidelines */}
          <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <div className="flex items-start gap-3">
              <Luggage className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-white">Luggage Policy</h4>
                <p className="text-xs text-neutral-300 mt-0.5">{luggageExplanation}</p>
                <p className="text-[11px] text-neutral-400 mt-2">
                  <strong className="text-neutral-300">Pickup Notes:</strong> {trip.pickupNotes}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Action / Status Form */}
          {isUserDriver ? (
            <div className="p-4 rounded-xl bg-amber-400/10 border border-amber-400/20 text-center">
              <p className="text-xs font-semibold text-amber-300">You are the host of this trip</p>
              <p className="text-xs text-neutral-400 mt-1">
                You can manage passenger requests from your Driver Dashboard.
              </p>
            </div>
          ) : bookingSuccess || existingBooking ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white">
                    {existingBooking?.status === 'ACCEPTED'
                      ? 'Seat Confirmed!'
                      : 'Join Request Sent to Driver'}
                  </h4>
                  <p className="text-xs text-neutral-300 mt-1">
                    {existingBooking?.status === 'ACCEPTED'
                      ? 'Your seat has been reserved. You can now chat directly with the driver to coordinate exact pickup.'
                      : 'The host will review your verified profile. You will receive immediate notification once accepted.'}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        setActiveChatTrip(trip);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Coordinate in Chat</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Book Your Seat</h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {trip.preferences.instantBooking
                      ? 'Instant confirmation. No waiting required.'
                      : 'Driver confirms within 15 minutes.'}
                  </p>
                </div>

                {/* Seat Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-400">Seats:</span>
                  <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-800 rounded-lg p-1">
                    {[1, 2, 3].slice(0, trip.availableSeats).map(num => (
                      <button
                        key={num}
                        onClick={() => setRequestedSeats(num)}
                        className={`w-7 h-7 rounded text-xs font-semibold transition-colors ${
                          requestedSeats === num
                            ? 'bg-amber-400 text-neutral-950'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pickup location note */}
              <div>
                <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                  Preferred Pickup Spot
                </label>
                <input
                  type="text"
                  value={pickupPoint}
                  onChange={e => setPickupPoint(e.target.value)}
                  placeholder="e.g. Indiranagar Metro Exit B"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Traveler Note to Host */}
              <div>
                <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                  Quick Intro / Luggage Note to {driver?.fullName.split(' ')[0]}
                </label>
                <input
                  type="text"
                  value={travelerNote}
                  onChange={e => setTravelerNote(e.target.value)}
                  placeholder="e.g. Traveling light with a camera bag, punctual at pickup spot!"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Trust Check Alert */}
              {!currentUser.isVerified && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-xs">
                  <span className="text-amber-300">
                    Get ID verified to increase driver acceptance rate by 80%
                  </span>
                  <button
                    onClick={() => setIsVerificationModalOpen(true)}
                    className="text-amber-400 font-semibold hover:underline"
                  >
                    Verify ID
                  </button>
                </div>
              )}

              {/* Total & Action Button */}
              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-neutral-400 block">Total Fuel Split ({requestedSeats} seat{requestedSeats > 1 ? 's' : ''})</span>
                  <span className="text-xl font-bold text-amber-400 tabular-nums">
                    ₹{totalCost}
                  </span>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={trip.availableSeats === 0}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  {trip.preferences.instantBooking ? (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Instant Book (₹{totalCost})</span>
                    </>
                  ) : (
                    <span>Request to Join (₹{totalCost})</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
