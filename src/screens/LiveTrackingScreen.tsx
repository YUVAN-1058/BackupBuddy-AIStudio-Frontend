import React, { useEffect, useState } from 'react';
import { Pause, Play, Share2, ShieldAlert, Users } from 'lucide-react';
import type { ActiveJourney, ScreenId } from '../types/models';
import { formatDistance } from '../utils/format';
import { RouteVectorMap } from '../components/map/RouteVectorMap';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBEmptyState,
  BBMetaLine,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface LiveTrackingProps {
  journey: ActiveJourney | null;
  distanceUnit: 'km' | 'mi';
  mapStyle: 'midnight' | 'contrast' | 'minimal';
  onUpdateProgress: (progressPct: number) => void;
  onShareLink: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const LiveTrackingScreen: React.FC<LiveTrackingProps> = ({
  journey,
  distanceUnit,
  mapStyle,
  onUpdateProgress,
  onShareLink,
  onNavigate,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedStop, setSelectedStop] = useState<number | null>(null);

  useEffect(() => {
    if (!isPlaying || !journey) return;
    const timer = window.setInterval(() => {
      const next = journey.progressPct >= 100 ? 0 : Math.min(100, journey.progressPct + 4);
      onUpdateProgress(next);
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, journey, onUpdateProgress]);

  if (!journey) {
    return (
      <BBEmptyState
        icon={<Play className="h-5 w-5" />}
        title="No active journey"
        description="Book or create a shared trip to view live corridor progress."
        actionLabel="Find a Ride"
        onAction={() => onNavigate('search-rides')}
      />
    );
  }

  const remainingKm = Number(
    (journey.totalDistanceKm * (1 - journey.progressPct / 100)).toFixed(1)
  );
  const dynamicEta = Math.max(
    1,
    Math.round(journey.etaMinutes * (1 - journey.progressPct / 100))
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 flex flex-col gap-4">
        <RouteVectorMap
          stops={journey.stops}
          passengers={journey.passengers}
          progressPct={journey.progressPct}
          mapStyle={mapStyle}
          heightClass="h-[340px] sm:h-[430px]"
          selectedStopIndex={selectedStop}
          onSelectStop={setSelectedStop}
          vehicleLabel={`${journey.driver.name.split(' ')[0]} · En Route`}
        />

        <BBCard padding="md">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <BBButton
              size="sm"
              variant={isPlaying ? 'secondary' : 'primary'}
              icon={isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? 'Pause' : 'Simulate Ride'}
            </BBButton>
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex justify-between text-xs text-[#56635C]">
                <span>Route progress</span>
                <span className="font-semibold text-[#527C68] tabular-nums">
                  {journey.progressPct}% · {formatDistance(remainingKm, distanceUnit)} left
                </span>
              </div>
              <input
                type="range"
                aria-label="Simulate journey route progress"
                min={0}
                max={100}
                value={journey.progressPct}
                onChange={(e) => onUpdateProgress(Number(e.target.value))}
                className="w-full accent-[#527C68] cursor-pointer"
              />
            </div>
          </div>
        </BBCard>
      </div>

      <div className="lg:col-span-4 flex flex-col gap-4">
        <BBCard padding="lg">
          <div className="flex items-start justify-between gap-2">
            <div>
              <BBStatusBadge tone="green">
                {journey.status === 'rerouted' ? 'Backup Driver' : 'On the way'}
              </BBStatusBadge>
              <div className="text-3xl font-semibold text-[#263B32] tabular-nums mt-2">
                {journey.progressPct >= 100 ? 'Arrived' : `${dynamicEta} min`}
              </div>
            </div>
            <div className="text-xs text-[#7B827D] tabular-nums">
              {journey.confirmationCode}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E9E5] flex items-center gap-3">
            <BBAvatar
              src={journey.driver.avatarUrl}
              alt={journey.driver.name}
              initials={journey.driver.initials}
              size="md"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#263B32] truncate">
                {journey.driver.name}
              </div>
              <BBMetaLine
                items={[journey.driver.vehicleModel, journey.driver.plateNumber]}
              />
            </div>
          </div>

          {journey.previousDriverName && (
            <p className="text-xs text-[#263B32] mt-3 bg-[#DDEBE3] rounded-xl p-2.5">
              Smoothly switched from {journey.previousDriverName} to backup driver.
            </p>
          )}

          <div className="flex flex-col gap-2.5 mt-5">
            <BBButton
              variant="secondary"
              fullWidth
              icon={<Share2 className="h-4 w-4" />}
              onClick={onShareLink}
            >
              Share Live ETA
            </BBButton>
            <BBButton
              variant="secondary"
              fullWidth
              icon={<Users className="h-4 w-4" />}
              onClick={() => onNavigate('group-management')}
            >
              Shared Riders
            </BBButton>
            <BBButton
              variant="danger"
              fullWidth
              icon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => onNavigate('driver-cancellation')}
            >
              Simulate Cancellation
            </BBButton>
          </div>
        </BBCard>

        <BBCard padding="md">
          <div className="text-xs font-medium text-[#7B827D] mb-2">Stops</div>
          <div className="divide-y divide-[#E5E9E5]">
            {journey.stops.map((stop, idx) => (
              <button
                key={stop.label}
                type="button"
                onClick={() => setSelectedStop(idx)}
                className="w-full py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span
                  className={`text-sm ${
                    selectedStop === idx ? 'text-[#527C68] font-semibold' : 'text-[#263B32]'
                  }`}
                >
                  {stop.label}
                </span>
                <span className="text-xs text-[#7B827D] tabular-nums">
                  {formatDistance(stop.km, distanceUnit)}
                </span>
              </button>
            ))}
          </div>
        </BBCard>
      </div>
    </div>
  );
};
