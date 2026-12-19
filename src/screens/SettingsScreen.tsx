import React, { useState } from 'react';
import { LogOut, RotateCcw, WifiOff } from 'lucide-react';
import type { AppPreferences, UserRole } from '../types/models';
import {
  BBButton,
  BBCard,
  BBConfirmDialog,
  BBSectionHeader,
  BBSegmentedTabs,
  BBToggle,
} from '../components/ui/Primitives';

interface SettingsScreenProps {
  preferences: AppPreferences;
  role: UserRole;
  offlineMode: boolean;
  onToggleOffline: (offline: boolean) => void;
  onUpdatePreferences: (next: AppPreferences) => void;
  onSwitchRole: (role: UserRole) => void;
  onResetDemoData: () => void;
  onSignOut: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferences,
  role,
  offlineMode,
  onToggleOffline,
  onUpdatePreferences,
  onSwitchRole,
  onResetDemoData,
  onSignOut,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <BBCard padding="lg">
        <BBSectionHeader title="Account Mode" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-[#263B32]">Active role</span>
          <BBSegmentedTabs
            ariaLabel="Active role"
            value={role}
            onChange={onSwitchRole}
            options={[
              { value: 'passenger', label: 'Passenger' },
              { value: 'driver', label: 'Driver' },
            ]}
          />
        </div>
      </BBCard>

      <BBCard padding="lg">
        <BBSectionHeader title="Map & Distance" />
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm text-[#263B32]">Distance unit</span>
            <BBSegmentedTabs
              ariaLabel="Distance unit"
              value={preferences.distanceUnit}
              onChange={(distanceUnit) => onUpdatePreferences({ ...preferences, distanceUnit })}
              options={[
                { value: 'km', label: 'Kilometers (km)' },
                { value: 'mi', label: 'Miles (mi)' },
              ]}
            />
          </div>

          <div className="pt-3 border-t border-[#E5E9E5]">
            <label
              htmlFor="detour-slider"
              className="flex justify-between text-xs font-medium text-[#56635C] mb-2"
            >
              <span>Max detour allowed</span>
              <span className="font-semibold text-[#527C68] tabular-nums">
                {preferences.maxDetourMinutes} min
              </span>
            </label>
            <input
              id="detour-slider"
              type="range"
              min={2}
              max={15}
              value={preferences.maxDetourMinutes}
              onChange={(e) =>
                onUpdatePreferences({
                  ...preferences,
                  maxDetourMinutes: Number(e.target.value),
                })
              }
              className="w-full accent-[#527C68] cursor-pointer"
            />
          </div>
        </div>
      </BBCard>

      <BBCard padding="lg">
        <BBSectionHeader title="Alerts & Demo Options" />
        <div className="divide-y divide-[#E5E9E5]">
          <BBToggle
            label="Automatic backup driver matching"
            checked={preferences.autoMatchBackup}
            onChange={(autoMatchBackup) =>
              onUpdatePreferences({ ...preferences, autoMatchBackup })
            }
          />
          <BBToggle
            label="Push ride alerts"
            checked={preferences.pushAlerts}
            onChange={(pushAlerts) => onUpdatePreferences({ ...preferences, pushAlerts })}
          />
          <BBToggle
            label="Share live ETA with emergency contact"
            checked={preferences.shareLiveEta}
            onChange={(shareLiveEta) => onUpdatePreferences({ ...preferences, shareLiveEta })}
          />
          <BBToggle
            label="Simulate offline mode"
            description="Test disconnected banner and recovery action."
            checked={offlineMode}
            onChange={onToggleOffline}
          />
        </div>
      </BBCard>

      <BBCard padding="lg">
        <BBSectionHeader
          title="Prototype Data"
          subtitle="Reset local Hyderabad demo records or sign out."
        />
        <div className="flex flex-wrap gap-3">
          <BBButton
            variant="secondary"
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() => setConfirmReset(true)}
          >
            Reset Demo Data
          </BBButton>
          <BBButton
            variant="danger"
            icon={<LogOut className="h-4 w-4" />}
            onClick={onSignOut}
          >
            Sign Out
          </BBButton>
        </div>
        {offlineMode && (
          <div className="mt-4 flex items-center gap-2 text-xs text-[#80551A]">
            <WifiOff className="h-4 w-4" />
            <span>Offline simulation is active.</span>
          </div>
        )}
      </BBCard>

      <BBConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        description="Restores default Hyderabad journeys, fares, notifications, and backup snapshots."
        confirmLabel="Reset Data"
        danger
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          onResetDemoData();
        }}
      />
    </div>
  );
};
