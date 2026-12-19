import { DEMO_AVAILABLE_RIDES, DEMO_DRIVERS, DEMO_NOTIFICATIONS } from '../data/seedData';
import type { BackupSnapshot, BackupSnapshotPayload } from '../types/models';
import { createBackupSnapshot, verifySnapshotIntegrity } from '../utils/backupManager';
import { rankAlternativeMatches } from '../utils/rideMatcher';
import type { BackupService, MobilityService, NotificationService } from './contracts';

/**
 * Local in-memory / browser-storage prototype adapters.
 * Replace these implementations with real Serverpod / Firebase clients in production.
 */
export const demoMobilityService: MobilityService = {
  async listAvailableRides() {
    return DEMO_AVAILABLE_RIDES;
  },
  async findAlternativeMatches(journey) {
    const candidates = journey
      ? DEMO_DRIVERS.filter((d) => d.id !== journey.driver.id)
      : DEMO_DRIVERS;
    return rankAlternativeMatches(
      candidates,
      journey?.driver.etaMinutes ?? 4,
      180,
      journey?.passengers.reduce((sum, p) => sum + p.seats, 0) ?? 1
    );
  },
};

export const demoBackupService: BackupService = {
  async createSnapshot(payload: BackupSnapshotPayload, label?: string) {
    return createBackupSnapshot(payload, { label, source: 'manual' });
  },
  verifySnapshot(snapshot: BackupSnapshot) {
    return verifySnapshotIntegrity(snapshot);
  },
};

export const demoNotificationService: NotificationService = {
  async listInitial() {
    return DEMO_NOTIFICATIONS;
  },
};
