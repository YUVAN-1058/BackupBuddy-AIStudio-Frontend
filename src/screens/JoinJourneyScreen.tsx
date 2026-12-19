import React, { useMemo, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import type { AvailableRide } from '../types/models';
import { estimateJoinFare } from '../utils/fareCalculator';
import { formatCurrency, formatDistance } from '../utils/format';
import { RouteVectorMap } from '../components/map/RouteVectorMap';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBMetaLine,
} from '../components/ui/Primitives';

interface JoinJourneyProps {
  ride: AvailableRide;
  distanceUnit: 'km' | 'mi';
  mapStyle: 'midnight' | 'contrast' | 'minimal';
  onConfirmJoin: (payload: {
    ride: AvailableRide;
    pickupIndex: number;
    dropoffIndex: number;
    seats: number;
    estimatedFare: number;
  }) => void;
  onCancel: () => void;
}

export const JoinJourneyScreen: React.FC<JoinJourneyProps> = ({
  ride,
  distanceUnit,
  mapStyle,
  onConfirmJoin,
  onCancel,
}) => {
  const maxOpenSeats = Math.max(1, ride.seatsTotal - ride.seatsTaken);
  const [pickupIndex, setPickupIndex] = useState(0);
  const [dropoffIndex, setDropoffIndex] = useState(ride.stops.length - 1);
  const [seats, setSeats] = useState(1);

  const pickupStop = ride.stops[pickupIndex];
  const dropoffStop = ride.stops[dropoffIndex];

  const fareEstimate = useMemo(() => {
    const startKm = pickupStop?.km ?? 0;
    const endKm = Math.max(startKm + 1, dropoffStop?.km ?? ride.totalDistanceKm);
    return estimateJoinFare(
      ride.passengers,
      startKm,
      endKm,
      seats,
      ride.baseFee,
      ride.baseRatePerKm
    );
  }, [ride, pickupStop, dropoffStop, seats]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 flex flex-col gap-5">
        <RouteVectorMap
          stops={ride.stops}
          passengers={ride.passengers}
          progressPct={18}
          mapStyle={mapStyle}
          heightClass="h-[260px] sm:h-[320px]"
          selectedStopIndex={pickupIndex}
          onSelectStop={(idx) => {
            if (idx < dropoffIndex) setPickupIndex(idx);
          }}
        />

        <BBCard padding="lg">
          <h2 className="text-lg font-semibold text-[#263B32] mb-1">
            Choose your stops
          </h2>
          <p className="text-xs text-[#7B827D] mb-5">
            Your individual fare updates instantly based on distance shared with others.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#56635C]">Pickup stop</span>
              <select
                value={pickupIndex}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setPickupIndex(next);
                  if (next >= dropoffIndex) {
                    setDropoffIndex(Math.min(ride.stops.length - 1, next + 1));
                  }
                }}
                className="min-h-[44px] px-3 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5] text-sm text-[#263B32] cursor-pointer"
              >
                {ride.stops.slice(0, -1).map((stop, idx) => (
                  <option key={stop.label} value={idx}>
                    {stop.label} ({formatDistance(stop.km, distanceUnit)})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#56635C]">Drop-off stop</span>
              <select
                value={dropoffIndex}
                onChange={(e) => setDropoffIndex(Number(e.target.value))}
                className="min-h-[44px] px-3 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5] text-sm text-[#263B32] cursor-pointer"
              >
                {ride.stops.map((stop, idx) =>
                  idx > pickupIndex ? (
                    <option key={stop.label} value={idx}>
                      {stop.label} ({formatDistance(stop.km, distanceUnit)})
                    </option>
                  ) : null
                )}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between gap-4 mt-5 pt-4 border-t border-[#E5E9E5]">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#527C68]" />
              <div>
                <div className="text-sm font-medium text-[#263B32]">Seats to book</div>
                <div className="text-xs text-[#7B827D]">
                  {maxOpenSeats} available in {ride.driver.vehicleModel}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease seats"
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="h-9 w-9 rounded-lg bg-[#F7F8F5] border border-[#E5E9E5] text-[#263B32] cursor-pointer hover:bg-[#DDEBE3]"
              >
                −
              </button>
              <span className="w-7 text-center text-sm font-semibold tabular-nums">
                {seats}
              </span>
              <button
                type="button"
                aria-label="Increase seats"
                onClick={() => setSeats((s) => Math.min(maxOpenSeats, s + 1))}
                className="h-9 w-9 rounded-lg bg-[#F7F8F5] border border-[#E5E9E5] text-[#263B32] cursor-pointer hover:bg-[#DDEBE3]"
              >
                +
              </button>
            </div>
          </div>
        </BBCard>

        <BBCard padding="md">
          <div className="text-sm font-semibold text-[#263B32] mb-3">
            Riders already on board ({ride.passengers.length})
          </div>
          <div className="divide-y divide-[#E5E9E5]">
            {ride.passengers.map((pax) => (
              <div key={pax.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BBAvatar alt={pax.name} initials={pax.initials} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#263B32] truncate">
                      {pax.name}
                    </div>
                    <div className="text-xs text-[#7B827D] truncate">
                      {pax.pickupLabel} → {pax.dropoffLabel}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-[#56635C] tabular-nums shrink-0">
                  {pax.seats} {pax.seats === 1 ? 'seat' : 'seats'}
                </span>
              </div>
            ))}
          </div>
        </BBCard>
      </div>

      <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
        <BBCard padding="lg">
          <div className="flex items-center gap-3 pb-4 border-b border-[#E5E9E5]">
            <BBAvatar
              src={ride.driver.avatarUrl}
              alt={ride.driver.name}
              initials={ride.driver.initials}
              size="lg"
            />
            <div className="min-w-0">
              <div className="text-base font-semibold text-[#263B32]">
                {ride.driver.name}
              </div>
              <BBMetaLine
                items={[
                  ride.driver.vehicleModel,
                  `${ride.driver.rating.toFixed(2)} rating`,
                ]}
              />
            </div>
          </div>

          <div className="py-4 border-b border-[#E5E9E5] flex flex-col gap-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#7B827D]">Your distance</span>
              <span className="text-[#263B32] font-medium tabular-nums">
                {formatDistance(fareEstimate.travelledKm, distanceUnit)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B827D]">Shared distance</span>
              <span className="text-[#527C68] font-medium tabular-nums">
                {formatDistance(fareEstimate.sharedKm, distanceUnit)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B827D]">Base pickup share</span>
              <span className="text-[#263B32] tabular-nums">
                {formatCurrency(fareEstimate.baseShare)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B827D]">Distance charge</span>
              <span className="text-[#263B32] tabular-nums">
                {formatCurrency(fareEstimate.distanceCharge)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B827D]">Platform fee (8%)</span>
              <span className="text-[#263B32] tabular-nums">
                {formatCurrency(fareEstimate.platformFee)}
              </span>
            </div>
          </div>

          <div className="pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-[#56635C]">
                Your fare
              </span>
              <span className="text-3xl font-semibold text-[#527C68] tabular-nums">
                {formatCurrency(fareEstimate.totalFare)}
              </span>
            </div>
            <p className="text-xs text-[#527C68] mt-1 text-right tabular-nums">
              Saves {formatCurrency(fareEstimate.savingsAmount)} ({fareEstimate.savingsPct}%) vs. solo {formatCurrency(fareEstimate.soloEstimate)}
            </p>

            <div className="flex items-start gap-2.5 mt-4 p-3 rounded-xl bg-[#DDEBE3]/65 text-xs text-[#263B32]">
              <ShieldCheck className="h-4 w-4 text-[#527C68] shrink-0 mt-0.5" />
              <span>
                Automatic backup driver protection is included with this booking.
              </span>
            </div>

            <div className="flex flex-col gap-2.5 mt-5">
              <BBButton
                size="lg"
                fullWidth
                onClick={() =>
                  onConfirmJoin({
                    ride,
                    pickupIndex,
                    dropoffIndex,
                    seats,
                    estimatedFare: fareEstimate.totalFare,
                  })
                }
              >
                Confirm & Join Ride
              </BBButton>
              <BBButton variant="ghost" fullWidth onClick={onCancel}>
                Back to Search
              </BBButton>
            </div>
          </div>
        </BBCard>
      </div>
    </div>
  );
};
