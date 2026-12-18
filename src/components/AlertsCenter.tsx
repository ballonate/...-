import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
} from 'lucide-react';
import { AlertItem, AlertType } from '../types/models';
import { formatTimeAgo } from '../utils/geo';

interface AlertsCenterProps {
  alerts: AlertItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onTriggerTestAlert: () => void;
  t: (key: string) => string;
}

const TYPE_LABELS: Record<AlertType | 'all', string> = {
  all: 'الكل',
  pairing: 'اقتران',
  time: 'الوقت',
  distance: 'المسافة',
  screen: 'الشاشة',
};

export function AlertsCenter({
  alerts,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onTriggerTestAlert,
  t,
}: AlertsCenterProps) {
  const [filter, setFilter] = useState<AlertType | 'all'>('all');
  const [browserPerm, setBrowserPerm] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  const filtered = alerts.filter(
    (a) => filter === 'all' || a.type === filter
  );
  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const enableBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const res = await Notification.requestPermission();
      setBrowserPerm(res);
    } catch {
      setBrowserPerm('denied');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2F2118]">
            {t('alerts.title')}
          </h1>
          <p className="text-sm text-[#6F5A49] mt-1 tabular-nums">
            {unreadCount} غير مقروء · إجمالي السجل {alerts.length}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTriggerTestAlert}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{t('alerts.testAlert')}</span>
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] bg-white text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{t('alerts.markAllRead')}</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] bg-white text-[#EA4335] hover:bg-[#FDF2F0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('alerts.clearAll')}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl overflow-x-auto">
          {(['all', 'pairing', 'time', 'distance', 'screen'] as const).map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === type
                    ? 'bg-white text-[#2F2118]'
                    : 'text-[#5C4738] hover:text-[#2F2118]'
                }`}
              >
                {TYPE_LABELS[type]}
              </button>
            )
          )}
        </div>

        {typeof Notification !== 'undefined' && browserPerm !== 'granted' && (
          <button
            type="button"
            onClick={enableBrowserNotifications}
            className="text-xs font-medium text-[#7A5638] hover:text-[#4A3525] cursor-pointer self-start sm:self-center whitespace-nowrap"
          >
            تفعيل إشعارات المتصفح الفورية
          </button>
        )}
      </div>

      <section className="bg-white border border-[#E4DACB] rounded-2xl divide-y divide-[#E4DACB]">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6F5A49]">
            {t('alerts.empty')}
          </div>
        ) : (
          filtered.map((alert) => {
            const severityColor =
              alert.severity === 'critical'
                ? 'text-[#EA4335]'
                : alert.severity === 'warning'
                ? 'text-[#9C6B00]'
                : 'text-[#4285F4]';
            return (
              <div
                key={alert.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  alert.isRead ? 'bg-white' : 'bg-[#FAF7F2]'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#2F2118]">
                      {alert.title}
                    </span>
                    {!alert.isRead && (
                      <span className={`text-[11px] font-semibold ${severityColor}`}>
                        جديد
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6F5A49] leading-relaxed">
                    {alert.message}
                  </p>
                  <div className="text-[11px] text-[#6F5A49] flex items-center gap-1.5">
                    <span>{TYPE_LABELS[alert.type]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{alert.childName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatTimeAgo(alert.createdAt)}</span>
                  </div>
                </div>

                {!alert.isRead && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(alert.id)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#EBE2D4] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center shrink-0"
                  >
                    تمت القراءة
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
