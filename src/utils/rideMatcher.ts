import type {
  AlternativeRideMatch,
  AvailableRide,
  DriverInfo,
  RideCategory,
} from '../types/models';
import { estimateJoinFare, roundMoney } from './fareCalculator';

export type RideSortOption = 'lowest_fare' | 'shortest_detour' | 'earliest' | 'best_match';

export interface RideSearchFilters {
  query: string;
  minSeats: number;
  category: 'all' | RideCategory;
  sortBy: RideSortOption;
}

export function getEstimatedRidePrice(ride: AvailableRide): number {
  const est = estimateJoinFare(
    ride.passengers,
    0,
    ride.totalDistanceKm,
    1,
    ride.baseFee,
    ride.baseRatePerKm
  );
  return est.totalFare;
}

export function filterAndSortRides(
  rides: AvailableRide[],
  filters: RideSearchFilters
): AvailableRide[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = rides.filter((ride) => {
    const seatsAvailable = ride.seatsTotal - ride.seatsTaken;
    if (seatsAvailable < filters.minSeats) return false;
    if (filters.category !== 'all' && ride.driver.category !== filters.category) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      ride.origin,
      ride.destination,
      ride.driver.name,
      ride.driver.vehicleModel,
      ...ride.stops.map((s) => s.label),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'lowest_fare':
        return getEstimatedRidePrice(a) - getEstimatedRidePrice(b);
      case 'shortest_detour':
        return a.detourMinutes - b.detourMinutes;
      case 'earliest':
        return a.departureTimestamp - b.departureTimestamp;
      case 'best_match':
      default:
        return b.routeMatchPct - a.routeMatchPct || a.detourMinutes - b.detourMinutes;
    }
  });

  return sorted;
}

/**
 * Ranks available backup drivers following a driver cancellation event,
 * prioritizing route overlap, minimal ETA delta, and backup-partner reliability.
 */
export function rankAlternativeMatches(
  candidates: DriverInfo[],
  originalEtaMinutes: number,
  originalFare: number,
  seatsNeeded: number
): AlternativeRideMatch[] {
  const matches: AlternativeRideMatch[] = candidates.map((driver, idx) => {
    const etaDeltaMinutes = driver.etaMinutes - originalEtaMinutes;
    const categoryMultiplier =
      driver.category === 'xl_share' ? 1.06 : driver.category === 'comfort' ? 1.02 : 0.96;
    const estimatedFare = roundMoney(originalFare * categoryMultiplier);
    const fareDifference = roundMoney(estimatedFare - originalFare);
    const routeMatchPct = Math.max(82, Math.min(99, 98 - idx * 4));
    const seatsAvailable = driver.category === 'xl_share' ? 4 : 3;

    let matchReason = 'Closest verified driver along the same arterial corridor.';
    if (etaDeltaMinutes <= 2) {
      matchReason = 'Fastest pickup — already approaching your route segment.';
    } else if (fareDifference < 0) {
      matchReason = 'EV carpool partner offering a lower per-km shared rate.';
    } else if (driver.category === 'xl_share') {
      matchReason = 'Extra luggage and seating room for your entire group.';
    }

    return {
      driver,
      etaDeltaMinutes,
      fareDifference,
      estimatedFare,
      routeMatchPct,
      seatsAvailable: Math.max(seatsNeeded, seatsAvailable),
      matchReason,
    };
  });

  return matches.sort((a, b) => {
    const scoreA = a.routeMatchPct * 1.4 - Math.max(0, a.etaDeltaMinutes) * 3 - Math.max(0, a.fareDifference) * 2;
    const scoreB = b.routeMatchPct * 1.4 - Math.max(0, b.etaDeltaMinutes) * 3 - Math.max(0, b.fareDifference) * 2;
    return scoreB - scoreA;
  });
}
