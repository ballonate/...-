import { useState } from 'react';
import {
  BookOpen,
  Lock,
  Minus,
  Moon,
  Plus,
  Search,
  Unlock,
} from 'lucide-react';
import { AppCategory, ChildApp, ChildDevice } from '../types/models';
import { formatDuration } from '../utils/geo';

interface AppsControlProps {
  device: ChildDevice | null;
  apps: ChildApp[];
  onToggleLock: (appId: string) => void;
  onUpdateLimit: (appId: string, minutes: number) => void;
  onApplyPreset: (deviceId: string, preset: 'study' | 'bedtime' | 'open') => void;
  t: (key: string) => string;
}

const CATEGORY_LABELS: Record<AppCategory | 'all', string> = {
  all: 'الكل',
  education: 'تعليم',
  video: 'فيديو',
  games: 'ألعاب',
  social: 'تواصل',
};

export function AppsControl({
  device,
  apps,
  onToggleLock,
  onUpdateLimit,
  onApplyPreset,
  t,
}: AppsControlProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AppCategory | 'all'>('all');

  if (!device) {
    return (
      <div className="bg-white border border-[#E4DACB] rounded-2xl p-12 text-center text-sm text-[#6F5A49]">
        اختر جهازاً مرتبطاً لإدارة التطبيقات والمؤقتات.
      </div>
    );
  }

  const deviceApps = apps.filter((a) => a.deviceId === device.id);
  const totalUsed = deviceApps.reduce((sum, a) => sum + a.usedMinutes, 0);
  const lockedCount = deviceApps.filter((a) => a.isLocked).length;

  const filtered = deviceApps.filter((app) => {
    const matchCategory = category === 'all' || app.category === category;
    const matchSearch = app.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2F2118]">
            {t('apps.title')}
          </h1>
          <p className="text-sm text-[#6F5A49] mt-1 tabular-nums">
            {device.name} · إجمالي الاستخدام اليوم {formatDuration(totalUsed)} ·{' '}
            {lockedCount} تطبيق مغلق
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onApplyPreset(device.id, 'study')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('apps.presetStudy')}</span>
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset(device.id, 'bedtime')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] bg-white text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{t('apps.presetBedtime')}</span>
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset(device.id, 'open')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] bg-white text-[#34A853] hover:bg-[#F1F9F3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>{t('apps.presetOpenAll')}</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl overflow-x-auto">
          {(['all', 'education', 'video', 'games', 'social'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white text-[#2F2118]'
                    : 'text-[#5C4738] hover:text-[#2F2118]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6F5A49] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('apps.searchPlaceholder')}
            className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#D8CBB8] bg-white text-sm text-[#2F2118] placeholder:text-[#968372]"
          />
        </div>
      </div>

      {/* Apps List */}
      <section className="bg-white border border-[#E4DACB] rounded-2xl divide-y divide-[#E4DACB]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6F5A49]">
            لا توجد تطبيقات تطابق البحث أو التصنيف الحالي.
          </div>
        ) : (
          filtered.map((app) => {
            const pct =
              app.limitMinutes > 0
                ? Math.min(100, Math.round((app.usedMinutes / app.limitMinutes) * 100))
                : 100;
            const exceeded = app.limitMinutes > 0 && app.usedMinutes >= app.limitMinutes;

            return (
              <div
                key={app.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 lg:w-1/3">
                  <div
                    className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-white text-sm font-bold"
                    style={{
                      backgroundColor: app.isLocked ? '#9B8B7A' : app.colorHex,
                    }}
                  >
                    {app.isLocked ? (
                      <Lock className="w-4 h-4" />
                    ) : (
                      app.name.slice(0, 1)
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#2F2118] truncate">
                      {app.name}
                    </div>
                    <div className="text-xs text-[#6F5A49] mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span>{CATEGORY_LABELS[app.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{app.scheduleLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Usage Bar */}
                <div className="flex-1 space-y-1.5 lg:px-4">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[#6F5A49]">
                      {t('apps.usedLabel')}:{' '}
                      <strong
                        className={
                          exceeded ? 'text-[#EA4335]' : 'text-[#2F2118]'
                        }
                      >
                        {app.usedMinutes} د
                      </strong>
                    </span>
                    <span className="text-[#6F5A49]">
                      {t('apps.limitLabel')}: {app.limitMinutes} د ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#F3EDE3] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: app.isLocked
                          ? '#9B8B7A'
                          : exceeded
                          ? '#EA4335'
                          : app.colorHex,
                      }}
                    />
                  </div>
                </div>

                {/* Stepper + Lock Button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="inline-flex items-center border border-[#D8CBB8] rounded-xl bg-[#FAF7F2]">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLimit(app.id, Math.max(0, app.limitMinutes - 15))
                      }
                      className="p-2 text-[#4A3525] hover:bg-[#EBE2D4] rounded-s-xl transition-colors cursor-pointer"
                      aria-label="تقليل الوقت 15 دقيقة"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold text-[#2F2118] tabular-nums min-w-[54px] text-center">
                      {app.limitMinutes} د
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLimit(
                          app.id,
                          Math.min(360, app.limitMinutes + 15)
                        )
                      }
                      className="p-2 text-[#4A3525] hover:bg-[#EBE2D4] rounded-e-xl transition-colors cursor-pointer"
                      aria-label="زيادة الوقت 15 دقيقة"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleLock(app.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-w-[82px] justify-center ${
                      app.isLocked
                        ? 'bg-[#EA4335] text-white hover:bg-[#D13A2D]'
                        : 'bg-[#F3EDE3] text-[#4A3525] hover:bg-[#E4DACB]'
                    }`}
                  >
                    {app.isLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t('apps.lockedLabel')}</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>{t('apps.openLabel')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
