import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  EyeOff,
  FileCode2,
  FileUp,
  Layers,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang } from '../data/i18n';
import {
  parseAndValidateTemplateJson,
  type CivicPulseTemplateExportOptions,
  type CivicPulseTemplateImportOptions,
} from '../utils/templateConfig';

const BUILT_IN_SECTION_LABELS: Record<string, { mn: string; en: string }> = {
  hero: { mn: 'Нүүр (Hero)', en: 'Hero' },
  stats: { mn: 'Тоон үзүүлэлт', en: 'Impact Stats' },
  projects: { mn: 'Хөтөлбөр, төсөл', en: 'Projects' },
  partners: { mn: 'Түншлэл', en: 'Partners' },
  news: { mn: 'Мэдээ, нийтлэл', en: 'News & Updates' },
  reports: { mn: 'Тайлан, баримт', en: 'Reports' },
  faq: { mn: 'Түгээмэл асуулт (FAQ)', en: 'FAQ Accordion' },
  engage: { mn: 'Хамтрах / Холбогдох', en: 'Engagement Hub' },
};

const BLOCK_TYPE_LABELS: Record<string, { mn: string; en: string }> = {
  banner: { mn: 'Зарлалын баннер', en: 'Banner CTA' },
  split_feature: { mn: 'Зураг + Текст', en: 'Split Feature' },
  quote: { mn: 'Онцлох ишлэл', en: 'Quote Block' },
  highlights: { mn: '3 Онцлох карт', en: '3-Card Highlights' },
  faq: { mn: 'Асуулт / Хариулт', en: 'FAQ Block' },
};

function slugifyFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'civicpulse-template';
}

