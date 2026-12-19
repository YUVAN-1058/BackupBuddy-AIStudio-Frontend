import React, { useState } from 'react';
import { CheckCircle2, History, RotateCcw, Trash2 } from 'lucide-react';
import type { BackupSnapshot } from '../types/models';
import { formatStorageSize, verifySnapshotIntegrity } from '../utils/backupManager';
import {
  BBButton,
  BBCard,
  BBConfirmDialog,
  BBEmptyState,
  BBMetaLine,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface BackupHistoryProps {
  snapshots: BackupSnapshot[];
  onRestoreSnapshot: (snapshot: BackupSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onCreateSnapshot: () => void;
}

export const BackupHistoryScreen: React.FC<BackupHistoryProps> = ({
  snapshots,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onCreateSnapshot,
}) => {
  const [restoreTarget, setRestoreTarget] = useState<BackupSnapshot | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackupSnapshot | null>(null);
  const [restoredMessage, setRestoredMessage] = useState('');

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#263B32]">Backup History & Restore</h2>
          <p className="text-xs text-[#7B827D] mt-0.5">
            Restore any previous local snapshot safely.
          </p>
        </div>
        <BBButton size="sm" onClick={onCreateSnapshot}>
          Create Snapshot
        </BBButton>
      </div>

      {restoredMessage && (
        <BBCard padding="sm" className="bg-[#DDEBE3] border-[#B8D8CB]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#263B32]">
            <CheckCircle2 className="h-4 w-4 text-[#527C68]" />
            <span>{restoredMessage}</span>
          </div>
        </BBCard>
      )}

      {snapshots.length === 0 ? (
        <BBEmptyState
          icon={<History className="h-5 w-5" />}
          title="No backups saved yet"
          description="Create your first snapshot to restore routes and preferences later."
          actionLabel="Create Backup"
          onAction={onCreateSnapshot}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {snapshots.map((snap, idx) => {
            const valid = verifySnapshotIntegrity(snap);
            return (
              <BBCard key={snap.id} padding="md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#263B32] truncate">
                        {snap.label}
                      </span>
                      {idx === 0 && <BBStatusBadge tone="green">Latest</BBStatusBadge>}
                    </div>
                    <BBMetaLine
                      className="mt-1"
                      items={[
                        snap.createdAt,
                        formatStorageSize(snap.sizeKb),
                        `${snap.counts.journeys} journeys`,
                        valid ? 'Verified' : 'Check failed',
                      ]}
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <BBButton
                      variant="secondary"
                      size="sm"
                      icon={<RotateCcw className="h-3.5 w-3.5" />}
                      onClick={() => setRestoreTarget(snap)}
                    >
                      Restore
                    </BBButton>
                    <button
                      type="button"
                      aria-label={`Delete snapshot ${snap.label}`}
                      onClick={() => setDeleteTarget(snap)}
                      className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#7B827D] hover:text-[#9E3A34] hover:bg-[#FBF1F0] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </BBCard>
            );
          })}
        </div>
      )}

      <BBConfirmDialog
        open={Boolean(restoreTarget)}
        title="Restore this backup?"
        description={
          restoreTarget
            ? `Your journeys, profile, and preferences will roll back to "${restoreTarget.label}".`
            : ''
        }
        confirmLabel="Restore Backup"
        onClose={() => setRestoreTarget(null)}
        onConfirm={() => {
          if (restoreTarget) {
            onRestoreSnapshot(restoreTarget);
            setRestoredMessage(`Restored "${restoreTarget.label}".`);
            setRestoreTarget(null);
            window.setTimeout(() => setRestoredMessage(''), 4000);
          }
        }}
      />

      <BBConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete backup?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.label}" from local backup history?`
            : ''
        }
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteSnapshot(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
