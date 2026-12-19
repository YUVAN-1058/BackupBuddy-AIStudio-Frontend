import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortRides, rankAlternativeMatches } from './rideMatcher';
import { DEMO_AVAILABLE_RIDES, DEMO_DRIVERS } from '../data/seedData';

test('filterAndSortRides filters by category and seat availability', () => {
  const evOnly = filterAndSortRides(DEMO_AVAILABLE_RIDES, {
    query: '',
    minSeats: 1,
    category: 'eco_ev',
    sortBy: 'best_match',
  });

  assert.ok(evOnly.length > 0);
  assert.ok(evOnly.every((r) => r.driver.category === 'eco_ev'));

  const threeSeats = filterAndSortRides(DEMO_AVAILABLE_RIDES, {
    query: '',
    minSeats: 3,
    category: 'all',
    sortBy: 'shortest_detour',
  });
  assert.ok(threeSeats.every((r) => r.seatsTotal - r.seatsTaken >= 3));
});

test('rankAlternativeMatches sorts backup drivers and calculates deltas', () => {
  const matches = rankAlternativeMatches(DEMO_DRIVERS.slice(1), 4, 180, 2);
  assert.equal(matches.length, 3);
  assert.ok(matches.every((m) => m.seatsAvailable >= 2));
  assert.ok(matches.every((m) => m.routeMatchPct >= 82 && m.routeMatchPct <= 99));
  assert.equal(typeof matches[0].etaDeltaMinutes, 'number');
});
