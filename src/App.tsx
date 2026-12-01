import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { PillionLogo } from './components/PillionLogo';
import { HeroSearch } from './components/HeroSearch';
import { RideCard } from './components/RideCard';
import { RideDetailsModal } from './components/RideDetailsModal';
import { PostTripModal } from './components/PostTripModal';
import { VerificationModal } from './components/VerificationModal';
import { SecureChatModal } from './components/SecureChatModal';
import { LiveTrackingModal } from './components/LiveTrackingModal';
import { ReviewModal } from './components/ReviewModal';
import { TripManagementView } from './components/TripManagementView';
import { MyBookingsView } from './components/MyBookingsView';
import { SafetyView } from './components/SafetyView';
import {
  Compass,
  Car,
  Bike,
  ShieldCheck,
  Zap,
  Users,
  Fuel,
  Sparkles,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Lock,
  Heart
} from 'lucide-react';

const MainContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'discover' | 'bookings' | 'hosted' | 'safety'>('discover');

  const {
    trips,
    filters,
    resetFilters,
    selectedTripForModal,
    setSelectedTripForModal,
    isPostTripModalOpen,
    setIsPostTripModalOpen,
    isVerificationModalOpen,
    setIsVerificationModalOpen,
    activeChatTrip,
    setActiveChatTrip,
    activeLiveTrip,
    setActiveLiveTrip,
    reviewModalData,
    setReviewModalData,
    allUsers,
  } = useApp();

  // Filter rides based on user inputs
  const filteredTrips = trips.filter(trip => {
    // Origin check
    if (filters.origin && !trip.origin.toLowerCase().includes(filters.origin.toLowerCase()) && !trip.originLandmark?.toLowerCase().includes(filters.origin.toLowerCase())) {
      return false;
    }
    // Destination check
    if (filters.destination && !trip.destination.toLowerCase().includes(filters.destination.toLowerCase()) && !trip.destinationLandmark?.toLowerCase().includes(filters.destination.toLowerCase())) {
      return false;
    }
    // Vehicle type
    if (filters.vehicleType !== 'all' && trip.vehicleType !== filters.vehicleType) {
      return false;
    }
    // Women only
    if (filters.womenOnly && !trip.preferences.womenOnly) {
      return false;
    }
    // Instant booking
    if (filters.instantBookingOnly && !trip.preferences.instantBooking) {
      return false;
    }
    // Verified only
    if (filters.verifiedOnly) {
      const driver = allUsers.find(u => u.id === trip.driverId);
      if (!driver?.isVerified) return false;
    }
    // Price budget
    if (trip.costBreakdown.totalPerSeat > filters.maxCost) {
      return false;
    }
    // Vibe tags
    if (filters.selectedVibeTags.length > 0) {
      const hasMatchingVibe = filters.selectedVibeTags.some(tag => trip.vibeTags.includes(tag));
      if (!hasMatchingVibe) return false;
    }
    // Seats check
    if (trip.availableSeats < filters.seats) {
      return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-400 selection:text-neutral-950">
      {/* Top Bar with Top Bar Contract */}
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main View Router */}
      <main className="flex-1">
        {currentTab === 'discover' && (
          <div>
            {/* Hero & Search Console */}
            <HeroSearch />

            {/* Rides Feed Section */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="font-semibold text-white">Active Peer Rides</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{filteredTrips.length} available today</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display mt-0.5">
                    Explore Intercity Seats & Pillion Rides
                  </h2>
                </div>

                <div className="text-xs text-neutral-400">
                  Fair fuel split · Zero commercial surge pricing
                </div>
              </div>

              {/* Ride Cards Grid */}
              {filteredTrips.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-neutral-900 border border-neutral-800 max-w-lg mx-auto">
                  <div className="w-12 h-12 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center mx-auto mb-3 text-amber-400">
                    <Compass className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">No Matching Rides Found</h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    Try adjusting your search criteria, clearing specific filters, or be the first to host this journey!
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-3">
                    <button
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                    <button
                      onClick={() => setIsPostTripModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Publish Ride on this Route
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTrips.map(trip => (
                    <RideCard
                      key={trip.id}
                      trip={trip}
                      onSelect={selected => setSelectedTripForModal(selected)}
                    />
                  ))}
                </div>
              )}

              {/* Value Proposition & Trust Section */}
              <div className="mt-16 pt-12 border-t border-neutral-800/80">
                <div className="max-w-2xl mb-8">
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                    How Pillion Operates
                  </span>
                  <h3 className="text-2xl font-bold text-white tracking-tight font-display mt-1">
                    The Smart Alternative to Lonely Drives
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                      <Fuel className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-white text-sm">Automated Fair Split</h4>
                    <p className="text-neutral-400 leading-relaxed">
                      Costs are mathematically distributed based on highway fuel consumption and Fastag tolls. Pure cost sharing, no taxi markups.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-white text-sm">Strict ID & Trust Verification</h4>
                    <p className="text-neutral-400 leading-relaxed">
                      Every driver and passenger must verify their government identity or workplace credentials. No anonymous rides, ever.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-white text-sm">Vibe Matching & Women-Only</h4>
                    <p className="text-neutral-400 leading-relaxed">
                      Filter by music tastes, travel style (quiet vs chatty), and pet preferences. Female travelers enjoy dedicated women-only travel circles.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'hosted' && <TripManagementView />}

        {currentTab === 'bookings' && <MyBookingsView />}

        {currentTab === 'safety' && <SafetyView />}
      </main>

      {/* Modals & Dialogs */}
      {selectedTripForModal && (
        <RideDetailsModal
          trip={selectedTripForModal}
          onClose={() => setSelectedTripForModal(null)}
        />
      )}

      {isPostTripModalOpen && (
        <PostTripModal onClose={() => setIsPostTripModalOpen(false)} />
      )}

      {isVerificationModalOpen && (
        <VerificationModal onClose={() => setIsVerificationModalOpen(false)} />
      )}

      {activeChatTrip && (
        <SecureChatModal
          trip={activeChatTrip}
          onClose={() => setActiveChatTrip(null)}
        />
      )}

      {activeLiveTrip && (
        <LiveTrackingModal
          trip={activeLiveTrip}
          onClose={() => setActiveLiveTrip(null)}
        />
      )}

      {reviewModalData && (
        <ReviewModal
          trip={reviewModalData.trip}
          targetUser={reviewModalData.targetUser}
          role={reviewModalData.role}
          onClose={() => setReviewModalData(null)}
        />
      )}

      {/* Quiet, Clean Footer */}
      <footer className="mt-auto border-t border-neutral-800/80 bg-neutral-950 py-8 text-xs text-neutral-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentTab('discover')}
              className="cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 rounded p-0.5"
              aria-label="Pillion Home"
            >
              <PillionLogo size="sm" variant="compact" glow={false} />
            </button>
            <span className="hidden sm:inline-block text-neutral-700">|</span>
            <span className="hidden sm:inline-block text-[11px] text-neutral-400">Ride Together. Go Anywhere.</span>
          </div>

          <div className="flex items-center gap-6 text-neutral-400">
            <button
              onClick={() => setCurrentTab('discover')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Search Rides
            </button>
            <button
              onClick={() => setIsPostTripModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Host a Journey
            </button>
            <button
              onClick={() => setCurrentTab('safety')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Trust & Safety Protocol
            </button>
            <button
              onClick={() => setIsVerificationModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Identity Verification
            </button>
          </div>

          <div>
            <span>© 2026 Pillion  . Safe journeys across highways.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
