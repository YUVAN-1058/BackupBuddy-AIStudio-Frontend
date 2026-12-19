import React from 'react';
import {
  ArrowRight,
  Cloud,
  MapPin,
  PlusCircle,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type {
  ActiveJourney,
  BackupSnapshot,
  HistoricalJourney,
  SavedRoute,
  ScreenId,
  UserProfile,
} from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCurrency, formatDistance } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBMetaLine,
  BBSectionHeader,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface PassengerDashboardProps {
  profile: UserProfile;
  activeJourney: ActiveJourney | null;
  history: HistoricalJourney[];
  savedRoutes: SavedRoute[];
  latestSnapshot: BackupSnapshot | null;
  distanceUnit: 'km' | 'mi';
  onNavigate: (screen: ScreenId) => void;
  onQuickSearchRoute: (route: SavedRoute) => void;
}

export const PassengerDashboardScreen: React.FC<PassengerDashboardProps> = ({
  profile,
  activeJourney,
  history,
  savedRoutes,
  latestSnapshot,
  distanceUnit,
  onNavigate,
  onQuickSearchRoute,
}) => {
  const fareSummary = activeJourney
    ? calculateJourneyFares(activeJourney.passengers, {
        baseFee: activeJourney.baseFee,
        ratePerKm: activeJourney.ratePerKm,
      })
    : null;

  const userFare =
    fareSummary?.passengers.find((p) => p.passengerId === 'pax-you') ??
    fareSummary?.passengers[0];

  const remainingEta = activeJourney
    ? Math.max(1, Math.round(activeJourney.etaMinutes * (1 - activeJourney.progressPct / 100)))
    : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting & Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527C68]"
          >
            <BBAvatar
              src={profile.avatarUrl}
              alt={profile.name}
              initials={profile.initials}
              size="lg"
            />
          </button>
          <div>
            <p className="text-xs text-[#7B827D]">Good morning</p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#263B32] tracking-[-0.02em]">
              {profile.name}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
          <BBButton
            variant="secondary"
            icon={<Search className="h-4 w-4" />}
            onClick={() => onNavigate('search-rides')}
          >
            Find a Ride
          </BBButton>
          <BBButton
            icon={<PlusCircle className="h-4 w-4" />}
            onClick={() => onNavigate('create-journey')}
          >
            Create Journey
          </BBButton>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Active Journey Card */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <BBCard padding="lg">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <BBStatusBadge tone="green">
                    {activeJourney?.status === 'rerouted' ? 'Backup Assigned' : 'Active Journey'}
                  </BBStatusBadge>
                  {activeJourney && (
                    <span className="text-xs text-[#7B827D] tabular-nums">
                      {activeJourney.confirmationCode}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-[#263B32]">
                  {activeJourney
                    ? `${activeJourney.origin} → ${activeJourney.destination}`
                    : 'No active journey'}
                </h3>
                {activeJourney && (
                  <BBMetaLine
                    className="mt-1"
                    items={[
                      activeJourney.departureTime,
                      formatDistance(activeJourney.totalDistanceKm, distanceUnit),
                      `${remainingEta} min away`,
                    ]}
                  />
                )}
              </div>

              {userFare && (
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-[#7B827D]">Your fare</div>
                  <div className="text-2xl font-semibold text-[#527C68] tabular-nums">
                    {formatCurrency(userFare.totalFare)}
                  </div>
                  <div className="text-[11px] text-[#527C68] tabular-nums">
                    Save {formatCurrency(userFare.savingsAmount)}
                  </div>
                </div>
              )}
            </div>

            {activeJourney ? (
              <>
                {/* Clean Progress Track */}
                <div className="mt-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#56635C] mb-1.5">
                    <span className="truncate max-w-[36%]">{activeJourney.origin}</span>
                    <span className="tabular-nums font-medium text-[#263B32] shrink-0">
                      {activeJourney.progressPct}%
                    </span>
                    <span className="truncate max-w-[36%] text-right">
                      {activeJourney.destination}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#DDEBE3] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#527C68] transition-all duration-300"
                      style={{ width: `${activeJourney.progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Driver & Sharing Passengers */}
                <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pt-4 border-t border-[#E5E9E5]">
                  <div className="flex items-center gap-3 min-w-0">
                    <BBAvatar
                      src={activeJourney.driver.avatarUrl}
                      alt={activeJourney.driver.name}
                      initials={activeJourney.driver.initials}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#263B32] truncate">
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
                  <div className="flex items-center gap-2">
                    <div className="flex items-center -space-x-2">
                      {activeJourney.passengers.map((pax) => (
                        <BBAvatar
                          key={pax.id}
                          src={pax.avatarUrl}
                          alt={pax.name}
                          initials={pax.initials}
                          size="sm"
                          className="ring-2 ring-white"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#56635C] tabular-nums">
                      {activeJourney.passengers.length} sharing
                    </span>
                  </div>
                </div>

                {/* Simple Action Row */}
                <div className="grid grid-cols-3 gap-2.5 mt-5">
                  <BBButton
                    size="sm"
                    icon={<MapPin className="h-3.5 w-3.5" />}
                    onClick={() => onNavigate('live-tracking')}
                  >
                    Track
                  </BBButton>
                  <BBButton
                    variant="secondary"
                    size="sm"
                    icon={<Users className="h-3.5 w-3.5" />}
                    onClick={() => onNavigate('group-management')}
                  >
                    Riders
                  </BBButton>
                  <BBButton
                    variant="secondary"
                    size="sm"
                    icon={<ShieldAlert className="h-3.5 w-3.5" />}
                    onClick={() => onNavigate('driver-cancellation')}
                  >
                    Backup
                  </BBButton>
                </div>
              </>
            ) : (
              <div className="mt-5 flex flex-wrap gap-3">
                <BBButton onClick={() => onNavigate('search-rides')}>
                  Find a Ride
                </BBButton>
                <BBButton variant="secondary" onClick={() => onNavigate('create-journey')}>
                  Create Journey
                </BBButton>
              </div>
            )}
          </BBCard>

          {/* Popular Hyderabad Routes */}
          <div>
            <BBSectionHeader
              title="Popular Commutes"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('search-rides')}
                  className="text-xs font-medium text-[#527C68] hover:text-[#263B32] cursor-pointer"
                >
                  View all
                </button>
              }
            />
            <div className="divide-y divide-[#E5E9E5] bg-white border border-[#E5E9E5] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(38,59,50,0.04)]">
              {savedRoutes.map((route) => (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => onQuickSearchRoute(route)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F7F8F5] transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#263B32]">
                      {route.label}
                    </div>
                    <div className="text-xs text-[#7B827D] mt-0.5 tabular-nums">
                      {formatDistance(route.distanceKm, distanceUnit)}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#7B827D] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Cloud Backup Status & Recent Journeys */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <BBCard padding="md" className="bg-[#FFFFFF]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-[#DDEBE3] text-[#527C68] flex items-center justify-center shrink-0">
                  <Cloud className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#263B32]">
                      Cloud Backup
                    </span>
                    <BBStatusBadge tone="green">Synced</BBStatusBadge>
                  </div>
                  <p className="text-xs text-[#7B827D] mt-1 tabular-nums">
                    {latestSnapshot
                      ? `${latestSnapshot.counts.journeys} journeys secured · ${latestSnapshot.createdAt}`
                      : 'No snapshot saved yet'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <BBButton
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('cloud-backup')}
              >
                Backup Now
              </BBButton>
              <BBButton
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('backup-history')}
              >
                Restore
              </BBButton>
            </div>
          </BBCard>

          <div>
            <BBSectionHeader
              title="Recent Journeys"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('journey-history')}
                  className="text-xs font-medium text-[#527C68] hover:text-[#263B32] cursor-pointer"
                >
                  See all
                </button>
              }
            />
            <div className="divide-y divide-[#E5E9E5] bg-white border border-[#E5E9E5] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(38,59,50,0.04)]">
              {history.slice(0, 3).map((trip) => (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => onNavigate('journey-history')}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F8F5] transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#263B32] truncate">
                      {trip.origin} → {trip.destination}
                    </div>
                    <BBMetaLine
                      className="mt-0.5"
                      items={[trip.dateLabel, `${trip.coPassengersCount} riders`]}
                    />
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold text-[#263B32] tabular-nums">
                      {formatCurrency(trip.paidFare)}
                    </div>
                    {trip.soloFare > trip.paidFare && (
                      <div className="text-[11px] text-[#527C68] tabular-nums">
                        −{formatCurrency(trip.soloFare - trip.paidFare)}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
