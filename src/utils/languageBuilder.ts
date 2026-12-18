import { DEFAULT_ARABIC_ENTRIES } from '../data/defaultLanguage';
import { LanguagePack } from '../types/models';

export const MAX_LANGUAGE_ENTRIES = 300;
export const LEX_PREFIX = 'lex.';
const LEX_SEPARATOR = ' => ';

export interface LexiconItem {
  key: string;
  source: string;
  target: string;
}

export interface LanguageRules {
  letterMap: Record<string, string>;
  wordPrefix: string;
  wordSuffix: string;
}

export interface LanguageTemplate {
  id: string;
  title: string;
  description: string;
  direction: 'rtl' | 'ltr';
  name: string;
  accentHex: string;
  entries: Record<string, string>;
}

export const ARABIC_LETTERS = [
  'ا',
  'ب',
  'ت',
  'ث',
  'ج',
  'ح',
  'خ',
  'د',
  'ذ',
  'ر',
  'ز',
  'س',
  'ش',
  'ص',
  'ض',
  'ط',
  'ظ',
  'ع',
  'غ',
  'ف',
  'ق',
  'ك',
  'ل',
  'م',
  'ن',
  'ه',
  'و',
  'ي',
];

export const EMPTY_RULES: LanguageRules = {
  letterMap: {},
  wordPrefix: '',
  wordSuffix: '',
};

export const RULE_PRESETS: Array<{
  id: string;
  title: string;
  description: string;
  rules: LanguageRules;
}> = [
  {
    id: 'qitti_prefix',
    title: 'أسلوب قطّي (ميـ)',
    description: 'يضيف بادئة لطيفة وخفيفة لبداية الكلمات العربية.',
    rules: {
      letterMap: {},
      wordPrefix: 'مي',
      wordSuffix: '',
    },
  },
  {
    id: 'soft_shift',
    title: 'تحوير الحروف',
    description: 'يبدّل بعض الحروف لتشكيل نطق سري مألوف للعائلة.',
    rules: {
      letterMap: {
        ك: 'ق',
        ق: 'ك',
        س: 'ص',
        ت: 'ط',
        د: 'ض',
      },
      wordPrefix: '',
      wordSuffix: '',
    },
  },
  {
    id: 'echo_suffix',
    title: 'لاحقة الإيقاع (ـو)',
    description: 'يضيف لاحقة موحّدة في نهاية كل كلمة لبناء إيقاع خاص.',
    rules: {
      letterMap: {},
      wordPrefix: '',
      wordSuffix: 'و',
    },
  },
];