export const AdminTemplateExport: React.FC = () => {
  const {
    lang,
    siteSettings,
    siteDesign,
    customSections,
    stats,
    projects,
    partners,
    news,
    reports,
    faqs,
    exportTemplateConfigJson,
    importTemplateConfig,
    pushToast,
  } = useAppData();

  const isMn = lang === 'mn';
  const [activeMode, setActiveMode] = useState<'export' | 'import'>('export');

  // Export configuration state
  const [templateName, setTemplateName] = useState(
    `${siteSettings.orgNameEn || 'CivicPulse'} Template`
  );
  const [includeBrandCopy, setIncludeBrandCopy] = useState(true);
  const [stripPrivateFields, setStripPrivateFields] = useState(true);
  const [includeSeo, setIncludeSeo] = useState(true);
  const [includeStarterContent, setIncludeStarterContent] = useState(false);
  const [showJsonPreview, setShowJsonPreview] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);

  // Import state
  const [rawImportText, setRawImportText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [lastImportSuccess, setLastImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [importOptions, setImportOptions] = useState<CivicPulseTemplateImportOptions>({
    applyStyles: true,
    applyStructure: true,
    importCustomSections: true,
    replaceExistingCustomSections: false,
    applyBrandCopy: false,
    applySeo: false,
    importStarterContent: false,
  });

  const exportOptions: CivicPulseTemplateExportOptions = useMemo(
    () => ({
      templateName,
      includeBrandCopy,
      stripPrivateFields,
      includeSeo,
      includeStarterContent,
    }),
    [templateName, includeBrandCopy, stripPrivateFields, includeSeo, includeStarterContent]
  );

  const generatedJson = useMemo(
    () => exportTemplateConfigJson(exportOptions),
    [exportTemplateConfigJson, exportOptions]
  );

  const jsonSizeKb = useMemo(() => {
    const bytes = new Blob([generatedJson]).size;
    return Math.max(0.1, Math.round((bytes / 1024) * 10) / 10);
  }, [generatedJson]);

  const starterContentCount =
    stats.length + projects.length + partners.length + news.length + reports.length + faqs.length;

  const parsedImport = useMemo(() => {
    if (!rawImportText.trim()) return null;
    return parseAndValidateTemplateJson(rawImportText);
  }, [rawImportText]);

  // Auto-align optional import toggles when a valid new JSON is loaded
  useEffect(() => {
    if (!parsedImport || !parsedImport.ok) return;
    const { includes } = parsedImport.config.meta;
    setImportOptions((prev) => ({
      ...prev,
      applyStyles: includes.styles,
      applyStructure: includes.structure,
      importCustomSections: includes.customSections,
      applyBrandCopy: includes.brandCopy && prev.applyBrandCopy,
      applySeo: includes.seo && prev.applySeo,
      importStarterContent: includes.starterContent && prev.importStarterContent,
    }));
  }, [parsedImport]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(generatedJson);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
      pushToast(
        isMn ? 'Загварын JSON код хуулагдлаа.' : 'Template JSON copied to clipboard.',
        'success'
      );
    } catch {
      pushToast(
        isMn ? 'Хуулж чадсангүй. Файлаар татаж авна уу.' : 'Could not copy. Use Download JSON instead.',
        'error'
      );
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([generatedJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `${slugifyFilename(templateName)}-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast(
      isMn ? 'Загварын JSON файл татагдлаа.' : 'Template JSON snapshot downloaded.',
      'success'
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      pushToast(
        isMn ? 'JSON файл 4MB-аас бага байх ёстой.' : 'JSON file must be smaller than 4MB.',
        'error'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImportText(reader.result);
        setUploadedFileName(file.name);
        setLastImportSuccess(null);
      }
    };
    reader.onerror = () => {
      pushToast(isMn ? 'Файлыг уншиж чадсангүй.' : 'Failed to read the selected file.', 'error');
    };
    reader.readAsText(file);
  };

  const handleRunImport = async () => {
    if (!parsedImport || !parsedImport.ok) return;
    const nothingSelected =
      !importOptions.applyStyles &&
      !importOptions.applyStructure &&
      !importOptions.importCustomSections &&
      !importOptions.applyBrandCopy &&
      !importOptions.applySeo &&
      !importOptions.importStarterContent;

    if (nothingSelected) {
      pushToast(
        isMn
          ? 'Импортлох хамгийн багадаа нэг хэсэг сонгоно уу.'
          : 'Select at least one section to import.',
        'info'
      );
      return;
    }

    setImporting(true);
    setLastImportSuccess(null);
    try {
      const ok = await importTemplateConfig(parsedImport.config, importOptions);
      if (ok) {
        setLastImportSuccess(parsedImport.config.meta.templateName);
      }
    } finally {
      setImporting(false);
    }
  };

  const resolveSectionLabel = (
    key: string,
    customList: Array<{ id: string; titleMn: string; titleEn: string }>
  ) => {
    if (key.startsWith('custom:')) {
      const id = key.slice('custom:'.length);
      const found = customList.find((c) => c.id === id);
      if (found) {
        return pickLang(lang, found.titleMn, found.titleEn);
      }
      return isMn ? `Нэмэлт хэсэг (${id})` : `Custom (${id})`;
    }
    const builtIn = BUILT_IN_SECTION_LABELS[key];
    return builtIn ? (isMn ? builtIn.mn : builtIn.en) : key;
  };

  const currentHiddenSet = new Set(siteDesign.hiddenSections || []);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap sm:inline-flex items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-black/[0.08] w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setActiveMode('export')}
          className={`flex-1 sm:flex-initial justify-center min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            activeMode === 'export'
              ? 'bg-[#1F2024] text-white'
              : 'text-[#5F616A] hover:text-[#1F2024]'
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{isMn ? 'Загвар экспортлох (JSON)' : 'Export Template JSON'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode('import')}
          className={`flex-1 sm:flex-initial justify-center min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            activeMode === 'import'
              ? 'bg-[#1F2024] text-white'
              : 'text-[#5F616A] hover:text-[#1F2024]'
          }`}
        >
          <Upload className="w-3.5 h-3.5 shrink-0" />
          <span>{isMn ? 'Загвар импортлох (JSON)' : 'Import Template JSON'}</span>
        </button>
      </div>

      {/* Header Banner for Export / Import */}
      <div className="bg-white rounded-2xl border border-black/[0.08] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F616A]">
                <FileCode2 className="w-4 h-4 text-[#1F2024]" />
                <span>{isMn ? 'CivicPulse Загвар Шилжүүлэг (v2)' : 'CivicPulse Template Snapshot (v2)'}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#1F2024] tracking-tight">
                {activeMode === 'export'
                  ? isMn
                    ? 'Загвар экспортлох'
                    : 'Export Template Snapshot'
                  : isMn
                    ? 'Загвар импортлох'
                    : 'Import Template Config'}
              </h2>
              <p className="text-sm text-[#5F616A] leading-relaxed">
                {isMn
                  ? 'Одоогийн сайтын өнгөний загвар, фонт, хэсгүүдийн дараалал болон нэмэлт хэсгүүдийг (Custom Sections) цэвэр JSON файл болгон экспортлож, бусад ИНБ-ууд өөрсдийн CivicPulse системд нэг товчоор импортлон ашиглах боломжтой.'
                  : 'Generate a portable JSON snapshot of your site structure, custom sections, and visual styles so partner organizations can download the config and import it into their own CivicPulse instance with one click.'}
              </p>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs leading-snug">
                <div className="font-semibold text-[#1F2024]">
                  {isMn ? 'Хувийн өгөгдөл орохгүй' : 'Privacy-Safe Snapshot'}
                </div>
                <div className="text-[#5F616A]">
                  {isMn
                    ? 'Мессеж, сайн дурынхан, админ эрх экспортлогдохгүй'
                    : 'Inbox, volunteers, subscribers & admins are never exported'}
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* SECTION 1: EXPORT BUILDER */}
      {activeMode === 'export' && (
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-black/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1F2024] text-white flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#1F2024]">
                {isMn ? '1. Одоогийн загварыг JSON болгон экспортлох' : '1. Export Current Template Snapshot'}
              </h3>
              <p className="text-xs text-[#5F616A]">
                {isMn
                  ? 'Стиль, хэсгүүдийн бүтэц болон нэмэлт хэсгүүд үргэлж багтана. Доорх нэмэлт сонголтуудыг тохируулна уу.'
                  : 'Styles, site structure, and custom sections are always included. Configure optional layers below.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-black/[0.12] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] transition-colors cursor-pointer"
            >
              {copiedJson ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copiedJson
                ? isMn
                  ? 'Хуулагдлаа'
                  : 'Copied'
                : isMn
                  ? 'JSON хуулах'
                  : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-sm hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              <Download className="w-4 h-4" />
              {isMn ? 'Template .json татах' : 'Download Template .json'}
            </button>
          </div>
        </div>

        {/* Snapshot Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Styles card */}
          <div className="rounded-2xl border border-black/[0.07] bg-[#F7F8FA] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2024]">
                <Palette className="w-3.5 h-3.5 text-[#5F616A]" />
                {isMn ? 'Загвар & Өнгө' : 'Styles & Palette'}
              </span>
              <span className="text-[11px] font-mono text-[#5F616A] uppercase">
                {siteDesign.themePreset}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[
                { label: 'Canvas', hex: siteDesign.bgCanvas },
                { label: 'Dark', hex: siteDesign.surfaceDark },
                { label: 'Accent 1', hex: siteSettings.accentPrimary },
                { label: 'Accent 2', hex: siteSettings.accentSecondary },
              ].map((sw) => (
                <div key={sw.label} className="flex items-center gap-1.5" title={`${sw.label}: ${sw.hex}`}>
                  <span
                    className="w-6 h-6 rounded-lg border border-black/15 shadow-xs"
                    style={{ backgroundColor: sw.hex }}
                  />
                </div>
              ))}
            </div>
            <div className="text-[11px] text-[#5F616A] flex flex-wrap gap-x-3 gap-y-1">
              <span>Font: <strong className="text-[#1F2024]">{siteDesign.fontPairing}</strong></span>
              <span>Hero: <strong className="text-[#1F2024]">{siteDesign.heroLayout}</strong></span>
              <span>Radius: <strong className="text-[#1F2024]">{siteDesign.borderRadius}</strong></span>
            </div>
          </div>

          {/* Structure card */}
          <div className="rounded-2xl border border-black/[0.07] bg-[#F7F8FA] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2024]">
                <Layers className="w-3.5 h-3.5 text-[#5F616A]" />
                {isMn ? 'Сайтын бүтэц' : 'Site Structure'}
              </span>
              <span className="text-[11px] font-mono text-[#5F616A]">
                {siteDesign.sectionOrder.length} {isMn ? 'хэсэг' : 'sections'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
              {siteDesign.sectionOrder.map((secKey) => {
                const isHidden = currentHiddenSet.has(secKey);
                const isCustom = secKey.startsWith('custom:');
                return (
                  <span
                    key={secKey}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] border ${
                      isHidden
                        ? 'bg-white/60 text-[#8D9099] border-dashed border-black/15 line-through'
                        : isCustom
                          ? 'bg-[#1F2024] text-white border-[#1F2024]'
                          : 'bg-white text-[#1F2024] border-black/10'
                    }`}
                  >
                    {isHidden && <EyeOff className="w-2.5 h-2.5" />}
                    {resolveSectionLabel(secKey, customSections)}
                  </span>
                );
              })}
            </div>
            <div className="text-[11px] text-[#5F616A]">
              {isMn
                ? `Нуугдсан хэсэг: ${siteDesign.hiddenSections.length}`
                : `Hidden sections: ${siteDesign.hiddenSections.length}`}
            </div>
          </div>

          {/* Custom sections card */}
          <div className="rounded-2xl border border-black/[0.07] bg-[#F7F8FA] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2024]">
                <Sparkles className="w-3.5 h-3.5 text-[#5F616A]" />
                {isMn ? 'Нэмэлт хэсгүүд' : 'Custom Sections'}
              </span>
              <span className="text-[11px] font-mono text-[#5F616A]">
                {customSections.length} {isMn ? 'блок' : 'blocks'}
              </span>
            </div>
            {customSections.length === 0 ? (
              <p className="text-xs text-[#5F616A]">
                {isMn
                  ? 'Одоогоор нэмэлт хэсэг үүсгээгүй байна. Дизайн студиэс нэмж болно.'
                  : 'No custom sections created yet. Add custom blocks in Design Studio.'}
              </p>
            ) : (
              <ul className="space-y-1 max-h-20 overflow-y-auto">
                {customSections.map((cs) => (
                  <li key={cs.id} className="text-xs text-[#1F2024] flex items-center justify-between gap-2">
                    <span className="truncate font-medium">
                      {pickLang(lang, cs.titleMn, cs.titleEn)}
                    </span>
                    <span className="text-[10px] font-mono text-[#5F616A] shrink-0 uppercase">
                      {cs.blockType}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Export Options Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1F2024] mb-1.5">
                {isMn ? 'Загварын нэр (Template Name)' : 'Template Name'}
              </label>
              <input
                type="text"
                maxLength={80}
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="CivicPulse Starter Template"
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/[0.12] bg-white text-sm text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/15"
              />
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#1F2024]">
                {isMn ? 'Нэмэлт давхаргууд оруулах' : 'Optional Snapshot Layers'}
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-black/[0.08] hover:bg-[#F7F8FA] transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBrandCopy}
                  onChange={(e) => setIncludeBrandCopy(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                />
                <div className="text-xs">
                  <div className="font-semibold text-[#1F2024]">
                    {isMn ? 'Нүүр хэсгийн текст ба уриа оруулах' : 'Include Brand Copy & Hero Text'}
                  </div>
                  <div className="text-[#5F616A] mt-0.5">
                    {isMn
                      ? 'Нүүр гарчиг, дэд тайлбар болон уриа үгсийн бүтцийг дагалдуулна.'
                      : 'Exports hero headline segments, tagline, and subtitle scaffolding.'}
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-black/[0.08] hover:bg-[#F7F8FA] transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSeo}
                  onChange={(e) => setIncludeSeo(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                />
                <div className="text-xs">
                  <div className="font-semibold text-[#1F2024]">
                    {isMn ? 'SEO & OpenGraph тохиргоо оруулах' : 'Include SEO & OpenGraph Metadata'}
                  </div>
                  <div className="text-[#5F616A] mt-0.5">
                    {isMn
                      ? 'Сайтын гарчиг, тайлбар, түлхүүр үгс ба шэйр картын тохиргоо.'
                      : 'Exports default title, meta description, keywords, and social share card.'}
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={stripPrivateFields}
                  onChange={(e) => setStripPrivateFields(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-emerald-700"
                />
                <div className="text-xs">
                  <div className="font-semibold text-emerald-950">
                    {isMn
                      ? 'Өөрийн холбоо барих, лого, сошиал & GA4 кодыг цэвэрлэх (Зөвлөмж)'
                      : 'Strip org-specific contact, logo, socials & GA4 ID (Recommended)'}
                  </div>
                  <div className="text-emerald-800/80 mt-0.5">
                    {isMn
                      ? 'Бусад байгууллагад түгээхэд танай утас, и-мэйл, сошиал хаяг, GA4 код дагалдахгүй.'
                      : 'Keeps the template clean so receiving organizations fill in their own identity and tracking.'}
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-black/[0.08] hover:bg-[#F7F8FA] transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeStarterContent}
                  onChange={(e) => setIncludeStarterContent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                />
                <div className="text-xs">
                  <div className="font-semibold text-[#1F2024]">
                    {isMn
                      ? `Жишээ контент бүгдийг оруулах (${starterContentCount} бичлэг)`
                      : `Include Starter Content Collections (${starterContentCount} items)`}
                  </div>
                  <div className="text-[#5F616A] mt-0.5">
                    {isMn
                      ? `Тоон үзүүлэлт (${stats.length}), Төсөл (${projects.length}), Түнш (${partners.length}), Мэдээ (${news.length}), Тайлан (${reports.length}), FAQ (${faqs.length}).`
                      : `Stats (${stats.length}), Projects (${projects.length}), Partners (${partners.length}), News (${news.length}), Reports (${reports.length}), FAQs (${faqs.length}).`}
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Live JSON Snapshot Viewer */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-black/[0.1] overflow-hidden bg-[#18191D]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#202127]">
              <div className="flex items-center gap-2 text-xs text-white/90 font-medium">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>{slugifyFilename(templateName)}.json</span>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-mono text-white/75">
                  {jsonSizeKb} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowJsonPreview((v) => !v)}
                className="inline-flex items-center gap-1 text-xs text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                {showJsonPreview ? (
                  <>
                    <span>{isMn ? 'Хураах' : 'Collapse'}</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>{isMn ? 'Харах' : 'Expand'}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {showJsonPreview && (
              <pre className="p-4 text-[11px] leading-relaxed font-mono text-emerald-100/90 overflow-auto max-h-[380px] whitespace-pre">
                {generatedJson}
              </pre>
            )}
          </div>
        </div>
      </div>
      )}

      {/* SECTION 2: TEMPLATE IMPORTER */}
      {activeMode === 'import' && (
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-black/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F7F8FA] border border-black/[0.1] text-[#1F2024] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#1F2024]">
                {isMn ? '2. Загварын JSON импортлох' : '2. Import Template into This Instance'}
              </h3>
              <p className="text-xs text-[#5F616A]">
                {isMn
                  ? 'Татаж авсан .json файлаа оруулах эсвэл доор шууд хуулж тавиад, ямар хэсгүүдийг шинэчлэхээ сонгон суулгана уу.'
                  : 'Upload a CivicPulse template .json file or paste raw JSON below to preview and apply it selectively.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B3B40] hover:bg-[#1F2024] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              {isMn ? '.json файл сонгох' : 'Upload .json File'}
            </button>
            {rawImportText && (
              <button
                type="button"
                onClick={() => {
                  setRawImportText('');
                  setUploadedFileName(null);
                  setLastImportSuccess(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-black/[0.12] hover:bg-[#F7F8FA] text-xs font-medium text-[#5F616A] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isMn ? 'Цэвэрлэх' : 'Clear'}
              </button>
            )}
          </div>
        </div>

        {/* Paste / Upload Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-semibold text-[#1F2024]">
              {isMn ? 'JSON тохиргоо хуулах талбар' : 'Template JSON Payload'}
            </label>
            {uploadedFileName && (
              <span className="text-[#5F616A] font-mono">
                {isMn ? 'Файл:' : 'Loaded file:'} <strong className="text-[#1F2024]">{uploadedFileName}</strong>
              </span>
            )}
          </div>
          <textarea
            rows={6}
            value={rawImportText}
            onChange={(e) => {
              setRawImportText(e.target.value);
              setUploadedFileName(null);
              setLastImportSuccess(null);
            }}
            placeholder={
              isMn
                ? '{\n  "format": "civicpulse-template",\n  "schemaVersion": 2,\n  ...\n}'
                : '{\n  "format": "civicpulse-template",\n  "schemaVersion": 2,\n  ...\n}'
            }
            className="w-full rounded-2xl border border-black/[0.12] bg-[#F7F8FA] p-4 font-mono text-xs text-[#1F2024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-black/15"
          />
        </div>

        {/* Validation Error */}
        {parsedImport && !parsedImport.ok && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">
                {isMn ? 'JSON бүтэц буруу байна' : 'Invalid Template Config'}
              </div>
              <p className="mt-0.5 text-red-700">{parsedImport.error}</p>
            </div>
          </div>
        )}

        {/* Import Success Banner */}
        {lastImportSuccess && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">
                {isMn
                  ? `"${lastImportSuccess}" загвар амжилттай суулгагдлаа!`
                  : `Template "${lastImportSuccess}" applied successfully!`}
              </div>
              <p className="mt-0.5 text-emerald-800/85">
                {isMn
                  ? 'Сайтын стиль, бүтэц болон олон нийтийн хурдан snapshot автоматаар шинэчлэгдлээ.'
                  : 'Your styles, structure, and public Spark snapshot have been updated live.'}
              </p>
            </div>
          </div>
        )}

        {/* Valid Template Preview + Selective Apply Controls */}
        {parsedImport && parsedImport.ok && (
          <div className="rounded-2xl border border-black/[0.1] bg-[#F7F8FA] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-black/[0.08]">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isMn ? 'Хүчинтэй CivicPulse загвар илэрлээ' : 'Valid CivicPulse Template Detected'}
                </div>
                <h4 className="font-display text-base font-bold text-[#1F2024] mt-0.5">
                  {parsedImport.config.meta.templateName}
                </h4>
                <p className="text-xs text-[#5F616A]">
                  {isMn ? 'Эх сурвалж:' : 'Source:'}{' '}
                  <strong className="text-[#1F2024]">{parsedImport.config.meta.sourceOrg}</strong> ·{' '}
                  {new Date(parsedImport.config.exportedAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {[
                  parsedImport.config.styles.bgCanvas,
                  parsedImport.config.styles.surfaceDark,
                  parsedImport.config.styles.accentPrimary,
                  parsedImport.config.styles.accentSecondary,
                ].map((hex, i) => (
                  <div
                    key={`${hex}-${i}`}
                    title={hex}
                    className="w-7 h-7 rounded-lg border border-black/15 shadow-xs"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {parsedImport.warnings.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                {parsedImport.warnings.map((w, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Preview Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-black/[0.07] p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#1F2024]">
                  {isMn ? 'Бүтцийн урьдчилсан харагдац' : 'Included Section Order'} (
                  {parsedImport.config.structure.sectionOrder.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {parsedImport.config.structure.sectionOrder.map((secKey) => {
                    const isHidden = parsedImport.config.structure.hiddenSections.includes(secKey);
                    const isCustom = secKey.startsWith('custom:');
                    return (
                      <span
                        key={secKey}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] border ${
                          isHidden
                            ? 'bg-[#F7F8FA] text-[#8D9099] border-dashed border-black/15 line-through'
                            : isCustom
                              ? 'bg-[#1F2024] text-white border-[#1F2024]'
                              : 'bg-[#F7F8FA] text-[#1F2024] border-black/10'
                        }`}
                      >
                        {resolveSectionLabel(secKey, parsedImport.config.customSections)}
                      </span>
                    );
                  })}
                </div>
                <div className="text-[11px] text-[#5F616A] pt-1 flex flex-wrap gap-x-3 gap-y-1">
                  <span>
                    Theme: <strong className="text-[#1F2024]">{parsedImport.config.styles.themePreset}</strong>
                  </span>
                  <span>
                    Font: <strong className="text-[#1F2024]">{parsedImport.config.styles.fontPairing}</strong>
                  </span>
                  <span>
                    Hero: <strong className="text-[#1F2024]">{parsedImport.config.styles.heroLayout}</strong>
                  </span>
                  <span>
                    Radius: <strong className="text-[#1F2024]">{parsedImport.config.styles.borderRadius}</strong>
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-black/[0.07] p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#1F2024]">
                  {isMn ? 'Багтсан нэмэлт хэсгүүд' : 'Included Custom Sections'} (
                  {parsedImport.config.customSections.length})
                </div>
                {parsedImport.config.customSections.length === 0 ? (
                  <p className="text-xs text-[#5F616A]">
                    {isMn
                      ? 'Энэ загварт нэмэлт custom section ороогүй байна.'
                      : 'This snapshot does not contain custom sections.'}
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-28 overflow-y-auto">
                    {parsedImport.config.customSections.map((cs) => {
                      const typeInfo = BLOCK_TYPE_LABELS[cs.blockType];
                      return (
                        <li
                          key={cs.id}
                          className="flex items-center justify-between gap-2 text-xs text-[#1F2024]"
                        >
                          <span className="truncate font-medium">
                            {pickLang(lang, cs.titleMn, cs.titleEn)}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#F7F8FA] border border-black/[0.08] text-[#5F616A] shrink-0">
                            {typeInfo ? (isMn ? typeInfo.mn : typeInfo.en) : cs.blockType}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Granular Import Checkboxes */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#1F2024]">
                {isMn ? 'Ямар хэсгүүдийг импортлохоо сонгоно уу' : 'Select Layers to Apply'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-black/[0.08] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={importOptions.applyStyles}
                    onChange={(e) =>
                      setImportOptions((p) => ({ ...p, applyStyles: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F2024]">
                      {isMn ? 'Өнгө, фонт ба харагдах стиль' : 'Apply Styles & Accent Colors'}
                    </div>
                    <div className="text-[#5F616A]">
                      {isMn
                        ? 'Theme preset, өнгөний палитр, фонт, hero загвар, булангийн радиус.'
                        : 'Theme preset, color palette, typography, hero layout, and border radius.'}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-black/[0.08] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={importOptions.applyStructure}
                    onChange={(e) =>
                      setImportOptions((p) => ({ ...p, applyStructure: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F2024]">
                      {isMn ? 'Сайтын бүтэц ба дараалал' : 'Apply Site Structure & Visibility'}
                    </div>
                    <div className="text-[#5F616A]">
                      {isMn
                        ? `${parsedImport.config.structure.sectionOrder.length} хэсгийн дараалал, ${parsedImport.config.structure.hiddenSections.length} нуугдсан хэсэг.`
                        : `${parsedImport.config.structure.sectionOrder.length} ordered sections, ${parsedImport.config.structure.hiddenSections.length} hidden.`}
                    </div>
                  </div>
                </label>

                <div
                  className={`p-3 rounded-xl bg-white border border-black/[0.08] space-y-2 ${
                    parsedImport.config.customSections.length === 0 ? 'opacity-60' : ''
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={parsedImport.config.customSections.length === 0}
                      checked={
                        parsedImport.config.customSections.length > 0 &&
                        importOptions.importCustomSections
                      }
                      onChange={(e) =>
                        setImportOptions((p) => ({ ...p, importCustomSections: e.target.checked }))
                      }
                      className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-[#1F2024]">
                        {isMn
                          ? `Нэмэлт хэсгүүд импортлох (${parsedImport.config.customSections.length})`
                          : `Import Custom Sections (${parsedImport.config.customSections.length})`}
                      </div>
                      <div className="text-[#5F616A]">
                        {isMn
                          ? 'Баннер, ишлэл, онцлох карт зэрэг нэмэлт блокуудыг оруулна.'
                          : 'Imports custom banner, split-feature, quote, highlight, and FAQ blocks.'}
                      </div>
                    </div>
                  </label>

                  {parsedImport.config.customSections.length > 0 &&
                    importOptions.importCustomSections && (
                      <label className="flex items-center gap-2 pl-6 pt-1 text-[11px] text-[#5F616A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={importOptions.replaceExistingCustomSections}
                          onChange={(e) =>
                            setImportOptions((p) => ({
                              ...p,
                              replaceExistingCustomSections: e.target.checked,
                            }))
                          }
                          className="w-3.5 h-3.5 rounded accent-amber-600"
                        />
                        <span>
                          {isMn
                            ? 'Одоо байгаа нэмэлт хэсгүүдийг устгаад орлуулах (эсрэг тохиолдолд нэгтгэнэ)'
                            : 'Replace existing custom sections (unchecked merges by ID)'}
                        </span>
                      </label>
                    )}
                </div>

                <label
                  className={`flex items-start gap-2.5 p-3 rounded-xl bg-white border border-black/[0.08] cursor-pointer ${
                    !parsedImport.config.brandCopy ? 'opacity-55' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!parsedImport.config.brandCopy}
                    checked={Boolean(parsedImport.config.brandCopy) && importOptions.applyBrandCopy}
                    onChange={(e) =>
                      setImportOptions((p) => ({ ...p, applyBrandCopy: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F2024]">
                      {isMn ? 'Нүүр текст ба брэндийн бичвэр' : 'Apply Brand Copy & Hero Text'}
                    </div>
                    <div className="text-[#5F616A]">
                      {parsedImport.config.brandCopy
                        ? isMn
                          ? 'Файлд байгаа нүүр гарчиг, уриа үгийг хэрэглэнэ (танай GA4 код хэвээр үлдэнэ).'
                          : 'Applies headline & tagline copy from the file (your GA4 ID is always kept).'
                        : isMn
                          ? 'Энэ JSON файлд брэндийн бичвэр ороогүй байна.'
                          : 'Not included in this JSON snapshot.'}
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-2.5 p-3 rounded-xl bg-white border border-black/[0.08] cursor-pointer ${
                    !parsedImport.config.seo ? 'opacity-55' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!parsedImport.config.seo}
                    checked={Boolean(parsedImport.config.seo) && importOptions.applySeo}
                    onChange={(e) =>
                      setImportOptions((p) => ({ ...p, applySeo: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F2024]">
                      {isMn ? 'SEO & OpenGraph метадата' : 'Apply SEO & OpenGraph Metadata'}
                    </div>
                    <div className="text-[#5F616A]">
                      {parsedImport.config.seo
                        ? isMn
                          ? 'Мета гарчиг, тайлбар болон шэйр зураг шинэчлэнэ.'
                          : 'Updates site title, meta description, and OpenGraph tags.'
                        : isMn
                          ? 'Энэ JSON файлд SEO тохиргоо ороогүй байна.'
                          : 'Not included in this JSON snapshot.'}
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-2.5 p-3 rounded-xl bg-white border border-black/[0.08] cursor-pointer ${
                    !parsedImport.config.content ? 'opacity-55' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!parsedImport.config.content}
                    checked={
                      Boolean(parsedImport.config.content) && importOptions.importStarterContent
                    }
                    onChange={(e) =>
                      setImportOptions((p) => ({ ...p, importStarterContent: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                  />
                  <div className="text-xs">
                    <div className="font-semibold text-[#1F2024]">
                      {isMn ? 'Жишээ контент оруулах' : 'Import Starter Content Collections'}
                    </div>
                    <div className="text-[#5F616A]">
                      {parsedImport.config.content
                        ? isMn
                          ? 'Тоон үзүүлэлт, төсөл, түнш, мэдээ, тайлан болон FAQ-г нэмнэ.'
                          : 'Imports stats, projects, partners, news, reports, and FAQs from this template.'
                        : isMn
                          ? 'Энэ JSON файлд контент ороогүй (зөвхөн загварын тохиргоо).'
                          : 'Not included in this snapshot (design & structure only).'}
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-black/[0.08]">
              <p className="text-[11px] text-[#5F616A]">
                {isMn
                  ? 'Импорт дууссаны дараа Spark хурдан snapshot автоматаар шинэчлэгдэж, олон нийтийн сайт дээр шууд харагдана.'
                  : 'Your public Spark snapshot will republish automatically so imported styles and sections go live immediately.'}
              </p>
              <button
                type="button"
                disabled={importing}
                onClick={handleRunImport}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 shrink-0 shadow-sm"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
              >
                {importing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {importing
                  ? isMn
                    ? 'Суулгаж байна...'
                    : 'Importing Template...'
                  : isMn
                    ? 'Сонгосон загварыг суулгах'
                    : 'Import Template into CivicPulse'}
              </button>
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
};
