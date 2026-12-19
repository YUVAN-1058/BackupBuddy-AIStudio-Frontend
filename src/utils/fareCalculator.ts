import type {
  FareSegmentSlice,
  JourneyFareSummary,
  PassengerFareBreakdown,
  PassengerSegment,
} from '../types/models';

const CO2_KG_PER_KM_SAVED_PER_SHARED_KM = 0.145;
const DEFAULT_PLATFORM_FEE_RATE = 0.08;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Splits a shared route into non-overlapping elementary distance intervals
 * and divides each slice's distance cost proportionally by occupied seats.
 */
export function calculateJourneyFares(
  passengers: PassengerSegment[],
  options: {
    baseFee?: number;
    ratePerKm?: number;
    platformFeeRate?: number;
  } = {}
): JourneyFareSummary {
  const baseFee = options.baseFee ?? 30;
  const ratePerKm = options.ratePerKm ?? 14;
  const platformFeeRate = options.platformFeeRate ?? DEFAULT_PLATFORM_FEE_RATE;

  const activePassengers = passengers.filter(
    (p) => p.endKm > p.startKm && p.seats > 0
  );

  if (activePassengers.length === 0) {
    return {
      totalRouteKm: 0,
      totalDriverPayout: 0,
      platformFeeRate,
      averageSavingsPct: 0,
      totalCo2SavedKg: 0,
      slices: [],
      passengers: [],
    };
  }

  // Build unique sorted breakpoints across all passenger segments
  const pointSet = new Set<number>();
  for (const p of activePassengers) {
    pointSet.add(Number(p.startKm.toFixed(2)));
    pointSet.add(Number(p.endKm.toFixed(2)));
  }
  const breakpoints = Array.from(pointSet).sort((a, b) => a - b);

  const slices: FareSegmentSlice[] = [];
  const distanceCostByPassenger = new Map<string, number>();
  const sharedKmByPassenger = new Map<string, number>();
  const soloKmByPassenger = new Map<string, number>();

  for (const p of activePassengers) {
    distanceCostByPassenger.set(p.id, 0);
    sharedKmByPassenger.set(p.id, 0);
    soloKmByPassenger.set(p.id, 0);
  }

  for (let i = 0; i < breakpoints.length - 1; i += 1) {
    const fromKm = breakpoints[i];
    const toKm = breakpoints[i + 1];
    const distanceKm = Number((toKm - fromKm).toFixed(2));
    if (distanceKm <= 0) continue;

    const overlapping = activePassengers.filter(
      (p) => p.startKm <= fromKm + 1e-6 && p.endKm >= toKm - 1e-6
    );
    if (overlapping.length === 0) continue;

    const totalSeatsOnSlice = overlapping.reduce((sum, p) => sum + p.seats, 0);
    const sliceTotalCost = roundMoney(distanceKm * ratePerKm);
    const costPerSeat = sliceTotalCost / totalSeatsOnSlice;

    slices.push({
      fromKm,
      toKm,
      distanceKm,
      riderCount: totalSeatsOnSlice,
      riderIds: overlapping.map((p) => p.id),
      sliceTotalCost,
      costPerRider: roundMoney(costPerSeat),
    });

    for (const p of overlapping) {
      const share = costPerSeat * p.seats;
      distanceCostByPassenger.set(
        p.id,
        (distanceCostByPassenger.get(p.id) ?? 0) + share
      );
      if (overlapping.length > 1 || totalSeatsOnSlice > p.seats) {
        sharedKmByPassenger.set(
          p.id,
          (sharedKmByPassenger.get(p.id) ?? 0) + distanceKm
        );
      } else {
        soloKmByPassenger.set(
          p.id,
          (soloKmByPassenger.get(p.id) ?? 0) + distanceKm
        );
      }
    }
  }

  const totalSeatsAcrossBooking = activePassengers.reduce(
    (sum, p) => sum + p.seats,
    0
  );
  const totalRouteKm = Number(
    (breakpoints[breakpoints.length - 1] - breakpoints[0]).toFixed(2)
  );

  const passengerBreakdowns: PassengerFareBreakdown[] = activePassengers.map(
    (p) => {
      const travelledKm = Number((p.endKm - p.startKm).toFixed(2));
      const sharedKm = Number((sharedKmByPassenger.get(p.id) ?? 0).toFixed(2));
      const soloKm = Number((soloKmByPassenger.get(p.id) ?? 0).toFixed(2));

      // Split the base pickup fee fairly weighted by seats
      const baseShare = roundMoney(
        baseFee * (p.seats / Math.max(1, totalSeatsAcrossBooking))
      );
      const distanceCharge = roundMoney(distanceCostByPassenger.get(p.id) ?? 0);
      const subtotal = baseShare + distanceCharge;
      const platformFee = roundMoney(subtotal * platformFeeRate);
      const totalFare = roundMoney(subtotal + platformFee);

      const soloEstimate = roundMoney(
        (baseFee + travelledKm * ratePerKm) * (1 + platformFeeRate)
      );
      const savingsAmount = Math.max(0, roundMoney(soloEstimate - totalFare));
      const savingsPct =
        soloEstimate > 0
          ? Math.round((savingsAmount / soloEstimate) * 100)
          : 0;

      const co2SavedKg = Number(
        (sharedKm * CO2_KG_PER_KM_SAVED_PER_SHARED_KM).toFixed(2)
      );

      return {
        passengerId: p.id,
        passengerName: p.name,
        seats: p.seats,
        travelledKm,
        sharedKm,
        soloKm,
        baseShare,
        distanceCharge,
        platformFee,
        soloEstimate,
        totalFare,
        savingsAmount,
        savingsPct,
        co2SavedKg,
      };
    }
  );

  const totalDriverPayout = roundMoney(
    passengerBreakdowns.reduce(
      (sum, b) => sum + b.baseShare + b.distanceCharge,
      0
    )
  );
  const averageSavingsPct = Math.round(
    passengerBreakdowns.reduce((sum, b) => sum + b.savingsPct, 0) /
      passengerBreakdowns.length
  );
  const totalCo2SavedKg = Number(
    passengerBreakdowns.reduce((sum, b) => sum + b.co2SavedKg, 0).toFixed(2)
  );

  return {
    totalRouteKm,
    totalDriverPayout,
    platformFeeRate,
    averageSavingsPct,
    totalCo2SavedKg,
    slices,
    passengers: passengerBreakdowns,
  };
}

