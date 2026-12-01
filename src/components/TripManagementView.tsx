import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trip, Booking, User } from '../types';
import {
  Car,
  Bike,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  CheckCheck,
  MessageCircle,
  Plus,
  Users,
  MapPin,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const TripManagementView: React.FC = () => {
  const {
    currentUser,
    getUserTrips,
    bookings,
    allUsers,
    respondToBooking,
    updateTripStatus,
    setActiveLiveTrip,
    setActiveChatTrip,
    setIsPostTripModalOpen,
    setSelectedTripForModal,
  } = useApp();

  const myHostedTrips = getUserTrips(currentUser.id);
  const [selectedTripId, setSelectedTripId] = useState<string>(myHostedTrips[0]?.id || '');

  const activeSelectedTrip = myHostedTrips.find(t => t.id === selectedTripId) || myHostedTrips[0];
  const tripBookings = activeSelectedTrip ? bookings.filter(b => b.tripId === activeSelectedTrip.id) : [];

  const handleStartTrip = (trip: Trip) => {
    updateTripStatus(trip.id, 'IN_TRANSIT');
    setActiveLiveTrip(trip);
  };

  const handleCompleteTrip = (trip: Trip) => {
    updateTripStatus(trip.id, 'COMPLETED');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1 uppercase tracking-wider">
            <span>Driver Control Console</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="capitalize">{currentUser.fullName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
            Manage Posted Trips & Requests
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Review incoming passenger seat requests, verify traveler credentials, and start live GPS journeys.
          </p>
        </div>

        <button
          onClick={() => setIsPostTripModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs shadow-md transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post Another Ride</span>
        </button>
      </div>

      {myHostedTrips.length === 0 ? (
        <div className="my-16 text-center max-w-md mx-auto p-8 rounded-2xl bg-neutral-900 border border-neutral-800">
          <div className="w-12 h-12 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center mx-auto mb-4 text-amber-400">
            <Car className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Hosted Rides Yet</h3>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Going on an intercity road trip or your daily commute? Offer empty seats, split highway tolls, and meet great travel companions.
          </p>
          <button
            onClick={() => setIsPostTripModalOpen(true)}
            className="mt-5 px-4 py-2 rounded-xl bg-amber-400 text-neutral-950 text-xs font-bold hover:bg-amber-300 transition-colors"
          >
            Post Your First Trip
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: List of Hosted Trips */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
              Your Hosted Rides ({myHostedTrips.length})
            </p>

            {myHostedTrips.map(trip => {
              const pendingRequestsCount = bookings.filter(
                b => b.tripId === trip.id && b.status === 'PENDING'
              ).length;
              const isSelected = activeSelectedTrip?.id === trip.id;

              return (
                <div
                  key={trip.id}
                  onClick={() => setSelectedTripId(trip.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'border-amber-400 bg-neutral-900 shadow-lg'
                      : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700 hover:bg-neutral-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
                    <span className="capitalize">{trip.vehicleType} · {trip.departureDate}</span>
                    <span className={`font-semibold ${
                      trip.status === 'IN_TRANSIT' ? 'text-emerald-400' :
                      trip.status === 'COMPLETED' ? 'text-neutral-500' : 'text-amber-400'
                    }`}>
                      {trip.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white truncate">
                    {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
                  </h3>

                  <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                    <span className="text-neutral-400 tabular-nums">
                      {trip.availableSeats} of {trip.totalSeats} seats open
                    </span>

                    {pendingRequestsCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-semibold text-[11px] animate-pulse">
                        {pendingRequestsCount} Pending Request{pendingRequestsCount > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="text-neutral-500 text-[11px]">All clear</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Selected Trip Details & Incoming Requests */}
          {activeSelectedTrip && (
            <div className="lg:col-span-8 space-y-6">
              {/* Trip Overview Banner */}
              <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-800">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                      <span>{activeSelectedTrip.departureDate} at {activeSelectedTrip.departureTime}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activeSelectedTrip.distanceKm} km</span>
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      {activeSelectedTrip.origin} to {activeSelectedTrip.destination}
                    </h2>
                    <p className="text-xs text-neutral-400 mt-1">
                      Vehicle: <span className="text-neutral-200">{activeSelectedTrip.vehicleModel}</span> ({activeSelectedTrip.licensePlate})
                    </p>
                  </div>

                  {/* Trip Live Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {activeSelectedTrip.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleStartTrip(activeSelectedTrip)}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Live Journey</span>
                      </button>
                    )}

                    {activeSelectedTrip.status === 'IN_TRANSIT' && (
                      <>
                        <button
                          onClick={() => setActiveLiveTrip(activeSelectedTrip)}
                          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>Open Live GPS</span>
                        </button>
                        <button
                          onClick={() => handleCompleteTrip(activeSelectedTrip)}
                          className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Complete Trip
                        </button>
                      </>
                    )}

                    {activeSelectedTrip.status === 'COMPLETED' && (
                      <span className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-400 text-xs font-medium flex items-center gap-1">
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> Trip Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Waypoints & Financial Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
                  <div>
                    <span className="text-neutral-400 block">Fuel Split Asking</span>
                    <span className="font-bold text-amber-400 text-base mt-0.5 block tabular-nums">
                      ₹{activeSelectedTrip.costBreakdown.totalPerSeat}
                    </span>
                    <span className="text-neutral-500 text-[10px]">per passenger</span>
                  </div>

                  <div>
                    <span className="text-neutral-400 block">Seats Remaining</span>
                    <span className="font-bold text-white text-base mt-0.5 block tabular-nums">
                      {activeSelectedTrip.availableSeats} of {activeSelectedTrip.totalSeats}
                    </span>
                    <span className="text-neutral-500 text-[10px]">available</span>
                  </div>

                  <div>
                    <span className="text-neutral-400 block">Luggage Limit</span>
                    <span className="font-semibold text-neutral-200 mt-1 block capitalize">
                      {activeSelectedTrip.luggageLimit.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <span className="text-neutral-400 block">Route Action</span>
                    <button
                      onClick={() => setSelectedTripForModal(activeSelectedTrip)}
                      className="text-amber-400 hover:underline mt-1 font-semibold block"
                    >
                      View Route & Map →
                    </button>
                  </div>
                </div>
              </div>

              {/* Passenger Requests Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">
                    Passenger Join Requests & Travelers ({tripBookings.length})
                  </h3>
                  <span className="text-xs text-neutral-400">
                    Verify trust scores before accepting
                  </span>
                </div>

                {tripBookings.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400">
                    No join requests yet for this journey. Rides appear immediately in search feed.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tripBookings.map(booking => {
                      const traveler = allUsers.find(u => u.id === booking.travelerId);

                      return (
                        <div
                          key={booking.id}
                          className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
                                <img
                                  src={traveler?.profilePicUrl}
                                  alt={traveler?.fullName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-sm font-bold text-white">
                                    {traveler?.fullName}
                                  </h4>
                                  {traveler?.isVerified && (
                                    <span className="text-[11px] text-emerald-400 flex items-center gap-0.5">
                                      <ShieldCheck className="w-3.5 h-3.5" /> ID Verified
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                                  <span className="tabular-nums font-semibold text-amber-400">
                                    ★ {traveler?.trustScore.toFixed(2)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{booking.seatsBooked} seat{booking.seatsBooked > 1 ? 's' : ''}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="capitalize">{traveler?.gender}</span>
                                </div>
                              </div>
                            </div>

                            {/* Status badge */}
                            <div>
                              {booking.status === 'ACCEPTED' && (
                                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                                  Accepted & Booked
                                </span>
                              )}
                              {booking.status === 'REJECTED' && (
                                <span className="px-2.5 py-1 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
                                  Declined
                                </span>
                              )}
                              {booking.status === 'PENDING' && (
                                <span className="px-2.5 py-1 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs font-semibold">
                                  Pending Approval
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Intro note & pickup point */}
                          <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs space-y-1">
                            <p className="text-neutral-300">
                              <strong className="text-neutral-400">Requested Pickup:</strong> {booking.pickupPoint}
                            </p>
                            {booking.travelerNote && (
                              <p className="text-neutral-300 italic">
                                "{booking.travelerNote}"
                              </p>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center justify-between pt-1">
                            <button
                              onClick={() => setActiveChatTrip(activeSelectedTrip)}
                              className="text-xs text-neutral-400 hover:text-white flex items-center gap-1.5 transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-amber-400" />
                              <span>Coordinate in Chat</span>
                            </button>

                            {booking.status === 'PENDING' && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => respondToBooking(booking.id, 'REJECTED')}
                                  className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                >
                                  Decline
                                </button>
                                <button
                                  onClick={() => respondToBooking(booking.id, 'ACCEPTED')}
                                  className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold transition-colors cursor-pointer shadow-sm"
                                >
                                  Accept Passenger
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
