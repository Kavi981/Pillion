import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Trip,
  Booking,
  ChatMessage,
  TripReview,
  IncidentAlert,
  VehicleType,
  LuggageLimit,
  BookingStatus,
  TripStatus
} from '../types';
import { MOCK_USERS, MOCK_TRIPS, MOCK_BOOKINGS, MOCK_REVIEWS } from '../data/mockData';

interface SearchFilters {
  origin: string;
  destination: string;
  date: string;
  seats: number;
  vehicleType: 'all' | VehicleType;
  womenOnly: boolean;
  verifiedOnly: boolean;
  instantBookingOnly: boolean;
  maxCost: number;
  selectedVibeTags: string[];
}

interface AppContextType {
  currentUser: User;
  allUsers: User[];
  switchUser: (userId: string) => void;
  updateUserProfile: (updates: Partial<User>) => void;
  verifyUser: (type: 'govt_id' | 'work_email' | 'college_id', docName: string) => void;
  userRoleMode: 'traveler' | 'driver';
  setUserRoleMode: (mode: 'traveler' | 'driver') => void;
  
  // Trips
  trips: Trip[];
  createTrip: (trip: Omit<Trip, 'id' | 'createdAt' | 'status'>) => Trip;
  getTripById: (id: string) => Trip | undefined;
  getUserTrips: (userId: string) => Trip[];
  updateTripStatus: (tripId: string, status: TripStatus) => void;
  
  // Bookings
  bookings: Booking[];
  requestBooking: (tripId: string, seats: number, note?: string, pickupPoint?: string) => Booking;
  respondToBooking: (bookingId: string, status: BookingStatus) => void;
  getTripBookings: (tripId: string) => Booking[];
  getUserBookings: (userId: string) => Booking[];
  
  // Search & Filter
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  resetFilters: () => void;
  
  // Chat
  messages: Record<string, ChatMessage[]>;
  sendMessage: (
    tripId: string,
    text: string,
    isCoordinateShare?: boolean,
    coordinates?: { lat: number; lng: number; name: string }
  ) => void;
  
  // Reviews
  reviews: TripReview[];
  addReview: (review: Omit<TripReview, 'id' | 'createdAt'>) => void;
  
  // Live Tracking & Emergency SOS
  activeLiveTrip: Trip | null;
  setActiveLiveTrip: (trip: Trip | null) => void;
  incidentAlerts: IncidentAlert[];
  triggerSos: (tripId: string, location?: { lat: number; lng: number; address: string }) => IncidentAlert;
  resolveSos: (alertId: string) => void;
  
  // Active UI Modals
  selectedTripForModal: Trip | null;
  setSelectedTripForModal: (trip: Trip | null) => void;
  isPostTripModalOpen: boolean;
  setIsPostTripModalOpen: (open: boolean) => void;
  isVerificationModalOpen: boolean;
  setIsVerificationModalOpen: (open: boolean) => void;
  activeChatTrip: Trip | null;
  setActiveChatTrip: (trip: Trip | null) => void;
  isEmergencyModalOpen: boolean;
  setIsEmergencyModalOpen: (open: boolean) => void;
  reviewModalData: { trip: Trip; targetUser: User; role: 'driver' | 'passenger' } | null;
  setReviewModalData: (data: { trip: Trip; targetUser: User; role: 'driver' | 'passenger' } | null) => void;
}

const defaultFilters: SearchFilters = {
  origin: '',
  destination: '',
  date: '',
  seats: 1,
  vehicleType: 'all',
  womenOnly: false,
  verifiedOnly: false,
  instantBookingOnly: false,
  maxCost: 3000,
  selectedVibeTags: [],
};

