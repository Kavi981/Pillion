export type VehicleType = 'bike' | 'hatchback' | 'sedan' | 'suv' | 'ev';

export type LuggageLimit = 'backpacks_only' | 'medium_bags' | 'large_suitcases';

export type TripStatus = 'ACTIVE' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface VibeTag {
  id: string;
  label: string;
  iconName: string;
  category: 'music' | 'lifestyle' | 'driving' | 'social';
}

export interface User {
  id: string;
  phoneNumber: string;
  fullName: string;
  bio: string;
  profilePicUrl: string;
  isVerified: boolean;
  verificationType?: 'govt_id' | 'work_email' | 'college_id';
  verificationDocName?: string;
  trustScore: number;
  totalTripsHosted: number;
  totalTripsJoined: number;
  age: number;
  gender: 'male' | 'female' | 'non-binary' | 'prefer_not_to_say';
  vibeTags: string[];
  emergencyContacts: {
    name: string;
    phone: string;
    relationship: string;
  }[];
  vehicle?: {
    type: VehicleType;
    makeModel: string;
    plateNumber: string;
    color: string;
  };
}

export interface Waypoint {
  name: string;
  eta: string;
  isScenic?: boolean;
}

export interface CostBreakdown {
  fuelCost: number;
  tollEstimate: number;
  platformSafetyFee: number;
  totalPerSeat: number;
}

export interface Trip {
  id: string;
  driverId: string;
  origin: string;
  destination: string;
  originLandmark?: string;
  destinationLandmark?: string;
  waypoints: Waypoint[];
  departureTime: string; // ISO string or readable format
  departureDate: string;
  estimatedDuration: string;
  distanceKm: number;
  vehicleType: VehicleType;
  vehicleModel: string;
  licensePlate: string;
  availableSeats: number;
  totalSeats: number;
  luggageLimit: LuggageLimit;
  costBreakdown: CostBreakdown;
  status: TripStatus;
  preferences: {
    smokingAllowed: boolean;
    petsAllowed: boolean;
    womenOnly: boolean;
    musicAllowed: boolean;
    acAvailable: boolean;
    instantBooking: boolean;
  };
  pickupNotes: string;
  vibeTags: string[];
  createdAt: string;
}

export interface Booking {
  id: string;
  tripId: string;
  travelerId: string;
  seatsBooked: number;
  status: BookingStatus;
  travelerNote?: string;
  requestedAt: string;
  pickupPoint?: string;
}

export interface ChatMessage {
  id: string;
  tripId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isCoordinateShare?: boolean;
  coordinates?: {
    lat: number;
    lng: number;
    name: string;
  };
}

export interface TripReview {
  id: string;
  tripId: string;
  reviewerId: string;
  reviewerName: string;
  targetUserId: string;
  role: 'driver' | 'passenger';
  rating: number; // 1-5
  feedbackTags: string[];
  comment: string;
  createdAt: string;
}

export interface IncidentAlert {
  id: string;
  tripId: string;
  userId: string;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  notifiedContacts: string[];
  status: 'ACTIVE' | 'RESOLVED' | 'FALSE_ALARM';
}
