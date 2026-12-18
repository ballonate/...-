import {
  ArrowUpRight,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import {
  AlertItem,
  ChildApp,
  ChildDevice,
  PairingRequest,
  ViewTab,
} from '../types/models';
import {
  formatDistance,
  formatDuration,
  formatTimeAgo,
} from '../utils/geo';

interface DashboardOverviewProps {
  devices: ChildDevice[];
  selectedDevice: ChildDevice | null;
  apps: ChildApp[];
  alerts: AlertItem[];
  pairingRequests: PairingRequest[];
  currentDistanceMeters: number;
  onNavigate: (tab: ViewTab) => void;
  onTogglePauseScreen: (deviceId: string) => void;
  onSelectDevice: (deviceId: string) => void;
  t: (key: string) => string;
}

export function DashboardOverview({
  devices,
  selectedDevice,
  apps,
  alerts,
  pairingRequests,
  currentDistanceMeters,
  onNavigate,
  onTogglePauseScreen,
  onSelectDevice,
  t,
}: DashboardOverviewProps) {
  const deviceApps = selectedDevice
    ? apps.filter((a) => a.deviceId === selectedDevice.id)
    : [];
  const totalUsedMinutes = deviceApps.reduce((acc, a) => acc + a.usedMinutes, 0);
  const unreadAlerts = alerts.filter((a) => !a.isRead);
  const pendingPairing = pairingRequests.filter((r) => r.status === 'pending');
  const maxAppUsed = Math.max(
    1,
    ...deviceApps.map((a) => Math.max(a.usedMinutes, a.limitMinutes))
  );

  const isOutsideSafeZone =
    selectedDevice &&
    currentDistanceMeters > selectedDevice.safeZoneRadiusMeters;

  return (
    <div className="space-y-6">
      {/* Hero Split Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E4DACB] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-[#2F2118] leading-snug">
              {t('overview.greeting')}
            </h1>
            <p className="text-sm lg:text-base text-[#6F5A49] leading-relaxed max-w-xl">
              {t('overview.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selectedDevice && (
              <button
                type="button"
                onClick={() => onTogglePauseScreen(selectedDevice.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDevice.screenPaused
                    ? 'bg-[#34A853] text-white hover:bg-[#2C8F47]'
                    : 'bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C]'
                }`}
              >
                {selectedDevice.screenPaused ? (
                  <>
                    <Play className="w-4 h-4 shrink-0" />
                    <span>
                      {t('overview.resumeScreen')} · {selectedDevice.name}
                    </span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 shrink-0" />
                    <span>
                      {t('overview.pauseScreen')} · {selectedDevice.name}
                    </span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('pairing')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#4A3525] border border-[#D8CBB8] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t('nav.pairing')}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-0 bg-[#EBE2D4]">
          <img
            src={ASSETS.deskHero}
            alt="مكتب عائلي هادئ باللون البني والأوف وايت"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2F2118]/50 via-transparent to-transparent" />
          <div className="absolute bottom-3 start-4 end-4 flex items-center justify-between text-xs text-[#FAF7F2]">
            <span>
              {selectedDevice
                ? `${selectedDevice.name} · ${selectedDevice.locationLabel}`
                : 'لا يوجد جهاز محدد'}
            </span>
            {selectedDevice && (
              <span className="tabular-nums">
                {formatDistance(
                  currentDistanceMeters,
                  t('location.unitMeter'),
                  t('location.unitKm')
                )}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Pending Pairing Notice */}
      {pendingPairing.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-[#FFF8E6] border border-[#EAD49C] rounded-2xl">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#9C6B00] shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#2F2118]">
                {t('overview.pendingNotice')} ({pendingPairing.length})
              </div>
              <div className="text-xs text-[#6F5A49] mt-0.5 tabular-nums">
                {pendingPairing[0].childName} · {pendingPairing[0].deviceModel} ·
                الرمز {pendingPairing[0].code}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pairing')}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            مراجعة والموافقة
          </button>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#E4DACB] rounded-2xl divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E4DACB]">
        <div className="p-5 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">{t('overview.kpiDevices')}</div>
          <div className="text-2xl font-bold text-[#2F2118] tabular-nums">
            {devices.filter((d) => d.isOnline).length}{' '}
            <span className="text-sm font-normal text-[#6F5A49]">
              / {devices.length}
            </span>
          </div>
          <div className="text-xs text-[#6F5A49]">متصلة وجاهزة للتحكم</div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">
            {t('overview.kpiScreenTime')}
          </div>
          <div className="text-2xl font-bold text-[#2F2118] tabular-nums">
            {formatDuration(totalUsedMinutes)}
          </div>
          <div className="text-xs text-[#6F5A49] tabular-nums">
            {selectedDevice
              ? `الحد اليومي ${formatDuration(selectedDevice.dailyLimitMinutes)}`
              : '—'}
          </div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">
            {t('overview.kpiDistance')}
          </div>
          <div
            className={`text-2xl font-bold tabular-nums ${
              isOutsideSafeZone ? 'text-[#EA4335]' : 'text-[#2F2118]'
            }`}
          >
            {selectedDevice
              ? formatDistance(
                  currentDistanceMeters,
                  t('location.unitMeter'),
                  t('location.unitKm')
                )
              : '—'}
          </div>
          <div className="text-xs text-[#6F5A49]">
            {selectedDevice
              ? isOutsideSafeZone
                ? t('location.outsideSafe')
                : `${t('location.insideSafe')} · ${selectedDevice.locationLabel}`
              : '—'}
          </div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">{t('overview.kpiAlerts')}</div>
          <div className="text-2xl font-bold text-[#2F2118] tabular-nums">
            {unreadAlerts.length}
          </div>
          <div className="text-xs text-[#6F5A49]">
            إجمالي السجل {alerts.length} تنبيه
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* App Screen Time Breakdown */}
        <section className="lg:col-span-7 bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#2F2118]">
                {t('overview.usageChartTitle')}
              </h2>
              <p className="text-xs text-[#6F5A49] mt-0.5">
                {selectedDevice
                  ? `${selectedDevice.name} · ${selectedDevice.deviceModel}`
                  : 'اختر جهازاً لعرض الاستخدام'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('apps')}
              className="text-xs font-medium text-[#7A5638] hover:text-[#4A3525] cursor-pointer whitespace-nowrap"
            >
              إدارة المؤقتات
            </button>
          </div>

          {deviceApps.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#6F5A49]">
              لا توجد بيانات تطبيقات بعد لهذا الجهاز.
            </div>
          ) : (
            <div className="space-y-4">
              {deviceApps.map((app) => {
                const usedPct = Math.min(100, (app.usedMinutes / maxAppUsed) * 100);
                const limitPct = Math.min(
                  100,
                  (app.limitMinutes / maxAppUsed) * 100
                );
                const nearLimit =
                  app.limitMinutes > 0 && app.usedMinutes >= app.limitMinutes * 0.85;
                return (
                  <div key={app.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm gap-2">
                      <span className="font-medium text-[#2F2118] truncate">
                        {app.name}
                        {app.isLocked && (
                          <span className="text-xs text-[#EA4335] ms-2 font-normal">
                            ({t('apps.lockedLabel')})
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-[#6F5A49] tabular-nums shrink-0">
                        <strong
                          className={
                            nearLimit ? 'text-[#EA4335]' : 'text-[#2F2118]'
                          }
                        >
                          {app.usedMinutes} د
                        </strong>{' '}
                        / {app.limitMinutes} د
                      </span>
                    </div>
                    <div className="relative h-2.5 bg-[#F3EDE3] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${usedPct}%`,
                          backgroundColor: app.isLocked ? '#B8A896' : app.colorHex,
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-[#4A3525]/50"
                        style={{ insetInlineStart: `${limitPct}%` }}
                        title={`${t('apps.limitLabel')}: ${app.limitMinutes} د`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Alerts */}
        <section className="lg:col-span-5 bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#2F2118]">
              {t('overview.recentAlerts')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-[#7A5638] hover:text-[#4A3525] cursor-pointer whitespace-nowrap"
            >
              عرض الكل
            </button>
          </div>

          <div className="divide-y divide-[#E4DACB]">
            {alerts.slice(0, 4).map((alert) => {
              const accentText =
                alert.severity === 'critical'
                  ? 'text-[#EA4335]'
                  : alert.severity === 'warning'
                  ? 'text-[#9C6B00]'
                  : 'text-[#4285F4]';
              return (
                <div key={alert.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-sm font-semibold text-[#2F2118]">
                      {alert.title}
                    </div>
                    <span className="text-[11px] text-[#6F5A49] shrink-0 tabular-nums">
                      {formatTimeAgo(alert.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#6F5A49] mt-1 leading-relaxed">
                    {alert.message}
                  </p>
                  <div className="text-[11px] text-[#6F5A49] mt-1.5 flex items-center gap-1.5">
                    <span className={accentText}>
                      {alert.isRead ? 'مقروء' : 'جديد'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{alert.childName}</span>
                  </div>
                </div>
              );
            })}
            {alerts.length === 0 && (
              <p className="py-8 text-center text-sm text-[#6F5A49]">
                {t('alerts.empty')}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Children Overview Row */}
      <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#2F2118]">
            {t('pairing.linkedTitle')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('location')}
            className="text-xs font-medium text-[#7A5638] hover:text-[#4A3525] cursor-pointer whitespace-nowrap"
          >
            خريطة المسافة والموقع
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {devices.map((device) => {
            const devUsed = apps
              .filter((a) => a.deviceId === device.id)
              .reduce((sum, a) => sum + a.usedMinutes, 0);
            const active = selectedDevice?.id === device.id;
            return (
              <button
                key={device.id}
                type="button"
                onClick={() => onSelectDevice(device.id)}
                className={`flex items-center gap-4 p-4 rounded-xl text-start transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#FAF7F2] border-[#7A5638]'
                    : 'bg-[#FAF7F2]/50 border-[#E4DACB] hover:border-[#CBBBA6]'
                }`}
              >
                <img
                  src={device.avatarUrl}
                  alt={device.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover shrink-0 bg-[#F3EDE3]"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#2F2118] truncate">
                      {device.name}
                    </span>
                    <span className="text-xs text-[#6F5A49] tabular-nums shrink-0">
                      {device.screenPaused ? 'الشاشة موقوفة' : device.lastSeenText}
                    </span>
                  </div>
                  <div className="text-xs text-[#6F5A49] truncate">
                    {device.deviceModel} · {device.locationLabel}
                  </div>
                  <div className="text-xs text-[#4A3525] tabular-nums">
                    اليوم {formatDuration(devUsed)} · البطارية {device.batteryPercent}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
