import { LanguagePack } from '../types/models';

export interface LanguageKeyMeta {
  key: string;
  section: string;
  label: string;
}

export const LANGUAGE_KEY_CATALOG: LanguageKeyMeta[] = [
  // Brand & Header
  { key: 'brand.name', section: 'الهوية', label: 'اسم التطبيق' },
  { key: 'brand.tagline', section: 'الهوية', label: 'الوصف المختصر' },
  { key: 'action.childPreview', section: 'الهوية', label: 'زر معاينة جهاز الطفل' },
  { key: 'action.signIn', section: 'الهوية', label: 'زر تسجيل الدخول' },
  { key: 'action.signOut', section: 'الهوية', label: 'زر تسجيل الخروج' },
  { key: 'mode.localLabel', section: 'الهوية', label: 'حالة الحفظ المحلي' },
  { key: 'mode.cloudLabel', section: 'الهوية', label: 'حالة المزامنة السحابية' },

  // Navigation
  { key: 'nav.overview', section: 'القائمة', label: 'لوحة الأب' },
  { key: 'nav.pairing', section: 'القائمة', label: 'ربط الأجهزة' },
  { key: 'nav.screen', section: 'القائمة', label: 'الشاشة' },
  { key: 'nav.apps', section: 'القائمة', label: 'التطبيقات' },
  { key: 'nav.location', section: 'القائمة', label: 'المسافة والموقع' },
  { key: 'nav.alerts', section: 'القائمة', label: 'التنبيهات' },
  { key: 'nav.language', section: 'القائمة', label: 'اللغة الخاصة' },

  // Overview
  { key: 'overview.greeting', section: 'اللوحة', label: 'رسالة الترحيب' },
  { key: 'overview.subtitle', section: 'اللوحة', label: 'العنوان الفرعي' },
  { key: 'overview.kpiDevices', section: 'اللوحة', label: 'مؤشر الأجهزة' },
  { key: 'overview.kpiScreenTime', section: 'اللوحة', label: 'مؤشر وقت الشاشة' },
  { key: 'overview.kpiDistance', section: 'اللوحة', label: 'مؤشر البُعد الحالي' },
  { key: 'overview.kpiAlerts', section: 'اللوحة', label: 'مؤشر التنبيهات' },
  { key: 'overview.usageChartTitle', section: 'اللوحة', label: 'عنوان رسم الاستخدام' },
  { key: 'overview.recentAlerts', section: 'اللوحة', label: 'عنوان آخر التنبيهات' },
  { key: 'overview.pauseScreen', section: 'اللوحة', label: 'زر إيقاف الشاشة' },
  { key: 'overview.resumeScreen', section: 'اللوحة', label: 'زر استئناف الشاشة' },
  { key: 'overview.pendingNotice', section: 'اللوحة', label: 'تنبيه طلب اقتران معلق' },

  // Pairing
  { key: 'pairing.title', section: 'الاقتران', label: 'عنوان القسم' },
  { key: 'pairing.subtitle', section: 'الاقتران', label: 'وصف الاقتران' },
  { key: 'pairing.generateBtn', section: 'الاقتران', label: 'زر توليد رمز جديد' },
  { key: 'pairing.copyBtn', section: 'الاقتران', label: 'زر نسخ الرمز' },
  { key: 'pairing.copied', section: 'الاقتران', label: 'رسالة تم النسخ' },
  { key: 'pairing.requestsTitle', section: 'الاقتران', label: 'عنوان طلبات الموافقة' },
  { key: 'pairing.approveBtn', section: 'الاقتران', label: 'زر الموافقة' },
  { key: 'pairing.rejectBtn', section: 'الاقتران', label: 'زر الرفض' },
  { key: 'pairing.linkedTitle', section: 'الاقتران', label: 'عنوان الأجهزة المرتبطة' },
  { key: 'pairing.unlinkBtn', section: 'الاقتران', label: 'زر فصل الجهاز' },

  // Screen Monitor
  { key: 'screen.title', section: 'الشاشة', label: 'عنوان القسم' },
  { key: 'screen.modeLive', section: 'الشاشة', label: 'تبويب العرض المباشر' },
  { key: 'screen.modeIndirect', section: 'الشاشة', label: 'تبويب العرض غير المباشر' },
  { key: 'screen.modeOff', section: 'الشاشة', label: 'تبويب إيقاف العرض' },
  { key: 'screen.captureBtn', section: 'الشاشة', label: 'زر التقاط لقطة' },
  { key: 'screen.sendMessageLabel', section: 'الشاشة', label: 'تسمية رسالة للطفل' },
  { key: 'screen.sendMessageBtn', section: 'الشاشة', label: 'زر إرسال الرسالة' },
  { key: 'screen.realShareBtn', section: 'الشاشة', label: 'زر مشاركة شاشة المتصفح' },
  { key: 'screen.snapshotsTitle', section: 'الشاشة', label: 'عنوان سجل اللقطات' },

  // Apps Control
  { key: 'apps.title', section: 'التطبيقات', label: 'عنوان القسم' },
  { key: 'apps.searchPlaceholder', section: 'التطبيقات', label: 'نص البحث' },
  { key: 'apps.presetStudy', section: 'التطبيقات', label: 'زر وضع المذاكرة' },
  { key: 'apps.presetBedtime', section: 'التطبيقات', label: 'زر وقت النوم' },
  { key: 'apps.presetOpenAll', section: 'التطبيقات', label: 'زر فتح الكل' },
  { key: 'apps.lockedLabel', section: 'التطبيقات', label: 'حالة مغلق' },
  { key: 'apps.openLabel', section: 'التطبيقات', label: 'حالة متاح' },
  { key: 'apps.limitLabel', section: 'التطبيقات', label: 'تسمية الحد اليومي' },
  { key: 'apps.usedLabel', section: 'التطبيقات', label: 'تسمية المستخدم اليوم' },

  // Location & Distance
  { key: 'location.title', section: 'الموقع', label: 'عنوان القسم' },
  { key: 'location.distanceHeading', section: 'الموقع', label: 'عنوان البُعد الحالي' },
  { key: 'location.parentLabel', section: 'الموقع', label: 'تسمية موقع الأب' },
  { key: 'location.childLabel', section: 'الموقع', label: 'تسمية موقع الطفل' },
  { key: 'location.insideSafe', section: 'الموقع', label: 'داخل نطاق الأمان' },
  { key: 'location.outsideSafe', section: 'الموقع', label: 'خارج نطاق الأمان' },
  { key: 'location.safeRadiusLabel', section: 'الموقع', label: 'نصف قطر الأمان' },
  { key: 'location.unitMeter', section: 'الموقع', label: 'وحدة المتر' },
  { key: 'location.unitKm', section: 'الموقع', label: 'وحدة الكيلومتر' },
  { key: 'location.useMyGps', section: 'الموقع', label: 'زر تحديث موقع الأب' },
  { key: 'location.timelineTitle', section: 'الموقع', label: 'عنوان سجل التنقلات' },

  // Alerts
  { key: 'alerts.title', section: 'التنبيهات', label: 'عنوان القسم' },
  { key: 'alerts.markAllRead', section: 'التنبيهات', label: 'زر تعليم الكل كمقروء' },
  { key: 'alerts.clearAll', section: 'التنبيهات', label: 'زر مسح السجل' },
  { key: 'alerts.testAlert', section: 'التنبيهات', label: 'زر تجربة تنبيه' },
  { key: 'alerts.empty', section: 'التنبيهات', label: 'رسالة عدم وجود تنبيهات' },

  // Language Editor
  { key: 'lang.title', section: 'اللغة', label: 'عنوان محرر اللغة' },
  { key: 'lang.subtitle', section: 'اللغة', label: 'وصف المحرر' },
  { key: 'lang.activeArabic', section: 'اللغة', label: 'زر تفعيل العربية' },
  { key: 'lang.activeCustom', section: 'اللغة', label: 'زر تفعيل لغتك الخاصة' },
  { key: 'lang.saveBtn', section: 'اللغة', label: 'زر حفظ القاموس' },
  { key: 'lang.resetBtn', section: 'اللغة', label: 'زر استعادة الافتراضي' },
  { key: 'lang.exportBtn', section: 'اللغة', label: 'زر تصدير ملف' },
  { key: 'lang.importBtn', section: 'اللغة', label: 'زر استيراد ملف' },
  { key: 'lang.directionLabel', section: 'اللغة', label: 'اتجاه الكتابة' },
  { key: 'lang.packNameLabel', section: 'اللغة', label: 'اسم لغتك الخاصة' },
];

