import { useState } from 'react';
import { Lock, Pause, Smartphone, X } from 'lucide-react';
import { ChildApp, ChildDevice } from '../types/models';
import { CatLogo } from './CatLogo';

interface ChildSimulatorModalProps {
  open: boolean;
  onClose: () => void;
  activePairingCode: string;
  selectedDevice: ChildDevice | null;
  apps: ChildApp[];
  onSubmitPairingRequest: (code: string, childName: string, deviceModel: string) => void;
}

export function ChildSimulatorModal({
  open,
  onClose,
  activePairingCode,
  selectedDevice,
  apps,
  onSubmitPairingRequest,
}: ChildSimulatorModalProps) {
  const [mode, setMode] = useState<'pair' | 'device'>('pair');
  const [code, setCode] = useState('');
  const [childName, setChildName] = useState('');
  const [deviceModel, setDeviceModel] = useState('تابلت دراسي · Android');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const deviceApps = selectedDevice
    ? apps.filter((a) => a.deviceId === selectedDevice.id)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanedCode = code.replace(/\s+/g, '');
    if (!/^[0-9]{6}$/.test(cleanedCode)) {
      setError('أدخل رمز اقتران صحيح مكون من 6 أرقام.');
      return;
    }
    if (cleanedCode !== activePairingCode) {
      setError(`الرمز غير مطابق للرمز النشط في لوحة الأب (${activePairingCode}).`);
      return;
    }
    if (!childName.trim()) {
      setError('أدخل اسم الطفل لإرسال طلب الموافقة.');
      return;
    }
    onSubmitPairingRequest(cleanedCode, childName.trim(), deviceModel.trim());
    setSent(true);
    setCode('');
    setChildName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F2118]/50">
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#E4DACB] rounded-3xl overflow-hidden shadow-xl">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#F3EDE3] border-b border-[#E4DACB]">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-[#4A3525]" />
            <span className="text-sm font-bold text-[#2F2118]">
              معاينة جهاز الطفل
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#4A3525] hover:bg-[#E4DACB] cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('pair');
                setSent(false);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                mode === 'pair'
                  ? 'bg-white text-[#2F2118]'
                  : 'text-[#5C4738]'
              }`}
            >
              إدخال كود الاقتران
            </button>
            <button
              type="button"
              onClick={() => setMode('device')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                mode === 'device'
                  ? 'bg-white text-[#2F2118]'
                  : 'text-[#5C4738]'
              }`}
            >
              شاشة الطفل الحالية
            </button>
          </div>
        </div>

        <div className="p-5">
          {mode === 'pair' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E4DACB]">
                <CatLogo size={38} />
                <div className="text-xs text-[#6F5A49] leading-relaxed">
                  أدخل الرمز الذي ظهر في لوحة الأب لإرسال طلب اقتران. سيظهر الطلب مباشرة بانتظار موافقة الأب.
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4A3525]">
                  رمز الاقتران (6 أرقام)
                </label>
                <input
                  dir="ltr"
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder={activePairingCode}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D8CBB8] bg-white text-center font-code text-lg tracking-[0.25em] text-[#2F2118]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4A3525]">
                  اسم الطفل
                </label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="مثال: سارة"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB8] bg-white text-sm text-[#2F2118]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#4A3525]">
                  نوع الجهاز
                </label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB8] bg-white text-sm text-[#2F2118]"
                />
              </div>

              {error && <p className="text-xs text-[#EA4335]">{error}</p>}
              {sent && (
                <p className="text-xs text-[#34A853] font-medium">
                  تم إرسال الطلب إلى لوحة الأب. افتح قسم «ربط الأجهزة» للموافقة عليه.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#4A3525] text-[#FAF7F2] text-sm font-medium hover:bg-[#3A291C] transition-colors cursor-pointer"
              >
                إرسال طلب الاقتران للأب
              </button>
            </form>
          ) : (
            <div className="rounded-2xl bg-[#2F2118] p-2.5">
              <div className="relative rounded-xl bg-white p-4 min-h-[290px] flex flex-col justify-between overflow-hidden">
                {selectedDevice ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-[#6F5A49] tabular-nums">
                        <span>{selectedDevice.name}</span>
                        <span>{selectedDevice.batteryPercent}%</span>
                      </div>

                      {selectedDevice.parentMessage && (
                        <div className="p-2.5 rounded-lg bg-[#FFF8E6] border border-[#EAD49C] text-xs text-[#2F2118]">
                          رسالة من الأب: {selectedDevice.parentMessage}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        {deviceApps.map((app) => (
                          <div
                            key={app.id}
                            className={`p-2.5 rounded-xl border ${
                              app.isLocked
                                ? 'bg-[#EBE2D4] border-[#D8CBB8] opacity-60'
                                : 'bg-[#FAF7F2] border-[#E4DACB]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#2F2118] truncate">
                                {app.name}
                              </span>
                              {app.isLocked && (
                                <Lock className="w-3 h-3 text-[#EA4335] shrink-0" />
                              )}
                            </div>
                            <div className="text-[10px] text-[#6F5A49] tabular-nums mt-1">
                              {app.usedMinutes} / {app.limitMinutes} د
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {selectedDevice.screenPaused && (
                      <div className="absolute inset-0 bg-[#2F2118]/85 flex flex-col items-center justify-center text-center p-6 text-[#FAF7F2] gap-2">
                        <Pause className="w-8 h-8 text-[#FBBC05]" />
                        <div className="text-base font-bold">
                          وقت الاستراحة الآن
                        </div>
                        <p className="text-xs text-[#E4DACB]">
                          أوقف الأب الشاشة مؤقتاً. سنعود قريباً!
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-[#6F5A49] text-center my-auto">
                    لا يوجد جهاز محدد حالياً.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
