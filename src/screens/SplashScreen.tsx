import React from 'react';
import { ArrowRight, Cloud, ShieldCheck, Users } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { BBButton, BBStatusBadge } from '../components/ui/Primitives';
import { RouteVectorMap } from '../components/map/RouteVectorMap';
import { DEMO_ACTIVE_JOURNEY } from '../data/seedData';

interface SplashScreenProps {
  onGetStarted: () => void;
  onEnterDemo: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onGetStarted,
  onEnterDemo,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#F7F8F5] text-[#263B32] flex flex-col">
      {/* Simple Light Header */}
      <header className="w-full max-w-[1160px] mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
        <BrandLogo size="md" />
        <button
          type="button"
          onClick={onGetStarted}
          className="text-sm font-medium text-[#527C68] hover:text-[#263B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Sign in
        </button>
      </header>

      {/* Main Split Hero */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-6 sm:px-10 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-start">
          <BBStatusBadge tone="green">Hyderabad Shared Mobility Prototype</BBStatusBadge>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#263B32] mt-5 [text-wrap:balance]">
            Share daily rides fairly, with a backup always ready.
          </h1>
          <p className="text-base sm:text-lg text-[#56635C] mt-4 leading-relaxed max-w-lg">
            Backup Buddy connects commuters across Hyderabad, splits every kilometre fairly in ₹, and keeps a verified replacement driver on standby if plans change.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-8 w-full sm:w-auto">
            <BBButton
              size="lg"
              onClick={onGetStarted}
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Get Started
            </BBButton>
            <BBButton variant="secondary" size="lg" onClick={onEnterDemo}>
              Open Demo App
            </BBButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-10 pt-8 border-t border-[#E5E9E5] w-full">
            <div>
              <Users className="h-4 w-4 text-[#527C68] mb-2" />
              <div className="text-sm font-semibold text-[#263B32]">Distance splits</div>
              <p className="text-xs text-[#7B827D] mt-1 leading-relaxed">
                Pay only for the stops you ride in ₹.
              </p>
            </div>
            <div>
              <ShieldCheck className="h-4 w-4 text-[#527C68] mb-2" />
              <div className="text-sm font-semibold text-[#263B32]">Backup drivers</div>
              <p className="text-xs text-[#7B827D] mt-1 leading-relaxed">
                Fast rematch if a driver cancels.
              </p>
            </div>
            <div>
              <Cloud className="h-4 w-4 text-[#527C68] mb-2" />
              <div className="text-sm font-semibold text-[#263B32]">Cloud backup</div>
              <p className="text-xs text-[#7B827D] mt-1 leading-relaxed">
                Save and restore your trip records.
              </p>
            </div>
          </div>
        </div>

        {/* Right Clean Live Route Preview Card */}
        <div className="lg:col-span-6">
          <div className="bg-white border border-[#E5E9E5] rounded-3xl p-4 sm:p-5 shadow-[0_8px_30px_rgba(38,59,50,0.06)]">
            <RouteVectorMap
              stops={DEMO_ACTIVE_JOURNEY.stops}
              passengers={DEMO_ACTIVE_JOURNEY.passengers}
              progressPct={44}
              heightClass="h-[280px] sm:h-[340px]"
              vehicleLabel="Ananya · Nexon EV"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 px-1">
              <div>
                <div className="text-xs text-[#7B827D]">Sample morning corridor</div>
                <div className="text-base font-semibold text-[#263B32] mt-0.5">
                  Ghatkesar → Secunderabad
                </div>
                <div className="text-xs text-[#56635C] mt-0.5 tabular-nums">
                  3 riders sharing · 24.0 km · Backup ready
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-[#527C68] tabular-nums">
                  ₹165
                </div>
                <div className="text-xs text-[#7B827D] line-through tabular-nums">
                  ₹395 solo
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-[1160px] mx-auto px-6 sm:px-10 py-6 text-xs text-[#7B827D]">
        Backup Buddy · Interactive Hackathon Prototype (Simulated Data)
      </footer>
    </div>
  );
};
