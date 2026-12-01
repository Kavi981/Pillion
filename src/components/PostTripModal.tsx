import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VehicleType, LuggageLimit, Waypoint } from '../types';
import { ALL_VIBE_TAGS } from '../data/mockData';
import {
  X,
  Car,
  Bike,
  Plus,
  Trash2,
  ShieldCheck,
  Check,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Luggage,
  Zap
} from 'lucide-react';

interface PostTripModalProps {
  onClose: () => void;
}

export const PostTripModal: React.FC<PostTripModalProps> = ({ onClose }) => {
  const { currentUser, createTrip, setUserRoleMode } = useApp();

  // Form states
  const [origin, setOrigin] = useState('Bengaluru, Karnataka');
  const [destination, setDestination] = useState('Goa, India');
  const [originLandmark, setOriginLandmark] = useState('Indiranagar Metro Station Pillar 42');
  const [destinationLandmark, setDestinationLandmark] = useState('Panaji Bus Stand / Miramar');
  const [departureDate, setDepartureDate] = useState('2026-10-06');
  const [departureTime, setDepartureTime] = useState('06:00 AM');
  const [estimatedDuration, setEstimatedDuration] = useState('10 hrs 30 mins');
  const [distanceKm, setDistanceKm] = useState(580);
  
  // Vehicle details
  const [vehicleType, setVehicleType] = useState<VehicleType>(currentUser.vehicle?.type || 'suv');
  const [vehicleModel, setVehicleModel] = useState(currentUser.vehicle?.makeModel || 'Hyundai Creta SX');
  const [licensePlate, setLicensePlate] = useState(currentUser.vehicle?.plateNumber || 'KA 03 MX 8842');
  const [availableSeats, setAvailableSeats] = useState(vehicleType === 'bike' ? 1 : 3);
  const [luggageLimit, setLuggageLimit] = useState<LuggageLimit>(vehicleType === 'bike' ? 'backpacks_only' : 'medium_bags');

  // Waypoints
  const [waypoints, setWaypoints] = useState<Waypoint[]>([
    { name: 'Tumakuru Highway Toll', eta: '+1 hr 15 min' },
    { name: 'Davanagere Benne Dosa Stop', eta: '+3 hr 45 min', isScenic: true },
  ]);
  const [newWaypointName, setNewWaypointName] = useState('');
  const [newWaypointEta, setNewWaypointEta] = useState('+2 hr');

  // Preferences
  const [smokingAllowed, setSmokingAllowed] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(true);
  const [womenOnly, setWomenOnly] = useState(currentUser.gender === 'female');
  const [musicAllowed, setMusicAllowed] = useState(true);
  const [acAvailable, setAcAvailable] = useState(vehicleType !== 'bike');
  const [instantBooking, setInstantBooking] = useState(false);
  const [pickupNotes, setPickupNotes] = useState('Flexible pickup along the highway ring road.');
  const [selectedVibeTags, setSelectedVibeTags] = useState<string[]>(currentUser.vibeTags || ['music_lover', 'chill_driver']);

  // Cost split calculation
  const calculatedFuelCost = Math.round(distanceKm * (vehicleType === 'bike' ? 1.8 : 2.2));
  const calculatedTolls = Math.round(distanceKm * 0.25);
  const platformFee = 50;
  const recommendedCostPerSeat = Math.round((calculatedFuelCost + calculatedTolls) / (availableSeats + 1)) + platformFee;
  const [costPerSeat, setCostPerSeat] = useState(recommendedCostPerSeat);

  const handleAddWaypoint = () => {
    if (!newWaypointName.trim()) return;
    setWaypoints(prev => [
      ...prev,
      { name: newWaypointName.trim(), eta: newWaypointEta.trim() || '+1 hr' },
    ]);
    setNewWaypointName('');
  };

  const handleRemoveWaypoint = (index: number) => {
    setWaypoints(prev => prev.filter((_, i) => i !== index));
  };

  const toggleVibeTag = (tagId: string) => {
    setSelectedVibeTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTrip({
      driverId: currentUser.id,
      origin,
      destination,
      originLandmark,
      destinationLandmark,
      waypoints,
      departureDate,
      departureTime,
      estimatedDuration,
      distanceKm: Number(distanceKm),
      vehicleType,
      vehicleModel,
      licensePlate,
      availableSeats: Number(availableSeats),
      totalSeats: Number(availableSeats),
      luggageLimit,
      costBreakdown: {
        fuelCost: calculatedFuelCost,
        tollEstimate: calculatedTolls,
        platformSafetyFee: platformFee,
        totalPerSeat: Number(costPerSeat),
      },
      preferences: {
        smokingAllowed,
        petsAllowed,
        womenOnly,
        musicAllowed,
        acAvailable,
        instantBooking,
      },
      pickupNotes,
      vibeTags: selectedVibeTags,
    });

    setUserRoleMode('driver');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden my-6">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div>
            <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              Driver Experience
            </span>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Publish a Journey & Share Seats
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Section 1: Route & Timings */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              01. Origin, Destination & Stops
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Departure City / Area
                </label>
                <input
                  type="text"
                  required
                  value={origin}
                  onChange={e => setOrigin(e.target.value)}
                  placeholder="e.g. Bengaluru, Karnataka"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Specific Pickup Landmark
                </label>
                <input
                  type="text"
                  value={originLandmark}
                  onChange={e => setOriginLandmark(e.target.value)}
                  placeholder="e.g. Indiranagar Metro Station"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Destination City
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="e.g. Panaji, Goa"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Specific Drop-off Landmark
                </label>
                <input
                  type="text"
                  value={destinationLandmark}
                  onChange={e => setDestinationLandmark(e.target.value)}
                  placeholder="e.g. Panaji Bus Stand / Miramar"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Waypoints adder */}
            <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
              <label className="block text-xs font-medium text-neutral-300 mb-2">
                Highway Waypoints & Scenic Tea Stops (Optional)
              </label>

              <div className="space-y-2 mb-3">
                {waypoints.map((wp, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-300"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                      <span className="font-medium">{wp.name}</span>
                      <span className="text-neutral-500 tabular-nums">({wp.eta})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWaypoint(idx)}
                      className="text-neutral-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add waypoint (e.g. Lonavala Food Mall)"
                  value={newWaypointName}
                  onChange={e => setNewWaypointName(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  placeholder="ETA (e.g. +2 hr)"
                  value={newWaypointEta}
                  onChange={e => setNewWaypointEta(e.target.value)}
                  className="w-24 h-9 px-3 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleAddWaypoint}
                  className="px-3 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* Date, Time, Distance */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Departure Date
                </label>
                <input
                  type="date"
                  required
                  value={departureDate}
                  onChange={e => setDepartureDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Departure Time
                </label>
                <input
                  type="text"
                  required
                  value={departureTime}
                  onChange={e => setDepartureTime(e.target.value)}
                  placeholder="e.g. 06:30 AM"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Approx Distance (km)
                </label>
                <input
                  type="number"
                  required
                  value={distanceKm}
                  onChange={e => {
                    const km = Number(e.target.value);
                    setDistanceKm(km);
                  }}
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Vehicle & Seats */}
          <div className="space-y-4 pt-4 border-t border-neutral-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              02. Vehicle, Luggage & Capacity
            </h3>

            {/* Vehicle Type Choice */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-2">
                Vehicle Category
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(['bike', 'hatchback', 'sedan', 'suv', 'ev'] as VehicleType[]).map(vType => (
                  <button
                    key={vType}
                    type="button"
                    onClick={() => {
                      setVehicleType(vType);
                      if (vType === 'bike') {
                        setAvailableSeats(1);
                        setLuggageLimit('backpacks_only');
                      }
                    }}
                    className={`py-2 px-1 text-center rounded-lg text-xs font-medium capitalize transition-colors border ${
                      vehicleType === vType
                        ? 'border-amber-400 bg-amber-400 text-neutral-950 font-bold'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {vType === 'bike' ? 'Pillion Bike' : vType}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Vehicle Model
                </label>
                <input
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={e => setVehicleModel(e.target.value)}
                  placeholder="e.g. Royal Enfield Himalayan / Hyundai Creta"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  License Plate Number
                </label>
                <input
                  type="text"
                  required
                  value={licensePlate}
                  onChange={e => setLicensePlate(e.target.value)}
                  placeholder="e.g. KA 03 MX 8842"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400 uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Available Seats for Co-travelers
                </label>
                <select
                  value={availableSeats}
                  onChange={e => setAvailableSeats(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {vehicleType === 'bike' ? (
                    <option value={1}>1 Seat (Pillion Passenger)</option>
                  ) : (
                    <>
                      <option value={1}>1 Seat</option>
                      <option value={2}>2 Seats (Comfortable rear)</option>
                      <option value={3}>3 Seats (Full carpool)</option>
                      <option value={4}>4 Seats</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Luggage Limit per Passenger
                </label>
                <select
                  value={luggageLimit}
                  onChange={e => setLuggageLimit(e.target.value as LuggageLimit)}
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="backpacks_only">Backpacks only (≤35L)</option>
                  <option value="medium_bags">Medium Bags / Cabin Trolley</option>
                  <option value="large_suitcases">Large Suitcases Allowed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Cost Split Calculation */}
          <div className="space-y-3 pt-4 border-t border-neutral-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              03. Transparent Fuel & Toll Cost Split
            </h3>

            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Estimated Highway Fuel:</span>
                <span className="tabular-nums font-mono text-neutral-300">₹{calculatedFuelCost}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Estimated Fastag Tolls:</span>
                <span className="tabular-nums font-mono text-neutral-300">₹{calculatedTolls}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Pillion Community Safety Cover:</span>
                <span className="tabular-nums font-mono text-neutral-300">₹{platformFee}</span>
              </div>
              <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-sm font-semibold text-white">
                <span>Recommended Split per Seat:</span>
                <span className="text-amber-400 font-bold tabular-nums">₹{recommendedCostPerSeat}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Your Fuel Split Asking Price (₹ per seat)
              </label>
              <input
                type="number"
                required
                value={costPerSeat}
                onChange={e => setCostPerSeat(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white font-bold tabular-nums focus:outline-none focus:border-amber-400"
              />
              <p className="text-[11px] text-neutral-500 mt-1">
                Pillion is a non-commercial carpooling service. Split should only offset journey fuel & tolls.
              </p>
            </div>
          </div>

          {/* Section 4: Rules & Vibe Preferences */}
          <div className="space-y-4 pt-4 border-t border-neutral-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              04. Journey Rules & Co-traveler Preferences
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={womenOnly}
                  onChange={e => setWomenOnly(e.target.checked)}
                  className="rounded text-pink-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Women-Only Co-travelers</span>
                  <span className="text-[10px] text-neutral-400">Only female passengers may request</span>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={instantBooking}
                  onChange={e => setInstantBooking(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Instant Booking</span>
                  <span className="text-[10px] text-neutral-400">Auto-accept verified passengers</span>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={petsAllowed}
                  onChange={e => setPetsAllowed(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Pet-Friendly Ride</span>
                  <span className="text-[10px] text-neutral-400">Well-behaved pets welcome</span>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={musicAllowed}
                  onChange={e => setMusicAllowed(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Music / Open Queue</span>
                  <span className="text-[10px] text-neutral-400">Road trip playlist shared</span>
                </div>
              </label>
            </div>

            {/* Vibe Tags Selection */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-2">
                Tag Your Travel Vibes
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_VIBE_TAGS.map(tag => {
                  const isSelected = selectedVibeTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleVibeTag(tag.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400 text-neutral-950 font-semibold'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-neutral-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
            >
              Publish Trip & Open Seats
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
