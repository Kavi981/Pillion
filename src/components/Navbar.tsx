import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, UserCheck, Car, Compass, MessageCircle, AlertTriangle, ChevronDown } from 'lucide-react';
import { PillionLogo } from './PillionLogo';

interface NavbarProps {
  currentTab: 'discover' | 'bookings' | 'hosted' | 'safety';
  setCurrentTab: (tab: 'discover' | 'bookings' | 'hosted' | 'safety') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const {
    currentUser,
    allUsers,
    switchUser,
    userRoleMode,
    setUserRoleMode,
    setIsPostTripModalOpen,
    setIsVerificationModalOpen,
    activeLiveTrip,
    setActiveLiveTrip,
    trips,
    incidentAlerts,
    getUserBookings,
  } = useApp();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const userBookings = getUserBookings(currentUser.id);
  const activeBookingsCount = userBookings.filter(b => b.status === 'ACCEPTED' || b.status === 'PENDING').length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800 bg-neutral-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Pillion Dynamic Logo */}
        <button
          onClick={() => setCurrentTab('discover')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg p-1 -m-1"
          aria-label="Pillion Home"
        >
          <PillionLogo size="md" variant="compact" glow={true} />
        </button>

        {/* Zone 2: 4-5 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-300">
          <button
            onClick={() => setCurrentTab('discover')}
            className={`transition-colors cursor-pointer whitespace-nowrap pb-1 border-b-2 ${currentTab === 'discover'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
          >
            Find Rides
          </button>

          <button
            onClick={() => {
              setUserRoleMode('driver');
              setCurrentTab('hosted');
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap pb-1 border-b-2 ${currentTab === 'hosted'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
          >
            Driver Dashboard
          </button>

          <button
            onClick={() => setCurrentTab('bookings')}
            className={`transition-colors cursor-pointer whitespace-nowrap pb-1 border-b-2 flex items-center gap-1.5 ${currentTab === 'bookings'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
          >
            <span>My Trips</span>
            {activeBookingsCount > 0 && (
              <span className="text-xs text-amber-400 tabular-nums">({activeBookingsCount})</span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('safety')}
            className={`transition-colors cursor-pointer whitespace-nowrap pb-1 border-b-2 flex items-center gap-1.5 ${currentTab === 'safety'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
          >
            <span>Trust & Safety</span>
            {incidentAlerts.some(a => a.status === 'ACTIVE') && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            )}
          </button>

          {activeLiveTrip && (
            <button
              onClick={() => setActiveLiveTrip(activeLiveTrip)}
              className="transition-colors cursor-pointer whitespace-nowrap pb-1 border-b-2 border-emerald-500 text-emerald-400 font-semibold flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Live Journey</span>
            </button>
          )}
        </nav>

        {/* Zone 3: 1-2 primary actions & User Profile Menu */}
        <div className="flex items-center gap-3">
          {/* Post a Trip primary action */}
          <button
            onClick={() => setIsPostTripModalOpen(true)}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shadow-sm"
          >
            Publish Ride
          </button>

          {/* User selector & verified badge drop */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg border border-neutral-800 bg-neutral-900/80 hover:bg-neutral-800/80 transition-colors text-left"
              aria-label="User Account Menu"
            >
              <div className="relative w-8 h-8 rounded-full overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
                <img
                  src={currentUser.profilePicUrl}
                  alt={currentUser.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="hidden lg:block text-xs leading-tight">
                <div className="flex items-center gap-1">
                  <span className="font-medium text-white truncate max-w-[100px]">{currentUser.fullName.split(' ')[0]}</span>
                  {currentUser.isVerified && (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>
                <div className="text-neutral-400 text-[11px] tabular-nums">★ {currentUser.trustScore.toFixed(2)}</div>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
            </button>

            {/* Profile Dropdown Menu */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-neutral-900 border border-neutral-800 shadow-2xl py-2 z-50">
                <div className="px-4 py-3 border-b border-neutral-800">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{currentUser.fullName}</p>
                    {currentUser.isVerified ? (
                      <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsVerificationModalOpen(true);
                        }}
                        className="text-[11px] text-amber-400 hover:underline font-medium"
                      >
                        Verify ID
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">{currentUser.phoneNumber}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-neutral-400">
                    <span>★ {currentUser.trustScore.toFixed(2)} Trust Score</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{currentUser.totalTripsHosted + currentUser.totalTripsJoined} rides</span>
                  </div>
                </div>

                {/* Switch Demo Profile */}
                <div className="px-4 py-2 border-b border-neutral-800">
                  <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mb-1.5">
                    Switch Test Persona
                  </p>
                  <div className="space-y-1">
                    {allUsers.map(user => (
                      <button
                        key={user.id}
                        onClick={() => {
                          switchUser(user.id);
                          setIsProfileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${user.id === currentUser.id
                            ? 'bg-neutral-800 text-white font-medium'
                            : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                          }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <img
                            src={user.profilePicUrl}
                            alt=""
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="truncate">{user.fullName}</span>
                        </div>
                        <span className="text-[10px] text-neutral-500 capitalize">
                          {user.vehicle ? user.vehicle.type : 'Passenger'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Profile Actions */}
                <div className="px-2 py-1">
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsVerificationModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg text-left"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>ID & Email Verification</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsPostTripModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg text-left"
                  >
                    <Car className="w-4 h-4 text-amber-400" />
                    <span>Post New Ride</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setCurrentTab('safety');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg text-left"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Emergency Contacts & SOS</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
