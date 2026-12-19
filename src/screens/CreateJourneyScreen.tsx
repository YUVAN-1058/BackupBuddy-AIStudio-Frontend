import React, { useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Navigation, Users } from 'lucide-react';
import type { RideCategory, SavedRoute } from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCategoryLabel, formatCurrency, formatDistance } from '../utils/format';
import { RouteVectorMap } from '../components/map/RouteVectorMap';
import {
  BBButton,
  BBCard,
  BBInput,
  BBSegmentedTabs,
  BBToggle,
} from '../components/ui/Primitives';

interface CreateJourneyProps {
  savedRoutes: SavedRoute[];
  distanceUnit: 'km' | 'mi';
  mapStyle: 'midnight' | 'contrast' | 'minimal';
  onCreateJourney: (payload: {
    origin: string;
    destination: string;
    dateLabel: string;
    departureTime: string;
    distanceKm: number;
    seats: number;
    category: RideCategory;
    backupProtected: boolean;
  }) => void;
}

const PRESET_CORRIDORS = [
  { origin: 'Ghatkesar', destination: 'Secunderabad', km: 24.0 },
  { origin: 'Uppal', destination: 'Hitec City', km: 22.0 },
  { origin: 'Secunderabad', destination: 'RGIA Airport', km: 34.0 },
];

