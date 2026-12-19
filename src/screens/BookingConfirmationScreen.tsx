import React from 'react';
import { Calculator, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import type { ActiveJourney, ScreenId } from '../types/models';
import { calculateJourneyFares } from '../utils/fareCalculator';
import { formatCurrency, formatDistance } from '../utils/format';
import {
  BBAvatar,
  BBButton,
  BBCard,
  BBMetaLine,
} from '../components/ui/Primitives';

interface BookingConfirmationProps {
  journey: ActiveJourney | null;
  distanceUnit: 'km' | 'mi';
  onNavigate: (screen: ScreenId) => void;
}

export const BookingConfirmationScreen: React.FC<BookingConfirmationProps> = ({
  journey,
  distanceUnit,
  onNavigate,
}) => {
  if (!journey) {
    return (
      <BBCard padding="lg" className="max-w-lg mx-auto text-center">
        <p className="text-sm text-[#56635C]">No recent booking found.</p>
        <BBButton className="mt-4" onClick={() => onNavigate('passenger-dashboard')}>
          Back to Home
        </BBButton>
      </BBCard>
    );
  }

  const summary = calculateJourneyFares(journey.passengers, {
    baseFee: journey.baseFee,
    ratePerKm: journey.ratePerKm,
  });
  const you = summary.passengers.find((p) => p.passengerId === 'pax-you') ?? summary.passengers[0];

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5">
      <div className="text-center py-4">
        <div className="h-14 w-14 rounded-2xl bg-[#DDEBE3] text-[#527C68] flex items-center justify-center mx-auto mb-3.5">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-semibold text-[#263B32]">Booking Confirmed</h2>
        <p className="text-sm text-[#7B827D] mt-1">
          Your shared seat and backup driver are confirmed.
        </p>
        <div className="inline-block mt-3 px-3 py-1 rounded-full bg-[#DDEBE3] text-xs font-medium text-[#263B32]">
          Code · {journey.confirmationCode}
        </div>
      </div>

      <BBCard padding="lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E9E5]">
          <div>
            <div className="text-xs text-[#7B827D]">Route</div>
            <div className="text-lg font-semibold text-[#263B32] mt-0.5">
              {journey.origin} → {journey.destination}
            </div>
            <BBMetaLine
              className="mt-1"
              items={[
                journey.dateLabel,
                journey.departureTime,
                formatDistance(journey.totalDistanceKm, distanceUnit),
              ]}
            />
          </div>
          <div className="text-left sm:text-right shrink-0">
            <div className="text-xs text-[#7B827D]">Your Fare</div>
            <div className="text-2xl font-semibold text-[#527C68] tabular-nums">
              {you ? formatCurrency(you.totalFare) : '₹0'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-5 border-b border-[#E5E9E5]">
          <div className="flex items-center gap-3 min-w-0">
            <BBAvatar
              src={journey.driver.avatarUrl}
              alt={journey.driver.name}
              initials={journey.driver.initials}
              size="lg"
            />
            <div className="min-w-0">
              <div className="text-base font-semibold text-[#263B32]">
                {journey.driver.name}
              </div>
              <BBMetaLine
                items={[journey.driver.vehicleModel, journey.driver.plateNumber]}
              />
            </div>
          </div>
          <span className="text-xs font-medium text-[#527C68] shrink-0">
            ETA {journey.driver.etaMinutes} min
          </span>
        </div>

        <div className="flex items-start gap-2.5 pt-4 text-xs text-[#56635C]">
          <ShieldCheck className="h-4 w-4 text-[#527C68] shrink-0 mt-0.5" />
          <span>
            Backup driver protection is active with {journey.passengers.length} riders sharing this trip.
          </span>
        </div>
      </BBCard>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <BBButton
          icon={<MapPin className="h-4 w-4" />}
          onClick={() => onNavigate('live-tracking')}
        >
          Track Live
        </BBButton>
        <BBButton
          variant="secondary"
          icon={<Calculator className="h-4 w-4" />}
          onClick={() => onNavigate('fare-calculator')}
        >
          Fare Split
        </BBButton>
        <BBButton
          variant="ghost"
          onClick={() => onNavigate('passenger-dashboard')}
        >
          Back Home
        </BBButton>
      </div>
    </div>
  );
};
