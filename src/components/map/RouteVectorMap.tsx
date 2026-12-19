import React, { useMemo } from 'react';
import type { Coordinates, PassengerSegment } from '../../types/models';

interface RouteStop {
  label: string;
  km: number;
  coord: Coordinates;
}

interface RouteVectorMapProps {
  stops: RouteStop[];
  passengers?: PassengerSegment[];
  progressPct?: number; // 0..100
  mapStyle?: 'midnight' | 'contrast' | 'minimal';
  showBackupRoute?: boolean;
  heightClass?: string;
  selectedStopIndex?: number | null;
  onSelectStop?: (index: number) => void;
  vehicleLabel?: string;
}

function interpolateAlongPolyline(points: Coordinates[], pct: number): Coordinates {
  if (points.length === 0) return { x: 50, y: 50 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(100, pct)) / 100;
  const segments: number[] = [];
  let total = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    segments.push(len);
    total += len;
  }

  let target = clamped * total;
  for (let i = 0; i < segments.length; i += 1) {
    if (target <= segments[i] || i === segments.length - 1) {
      const localT = segments[i] === 0 ? 0 : target / segments[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    target -= segments[i];
  }
  return points[points.length - 1];
}

export const RouteVectorMap: React.FC<RouteVectorMapProps> = ({
  stops,
  passengers = [],
  progressPct = 35,
  mapStyle = 'minimal',
  showBackupRoute = true,
  heightClass = 'h-[320px] sm:h-[380px]',
  selectedStopIndex = null,
  onSelectStop,
  vehicleLabel = 'On the way',
}) => {
  const palette = useMemo(() => {
    if (mapStyle === 'contrast') {
      return {
        bg: '#EEF2EC',
        park: '#DDEBE3',
        roadMinor: '#DCE2DC',
        roadMajor: '#CBD4CC',
      };
    }
    if (mapStyle === 'midnight') {
      return {
        bg: '#E8ECE6',
        park: '#D5E3DA',
        roadMinor: '#D3DAD4',
        roadMajor: '#BFCAC2',
      };
    }
    return {
      bg: '#F1F4EE',
      park: '#E1EDE6',
      roadMinor: '#E2E7E1',
      roadMajor: '#D3DCD4',
    };
  }, [mapStyle]);

  const coords = useMemo(() => stops.map((s) => s.coord), [stops]);
  const fullPolyline = useMemo(
    () => coords.map((c) => `${c.x},${c.y}`).join(' '),
    [coords]
  );

  const vehiclePos = useMemo(
    () => interpolateAlongPolyline(coords, progressPct),
    [coords, progressPct]
  );

  const backupPath = useMemo(() => {
    if (coords.length < 2) return '';
    const start = coords[0];
    const end = coords[coords.length - 1];
    const midX = (start.x + end.x) / 2 - 11;
    const midY = (start.y + end.y) / 2 - 14;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  }, [coords]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#E5E9E5] shadow-[0_1px_3px_rgba(38,59,50,0.04)]`}
      style={{ backgroundColor: palette.bg }}
      role="img"
      aria-label={`Interactive route map from ${stops[0]?.label ?? 'Origin'} to ${stops[stops.length - 1]?.label ?? 'Destination'}, ${progressPct}% complete`}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        {/* Subtle park & lake soft shapes (Hyderabad greenbelts & water) */}
        <path
          d="M 58 100 Q 64 72 78 58 Q 90 46 100 38 L 100 100 Z"
          fill={palette.park}
        />
        <ellipse cx="22" cy="28" rx="12" ry="8" fill={palette.park} opacity="0.8" />

        {/* Clean urban street grid */}
        {Array.from({ length: 9 }).map((_, idx) => {
          const pos = (idx + 1) * 10;
          return (
            <React.Fragment key={idx}>
              <line
                x1={pos}
                y1={0}
                x2={pos}
                y2={100}
                stroke={palette.roadMinor}
                strokeWidth="0.35"
              />
              <line
                x1={0}
                y1={pos}
                x2={100}
                y2={pos}
                stroke={palette.roadMinor}
                strokeWidth="0.35"
              />
            </React.Fragment>
          );
        })}

        {/* Main arterial roads */}
        <path
          d="M 0 88 L 35 60 L 65 40 L 100 12"
          fill="none"
          stroke={palette.roadMajor}
          strokeWidth="0.9"
        />
        <path
          d="M 10 20 L 46 54 L 88 86"
          fill="none"
          stroke={palette.roadMajor}
          strokeWidth="0.6"
        />

        {/* Backup alternate corridor */}
        {showBackupRoute && backupPath && (
          <path
            d={backupPath}
            fill="none"
            stroke="#527C68"
            strokeOpacity="0.4"
            strokeWidth="0.65"
            strokeDasharray="1.8 1.8"
          />
        )}

        {/* Primary shared corridor */}
        {fullPolyline && (
          <>
            <polyline
              points={fullPolyline}
              fill="none"
              stroke="#B8D8CB"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={fullPolyline}
              fill="none"
              stroke="#527C68"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>

      {/* Stop pins */}
      {stops.map((stop, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === stops.length - 1;
        const isSelected = selectedStopIndex === idx;
        return (
          <button
            key={`${stop.label}-${idx}`}
            type="button"
            onClick={() => onSelectStop?.(idx)}
            style={{
              left: `${stop.coord.x}%`,
              top: `${stop.coord.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-none"
            aria-label={`Stop ${idx + 1}: ${stop.label} at ${stop.km} km`}
          >
            <span
              className={`block rounded-full border-2 shadow-sm transition-transform duration-150 group-hover:scale-125 ${
                isLast
                  ? 'h-4 w-4 bg-[#263B32] border-white'
                  : isFirst
                    ? 'h-4 w-4 bg-[#527C68] border-white'
                    : isSelected
                      ? 'h-3.5 w-3.5 bg-[#527C68] border-[#DDEBE3]'
                      : 'h-3 w-3 bg-white border-[#527C68]'
              }`}
            />
            <span
              className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-white/95 border text-[#263B32] shadow-sm pointer-events-none ${
                isLast ? 'bottom-4' : 'top-4'
              } ${isSelected ? 'border-[#527C68]' : 'border-[#E5E9E5]'}`}
            >
              {stop.label}
            </span>
          </button>
        );
      })}

      {/* Live vehicle marker */}
      <div
        style={{
          left: `${vehiclePos.x}%`,
          top: `${vehiclePos.y}%`,
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out pointer-events-none z-10"
      >
        <div className="relative flex items-center justify-center">
          <div className="h-9 w-9 rounded-full bg-[#B8D8CB]/60 border border-[#527C68]/40 flex items-center justify-center">
            <div className="h-4 w-4 rounded-full bg-[#527C68] border-2 border-white shadow-md" />
          </div>
          <div className="hidden sm:block absolute bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#263B32] text-white text-[10px] font-medium shadow-md">
            {vehicleLabel}
          </div>
        </div>
      </div>

      {/* Minimal map legend */}
      <div className="absolute bottom-3 left-3 flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/92 border border-[#E5E9E5] text-[11px] text-[#56635C] shadow-sm backdrop-blur-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 bg-[#527C68] rounded-full" />
          Route
        </span>
        {showBackupRoute && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0 w-3.5 border-t border-dashed border-[#527C68]" />
            Backup
          </span>
        )}
        {passengers.length > 0 && (
          <span className="hidden sm:inline text-[#7B827D] tabular-nums">
            {passengers.length} riders
          </span>
        )}
      </div>
    </div>
  );
};
