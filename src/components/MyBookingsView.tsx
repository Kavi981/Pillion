import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trip, Booking } from '../types';
import {
  Car,
  Bike,
  ShieldCheck,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Star,
  XCircle,
  CheckCircle,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const MyBookingsView: React.FC = () => {
  const {
    currentUser,
    getUserBookings,
    allUsers,
    getTripById,
    setActiveChatTrip,
    setActiveLiveTrip,
    setSelectedTripForModal,
    setReviewModalData,
    respondToBooking,
  } = useApp();

  const [filterTab, setFilterTab] = useState<'all' | 'accepted' | 'pending'>('all');
  const myBookings = getUserBookings(currentUser.id);

  const filteredBookings = myBookings.filter(b => {
    if (filterTab === 'accepted') return b.status === 'ACCEPTED';
    if (filterTab === 'pending') return b.status === 'PENDING';
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1 uppercase tracking-wider">
            <span>Passenger Portal</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span>{currentUser.fullName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
            My Booked Journeys & Rides
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Track confirmation status, communicate with your driver, and follow active highway GPS.
          </p>
        </div>

        {/* Tab Filter */}
        <div className="flex items-center gap-1 p-1 bg-neutral-900 rounded-xl border border-neutral-800 text-xs">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterTab === 'all'
                ? 'bg-amber-400 text-neutral-950 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Bookings ({myBookings.length})
          </button>
          <button
            onClick={() => setFilterTab('accepted')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterTab === 'accepted'
                ? 'bg-amber-400 text-neutral-950 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Confirmed
          </button>
          <button
            onClick={() => setFilterTab('pending')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              filterTab === 'pending'
                ? 'bg-amber-400 text-neutral-950 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Pending
          </button>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="my-16 text-center max-w-md mx-auto p-8 rounded-2xl bg-neutral-900 border border-neutral-800">
          <div className="w-12 h-12 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center mx-auto mb-4 text-amber-400">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Bookings in this Category</h3>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Search for available road trips and daily commutes from the Find Rides feed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBookings.map(booking => {
            const trip = getTripById(booking.tripId);
            if (!trip) return null;
            const driver = allUsers.find(u => u.id === trip.driverId);

            return (
              <div
                key={booking.id}
                className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  {/* Top Status & Date */}
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-neutral-400 font-medium">
                      {trip.departureDate} at {trip.departureTime}
                    </span>

                    <div>
                      {booking.status === 'ACCEPTED' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Confirmed
                        </span>
                      )}
                      {booking.status === 'PENDING' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 font-semibold text-[11px] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Awaiting Host
                        </span>
                      )}
                      {booking.status === 'REJECTED' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 font-semibold text-[11px]">
                          Declined
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Route Title */}
                  <h3
                    onClick={() => setSelectedTripForModal(trip)}
                    className="text-lg font-bold text-white hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Pickup: <span className="text-neutral-200">{booking.pickupPoint}</span>
                  </p>

                  {/* Booking details */}
                  <div className="my-3 pt-3 border-t border-neutral-800/80 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Seats Booked</span>
                      <span className="font-semibold text-white mt-0.5 block tabular-nums">
                        {booking.seatsBooked} Seat{booking.seatsBooked > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Fuel Share</span>
                      <span className="font-semibold text-amber-400 mt-0.5 block tabular-nums">
                        ₹{trip.costBreakdown.totalPerSeat * booking.seatsBooked}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Vehicle</span>
                      <span className="font-semibold text-neutral-200 mt-0.5 block truncate">
                        {trip.vehicleModel}
                      </span>
                    </div>
                  </div>

                  {/* Driver Card */}
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={driver?.profilePicUrl}
                        alt={driver?.fullName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover border border-neutral-700"
                      />
                      <div>
                        <div className="flex items-center gap-1 font-semibold text-white">
                          <span>{driver?.fullName}</span>
                          {driver?.isVerified && (
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          )}
                        </div>
                        <span className="text-neutral-400 text-[11px]">★ {driver?.trustScore.toFixed(2)} Driver Rating</span>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono text-neutral-400">{trip.licensePlate}</span>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveChatTrip(trip)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span>Chat</span>
                    </button>

                    <button
                      onClick={() => setSelectedTripForModal(trip)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      <span>Route Info</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {trip.status === 'IN_TRANSIT' && (
                      <button
                        onClick={() => setActiveLiveTrip(trip)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer animate-pulse"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Live GPS</span>
                      </button>
                    )}

                    {booking.status === 'ACCEPTED' && driver && (
                      <button
                        onClick={() =>
                          setReviewModalData({
                            trip,
                            targetUser: driver,
                            role: 'driver',
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
