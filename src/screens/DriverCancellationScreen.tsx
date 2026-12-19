import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import type {
  ActiveJourney,
  AlternativeRideMatch,
  AvailableRide,
  DriverInfo,
} from '../types/models';
import { getEstimatedRidePrice, rankAlternativeMatches } from '../utils/rideMatcher';
import { formatCategoryLabel, formatCurrency } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBConfirmDialog,
  BBEmptyState,
  BBMetaLine,
  BBSegmentedTabs,
  BBStatusBadge,
  BBToggle,
} from '../components/ui/Primitives';

interface DriverCancellationProps {
  journey: ActiveJourney | null;
  candidateDrivers: DriverInfo[];
  compatibleRides: AvailableRide[];
  onAcceptAlternative: (match: AlternativeRideMatch) => void;
  onJoinCompatibleRide: (ride: AvailableRide) => void;
  onBack: () => void;
}

export const DriverCancellationScreen: React.FC<DriverCancellationProps> = ({
  journey,
  candidateDrivers,
  compatibleRides,
  onAcceptAlternative,
  onJoinCompatibleRide,
  onBack,
}) => {
  const [tab, setTab] = useState<'drivers' | 'rides'>('drivers');
  const [simulateNoDrivers, setSimulateNoDrivers] = useState(false);
  const [confirmMatch, setConfirmMatch] = useState<AlternativeRideMatch | null>(null);

  const pool = useMemo(
    () =>
      journey
        ? candidateDrivers.filter((d) => d.id !== journey.driver.id)
        : candidateDrivers,
    [candidateDrivers, journey]
  );

  const matches = useMemo(
    () =>
      simulateNoDrivers
        ? []
        : rankAlternativeMatches(
            pool,
            journey?.driver.etaMinutes ?? 4,
            165,
            journey?.passengers.reduce((sum, p) => sum + p.seats, 0) ?? 1
          ),
    [pool, journey, simulateNoDrivers]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Friendly Light Recovery Notice */}
      <BBCard padding="lg" className="bg-[#FAF4EE] border-[#E8D5C2]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#FBF1F0] text-[#9E3A34] flex items-center justify-center shrink-0 border border-[#EAC9C6]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#263B32]">
                Driver cancelled — Backup ready
              </h2>
              <p className="text-sm text-[#56635C] mt-1 max-w-2xl leading-relaxed">
                {journey
                  ? `${journey.driver.name} cancelled trip ${journey.confirmationCode}. Pick a verified backup driver or switch to a compatible shared ride below.`
                  : 'Choose a backup driver or join a nearby shared ride to continue.'}
              </p>
            </div>
          </div>
          <BBButton variant="secondary" size="sm" onClick={onBack}>
            Back to Trip
          </BBButton>
        </div>
      </BBCard>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <BBSegmentedTabs
          ariaLabel="Recovery options"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'drivers', label: 'Backup Drivers', count: matches.length },
            { value: 'rides', label: 'Existing Rides', count: compatibleRides.length },
          ]}
        />
        <div className="max-w-xs">
          <BBToggle
            label="Simulate no backup drivers"
            checked={simulateNoDrivers}
            onChange={setSimulateNoDrivers}
          />
        </div>
      </div>

      {tab === 'drivers' ? (
        matches.length === 0 ? (
          <BBEmptyState
            icon={<RefreshCw className="h-5 w-5" />}
            title="No backup drivers available right now"
            description="Retry matching in a moment or switch to Existing Rides to join a nearby shared journey."
            actionLabel="Retry Match"
            onAction={() => setSimulateNoDrivers(false)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map((match, idx) => (
              <BBCard
                key={match.driver.id}
                padding="lg"
                className={`flex flex-col justify-between gap-5 ${
                  idx === 0 ? 'border-[#527C68]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <BBStatusBadge tone={idx === 0 ? 'green' : 'neutral'}>
                      {idx === 0 ? 'Best match' : `Option ${idx + 1}`}
                    </BBStatusBadge>
                    <span className="text-xs text-[#7B827D] tabular-nums">
                      {match.routeMatchPct}% match
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <BBAvatar
                      src={match.driver.avatarUrl}
                      alt={match.driver.name}
                      initials={match.driver.initials}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-[#263B32] truncate">
                        {match.driver.name}
                      </div>
                      <BBMetaLine
                        items={[
                          formatCategoryLabel(match.driver.category),
                          `${match.driver.rating.toFixed(2)} rating`,
                        ]}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-[#56635C] mt-3 leading-relaxed">
                    {match.matchReason}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[#E5E9E5]">
                    <div>
                      <div className="text-[11px] text-[#7B827D]">Pickup ETA</div>
                      <div className="text-sm font-semibold text-[#263B32] tabular-nums mt-0.5">
                        {match.driver.etaMinutes} min
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#7B827D]">Est. fare</div>
                      <div className="text-sm font-semibold text-[#527C68] tabular-nums mt-0.5">
                        {formatCurrency(match.estimatedFare)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#56635C] mt-3">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#527C68] shrink-0" />
                    <span>
                      {match.driver.vehicleModel} · {match.seatsAvailable} seats
                    </span>
                  </div>
                </div>

                <BBButton
                  variant={idx === 0 ? 'primary' : 'secondary'}
                  fullWidth
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => setConfirmMatch(match)}
                >
                  Confirm Backup Driver
                </BBButton>
              </BBCard>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {compatibleRides.map((ride) => (
            <BBCard key={ride.id} padding="md" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <BBStatusBadge tone="green">{ride.routeMatchPct}% match</BBStatusBadge>
                  <span className="text-xs text-[#7B827D]">
                    {ride.departureTime} · {ride.seatsTotal - ride.seatsTaken} seats left
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#263B32]">
                  {ride.origin} → {ride.destination}
                </h3>
                <div className="flex items-center gap-2 mt-2 text-xs text-[#56635C]">
                  <Users className="h-3.5 w-3.5 text-[#527C68]" />
                  <span>
                    {ride.driver.name} ({ride.driver.vehicleModel})
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5E9E5]">
                <span className="text-base font-semibold text-[#527C68] tabular-nums">
                  {formatCurrency(getEstimatedRidePrice(ride))} est.
                </span>
                <BBButton size="sm" onClick={() => onJoinCompatibleRide(ride)}>
                  Switch Ride
                </BBButton>
              </div>
            </BBCard>
          ))}
        </div>
      )}

      <BBConfirmDialog
        open={Boolean(confirmMatch)}
        title="Confirm backup driver?"
        description={
          confirmMatch
            ? `Switch your journey to ${confirmMatch.driver.name} (${confirmMatch.driver.vehicleModel}) arriving in ${confirmMatch.driver.etaMinutes} minutes for about ${formatCurrency(confirmMatch.estimatedFare)}.`
            : ''
        }
        confirmLabel="Confirm Rebooking"
        onClose={() => setConfirmMatch(null)}
        onConfirm={() => {
          if (confirmMatch) {
            onAcceptAlternative(confirmMatch);
            setConfirmMatch(null);
          }
        }}
      />
    </div>
  );
};
