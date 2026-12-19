import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type {
  ActiveJourney,
  AlternativeRideMatch,
  AppPreferences,
  AvailableRide,
  BackupSettings,
  BackupSnapshot,
  DriverJoinRequest,
  HistoricalJourney,
  NotificationItem,
  PassengerSegment,
  RideCategory,
  SavedRoute,
  ScreenId,
  UserProfile,
  UserRole,
} from './types/models';
import {
  DEMO_ACTIVE_JOURNEY,
  DEMO_AVAILABLE_RIDES,
  DEMO_BACKUP_SETTINGS,
  DEMO_DRIVER_REQUESTS,
  DEMO_DRIVERS,
  DEMO_HISTORY,
  DEMO_NOTIFICATIONS,
  DEMO_PREFERENCES,
  DEMO_PROFILE,
  DEMO_SAVED_ROUTES,
  createInitialSnapshots,
} from './data/seedData';
import { createBackupSnapshot } from './utils/backupManager';
import { generateConfirmationCode } from './utils/format';
import { AppShell } from './components/layout/AppShell';
import { BBButton } from './components/ui/Primitives';

// Screens
import { SplashScreen } from './screens/SplashScreen';
import { AuthScreen } from './screens/AuthScreen';
import { PassengerDashboardScreen } from './screens/PassengerDashboardScreen';
import { DriverDashboardScreen } from './screens/DriverDashboardScreen';
import { CreateJourneyScreen } from './screens/CreateJourneyScreen';
import { SearchRidesScreen } from './screens/SearchRidesScreen';
import { JoinJourneyScreen } from './screens/JoinJourneyScreen';
import { GroupManagementScreen } from './screens/GroupManagementScreen';
import { FareCalculatorScreen } from './screens/FareCalculatorScreen';
import { LiveTrackingScreen } from './screens/LiveTrackingScreen';
import { DriverCancellationScreen } from './screens/DriverCancellationScreen';
import { BookingConfirmationScreen } from './screens/BookingConfirmationScreen';
import { JourneyHistoryScreen } from './screens/JourneyHistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { CloudBackupScreen } from './screens/CloudBackupScreen';
import { BackupHistoryScreen } from './screens/BackupHistoryScreen';
import { SafetyCenterScreen } from './screens/SafetyCenterScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const STORAGE_KEY = 'backup_buddy_in_v2';

interface PersistedState {
  profile: UserProfile;
  activeJourney: ActiveJourney | null;
  history: HistoricalJourney[];
  notifications: NotificationItem[];
  savedRoutes: SavedRoute[];
  preferences: AppPreferences;
  backupSettings: BackupSettings;
  snapshots: BackupSnapshot[];
  pendingSyncCount: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profile && parsed.snapshots && parsed.preferences) {
        return {
          profile: parsed.profile,
          activeJourney: parsed.activeJourney ?? DEMO_ACTIVE_JOURNEY,
          history: parsed.history ?? DEMO_HISTORY,
          notifications: parsed.notifications ?? DEMO_NOTIFICATIONS,
          savedRoutes: parsed.savedRoutes ?? DEMO_SAVED_ROUTES,
          preferences: parsed.preferences,
          backupSettings: parsed.backupSettings ?? DEMO_BACKUP_SETTINGS,
          snapshots: parsed.snapshots,
          pendingSyncCount: parsed.pendingSyncCount ?? 2,
        };
      }
    }
  } catch {
    // Fallback cleanly to deterministic seed state
  }
  return {
    profile: DEMO_PROFILE,
    activeJourney: DEMO_ACTIVE_JOURNEY,
    history: DEMO_HISTORY,
    notifications: DEMO_NOTIFICATIONS,
    savedRoutes: DEMO_SAVED_ROUTES,
    preferences: DEMO_PREFERENCES,
    backupSettings: DEMO_BACKUP_SETTINGS,
    snapshots: createInitialSnapshots(),
    pendingSyncCount: 2,
  };
}

