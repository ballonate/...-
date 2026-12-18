import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  Copy,
  Download,
  Languages,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_ARABIC_ENTRIES,
  LANGUAGE_KEY_CATALOG,
} from '../data/defaultLanguage';
import { LanguagePack } from '../types/models';
import { makeSafeId } from '../utils/geo';
import {
  ARABIC_LETTERS,
  EMPTY_RULES,
  encodeLexEntry,
  getLexiconItems,
  LANGUAGE_TEMPLATES,
  LanguageRules,
  LanguageTemplate,
  MAX_LANGUAGE_ENTRIES,
  RULE_PRESETS,
  sanitizeLanguagePack,
  transformTextWithRules,
  translateArabicToCustom,
  translateCustomToArabic,
} from '../utils/languageBuilder';

type StudioTab = 'ui' | 'vocab' | 'rules' | 'translator';
type StatusFilter = 'all' | 'modified' | 'default';

interface LanguageEditorProps {
  activeLanguageId: 'ar' | 'custom';
  customPack: LanguagePack;
  onSwitchLanguage: (id: 'ar' | 'custom') => void;
  onUpdateCustomPack: (pack: LanguagePack) => void;
  onSaveCustomPackNow: (pack: LanguagePack) => void;
  onResetCustomPack: () => void;
  onNotifySaved: (message?: string) => void;
  t: (key: string) => string;
}

const SAMPLE_PHRASES = [
  'مرحباً، كيف حال عمر اليوم؟',
  'وقت المذاكرة الآن',
  'أين البطل؟ داخل نطاق الأمان',
  'تم إيقاف الشاشة مؤقتاً',
];

