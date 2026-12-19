import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  History,
  RefreshCw,
} from 'lucide-react';
import type { BackupSettings, BackupSnapshot, ScreenId } from '../types/models';
import {
  BBButton,
  BBCard,
  BBSectionHeader,
  BBStatusBadge,
  BBToggle,
} from '../components/ui/Primitives';

interface CloudBackupProps {
  snapshots: BackupSnapshot[];
  settings: BackupSettings;
  pendingSyncCount: number;
  simulateSyncFailure: boolean;
  onToggleSimulateFailure: (val: boolean) => void;
  onUpdateSettings: (next: BackupSettings) => void;
  onRunBackup: (label?: string) => boolean;
  onNavigate: (screen: ScreenId) => void;
}

export const CloudBackupScreen: React.FC<CloudBackupProps> = ({
  snapshots,
  settings,
  pendingSyncCount,
  simulateSyncFailure,
  onToggleSimulateFailure,
  onUpdateSettings,
  onRunBackup,
  onNavigate,
}) => {
  const [syncError, setSyncError] = useState('');
  const [syncSuccess, setSyncSuccess] = useState('');

  const latest = snapshots[0] ?? null;

  const handleBackupNow = () => {
    setSyncError('');
    setSyncSuccess('');
    const ok = onRunBackup();
    if (!ok) {
      setSyncError('Backup sync failed (simulated error). Retry once connected.');
      return;
    }
    setSyncSuccess('All journeys secured in a new local backup snapshot.');
    window.setTimeout(() => setSyncSuccess(''), 3000);
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {/* Main Cloud Backup Status Card */}
      <BBCard padding="lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-[#DDEBE3] text-[#527C68] flex items-center justify-center shrink-0">
              <Cloud className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#263B32]">
                  Cloud Backup
                </h2>
                <BBStatusBadge tone={simulateSyncFailure ? 'danger' : pendingSyncCount > 0 ? 'warn' : 'green'}>
                  {simulateSyncFailure ? 'Sync Error' : pendingSyncCount > 0 ? 'Sync Pending' : 'Backed Up'}
                </BBStatusBadge>
              </div>
              <p className="text-xs text-[#7B827D] mt-1">
                Simulated local backup for hackathon demo · Ready for Serverpod / Firebase sync.
              </p>
            </div>
          </div>

          <BBButton
            size="md"
            icon={<RefreshCw className="h-4 w-4" />}
            onClick={handleBackupNow}
          >
            Backup Now
          </BBButton>
        </div>

        {/* Clean 3-item summary row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-[#E5E9E5]">
          <div>
            <div className="text-xs text-[#7B827D]">Last backup time</div>
            <div className="text-sm font-semibold text-[#263B32] mt-1">
              {latest ? latest.createdAt : 'Not backed up yet'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#7B827D]">Journeys secured</div>
            <div className="text-sm font-semibold text-[#263B32] mt-1 tabular-nums">
              {latest ? `${latest.counts.journeys} journeys` : '0 journeys'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#7B827D]">Synchronization status</div>
            <div className="text-sm font-semibold text-[#527C68] mt-1 tabular-nums">
              {simulateSyncFailure
                ? 'Paused — retry needed'
                : pendingSyncCount > 0
                  ? `${pendingSyncCount} items waiting`
                  : 'All items synced'}
            </div>
          </div>
        </div>
      </BBCard>

      {syncError && (
        <BBCard padding="sm" className="bg-[#FBF1F0] border-[#EAC9C6]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#9E3A34]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{syncError}</span>
            </div>
            <BBButton
              size="sm"
              variant="danger"
              onClick={() => {
                onToggleSimulateFailure(false);
                setSyncError('');
              }}
            >
              Retry Sync
            </BBButton>
          </div>
        </BBCard>
      )}

      {syncSuccess && (
        <BBCard padding="sm" className="bg-[#DDEBE3] border-[#B8D8CB]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#263B32]">
            <CheckCircle2 className="h-4 w-4 text-[#527C68]" />
            <span>{syncSuccess}</span>
          </div>
        </BBCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Backup History Preview */}
        <BBCard padding="lg" className="lg:col-span-7">
          <BBSectionHeader
            title="Backup History"
            action={
              <button
                type="button"
                onClick={() => onNavigate('backup-history')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#527C68] hover:text-[#263B32] cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                <span>Manage & Restore</span>
              </button>
            }
          />
          <div className="divide-y divide-[#E5E9E5]">
            {snapshots.slice(0, 4).map((snap, idx) => (
              <div
                key={snap.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#263B32] truncate">
                      {snap.label}
                    </span>
                    {idx === 0 && <BBStatusBadge tone="green">Latest</BBStatusBadge>}
                  </div>
                  <div className="text-xs text-[#7B827D] mt-0.5 tabular-nums">
                    {snap.counts.journeys} journeys · {snap.counts.savedRoutes} routes
                  </div>
                </div>
                <BBButton
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate('backup-history')}
                >
                  Restore
                </BBButton>
              </div>
            ))}
          </div>
        </BBCard>

        {/* Simple Sync Settings */}
        <BBCard padding="lg" className="lg:col-span-5">
          <BBSectionHeader title="Sync Preferences" />
          <div className="divide-y divide-[#E5E9E5]">
            <BBToggle
              label="Auto-backup journeys"
              checked={settings.autoSync}
              onChange={(v) => onUpdateSettings({ ...settings, autoSync: v })}
            />
            <BBToggle
              label="Backup on Wi-Fi only"
              checked={settings.wifiOnly}
              onChange={(v) => onUpdateSettings({ ...settings, wifiOnly: v })}
            />
            <BBToggle
              label="Simulate sync failure"
              description="Test error banner and retry button."
              checked={simulateSyncFailure}
              onChange={onToggleSimulateFailure}
            />
          </div>
        </BBCard>
      </div>
    </div>
  );
};