export const LANGUAGE_TEMPLATES: LanguageTemplate[] = [
  {
    id: 'qitti_warm',
    title: 'لغة قطّي الودودة',
    description: 'عبارات دافئة ولطيفة مناسبة للتواصل اليومي مع الأطفال.',
    direction: 'rtl',
    name: 'لغة قطّي الودودة',
    accentHex: '#FBBC05',
    entries: {
      'brand.name': 'مياو الحارس',
      'brand.tagline': 'رفيق العائلة الهادئ',
      'action.childPreview': 'طِلّ على جهاز البطل',
      'nav.overview': 'بيتنا',
      'nav.pairing': 'صداقة الأجهزة',
      'nav.screen': 'نافذة الشاشة',
      'nav.apps': 'ألعاب وبرامج',
      'nav.location': 'أين البطل؟',
      'nav.alerts': 'همسات التنبيه',
      'nav.language': 'لغتنا السرية',
      'overview.greeting': 'يا أهلاً! يوم هادئ وآمن لبيتنا',
      'overview.subtitle': 'نطمئن على أبطالنا بلطف، ننظّم الوقت، ونبقى قريبين من بعض.',
      'overview.kpiDevices': 'الأجهزة الصديقة',
      'overview.kpiScreenTime': 'وقت اللعب والتعلّم',
      'overview.kpiDistance': 'المسافة بيننا',
      'overview.kpiAlerts': 'همسات جديدة',
      'overview.pauseScreen': 'استراحة لطيفة',
      'overview.resumeScreen': 'عودة للّعب',
      'screen.sendMessageLabel': 'أرسل همسة دافئة تظهر على شاشة طفلك',
      'screen.sendMessageBtn': 'أرسل الهمسة',
      'apps.presetStudy': 'وقت الفهم والإنجاز',
      'apps.presetBedtime': 'وقت الأحلام السعيدة',
      'apps.presetOpenAll': 'وقت الحرية',
      'apps.lockedLabel': 'في استراحة',
      'apps.openLabel': 'جاهز',
      'location.insideSafe': 'في برّ الأمان',
      'location.outsideSafe': 'ابتعد قليلاً عن النطاق',
      'alerts.title': 'صندوق الهمسات والتنبيهات',
      'alerts.empty': 'كل شيء هادئ ومطمئن الآن.',
      'lang.title': 'مختبر لغتنا الخاصة',
      'lang.activeCustom': 'لغتنا الخاصة',
    },
  },
  {
    id: 'concise_fast',
    title: 'الأسلوب المختصر',
    description: 'كلمات قصيرة ومباشرة للقراءة السريعة على الجوال.',
    direction: 'rtl',
    name: 'مختصر',
    accentHex: '#34A853',
    entries: {
      'brand.name': 'الحارس',
      'brand.tagline': 'تحكم أبوي',
      'action.childPreview': 'جهاز الطفل',
      'action.signIn': 'دخول',
      'action.signOut': 'خروج',
      'mode.localLabel': 'محلي',
      'mode.cloudLabel': 'متزامن',
      'nav.overview': 'الرئيسية',
      'nav.pairing': 'الربط',
      'nav.screen': 'الشاشة',
      'nav.apps': 'التطبيقات',
      'nav.location': 'الموقع',
      'nav.alerts': 'التنبيهات',
      'nav.language': 'اللغة',
      'overview.greeting': 'ملخص اليوم',
      'overview.kpiDevices': 'الأجهزة',
      'overview.kpiScreenTime': 'الوقت',
      'overview.kpiDistance': 'المسافة',
      'overview.kpiAlerts': 'تنبيهات',
      'overview.pauseScreen': 'إيقاف',
      'overview.resumeScreen': 'تشغيل',
      'pairing.generateBtn': 'رمز جديد',
      'pairing.copyBtn': 'نسخ',
      'pairing.approveBtn': 'قبول',
      'pairing.rejectBtn': 'رفض',
      'pairing.unlinkBtn': 'فصل',
      'screen.modeLive': 'مباشر',
      'screen.modeIndirect': 'دوري',
      'screen.modeOff': 'مغلق',
      'screen.captureBtn': 'لقطة',
      'apps.presetStudy': 'مذاكرة',
      'apps.presetBedtime': 'نوم',
      'apps.presetOpenAll': 'الكل',
      'location.insideSafe': 'آمن',
      'location.outsideSafe': 'خارج النطاق',
      'alerts.markAllRead': 'قراءة الكل',
      'alerts.clearAll': 'مسح',
      'lang.saveBtn': 'حفظ',
      'lang.resetBtn': 'استعادة',
      'lang.exportBtn': 'تصدير',
      'lang.importBtn': 'استيراد',
    },
  },
  {
    id: 'english_ltr',
    title: 'English (LTR)',
    description: 'نموذج كامل باللغة الإنجليزية من اليسار إلى اليمين.',
    direction: 'ltr',
    name: 'English',
    accentHex: '#4285F4',
    entries: {
      'brand.name': 'Guardian Cat',
      'brand.tagline': 'Smart Parental Control',
      'action.childPreview': 'Child Device Preview',
      'action.signIn': 'Sign in with Google',
      'action.signOut': 'Sign out',
      'mode.localLabel': 'Saved locally',
      'mode.cloudLabel': 'Cloud synced',
      'nav.overview': 'Overview',
      'nav.pairing': 'Pairing',
      'nav.screen': 'Screen',
      'nav.apps': 'Apps',
      'nav.location': 'Location',
      'nav.alerts': 'Alerts',
      'nav.language': 'Custom Language',
      'overview.greeting': 'Welcome back, calm family overview',
      'overview.subtitle':
        'Manage paired devices, app time limits, and live distance with instant alerts.',
      'overview.kpiDevices': 'Connected Devices',
      'overview.kpiScreenTime': 'Screen Time Today',
      'overview.kpiDistance': 'Current Distance',
      'overview.kpiAlerts': 'Unread Alerts',
      'overview.usageChartTitle': 'Time Spent on Apps Today',
      'overview.recentAlerts': 'Recent Instant Alerts',
      'overview.pauseScreen': 'Pause Screen',
      'overview.resumeScreen': 'Resume Screen',
      'overview.pendingNotice': 'A pairing request is waiting for approval',
      'pairing.title': 'Secure Pairing & Parent Approval',
      'pairing.subtitle':
        'Generate a 6-digit pairing code and send it to the child device. Control starts only after your approval.',
      'pairing.generateBtn': 'Generate Code',
      'pairing.copyBtn': 'Copy Code',
      'pairing.copied': 'Code copied',
      'pairing.requestsTitle': 'Pending Approval Requests',
      'pairing.approveBtn': 'Approve',
      'pairing.rejectBtn': 'Reject',
      'pairing.linkedTitle': 'Linked Devices',
      'pairing.unlinkBtn': 'Unlink',
      'screen.title': 'Live & Indirect Screen Monitor',
      'screen.modeLive': 'Live View',
      'screen.modeIndirect': 'Periodic',
      'screen.modeOff': 'Off',
      'screen.captureBtn': 'Capture Snapshot',
      'screen.sendMessageLabel': 'Send a friendly message to the child screen',
      'screen.sendMessageBtn': 'Send Message',
      'screen.realShareBtn': 'Share Browser Screen',
      'screen.snapshotsTitle': 'Periodic Snapshots',
      'apps.title': 'Apps & Daily Timers',
      'apps.searchPlaceholder': 'Search apps...',
      'apps.presetStudy': 'Study Mode',
      'apps.presetBedtime': 'Bedtime',
      'apps.presetOpenAll': 'Allow All',
      'apps.lockedLabel': 'Locked',
      'apps.openLabel': 'Allowed',
      'apps.limitLabel': 'Daily Limit',
      'apps.usedLabel': 'Used Today',
      'location.title': 'Location, Distance & Usage',
      'location.distanceHeading': 'Current Distance Between You and Child',
      'location.parentLabel': 'Parent Location',
      'location.childLabel': 'Child Location',
      'location.insideSafe': 'Inside Safe Zone',
      'location.outsideSafe': 'Outside Safe Zone',
      'location.safeRadiusLabel': 'Safe Radius',
      'location.unitMeter': 'm',
      'location.unitKm': 'km',
      'location.useMyGps': 'Update My Location',
      'location.timelineTitle': 'Today’s Movement Log',
      'alerts.title': 'Instant Alerts Center',
      'alerts.markAllRead': 'Mark All Read',
      'alerts.clearAll': 'Clear Log',
      'alerts.testAlert': 'Send Test Alert',
      'alerts.empty': 'No matching alerts right now.',
      'lang.title': 'Custom Language Builder',
      'lang.subtitle':
        'Edit any phrase, add your own vocabulary, build transformation rules, and switch live.',
      'lang.activeArabic': 'Arabic (Default)',
      'lang.activeCustom': 'Custom Language',
      'lang.saveBtn': 'Save Changes',
      'lang.resetBtn': 'Reset Default',
      'lang.exportBtn': 'Export JSON',
      'lang.importBtn': 'Import JSON',
      'lang.directionLabel': 'Text Direction',
      'lang.packNameLabel': 'Language Name',
    },
  },
];