export function LanguageEditor({
  activeLanguageId,
  customPack,
  onSwitchLanguage,
  onUpdateCustomPack,
  onSaveCustomPackNow,
  onResetCustomPack,
  onNotifySaved,
  t,
}: LanguageEditorProps) {
  const [studioTab, setStudioTab] = useState<StudioTab>('ui');
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('الكل');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Custom vocabulary state
  const [newSource, setNewSource] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabError, setVocabError] = useState('');

  // Rule builder state
  const [rules, setRules] = useState<LanguageRules>(EMPTY_RULES);
  const [rulePreviewInput, setRulePreviewInput] = useState(
    'مرحباً، متابعة هادئة لعائلتك'
  );

  // Translator state
  const [translateDir, setTranslateDir] = useState<'toCustom' | 'toArabic'>(
    'toCustom'
  );
  const [translatorInput, setTranslatorInput] = useState(SAMPLE_PHRASES[0]);
  const [applyRulesInTranslator, setApplyRulesInTranslator] = useState(true);
  const [copiedOutput, setCopiedOutput] = useState(false);

  const sections = useMemo(
    () => [
      'الكل',
      ...Array.from(new Set(LANGUAGE_KEY_CATALOG.map((k) => k.section))),
    ],
    []
  );

  const totalEntriesCount = Object.keys(customPack.entries).length;
  const remainingSlots = Math.max(0, MAX_LANGUAGE_ENTRIES - totalEntriesCount);

  const customizedCount = useMemo(
    () =>
      LANGUAGE_KEY_CATALOG.filter(
        (item) =>
          (customPack.entries[item.key] ?? DEFAULT_ARABIC_ENTRIES[item.key]) !==
          DEFAULT_ARABIC_ENTRIES[item.key]
      ).length,
    [customPack.entries]
  );

  const completionPercent = Math.round(
    (customizedCount / LANGUAGE_KEY_CATALOG.length) * 100
  );

  const lexiconItems = useMemo(
    () => getLexiconItems(customPack.entries),
    [customPack.entries]
  );

  const filteredKeys = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LANGUAGE_KEY_CATALOG.filter((item) => {
      const matchSection =
        sectionFilter === 'الكل' || item.section === sectionFilter;
      if (!matchSection) return false;

      const currentVal =
        customPack.entries[item.key] ?? DEFAULT_ARABIC_ENTRIES[item.key];
      const isModified = currentVal !== DEFAULT_ARABIC_ENTRIES[item.key];

      if (statusFilter === 'modified' && !isModified) return false;
      if (statusFilter === 'default' && isModified) return false;

      if (!q) return true;
      const defaultVal = (DEFAULT_ARABIC_ENTRIES[item.key] ?? '').toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        currentVal.toLowerCase().includes(q) ||
        defaultVal.includes(q)
      );
    });
  }, [customPack.entries, search, sectionFilter, statusFilter]);

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    if (!q) return lexiconItems;
    return lexiconItems.filter(
      (item) =>
        item.source.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q)
    );
  }, [lexiconItems, vocabSearch]);

  const hasActiveRules = useMemo(
    () =>
      Boolean(rules.wordPrefix || rules.wordSuffix) ||
      Object.values(rules.letterMap).some((v) => v.length > 0),
    [rules]
  );

  const rulePreviewOutput = useMemo(
    () => transformTextWithRules(rulePreviewInput, rules),
    [rulePreviewInput, rules]
  );

  const translatorOutput = useMemo(() => {
    if (translateDir === 'toCustom') {
      return translateArabicToCustom(
        translatorInput,
        customPack.entries,
        applyRulesInTranslator ? rules : undefined
      );
    }
    return translateCustomToArabic(translatorInput, customPack.entries);
  }, [
    translatorInput,
    translateDir,
    customPack.entries,
    applyRulesInTranslator,
    rules,
  ]);

  const handleEntryChange = (key: string, value: string) => {
    onUpdateCustomPack({
      ...customPack,
      entries: {
        ...customPack.entries,
        [key]: value.slice(0, 240),
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetSingleKey = (key: string) => {
    handleEntryChange(key, DEFAULT_ARABIC_ENTRIES[key] ?? '');
  };

  const handleApplyTemplate = (template: LanguageTemplate) => {
    const nextPack: LanguagePack = {
      ...customPack,
      name: template.name,
      direction: template.direction,
      entries: {
        ...customPack.entries,
        ...template.entries,
      },
      updatedAt: new Date().toISOString(),
    };
    onSaveCustomPackNow(nextPack);
    onSwitchLanguage('custom');
    onNotifySaved(`تم تطبيق قالب «${template.title}» وتفعيل لغتك الخاصة.`);
  };

  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    setVocabError('');
    const source = newSource.trim();
    const target = newTarget.trim();
    if (!source || !target) {
      setVocabError('أدخل الكلمة العربية ومقابلها في لغتك الخاصة.');
      return;
    }
    if (remainingSlots <= 0) {
      setVocabError(
        `وصل القاموس للحد الأقصى (${MAX_LANGUAGE_ENTRIES} مدخلاً). احذف بعض المفردات للإضافة.`
      );
      return;
    }
    const encoded = encodeLexEntry(source, target).slice(0, 240);
    const key = `lex.${makeSafeId('w')}`;
    const nextPack: LanguagePack = {
      ...customPack,
      entries: {
        ...customPack.entries,
        [key]: encoded,
      },
      updatedAt: new Date().toISOString(),
    };
    onSaveCustomPackNow(nextPack);
    setNewSource('');
    setNewTarget('');
    onNotifySaved(`أُضيفت «${source} ← ${target}» إلى قاموسك.`);
  };

  const handleDeleteVocab = (key: string) => {
    const nextEntries = { ...customPack.entries };
    delete nextEntries[key];
    const nextPack: LanguagePack = {
      ...customPack,
      entries: nextEntries,
      updatedAt: new Date().toISOString(),
    };
    onSaveCustomPackNow(nextPack);
  };

  const handleUpdateLetterRule = (letter: string, value: string) => {
    setRules((prev) => ({
      ...prev,
      letterMap: {
        ...prev.letterMap,
        [letter]: value.slice(0, 3),
      },
    }));
  };

  const handleApplyRulesToUI = () => {
    if (!hasActiveRules) return;
    const nextEntries = { ...customPack.entries };
    for (const item of LANGUAGE_KEY_CATALOG) {
      nextEntries[item.key] = transformTextWithRules(
        DEFAULT_ARABIC_ENTRIES[item.key] ?? '',
        rules
      ).slice(0, 240);
    }
    const nextPack: LanguagePack = {
      ...customPack,
      entries: nextEntries,
      updatedAt: new Date().toISOString(),
    };
    onSaveCustomPackNow(nextPack);
    onSwitchLanguage('custom');
    onNotifySaved('طُبقت قواعد التكوين على جميع عبارات الواجهة.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(customPack, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${customPack.name.trim() || 'custom-language'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<LanguagePack>;
        if (!parsed.entries || typeof parsed.entries !== 'object') {
          setImportError('ملف JSON غير صالح: يجب أن يحتوي على حقل entries.');
          return;
        }
        const safePack = sanitizeLanguagePack(parsed, customPack);
        onSaveCustomPackNow(safePack);
        onSwitchLanguage('custom');
        onNotifySaved(`تم استيراد قاموس «${safePack.name}» بنجاح.`);
      } catch {
        setImportError('تعذر قراءة ملف JSON، تأكد من صحة التنسيق.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyTranslation = async () => {
    if (!translatorOutput) return;
    try {
      await navigator.clipboard.writeText(translatorOutput);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted frames
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Live Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2F2118]">{t('lang.title')}</h1>
          <p className="text-sm text-[#6F5A49] mt-1 max-w-2xl leading-relaxed">
            {t('lang.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl self-start">
          <button
            type="button"
            onClick={() => onSwitchLanguage('ar')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeLanguageId === 'ar'
                ? 'bg-white text-[#2F2118]'
                : 'text-[#5C4738] hover:text-[#2F2118]'
            }`}
          >
            {t('lang.activeArabic')}
          </button>
          <button
            type="button"
            onClick={() => onSwitchLanguage('custom')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeLanguageId === 'custom'
                ? 'bg-white text-[#2F2118]'
                : 'text-[#5C4738] hover:text-[#2F2118]'
            }`}
          >
            {t('lang.activeCustom')}
          </button>
        </div>
      </div>

      {/* Pack Settings & Progress Card */}
      <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-[#6F5A49]">
              {t('lang.packNameLabel')}
            </label>
            <input
              type="text"
              value={customPack.name}
              onChange={(e) =>
                onUpdateCustomPack({
                  ...customPack,
                  name: e.target.value.slice(0, 60),
                  updatedAt: new Date().toISOString(),
                })
              }
              placeholder="مثال: لغة عائلتنا"
              className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label className="text-xs font-medium text-[#6F5A49]">
              {t('lang.directionLabel')}
            </label>
            <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl">
              <button
                type="button"
                onClick={() =>
                  onUpdateCustomPack({
                    ...customPack,
                    direction: 'rtl',
                    updatedAt: new Date().toISOString(),
                  })
                }
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  customPack.direction === 'rtl'
                    ? 'bg-white text-[#2F2118]'
                    : 'text-[#5C4738]'
                }`}
              >
                RTL
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateCustomPack({
                    ...customPack,
                    direction: 'ltr',
                    updatedAt: new Date().toISOString(),
                  })
                }
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  customPack.direction === 'ltr'
                    ? 'bg-white text-[#2F2118]'
                    : 'text-[#5C4738]'
                }`}
              >
                LTR
              </button>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                onSaveCustomPackNow(customPack);
                onNotifySaved();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('lang.saveBtn')}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('lang.exportBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t('lang.importBtn')}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 pt-3 border-t border-[#E4DACB]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F5A49]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              <span>
                الواجهة المخصّصة:{' '}
                <strong className="text-[#2F2118]">
                  {customizedCount} / {LANGUAGE_KEY_CATALOG.length}
                </strong>{' '}
                ({completionPercent}%)
              </span>
              <span>
                المفردات الخاصة:{' '}
                <strong className="text-[#2F2118]">{lexiconItems.length}</strong>
              </span>
              <span>
                السعة:{' '}
                <strong className="text-[#2F2118]">
                  {totalEntriesCount} / {MAX_LANGUAGE_ENTRIES}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setRules(EMPTY_RULES);
                onResetCustomPack();
              }}
              className="inline-flex items-center gap-1 text-[#EA4335] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('lang.resetBtn')}</span>
            </button>
          </div>
          <div className="h-2 rounded-full bg-[#EBE2D4] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#34A853] transition-all duration-300"
              style={{ width: `${Math.min(100, completionPercent)}%` }}
            />
          </div>
        </div>

        {importError && (
          <p className="text-xs text-[#EA4335]">{importError}</p>
        )}
      </section>

      {/* Builder Studio Sub-Navigation */}
      <nav className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl overflow-x-auto">
        {(
          [
            {
              id: 'ui',
              label: 'قاموس الواجهة',
              icon: Languages,
              count: `${customizedCount}/${LANGUAGE_KEY_CATALOG.length}`,
            },
            {
              id: 'vocab',
              label: 'المفردات الخاصة',
              icon: BookOpen,
              count: String(lexiconItems.length),
            },
            {
              id: 'rules',
              label: 'قواعد التكوين',
              icon: Wand2,
              count: hasActiveRules ? 'نشطة' : '',
            },
            {
              id: 'translator',
              label: 'المترجم الفوري',
              icon: ArrowLeftRight,
              count: '',
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStudioTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#2F2118]'
                  : 'text-[#5C4738] hover:text-[#2F2118]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count && (
                <span className="text-[11px] font-code text-[#8A7562]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: UI Dictionary + Starter Templates */}
      {studioTab === 'ui' && (
        <div className="space-y-5">
          {/* Starter Templates */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4A3525]">
              <Sparkles className="w-3.5 h-3.5 text-[#FBBC05]" />
              <span>قوالب بداية سريعة (قابلة للتعديل الكامل)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {LANGUAGE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  className="text-start bg-white border border-[#E4DACB] hover:border-[#7A5638] rounded-2xl p-4 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#2F2118]">
                      {tpl.title}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: tpl.accentHex }}
                    />
                  </div>
                  <p className="text-xs text-[#6F5A49] mt-1.5 leading-relaxed">
                    {tpl.description}
                  </p>
                  <div className="text-[11px] font-medium text-[#7A5638] mt-3 group-hover:underline">
                    تطبيق القالب ←
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Filter & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#EBE2D4] rounded-xl overflow-x-auto max-w-full">
                {sections.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectionFilter(sec)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      sectionFilter === sec
                        ? 'bg-white text-[#2F2118]'
                        : 'text-[#5C4738] hover:text-[#2F2118]'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#F3EDE3] border border-[#E4DACB] rounded-xl">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'modified', label: 'المعدّلة' },
                    { id: 'default', label: 'المتبقية' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      statusFilter === opt.id
                        ? 'bg-white text-[#2F2118]'
                        : 'text-[#6F5A49] hover:text-[#2F2118]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 text-[#6F5A49] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث في القاموس..."
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#D8CBB8] bg-white text-sm text-[#2F2118] placeholder:text-[#968372]"
              />
            </div>
          </div>

          {/* Dictionary Table */}
          <section className="bg-white border border-[#E4DACB] rounded-2xl overflow-hidden">
            {filteredKeys.length === 0 ? (
              <div className="py-12 px-4 text-center text-sm text-[#6F5A49]">
                لا توجد عبارات مطابقة للتصفية الحالية.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E4DACB] bg-[#F3EDE3]/60 text-xs text-[#6F5A49]">
                      <th className="py-3 px-4 text-start font-medium">العنصر</th>
                      <th className="py-3 px-4 text-start font-medium">
                        النص العربي المرجعي
                      </th>
                      <th className="py-3 px-4 text-start font-medium">
                        مقابل لغتك الخاصة
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DACB]">
                    {filteredKeys.map((item) => {
                      const value =
                        customPack.entries[item.key] ??
                        DEFAULT_ARABIC_ENTRIES[item.key];
                      const isModified =
                        value !== DEFAULT_ARABIC_ENTRIES[item.key];
                      return (
                        <tr key={item.key} className="hover:bg-[#FAF7F2]/50">
                          <td className="py-3 px-4 align-middle whitespace-nowrap">
                            <div className="text-xs font-semibold text-[#2F2118]">
                              {item.label}
                            </div>
                            <div className="text-[10px] font-code text-[#8A7562] mt-0.5">
                              {item.key}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#6F5A49] align-middle max-w-xs">
                            {DEFAULT_ARABIC_ENTRIES[item.key]}
                          </td>
                          <td className="py-2.5 px-4 align-middle min-w-[260px]">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={value}
                                onChange={(e) => {
                                  handleEntryChange(item.key, e.target.value);
                                  if (activeLanguageId !== 'custom') {
                                    onSwitchLanguage('custom');
                                  }
                                }}
                                className={`w-full px-3 py-1.5 rounded-lg border text-sm text-[#2F2118] bg-[#FAF7F2] ${
                                  isModified
                                    ? 'border-[#34A853]'
                                    : 'border-[#D8CBB8]'
                                }`}
                              />
                              {isModified && (
                                <button
                                  type="button"
                                  onClick={() => handleResetSingleKey(item.key)}
                                  className="p-1.5 rounded-lg text-[#6F5A49] hover:text-[#2F2118] hover:bg-[#EBE2D4] cursor-pointer shrink-0"
                                  title="استعادة العبارة الأصلية"
                                  aria-label="استعادة العبارة الأصلية"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Custom Vocabulary Builder */}
      {studioTab === 'vocab' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#2F2118]">
                  أضف مفردات وعبارات جديدة إلى لغتك
                </h2>
                <p className="text-xs text-[#6F5A49] mt-0.5">
                  تُحفظ هذه الكلمات مع القاموس السحابي وتُستخدم فوراً داخل المترجم
                  الفوري.
                </p>
              </div>
              <span className="text-xs text-[#6F5A49] tabular-nums">
                المتبقي من السعة: {remainingSlots} مدخل
              </span>
            </div>

            <form
              onSubmit={handleAddVocab}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-5 space-y-1.5">
                <label className="text-xs font-medium text-[#6F5A49]">
                  الكلمة أو العبارة بالعربية
                </label>
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  placeholder="مثال: مرحباً"
                  maxLength={90}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
              <div className="md:col-span-5 space-y-1.5">
                <label className="text-xs font-medium text-[#6F5A49]">
                  مقابلها بلغتك الخاصة
                </label>
                <input
                  type="text"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder="مثال: مياوا"
                  maxLength={90}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة</span>
                </button>
              </div>
            </form>

            {vocabError && (
              <p className="text-xs text-[#EA4335]">{vocabError}</p>
            )}
          </section>

          <section className="bg-white border border-[#E4DACB] rounded-2xl overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-[#E4DACB]">
              <div className="text-sm font-bold text-[#2F2118] tabular-nums">
                مفرداتك المحفوظة ({lexiconItems.length})
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#6F5A49] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="search"
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  placeholder="ابحث في مفرداتك..."
                  className="w-full ps-9 pe-3 py-1.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
            </div>

            {filteredVocab.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-2">
                <p className="text-sm font-medium text-[#2F2118]">
                  لا توجد مفردات مضافة بعد
                </p>
                <p className="text-xs text-[#6F5A49]">
                  ابدأ بإضافة أول كلمة خاصة بك من النموذج أعلاه مثل: «البيت»،
                  «المدرسة»، «وقت النوم».
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4DACB]">
                {filteredVocab.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF7F2]/60"
                  >
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <span className="text-sm text-[#6F5A49]">
                        {item.source}
                      </span>
                      <span className="text-[#B8A590]">←</span>
                      <span className="text-sm font-bold text-[#2F2118]">
                        {item.target}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVocab(item.key)}
                      className="inline-flex items-center gap-1 text-xs text-[#EA4335] hover:underline cursor-pointer self-start sm:self-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Construction Rules & Alphabet Lab */}
      {studioTab === 'rules' && (
        <div className="space-y-5">
          {/* Presets */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {RULE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setRules(preset.rules)}
                className="text-start bg-white border border-[#E4DACB] hover:border-[#7A5638] rounded-2xl p-4 transition-colors cursor-pointer"
              >
                <div className="text-sm font-bold text-[#2F2118]">
                  {preset.title}
                </div>
                <p className="text-xs text-[#6F5A49] mt-1 leading-relaxed">
                  {preset.description}
                </p>
              </button>
            ))}
          </section>

          {/* Affix Rules & Live Preview */}
          <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#6F5A49]">
                  بادئة تُضاف لبداية كل كلمة (اختياري)
                </label>
                <input
                  type="text"
                  value={rules.wordPrefix}
                  onChange={(e) =>
                    setRules((prev) => ({
                      ...prev,
                      wordPrefix: e.target.value.slice(0, 6),
                    }))
                  }
                  placeholder="مثال: مي"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#6F5A49]">
                  لاحقة تُضاف لنهاية كل كلمة (اختياري)
                </label>
                <input
                  type="text"
                  value={rules.wordSuffix}
                  onChange={(e) =>
                    setRules((prev) => ({
                      ...prev,
                      wordSuffix: e.target.value.slice(0, 6),
                    }))
                  }
                  placeholder="مثال: و"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
            </div>

            {/* Letter Substitution Grid */}
            <div className="space-y-2.5 pt-3 border-t border-[#E4DACB]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#4A3525]">
                  خريطة استبدال الحروف (اترك الخانة فارغة لإبقاء الحرف كما هو)
                </span>
                <button
                  type="button"
                  onClick={() => setRules(EMPTY_RULES)}
                  className="text-xs text-[#6F5A49] hover:text-[#EA4335] cursor-pointer"
                >
                  مسح القواعد
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-14 gap-2">
                {ARABIC_LETTERS.map((letter) => {
                  const mapped = rules.letterMap[letter] ?? '';
                  return (
                    <div
                      key={letter}
                      className={`flex flex-col items-center p-2 rounded-xl border ${
                        mapped
                          ? 'bg-[#FFF8E6] border-[#FBBC05]'
                          : 'bg-[#FAF7F2] border-[#E4DACB]'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#2F2118] mb-1">
                        {letter}
                      </span>
                      <input
                        type="text"
                        value={mapped}
                        onChange={(e) =>
                          handleUpdateLetterRule(letter, e.target.value)
                        }
                        placeholder={letter}
                        maxLength={3}
                        aria-label={`استبدال حرف ${letter}`}
                        className="w-full text-center text-xs py-1 rounded-lg border border-[#D8CBB8] bg-white text-[#2F2118]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Preview + Apply Action */}
            <div className="pt-4 border-t border-[#E4DACB] grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5 space-y-1.5">
                <label className="text-xs font-medium text-[#6F5A49]">
                  جملة اختبار القواعد
                </label>
                <input
                  type="text"
                  value={rulePreviewInput}
                  onChange={(e) => setRulePreviewInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118]"
                />
              </div>
              <div className="lg:col-span-4 space-y-1.5">
                <div className="text-xs font-medium text-[#6F5A49]">
                  النتيجة الفورية
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#E4DACB] text-sm font-bold text-[#2F2118] min-h-[42px]">
                  {rulePreviewOutput}
                </div>
              </div>
              <div className="lg:col-span-3">
                <button
                  type="button"
                  disabled={!hasActiveRules}
                  onClick={handleApplyRulesToUI}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>تطبيق على الواجهة</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Live Two-Way Translator */}
      {studioTab === 'translator' && (
        <section className="bg-white border border-[#E4DACB] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#2F2118]">
                جرّب لغتك الجديدة فوراً
              </h2>
              <p className="text-xs text-[#6F5A49] mt-0.5">
                يعتمد المترجم على مفرداتك الخاصة وعبارات الواجهة المعدّلة
                {hasActiveRules && translateDir === 'toCustom'
                  ? ' مع قواعد التكوين النشطة.'
                  : '.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTranslateDir((prev) =>
                  prev === 'toCustom' ? 'toArabic' : 'toCustom'
                );
                setTranslatorInput(translatorOutput);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[#D8CBB8] text-[#4A3525] hover:bg-[#F3EDE3] transition-colors cursor-pointer self-start whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>
                {translateDir === 'toCustom'
                  ? 'العربية ← لغتك الخاصة'
                  : 'لغتك الخاصة ← العربية'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#6F5A49]">
                {translateDir === 'toCustom' ? 'النص العربي' : 'نص بلغتك الخاصة'}
              </label>
              <textarea
                rows={4}
                value={translatorInput}
                onChange={(e) => setTranslatorInput(e.target.value)}
                placeholder="اكتب جملة هنا لاختبار الترجمة..."
                className="w-full px-4 py-3 rounded-2xl border border-[#D8CBB8] bg-[#FAF7F2] text-sm text-[#2F2118] resize-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[#6F5A49]">
                  {translateDir === 'toCustom'
                    ? 'الترجمة بلغتك الخاصة'
                    : 'الترجمة إلى العربية'}
                </label>
                <button
                  type="button"
                  onClick={handleCopyTranslation}
                  className="inline-flex items-center gap-1 text-xs text-[#7A5638] hover:underline cursor-pointer"
                >
                  {copiedOutput ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#34A853]" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
              <div
                dir={
                  translateDir === 'toCustom' ? customPack.direction : 'rtl'
                }
                className="w-full min-h-[112px] px-4 py-3 rounded-2xl border border-[#E4DACB] bg-[#F3EDE3]/70 text-sm font-semibold text-[#2F2118] leading-relaxed"
              >
                {translatorOutput || 'ستظهر الترجمة هنا مباشرة...'}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E4DACB]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#6F5A49]">أمثلة سريعة:</span>
              {SAMPLE_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    setTranslateDir('toCustom');
                    setTranslatorInput(phrase);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E4DACB] hover:border-[#7A5638] text-[11px] text-[#4A3525] cursor-pointer"
                >
                  {phrase}
                </button>
              ))}
            </div>

            {translateDir === 'toCustom' && (
              <label className="inline-flex items-center gap-2 text-xs text-[#4A3525] cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={applyRulesInTranslator}
                  onChange={(e) => setApplyRulesInTranslator(e.target.checked)}
                  className="accent-[#4A3525]"
                />
                <span>تطبيق قواعد التكوين تلقائياً</span>
              </label>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
