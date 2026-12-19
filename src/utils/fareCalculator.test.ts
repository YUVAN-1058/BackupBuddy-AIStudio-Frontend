import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateJourneyFares, estimateJoinFare } from './fareCalculator';
import type { PassengerSegment } from '../types/models';

const samplePassengers: PassengerSegment[] = [
  {
    id: 'p1',
    name: 'Rider One',
    initials: 'R1',
    pickupLabel: 'Start',
    dropoffLabel: 'End',
    startKm: 0,
    endKm: 20,
    seats: 1,
    joinedAt: '08:00',
    status: 'confirmed',
    pickupCoord: { x: 10, y: 80 },
    dropoffCoord: { x: 90, y: 20 },
  },
  {
    id: 'p2',
    name: 'Rider Two',
    initials: 'R2',
    pickupLabel: 'Mid',
    dropoffLabel: 'End',
    startKm: 10,
    endKm: 20,
    seats: 1,
    joinedAt: '08:05',
    status: 'confirmed',
    pickupCoord: { x: 50, y: 50 },
    dropoffCoord: { x: 90, y: 20 },
  },
];

test('splits overlapping distance slices fairly by occupied seats', () => {
  const result = calculateJourneyFares(samplePassengers, {
    baseFee: 4,
    ratePerKm: 2,
    platformFeeRate: 0.1,
  });

  assert.equal(result.totalRouteKm, 20);
  assert.equal(result.slices.length, 2);
  assert.equal(result.slices[0].distanceKm, 10);
  assert.equal(result.slices[0].riderCount, 1);
  assert.equal(result.slices[1].distanceKm, 10);
  assert.equal(result.slices[1].riderCount, 2);

  const p1 = result.passengers.find((p) => p.passengerId === 'p1')!;
  const p2 = result.passengers.find((p) => p.passengerId === 'p2')!;

  // p1: 10km solo ($20) + 10km shared ($10) + $2 base = $32 + 10% ($3.20) = $35.20
  assert.equal(p1.distanceCharge, 30);
  assert.equal(p1.baseShare, 2);
  assert.equal(p1.totalFare, 35.2);
  assert.equal(p1.soloKm, 10);
  assert.equal(p1.sharedKm, 10);
  assert.ok(p1.savingsAmount > 0);

  // p2: 10km shared ($10) + $2 base = $12 + 10% ($1.20) = $13.20
  assert.equal(p2.distanceCharge, 10);
  assert.equal(p2.baseShare, 2);
  assert.equal(p2.totalFare, 13.2);
  assert.equal(p2.soloKm, 0);
  assert.equal(p2.sharedKm, 10);
});

test('estimateJoinFare returns lower price than solo travel when sharing route', () => {
  const est = estimateJoinFare(samplePassengers, 0, 20, 1, 4, 2);
  assert.ok(est.totalFare < est.soloEstimate);
  assert.ok(est.savingsPct > 30);
});

test('handles empty passenger list cleanly', () => {
  const empty = calculateJourneyFares([]);
  assert.equal(empty.totalDriverPayout, 0);
  assert.equal(empty.slices.length, 0);
  assert.equal(empty.passengers.length, 0);
});
