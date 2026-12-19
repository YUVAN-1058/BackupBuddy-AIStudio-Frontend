import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, History, Receipt } from 'lucide-react';
import type { HistoricalJourney } from '../types/models';
import { formatCurrency, formatDistance } from '../utils/format';
import {
  BBCard,
  BBEmptyState,
  BBMetaLine,
  BBSegmentedTabs,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface JourneyHistoryProps {
  history: HistoricalJourney[];
  distanceUnit: 'km' | 'mi';
  onExportReceipt: (trip: HistoricalJourney) => void;
}

export const JourneyHistoryScreen: React.FC<JourneyHistoryProps> = ({
  history,
  distanceUnit,
  onExportReceipt,
}) => {
  const [filter, setFilter] = useState<'all' | 'completed' | 'rerouted' | 'cancelled'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(history[0]?.id ?? null);

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter((item) => item.status === filter);
  }, [history, filter]);

  const totalSaved = useMemo(
    () => history.reduce((sum, h) => sum + Math.max(0, h.soloFare - h.paidFare), 0),
    [history]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <BBSegmentedTabs
          ariaLabel="Filter journey history"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: history.length },
            {
              value: 'completed',
              label: 'Completed',
              count: history.filter((h) => h.status === 'completed').length,
            },
            {
              value: 'rerouted',
              label: 'Rerouted',
              count: history.filter((h) => h.status === 'rerouted').length,
            },
            {
              value: 'cancelled',
              label: 'Cancelled',
              count: history.filter((h) => h.status === 'cancelled').length,
            },
          ]}
        />
        <div className="text-xs text-[#56635C] tabular-nums">
          Total saved:{' '}
          <span className="font-semibold text-[#527C68]">
            {formatCurrency(totalSaved)}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <BBEmptyState
          icon={<History className="h-5 w-5" />}
          title="No journeys match this filter"
          description="Switch back to All to see your completed and rerouted rides."
          actionLabel="Show All"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((trip) => {
            const expanded = expandedId === trip.id;
            const saved = Math.max(0, trip.soloFare - trip.paidFare);
            return (
              <BBCard key={trip.id} padding="none" className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedId(expanded ? null : trip.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F7F8F5] transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-[#263B32] truncate">
                        {trip.origin} → {trip.destination}
                      </span>
                      <BBStatusBadge
                        tone={
                          trip.status === 'completed'
                            ? 'green'
                            : trip.status === 'rerouted'
                              ? 'beige'
                              : 'danger'
                        }
                      >
                        {trip.status}
                      </BBStatusBadge>
                    </div>
                    <BBMetaLine
                      items={[
                        trip.dateLabel,
                        trip.confirmationCode,
                        formatDistance(trip.distanceKm, distanceUnit),
                      ]}
                    />
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-[#263B32] tabular-nums">
                        {formatCurrency(trip.paidFare)}
                      </div>
                      {saved > 0 && (
                        <div className="text-[11px] text-[#527C68] tabular-nums">
                          Saved {formatCurrency(saved)}
                        </div>
                      )}
                    </div>
                    {expanded ? (
                      <ChevronUp className="h-4 w-4 text-[#7B827D]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#7B827D]" />
                    )}
                  </div>
                </button>

                {expanded && (
                  <div className="px-5 py-4 border-t border-[#E5E9E5] bg-[#F7F8F5] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center text-xs">
                    <div>
                      <div className="text-[#7B827D]">Driver & Vehicle</div>
                      <div className="text-[#263B32] font-medium mt-0.5">
                        {trip.driverName} · {trip.vehicleModel}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#7B827D]">Sharing</div>
                      <div className="text-[#263B32] font-medium mt-0.5 tabular-nums">
                        {trip.coPassengersCount} riders · Solo {formatCurrency(trip.soloFare)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#7B827D]">CO₂ Avoided</div>
                      <div className="text-[#527C68] font-medium mt-0.5 tabular-nums">
                        {trip.co2SavedKg.toFixed(2)} kg CO₂
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <button
                        type="button"
                        onClick={() => onExportReceipt(trip)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-white hover:bg-[#DDEBE3] border border-[#E5E9E5] text-[#263B32] font-medium cursor-pointer transition-colors"
                      >
                        <Receipt className="h-3.5 w-3.5 text-[#527C68]" />
                        <span>Receipt (Demo)</span>
                      </button>
                    </div>
                  </div>
                )}
              </BBCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
