import React, { useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import type { HistoricalJourney, ScreenId, UserProfile, UserRole } from '../types/models';
import { formatCurrency } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBInput,
  BBSectionHeader,
  BBSegmentedTabs,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface ProfileScreenProps {
  profile: UserProfile;
  history: HistoricalJourney[];
  onSaveProfile: (updated: UserProfile) => void;
  onSwitchRole: (role: UserRole) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  history,
  onSaveProfile,
  onSwitchRole,
  onNavigate,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const completedCount = history.filter((h) => h.status !== 'cancelled').length;
  const completionPct =
    history.length > 0 ? Math.round((completedCount / history.length) * 100) : 100;
  const totalSaved = history.reduce(
    (sum, h) => sum + Math.max(0, h.soloFare - h.paidFare),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-4 flex flex-col gap-5">
        <BBCard padding="lg" className="text-center">
          <div className="flex justify-center mb-3.5">
            <BBAvatar
              src={profile.avatarUrl}
              alt={profile.name}
              initials={profile.initials}
              size="xl"
            />
          </div>
          <h2 className="text-xl font-semibold text-[#263B32]">{profile.name}</h2>
          <p className="text-xs text-[#7B827D] mt-1">{profile.email}</p>
          <div className="mt-3 flex justify-center">
            <BBStatusBadge tone="green">
              <ShieldCheck className="h-3.5 w-3.5 mr-1 text-[#527C68]" />
              Verified · {profile.reliabilityRating.toFixed(2)} rating
            </BBStatusBadge>
          </div>

          <div className="mt-5 pt-5 border-t border-[#E5E9E5] flex justify-center">
            <BBSegmentedTabs
              ariaLabel="Preferred mode"
              value={profile.role}
              onChange={(r) => {
                setForm((prev) => ({ ...prev, role: r }));
                onSwitchRole(r);
              }}
              options={[
                { value: 'passenger', label: 'Passenger' },
                { value: 'driver', label: 'Driver' },
              ]}
            />
          </div>
        </BBCard>

        <BBCard padding="md">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-[#7B827D]">Completion</div>
              <div className="text-xl font-semibold text-[#527C68] tabular-nums mt-0.5">
                {completionPct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7B827D]">Saved so far</div>
              <div className="text-xl font-semibold text-[#263B32] tabular-nums mt-0.5">
                {formatCurrency(totalSaved)}
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4 pt-4 border-t border-[#E5E9E5]">
            <BBButton
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onNavigate('safety-center')}
            >
              Safety
            </BBButton>
            <BBButton
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onNavigate('settings')}
            >
              Settings
            </BBButton>
          </div>
        </BBCard>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-8">
        <BBCard padding="lg">
          <BBSectionHeader
            title="Profile & Emergency Contact"
            subtitle="Saved locally in your demo workspace."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BBInput
              label="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <BBInput
              label="Email address"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <BBInput
              label="Mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <BBInput
              label="Emergency contact"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
            />
            <BBInput
              label="Home area"
              value={form.homeAddress}
              onChange={(e) => setForm({ ...form, homeAddress: e.target.value })}
            />
            <BBInput
              label="Work / campus"
              value={form.workAddress}
              onChange={(e) => setForm({ ...form, workAddress: e.target.value })}
            />
            <BBInput
              label="Emergency phone"
              value={form.emergencyPhone}
              onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-[#E5E9E5]">
            <span className="text-xs text-[#527C68] inline-flex items-center gap-1.5 font-medium">
              {savedNotice && (
                <>
                  <Check className="h-4 w-4" />
                  Profile updated
                </>
              )}
            </span>
            <BBButton type="submit">Save Changes</BBButton>
          </div>
        </BBCard>
      </form>
    </div>
  );
};
