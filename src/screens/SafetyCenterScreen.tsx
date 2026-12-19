import React, { useState } from 'react';
import { PhoneCall, Share2, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ActiveJourney, UserProfile } from '../types/models';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBConfirmDialog,
  BBMetaLine,
  BBSectionHeader,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface SafetyCenterProps {
  profile: UserProfile;
  activeJourney: ActiveJourney | null;
  onShareLiveEta: () => void;
  onTriggerSos: () => void;
}

export const SafetyCenterScreen: React.FC<SafetyCenterProps> = ({
  profile,
  activeJourney,
  onShareLiveEta,
  onTriggerSos,
}) => {
  const [sosDialogOpen, setSosDialogOpen] = useState(false);
  const [sosSent, setSosSent] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 flex flex-col gap-5">
        <BBCard padding="lg" className="border-[#EAC9C6]">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-[#FBF1F0] text-[#9E3A34] flex items-center justify-center shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#263B32]">
                Emergency Assistance (SOS)
              </h2>
              <p className="text-sm text-[#56635C] mt-1 leading-relaxed">
                Quickly alert your emergency contact ({profile.emergencyContact}) and share your live route.
              </p>
            </div>
          </div>

          {sosSent && (
            <div className="mt-4 p-3 rounded-xl bg-[#FBF1F0] border border-[#EAC9C6] text-xs text-[#9E3A34]">
              Simulated SOS logged for demo. No real emergency dispatch was contacted.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <BBButton
              variant="danger"
              size="lg"
              fullWidth
              icon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => setSosDialogOpen(true)}
            >
              Trigger SOS (Demo)
            </BBButton>
            <BBButton
              variant="secondary"
              size="lg"
              fullWidth
              icon={<Share2 className="h-4 w-4" />}
              onClick={onShareLiveEta}
            >
              Share Live Route
            </BBButton>
          </div>
        </BBCard>

        <BBCard padding="lg">
          <BBSectionHeader title="Emergency Contact" />
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <BBAvatar
                alt={profile.emergencyContact}
                initials={profile.emergencyContact
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
                size="md"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#263B32] truncate">
                  {profile.emergencyContact}
                </div>
                <div className="text-xs text-[#7B827D] tabular-nums">
                  {profile.emergencyPhone}
                </div>
              </div>
            </div>
            <BBButton
              variant="secondary"
              size="sm"
              icon={<PhoneCall className="h-3.5 w-3.5" />}
              onClick={onShareLiveEta}
            >
              Notify
            </BBButton>
          </div>
        </BBCard>
      </div>

      <div className="lg:col-span-5">
        <BBCard padding="lg">
          <BBSectionHeader title="Trip Safety Status" />
          <div className="mb-4">
            <BBStatusBadge tone="green">
              <ShieldCheck className="h-3.5 w-3.5 mr-1 text-[#527C68]" />
              Verified corridor & backup ready
            </BBStatusBadge>
          </div>
          {activeJourney ? (
            <div className="flex items-center gap-3 pt-4 border-t border-[#E5E9E5]">
              <BBAvatar
                src={activeJourney.driver.avatarUrl}
                alt={activeJourney.driver.name}
                initials={activeJourney.driver.initials}
                size="lg"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#263B32]">
                  {activeJourney.driver.name}
                </div>
                <BBMetaLine
                  items={[
                    activeJourney.driver.vehicleModel,
                    activeJourney.driver.plateNumber,
                  ]}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#7B827D]">No active trip running right now.</p>
          )}
        </BBCard>
      </div>

      <BBConfirmDialog
        open={sosDialogOpen}
        title="Send demo SOS alert?"
        description="This logs a simulated emergency alert for demonstration purposes only."
        confirmLabel="Send Demo Alert"
        danger
        onClose={() => setSosDialogOpen(false)}
        onConfirm={() => {
          setSosDialogOpen(false);
          setSosSent(true);
          onTriggerSos();
        }}
      />
    </div>
  );
};
