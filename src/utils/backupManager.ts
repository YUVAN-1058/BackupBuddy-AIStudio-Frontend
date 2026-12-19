import type { BackupSnapshot, BackupSnapshotPayload } from '../types/models';

/**
 * Deterministic lightweight hash used to verify local snapshot integrity
 * (suitable for client-side prototype checksums; mirrors Dart SHA-style display).
 */
export function computeSnapshotChecksum(payloadJson: string): string {
  let hash = 2166136261;
  for (let i = 0; i < payloadJson.length; i += 1) {
    hash ^= payloadJson.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `BB-${hex}`;
}

export function createBackupSnapshot(
  payload: BackupSnapshotPayload,
  options: {
    label?: string;
    source?: BackupSnapshot['source'];
    now?: Date;
  } = {}
): BackupSnapshot {
  const now = options.now ?? new Date();
  const serialized = JSON.stringify(payload);
  const byteLength = serialized.length * 2; // Approximate UTF-16 storage footprint
  const sizeKb = Number(Math.max(1.2, byteLength / 1024).toFixed(1));
  const checksum = computeSnapshotChecksum(serialized);

  const formattedTime = now.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const label =
    options.label?.trim() ||
    (options.source === 'pre_restore'
      ? `Pre-restore safety point · ${formattedTime}`
      : options.source === 'scheduled'
        ? `Scheduled auto backup · ${formattedTime}`
        : `Manual snapshot · ${formattedTime}`);

  return {
    id: `snap-${now.getTime()}-${checksum.slice(-4)}`,
    label,
    createdAt: formattedTime,
    timestamp: now.getTime(),
    sizeKb,
    checksum,
    verified: true,
    source: options.source ?? 'manual',
    counts: {
      journeys: payload.historyCount + (payload.activeJourney ? 1 : 0),
      notifications: payload.notifications.length,
      savedRoutes: payload.savedRoutes.length,
    },
    payload: JSON.parse(serialized) as BackupSnapshotPayload,
  };
}

export function verifySnapshotIntegrity(snapshot: BackupSnapshot): boolean {
  const expected = computeSnapshotChecksum(JSON.stringify(snapshot.payload));
  return expected === snapshot.checksum;
}

export function formatStorageSize(kb: number): string {
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(2)} MB`;
  }
  return `${kb.toFixed(1)} KB`;
}