export function encodeLexEntry(source: string, target: string): string {
  return `${source.trim()}${LEX_SEPARATOR}${target.trim()}`;
}

export function decodeLexEntry(key: string, rawValue: string): LexiconItem | null {
  if (!key.startsWith(LEX_PREFIX) || typeof rawValue !== 'string') return null;
  const idx = rawValue.indexOf(LEX_SEPARATOR);
  if (idx === -1) return null;
  const source = rawValue.slice(0, idx).trim();
  const target = rawValue.slice(idx + LEX_SEPARATOR.length).trim();
  if (!source || !target) return null;
  return { key, source, target };
}

export function getLexiconItems(entries: Record<string, string>): LexiconItem[] {
  const items: LexiconItem[] = [];
  for (const [key, val] of Object.entries(entries)) {
    const parsed = decodeLexEntry(key, val);
    if (parsed) items.push(parsed);
  }
  return items;
}

export function isArabicWord(word: string): boolean {
  return /[\u0600-\u06FF]/.test(word);
}

export function transformTextWithRules(text: string, rules: LanguageRules): string {
  const hasLetters = Object.values(rules.letterMap).some((v) => v.length > 0);
  const prefix = rules.wordPrefix;
  const suffix = rules.wordSuffix;

  if (!hasLetters && !prefix && !suffix) return text;

  return text
    .split(/(\s+|[.,،؛:!؟()\-·/«»"']+)/)
    .map((token) => {
      if (!token || /^\s+$/.test(token) || /^[.,،؛:!؟()\-·/«»"']+$/.test(token)) {
        return token;
      }
      if (!isArabicWord(token)) return token;

      let mapped = token;
      if (hasLetters) {
        mapped = Array.from(token)
          .map((ch) => {
            const replacement = rules.letterMap[ch];
            return replacement && replacement.length > 0 ? replacement : ch;
          })
          .join('');
      }
      return `${prefix}${mapped}${suffix}`;
    })
    .join('');
}

export function sanitizeLanguagePack(
  raw: Partial<LanguagePack>,
  fallback: LanguagePack
): LanguagePack {
  const cleanName =
    typeof raw.name === 'string' && raw.name.trim().length > 0
      ? raw.name.trim().slice(0, 60)
      : fallback.name.trim().slice(0, 60) || 'لغتي الخاصة';

  const cleanDirection: 'rtl' | 'ltr' = raw.direction === 'ltr' ? 'ltr' : 'rtl';
  const merged: Record<string, string> = { ...DEFAULT_ARABIC_ENTRIES };

  if (raw.entries && typeof raw.entries === 'object') {
    const rawEntries = Object.entries(raw.entries as Record<string, unknown>);
    for (const [key, value] of rawEntries) {
      if (typeof key !== 'string' || key.length === 0 || key.length > 80) continue;
      if (typeof value !== 'string') continue;
      if (
        !(key in merged) &&
        Object.keys(merged).length >= MAX_LANGUAGE_ENTRIES
      ) {
        break;
      }
      merged[key] = value.slice(0, 240);
    }
  }

  return {
    id: fallback.id,
    name: cleanName,
    direction: cleanDirection,
    entries: merged,
    updatedAt: new Date().toISOString(),
  };
}

function buildWordMap(entries: Record<string, string>): Array<{ source: string; target: string }> {
  const pairs: Array<{ source: string; target: string }> = [];

  for (const item of getLexiconItems(entries)) {
    pairs.push({ source: item.source, target: item.target });
  }

  for (const [key, arabicVal] of Object.entries(DEFAULT_ARABIC_ENTRIES)) {
    const customVal = entries[key];
    if (customVal && customVal.trim() && customVal.trim() !== arabicVal.trim()) {
      pairs.push({ source: arabicVal.trim(), target: customVal.trim() });
    }
  }

  return pairs.sort((a, b) => b.source.length - a.source.length);
}

export function translateArabicToCustom(
  text: string,
  entries: Record<string, string>,
  rules?: LanguageRules
): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const pairs = buildWordMap(entries);
  let result = trimmed;

  // Replace longest matching phrases first using safe placeholder tokens
  const placeholders: Array<{ token: string; value: string }> = [];
  for (const pair of pairs) {
    if (!pair.source) continue;
    if (result.includes(pair.source)) {
      const token = `\uE000${placeholders.length}\uE001`;
      placeholders.push({ token, value: pair.target });
      result = result.split(pair.source).join(token);
    }
  }

  if (rules) {
    // Transform only non-placeholder segments
    const parts = result.split(/(\uE000\d+\uE001)/);
    result = parts
      .map((part) => {
        if (/^\uE000\d+\uE001$/.test(part)) return part;
        return transformTextWithRules(part, rules);
      })
      .join('');
  }

  for (const p of placeholders) {
    result = result.split(p.token).join(p.value);
  }

  return result;
}

export function translateCustomToArabic(
  text: string,
  entries: Record<string, string>
): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const pairs = buildWordMap(entries).sort(
    (a, b) => b.target.length - a.target.length
  );
  let result = trimmed;

  const placeholders: Array<{ token: string; value: string }> = [];
  for (const pair of pairs) {
    if (!pair.target) continue;
    if (result.includes(pair.target)) {
      const token = `\uE000${placeholders.length}\uE001`;
      placeholders.push({ token, value: pair.source });
      result = result.split(pair.target).join(token);
    }
  }

  for (const p of placeholders) {
    result = result.split(p.token).join(p.value);
  }

  return result;
}
