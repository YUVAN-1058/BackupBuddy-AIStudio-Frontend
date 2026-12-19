import React, { useState } from 'react';
import { Users } from 'lucide-react';
import type { ActiveJourney, ScreenId } from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCurrency, formatDistance } from '../utils/format';
import {
  BBButton,
  BBCard,
  BBEmptyState,
  BBSectionHeader,
} from '../components/ui/Primitives';

interface FareCalculatorProps {
  journey: ActiveJourney | null;
  distanceUnit: 'km' | 'mi';
  onNavigate: (screen: ScreenId) => void;
}

export const FareCalculatorScreen: React.FC<FareCalculatorProps> = ({
  journey,
  distanceUnit,
  onNavigate,
}) => {
  const [ratePerKm, setRatePerKm] = useState(journey?.ratePerKm ?? 14);
  const [baseFee, setBaseFee] = useState(journey?.baseFee ?? 30);

  if (!journey) {
    return (
      <BBEmptyState
        icon={<Users className="h-5 w-5" />}
        title="No active journey"
        description="Start or join a shared trip to view transparent INR fare splitting."
        actionLabel="Create Journey"
        onAction={() => onNavigate('create-journey')}
      />
    );
  }

  const summary = calculateJourneyFares(journey.passengers, {
    baseFee,
    ratePerKm,
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Simple Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BBCard padding="md">
          <div className="text-xs text-[#7B827D]">Total route fare (driver)</div>
          <div className="text-2xl font-semibold text-[#263B32] tabular-nums mt-1">
            {formatCurrency(summary.totalDriverPayout)}
          </div>
          <div className="text-xs text-[#7B827D] mt-0.5 tabular-nums">
            {formatDistance(summary.totalRouteKm, distanceUnit)} · {summary.slices.length} segments
          </div>
        </BBCard>
        <BBCard padding="md">
          <div className="text-xs text-[#7B827D]">Average savings</div>
          <div className="text-2xl font-semibold text-[#527C68] tabular-nums mt-1">
            {summary.averageSavingsPct}%
          </div>
          <div className="text-xs text-[#7B827D] mt-0.5">Compared to solo travel</div>
        </BBCard>
        <BBCard padding="md">
          <div className="text-xs text-[#7B827D]">CO₂ saved together</div>
          <div className="text-2xl font-semibold text-[#263B32] tabular-nums mt-1">
            {summary.totalCo2SavedKg.toFixed(1)} kg
          </div>
          <div className="text-xs text-[#7B827D] mt-0.5">Shared EV ride</div>
        </BBCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Rate Controls */}
        <BBCard padding="lg" className="lg:col-span-4">
          <BBSectionHeader
            title="Adjust Rate (Demo)"
            subtitle="Test how INR fare splits change."
          />
          <div className="flex flex-col gap-5">
            <div>
              <label
                htmlFor="rate-slider"
                className="flex justify-between text-xs font-medium text-[#56635C] mb-2"
              >
                <span>Rate per km</span>
                <span className="font-semibold text-[#527C68] tabular-nums">
                  {formatCurrency(ratePerKm)}
                </span>
              </label>
              <input
                id="rate-slider"
                type="range"
                min={8}
                max={24}
                step={1}
                value={ratePerKm}
                onChange={(e) => setRatePerKm(Number(e.target.value))}
                className="w-full accent-[#527C68] cursor-pointer"
              />
            </div>

            <div>
              <label
                htmlFor="base-slider"
                className="flex justify-between text-xs font-medium text-[#56635C] mb-2"
              >
                <span>Base pickup fee</span>
                <span className="font-semibold text-[#527C68] tabular-nums">
                  {formatCurrency(baseFee)}
                </span>
              </label>
              <input
                id="base-slider"
                type="range"
                min={15}
                max={60}
                step={5}
                value={baseFee}
                onChange={(e) => setBaseFee(Number(e.target.value))}
                className="w-full accent-[#527C68] cursor-pointer"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <BBButton
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => {
                  setRatePerKm(journey.ratePerKm);
                  setBaseFee(journey.baseFee);
                }}
              >
                Reset
              </BBButton>
              <BBButton
                size="sm"
                fullWidth
                onClick={() => onNavigate('group-management')}
              >
                Edit Riders
              </BBButton>
            </div>
          </div>
        </BBCard>

        {/* Individual Passenger Breakdown */}
        <BBCard padding="lg" className="lg:col-span-8">
          <BBSectionHeader
            title="Individual Fare Contributions"
            subtitle="Each rider pays strictly for the distance segments they share."
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E5] text-xs text-[#7B827D]">
                  <th className="py-2.5 pr-4 font-medium">Passenger</th>
                  <th className="py-2.5 px-3 font-medium">Distance</th>
                  <th className="py-2.5 px-3 font-medium">Solo Est.</th>
                  <th className="py-2.5 px-3 font-medium">Saved</th>
                  <th className="py-2.5 pl-3 font-medium text-right">To Pay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E5]">
                {summary.passengers.map((row) => (
                  <tr key={row.passengerId}>
                    <td className="py-3 pr-4 font-medium text-[#263B32] whitespace-nowrap">
                      {row.passengerName}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#56635C] tabular-nums whitespace-nowrap">
                      {formatDistance(row.travelledKm, distanceUnit)}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#7B827D] line-through tabular-nums whitespace-nowrap">
                      {formatCurrency(row.soloEstimate)}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#527C68] font-medium tabular-nums whitespace-nowrap">
                      {formatCurrency(row.savingsAmount)} ({row.savingsPct}%)
                    </td>
                    <td className="py-3 pl-3 font-semibold text-[#263B32] text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(row.totalFare)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BBCard>
      </div>
    </div>
  );
};
