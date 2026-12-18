import {
  Bell,
  Clock3,
  Languages,
  LayoutDashboard,
  Link2,
  MapPin,
  Monitor,
  Smartphone,
  X,
} from 'lucide-react';
import { ChildDevice, ViewTab } from '../types/models';
import { CatLogo, FourColorBar } from './CatLogo';

interface SidebarProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  devices: ChildDevice[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  unreadAlertsCount: number;
  pendingPairingCount: number;
  t: (key: string) => string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenChildSimulator: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  devices,
  selectedDeviceId,
  onSelectDevice,
  unreadAlertsCount,
  pendingPairingCount,
  t,
  mobileOpen,
  onCloseMobile,
  onOpenChildSimulator,
}: SidebarProps) {
  const navItems: {
    id: ViewTab;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', label: t('nav.overview'), icon: LayoutDashboard },
    {
      id: 'pairing',
      label: t('nav.pairing'),
      icon: Link2,
      count: pendingPairingCount,
    },
    { id: 'screen', label: t('nav.screen'), icon: Monitor },
    { id: 'apps', label: t('nav.apps'), icon: Clock3 },
    { id: 'location', label: t('nav.location'), icon: MapPin },
    {
      id: 'alerts',
      label: t('nav.alerts'),
      icon: Bell,
      count: unreadAlertsCount,
    },
    { id: 'language', label: t('nav.language'), icon: Languages },
  ];

  const handleNav = (id: ViewTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-[#F3EDE3] border-e border-[#E4DACB]">
      {/* Brand Lockup */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <CatLogo size={42} className="border border-[#E4DACB]" />
            <div className="min-w-0">
              <div className="text-base font-bold text-[#2F2118] truncate leading-tight">
                {t('brand.name')}
              </div>
              <div className="text-xs text-[#6F5A49] truncate mt-0.5">
                {t('brand.tagline')}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded-lg text-[#4A3525] hover:bg-[#E4DACB]/60 cursor-pointer"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <FourColorBar className="mt-4" />
      </div>

      {/* Active Child Switcher */}
      {devices.length > 0 && (
        <div className="px-4 pb-3">
          <div className="text-xs font-medium text-[#6F5A49] px-1.5 mb-2">
            الجهاز المحدد
          </div>
          <div className="flex flex-col gap-1">
            {devices.map((device) => {
              const isSelected = device.id === selectedDeviceId;
              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => onSelectDevice(device.id)}
                  className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-start transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFFFFF] text-[#2F2118] border border-[#E4DACB]'
                      : 'text-[#5C4738] hover:bg-[#EBE2D4]/70 border border-transparent'
                  }`}
                >
                  <img
                    src={device.avatarUrl}
                    alt={device.name}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover shrink-0 bg-[#FAF7F2]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate leading-tight">
                      {device.name}
                    </div>
                    <div className="text-[11px] text-[#6F5A49] truncate mt-0.5 tabular-nums">
                      {device.screenPaused ? 'موقوف' : device.locationLabel} ·{' '}
                      {device.batteryPercent}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Primary Nav */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#4A3525] text-[#FAF7F2]'
                  : 'text-[#4A3525] hover:bg-[#EBE2D4]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`text-xs tabular-nums font-semibold shrink-0 ms-2 ${
                    active ? 'text-[#FBBC05]' : 'text-[#EA4335]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Child Preview Action */}
      <div className="p-4 border-t border-[#E4DACB]">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenChildSimulator();
          }}
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl border border-[#CBBBA6] bg-[#FFFFFF] text-[#4A3525] text-sm font-medium hover:bg-[#FAF7F2] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="truncate">{t('action.childPreview')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2F2118]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