export const CreateJourneyScreen: React.FC<CreateJourneyProps> = ({
  savedRoutes,
  distanceUnit,
  mapStyle,
  onCreateJourney,
}) => {
  const [origin, setOrigin] = useState('Ghatkesar');
  const [destination, setDestination] = useState('Secunderabad Junction');
  const [dateLabel, setDateLabel] = useState('Today');
  const [departureTime, setDepartureTime] = useState('09:30 AM');
  const [distanceKm, setDistanceKm] = useState(24.0);
  const [seats, setSeats] = useState(1);
  const [category, setCategory] = useState<RideCategory>('eco_ev');
  const [backupProtected, setBackupProtected] = useState(true);
  const [error, setError] = useState('');

  const ratePerKm = category === 'xl_share' ? 16 : category === 'comfort' ? 15 : 14;
  const estimate = useMemo(() => {
    const solo = calculateJourneyFares(
      [
        {
          id: 'solo',
          name: 'You',
          initials: 'YO',
          pickupLabel: origin,
          dropoffLabel: destination,
          startKm: 0,
          endKm: distanceKm,
          seats,
          joinedAt: 'Now',
          status: 'confirmed',
          pickupCoord: { x: 15, y: 78 },
          dropoffCoord: { x: 85, y: 20 },
        },
      ],
      { baseFee: 30, ratePerKm }
    );
    const shared = calculateJourneyFares(
      [
        {
          id: 'solo',
          name: 'You',
          initials: 'YO',
          pickupLabel: origin,
          dropoffLabel: destination,
          startKm: 0,
          endKm: distanceKm,
          seats,
          joinedAt: 'Now',
          status: 'confirmed',
          pickupCoord: { x: 15, y: 78 },
          dropoffCoord: { x: 85, y: 20 },
        },
        {
          id: 'co',
          name: 'Co-rider',
          initials: 'CR',
          pickupLabel: 'Midpoint',
          dropoffLabel: destination,
          startKm: distanceKm * 0.25,
          endKm: distanceKm,
          seats: 1,
          joinedAt: 'Now',
          status: 'confirmed',
          pickupCoord: { x: 38, y: 58 },
          dropoffCoord: { x: 85, y: 20 },
        },
      ],
      { baseFee: 30, ratePerKm }
    );
    return {
      soloFare: solo.passengers[0]?.totalFare ?? 0,
      sharedFare: shared.passengers[0]?.totalFare ?? 0,
    };
  }, [origin, destination, distanceKm, seats, ratePerKm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setError('Enter both pickup and drop-off locations.');
      return;
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Pickup and drop-off must be different.');
      return;
    }
    setError('');
    onCreateJourney({
      origin: origin.trim(),
      destination: destination.trim(),
      dateLabel,
      departureTime,
      distanceKm,
      seats,
      category,
      backupProtected,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-5" noValidate>
        <BBCard padding="lg">
          <h2 className="text-lg font-semibold text-[#263B32] mb-1">
            Plan your route
          </h2>
          <p className="text-xs text-[#7B827D] mb-5">
            Set pickup and drop-off so nearby commuters can join and share the fare.
          </p>

          <div className="flex flex-col gap-4">
            <BBInput
              label="Pickup location"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g., Ghatkesar or Uppal"
              leadingIcon={<MapPin className="h-4 w-4" />}
            />
            <BBInput
              label="Drop-off location"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g., Secunderabad or Hitec City"
              leadingIcon={<Navigation className="h-4 w-4" />}
            />

            <div className="flex flex-wrap gap-2">
              {(savedRoutes.length > 0
                ? savedRoutes.map((r) => ({
                    origin: r.origin,
                    destination: r.destination,
                    km: r.distanceKm,
                  }))
                : PRESET_CORRIDORS
              ).map((corridor) => (
                <button
                  key={`${corridor.origin}-${corridor.destination}`}
                  type="button"
                  onClick={() => {
                    setOrigin(corridor.origin);
                    setDestination(corridor.destination);
                    setDistanceKm(corridor.km);
                    setError('');
                  }}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-[#DDEBE3]/70 hover:bg-[#DDEBE3] text-xs font-medium text-[#263B32] transition-colors cursor-pointer"
                >
                  {corridor.origin} → {corridor.destination}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <BBInput
                label="Date"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                leadingIcon={<Calendar className="h-4 w-4" />}
              />
              <BBInput
                label="Departure time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                leadingIcon={<Clock className="h-4 w-4" />}
              />
            </div>

            <div>
              <label
                htmlFor="distance-slider"
                className="flex items-center justify-between text-xs font-medium text-[#56635C] mb-2"
              >
                <span>Estimated distance</span>
                <span className="text-[#527C68] font-semibold tabular-nums">
                  {formatDistance(distanceKm, distanceUnit)}
                </span>
              </label>
              <input
                id="distance-slider"
                type="range"
                min={3}
                max={60}
                step={0.5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="w-full accent-[#527C68] cursor-pointer"
              />
            </div>

            {error && <p className="text-xs text-[#9E3A34]">{error}</p>}
          </div>
        </BBCard>

        <BBCard padding="lg">
          <h3 className="text-base font-semibold text-[#263B32] mb-4">
            Ride preferences
          </h3>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="text-sm font-medium text-[#263B32]">Vehicle type</div>
              <div className="text-xs text-[#7B827D]">
                {formatCategoryLabel(category)} · ₹{ratePerKm}/km
              </div>
            </div>
            <BBSegmentedTabs
              ariaLabel="Vehicle category"
              value={category}
              onChange={setCategory}
              options={[
                { value: 'eco_ev', label: 'Eco EV' },
                { value: 'comfort', label: 'Comfort' },
                { value: 'xl_share', label: 'XL Share' },
              ]}
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-3 border-t border-[#E5E9E5]">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#527C68]" />
              <div>
                <div className="text-sm font-medium text-[#263B32]">Seats needed</div>
                <div className="text-xs text-[#7B827D]">Open seats can be shared</div>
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
                onClick={() => setSeats((s) => Math.min(3, s + 1))}
                className="h-9 w-9 rounded-lg bg-[#F7F8F5] border border-[#E5E9E5] text-[#263B32] cursor-pointer hover:bg-[#DDEBE3]"
              >
                +
              </button>
            </div>
          </div>

          <div className="border-t border-[#E5E9E5]">
            <BBToggle
              label="Auto backup driver"
              description="Keep a standby driver ready if your primary cancels."
              checked={backupProtected}
              onChange={setBackupProtected}
            />
          </div>

          <BBButton type="submit" size="lg" fullWidth className="mt-4">
            Create & Confirm Journey
          </BBButton>
        </BBCard>
      </form>

      {/* Right Preview */}
      <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
        <RouteVectorMap
          mapStyle={mapStyle}
          progressPct={12}
          heightClass="h-[260px] sm:h-[300px]"
          stops={[
            { label: origin || 'Pickup', km: 0, coord: { x: 16, y: 78 } },
            {
              label: 'Midpoint',
              km: Number((distanceKm / 2).toFixed(1)),
              coord: { x: 48, y: 49 },
            },
            {
              label: destination || 'Drop-off',
              km: distanceKm,
              coord: { x: 84, y: 20 },
            },
          ]}
          showBackupRoute={backupProtected}
        />

        <BBCard padding="md">
          <div className="text-xs font-medium text-[#527C68]">Estimated Fare</div>
          <div className="flex items-baseline justify-between gap-4 mt-2">
            <div>
              <div className="text-xs text-[#7B827D]">With 1 co-passenger</div>
              <div className="text-2xl font-semibold text-[#263B32] tabular-nums mt-0.5">
                {formatCurrency(estimate.sharedFare)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#7B827D]">Solo price</div>
              <div className="text-base text-[#7B827D] line-through tabular-nums mt-0.5">
                {formatCurrency(estimate.soloFare)}
              </div>
            </div>
          </div>
        </BBCard>
      </div>
    </div>
  );
};
