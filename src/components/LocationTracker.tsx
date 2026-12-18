import { useState } from 'react';
import {
  LocateFixed,
  MapPin,
  Navigation,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { LOCATION_PRESETS } from '../data/seedData';
import {
  ChildApp,
  ChildDevice,
  LocationPreset,
  MovementLog,
  ParentProfile,
} from '../types/models';
import {
  calculateDistanceMeters,
  formatDistance,
  formatDuration,
} from '../utils/geo';

interface LocationTrackerProps {
  device: ChildDevice | null;
  parentProfile: ParentProfile;
  apps: ChildApp[];
  movements: MovementLog[];
  onMoveChild: (deviceId: string, preset: LocationPreset) => void;
  onUpdateSafeRadius: (deviceId: string, radius: number) => void;
  onUpdateParentCoords: (lat: number, lng: number, label: string) => void;
  t: (key: string) => string;
}

export function LocationTracker({
  device,
  parentProfile,
  apps,
  movements,
  onMoveChild,
  onUpdateSafeRadius,
  onUpdateParentCoords,
  t,
}: LocationTrackerProps) {
  const [gpsStatus, setGpsStatus] = useState('');

  if (!device) {
    return (
      <div className="bg-white border border-[#E4DACB] rounded-2xl p-12 text-center text-sm text-[#6F5A49]">
        اختر جهازاً مرتبطاً لمتابعة البُعد الحالي والموقع ووقت التطبيقات.
      </div>
    );
  }

  const distanceMeters = calculateDistanceMeters(
    parentProfile.parentLat,
    parentProfile.parentLng,
    device.lat,
    device.lng
  );
  const isOutside = distanceMeters > device.safeZoneRadiusMeters;

  const deviceApps = apps
    .filter((a) => a.deviceId === device.id)
    .sort((a, b) => b.usedMinutes - a.usedMinutes);
  const totalUsed = deviceApps.reduce((sum, a) => sum + a.usedMinutes, 0);
  const deviceMovements = movements.filter((m) => m.deviceId === device.id);

  // Map projection centered on parent position inside a 460x280 SVG viewport
  const cx = 230;
  const cy = 140;
  const maxMetersShown = Math.max(device.safeZoneRadiusMeters * 1.6, distanceMeters * 1.25, 1200);
  const pxPerMeter = 115 / maxMetersShown;
  const dLatMeters = (device.lat - parentProfile.parentLat) * 111320;
  const dLngMeters =
    (device.lng - parentProfile.parentLng) *
    111320 *
    Math.cos((parentProfile.parentLat * Math.PI) / 180);

  const childX = Math.max(28, Math.min(432, cx + dLngMeters * pxPerMeter));
  const childY = Math.max(28, Math.min(252, cy - dLatMeters * pxPerMeter));
  const safeRadiusPx = Math.max(26, Math.min(125, device.safeZoneRadiusMeters * pxPerMeter));

  const handleUseMyGps = () => {
    setGpsStatus('جارٍ تحديد موقعك...');
    if (!navigator.geolocation) {
      setGpsStatus('المتصفح لا يدعم تحديد الموقع الجغرافي.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdateParentCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          'موقعك الحالي (GPS)'
        );
        setGpsStatus('تم تحديث موقعك بنجاح وإعادة حساب المسافة.');
      },
      () => {
        setGpsStatus('لم يُسمح بالوصول إلى الموقع، تم الإبقاء على الموقع الحالي.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2F2118]">
            {t('location.title')}
          </h1>
          <p className="text-sm text-[#6F5A49] mt-1">
            متابعة المسافة الفورية بينك وبين {device.name} مع إجمالي الوقت المقضي على كل تطبيق.
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseMyGps}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] bg-white text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer self-start whitespace-nowrap"
        >
          <LocateFixed className="w-4 h-4" />
          <span>{t('location.useMyGps')}</span>
        </button>
      </div>

      {/* Prominent Distance Readout Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#E4DACB] rounded-2xl divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#E4DACB]">
        <div className="p-6 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">
            {t('location.distanceHeading')}
          </div>
          <div
            className={`text-3xl font-bold tabular-nums ${
              isOutside ? 'text-[#EA4335]' : 'text-[#2F2118]'
            }`}
          >
            {formatDistance(
              distanceMeters,
              t('location.unitMeter'),
              t('location.unitKm')
            )}
          </div>
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              isOutside ? 'text-[#EA4335]' : 'text-[#34A853]'
            }`}
          >
            {isOutside ? (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{t('location.outsideSafe')}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t('location.insideSafe')}</span>
              </>
            )}
          </div>
        </div>

        <div className="p-6 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">
            {t('location.childLabel')} · {device.name}
          </div>
          <div className="text-xl font-bold text-[#2F2118]">
            {device.locationLabel}
          </div>
          <div className="text-xs text-[#6F5A49] font-code">
            {device.lat.toFixed(4)}, {device.lng.toFixed(4)}
          </div>
        </div>

        <div className="p-6 space-y-1.5">
          <div className="text-xs text-[#6F5A49]">
            {t('location.parentLabel')}
          </div>
          <div className="text-xl font-bold text-[#2F2118]">
            {parentProfile.parentLocationLabel}
          </div>
          <div className="text-xs text-[#6F5A49]">
            {gpsStatus || `${parentProfile.parentLat.toFixed(4)}, ${parentProfile.parentLng.toFixed(4)}`}
          </div>
        </div>
      </section>

      {/* Map & App Time Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Safety Zone Map */}
        <section className="lg:col-span-7 bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#2F2118]">
              خريطة البُعد ونطاق الأمان
            </h2>
            <div className="flex items-center gap-4 text-xs text-[#6F5A49]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4A3525]" />
                الأب
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: isOutside ? '#EA4335' : '#4285F4' }}
                />
                {device.name}
              </span>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#E4DACB] bg-[#FAF7F2]">
            <svg
              viewBox="0 0 460 280"
              className="w-full h-auto block"
              role="img"
              aria-label="خريطة المسافة بين الأب والطفل"
            >
              {/* Soft neighborhood grid */}
              <defs>
                <pattern
                  id="mapGrid"
                  width="36"
                  height="36"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 36 0 L 0 0 0 36"
                    fill="none"
                    stroke="#EAE0D2"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="460" height="280" fill="url(#mapGrid)" />

              {/* Decorative roads */}
              <path
                d="M 0 185 Q 150 155 460 120"
                fill="none"
                stroke="#E4DACB"
                strokeWidth="8"
              />
              <path
                d="M 160 0 L 210 280"
                fill="none"
                stroke="#E4DACB"
                strokeWidth="6"
              />

              {/* Safe Zone Circle */}
              <circle
                cx={cx}
                cy={cy}
                r={safeRadiusPx}
                fill={isOutside ? '#EA4335' : '#34A853'}
                fillOpacity="0.09"
                stroke={isOutside ? '#EA4335' : '#34A853'}
                strokeWidth="1.5"
                strokeDasharray="6 5"
              />

              {/* Distance Line */}
              <line
                x1={cx}
                y1={cy}
                x2={childX}
                y2={childY}
                stroke={isOutside ? '#EA4335' : '#7A5638'}
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Midpoint Distance Label */}
              <g
                transform={`translate(${(cx + childX) / 2}, ${(cy + childY) / 2 - 12})`}
              >
                <rect
                  x="-38"
                  y="-11"
                  width="76"
                  height="22"
                  rx="6"
                  fill="#2F2118"
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#FAF7F2"
                  fontSize="10"
                  fontWeight="600"
                >
                  {formatDistance(
                    distanceMeters,
                    t('location.unitMeter'),
                    t('location.unitKm')
                  )}
                </text>
              </g>

              {/* Parent Marker */}
              <g transform={`translate(${cx}, ${cy})`}>
                <circle r="11" fill="#4A3525" stroke="#FFFFFF" strokeWidth="2.5" />
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  fill="#2F2118"
                  fontSize="11"
                  fontWeight="700"
                >
                  الأب
                </text>
              </g>

              {/* Child Marker */}
              <g transform={`translate(${childX}, ${childY})`}>
                <circle
                  r="11"
                  fill={isOutside ? '#EA4335' : '#4285F4'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  fill="#2F2118"
                  fontSize="11"
                  fontWeight="700"
                >
                  {device.name}
                </text>
              </g>
            </svg>
          </div>

          {/* Safe Radius Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6F5A49] tabular-nums">
              <span>{t('location.safeRadiusLabel')}</span>
              <strong className="text-[#2F2118]">
                {formatDistance(
                  device.safeZoneRadiusMeters,
                  t('location.unitMeter'),
                  t('location.unitKm')
                )}
              </strong>
            </div>
            <input
              type="range"
              min={200}
              max={2500}
              step={100}
              value={device.safeZoneRadiusMeters}
              onChange={(e) =>
                onUpdateSafeRadius(device.id, Number(e.target.value))
              }
              className="w-full accent-[#4A3525] cursor-pointer"
            />
          </div>

          {/* Simulate Movement Buttons */}
          <div className="space-y-2 pt-2 border-t border-[#E4DACB]">
            <div className="text-xs font-medium text-[#6F5A49] flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" />
              <span>تجربة تحرك {device.name} لإعادة حساب المسافة والتنبيه</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LOCATION_PRESETS.map((preset) => {
                const active = device.locationLabel === preset.label;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onMoveChild(device.id, preset)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#4A3525] text-[#FAF7F2] border-[#4A3525]'
                        : 'bg-[#FAF7F2] text-[#4A3525] border-[#D8CBB8] hover:bg-[#EBE2D4]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: App Screen Time + Movement Log */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#2F2118]">
                الوقت المقضي على التطبيقات
              </h2>
              <span className="text-xs font-semibold text-[#4A3525] tabular-nums">
                الإجمالي {formatDuration(totalUsed)}
              </span>
            </div>
            <div className="space-y-3">
              {deviceApps.map((app) => {
                const share =
                  totalUsed > 0 ? Math.round((app.usedMinutes / totalUsed) * 100) : 0;
                return (
                  <div key={app.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-[#2F2118] truncate">
                        {app.name}
                      </span>
                      <span className="text-[#6F5A49] tabular-nums shrink-0">
                        {app.usedMinutes} د · {share}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#F3EDE3] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${share}%`,
                          backgroundColor: app.colorHex,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#2F2118]">
              {t('location.timelineTitle')}
            </h2>
            <div className="divide-y divide-[#E4DACB]">
              {deviceMovements.map((mov) => (
                <div
                  key={mov.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 text-[#7A5638] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#2F2118] truncate">
                        {mov.place}
                      </div>
                      <div className="text-xs text-[#6F5A49] tabular-nums">
                        {mov.timeLabel} · {formatDuration(mov.durationMinutes)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#4A3525] tabular-nums shrink-0">
                    {formatDistance(
                      mov.distanceMeters,
                      t('location.unitMeter'),
                      t('location.unitKm')
                    )}
                  </span>
                </div>
              ))}
              {deviceMovements.length === 0 && (
                <p className="text-xs text-[#6F5A49] py-4 text-center">
                  لا توجد تنقلات مسجلة اليوم.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
