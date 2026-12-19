import type {
  ActiveJourney,
  AlternativeRideMatch,
  AvailableRide,
  BackupSnapshot,
  BackupSnapshotPayload,
  NotificationItem,
} from '../types/models';

/**
 * Clean service contracts separating UI components from any backend transport.
 * Designed so the local demonstration adapters can later be swapped directly
 * for Serverpod RPC clients or Firebase SDK repositories without touching screens.
 */
export interface MobilityService {
  listAvailableRides(): Promise<AvailableRide[]>;
  findAlternativeMatches(journey: ActiveJourney | null): Promise<AlternativeRideMatch[]>;
}

export interface BackupService {
  createSnapshot(payload: BackupSnapshotPayload, label?: string): Promise<BackupSnapshot>;
  verifySnapshot(snapshot: BackupSnapshot): boolean;
}

export interface NotificationService {
  listInitial(): Promise<NotificationItem[]>;
}
