import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBackupSnapshot,
  verifySnapshotIntegrity,
  formatStorageSize,
} from './backupManager';
import {
  DEMO_ACTIVE_JOURNEY,
  DEMO_NOTIFICATIONS,
  DEMO_PREFERENCES,
  DEMO_PROFILE,
  DEMO_SAVED_ROUTES,
} from '../data/seedData';

test('createBackupSnapshot produces verifiable checksum and accurate counts', () => {
  const snapshot = createBackupSnapshot(
    {
      activeJourney: DEMO_ACTIVE_JOURNEY,
      notifications: DEMO_NOTIFICATIONS,
      profile: DEMO_PROFILE,
      preferences: DEMO_PREFERENCES,
      historyCount: 4,
      savedRoutes: DEMO_SAVED_ROUTES,
    },
    { label: 'Unit test snapshot', source: 'manual' }
  );

  assert.equal(snapshot.label, 'Unit test snapshot');
  assert.equal(snapshot.counts.journeys, 5);
  assert.equal(snapshot.counts.notifications, DEMO_NOTIFICATIONS.length);
  assert.equal(verifySnapshotIntegrity(snapshot), true);

  // Tampering breaks integrity check
  const tampered = {
    ...snapshot,
    payload: { ...snapshot.payload, historyCount: 99 },
  };
  assert.equal(verifySnapshotIntegrity(tampered), false);
});

test('formatStorageSize switches from KB to MB cleanly', () => {
  assert.equal(formatStorageSize(24.5), '24.5 KB');
  assert.equal(formatStorageSize(2048), '2.00 MB');
});
