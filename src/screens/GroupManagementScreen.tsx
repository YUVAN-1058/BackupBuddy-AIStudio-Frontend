import React from 'react';
import { Calculator, Trash2, UserPlus } from 'lucide-react';
import type { ActiveJourney, ScreenId } from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCurrency, formatDistance } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBEmptyState,
  BBMetaLine,
  BBSectionHeader,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface GroupManagementProps {
  journey: ActiveJourney | null;
  distanceUnit: 'km' | 'mi';
  onAddPassenger: () => void;
  onRemovePassenger: (passengerId: string) => void;
  onUpdateSegmentEnd: (passengerId: string, newEndKm: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const GroupManagementScreen: React.FC<GroupManagementProps> = ({
  journey,
  distanceUnit,
  onAddPassenger,
  onRemovePassenger,
  onUpdateSegmentEnd,
  onNavigate,
}) => {
  if (!journey) {
    return (
      <BBEmptyState
        icon={<UserPlus className="h-5 w-5" />}
        title="No active shared journey"
        description="Create or join a ride first to manage riders and fare splits."
        actionLabel="Find a Ride"
        onAction={() => onNavigate('search-rides')}
      />
    );
  }

  const fareSummary = calculateJourneyFares(journey.passengers, {
    baseFee: journey.baseFee,
    ratePerKm: journey.ratePerKm,
  });

  const occupiedSeats = journey.passengers.reduce((sum, p) => sum + p.seats, 0);
  const canAddSeat = occupiedSeats < journey.seatsTotal;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <BBStatusBadge tone="green">
            {occupiedSeats}/{journey.seatsTotal} seats occupied
          </BBStatusBadge>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#263B32] mt-2">
            {journey.origin} → {journey.destination}
          </h2>
          <BBMetaLine
            className="mt-1"
            items={[
              journey.confirmationCode,
              `${journey.passengers.length} passengers`,
              `Avg ${fareSummary.averageSavingsPct}% saved`,
            ]}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <BBButton
            variant="secondary"
            size="sm"
            icon={<Calculator className="h-4 w-4" />}
            onClick={() => onNavigate('fare-calculator')}
          >
            Fare Breakdown
          </BBButton>
          <BBButton
            size="sm"
            disabled={!canAddSeat}
            icon={<UserPlus className="h-4 w-4" />}
            onClick={onAddPassenger}
          >
            {canAddSeat ? 'Simulate Join' : 'Vehicle Full'}
          </BBButton>
        </div>
      </div>

      {/* Simple Route Overlap Bars */}
      <BBCard padding="lg">
        <BBSectionHeader
          title="Shared Route Overlap"
          subtitle="See where each passenger gets on and off."
        />
        <div className="flex flex-col gap-4 mt-2">
          {journey.passengers.map((pax) => {
            const leftPct = (pax.startKm / journey.totalDistanceKm) * 100;
            const widthPct = ((pax.endKm - pax.startKm) / journey.totalDistanceKm) * 100;
            const breakdown = fareSummary.passengers.find((b) => b.passengerId === pax.id);
            return (
              <div key={pax.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[#263B32] truncate">
                    {pax.name} {pax.isCurrentUser ? '(You)' : ''}
                  </span>
                  <span className="text-[#56635C] tabular-nums shrink-0">
                    {formatDistance(pax.startKm, distanceUnit)} → {formatDistance(pax.endKm, distanceUnit)} ·{' '}
                    <span className="font-semibold text-[#527C68]">
                      {breakdown ? formatCurrency(breakdown.totalFare) : '₹0'}
                    </span>
                  </span>
                </div>
                <div className="relative h-3 rounded-full bg-[#DDEBE3] overflow-hidden">
                  <div
                    className={`absolute top-0 bottom-0 rounded-full transition-all duration-200 ${
                      pax.isCurrentUser ? 'bg-[#263B32]' : 'bg-[#527C68]'
                    }`}
                    style={{
                      left: `${Math.max(0, leftPct)}%`,
                      width: `${Math.max(6, Math.min(100 - leftPct, widthPct))}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </BBCard>

      {/* Passenger Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {journey.passengers.map((pax) => {
          const breakdown = fareSummary.passengers.find((b) => b.passengerId === pax.id);
          return (
            <BBCard key={pax.id} padding="md" className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BBAvatar
                    src={pax.avatarUrl}
                    alt={pax.name}
                    initials={pax.initials}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#263B32] truncate">
                      {pax.name} {pax.isCurrentUser ? '(You)' : ''}
                    </div>
                    <BBMetaLine
                      items={[
                        `Joined ${pax.joinedAt}`,
                        `${pax.seats} ${pax.seats === 1 ? 'seat' : 'seats'}`,
                      ]}
                    />
                  </div>
                </div>
                {!pax.isCurrentUser && (
                  <button
                    type="button"
                    aria-label={`Remove ${pax.name}`}
                    onClick={() => onRemovePassenger(pax.id)}
                    className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#7B827D] hover:text-[#9E3A34] hover:bg-[#FBF1F0] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="text-xs text-[#56635C] flex justify-between gap-2">
                <span>From: {pax.pickupLabel}</span>
                <span>To: {pax.dropoffLabel}</span>
              </div>

              <div>
                <label className="flex items-center justify-between text-xs text-[#7B827D] mb-1.5">
                  <span>Adjust drop-off distance</span>
                  <span className="font-medium text-[#263B32] tabular-nums">
                    {formatDistance(pax.endKm, distanceUnit)}
                  </span>
                </label>
                <input
                  type="range"
                  aria-label={`Dropoff distance for ${pax.name}`}
                  min={Math.min(journey.totalDistanceKm - 1, pax.startKm + 2)}
                  max={journey.totalDistanceKm}
                  step={0.5}
                  value={pax.endKm}
                  onChange={(e) => onUpdateSegmentEnd(pax.id, Number(e.target.value))}
                  className="w-full accent-[#527C68] cursor-pointer"
                />
              </div>

              {breakdown && (
                <div className="flex items-center justify-between pt-3 border-t border-[#E5E9E5] text-xs">
                  <span className="text-[#7B827D] tabular-nums">
                    Shared {formatDistance(breakdown.sharedKm, distanceUnit)} · Saved {breakdown.savingsPct}%
                  </span>
                  <span className="text-base font-semibold text-[#527C68] tabular-nums">
                    {formatCurrency(breakdown.totalFare)}
                  </span>
                </div>
              )}
            </BBCard>
          );
        })}
      </div>
    </div>
  );
};
