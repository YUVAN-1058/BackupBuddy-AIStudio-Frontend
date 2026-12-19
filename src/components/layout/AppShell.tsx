import React from 'react';
import {
  ArrowLeft,
  Bell,
  Calculator,
  CarFront,
  Cloud,
  History,
  Home,
  MapPin,
  PlusCircle,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import type { ScreenId, UserProfile, UserRole } from '../../types/models';
import { BrandLogo } from '../ui/BrandLogo';
import { BBAvatar } from '../ui/Primitives';

interface AppShellProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  role: UserRole;
  onSwitchRole: (role: UserRole) => void;
  profile: UserProfile;
  unreadCount: number;
  children: React.ReactNode;
}

const SCREEN_META: Record<ScreenId, { title: string; parent?: ScreenId }> = {
  splash: { title: 'Backup Buddy' },
  auth: { title: 'Sign In' },
  'passenger-dashboard': { title: 'Home' },
  'driver-dashboard': { title: 'Driver Mode' },
  'create-journey': { title: 'Create Journey', parent: 'passenger-dashboard' },
  'search-rides': { title: 'Find a Ride', parent: 'passenger-dashboard' },
  'join-journey': { title: 'Join Ride', parent: 'search-rides' },
  'group-management': { title: 'Shared Riders', parent: 'passenger-dashboard' },
  'fare-calculator': { title: 'Fare Split', parent: 'group-management' },
  'live-tracking': { title: 'Live Tracking', parent: 'passenger-dashboard' },
  'driver-cancellation': { title: 'Backup Match', parent: 'live-tracking' },
  'booking-confirmation': { title: 'Booking Confirmed', parent: 'passenger-dashboard' },
  'journey-history': { title: 'Journey History', parent: 'passenger-dashboard' },
  profile: { title: 'Profile', parent: 'passenger-dashboard' },
  notifications: { title: 'Notifications', parent: 'passenger-dashboard' },
  'cloud-backup': { title: 'Cloud Backup', parent: 'passenger-dashboard' },
  'backup-history': { title: 'Backup History', parent: 'cloud-backup' },
  'safety-center': { title: 'Safety Center', parent: 'passenger-dashboard' },
  settings: { title: 'Settings', parent: 'profile' },
};

