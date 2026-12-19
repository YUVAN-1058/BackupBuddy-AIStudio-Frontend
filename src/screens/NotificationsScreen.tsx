import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import type { NotificationCategory, NotificationItem, ScreenId } from '../types/models';
import {
  BBButton,
  BBCard,
  BBEmptyState,
  BBSegmentedTabs,
  BBStatusBadge,
} from '../components/ui/Primitives';

interface NotificationsProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearRead: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const NotificationsScreen: React.FC<NotificationsProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearRead,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | NotificationCategory>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <BBSegmentedTabs
          ariaLabel="Filter notifications"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: notifications.length },
            {
              value: 'rides',
              label: 'Rides',
              count: notifications.filter((n) => n.category === 'rides').length,
            },
            {
              value: 'fare',
              label: 'Fares',
              count: notifications.filter((n) => n.category === 'fare').length,
            },
            {
              value: 'backup',
              label: 'Backup',
              count: notifications.filter((n) => n.category === 'backup').length,
            },
          ]}
        />
        <div className="flex items-center gap-2">
          <BBButton
            variant="secondary"
            size="sm"
            disabled={unreadCount === 0}
            icon={<CheckCheck className="h-3.5 w-3.5" />}
            onClick={onMarkAllRead}
          >
            Mark Read
          </BBButton>
          <BBButton
            variant="ghost"
            size="sm"
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={onClearRead}
          >
            Clear Read
          </BBButton>
        </div>
      </div>

      {filtered.length === 0 ? (
        <BBEmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No notifications here"
          description="Updates about shared riders, fare splits, backup drivers, and cloud sync appear here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((item) => (
            <BBCard
              key={item.id}
              padding="md"
              className={item.read ? 'opacity-80' : 'border-[#B8D8CB]'}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#7B827D]">
                    <BBStatusBadge tone={item.read ? 'neutral' : 'green'}>
                      {item.category}
                    </BBStatusBadge>
                    <span>{item.timestamp}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#263B32] mt-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#56635C] mt-1 leading-relaxed">
                    {item.message}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.read && (
                    <BBButton
                      variant="ghost"
                      size="sm"
                      onClick={() => onMarkRead(item.id)}
                    >
                      Dismiss
                    </BBButton>
                  )}
                  {item.targetScreen && (
                    <BBButton
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onMarkRead(item.id);
                        onNavigate(item.targetScreen!);
                      }}
                    >
                      {item.actionLabel ?? 'Open'}
                    </BBButton>
                  )}
                </div>
              </div>
            </BBCard>
          ))}
        </div>
      )}
    </div>
  );
};
