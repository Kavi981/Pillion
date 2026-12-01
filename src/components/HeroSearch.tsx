import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_VIBE_TAGS } from '../data/mockData';
import { VehicleType } from '../types';
import {
  Search,
  ArrowRightLeft,
  Calendar,
  Users,
  SlidersHorizontal,
  ShieldCheck,
  Bike,
  Car,
  Zap,
  Sparkles,
  X,
  RotateCcw
} from 'lucide-react';

const POPULAR_ROUTES = [
  { from: 'Bengaluru', to: 'Goa', label: 'BLR → GOA' },
  { from: 'Mumbai', to: 'Pune', label: 'BOM → PNQ' },
  { from: 'Bengaluru', to: 'Pondicherry', label: 'BLR → PNY' },
  { from: 'Delhi', to: 'Manali', label: 'DEL → KUU' },
  { from: 'Chennai', to: 'Pondicherry', label: 'MAA → PNY' },
];

export const HeroSearch: React.FC = () => {
  const { filters, setFilters, resetFilters } = useApp();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const handleSwap = () => {
    setFilters(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  const handleVibeTagToggle = (tagId: string) => {
    setFilters(prev => {
      const exists = prev.selectedVibeTags.includes(tagId);
      return {
        ...prev,
        selectedVibeTags: exists
          ? prev.selectedVibeTags.filter(t => t !== tagId)
          : [...prev.selectedVibeTags, tagId],
      };
    });
  };

  const vehicleTabs: { id: 'all' | VehicleType; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Rides', icon: <Car className="w-4 h-4" /> },
    { id: 'bike', label: 'Pillion Bike', icon: <Bike className="w-4 h-4" /> },
    { id: 'suv', label: 'SUV / Roadtrip', icon: <Car className="w-4 h-4" /> },
    { id: 'sedan', label: 'Sedan', icon: <Car className="w-4 h-4" /> },
    { id: 'ev', label: 'Electric EV', icon: <Zap className="w-4 h-4" /> },
  ];

  return (
    <section className="relative w-full pt-8 pb-10 border-b border-neutral-800 bg-neutral-950">
      {/* Background Subtle Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-48 bg-[linear-gradient(to_bottom,rgba(245,158,11,0.1),rgba(245,158,11,0),transparent)] blur-3xl pointer-events-none"></div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Heading */}
        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight font-display text-balance">
            Ride Together. Go Anywhere
          </h1>
          <p className="mt-3 text-base text-neutral-400 max-w-2xl leading-relaxed">
            Join a community of travelers sharing the road. Seamlessly bridge short-distance convenience with long-distance leisure on a single platform.
          </p>
        </div>

        {/* Quick Popular Route Shortcuts */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-neutral-400 shrink-0 font-medium">Quick routes:</span>
          {POPULAR_ROUTES.map((route, i) => (
            <button
              key={i}
              onClick={() => {
                setFilters(prev => ({
                  ...prev,
                  origin: route.from,
                  destination: route.to,
                }));
              }}
              className="px-3 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500/50 transition-colors whitespace-nowrap cursor-pointer text-xs"
            >
              {route.label}
            </button>
          ))}
        </div>

        {/* Search Console Box */}
        <div className="rounded-2xl bg-neutral-900/90 border border-neutral-800 p-4 shadow-xl">
          {/* Main 4-Input Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Origin Input */}
            <div className="md:col-span-4 relative">
              <label htmlFor="origin-input" className="block text-[11px] font-medium text-neutral-400 mb-1">
                Leaving from
              </label>
              <div className="relative flex items-center">
                <input
                  id="origin-input"
                  type="text"
                  placeholder="e.g. Bengaluru, Indiranagar"
                  value={filters.origin}
                  onChange={e => setFilters(prev => ({ ...prev, origin: e.target.value }))}
                  className="w-full h-11 pl-3.5 pr-8 rounded-xl bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
                {filters.origin && (
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, origin: '' }))}
                    className="absolute right-2.5 text-neutral-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Swap Button (desktop) */}
            <div className="hidden md:flex md:col-span-1 justify-center pt-5">
              <button
                onClick={handleSwap}
                aria-label="Swap departure and destination"
                className="w-9 h-9 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:text-amber-400 hover:border-neutral-600 transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Destination Input */}
            <div className="md:col-span-4 relative">
              <label htmlFor="destination-input" className="block text-[11px] font-medium text-neutral-400 mb-1">
                Going to
              </label>
              <div className="relative flex items-center">
                <input
                  id="destination-input"
                  type="text"
                  placeholder="e.g. Panaji, Goa"
                  value={filters.destination}
                  onChange={e => setFilters(prev => ({ ...prev, destination: e.target.value }))}
                  className="w-full h-11 pl-3.5 pr-8 rounded-xl bg-neutral-950 border border-neutral-800 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
                {filters.destination && (
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, destination: '' }))}
                    className="absolute right-2.5 text-neutral-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Seats Count */}
            <div className="md:col-span-3">
              <label htmlFor="seats-select" className="block text-[11px] font-medium text-neutral-400 mb-1">
                Seats Needed
              </label>
              <div className="relative flex items-center">
                <select
                  id="seats-select"
                  value={filters.seats}
                  onChange={e => setFilters(prev => ({ ...prev, seats: Number(e.target.value) }))}
                  className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-amber-400 transition-colors cursor-pointer"
                >
                  <option value={1}>1 Seat (Solo Traveler)</option>
                  <option value={2}>2 Seats (Traveling Duo)</option>
                  <option value={3}>3 Seats (Group of 3)</option>
                  <option value={4}>4 Seats (Whole Car)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Vehicle Category Tabs & Toggle Controls */}
          <div className="mt-4 pt-3 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-3">
            {/* Segmented vehicle control */}
            <div className="flex items-center gap-1 p-1 bg-neutral-950 rounded-xl border border-neutral-800 overflow-x-auto max-w-full">
              {vehicleTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilters(prev => ({ ...prev, vehicleType: tab.id }))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filters.vehicleType === tab.id
                      ? 'bg-amber-400 text-neutral-950 font-semibold shadow-sm'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Filter Drawer Toggle & Reset */}
            <div className="flex items-center gap-2">
              {(filters.origin || filters.destination || filters.womenOnly || filters.verifiedOnly || filters.selectedVibeTags.length > 0 || filters.vehicleType !== 'all') && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}

              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  showAdvancedFilters || filters.womenOnly || filters.verifiedOnly || filters.selectedVibeTags.length > 0
                    ? 'border-amber-400/80 bg-amber-400/10 text-amber-300'
                    : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters & Vibes</span>
                {filters.selectedVibeTags.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-amber-400 text-neutral-950 font-bold text-[10px] flex items-center justify-center">
                    {filters.selectedVibeTags.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Advanced Filters Expandable Drawer */}
          {showAdvancedFilters && (
            <div className="mt-4 pt-4 border-t border-neutral-800 space-y-4">
              {/* Quick Safety Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Women-Only Filter */}
                <button
                  onClick={() => setFilters(prev => ({ ...prev, womenOnly: !prev.womenOnly }))}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    filters.womenOnly
                      ? 'border-pink-500/80 bg-pink-500/10 text-pink-200'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-white">Women-Only Rides</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Female hosts & co-travelers</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      filters.womenOnly ? 'border-pink-400 bg-pink-400 text-neutral-950' : 'border-neutral-700'
                    }`}
                  >
                    {filters.womenOnly && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                </button>

                {/* Verified Drivers Only */}
                <button
                  onClick={() => setFilters(prev => ({ ...prev, verifiedOnly: !prev.verifiedOnly }))}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    filters.verifiedOnly
                      ? 'border-emerald-500/80 bg-emerald-500/10 text-emerald-200'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-white flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Govt / Work Verified</span>
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">High trust score (≥4.9)</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      filters.verifiedOnly ? 'border-emerald-400 bg-emerald-400 text-neutral-950' : 'border-neutral-700'
                    }`}
                  >
                    {filters.verifiedOnly && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                </button>

                {/* Instant Book */}
                <button
                  onClick={() => setFilters(prev => ({ ...prev, instantBookingOnly: !prev.instantBookingOnly }))}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    filters.instantBookingOnly
                      ? 'border-amber-500/80 bg-amber-500/10 text-amber-200'
                      : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-white flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Instant Booking</span>
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">No waiting for driver approval</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      filters.instantBookingOnly ? 'border-amber-400 bg-amber-400 text-neutral-950' : 'border-neutral-700'
                    }`}
                  >
                    {filters.instantBookingOnly && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                </button>
              </div>

              {/* Vibe Tags Multi-Select */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-neutral-300">
                    Vibe Matching (Find your ideal trip companions)
                  </p>
                  {filters.selectedVibeTags.length > 0 && (
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, selectedVibeTags: [] }))}
                      className="text-[11px] text-neutral-400 hover:text-white"
                    >
                      Clear Vibes
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {ALL_VIBE_TAGS.map(tag => {
                    const isSelected = filters.selectedVibeTags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => handleVibeTagToggle(tag.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer border ${
                          isSelected
                            ? 'bg-amber-400 text-neutral-950 border-amber-400 font-semibold'
                            : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-neutral-200'
                        }`}
                      >
                        <span>{tag.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price / Fuel Split Budget Slider */}
              <div className="pt-2">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-neutral-400">Max Fuel Split per Seat:</span>
                  <span className="font-semibold text-amber-400 tabular-nums">₹{filters.maxCost}</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={3000}
                  step={50}
                  value={filters.maxCost}
                  onChange={e => setFilters(prev => ({ ...prev, maxCost: Number(e.target.value) }))}
                  className="w-full accent-amber-400 bg-neutral-800 h-2 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
