import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  EyeOff,
  Lock,
  Monitor,
  Pause,
  Play,
  Radio,
  Send,
} from 'lucide-react';
import {
  ChildApp,
  ChildDevice,
  ScreenMode,
  ScreenSnapshot,
} from '../types/models';
import { formatTimeAgo } from '../utils/geo';

interface ScreenMonitorProps {
  device: ChildDevice | null;
  apps: ChildApp[];
  snapshots: ScreenSnapshot[];
  onChangeMode: (deviceId: string, mode: ScreenMode) => void;
  onTogglePause: (deviceId: string) => void;
  onCaptureSnapshot: (device: ChildDevice) => void;
  onSendMessage: (deviceId: string, message: string) => void;
  t: (key: string) => string;
}

export function ScreenMonitor({
  device,
  apps,
  snapshots,
  onChangeMode,
  onTogglePause,
  onCaptureSnapshot,
  onSendMessage,
  t,
}: ScreenMonitorProps) {
  const [messageDraft, setMessageDraft] = useState('');
  const [shareError, setShareError] = useState('');
  const [isSharingReal, setIsSharingReal] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (!device) {
    return (
      <div className="bg-white border border-[#E4DACB] rounded-2xl p-12 text-center text-sm text-[#6F5A49]">
        اختر جهازاً مرتبطاً من القائمة الجانبية لعرض الشاشة والتحكم بها.
      </div>
    );
  }

  const deviceApps = apps.filter((a) => a.deviceId === device.id);
  const deviceSnapshots = snapshots.filter((s) => s.deviceId === device.id);

  const toggleRealScreenShare = async () => {
    setShareError('');
    if (isSharingReal) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setIsSharingReal(false);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        setShareError('المتصفح الحالي لا يدعم مشاركة الشاشة المباشرة.');
        return;
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      stream.getVideoTracks()[0].onended = () => {
        setIsSharingReal(false);
      };
      setIsSharingReal(true);
    } catch {
      setShareError('تم إلغاء مشاركة الشاشة أو لم يُسمح بها في المتصفح.');
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = messageDraft.trim();
    if (!cleaned) return;
    onSendMessage(device.id, cleaned);
    setMessageDraft('');
  };

  const activeAppObj = deviceApps.find((a) => a.name === device.activeAppName);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2F2118]">
            {t('screen.title')}
          </h1>
          <p className="text-sm text-[#6F5A49] mt-1">
            {device.name} · {device.deviceModel} ·{' '}
            {device.screenPaused ? 'الشاشة موقوفة' : `التطبيق النشط: ${device.activeAppName}`}
          </p>
        </div>

        {/* Mode Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl self-start">
          {(
            [
              { id: 'live', label: t('screen.modeLive'), icon: Radio },
              { id: 'indirect', label: t('screen.modeIndirect'), icon: Monitor },
              { id: 'off', label: t('screen.modeOff'), icon: EyeOff },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = device.screenMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeMode(device.id, mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#2F2118]'
                    : 'text-[#5C4738] hover:text-[#2F2118]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Device Screen Preview */}
        <section className="lg:col-span-7 bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[#2F2118] flex items-center gap-2">
              {device.screenMode === 'live' && !device.screenPaused && (
                <span className="inline-block w-2 h-2 rounded-full bg-[#34A853]" />
              )}
              <span>
                {device.screenMode === 'live'
                  ? 'بث معاينة مباشر'
                  : device.screenMode === 'indirect'
                  ? 'لقطة غير مباشرة هادئة'
                  : 'العرض متوقف حالياً'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCaptureSnapshot(device)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{t('screen.captureBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => onTogglePause(device.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  device.screenPaused
                    ? 'bg-[#34A853] text-white'
                    : 'bg-[#4A3525] text-[#FAF7F2]'
                }`}
              >
                {device.screenPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>استئناف</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>إيقاف مؤقت</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Realistic Tablet/Phone Frame */}
          <div className="mx-auto max-w-lg rounded-[24px] bg-[#2F2118] p-3">
            <div className="relative aspect-[16/10] rounded-[16px] overflow-hidden bg-[#FAF7F2] flex flex-col">
              {isSharingReal ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-contain bg-[#1C140E]"
                />
              ) : device.screenMode === 'off' ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-2 text-[#6F5A49]">
                  <EyeOff className="w-8 h-8 opacity-60" />
                  <p className="text-sm font-medium text-[#2F2118]">
                    العرض متوقف احترامًا لخصوصية الطفل
                  </p>
                  <p className="text-xs">
                    يمكنك التبديل إلى الوضع المباشر أو غير المباشر في أي وقت.
                  </p>
                </div>
              ) : (
                <>
                  {/* Simulated Device Status Bar */}
                  <div className="flex items-center justify-between px-4 py-2 text-[11px] text-[#6F5A49] bg-[#F3EDE3] border-b border-[#E4DACB] tabular-nums">
                    <span>{device.name}</span>
                    <span>{device.locationLabel}</span>
                    <span>{device.batteryPercent}%</span>
                  </div>

                  {/* Active App Canvas */}
                  <div className="flex-1 p-5 flex flex-col justify-between relative">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-sm shrink-0"
                          style={{
                            backgroundColor:
                              activeAppObj?.colorHex ?? '#4285F4',
                          }}
                        />
                        <div className="text-base font-bold text-[#2F2118]">
                          {device.activeAppName}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        {deviceApps.slice(0, 6).map((app) => (
                          <div
                            key={app.id}
                            className={`p-3 rounded-xl border ${
                              app.isLocked
                                ? 'bg-[#EBE2D4] border-[#D8CBB8] opacity-65'
                                : 'bg-white border-[#E4DACB]'
                            }`}
                          >
                            <div
                              className="w-6 h-6 rounded-md mb-2 flex items-center justify-center text-white text-[10px] font-bold"
                              style={{ backgroundColor: app.colorHex }}
                            >
                              {app.isLocked ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                app.name.slice(0, 1)
                              )}
                            </div>
                            <div className="text-xs font-medium text-[#2F2118] truncate">
                              {app.name}
                            </div>
                            <div className="text-[10px] text-[#6F5A49] tabular-nums mt-0.5">
                              {app.usedMinutes}/{app.limitMinutes} د
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {device.parentMessage && (
                      <div className="mt-3 px-3 py-2 rounded-lg bg-[#4A3525] text-[#FAF7F2] text-xs">
                        رسالة من الأب: {device.parentMessage}
                      </div>
                    )}

                    {/* Paused Overlay */}
                    {device.screenPaused && (
                      <div className="absolute inset-0 bg-[#2F2118]/80 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-6 text-[#FAF7F2] gap-2">
                        <Pause className="w-8 h-8 text-[#FBBC05]" />
                        <div className="text-base font-bold">
                          الشاشة موقوفة مؤقتاً
                        </div>
                        <p className="text-xs text-[#E4DACB] max-w-xs">
                          تم إيقاف الاستخدام من لوحة الأب. يمكن استئنافها في أي لحظة.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4DACB]">
            <button
              type="button"
              onClick={toggleRealScreenShare}
              className="text-xs font-semibold text-[#7A5638] hover:text-[#4A3525] cursor-pointer"
            >
              {isSharingReal ? 'إيقاف مشاركة شاشة المتصفح' : t('screen.realShareBtn')}
            </button>
            <span className="text-xs text-[#6F5A49]">
              {shareError || 'يتم عرض محاكاة فورية متزامنة مع قفل التطبيقات'}
            </span>
          </div>
        </section>

        {/* Controls & Snapshot Log */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#2F2118]">
              {t('screen.sendMessageLabel')}
            </h2>
            <form onSubmit={handleSend} className="space-y-3">
              <textarea
                rows={3}
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
                placeholder="مثال: وقت العشاء بعد 10 دقائق يا بطل"
                className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2F2118] placeholder:text-[#968372] resize-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t('screen.sendMessageBtn')}</span>
              </button>
            </form>
          </section>

          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#2F2118]">
                {t('screen.snapshotsTitle')}
              </h2>
              <span className="text-xs text-[#6F5A49] tabular-nums">
                {deviceSnapshots.length}
              </span>
            </div>
            <div className="space-y-3">
              {deviceSnapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[#FAF7F2] border border-[#E4DACB]"
                >
                  <div
                    className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: snap.accentColor }}
                  >
                    {snap.appName.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#2F2118] truncate">
                        {snap.appName}
                      </span>
                      <span className="text-[11px] text-[#6F5A49] shrink-0 tabular-nums">
                        {formatTimeAgo(snap.capturedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-[#6F5A49] mt-0.5 truncate">
                      {snap.note}
                    </p>
                  </div>
                </div>
              ))}
              {deviceSnapshots.length === 0 && (
                <p className="text-xs text-[#6F5A49] py-4 text-center">
                  لم تُلتقط لقطات بعد لهذا الجهاز.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