const DEMO_EXTRA_PASSENGERS: Omit<PassengerSegment, 'startKm' | 'endKm' | 'pickupCoord' | 'dropoffCoord'>[] = [
  {
    id: 'pax-extra-1',
    name: 'Lakshmi Rao',
    initials: 'LR',
    pickupLabel: 'Uppal',
    dropoffLabel: 'Secunderabad',
    seats: 1,
    joinedAt: 'Just now',
    status: 'confirmed',
  },
  {
    id: 'pax-extra-2',
    name: 'Suresh Babu',
    initials: 'SB',
    pickupLabel: 'Tarnaka',
    dropoffLabel: 'Secunderabad',
    seats: 1,
    joinedAt: 'Just now',
    status: 'confirmed',
  },
];

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);

  const [currentScreen, setCurrentScreen] = useState<ScreenId>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'passenger-dashboard' : 'splash';
  });

  const [profile, setProfile] = useState<UserProfile>(initialState.profile);
  const [activeJourney, setActiveJourney] = useState<ActiveJourney | null>(
    initialState.activeJourney
  );
  const [availableRides, setAvailableRides] = useState<AvailableRide[]>(DEMO_AVAILABLE_RIDES);
  const [selectedRide, setSelectedRide] = useState<AvailableRide>(DEMO_AVAILABLE_RIDES[0]);
  const [searchPrefill, setSearchPrefill] = useState('');
  const [driverRequests, setDriverRequests] = useState<DriverJoinRequest[]>(DEMO_DRIVER_REQUESTS);
  const [history, setHistory] = useState<HistoricalJourney[]>(initialState.history);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initialState.notifications
  );
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(initialState.savedRoutes);
  const [preferences, setPreferences] = useState<AppPreferences>(initialState.preferences);
  const [backupSettings, setBackupSettings] = useState<BackupSettings>(
    initialState.backupSettings
  );
  const [snapshots, setSnapshots] = useState<BackupSnapshot[]>(initialState.snapshots);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(initialState.pendingSyncCount);

  // Simulation / transient UI flags
  const [offlineMode, setOfflineMode] = useState(false);
  const [simulateSyncFailure, setSimulateSyncFailure] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  // Persist local demo state
  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        activeJourney,
        history,
        notifications,
        savedRoutes,
        preferences,
        backupSettings,
        snapshots,
        pendingSyncCount,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [
    profile,
    activeJourney,
    history,
    notifications,
    savedRoutes,
    preferences,
    backupSettings,
    snapshots,
    pendingSyncCount,
  ]);

  const appendNotification = useCallback(
    (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
      setNotifications((prev) => [
        {
          ...item,
          id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev,
      ]);
      setPendingSyncCount((c) => c + 1);
    },
    []
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const handleNavigate = useCallback((screen: ScreenId) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleSwitchRole = useCallback((nextRole: UserRole) => {
    setProfile((prev) => ({ ...prev, role: nextRole }));
    setPendingSyncCount((c) => c + 1);
  }, []);

  const handleAuthenticated = useCallback(
    (payload: { name: string; email: string; phone: string; role: UserRole }) => {
      const initials = payload.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      setProfile((prev) => ({
        ...prev,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        role: payload.role,
        initials,
      }));
      showToast(`Signed in as ${payload.name} (${payload.role})`);
      handleNavigate(payload.role === 'driver' ? 'driver-dashboard' : 'passenger-dashboard');
    },
    [handleNavigate, showToast]
  );

  const handleCreateJourney = useCallback(
    (payload: {
      origin: string;
      destination: string;
      dateLabel: string;
      departureTime: string;
      distanceKm: number;
      seats: number;
      category: RideCategory;
      backupProtected: boolean;
    }) => {
      const driver =
        DEMO_DRIVERS.find((d) => d.category === payload.category) ?? DEMO_DRIVERS[0];
      const code = generateConfirmationCode(Date.now());
      const midKm = Number((payload.distanceKm / 2).toFixed(1));
      const newJourney: ActiveJourney = {
        id: `jrn-${Date.now()}`,
        confirmationCode: code,
        origin: payload.origin,
        destination: payload.destination,
        departureTime: payload.departureTime,
        dateLabel: payload.dateLabel,
        status: 'scheduled',
        totalDistanceKm: payload.distanceKm,
        progressPct: 0,
        etaMinutes: Math.max(8, Math.round(payload.distanceKm * 1.15)),
        baseFee: 30,
        ratePerKm: payload.category === 'xl_share' ? 16 : payload.category === 'comfort' ? 15 : 14,
        seatsTotal: payload.category === 'xl_share' ? 5 : 4,
        driver,
        backupProtected: payload.backupProtected,
        stops: [
          { label: payload.origin, km: 0, coord: { x: 15, y: 78 } },
          { label: 'Midpoint hub', km: midKm, coord: { x: 48, y: 50 } },
          { label: payload.destination, km: payload.distanceKm, coord: { x: 85, y: 20 } },
        ],
        passengers: [
          {
            id: 'pax-you',
            name: profile.name,
            initials: profile.initials,
            avatarUrl: profile.avatarUrl,
            pickupLabel: payload.origin,
            dropoffLabel: payload.destination,
            startKm: 0,
            endKm: payload.distanceKm,
            seats: payload.seats,
            isCurrentUser: true,
            joinedAt: 'Just now',
            status: 'confirmed',
            pickupCoord: { x: 15, y: 78 },
            dropoffCoord: { x: 85, y: 20 },
          },
        ],
      };

      setActiveJourney(newJourney);
      appendNotification({
        category: 'rides',
        title: `Journey ${code} published`,
        message: `${payload.origin} → ${payload.destination} is now open for co-passengers.`,
        targetScreen: 'live-tracking',
        actionLabel: 'Track Live',
      });
      showToast(`Journey ${code} created and ready for sharing`);
      handleNavigate('booking-confirmation');
    },
    [profile, appendNotification, showToast, handleNavigate]
  );

  const handleJoinRide = useCallback(
    (payload: {
      ride: AvailableRide;
      pickupIndex: number;
      dropoffIndex: number;
      seats: number;
      estimatedFare: number;
    }) => {
      const pickupStop = payload.ride.stops[payload.pickupIndex];
      const dropoffStop = payload.ride.stops[payload.dropoffIndex];
      const code = generateConfirmationCode(Date.now());

      const userSegment: PassengerSegment = {
        id: 'pax-you',
        name: profile.name,
        initials: profile.initials,
        avatarUrl: profile.avatarUrl,
        pickupLabel: pickupStop.label,
        dropoffLabel: dropoffStop.label,
        startKm: pickupStop.km,
        endKm: dropoffStop.km,
        seats: payload.seats,
        isCurrentUser: true,
        joinedAt: 'Just now',
        status: 'confirmed',
        pickupCoord: pickupStop.coord,
        dropoffCoord: dropoffStop.coord,
      };

      const nextJourney: ActiveJourney = {
        id: `jrn-${payload.ride.id}-${Date.now()}`,
        confirmationCode: code,
        origin: payload.ride.origin,
        destination: payload.ride.destination,
        departureTime: payload.ride.departureTime,
        dateLabel: 'Today',
        status: 'active',
        totalDistanceKm: payload.ride.totalDistanceKm,
        progressPct: 12,
        etaMinutes: Math.max(10, Math.round(payload.ride.totalDistanceKm * 1.05)),
        baseFee: payload.ride.baseFee,
        ratePerKm: payload.ride.baseRatePerKm,
        seatsTotal: payload.ride.seatsTotal,
        driver: payload.ride.driver,
        backupProtected: true,
        stops: payload.ride.stops,
        passengers: [userSegment, ...payload.ride.passengers],
      };

      setActiveJourney(nextJourney);
      setAvailableRides((prev) =>
        prev.map((r) =>
          r.id === payload.ride.id
            ? { ...r, seatsTaken: Math.min(r.seatsTotal, r.seatsTaken + payload.seats) }
            : r
        )
      );
      appendNotification({
        category: 'rides',
        title: `Seat confirmed on ${code}`,
        message: `Joined ${payload.ride.driver.name}'s route at est. ₹${Math.round(payload.estimatedFare)}.`,
        targetScreen: 'live-tracking',
        actionLabel: 'Track Live',
      });
      showToast(`Confirmed on ${payload.ride.origin} → ${payload.ride.destination}`);
      handleNavigate('booking-confirmation');
    },
    [profile, appendNotification, showToast, handleNavigate]
  );

  const handleAddDemoPassenger = useCallback(() => {
    setActiveJourney((prev) => {
      if (!prev) return prev;
      const usedSeats = prev.passengers.reduce((s, p) => s + p.seats, 0);
      if (usedSeats >= prev.seatsTotal) return prev;
      const template =
        DEMO_EXTRA_PASSENGERS[prev.passengers.length % DEMO_EXTRA_PASSENGERS.length];
      const newPax: PassengerSegment = {
        ...template,
        id: `pax-${Date.now()}`,
        startKm: Number((prev.totalDistanceKm * 0.25).toFixed(1)),
        endKm: prev.totalDistanceKm,
        pickupCoord: prev.stops[1]?.coord ?? { x: 40, y: 56 },
        dropoffCoord: prev.stops[prev.stops.length - 1]?.coord ?? { x: 86, y: 18 },
      };
      return {
        ...prev,
        passengers: [...prev.passengers, newPax],
      };
    });
    setPendingSyncCount((c) => c + 1);
    showToast('Added co-passenger and recalculated segment fares');
  }, [showToast]);

  const handleRemovePassenger = useCallback(
    (passengerId: string) => {
      setActiveJourney((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          passengers: prev.passengers.filter((p) => p.id !== passengerId),
        };
      });
      setPendingSyncCount((c) => c + 1);
      showToast('Removed passenger and updated individual fare splits');
    },
    [showToast]
  );

  const handleUpdateSegmentEnd = useCallback((passengerId: string, newEndKm: number) => {
    setActiveJourney((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        passengers: prev.passengers.map((p) =>
          p.id === passengerId ? { ...p, endKm: Math.max(p.startKm + 1, newEndKm) } : p
        ),
      };
    });
    setPendingSyncCount((c) => c + 1);
  }, []);

  const handleAcceptAlternativeDriver = useCallback(
    (match: AlternativeRideMatch) => {
      setActiveJourney((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: 'rerouted',
          previousDriverName: prev.driver.name,
          driver: match.driver,
          etaMinutes: match.driver.etaMinutes + 18,
          progressPct: Math.max(8, prev.progressPct - 6),
        };
      });
      appendNotification({
        category: 'rides',
        title: 'Backup driver confirmed',
        message: `${match.driver.name} (${match.driver.vehicleModel}) is now assigned. Pickup in ${match.driver.etaMinutes} min.`,
        targetScreen: 'live-tracking',
        actionLabel: 'Track Live',
      });
      showToast(`Reassigned to backup driver ${match.driver.name}`);
      handleNavigate('live-tracking');
    },
    [appendNotification, showToast, handleNavigate]
  );

  const handleRespondDriverRequest = useCallback(
    (requestId: string, decision: 'accepted' | 'declined') => {
      setDriverRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: decision } : r))
      );
      const req = driverRequests.find((r) => r.id === requestId);
      if (decision === 'accepted' && req && activeJourney) {
        const added: PassengerSegment = {
          id: `pax-req-${req.id}`,
          name: req.passengerName,
          initials: req.initials,
          pickupLabel: req.pickupLabel,
          dropoffLabel: req.dropoffLabel,
          startKm: Math.max(0, Number((activeJourney.totalDistanceKm - req.distanceKm).toFixed(1))),
          endKm: activeJourney.totalDistanceKm,
          seats: req.seats,
          joinedAt: 'Just now',
          status: 'confirmed',
          pickupCoord: activeJourney.stops[1]?.coord ?? { x: 40, y: 58 },
          dropoffCoord: activeJourney.stops[activeJourney.stops.length - 1]?.coord ?? { x: 86, y: 18 },
        };
        setActiveJourney({
          ...activeJourney,
          passengers: [...activeJourney.passengers, added],
        });
        showToast(`${req.passengerName} added to your route manifest`);
      } else if (req) {
        showToast(`Declined request from ${req.passengerName}`);
      }
    },
    [driverRequests, activeJourney, showToast]
  );

  const handleRunBackup = useCallback(
    (label?: string): boolean => {
      if (offlineMode || simulateSyncFailure) {
        return false;
      }
      const snap = createBackupSnapshot(
        {
          activeJourney,
          notifications,
          profile,
          preferences,
          historyCount: history.length,
          savedRoutes,
        },
        { label, source: 'manual' }
      );
      setSnapshots((prev) => [snap, ...prev]);
      setPendingSyncCount(0);
      appendNotification({
        category: 'backup',
        title: 'Cloud backup completed',
        message: `Snapshot "${snap.label}" verified (${snap.checksum}).`,
        targetScreen: 'backup-history',
        actionLabel: 'View Snapshots',
      });
      // Reset pending count after backup completes
      setPendingSyncCount(0);
      showToast('Backup snapshot created and verified');
      return true;
    },
    [
      offlineMode,
      simulateSyncFailure,
      activeJourney,
      notifications,
      profile,
      preferences,
      history.length,
      savedRoutes,
      appendNotification,
      showToast,
    ]
  );

  const handleRestoreSnapshot = useCallback(
    (snapshot: BackupSnapshot) => {
      // Save automatic pre-restore safety point
      const safety = createBackupSnapshot(
        {
          activeJourney,
          notifications,
          profile,
          preferences,
          historyCount: history.length,
          savedRoutes,
        },
        { source: 'pre_restore' }
      );

      setActiveJourney(snapshot.payload.activeJourney);
      setNotifications(snapshot.payload.notifications);
      setProfile(snapshot.payload.profile);
      setPreferences(snapshot.payload.preferences);
      setSavedRoutes(snapshot.payload.savedRoutes);
      setSnapshots((prev) => [safety, ...prev]);
      setPendingSyncCount(0);
      showToast(`Restored snapshot "${snapshot.label}"`);
    },
    [activeJourney, notifications, profile, preferences, history.length, savedRoutes, showToast]
  );

  const handleResetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setProfile(DEMO_PROFILE);
    setActiveJourney(DEMO_ACTIVE_JOURNEY);
    setAvailableRides(DEMO_AVAILABLE_RIDES);
    setDriverRequests(DEMO_DRIVER_REQUESTS);
    setHistory(DEMO_HISTORY);
    setNotifications(DEMO_NOTIFICATIONS);
    setSavedRoutes(DEMO_SAVED_ROUTES);
    setPreferences(DEMO_PREFERENCES);
    setBackupSettings(DEMO_BACKUP_SETTINGS);
    setSnapshots(createInitialSnapshots());
    setPendingSyncCount(2);
    setOfflineMode(false);
    setSimulateSyncFailure(false);
    showToast('Prototype reset to initial demonstration data');
    handleNavigate('passenger-dashboard');
  }, [showToast, handleNavigate]);

  // Full-bleed entry screens (Splash & Auth)
  if (currentScreen === 'splash') {
    return (
      <SplashScreen
        onGetStarted={() => handleNavigate('auth')}
        onEnterDemo={() => handleNavigate('passenger-dashboard')}
      />
    );
  }

  if (currentScreen === 'auth') {
    return (
      <AuthScreen
        initialRole={profile.role}
        onAuthenticated={handleAuthenticated}
        onBack={() => handleNavigate('splash')}
      />
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'passenger-dashboard':
        return (
          <PassengerDashboardScreen
            profile={profile}
            activeJourney={activeJourney}
            history={history}
            savedRoutes={savedRoutes}
            latestSnapshot={snapshots[0] ?? null}
            distanceUnit={preferences.distanceUnit}
            onNavigate={handleNavigate}
            onQuickSearchRoute={(route) => {
              setSearchPrefill(route.destination.split(' ')[0]);
              handleNavigate('search-rides');
            }}
          />
        );
      case 'driver-dashboard':
        return (
          <DriverDashboardScreen
            activeJourney={activeJourney}
            requests={driverRequests}
            onRespondRequest={handleRespondDriverRequest}
            onSimulateCancel={() => {
              appendNotification({
                category: 'rides',
                title: 'Cancellation simulated',
                message: 'Backup Match automatically queued 3 standby drivers.',
                targetScreen: 'driver-cancellation',
                actionLabel: 'Open Recovery',
              });
              handleNavigate('driver-cancellation');
            }}
            onNavigate={handleNavigate}
          />
        );
      case 'create-journey':
        return (
          <CreateJourneyScreen
            savedRoutes={savedRoutes}
            distanceUnit={preferences.distanceUnit}
            mapStyle={preferences.mapStyle}
            onCreateJourney={handleCreateJourney}
          />
        );
      case 'search-rides':
        return (
          <SearchRidesScreen
            rides={availableRides}
            initialQuery={searchPrefill}
            distanceUnit={preferences.distanceUnit}
            onSelectRide={(ride) => {
              setSelectedRide(ride);
              handleNavigate('join-journey');
            }}
            onCreateNew={() => handleNavigate('create-journey')}
          />
        );
      case 'join-journey':
        return (
          <JoinJourneyScreen
            ride={selectedRide}
            distanceUnit={preferences.distanceUnit}
            mapStyle={preferences.mapStyle}
            onConfirmJoin={handleJoinRide}
            onCancel={() => handleNavigate('search-rides')}
          />
        );
      case 'group-management':
        return (
          <GroupManagementScreen
            journey={activeJourney}
            distanceUnit={preferences.distanceUnit}
            onAddPassenger={handleAddDemoPassenger}
            onRemovePassenger={handleRemovePassenger}
            onUpdateSegmentEnd={handleUpdateSegmentEnd}
            onNavigate={handleNavigate}
          />
        );
      case 'fare-calculator':
        return (
          <FareCalculatorScreen
            journey={activeJourney}
            distanceUnit={preferences.distanceUnit}
            onNavigate={handleNavigate}
          />
        );
      case 'live-tracking':
        return (
          <LiveTrackingScreen
            journey={activeJourney}
            distanceUnit={preferences.distanceUnit}
            mapStyle={preferences.mapStyle}
            onUpdateProgress={(progressPct) =>
              setActiveJourney((prev) => (prev ? { ...prev, progressPct } : prev))
            }
            onShareLink={() =>
              showToast('Demo live ETA link copied for emergency contact')
            }
            onNavigate={handleNavigate}
          />
        );
      case 'driver-cancellation':
        return (
          <DriverCancellationScreen
            journey={activeJourney}
            candidateDrivers={DEMO_DRIVERS}
            compatibleRides={availableRides.slice(1)}
            onAcceptAlternative={handleAcceptAlternativeDriver}
            onJoinCompatibleRide={(ride) => {
              setSelectedRide(ride);
              handleNavigate('join-journey');
            }}
            onBack={() => handleNavigate('live-tracking')}
          />
        );
      case 'booking-confirmation':
        return (
          <BookingConfirmationScreen
            journey={activeJourney}
            distanceUnit={preferences.distanceUnit}
            onNavigate={handleNavigate}
          />
        );
      case 'journey-history':
        return (
          <JourneyHistoryScreen
            history={history}
            distanceUnit={preferences.distanceUnit}
            onExportReceipt={(trip) =>
              showToast(`Prepared receipt for ${trip.confirmationCode} (demo)`)
            }
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            profile={profile}
            history={history}
            onSaveProfile={(updated) => {
              setProfile(updated);
              setPendingSyncCount((c) => c + 1);
            }}
            onSwitchRole={handleSwitchRole}
            onNavigate={handleNavigate}
          />
        );
      case 'notifications':
        return (
          <NotificationsScreen
            notifications={notifications}
            onMarkRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onClearRead={() =>
              setNotifications((prev) => prev.filter((n) => !n.read))
            }
            onNavigate={handleNavigate}
          />
        );
      case 'cloud-backup':
        return (
          <CloudBackupScreen
            snapshots={snapshots}
            settings={backupSettings}
            pendingSyncCount={pendingSyncCount}
            simulateSyncFailure={simulateSyncFailure}
            onToggleSimulateFailure={setSimulateSyncFailure}
            onUpdateSettings={setBackupSettings}
            onRunBackup={handleRunBackup}
            onNavigate={handleNavigate}
          />
        );
      case 'backup-history':
        return (
          <BackupHistoryScreen
            snapshots={snapshots}
            onRestoreSnapshot={handleRestoreSnapshot}
            onDeleteSnapshot={(id) =>
              setSnapshots((prev) => prev.filter((s) => s.id !== id))
            }
            onCreateSnapshot={() => {
              handleRunBackup('Manual history snapshot');
            }}
          />
        );
      case 'safety-center':
        return (
          <SafetyCenterScreen
            profile={profile}
            activeJourney={activeJourney}
            onShareLiveEta={() =>
              showToast(`Shared live journey with ${profile.emergencyContact} (demo)`)
            }
            onTriggerSos={() =>
              appendNotification({
                category: 'rides',
                title: 'Demo SOS alert logged',
                message: `Emergency contact ${profile.emergencyContact} would be notified with live coordinates.`,
                targetScreen: 'safety-center',
                actionLabel: 'Open Safety Center',
              })
            }
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            preferences={preferences}
            role={profile.role}
            offlineMode={offlineMode}
            onToggleOffline={setOfflineMode}
            onUpdatePreferences={(next) => {
              setPreferences(next);
              setPendingSyncCount((c) => c + 1);
            }}
            onSwitchRole={handleSwitchRole}
            onResetDemoData={handleResetDemoData}
            onSignOut={() => handleNavigate('splash')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppShell
      currentScreen={currentScreen}
      onNavigate={handleNavigate}
      role={profile.role}
      onSwitchRole={handleSwitchRole}
      profile={profile}
      unreadCount={unreadCount}
    >
      {/* Global Simulated Offline Banner */}
      {offlineMode && (
        <div
          role="alert"
          className="mb-5 px-4 py-3 rounded-xl bg-[#FAF0DC] border border-[#E7CE9C] flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#80551A]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              Network disconnected (demo mode). Cloud backup and live matching are paused.
            </span>
          </div>
          <BBButton
            size="sm"
            variant="secondary"
            onClick={() => {
              setOfflineMode(false);
              showToast('Connection restored');
            }}
          >
            Reconnect
          </BBButton>
        </div>
      )}

      {renderScreen()}

      {/* Clean Light Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 px-4 py-2.5 rounded-xl bg-[#263B32] text-xs font-medium text-white shadow-lg max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </AppShell>
  );
}