interface NavItem {
  id: ScreenId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const CORE_NAV: NavItem[] = [
  { id: 'passenger-dashboard', label: 'Home', icon: Home },
  { id: 'driver-dashboard', label: 'Driver Mode', icon: CarFront },
  { id: 'create-journey', label: 'Create Journey', icon: PlusCircle },
  { id: 'search-rides', label: 'Find a Ride', icon: Search },
];

const RIDE_NAV: NavItem[] = [
  { id: 'live-tracking', label: 'Live Track', icon: MapPin },
  { id: 'group-management', label: 'Shared Riders', icon: Users },
  { id: 'fare-calculator', label: 'Fare Split', icon: Calculator },
  { id: 'driver-cancellation', label: 'Backup Match', icon: ShieldAlert },
  { id: 'journey-history', label: 'History', icon: History },
];

const ACCOUNT_NAV: NavItem[] = [
  { id: 'cloud-backup', label: 'Cloud Backup', icon: Cloud },
  { id: 'safety-center', label: 'Safety', icon: ShieldCheck },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentScreen,
  onNavigate,
  role,
  onSwitchRole,
  profile,
  unreadCount,
  children,
}) => {
  const meta = SCREEN_META[currentScreen];
  const isHomeTab =
    currentScreen === 'passenger-dashboard' || currentScreen === 'driver-dashboard';

  const mobileTabs: { id: ScreenId; label: string; icon: React.FC<{ className?: string }> }[] = [
    {
      id: role === 'driver' ? 'driver-dashboard' : 'passenger-dashboard',
      label: 'Home',
      icon: Home,
    },
    { id: 'search-rides', label: 'Rides', icon: Search },
    { id: 'live-tracking', label: 'Track', icon: MapPin },
    { id: 'cloud-backup', label: 'Backup', icon: Cloud },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const renderSidebarGroup = (heading: string, items: NavItem[]) => (
    <div className="mb-4">
      <div className="px-3 mb-1.5 text-[11px] font-medium text-[#7B827D]">
        {heading}
      </div>
      <nav aria-label={heading} className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            currentScreen === item.id ||
            (item.id === 'search-rides' && currentScreen === 'join-journey') ||
            (item.id === 'cloud-backup' && currentScreen === 'backup-history');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex items-center justify-between gap-2.5 w-full px-3 min-h-[36px] rounded-xl text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#DDEBE3] text-[#263B32] font-medium'
                  : 'text-[#56635C] hover:text-[#263B32] hover:bg-[#F7F8F5]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#527C68]' : 'text-[#7B827D]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#263B32] flex">
      {/* Compact Light Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[244px] lg:shrink-0 border-r border-[#E5E9E5] bg-[#FFFFFF] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-[#E5E9E5]">
          <button
            type="button"
            onClick={() =>
              onNavigate(role === 'driver' ? 'driver-dashboard' : 'passenger-dashboard')
            }
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527C68] rounded-lg"
          >
            <BrandLogo size="sm" />
          </button>
        </div>

        {/* Clean Role Switcher */}
        <div className="px-4 pt-4 pb-3">
          <div
            role="group"
            aria-label="Switch user mode"
            className="grid grid-cols-2 p-1 rounded-xl bg-[#F7F8F5] border border-[#E5E9E5]"
          >
            <button
              type="button"
              onClick={() => {
                onSwitchRole('passenger');
                onNavigate('passenger-dashboard');
              }}
              className={`min-h-[34px] rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                role === 'passenger'
                  ? 'bg-[#527C68] text-white shadow-sm'
                  : 'text-[#56635C] hover:text-[#263B32]'
              }`}
            >
              Passenger
            </button>
            <button
              type="button"
              onClick={() => {
                onSwitchRole('driver');
                onNavigate('driver-dashboard');
              }}
              className={`min-h-[34px] rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                role === 'driver'
                  ? 'bg-[#527C68] text-white shadow-sm'
                  : 'text-[#56635C] hover:text-[#263B32]'
              }`}
            >
              Driver
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2">
          {renderSidebarGroup('Rides', CORE_NAV)}
          {renderSidebarGroup('Journey', RIDE_NAV)}
          {renderSidebarGroup('Account & Backup', ACCOUNT_NAV)}
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-[#E5E9E5]">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-[#F7F8F5] transition-colors cursor-pointer text-left"
          >
            <BBAvatar
              src={profile.avatarUrl}
              alt={profile.name}
              initials={profile.initials}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[#263B32] truncate">
                {profile.name}
              </div>
              <div className="text-xs text-[#7B827D] truncate">
                {role === 'driver' ? 'Driver mode' : 'Passenger mode'}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Light Top Bar */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-4 bg-[#F7F8F5]/92 backdrop-blur-md border-b border-[#E5E9E5]">
          <div className="flex items-center gap-3 min-w-0">
            {!isHomeTab && meta.parent && (
              <button
                type="button"
                onClick={() => onNavigate(meta.parent!)}
                aria-label="Go back"
                className="min-h-[40px] min-w-[40px] -ml-2 rounded-xl flex items-center justify-center text-[#56635C] hover:text-[#263B32] hover:bg-[#DDEBE3]/60 cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            {isHomeTab && (
              <div className="lg:hidden">
                <BrandLogo size="sm" />
              </div>
            )}
            <h1
              className={`font-semibold text-base lg:text-lg text-[#263B32] truncate ${
                isHomeTab ? 'hidden lg:block' : 'block'
              }`}
            >
              {meta.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8E2D8] text-[11px] font-medium text-[#4A4338] whitespace-nowrap">
              Demo Mode
            </span>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              className="relative min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center text-[#56635C] hover:text-[#263B32] hover:bg-[#DDEBE3]/60 cursor-pointer"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#527C68] text-[10px] font-semibold text-white flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('create-journey')}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#527C68] hover:bg-[#416554] text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Create Journey</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-7">
          <div key={currentScreen} className="screen-enter">
            {children}
          </div>
        </main>

        {/* Simple Light Mobile Bottom Navigation */}
        <nav
          aria-label="Primary mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E5E9E5] grid grid-cols-5 items-center"
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              currentScreen === tab.id ||
              (tab.id === 'search-rides' && currentScreen === 'join-journey') ||
              (tab.id === 'cloud-backup' && currentScreen === 'backup-history') ||
              (tab.id === 'profile' && currentScreen === 'settings');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#527C68]' : 'text-[#7B827D] hover:text-[#263B32]'
                }`}
              >
                <span
                  className={`flex items-center justify-center px-3 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#DDEBE3]' : ''
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className={`text-[10px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
