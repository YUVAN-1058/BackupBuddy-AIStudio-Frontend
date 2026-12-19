export type ScreenId =
  | 'splash'
  | 'auth'
  | 'passenger-dashboard'
  | 'driver-dashboard'
  | 'create-journey'
  | 'search-rides'
  | 'join-journey'
  | 'group-management'
  | 'fare-calculator'
  | 'live-tracking'
  | 'driver-cancellation'
  | 'booking-confirmation'
  | 'journey-history'
  | 'profile'
  | 'notifications'
  | 'cloud-backup'
  | 'backup-history'
  | 'safety-center'
  | 'settings';

export type UserRole = 'passenger' | 'driver';

export type RideCategory = 'eco_ev' | 'comfort' | 'xl_share';

export type JourneyStatus =
  | 'scheduled'
  | 'active'
  | 'rerouted'
  | 'driver_cancelled'
  | 'completed'
  | 'cancelled';

export type NotificationCategory = 'rides' | 'fare' | 'backup';

export interface Coordinates {
  x: number; // Normalized 0..100 vector map space
  y: number;
}

export interface PassengerSegment {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  pickupLabel: string;
  dropoffLabel: string;
  startKm: number;
  endKm: number;
  seats: number;
  isCurrentUser?: boolean;
  joinedAt: string;
  status: 'confirmed' | 'boarding' | 'dropped_off' | 'pending';
  pickupCoord: Coordinates;
  dropoffCoord: Coordinates;
}

export interface DriverInfo {
  id: string;
  name: string;
  avatarUrl?: string;
  initials: string;
  rating: number;
  completedTrips: number;
  vehicleModel: string;
  vehicleColor: string;
  plateNumber: string;
  category: RideCategory;
  etaMinutes: number;
  reliabilityPct: number;
  verifiedBackupPartner: boolean;
}

export interface AvailableRide {
  id: string;
  origin: string;
  destination: string;
  departureTime: string;
  departureTimestamp: number;
  totalDistanceKm: number;
  seatsTotal: number;
  seatsTaken: number;
  baseRatePerKm: number;
  baseFee: number;
  detourMinutes: number;
  routeMatchPct: number;
  driver: DriverInfo;
  passengers: PassengerSegment[];
  stops: { label: string; km: number; coord: Coordinates }[];
  notes: string;
}

export interface ActiveJourney {
  id: string;
  confirmationCode: string;
  origin: string;
  destination: string;
  departureTime: string;
  dateLabel: string;
  status: JourneyStatus;
  totalDistanceKm: number;
  progressPct: number; // 0..100 for live tracking simulation
  etaMinutes: number;
  baseFee: number;
  ratePerKm: number;
  seatsTotal: number;
  driver: DriverInfo;
  passengers: PassengerSegment[];
  stops: { label: string; km: number; coord: Coordinates }[];
  backupProtected: boolean;
  previousDriverName?: string;
}

export interface DriverJoinRequest {
  id: string;
  passengerName: string;
  initials: string;
  pickupLabel: string;
  dropoffLabel: string;
  distanceKm: number;
  seats: number;
  detourMinutes: number;
  estimatedFare: number;
  rating: number;
  status: 'pending' | 'accepted' | 'declined';
}

export interface HistoricalJourney {
  id: string;
  confirmationCode: string;
  dateLabel: string;
  origin: string;
  destination: string;
  distanceKm: number;
  soloFare: number;
  paidFare: number;
  coPassengersCount: number;
  driverName: string;
  vehicleModel: string;
  status: 'completed' | 'rerouted' | 'cancelled';
  co2SavedKg: number;
}

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetScreen?: ScreenId;
  actionLabel?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string;
  initials: string;
  homeAddress: string;
  workAddress: string;
  emergencyContact: string;
  emergencyPhone: string;
  memberSince: string;
  reliabilityRating: number;
}

export interface BackupSettings {
  autoSync: boolean;
  wifiOnly: boolean;
  encryptLocalVault: boolean;
  frequency: 'realtime' | 'hourly' | 'daily';
  includeCategories: {
    journeys: boolean;
    fareLedgers: boolean;
    savedRoutes: boolean;
    preferences: boolean;
    contacts: boolean;
  };
}

export interface AppPreferences {
  mapStyle: 'midnight' | 'contrast' | 'minimal';
  distanceUnit: 'km' | 'mi';
  maxDetourMinutes: number;
  autoMatchBackup: boolean;
  pushAlerts: boolean;
  smsBackupAlerts: boolean;
  shareLiveEta: boolean;
  reducedMotion: boolean;
}

export interface BackupSnapshotPayload {
  activeJourney: ActiveJourney | null;
  notifications: NotificationItem[];
  profile: UserProfile;
  preferences: AppPreferences;
  historyCount: number;
  savedRoutes: { id: string; label: string; origin: string; destination: string; distanceKm: number }[];
}

export interface BackupSnapshot {
  id: string;
  label: string;
  createdAt: string;
  timestamp: number;
  sizeKb: number;
  checksum: string;
  verified: boolean;
  source: 'manual' | 'scheduled' | 'pre_restore';
  counts: {
    journeys: number;
    notifications: number;
    savedRoutes: number;
  };
  payload: BackupSnapshotPayload;
}

export interface FareSegmentSlice {
  fromKm: number;
  toKm: number;
  distanceKm: number;
  riderCount: number;
  riderIds: string[];
  sliceTotalCost: number;
  costPerRider: number;
}

export interface PassengerFareBreakdown {
  passengerId: string;
  passengerName: string;
  seats: number;
  travelledKm: number;
  sharedKm: number;
  soloKm: number;
  baseShare: number;
  distanceCharge: number;
  platformFee: number;
  soloEstimate: number;
  totalFare: number;
  savingsAmount: number;
  savingsPct: number;
  co2SavedKg: number;
}

export interface JourneyFareSummary {
  totalRouteKm: number;
  totalDriverPayout: number;
  platformFeeRate: number;
  averageSavingsPct: number;
  totalCo2SavedKg: number;
  slices: FareSegmentSlice[];
  passengers: PassengerFareBreakdown[];
}

export interface AlternativeRideMatch {
  driver: DriverInfo;
  etaDeltaMinutes: number;
  fareDifference: number;
  estimatedFare: number;
  routeMatchPct: number;
  seatsAvailable: number;
  matchReason: string;
}

export interface SavedRoute {
  id: string;
  label: string;
  origin: string;
  destination: string;
  distanceKm: number;
}