/**
 * Estimates individual fare for a single rider considering joining an existing journey.
 */
export function estimateJoinFare(
  existingPassengers: PassengerSegment[],
  newRiderStartKm: number,
  newRiderEndKm: number,
  seats: number,
  baseFee = 30,
  ratePerKm = 14
): PassengerFareBreakdown {
  const candidate: PassengerSegment = {
    id: '__candidate__',
    name: 'You',
    initials: 'YO',
    pickupLabel: 'Pickup',
    dropoffLabel: 'Dropoff',
    startKm: newRiderStartKm,
    endKm: newRiderEndKm,
    seats,
    isCurrentUser: true,
    joinedAt: 'Now',
    status: 'pending',
    pickupCoord: { x: 20, y: 70 },
    dropoffCoord: { x: 80, y: 25 },
  };

  const summary = calculateJourneyFares([...existingPassengers, candidate], {
    baseFee,
    ratePerKm,
  });
  const found = summary.passengers.find((p) => p.passengerId === '__candidate__');
  if (found) return found;

  return {
    passengerId: '__candidate__',
    passengerName: 'You',
    seats,
    travelledKm: Math.max(0, newRiderEndKm - newRiderStartKm),
    sharedKm: 0,
    soloKm: Math.max(0, newRiderEndKm - newRiderStartKm),
    baseShare: baseFee,
    distanceCharge: roundMoney(Math.max(0, newRiderEndKm - newRiderStartKm) * ratePerKm),
    platformFee: 0,
    soloEstimate: 0,
    totalFare: roundMoney(baseFee + Math.max(0, newRiderEndKm - newRiderStartKm) * ratePerKm),
    savingsAmount: 0,
    savingsPct: 0,
    co2SavedKg: 0,
  };
}
