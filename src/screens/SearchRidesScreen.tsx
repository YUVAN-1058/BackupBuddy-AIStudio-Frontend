import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { AvailableRide, RideCategory } from '../types/models';
import {
  filterAndSortRides,
  getEstimatedRidePrice,
  type RideSortOption,
} from '../utils/rideMatcher';
import { formatCategoryLabel, formatCurrency, formatDistance } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBEmptyState,
  BBMetaLine,
  BBSegmentedTabs,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface SearchRidesProps {
  rides: AvailableRide[];
  initialQuery?: string;
  distanceUnit: 'km' | 'mi';
  onSelectRide: (ride: AvailableRide) => void;
  onCreateNew: () => void;
}

export const SearchRidesScreen: React.FC<SearchRidesProps> = ({
  rides,
  initialQuery = '',
  distanceUnit,
  onSelectRide,
  onCreateNew,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'all' | RideCategory>('all');
  const [minSeats, setMinSeats] = useState(1);
  const [sortBy, setSortBy] = useState<RideSortOption>('best_match');

  const results = useMemo(
    () => filterAndSortRides(rides, { query, minSeats, category, sortBy }),
    [rides, query, minSeats, category, sortBy]
  );

  return (
    <div className="flex flex-col gap-5">
      <BBCard padding="md">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#7B827D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search rides by location, stop, or driver"
              placeholder="Search Ghatkesar, Uppal, Secunderabad, Hitec City..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5] text-sm text-[#263B32] placeholder:text-[#969E98] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#527C68]/25"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Minimum seats needed"
              value={minSeats}
              onChange={(e) => setMinSeats(Number(e.target.value))}
              className="min-h-[44px] px-3 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5] text-xs font-medium text-[#263B32] cursor-pointer"
            >
              <option value={1}>1+ seat</option>
              <option value={2}>2+ seats</option>
              <option value={3}>3+ seats</option>
            </select>

            <select
              aria-label="Sort available rides"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as RideSortOption)}
              className="min-h-[44px] px-3 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5] text-xs font-medium text-[#263B32] cursor-pointer"
            >
              <option value="best_match">Best match</option>
              <option value="lowest_fare">Lowest fare</option>
              <option value="shortest_detour">Shortest detour</option>
              <option value="earliest">Earliest</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-[#E5E9E5]">
          <BBSegmentedTabs
            ariaLabel="Vehicle category filter"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: 'All' },
              { value: 'eco_ev', label: 'Eco EV' },
              { value: 'comfort', label: 'Comfort' },
              { value: 'xl_share', label: 'XL Share' },
            ]}
          />
          <span className="text-xs text-[#7B827D] tabular-nums">
            {results.length} {results.length === 1 ? 'ride' : 'rides'} available
          </span>
        </div>
      </BBCard>

      {results.length === 0 ? (
        <BBEmptyState
          icon={<Search className="h-5 w-5" />}
          title="No available rides found"
          description="Try clearing your search filter or create a new shared journey on this route."
          actionLabel="Create Journey"
          onAction={onCreateNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((ride) => {
            const seatsOpen = ride.seatsTotal - ride.seatsTaken;
            const estPrice = getEstimatedRidePrice(ride);
            return (
              <BBCard
                key={ride.id}
                padding="md"
                className="flex flex-col justify-between gap-4 hover:border-[#B8D8CB] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <BBStatusBadge tone="green">{ride.routeMatchPct}% match</BBStatusBadge>
                        <span className="text-xs text-[#7B827D]">
                          {ride.departureTime} · {formatCategoryLabel(ride.driver.category)}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#263B32]">
                        {ride.origin} → {ride.destination}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl font-semibold text-[#527C68] tabular-nums">
                        {formatCurrency(estPrice)}
                      </div>
                      <div className="text-[11px] text-[#7B827D]">est. fare</div>
                    </div>
                  </div>

                  <p className="text-xs text-[#56635C] mt-2 leading-relaxed line-clamp-2">
                    {ride.notes}
                  </p>

                  <div className="flex items-center gap-3 mt-4 pt-3 border-t border-[#E5E9E5]">
                    <BBAvatar
                      src={ride.driver.avatarUrl}
                      alt={ride.driver.name}
                      initials={ride.driver.initials}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-[#263B32] truncate">
                        {ride.driver.name}
                      </div>
                      <BBMetaLine
                        items={[
                          ride.driver.vehicleModel,
                          `${ride.driver.rating.toFixed(2)} rating`,
                          `${seatsOpen} seats left`,
                        ]}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <BBMetaLine
                    items={[
                      formatDistance(ride.totalDistanceKm, distanceUnit),
                      `+${ride.detourMinutes}m detour`,
                    ]}
                  />
                  <BBButton
                    size="sm"
                    icon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() => onSelectRide(ride)}
                  >
                    Join Ride
                  </BBButton>
                </div>
              </BBCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
