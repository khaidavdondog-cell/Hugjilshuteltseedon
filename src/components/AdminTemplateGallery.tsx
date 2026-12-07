import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Layers,
  LayoutTemplate,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { BUILT_IN_SECTIONS_META, FONT_PAIRING_META } from '../data/defaultData';
import {
  READY_MADE_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type ReadyMadeTemplate,
  type TemplateCategoryId,
} from '../data/readyTemplates';
import { pickLang } from '../data/i18n';
import { ResetDefaultTemplateButton } from './ResetDefaultTemplateButton';
import type { BuiltInSectionId } from '../types';
import type { CivicPulseTemplateImportOptions } from '../utils/templateConfig';

interface AdminTemplateGalleryProps {
  onTemplateApplied?: (template: ReadyMadeTemplate) => void;
}

function MiniatureSitePreview({
  template,
  large = false,
}: {
  template: ReadyMadeTemplate;
  large?: boolean;
}) {
  const { styles, structure } = template.config;
  const hiddenSet = new Set(structure.hiddenSections);
  const visibleSections = structure.sectionOrder.filter((s) => !hiddenSet.has(s));
  const rCard =
    styles.borderRadius === 'rounded' ? '10px' : styles.borderRadius === 'balanced' ? '5px' : '1px';
  const rBtn =
    styles.borderRadius === 'rounded' ? '9999px' : styles.borderRadius === 'balanced' ? '4px' : '1px';
  const fontMeta = FONT_PAIRING_META[styles.fontPairing] ?? FONT_PAIRING_META.modern;

  return (
    <div
      className={`w-full overflow-hidden border border-black/[0.08] select-none transition-transform duration-200 ${
        large ? 'rounded-2xl' : 'rounded-xl'
      }`}
      style={{ backgroundColor: styles.bgCanvas, color: styles.inkPrimary }}
    >
      {/* Mini Top Navigation Bar */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b"
        style={{ borderColor: 'rgba(15, 23, 42, 0.08)' }}
      >
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm shrink-0"
            style={{ backgroundColor: styles.accentPrimary }}
          />
          <span
            className="text-[10px] font-bold tracking-tight truncate max-w-[90px]"
            style={{ fontFamily: fontMeta.displayFont, color: styles.inkPrimary }}
          >
            CivicPulse
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-1 rounded-full opacity-25" style={{ backgroundColor: styles.inkPrimary }} />
          <span className="w-5 h-1 rounded-full opacity-25" style={{ backgroundColor: styles.inkPrimary }} />
          <span className="w-5 h-1 rounded-full opacity-25" style={{ backgroundColor: styles.inkPrimary }} />
          <span
            className="px-2 py-0.5 text-[8px] font-bold"
            style={{
              backgroundColor: styles.surfaceDark,
              color: '#FFFFFF',
              borderRadius: rBtn,
            }}
          >
            CTA
          </span>
        </div>
      </div>

      {/* Mini Hero Area */}
      <div className={large ? 'p-5 space-y-4' : 'p-3.5 space-y-3'}>
        {styles.heroLayout === 'bento' && (
          <div className="grid grid-cols-12 gap-2.5 items-stretch">
            <div className="col-span-7 flex flex-col justify-between space-y-2 py-0.5">
              <div className="space-y-1">
                <div
                  className={large ? 'text-base font-extrabold leading-tight' : 'text-[13px] font-extrabold leading-tight'}
                  style={{ fontFamily: fontMeta.displayFont }}
                >
                  <span>Community </span>
                  <span
                    className="px-1"
                    style={{
                      backgroundColor: styles.accentPrimary,
                      color: '#111827',
                      borderRadius: styles.borderRadius === 'sharp' ? '1px' : '4px',
                    }}
                  >
                    Impact
                  </span>
                </div>
                <div className="space-y-1 pt-0.5">
                  <div className="h-1.5 w-11/12 rounded-full opacity-20" style={{ backgroundColor: styles.inkPrimary }} />
                  <div className="h-1.5 w-8/12 rounded-full opacity-15" style={{ backgroundColor: styles.inkPrimary }} />
                </div>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <span
                  className="h-4 px-2.5 inline-flex items-center text-[8px] font-bold"
                  style={{
                    backgroundColor: styles.accentPrimary,
                    color: '#111827',
                    borderRadius: rBtn,
                  }}
                >
                  Action
                </span>
                <span
                  className="h-4 px-2 inline-flex items-center text-[8px] font-semibold border"
                  style={{
                    borderColor: 'rgba(15,23,42,0.18)',
                    borderRadius: rBtn,
                  }}
                >
                  More
                </span>
              </div>
            </div>
            <div className="col-span-5 grid grid-cols-2 gap-1.5">
              <div
                className={large ? 'h-16 p-2 flex flex-col justify-end' : 'h-12 p-1.5 flex flex-col justify-end'}
                style={{ backgroundColor: styles.surfaceDark, borderRadius: rCard }}
              >
                <div className="h-1.5 w-3/4 rounded-full bg-white/75" />
              </div>
              <div
                className={large ? 'h-16 p-2 flex flex-col justify-end' : 'h-12 p-1.5 flex flex-col justify-end'}
                style={{ backgroundColor: styles.accentSecondary, borderRadius: rCard }}
              >
                <div className="h-1.5 w-2/3 rounded-full bg-white/80" />
              </div>
              <div
                className={large ? 'col-span-2 h-8 px-2 flex items-center justify-between' : 'col-span-2 h-6 px-1.5 flex items-center justify-between'}
                style={{ backgroundColor: styles.bgSubtle, borderRadius: rCard }}
              >
                <span className="h-1.5 w-1/2 rounded-full opacity-25" style={{ backgroundColor: styles.inkPrimary }} />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: styles.accentPrimary }} />
              </div>
            </div>
          </div>
        )}

        {styles.heroLayout === 'split' && (
          <div className="grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-7 flex flex-col justify-between py-1 space-y-2">
              <div
                className={large ? 'text-base font-bold leading-tight' : 'text-[13px] font-bold leading-tight'}
                style={{ fontFamily: fontMeta.displayFont }}
              >
                Editorial Story &{' '}
                <span style={{ color: styles.accentSecondary }}>Mission</span>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full opacity-20" style={{ backgroundColor: styles.inkPrimary }} />
                <div className="h-1.5 w-4/5 rounded-full opacity-15" style={{ backgroundColor: styles.inkPrimary }} />
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <span
                  className="h-4 px-2.5 inline-flex items-center text-[8px] font-bold"
                  style={{
                    backgroundColor: styles.accentPrimary,
                    color: '#111827',
                    borderRadius: rBtn,
                  }}
                >
                  Explore
                </span>
                <span
                  className="h-4 w-8 inline-block opacity-20"
                  style={{ backgroundColor: styles.inkPrimary, borderRadius: rBtn }}
                />
              </div>
            </div>
            <div
              className={`col-span-5 relative overflow-hidden flex flex-col justify-end p-2 ${
                large ? 'min-h-[104px]' : 'min-h-[78px]'
              }`}
              style={{
                background: `linear-gradient(145deg, ${styles.surfaceDark} 0%, ${styles.accentSecondary} 100%)`,
                borderRadius: rCard,
              }}
            >
              <div className="h-1.5 w-3/4 rounded-full bg-white/85 mb-1" />
              <div className="h-1 w-1/2 rounded-full bg-white/55" />
            </div>
          </div>
        )}

        {styles.heroLayout === 'minimal' && (
          <div
            className={`text-center flex flex-col items-center justify-center space-y-2 ${
              large ? 'py-4 px-6' : 'py-2.5 px-3'
            }`}
          >
            <div
              className={large ? 'text-base font-bold leading-tight max-w-xs' : 'text-[13px] font-bold leading-tight'}
              style={{ fontFamily: fontMeta.displayFont }}
            >
              Independent Research & Public Policy
            </div>
            <div className="h-1.5 w-3/4 rounded-full opacity-20" style={{ backgroundColor: styles.inkPrimary }} />
            <div className="flex items-center justify-center gap-1.5 pt-1">
              <span
                className="h-4 px-3 inline-flex items-center text-[8px] font-bold"
                style={{
                  backgroundColor: styles.surfaceDark,
                  color: '#FFFFFF',
                  borderRadius: rBtn,
                }}
              >
                Reports
              </span>
              <span
                className="h-4 px-2.5 inline-flex items-center text-[8px] font-bold"
                style={{
                  backgroundColor: styles.accentPrimary,
                  color: '#111827',
                  borderRadius: rBtn,
                }}
              >
                Briefs
              </span>
            </div>
          </div>
        )}

        {styles.heroLayout === 'editorial_banner' && (
          <div className="space-y-2">
            <div className="flex items-end justify-between gap-2 pb-1.5 border-b border-black/[0.08]">
              <div
                className={large ? 'text-sm font-extrabold leading-tight' : 'text-[11px] font-extrabold leading-tight'}
                style={{ fontFamily: fontMeta.displayFont }}
              >
                Editorial Showcase
              </div>
              <span
                className="h-3.5 px-2 inline-flex items-center text-[7px] font-bold shrink-0"
                style={{
                  backgroundColor: styles.accentPrimary,
                  color: '#111827',
                  borderRadius: rBtn,
                }}
              >
                Action
              </span>
            </div>
            <div
              className={`grid grid-cols-12 overflow-hidden ${large ? 'h-20' : 'h-14'}`}
              style={{ backgroundColor: styles.surfaceDark, borderRadius: rCard }}
            >
              <div
                className="col-span-7 p-2 flex flex-col justify-end"
                style={{
                  background: `linear-gradient(135deg, ${styles.accentSecondary} 0%, ${styles.surfaceDark} 100%)`,
                }}
              >
                <div className="h-1.5 w-3/4 rounded-full bg-white/80" />
              </div>
              <div className="col-span-5 p-2 flex flex-col justify-between text-white">
                <div className="h-1 w-2/3 rounded-full bg-white/50" />
                <div className="flex items-baseline justify-between">
                  <span className="h-1 w-1/2 rounded-full bg-white/40" />
                  <span className="text-[9px] font-mono font-bold" style={{ color: styles.accentPrimary }}>
                    68%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {styles.heroLayout === 'campaign_focus' && (
          <div className="grid grid-cols-12 gap-2.5 items-stretch">
            <div className="col-span-7 flex flex-col justify-between py-0.5 space-y-1.5">
              <div
                className={large ? 'text-sm font-extrabold leading-tight' : 'text-[12px] font-extrabold leading-tight'}
                style={{ fontFamily: fontMeta.displayFont }}
              >
                Urgent <span style={{ color: styles.accentSecondary }}>Action</span>
              </div>
              <div className="h-1.5 w-11/12 rounded-full opacity-20" style={{ backgroundColor: styles.inkPrimary }} />
              <div className="flex items-center gap-1 pt-0.5">
                <span
                  className="h-3.5 px-2 inline-flex items-center text-[7px] font-bold"
                  style={{
                    backgroundColor: styles.accentPrimary,
                    color: '#111827',
                    borderRadius: rBtn,
                  }}
                >
                  Donate / Join
                </span>
              </div>
            </div>
            <div className="col-span-5 flex flex-col gap-1">
              <div
                className={large ? 'p-2 flex items-center justify-between' : 'p-1.5 flex items-center justify-between'}
                style={{ backgroundColor: styles.surfaceDark, borderRadius: rCard }}
              >
                <span className="text-[10px] font-mono font-bold" style={{ color: styles.accentPrimary }}>
                  94%
                </span>
                <span className="w-4 h-1 rounded-full bg-white/50" />
              </div>
              <div className="grid grid-cols-2 gap-1 flex-1">
                <div className="h-5" style={{ backgroundColor: styles.accentPrimary, borderRadius: rCard }} />
                <div className="h-5" style={{ backgroundColor: styles.accentSecondary, borderRadius: rCard }} />
              </div>
            </div>
          </div>
        )}

        {styles.heroLayout === 'compact_directory' && (
          <div className="space-y-2">
            <div
              className="p-2 flex items-center justify-between gap-2"
              style={{ backgroundColor: styles.bgSubtle, borderRadius: rCard }}
            >
              <div className="space-y-1">
                <div
                  className={large ? 'text-xs font-extrabold leading-tight' : 'text-[11px] font-extrabold leading-tight'}
                  style={{ fontFamily: fontMeta.displayFont }}
                >
                  Federation Hub
                </div>
                <div className="h-1 w-16 rounded-full opacity-25" style={{ backgroundColor: styles.inkPrimary }} />
              </div>
              <span
                className="px-2 py-1 text-[9px] font-mono font-bold"
                style={{ backgroundColor: styles.surfaceDark, color: styles.accentPrimary, borderRadius: rCard }}
              >
                68%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {['01', '02', '03', '04'].map((num) => (
                <div
                  key={num}
                  className="p-1.5 border text-[7px] font-mono font-bold"
                  style={{ borderColor: 'rgba(15,23,42,0.1)', borderRadius: rCard }}
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Miniature Section Rhythm Strip */}
        <div
          className="pt-2.5 border-t space-y-1.5"
          style={{ borderColor: 'rgba(15, 23, 42, 0.07)' }}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {visibleSections.slice(1, 4).map((secKey, idx) => {
              const isCustom = secKey.startsWith('custom:');
              const customObj = isCustom
                ? template.config.customSections.find((c) => `custom:${c.id}` === secKey)
                : undefined;
              const bg =
                customObj?.surface === 'dark'
                  ? styles.surfaceDark
                  : customObj?.surface === 'accent_primary'
                    ? styles.accentPrimary
                    : idx === 1
                      ? styles.bgSubtle
                      : styles.bgSubtle;
              const isDarkTile = customObj?.surface === 'dark';

              return (
                <div
                  key={secKey}
                  className="px-2 py-1.5 flex flex-col gap-1 border"
                  style={{
                    backgroundColor: bg,
                    borderColor: isDarkTile ? 'transparent' : 'rgba(15,23,42,0.06)',
                    borderRadius: rCard,
                  }}
                >
                  <div
                    className="h-1.5 w-2/3 rounded-full"
                    style={{
                      backgroundColor: isDarkTile ? 'rgba(255,255,255,0.85)' : styles.inkPrimary,
                      opacity: isDarkTile ? 1 : 0.45,
                    }}
                  />
                  <div
                    className="h-1 w-4/5 rounded-full"
                    style={{
                      backgroundColor: isDarkTile ? 'rgba(255,255,255,0.45)' : styles.inkPrimary,
                      opacity: isDarkTile ? 1 : 0.2,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const HERO_LAYOUT_LABELS: Record<string, { mn: string; en: string }> = {
  bento: { mn: 'Бенто 5 багана', en: '5-Col Bento' },
  split: { mn: 'Хос багана', en: 'Split Hero' },
  minimal: { mn: 'Минимал', en: 'Minimal' },
  editorial_banner: { mn: 'Сэтгүүл витрин', en: 'Editorial Banner' },
  campaign_focus: { mn: 'Аяны онцлох', en: 'Campaign Focus' },
  compact_directory: { mn: 'Салбарын лавлах', en: 'Directory Hub' },
};

export const AdminTemplateGallery: React.FC<AdminTemplateGalleryProps> = ({
  onTemplateApplied,
}) => {
  const { lang, siteDesign, siteSettings, importTemplateConfig, pushToast } = useAppData();
  const isMn = lang === 'mn';

  const [category, setCategory] = useState<TemplateCategoryId>('all');
  const [layoutFilter, setLayoutFilter] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<ReadyMadeTemplate | null>(null);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const [applyOpts, setApplyOpts] = useState<CivicPulseTemplateImportOptions>({
    applyStyles: true,
    applyStructure: true,
    importCustomSections: true,
    replaceExistingCustomSections: true,
    applyBrandCopy: false,
    applySeo: false,
    importStarterContent: false,
  });

  const filteredTemplates = useMemo(() => {
    return READY_MADE_TEMPLATES.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (layoutFilter !== 'all' && t.config.styles.heroLayout !== layoutFilter) return false;
      return true;
    });
  }, [category, layoutFilter]);

  const isTemplateCurrentlyActive = (tpl: ReadyMadeTemplate): boolean => {
    const s = tpl.config.styles;
    return (
      siteDesign.bgCanvas.toLowerCase() === s.bgCanvas.toLowerCase() &&
      siteDesign.surfaceDark.toLowerCase() === s.surfaceDark.toLowerCase() &&
      siteSettings.accentPrimary.toLowerCase() === s.accentPrimary.toLowerCase() &&
      siteDesign.heroLayout === s.heroLayout &&
      siteDesign.fontPairing === s.fontPairing &&
      siteDesign.borderRadius === s.borderRadius
    );
  };

  const openTemplateModal = (tpl: ReadyMadeTemplate) => {
    setSelectedTemplate(tpl);
    setApplyOpts({
      applyStyles: true,
      applyStructure: true,
      importCustomSections: tpl.config.customSections.length > 0,
      replaceExistingCustomSections: true,
      applyBrandCopy: false,
      applySeo: false,
      importStarterContent: false,
    });
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplate) return;
    if (
      !applyOpts.applyStyles &&
      !applyOpts.applyStructure &&
      !applyOpts.importCustomSections &&
      !applyOpts.applyBrandCopy
    ) {
      pushToast(
        isMn
          ? 'Хэрэглэх хамгийн багадаа нэг сонголт идэвхжүүлнэ үү.'
          : 'Select at least one layer to apply.',
        'info'
      );
      return;
    }

    setApplyingId(selectedTemplate.id);
    try {
      const ok = await importTemplateConfig(selectedTemplate.config, applyOpts);
      if (ok) {
        const applied = selectedTemplate;
        setSelectedTemplate(null);
        onTemplateApplied?.(applied);
      }
    } finally {
      setApplyingId(null);
    }
  };

  const handleDownloadTemplateJson = (tpl: ReadyMadeTemplate) => {
    const json = JSON.stringify(tpl.config, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.id}-civicpulse-template.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast(
      isMn ? `"${tpl.nameMn}" JSON файл татагдлаа.` : `Downloaded "${tpl.nameEn}" JSON config.`,
      'success'
    );
  };

  const getSectionDisplayName = (tpl: ReadyMadeTemplate, secKey: string) => {
    if (secKey.startsWith('custom:')) {
      const id = secKey.slice('custom:'.length);
      const found = tpl.config.customSections.find((c) => c.id === id);
      return found ? pickLang(lang, found.titleMn, found.titleEn) : id;
    }
    const builtIn = BUILT_IN_SECTIONS_META[secKey as BuiltInSectionId];
    return builtIn ? pickLang(lang, builtIn.nameMn, builtIn.nameEn) : secKey;
  };

  return (
    <div className="space-y-6">
      {/* Gallery Header & Category Filter */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h3 className="font-display text-xl font-bold text-[#1F2024] tracking-tight">
              {isMn ? 'Бэлэн вэбсайтын загварууд' : 'Ready-Made Website Templates'}
            </h3>
            <p className="text-sm text-[#5F616A] leading-relaxed">
              {isMn
                ? 'Өөрийн байгууллагын үйл ажиллагааны чиглэлд тохирох бэлэн загварыг сонгоод нэг товчоор бүх вэбсайтын өнгө, фонт, бүтэц болон нэмэлт блокуудаа шинэчлээрэй. Таны лого, төсөл, мэдээ, GA4 код хэвээр хадгалагдана.'
                : 'Switch your entire website design, typography, section layout, and custom blocks in one click from curated NGO archetypes. Your logo, projects, news, contact info, and GA4 tracking stay safely intact.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#F7F8FA] border border-black/[0.06]">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs leading-snug">
                <div className="font-semibold text-[#1F2024]">
                  {isMn ? 'Өгөгдөл устахгүй' : 'Non-Destructive Switching'}
                </div>
                <div className="text-[#5F616A]">
                  {isMn
                    ? 'Төсөл, мэдээ, тайлан, лого хэвээр үлдэнэ'
                    : 'Projects, news, reports & logo are preserved'}
                </div>
              </div>
            </div>
            <ResetDefaultTemplateButton variant="button" />
          </div>
        </div>

        {/* Interactive Category Segmented Filter + Hero Layout Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
          <div className="flex flex-wrap items-center gap-1.5">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              const count =
                cat.id === 'all'
                  ? READY_MADE_TEMPLATES.length
                  : READY_MADE_TEMPLATES.filter((t) => t.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1F2024] text-white'
                      : 'bg-[#F7F8FA] text-[#5F616A] hover:text-[#1F2024] hover:bg-black/[0.06]'
                  }`}
                >
                  {isMn ? cat.labelMn : cat.labelEn}{' '}
                  <span className="tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="template-layout-filter"
              className="text-xs font-medium text-[#5F616A] whitespace-nowrap"
            >
              {isMn ? 'Бүтэц:' : 'Layout:'}
            </label>
            <select
              id="template-layout-filter"
              value={layoutFilter}
              onChange={(e) => setLayoutFilter(e.target.value)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-black/[0.1] bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
            >
              <option value="all">{isMn ? 'Бүх бүтэц' : 'All Layouts'}</option>
              {Object.entries(HERO_LAYOUT_LABELS).map(([id, labels]) => (
                <option key={id} value={id}>
                  {isMn ? labels.mn : labels.en}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Template Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTemplates.map((tpl) => {
          const active = isTemplateCurrentlyActive(tpl);
          const visibleCount =
            tpl.config.structure.sectionOrder.length - tpl.config.structure.hiddenSections.length;
          const catMeta = TEMPLATE_CATEGORIES.find((c) => c.id === tpl.category);

          return (
            <div
              key={tpl.id}
              className={`group bg-white rounded-3xl border transition-all flex flex-col overflow-hidden ${
                active
                  ? 'border-[#1F2024] ring-1 ring-[#1F2024]/15'
                  : 'border-black/[0.08] hover:border-black/[0.2]'
              }`}
            >
              {/* Miniature Visual Website Preview */}
              <div className="p-4 pb-0">
                <MiniatureSitePreview template={tpl} />
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  {/* Quiet Unboxed Metadata Line (Zero-Pill Discipline) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5F616A]">
                    <div className="truncate">
                      <span>{catMeta ? (isMn ? catMeta.labelMn : catMeta.labelEn) : tpl.category}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>
                        {HERO_LAYOUT_LABELS[tpl.config.styles.heroLayout]
                          ? isMn
                            ? HERO_LAYOUT_LABELS[tpl.config.styles.heroLayout].mn
                            : HERO_LAYOUT_LABELS[tpl.config.styles.heroLayout].en
                          : tpl.config.styles.heroLayout}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="tabular-nums">
                        {visibleCount} {isMn ? 'хэсэг' : 'sections'}
                      </span>
                    </div>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isMn ? 'Идэвхтэй' : 'Active'}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display text-base font-bold text-[#1F2024] leading-snug">
                      {pickLang(lang, tpl.nameMn, tpl.nameEn)}
                    </h4>
                    <p className="text-xs text-[#5F616A] mt-1 leading-relaxed">
                      {pickLang(lang, tpl.taglineMn, tpl.taglineEn)}
                    </p>
                  </div>

                  {/* Color Palette Swatches + Font Summary */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
                    <div className="flex items-center gap-1.5">
                      {[
                        tpl.config.styles.bgCanvas,
                        tpl.config.styles.surfaceDark,
                        tpl.config.styles.accentPrimary,
                        tpl.config.styles.accentSecondary,
                      ].map((hex, i) => (
                        <span
                          key={`${tpl.id}-${hex}-${i}`}
                          title={hex}
                          className="w-5 h-5 rounded-md border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#5F616A] truncate">
                      {FONT_PAIRING_META[tpl.config.styles.fontPairing]?.sampleLabel}
                    </span>
                  </div>

                  {/* Best For */}
                  <p className="text-[11px] text-[#5F616A] leading-relaxed">
                    <strong className="text-[#1F2024] font-semibold">
                      {isMn ? 'Тохиромжтой:' : 'Best for:'}
                    </strong>{' '}
                    {pickLang(lang, tpl.bestForMn, tpl.bestForEn)}
                  </p>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openTemplateModal(tpl)}
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                    style={
                      active
                        ? {
                            backgroundColor: '#F7F8FA',
                            color: '#1F2024',
                            border: '1px solid rgba(0,0,0,0.12)',
                          }
                        : {
                            backgroundColor: '#1F2024',
                            color: '#FFFFFF',
                          }
                    }
                  >
                    <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {active
                        ? isMn
                          ? 'Дахин тохируулах'
                          : 'Re-Apply / Details'
                        : isMn
                          ? 'Харах & Сонгох'
                          : 'Preview & Apply'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadTemplateJson(tpl)}
                    title={isMn ? 'JSON файл татах' : 'Download template JSON'}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-black/[0.12] text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] transition-colors cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Template Preview & Selective Apply Modal */}
      {selectedTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => !applyingId && setSelectedTemplate(null)}
        >
          <div
            className="bg-white rounded-3xl border border-black/[0.1] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-black/[0.08] sticky top-0 bg-white z-10">
              <div className="space-y-1">
                <div className="text-xs text-[#5F616A]">
                  {isMn ? 'Бэлэн загвар идэвхжүүлэх' : 'Apply Ready-Made Template'}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>
                    {HERO_LAYOUT_LABELS[selectedTemplate.config.styles.heroLayout]
                      ? isMn
                        ? HERO_LAYOUT_LABELS[selectedTemplate.config.styles.heroLayout].mn
                        : HERO_LAYOUT_LABELS[selectedTemplate.config.styles.heroLayout].en
                      : selectedTemplate.config.styles.heroLayout}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{FONT_PAIRING_META[selectedTemplate.config.styles.fontPairing]?.sampleLabel}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#1F2024]">
                  {pickLang(lang, selectedTemplate.nameMn, selectedTemplate.nameEn)}
                </h3>
              </div>
              <button
                type="button"
                disabled={Boolean(applyingId)}
                onClick={() => setSelectedTemplate(null)}
                className="p-2 rounded-xl text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Enlarged Visual Preview + Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-7">
                  <MiniatureSitePreview template={selectedTemplate} large />
                </div>
                <div className="md:col-span-5 space-y-4">
                  <p className="text-xs text-[#5F616A] leading-relaxed">
                    {pickLang(lang, selectedTemplate.taglineMn, selectedTemplate.taglineEn)}
                  </p>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#1F2024]">
                      {isMn ? 'Онцлог шийдлүүд' : 'Template Highlights'}
                    </div>
                    <ul className="space-y-1.5">
                      {(isMn ? selectedTemplate.highlightsMn : selectedTemplate.highlightsEn).map(
                        (item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-[#5F616A]">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Color Specs */}
                  <div className="space-y-1.5 pt-2 border-t border-black/[0.06]">
                    <div className="text-xs font-semibold text-[#1F2024]">
                      {isMn ? 'Өнгөний палитр' : 'Palette Tokens'}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Canvas', hex: selectedTemplate.config.styles.bgCanvas },
                        { label: 'Dark', hex: selectedTemplate.config.styles.surfaceDark },
                        { label: 'Primary', hex: selectedTemplate.config.styles.accentPrimary },
                        { label: 'Secondary', hex: selectedTemplate.config.styles.accentSecondary },
                      ].map((token) => (
                        <div key={token.label} className="flex items-center gap-2 text-[11px]">
                          <span
                            className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                            style={{ backgroundColor: token.hex }}
                          />
                          <div className="leading-tight">
                            <div className="font-medium text-[#1F2024]">{token.label}</div>
                            <div className="font-mono text-[#5F616A]">{token.hex}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Structure & Included Custom Blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-black/[0.06]">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F2024]">
                    <Layers className="w-3.5 h-3.5 text-[#5F616A]" />
                    <span>
                      {isMn ? 'Хуудасны дараалал' : 'Section Layout Order'} (
                      {selectedTemplate.config.structure.sectionOrder.length})
                    </span>
                  </div>
                  <ol className="space-y-1 text-xs">
                    {selectedTemplate.config.structure.sectionOrder.map((secKey, i) => {
                      const hidden = selectedTemplate.config.structure.hiddenSections.includes(secKey);
                      const isCustom = secKey.startsWith('custom:');
                      return (
                        <li
                          key={secKey}
                          className={`flex items-center justify-between gap-2 py-1 px-2.5 rounded-lg ${
                            hidden
                              ? 'text-[#8D9099] line-through bg-[#F7F8FA]/60'
                              : isCustom
                                ? 'bg-[#1F2024]/[0.05] text-[#1F2024] font-medium'
                                : 'text-[#1F2024]'
                          }`}
                        >
                          <span className="truncate">
                            <span className="font-mono tabular-nums text-[11px] text-[#5F616A] mr-2">
                              {String(i + 1).padStart(2, '0')}.
                            </span>
                            {getSectionDisplayName(selectedTemplate, secKey)}
                          </span>
                          <span className="text-[10px] text-[#5F616A] shrink-0 inline-flex items-center gap-1">
                            {hidden ? (
                              <>
                                <EyeOff className="w-3 h-3" />
                                {isMn ? 'Нуугдсан' : 'Hidden'}
                              </>
                            ) : isCustom ? (
                              <>
                                <Sparkles className="w-3 h-3" />
                                {isMn ? 'Нэмэлт' : 'Custom'}
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3 opacity-50" />
                              </>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Granular Apply Options */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#1F2024]">
                    {isMn ? 'Ямар өөрчлөлт оруулах вэ?' : 'Choose What to Apply'}
                  </div>

                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyOpts.applyStyles}
                      onChange={(e) =>
                        setApplyOpts((p) => ({ ...p, applyStyles: e.target.checked }))
                      }
                      className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-[#1F2024]">
                        {isMn ? 'Өнгө, фонт ба нүүрний загвар' : 'Visual Styles, Palette & Typography'}
                      </div>
                      <div className="text-[#5F616A]">
                        {isMn
                          ? 'Өнгөний палитр, фонт, булангийн радиус ба hero бүтэц.'
                          : 'Colors, font pairing, corner radius, spacing, and hero layout.'}
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyOpts.applyStructure}
                      onChange={(e) =>
                        setApplyOpts((p) => ({ ...p, applyStructure: e.target.checked }))
                      }
                      className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-[#1F2024]">
                        {isMn ? 'Хэсгүүдийн дараалал ба харагдац' : 'Page Section Order & Visibility'}
                      </div>
                      <div className="text-[#5F616A]">
                        {isMn
                          ? 'Загварын дагуу хуудасны хэсгүүдийг дахин эрэмбэлнэ.'
                          : 'Reorders built-in and custom sections to match this template.'}
                      </div>
                    </div>
                  </label>

                  {selectedTemplate.config.customSections.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#F7F8FA] space-y-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={applyOpts.importCustomSections}
                          onChange={(e) =>
                            setApplyOpts((p) => ({
                              ...p,
                              importCustomSections: e.target.checked,
                            }))
                          }
                          className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                        />
                        <div className="text-xs">
                          <div className="font-semibold text-[#1F2024]">
                            {isMn
                              ? `Загварын нэмэлт блокууд оруулах (${selectedTemplate.config.customSections.length})`
                              : `Add Template Custom Blocks (${selectedTemplate.config.customSections.length})`}
                          </div>
                          <div className="text-[#5F616A]">
                            {selectedTemplate.config.customSections
                              .map((c) => pickLang(lang, c.titleMn, c.titleEn))
                              .join(' · ')}
                          </div>
                        </div>
                      </label>

                      {applyOpts.importCustomSections && (
                        <label className="flex items-center gap-2 pl-6 text-[11px] text-[#5F616A] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={applyOpts.replaceExistingCustomSections}
                            onChange={(e) =>
                              setApplyOpts((p) => ({
                                ...p,
                                replaceExistingCustomSections: e.target.checked,
                              }))
                            }
                            className="w-3.5 h-3.5 rounded accent-[#1F2024]"
                          />
                          <span>
                            {isMn
                              ? 'Өмнөх нэмэлт блокуудыг цэвэрлээд шинэ загварын блокоор солих'
                              : 'Replace existing custom blocks cleanly'}
                          </span>
                        </label>
                      )}
                    </div>
                  )}

                  {selectedTemplate.config.brandCopy && (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl border border-black/[0.08] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyOpts.applyBrandCopy}
                        onChange={(e) =>
                          setApplyOpts((p) => ({ ...p, applyBrandCopy: e.target.checked }))
                        }
                        className="mt-0.5 w-4 h-4 rounded accent-[#1F2024]"
                      />
                      <div className="text-xs">
                        <div className="font-semibold text-[#1F2024]">
                          {isMn
                            ? 'Нүүр гарчгийн жишээ текстийг мөн солих (Сонголттой)'
                            : 'Also use template Hero headline copy (Optional)'}
                        </div>
                        <div className="text-[#5F616A]">
                          {isMn
                            ? 'Чеклэхгүй бол танай одоогийн нүүр текст хэвээр үлдэнэ. Лого, утас, GA4 хэзээ ч өөрчлөгдөхгүй.'
                            : 'Leave unchecked to keep your current headline. Your org name, logo, contact, and GA4 are never changed.'}
                        </div>
                      </div>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 border-t border-black/[0.08] bg-[#F7F8FA] rounded-b-3xl">
              <button
                type="button"
                onClick={() => handleDownloadTemplateJson(selectedTemplate)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-black/[0.12] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isMn ? 'JSON болгон татах' : 'Download as JSON'}
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={Boolean(applyingId)}
                  onClick={() => setSelectedTemplate(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
                >
                  {isMn ? 'Болих' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={Boolean(applyingId)}
                  onClick={handleApplyTemplate}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60 shadow-sm"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                >
                  {applyingId === selectedTemplate.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {applyingId === selectedTemplate.id
                    ? isMn
                      ? 'Загвар сольж байна...'
                      : 'Applying Template...'
                    : isMn
                      ? 'Энэ загварыг идэвхжүүлэх'
                      : 'Apply Website Template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