const initialChatMessages: Record<string, ChatMessage[]> = {
  trip_blr_goa: [
    {
      id: 'm1',
      tripId: 'trip_blr_goa',
      senderId: 'user_ananya',
      senderName: 'Ananya Deshmukh',
      text: 'Hi Priya! Super excited for the Goa drive. Is Indiranagar Metro pillar 42 good for pickup?',
      timestamp: '2026-09-28T14:30:00Z',
    },
    {
      id: 'm2',
      tripId: 'trip_blr_goa',
      senderId: 'user_priya',
      senderName: 'Priya Nair',
      text: 'Hey Ananya! Yes, Pillar 42 is ideal, right by the service road. I will pull up in the Grey Creta by 5:25 AM.',
      timestamp: '2026-09-28T14:32:00Z',
    },
    {
      id: 'm3',
      tripId: 'trip_blr_goa',
      senderId: 'user_priya',
      senderName: 'Priya Nair',
      text: 'Dropped exact pin here. Feel free to bring your travel mug!',
      timestamp: '2026-09-28T14:33:00Z',
      isCoordinateShare: true,
      coordinates: {
        lat: 12.9784,
        lng: 77.6408,
        name: 'Indiranagar Metro Station Exit B / Pillar 42',
      },
    },
  ],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current user state
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('pillion_user');
    return saved ? JSON.parse(saved) : MOCK_USERS[0];
  });
  
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
  const [userRoleMode, setUserRoleMode] = useState<'traveler' | 'driver'>('traveler');

  // Trips state
  const [trips, setTrips] = useState<Trip[]>(() => {
    const saved = localStorage.getItem('pillion_trips');
    return saved ? JSON.parse(saved) : MOCK_TRIPS;
  });

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('pillion_bookings');
    return saved ? JSON.parse(saved) : MOCK_BOOKINGS;
  });

  // Reviews state
  const [reviews, setReviews] = useState<TripReview[]>(() => {
    const saved = localStorage.getItem('pillion_reviews');
    return saved ? JSON.parse(saved) : MOCK_REVIEWS;
  });

  // Chat messages
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(() => {
    const saved = localStorage.getItem('pillion_messages');
    return saved ? JSON.parse(saved) : initialChatMessages;
  });

  // Incident SOS alerts
  const [incidentAlerts, setIncidentAlerts] = useState<IncidentAlert[]>(() => {
    const saved = localStorage.getItem('pillion_sos_alerts');
    return saved ? JSON.parse(saved) : [];
  });

  // Live active trip
  const [activeLiveTrip, setActiveLiveTrip] = useState<Trip | null>(null);

  // Search & Filter state
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);

  // Modals state
  const [selectedTripForModal, setSelectedTripForModal] = useState<Trip | null>(null);
  const [isPostTripModalOpen, setIsPostTripModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [activeChatTrip, setActiveChatTrip] = useState<Trip | null>(null);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [reviewModalData, setReviewModalData] = useState<{
    trip: Trip;
    targetUser: User;
    role: 'driver' | 'passenger';
  } | null>(null);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('pillion_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('pillion_trips', JSON.stringify(trips));
  }, [trips]);

  useEffect(() => {
    localStorage.setItem('pillion_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('pillion_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('pillion_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('pillion_sos_alerts', JSON.stringify(incidentAlerts));
  }, [incidentAlerts]);

  const switchUser = (userId: string) => {
    const found = allUsers.find(u => u.id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const updateUserProfile = (updates: Partial<User>) => {
    setCurrentUser(prev => {
      const updated = { ...prev, ...updates };
      setAllUsers(users => users.map(u => (u.id === prev.id ? updated : u)));
      return updated;
    });
  };

  const verifyUser = (type: 'govt_id' | 'work_email' | 'college_id', docName: string) => {
    updateUserProfile({
      isVerified: true,
      verificationType: type,
      verificationDocName: docName,
      trustScore: 4.98,
    });
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const createTrip = (tripData: Omit<Trip, 'id' | 'createdAt' | 'status'>): Trip => {
    const newTrip: Trip = {
      ...tripData,
      id: `trip_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
    };
    setTrips(prev => [newTrip, ...prev]);
    return newTrip;
  };

  const getTripById = (id: string) => trips.find(t => t.id === id);

  const getUserTrips = (userId: string) => trips.filter(t => t.driverId === userId);

  const updateTripStatus = (tripId: string, status: TripStatus) => {
    setTrips(prev => prev.map(t => (t.id === tripId ? { ...t, status } : t)));
    if (activeLiveTrip?.id === tripId) {
      if (status === 'COMPLETED' || status === 'CANCELLED') {
        setActiveLiveTrip(null);
      } else {
        setActiveLiveTrip(prev => (prev ? { ...prev, status } : null));
      }
    }
  };

  const requestBooking = (tripId: string, seats: number, note?: string, pickupPoint?: string): Booking => {
    const targetTrip = trips.find(t => t.id === tripId);
    const isInstant = targetTrip?.preferences.instantBooking ?? false;
    
    const newBooking: Booking = {
      id: `booking_${Date.now()}`,
      tripId,
      travelerId: currentUser.id,
      seatsBooked: seats,
      status: isInstant ? 'ACCEPTED' : 'PENDING',
      travelerNote: note,
      requestedAt: new Date().toISOString(),
      pickupPoint: pickupPoint || targetTrip?.originLandmark || targetTrip?.origin,
    };

    setBookings(prev => [newBooking, ...prev]);

    // If instant booking, immediately deduct available seats
    if (isInstant && targetTrip) {
      setTrips(prev =>
        prev.map(t =>
          t.id === tripId ? { ...t, availableSeats: Math.max(0, t.availableSeats - seats) } : t
        )
      );
    }

    return newBooking;
  };

  const respondToBooking = (bookingId: string, status: BookingStatus) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id === bookingId) {
          const updated = { ...b, status };
          // If accepted, decrement available seats in the trip
          if (status === 'ACCEPTED') {
            setTrips(tripsList =>
              tripsList.map(t =>
                t.id === b.tripId
                  ? { ...t, availableSeats: Math.max(0, t.availableSeats - b.seatsBooked) }
                  : t
              )
            );
          }
          return updated;
        }
        return b;
      })
    );
  };

  const getTripBookings = (tripId: string) => bookings.filter(b => b.tripId === tripId);

  const getUserBookings = (userId: string) => bookings.filter(b => b.travelerId === userId);

  const sendMessage = (
    tripId: string,
    text: string,
    isCoordinateShare = false,
    coordinates?: { lat: number; lng: number; name: string }
  ) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      tripId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      text,
      timestamp: new Date().toISOString(),
      isCoordinateShare,
      coordinates,
    };

    setMessages(prev => ({
      ...prev,
      [tripId]: [...(prev[tripId] || []), newMsg],
    }));
  };

  const addReview = (reviewData: Omit<TripReview, 'id' | 'createdAt'>) => {
    const newReview: TripReview = {
      ...reviewData,
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setReviews(prev => [newReview, ...prev]);
  };

  const triggerSos = (
    tripId: string,
    location = { lat: 14.1523, lng: 75.6412, address: 'NH48 Highway Mile Marker 294 near Davanagere bypass' }
  ): IncidentAlert => {
    const newAlert: IncidentAlert = {
      id: `alert_${Date.now()}`,
      tripId,
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      location,
      notifiedContacts: currentUser.emergencyContacts.map(c => `${c.name} (${c.phone})`),
      status: 'ACTIVE',
    };
    setIncidentAlerts(prev => [newAlert, ...prev]);
    return newAlert;
  };

  const resolveSos = (alertId: string) => {
    setIncidentAlerts(prev =>
      prev.map(a => (a.id === alertId ? { ...a, status: 'RESOLVED' } : a))
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        switchUser,
        updateUserProfile,
        verifyUser,
        userRoleMode,
        setUserRoleMode,
        trips,
        createTrip,
        getTripById,
        getUserTrips,
        updateTripStatus,
        bookings,
        requestBooking,
        respondToBooking,
        getTripBookings,
        getUserBookings,
        filters,
        setFilters,
        resetFilters,
        messages,
        sendMessage,
        reviews,
        addReview,
        activeLiveTrip,
        setActiveLiveTrip,
        incidentAlerts,
        triggerSos,
        resolveSos,
        selectedTripForModal,
        setSelectedTripForModal,
        isPostTripModalOpen,
        setIsPostTripModalOpen,
        isVerificationModalOpen,
        setIsVerificationModalOpen,
        activeChatTrip,
        setActiveChatTrip,
        isEmergencyModalOpen,
        setIsEmergencyModalOpen,
        reviewModalData,
        setReviewModalData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
