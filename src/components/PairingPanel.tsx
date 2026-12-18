import { useState } from 'react';
import {
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { ChildDevice, PairingRequest } from '../types/models';
import { formatTimeAgo } from '../utils/geo';

interface PairingPanelProps {
  activeCode: string;
  onGenerateCode: () => void;
  requests: PairingRequest[];
  devices: ChildDevice[];
  onApproveRequest: (req: PairingRequest) => void;
  onRejectRequest: (req: PairingRequest) => void;
  onUnlinkDevice: (deviceId: string) => void;
  onOpenChildSimulator: () => void;
  t: (key: string) => string;
}

export function PairingPanel({
  activeCode,
  onGenerateCode,
  requests,
  devices,
  onApproveRequest,
  onRejectRequest,
  onUnlinkDevice,
  onOpenChildSimulator,
  t,
}: PairingPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const pending = requests.filter((r) => r.status === 'pending');
  const history = requests.filter((r) => r.status !== 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2F2118]">
          {t('pairing.title')}
        </h1>
        <p className="text-sm text-[#6F5A49] mt-1 max-w-2xl leading-relaxed">
          {t('pairing.subtitle')}
        </p>
      </div>

      {/* Code Generator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white border border-[#E4DACB] rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#4A3525]">
              <ShieldCheck className="w-4 h-4 text-[#4285F4]" />
              <span>رمز الاقتران الخاص لمرة واحدة</span>
            </div>
            <p className="text-xs text-[#6F5A49] leading-relaxed">
              أرسل هذا الرمز إلى جهاز الطفل ليُدخله في شاشة الاقتران. بعد إرسال الطلب سيصلك تنبيه فوري للموافقة أو الرفض.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 px-6 bg-[#FAF7F2] border border-[#E4DACB] rounded-xl">
            <div
              dir="ltr"
              className="font-code text-3xl sm:text-4xl font-semibold tracking-[0.28em] text-[#2F2118] select-all"
            >
              {activeCode.slice(0, 3)} {activeCode.slice(3)}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t('pairing.copied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{t('pairing.copyBtn')}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onGenerateCode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t('pairing.generateBtn')}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4DACB]">
            <span className="text-xs text-[#6F5A49]">
              صالح لجلسة واحدة · يتم التحقق من موافقة الأب قبل التفعيل
            </span>
            <button
              type="button"
              onClick={onOpenChildSimulator}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5638] hover:text-[#4A3525] cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>تجربة إدخال الرمز في جهاز الطفل</span>
            </button>
          </div>
        </section>

        {/* How Pairing Works */}
        <section className="lg:col-span-5 bg-[#F3EDE3] border border-[#E4DACB] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#2F2118]">
            خطوات الربط الآمن
          </h2>
          <ol className="space-y-3 text-sm text-[#4A3525]">
            <li className="flex gap-3">
              <span className="font-code text-xs font-semibold text-[#4285F4] mt-0.5 shrink-0">
                01.
              </span>
              <span>انسخ الرمز المكون من 6 أرقام أو ولّد رمزاً جديداً.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-code text-xs font-semibold text-[#EA4335] mt-0.5 shrink-0">
                02.
              </span>
              <span>افتح معاينة جهاز الطفل وأدخل الرمز مع اسم الطفل لإرسال الطلب.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-code text-xs font-semibold text-[#FBBC05] mt-0.5 shrink-0">
                03.
              </span>
              <span>يظهر الطلب هنا فوراً مع تنبيه على اللوحة.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-code text-xs font-semibold text-[#34A853] mt-0.5 shrink-0">
                04.
              </span>
              <span>بعد ضغطك على موافقة يبدأ التحكم في الشاشة والتطبيقات والموقع.</span>
            </li>
          </ol>
        </section>
      </div>

      {/* Pending Requests */}
      <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#2F2118]">
            {t('pairing.requestsTitle')}
          </h2>
          <span className="text-xs text-[#6F5A49] tabular-nums">
            {pending.length} طلب معلق
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#6F5A49] bg-[#FAF7F2] rounded-xl">
            لا توجد طلبات اقتران معلقة حالياً. استخدم زر «معاينة جهاز الطفل» لتجربة إرسال طلب جديد.
          </div>
        ) : (
          <div className="divide-y divide-[#E4DACB]">
            {pending.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#2F2118]">
                    {req.childName}
                  </div>
                  <div className="text-xs text-[#6F5A49] flex flex-wrap items-center gap-2">
                    <span>{req.deviceModel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-code">رمز {req.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimeAgo(req.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onApproveRequest(req)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[#34A853] text-white hover:bg-[#2C8F47] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t('pairing.approveBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectRequest(req)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-[#D8CBB8] text-[#EA4335] hover:bg-[#FDF2F0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-4 h-4" />
                    <span>{t('pairing.rejectBtn')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Linked Devices Table */}
      <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#2F2118]">
          {t('pairing.linkedTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead>
              <tr className="border-b border-[#E4DACB] text-xs text-[#6F5A49]">
                <th className="py-2.5 px-2 text-start font-medium">الطفل</th>
                <th className="py-2.5 px-2 text-start font-medium">الجهاز</th>
                <th className="py-2.5 px-2 text-start font-medium">الموقع</th>
                <th className="py-2.5 px-2 text-start font-medium">البطارية</th>
                <th className="py-2.5 px-2 text-end font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DACB]">
              {devices.map((d) => (
                <tr key={d.id} className="hover:bg-[#FAF7F2]/70 transition-colors">
                  <td className="py-3 px-2 font-semibold text-[#2F2118]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={d.avatarUrl}
                        alt={d.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                      <span>{d.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-[#6F5A49]">{d.deviceModel}</td>
                  <td className="py-3 px-2 text-[#6F5A49]">{d.locationLabel}</td>
                  <td className="py-3 px-2 text-[#2F2118] tabular-nums">
                    {d.batteryPercent}%
                  </td>
                  <td className="py-3 px-2 text-end">
                    <button
                      type="button"
                      onClick={() => onUnlinkDevice(d.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#EA4335] hover:bg-[#FDF2F0] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('pairing.unlinkBtn')}</span>
                    </button>
                  </td>
                </tr>
              ))}
              {devices.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#6F5A49]">
                    لا توجد أجهزة مرتبطة حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {history.length > 0 && (
        <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-bold text-[#2F2118]">سجل الطلبات السابقة</h3>
          <div className="divide-y divide-[#E4DACB]">
            {history.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between py-2.5 text-xs text-[#6F5A49]"
              >
                <span>
                  <strong className="text-[#2F2118]">{req.childName}</strong> ·{' '}
                  {req.deviceModel} · <span className="font-code">{req.code}</span>
                </span>
                <span
                  className={
                    req.status === 'approved'
                      ? 'text-[#34A853] font-medium'
                      : 'text-[#EA4335] font-medium'
                  }
                >
                  {req.status === 'approved' ? 'تمت الموافقة' : 'مرفوض'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
