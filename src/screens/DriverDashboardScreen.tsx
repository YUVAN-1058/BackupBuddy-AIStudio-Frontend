import React, { useState } from 'react';
import { Check, MapPin, ShieldAlert, Users, X } from 'lucide-react';
import type { ActiveJourney, DriverJoinRequest, ScreenId } from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCurrency } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBMetaLine,
  BBSectionHeader,
  BBStatusBadge,
  BBToggle,
} from '../components/ui/Primitives';

interface DriverDashboardProps {
  activeJourney: ActiveJourney | null;
  requests: DriverJoinRequest[];
  onRespondRequest: (requestId: string, decision: 'accepted' | 'declined') => void;
  onSimulateCancel: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const DriverDashboardScreen: React.FC<DriverDashboardProps> = ({
  activeJourney,
  requests,
  onRespondRequest,
  onSimulateCancel,
  onNavigate,
}) => {
  const [isOnline, setIsOnline] = useState(true);

  const summary = activeJourney
    ? calculateJourneyFares(activeJourney.passengers, {
        baseFee: activeJourney.baseFee,
        ratePerKm: activeJourney.ratePerKm,
      })
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Header with Availability Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BBStatusBadge tone={isOnline ? 'green' : 'neutral'}>
              {isOnline ? 'Available' : 'Offline'}
            </BBStatusBadge>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#263B32] tracking-[-0.02em]">
            Driver Dashboard
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <BBButton
            variant="danger"
            size="sm"
            icon={<ShieldAlert className="h-4 w-4" />}
            onClick={onSimulateCancel}
          >
            Simulate Cancel
          </BBButton>
        </div>
      </div>

      {/* Availability & Estimated Earnings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BBCard padding="md">
          <BBToggle
            label="Driver availability"
            description="Accept nearby passengers joining along your route."
            checked={isOnline}
            onChange={setIsOnline}
          />
        </BBCard>
        <BBCard padding="md" className="flex items-center justify-between">
          <div>
            <div className="text-xs text-[#7B827D]">Estimated earnings</div>
            <div className="text-2xl font-semibold text-[#527C68] tabular-nums mt-1">
              {summary ? formatCurrency(summary.totalDriverPayout) : '₹0'}
            </div>
            <div className="text-xs text-[#7B827D] mt-0.5 tabular-nums">
              {activeJourney ? `${activeJourney.passengers.length} passengers on board` : 'No active route'}
            </div>
          </div>
          <BBStatusBadge tone="beige">Current Trip</BBStatusBadge>
        </BBCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Current Journey & Passenger List */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <BBCard padding="lg">
            <BBSectionHeader
              title="Current Journey"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('live-tracking')}
                  className="text-xs font-medium text-[#527C68] hover:text-[#263B32] cursor-pointer"
                >
                  Open map
                </button>
              }
            />
            {activeJourney ? (
              <>
                <div className="text-base font-semibold text-[#263B32]">
                  {activeJourney.origin} → {activeJourney.destination}
                </div>
                <BBMetaLine
                  className="mt-1 mb-4"
                  items={[
                    activeJourney.departureTime,
                    `${activeJourney.totalDistanceKm.toFixed(1)} km`,
                    `${activeJourney.passengers.reduce((s, p) => s + p.seats, 0)}/${activeJourney.seatsTotal} seats`,
                  ]}
                />

                <div className="divide-y divide-[#E5E9E5] border-t border-[#E5E9E5]">
                  {activeJourney.passengers.map((pax) => (
                    <div
                      key={pax.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <BBAvatar
                          src={pax.avatarUrl}
                          alt={pax.name}
                          initials={pax.initials}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#263B32] truncate">
                            {pax.name}
                          </div>
                          <div className="text-xs text-[#7B827D] truncate">
                            {pax.pickupLabel} → {pax.dropoffLabel}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-[#527C68] tabular-nums shrink-0">
                        {pax.startKm.toFixed(1)}–{pax.endKm.toFixed(1)} km
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2.5 mt-4">
                  <BBButton
                    size="sm"
                    icon={<MapPin className="h-3.5 w-3.5" />}
                    onClick={() => onNavigate('live-tracking')}
                  >
                    Navigate
                  </BBButton>
                  <BBButton
                    variant="secondary"
                    size="sm"
                    icon={<Users className="h-3.5 w-3.5" />}
                    onClick={() => onNavigate('group-management')}
                  >
                    Manage Riders
                  </BBButton>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#7B827D]">No journey assigned yet.</p>
            )}
          </BBCard>
        </div>

        {/* Join Requests */}
        <div className="lg:col-span-5">
          <BBSectionHeader
            title="Join Requests"
            subtitle="Approve riders heading along your corridor."
          />
          <div className="flex flex-col gap-3">
            {requests.map((req) => (
              <BBCard key={req.id} padding="md">
                <div className="flex items-start gap-3">
                  <BBAvatar alt={req.passengerName} initials={req.initials} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#263B32] truncate">
                        {req.passengerName}
                      </span>
                      <span className="text-sm font-semibold text-[#527C68] tabular-nums shrink-0">
                        +{formatCurrency(req.estimatedFare)}
                      </span>
                    </div>
                    <div className="text-xs text-[#56635C] mt-0.5">
                      {req.pickupLabel} → {req.dropoffLabel}
                    </div>
                    <BBMetaLine
                      className="mt-1"
                      items={[
                        `${req.distanceKm.toFixed(1)} km`,
                        `+${req.detourMinutes}m detour`,
                      ]}
                    />

                    {req.status === 'pending' ? (
                      <div className="flex gap-2 mt-3">
                        <BBButton
                          size="sm"
                          icon={<Check className="h-3.5 w-3.5" />}
                          onClick={() => onRespondRequest(req.id, 'accepted')}
                        >
                          Accept
                        </BBButton>
                        <BBButton
                          variant="secondary"
                          size="sm"
                          icon={<X className="h-3.5 w-3.5" />}
                          onClick={() => onRespondRequest(req.id, 'declined')}
                        >
                          Decline
                        </BBButton>
                      </div>
                    ) : (
                      <div className="mt-2.5">
                        <BBStatusBadge tone={req.status === 'accepted' ? 'green' : 'neutral'}>
                          {req.status === 'accepted' ? 'Added to trip' : 'Declined'}
                        </BBStatusBadge>
                      </div>
                    )}
                  </div>
                </div>
              </BBCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