export const DEFAULT_ARABIC_ENTRIES: Record<string, string> = {
  'brand.name': 'قطّي الحارس',
  'brand.tagline': 'لوحة التحكم الأبوية الذكية',
  'action.childPreview': 'معاينة جهاز الطفل',
  'action.signIn': 'دخول بحساب Google',
  'action.signOut': 'خروج',
  'mode.localLabel': 'وضع محلي محفوظ',
  'mode.cloudLabel': 'متصل بالسحابة',

  'nav.overview': 'لوحة الأب',
  'nav.pairing': 'ربط الأجهزة',
  'nav.screen': 'الشاشة',
  'nav.apps': 'التطبيقات',
  'nav.location': 'المسافة والموقع',
  'nav.alerts': 'التنبيهات',
  'nav.language': 'اللغة الخاصة',

  'overview.greeting': 'مرحباً، متابعة هادئة لعائلتك',
  'overview.subtitle': 'تحكم سلس في الأجهزة المرتبطة، وأوقات التطبيقات، والمسافة الحالية مع تنبيهات فورية.',
  'overview.kpiDevices': 'الأجهزة المتصلة',
  'overview.kpiScreenTime': 'وقت الاستخدام اليوم',
  'overview.kpiDistance': 'البُعد الحالي عنك',
  'overview.kpiAlerts': 'تنبيهات غير مقروءة',
  'overview.usageChartTitle': 'الوقت المقضي على التطبيقات اليوم',
  'overview.recentAlerts': 'أحدث التنبيهات الفورية',
  'overview.pauseScreen': 'إيقاف الشاشة مؤقتاً',
  'overview.resumeScreen': 'استئناف الشاشة',
  'overview.pendingNotice': 'يوجد طلب اقتران ينتظر موافقتك',

  'pairing.title': 'الاقتران الآمن والموافقة الأبوية',
  'pairing.subtitle': 'ولّد رمزاً خاصاً من 6 أرقام وأرسله إلى جهاز الطفل، ولا يبدأ أي تحكم قبل موافقتك الصريحة.',
  'pairing.generateBtn': 'توليد رمز جديد',
  'pairing.copyBtn': 'نسخ الرمز',
  'pairing.copied': 'تم نسخ الرمز',
  'pairing.requestsTitle': 'طلبات بانتظار الموافقة',
  'pairing.approveBtn': 'موافقة',
  'pairing.rejectBtn': 'رفض',
  'pairing.linkedTitle': 'الأجهزة المرتبطة حالياً',
  'pairing.unlinkBtn': 'فصل الجهاز',

  'screen.title': 'مراقبة الشاشة المباشرة وغير المباشرة',
  'screen.modeLive': 'عرض مباشر',
  'screen.modeIndirect': 'عرض غير مباشر',
  'screen.modeOff': 'إيقاف العرض',
  'screen.captureBtn': 'التقاط لقطة الآن',
  'screen.sendMessageLabel': 'أرسل رسالة لطيفة تظهر على جهاز الطفل',
  'screen.sendMessageBtn': 'إرسال الرسالة',
  'screen.realShareBtn': 'مشاركة شاشة المتصفح',
  'screen.snapshotsTitle': 'سجل اللقطات الدورية',

  'apps.title': 'التطبيقات والمؤقتات اليومية',
  'apps.searchPlaceholder': 'ابحث عن تطبيق...',
  'apps.presetStudy': 'وضع المذاكرة',
  'apps.presetBedtime': 'وقت النوم',
  'apps.presetOpenAll': 'إتاحة الكل',
  'apps.lockedLabel': 'مغلق',
  'apps.openLabel': 'متاح',
  'apps.limitLabel': 'الحد اليومي',
  'apps.usedLabel': 'المستخدم اليوم',

  'location.title': 'الموقع والمسافة ووقت التطبيقات',
  'location.distanceHeading': 'البُعد الحالي بينك وبين الطفل',
  'location.parentLabel': 'موقعك (الأب)',
  'location.childLabel': 'موقع الطفل',
  'location.insideSafe': 'داخل نطاق الأمان',
  'location.outsideSafe': 'خارج نطاق الأمان',
  'location.safeRadiusLabel': 'نطاق الأمان',
  'location.unitMeter': 'متر',
  'location.unitKm': 'كم',
  'location.useMyGps': 'تحديث موقعي الفعلي',
  'location.timelineTitle': 'سجل التنقلات اليوم',

  'alerts.title': 'مركز التنبيهات الفورية',
  'alerts.markAllRead': 'تعليم الكل كمقروء',
  'alerts.clearAll': 'مسح السجل',
  'alerts.testAlert': 'تجربة تنبيه فوري',
  'alerts.empty': 'لا توجد تنبيهات مطابقة حالياً.',

  'lang.title': 'محرر لغتك الخاصة',
  'lang.subtitle': 'عدّل أي كلمة أو عنوان في الواجهة ليتحول التطبيق فوراً إلى لغتك الخاصة، مع إمكانية الحفظ والتصدير.',
  'lang.activeArabic': 'العربية (الافتراضية)',
  'lang.activeCustom': 'لغتك الخاصة',
  'lang.saveBtn': 'حفظ التغييرات',
  'lang.resetBtn': 'استعادة الافتراضي',
  'lang.exportBtn': 'تصدير JSON',
  'lang.importBtn': 'استيراد JSON',
  'lang.directionLabel': 'اتجاه الواجهة',
  'lang.packNameLabel': 'اسم اللغة',
};

export const DEFAULT_CUSTOM_PACK: LanguagePack = {
  id: 'custom_1',
  name: 'لغتي الخاصة (مسودة)',
  direction: 'rtl',
  entries: { ...DEFAULT_ARABIC_ENTRIES },
  updatedAt: new Date().toISOString(),
};
