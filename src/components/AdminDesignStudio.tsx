import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Megaphone,
  Palette,
  Pencil,
  Plus,
  Quote,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { AdminTemplateGallery } from './AdminTemplateGallery';
import { CloudDriveUrlField } from './CloudDriveUrlField';
import { OrgLogoMark } from './OrgLogoMark';
import { ResetDefaultTemplateButton } from './ResetDefaultTemplateButton';
import { READY_MADE_TEMPLATES } from '../data/readyTemplates';
import {
  BUILT_IN_SECTION_IDS,
  BUILT_IN_SECTIONS_META,
  CURATED_IMAGES,
  DEFAULT_SITE_DESIGN,
  DEFAULT_SITE_SETTINGS,
  DESIGN_THEME_PRESETS,
  FONT_PAIRING_META,
  type DesignThemePreset,
} from '../data/defaultData';
import { pickLang } from '../data/i18n';
import type {
  BorderRadiusStyle,
  BuiltInSectionId,
  CustomBlockSurface,
  CustomBlockType,
  CustomSection,
  FontPairing,
  HeroLayoutStyle,
  HeroPhotoStyle,
  SectionSpacing,
  SiteDesign,
} from '../types';

const IMAGE_CHOICES = [
  { labelMn: 'Сургалтын төв', labelEn: 'Education Hub', url: CURATED_IMAGES.ruralEducation },
  { labelMn: 'Эрүүл мэндийн үзлэг', labelEn: 'Mobile Health', url: CURATED_IMAGES.mobileHealth },
  { labelMn: 'Ойжуулалт', labelEn: 'Green Steppe', url: CURATED_IMAGES.environmentTree },
  { labelMn: 'Эрүүл мэнд хөрөг', labelEn: 'Health Portrait', url: CURATED_IMAGES.healthPortrait },
  { labelMn: 'Боловсрол хөрөг', labelEn: 'Education Portrait', url: CURATED_IMAGES.educationPortrait },
];

const BLOCK_TYPE_META: Record<
  CustomBlockType,
  { nameMn: string; nameEn: string; descMn: string; descEn: string; icon: React.ReactNode }
> = {
  banner: {
    nameMn: 'Онцлох баннер (CTA)',
    nameEn: 'Highlight Callout Banner',
    descMn: 'Тод гарчиг, мэдэгдэл болон үйлдлийн товчтой өргөн хэсэг',
    descEn: 'Full-width announcement banner with headline and action button',
    icon: <Megaphone className="w-4 h-4" />,
  },
  split_feature: {
    nameMn: 'Зураг + Тайлбар',
    nameEn: 'Split Image & Story',
    descMn: 'Зүүн талд дэлгэрэнгүй мэдээлэл, баруун талд зурагтай 2 багана',
    descEn: 'Two-column editorial feature pairing narrative copy with imagery',
    icon: <ImageIcon className="w-4 h-4" />,
  },
  quote: {
    nameMn: 'Эшлэл / Эрхэм зорилго',
    nameEn: 'Mission Quote / Manifesto',
    descMn: 'Байгууллагын алсын хараа эсвэл онцлох эшлэл харуулах хэсэг',
    descEn: 'Centered editorial quote or institutional mission statement',
    icon: <Quote className="w-4 h-4" />,
  },
  highlights: {
    nameMn: '3 баганат давуу тал',
    nameEn: '3-Column Pillars',
    descMn: 'Үнэт зүйлс, үйл ажиллагааны чиглэл эсвэл алхмуудыг 3 картаар',
    descEn: 'Three structured cards for core pillars, values, or workflow steps',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  faq: {
    nameMn: 'Түгээмэл асуулт (FAQ)',
    nameEn: 'Interactive FAQ Accordion',
    descMn: 'Дарж дэлгэдэг асуулт, хариултын интерактив хэсэг',
    descEn: 'Expandable question-and-answer block for visitors and partners',
    icon: <HelpCircle className="w-4 h-4" />,
  },
};

const SURFACE_META: Record<CustomBlockSurface, { nameMn: string; nameEn: string }> = {
  canvas: { nameMn: 'Үндсэн дэвсгэр', nameEn: 'Page Canvas' },
  subtle: { nameMn: 'Зөөлөн саарал', nameEn: 'Subtle Band' },
  dark: { nameMn: 'Харанхуй гадаргуу', nameEn: 'Dark Surface' },
  accent_primary: { nameMn: 'Гол онцлох өнгө', nameEn: 'Primary Accent' },
  accent_secondary: { nameMn: 'Хоёрдогч өнгө', nameEn: 'Secondary Accent' },
};

const EMPTY_CUSTOM_SECTION: Omit<CustomSection, 'id' | 'createdAt' | 'updatedAt'> = {
  blockType: 'banner',
  surface: 'dark',
  titleMn: '',
  titleEn: '',
  subtitleMn: '',
  subtitleEn: '',
  bodyMn: '',
  bodyEn: '',
  ctaLabelMn: '',
  ctaLabelEn: '',
  ctaHref: '#engage',
  imageUrl: CURATED_IMAGES.ruralEducation,
  item1TitleMn: '',
  item1TitleEn: '',
  item1DescMn: '',
  item1DescEn: '',
  item2TitleMn: '',
  item2TitleEn: '',
  item2DescMn: '',
  item2DescEn: '',
  item3TitleMn: '',
  item3TitleEn: '',
  item3DescMn: '',
  item3DescEn: '',
  published: true,
};

function isBuiltIn(key: string): key is BuiltInSectionId {
  return (BUILT_IN_SECTION_IDS as string[]).includes(key);
}

export const AdminDesignStudio: React.FC = () => {
  const {
    lang,
    siteSettings,
    siteDesign,
    customSections,
    saveSiteSettings,
    saveSiteDesign,
    saveCustomSection,
    deleteCustomSection,
  } = useAppData();

  const [studioTab, setStudioTab] = useState<'templates' | 'theme' | 'sections'>('theme');
  const [draft, setDraft] = useState<Omit<SiteDesign, 'updatedAt'>>(siteDesign);
  const [draftPrimaryAccent, setDraftPrimaryAccent] = useState(siteSettings.accentPrimary);
  const [draftSecondaryAccent, setDraftSecondaryAccent] = useState(siteSettings.accentSecondary);
  const [saving, setSaving] = useState(false);

  // Custom section modal state
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<CustomSection | null>(null);
  const [blockForm, setBlockForm] = useState<Omit<CustomSection, 'id' | 'createdAt' | 'updatedAt'>>(
    EMPTY_CUSTOM_SECTION
  );
  const [confirmDeleteBlock, setConfirmDeleteBlock] = useState<CustomSection | null>(null);

  useEffect(() => {
    setDraft({
      themePreset: siteDesign.themePreset,
      bgCanvas: siteDesign.bgCanvas,
      bgSubtle: siteDesign.bgSubtle,
      surfaceDark: siteDesign.surfaceDark,
      inkPrimary: siteDesign.inkPrimary,
      fontPairing: siteDesign.fontPairing,
      borderRadius: siteDesign.borderRadius,
      sectionSpacing: siteDesign.sectionSpacing,
      heroLayout: siteDesign.heroLayout,
      heroPhotoStyle: siteDesign.heroPhotoStyle,
      showHeroBento: siteDesign.showHeroBento,
      showHeroCommitmentCards: siteDesign.showHeroCommitmentCards,
      headerSticky: siteDesign.headerSticky,
      showFooterNewsletter: siteDesign.showFooterNewsletter,
      sectionOrder: [...siteDesign.sectionOrder],
      hiddenSections: [...siteDesign.hiddenSections],
    });
  }, [siteDesign]);

  useEffect(() => {
    setDraftPrimaryAccent(siteSettings.accentPrimary);
    setDraftSecondaryAccent(siteSettings.accentSecondary);
  }, [siteSettings.accentPrimary, siteSettings.accentSecondary]);

  const customMap = useMemo(
    () => new Map(customSections.map((c) => [c.id, c])),
    [customSections]
  );

  // Ensure every built-in & custom section exists in our ordered list
  const normalizedOrder = useMemo(() => {
    const validCustomKeys = new Set(customSections.map((c) => `custom:${c.id}`));
    const result: string[] = [];
    for (const key of draft.sectionOrder) {
      if (isBuiltIn(key) || validCustomKeys.has(key)) {
        if (!result.includes(key)) result.push(key);
      }
    }
    for (const id of BUILT_IN_SECTION_IDS) {
      if (!result.includes(id)) result.push(id);
    }
    for (const c of customSections) {
      const k = `custom:${c.id}`;
      if (!result.includes(k)) result.push(k);
    }
    return result;
  }, [draft.sectionOrder, customSections]);

  const hiddenSet = useMemo(() => new Set(draft.hiddenSections), [draft.hiddenSections]);
  const visibleSections = useMemo(
    () => normalizedOrder.filter((k) => !hiddenSet.has(k)),
    [normalizedOrder, hiddenSet]
  );
  const removedSections = useMemo(
    () => normalizedOrder.filter((k) => hiddenSet.has(k)),
    [normalizedOrder, hiddenSet]
  );

  const hasUnsavedChanges = useMemo(() => {
    return (
      JSON.stringify({
        ...draft,
        sectionOrder: normalizedOrder,
        p: draftPrimaryAccent,
        s: draftSecondaryAccent,
      }) !==
      JSON.stringify({
        themePreset: siteDesign.themePreset,
        bgCanvas: siteDesign.bgCanvas,
        bgSubtle: siteDesign.bgSubtle,
        surfaceDark: siteDesign.surfaceDark,
        inkPrimary: siteDesign.inkPrimary,
        fontPairing: siteDesign.fontPairing,
        borderRadius: siteDesign.borderRadius,
        sectionSpacing: siteDesign.sectionSpacing,
        heroLayout: siteDesign.heroLayout,
        heroPhotoStyle: siteDesign.heroPhotoStyle,
        showHeroBento: siteDesign.showHeroBento,
        showHeroCommitmentCards: siteDesign.showHeroCommitmentCards,
        headerSticky: siteDesign.headerSticky,
        showFooterNewsletter: siteDesign.showFooterNewsletter,
        sectionOrder: siteDesign.sectionOrder,
        hiddenSections: siteDesign.hiddenSections,
        p: siteSettings.accentPrimary,
        s: siteSettings.accentSecondary,
      })
    );
  }, [draft, normalizedOrder, draftPrimaryAccent, draftSecondaryAccent, siteDesign, siteSettings]);

  const applyThemePreset = (preset: DesignThemePreset) => {
    setDraft((prev) => ({
      ...prev,
      themePreset: preset.id,
      bgCanvas: preset.bgCanvas,
      bgSubtle: preset.bgSubtle,
      surfaceDark: preset.surfaceDark,
      inkPrimary: preset.inkPrimary,
      fontPairing: preset.fontPairing,
      borderRadius: preset.borderRadius,
      heroLayout: preset.heroLayout,
    }));
    setDraftPrimaryAccent(preset.accentPrimary);
    setDraftSecondaryAccent(preset.accentSecondary);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await saveSiteDesign({
        ...draft,
        sectionOrder: normalizedOrder.slice(0, 20),
      });
      if (
        draftPrimaryAccent !== siteSettings.accentPrimary ||
        draftSecondaryAccent !== siteSettings.accentSecondary
      ) {
        const { updatedAt: _u, ...restSettings } = siteSettings;
        await saveSiteSettings({
          ...restSettings,
          accentPrimary: draftPrimaryAccent,
          accentSecondary: draftSecondaryAccent,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetSynced = () => {
    setDraft({
      ...DEFAULT_SITE_DESIGN,
      sectionOrder: [...BUILT_IN_SECTION_IDS],
      hiddenSections: [],
    });
    setDraftPrimaryAccent(DEFAULT_SITE_SETTINGS.accentPrimary);
    setDraftSecondaryAccent(DEFAULT_SITE_SETTINGS.accentSecondary);
  };

  const moveVisibleSection = (key: string, direction: -1 | 1) => {
    const visIdx = visibleSections.indexOf(key);
    const targetVisIdx = visIdx + direction;
    if (visIdx < 0 || targetVisIdx < 0 || targetVisIdx >= visibleSections.length) return;
    const swapKey = visibleSections[targetVisIdx];

    const nextOrder = [...normalizedOrder];
    const i1 = nextOrder.indexOf(key);
    const i2 = nextOrder.indexOf(swapKey);
    if (i1 < 0 || i2 < 0) return;
    [nextOrder[i1], nextOrder[i2]] = [nextOrder[i2], nextOrder[i1]];
    setDraft((prev) => ({ ...prev, sectionOrder: nextOrder }));
  };

  const hideSection = (key: string) => {
    if (visibleSections.length <= 1) return; // Always keep at least 1 section visible
    setDraft((prev) => ({
      ...prev,
      sectionOrder: normalizedOrder,
      hiddenSections: Array.from(new Set([...prev.hiddenSections, key])),
    }));
  };

  const restoreSection = (key: string) => {
    setDraft((prev) => ({
      ...prev,
      sectionOrder: normalizedOrder,
      hiddenSections: prev.hiddenSections.filter((k) => k !== key),
    }));
  };

  const openCreateBlock = (blockType: CustomBlockType = 'banner') => {
    setEditingBlock(null);
    setBlockForm({
      ...EMPTY_CUSTOM_SECTION,
      blockType,
      surface: blockType === 'banner' ? 'dark' : blockType === 'quote' ? 'subtle' : 'canvas',
    });
    setBlockModalOpen(true);
  };

  const openEditBlock = (sec: CustomSection) => {
    setEditingBlock(sec);
    setBlockForm({
      blockType: sec.blockType,
      surface: sec.surface,
      titleMn: sec.titleMn,
      titleEn: sec.titleEn,
      subtitleMn: sec.subtitleMn,
      subtitleEn: sec.subtitleEn,
      bodyMn: sec.bodyMn,
      bodyEn: sec.bodyEn,
      ctaLabelMn: sec.ctaLabelMn,
      ctaLabelEn: sec.ctaLabelEn,
      ctaHref: sec.ctaHref,
      imageUrl: sec.imageUrl,
      item1TitleMn: sec.item1TitleMn,
      item1TitleEn: sec.item1TitleEn,
      item1DescMn: sec.item1DescMn,
      item1DescEn: sec.item1DescEn,
      item2TitleMn: sec.item2TitleMn,
      item2TitleEn: sec.item2TitleEn,
      item2DescMn: sec.item2DescMn,
      item2DescEn: sec.item2DescEn,
      item3TitleMn: sec.item3TitleMn,
      item3TitleEn: sec.item3TitleEn,
      item3DescMn: sec.item3DescMn,
      item3DescEn: sec.item3DescEn,
      published: sec.published,
    });
    setBlockModalOpen(true);
  };

  const getSectionLabel = (key: string): { title: string; subtitle: string; isCustom: boolean; block?: CustomSection } => {
    if (isBuiltIn(key)) {
      const meta = BUILT_IN_SECTIONS_META[key];
      return {
        title: pickLang(lang, meta.nameMn, meta.nameEn),
        subtitle: pickLang(lang, meta.descMn, meta.descEn),
        isCustom: false,
      };
    }
    const id = key.startsWith('custom:') ? key.slice('custom:'.length) : key;
    const block = customMap.get(id);
    if (!block) {
      return { title: id, subtitle: '', isCustom: true };
    }
    const bMeta = BLOCK_TYPE_META[block.blockType];
    return {
      title: pickLang(lang, block.titleMn, block.titleEn),
      subtitle: `${pickLang(lang, bMeta.nameMn, bMeta.nameEn)} · ${
        block.published
          ? lang === 'mn'
            ? 'Нийтлэгдсэн'
            : 'Published'
          : lang === 'mn'
            ? 'Ноорог'
            : 'Draft'
      }`,
      isCustom: true,
      block,
    };
  };

  // Preview visual metrics
  const previewRadius =
    draft.borderRadius === 'rounded' ? '14px' : draft.borderRadius === 'balanced' ? '8px' : '2px';
  const previewBtnRadius =
    draft.borderRadius === 'rounded' ? '9999px' : draft.borderRadius === 'balanced' ? '6px' : '2px';
  const previewFonts = FONT_PAIRING_META[draft.fontPairing] ?? FONT_PAIRING_META.modern;

  return (
    <div className="space-y-6">
      {/* Studio Header Bar */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#1F2024]">
            {lang === 'mn' ? 'Вэбсайтын Дизайн Удирдах' : 'Website Design Studio'}
          </h2>
          <p className="text-xs text-[#5F616A]">
            {lang === 'mn'
              ? 'Одоо ашиглаж буй загвараа өөрчлөх, өнгө фонт сайжруулах, хэсэг хасах болон шинээр нэмэх.'
              : 'Modify theme colors, typography, and hero layouts, reorder or hide sections, and add custom blocks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ResetDefaultTemplateButton
            variant="pill"
            disabled={saving}
            onResetSuccess={handleResetSynced}
          />

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)',
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-50 hover:opacity-95"
          >
            <Save className="w-3.5 h-3.5" />
            {saving
              ? lang === 'mn'
                ? 'Хадгалж байна...'
                : 'Saving...'
              : hasUnsavedChanges
                ? lang === 'mn'
                  ? 'Өөрчлөлт хадгалах *'
                  : 'Save Changes *'
                : lang === 'mn'
                  ? 'Дизайн хадгалах'
                  : 'Save Design'}
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap sm:inline-flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-black/[0.08] w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setStudioTab('templates')}
          className={`flex-1 sm:flex-initial justify-center min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            studioTab === 'templates'
              ? 'bg-[#3B3B40] text-white'
              : 'text-[#5F616A] hover:text-[#1F2024]'
          }`}
        >
          <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lang === 'mn'
              ? `Бэлэн загварууд (${READY_MADE_TEMPLATES.length})`
              : `Ready-Made Templates (${READY_MADE_TEMPLATES.length})`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('theme')}
          className={`flex-1 sm:flex-initial justify-center min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            studioTab === 'theme' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A] hover:text-[#1F2024]'
          }`}
        >
          <Palette className="w-3.5 h-3.5 shrink-0" />
          <span>{lang === 'mn' ? 'Загвар, өнгө ба фонт' : 'Theme, Colors & Layout'}</span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('sections')}
          className={`flex-1 sm:flex-initial justify-center min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            studioTab === 'sections'
              ? 'bg-[#3B3B40] text-white'
              : 'text-[#5F616A] hover:text-[#1F2024]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lang === 'mn'
              ? `Хуудасны хэсгүүд (${visibleSections.length})`
              : `Page Sections (${visibleSections.length})`}
          </span>
        </button>
      </div>

      {/* READY-MADE TEMPLATES GALLERY */}
      {studioTab === 'templates' && (
        <AdminTemplateGallery onTemplateApplied={() => setStudioTab('theme')} />
      )}

      {/* Main 2-Column Studio + Live Preview */}
      {studioTab !== 'templates' && (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: CONTROLS */}
        <div className="xl:col-span-7 space-y-6 min-w-0">
          {studioTab === 'theme' && (
            <>
              {/* Quick Link to 13 Ready-Made Archetype Templates */}
              <div className="bg-[#FAFBFD] rounded-3xl border border-black/[0.08] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-display text-sm font-bold text-[#1F2024]">
                    {lang === 'mn'
                      ? `${READY_MADE_TEMPLATES.length} бэлэн салбарын загвараас сонгох уу?`
                      : `Looking for a complete look from ${READY_MADE_TEMPLATES.length} NGO archetypes?`}
                  </div>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Байгууллагынхаа салбарт тохирсон өнгө, фонт, бүтцийг нэг товчоор солиорой.'
                      : 'Switch complete palette, typography, hero structure, and custom sections in one click.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStudioTab('templates')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F2024] text-white text-xs font-semibold shrink-0 cursor-pointer hover:opacity-90"
                >
                  <LayoutTemplate className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'mn'
                      ? `Загварын сан (${READY_MADE_TEMPLATES.length})`
                      : `Browse Gallery (${READY_MADE_TEMPLATES.length})`}
                  </span>
                </button>
              </div>

              {/* 1. One-click Curated Design Themes */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-4 sm:p-6 space-y-4">
                <div className="space-y-0.5">
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn' ? '1. Бэлэн дизайны загварууд' : '1. Design Theme Presets'}
                  </h3>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Нэг товшилтоор өнгө, фонт, булангийн хэлбэр болон нүүр хэсгийн загварыг бүхэлд нь өөрчилнө.'
                      : 'Switch complete palette, typography, corner geometry, and hero style in one click.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DESIGN_THEME_PRESETS.map((preset) => {
                    const active = draft.themePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyThemePreset(preset)}
                        className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer space-y-2.5 ${
                          active
                            ? 'border-[#1F2024] bg-[#FAFBFD]'
                            : 'border-black/[0.08] hover:border-black/25 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.bgCanvas }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.surfaceDark }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.accentPrimary }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.accentSecondary }}
                            />
                          </div>
                          {active && <Check className="w-4 h-4 text-[#1F2024]" />}
                        </div>
                        <div>
                          <div className="font-display text-sm font-bold text-[#1F2024]">
                            {pickLang(lang, preset.nameMn, preset.nameEn)}
                          </div>
                          <p className="text-xs text-[#5F616A] mt-0.5 leading-snug">
                            {pickLang(lang, preset.descMn, preset.descEn)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Hero Layout & Elements */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
                <div className="space-y-0.5">
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn' ? '2. Нүүр хэсгийн бүтэц (Hero)' : '2. Hero Layout & Visuals'}
                  </h3>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Вэбсайтын хамгийн эхний дэлгэцийн бүтэц, зургийн эффект болон картуудыг тохируулах.'
                      : 'Choose how the top hero banner arranges headlines, portraits, and impact stats.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'bento',
                        mn: 'Бенто 5 багана',
                        en: '5-Column Bento',
                        descMn: 'Төвийн гарчиг + 5 баганат шаталсан карт',
                        descEn: 'Centered title + staggered 5-card grid',
                      },
                      {
                        id: 'split',
                        mn: 'Хос багана (Split)',
                        en: 'Editorial Split',
                        descMn: 'Зүүн талд гарчиг, баруун талд зурагт карт',
                        descEn: 'Headline left, visual media grid right',
                      },
                      {
                        id: 'minimal',
                        mn: 'Энгийн минимал',
                        en: 'Clean Minimal',
                        descMn: 'Товч гарчиг + доороо 3 нөлөөллийн карт',
                        descEn: 'Focused headline + 3-card stat strip',
                      },
                      {
                        id: 'editorial_banner',
                        mn: 'Сэтгүүл витрин',
                        en: 'Editorial Banner',
                        descMn: 'Өргөн бараан витрин зураг + тоон мөр',
                        descEn: 'Wide dark feature showcase + impact ledger',
                      },
                      {
                        id: 'campaign_focus',
                        mn: 'Аяны онцлох',
                        en: 'Campaign Focus',
                        descMn: 'Том тоон онцгой самбар + шууд уриалга',
                        descEn: 'Asymmetric spotlight stat card + field cards',
                      },
                      {
                        id: 'compact_directory',
                        mn: 'Салбарын лавлах',
                        en: 'Directory Hub',
                        descMn: 'Гол самбар + 4 салбарын шууд товч',
                        descEn: 'Compact banner + 4 sector quick-jump tiles',
                      },
                    ] as {
                      id: HeroLayoutStyle;
                      mn: string;
                      en: string;
                      descMn: string;
                      descEn: string;
                    }[]
                  ).map((item) => {
                    const active = draft.heroLayout === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, themePreset: 'custom', heroLayout: item.id }))
                        }
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer space-y-2 ${
                          active
                            ? 'border-[#1F2024] bg-[#FAFBFD]'
                            : 'border-black/[0.08] hover:border-black/25'
                        }`}
                      >
                        {/* Mini schematic */}
                        <div className="h-12 rounded-xl bg-[#F7F8FA] p-2 flex flex-col justify-between">
                          {item.id === 'bento' && (
                            <>
                              <div className="w-1/2 h-1.5 rounded bg-[#1F2024]/30 mx-auto" />
                              <div className="grid grid-cols-5 gap-1 items-end h-6">
                                <div className="h-5 rounded-xs bg-[#3B3B40]" />
                                <div
                                  className="h-6 rounded-xs"
                                  style={{ backgroundColor: draftPrimaryAccent }}
                                />
                                <div className="h-3.5 rounded-xs bg-[#3B3B40]" />
                                <div
                                  className="h-6 rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                                <div className="h-5 rounded-xs bg-[#3B3B40]" />
                              </div>
                            </>
                          )}
                          {item.id === 'split' && (
                            <div className="grid grid-cols-2 gap-1.5 h-full">
                              <div className="flex flex-col justify-center gap-1">
                                <div className="w-4/5 h-1.5 rounded bg-[#1F2024]/40" />
                                <div className="w-3/5 h-1 rounded bg-[#1F2024]/20" />
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <div
                                  className="rounded-xs"
                                  style={{ backgroundColor: draftPrimaryAccent }}
                                />
                                <div
                                  className="rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                              </div>
                            </div>
                          )}
                          {item.id === 'minimal' && (
                            <>
                              <div className="w-2/3 h-1.5 rounded bg-[#1F2024]/35 mx-auto mt-1" />
                              <div className="grid grid-cols-3 gap-1 h-4">
                                <div className="rounded-xs bg-[#3B3B40]" />
                                <div
                                  className="rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                                <div className="rounded-xs bg-[#1F2024]/15" />
                              </div>
                            </>
                          )}
                          {item.id === 'editorial_banner' && (
                            <>
                              <div className="w-3/4 h-1.5 rounded bg-[#1F2024]/35" />
                              <div className="grid grid-cols-12 gap-1 h-5">
                                <div
                                  className="col-span-7 rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                                <div className="col-span-5 rounded-xs bg-[#3B3B40]" />
                              </div>
                            </>
                          )}
                          {item.id === 'campaign_focus' && (
                            <div className="grid grid-cols-12 gap-1.5 h-full">
                              <div className="col-span-7 flex flex-col justify-center gap-1">
                                <div className="w-4/5 h-1.5 rounded bg-[#1F2024]/40" />
                                <div
                                  className="w-1/2 h-1.5 rounded-xs"
                                  style={{ backgroundColor: draftPrimaryAccent }}
                                />
                              </div>
                              <div className="col-span-5 flex flex-col gap-1">
                                <div className="h-4 rounded-xs bg-[#3B3B40]" />
                                <div
                                  className="h-3 rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                              </div>
                            </div>
                          )}
                          {item.id === 'compact_directory' && (
                            <>
                              <div className="h-3.5 rounded-xs bg-[#1F2024]/12" />
                              <div className="grid grid-cols-4 gap-1 h-3.5">
                                <div className="rounded-xs bg-[#3B3B40]" />
                                <div
                                  className="rounded-xs"
                                  style={{ backgroundColor: draftPrimaryAccent }}
                                />
                                <div className="rounded-xs bg-[#1F2024]/20" />
                                <div
                                  className="rounded-xs"
                                  style={{ backgroundColor: draftSecondaryAccent }}
                                />
                              </div>
                            </>
                          )}
                        </div>
                        <div>
                          <div className="font-display text-xs font-bold text-[#1F2024]">
                            {pickLang(lang, item.mn, item.en)}
                          </div>
                          <p className="text-[11px] text-[#5F616A] mt-0.5 leading-snug">
                            {pickLang(lang, item.descMn, item.descEn)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Hero Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/[0.06]">
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <span className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Нүүрний картууд харуулах' : 'Show Hero Showcase Cards'}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.showHeroBento}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, showHeroBento: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#3B3B40]"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <span className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Доод онцлох картууд' : 'Show Commitment Cards'}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.showHeroCommitmentCards}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, showHeroCommitmentCards: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#3B3B40]"
                    />
                  </label>

                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8FA]">
                    <span className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Зургийн өнгөний эффект' : 'Hero Portrait Color Style'}
                    </span>
                    <div className="flex items-center gap-1 p-0.5 bg-white rounded-lg border border-black/[0.08]">
                      {(['duotone', 'natural'] as HeroPhotoStyle[]).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, heroPhotoStyle: style }))}
                          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            draft.heroPhotoStyle === style
                              ? 'bg-[#3B3B40] text-white'
                              : 'text-[#5F616A]'
                          }`}
                        >
                          {style === 'duotone'
                            ? lang === 'mn'
                              ? 'Хос өнгө (Duotone)'
                              : 'Duotone Tint'
                            : lang === 'mn'
                              ? 'Байгалийн өнгө'
                              : 'Natural Photo'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Surface & Accent Palette */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#1F2024]">
                  {lang === 'mn' ? '3. Өнгө ба гадаргуу' : '3. Colors & Surfaces'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    {
                      labelMn: 'Гол онцлох өнгө',
                      labelEn: 'Primary Accent',
                      val: draftPrimaryAccent,
                      set: (v: string) => {
                        setDraftPrimaryAccent(v);
                        setDraft((p) => ({ ...p, themePreset: 'custom' }));
                      },
                    },
                    {
                      labelMn: 'Хоёрдогч өнгө',
                      labelEn: 'Secondary Accent',
                      val: draftSecondaryAccent,
                      set: (v: string) => {
                        setDraftSecondaryAccent(v);
                        setDraft((p) => ({ ...p, themePreset: 'custom' }));
                      },
                    },
                    {
                      labelMn: 'Үндсэн дэвсгэр',
                      labelEn: 'Page Canvas',
                      val: draft.bgCanvas,
                      set: (v: string) =>
                        setDraft((p) => ({ ...p, themePreset: 'custom', bgCanvas: v })),
                    },
                    {
                      labelMn: 'Туслах дэвсгэр',
                      labelEn: 'Subtle Band',
                      val: draft.bgSubtle,
                      set: (v: string) =>
                        setDraft((p) => ({ ...p, themePreset: 'custom', bgSubtle: v })),
                    },
                    {
                      labelMn: 'Харанхуй карт',
                      labelEn: 'Dark Card Surface',
                      val: draft.surfaceDark,
                      set: (v: string) =>
                        setDraft((p) => ({ ...p, themePreset: 'custom', surfaceDark: v })),
                    },
                    {
                      labelMn: 'Үндсэн текстийн өнгө',
                      labelEn: 'Primary Ink',
                      val: draft.inkPrimary,
                      set: (v: string) =>
                        setDraft((p) => ({ ...p, themePreset: 'custom', inkPrimary: v })),
                    },
                  ].map((c) => (
                    <div key={c.labelEn} className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(c.val) ? c.val : '#FFFFFF'}
                        onChange={(e) => c.set(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-black/15 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-[#5F616A] truncate">
                          {pickLang(lang, c.labelMn, c.labelEn)}
                        </div>
                        <input
                          type="text"
                          value={c.val}
                          onChange={(e) => c.set(e.target.value)}
                          className="w-full px-2 py-1 mt-0.5 rounded-md border border-black/[0.1] font-mono text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Typography, Corner Radius & Spacing */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
                <h3 className="font-display text-base font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? '4. Үсгийн фонт, булан ба зай хэмжээ'
                    : '4. Typography, Radius & Density'}
                </h3>

                {/* Font Pairings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(Object.keys(FONT_PAIRING_META) as FontPairing[]).map((fp) => {
                    const meta = FONT_PAIRING_META[fp];
                    const active = draft.fontPairing === fp;
                    return (
                      <button
                        key={fp}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, themePreset: 'custom', fontPairing: fp }))
                        }
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer ${
                          active
                            ? 'border-[#1F2024] bg-[#FAFBFD]'
                            : 'border-black/[0.08] hover:border-black/25'
                        }`}
                      >
                        <div
                          className="text-base font-bold text-[#1F2024] leading-snug"
                          style={{ fontFamily: meta.displayFont }}
                        >
                          {lang === 'mn' ? 'Иргэний Оролцоо' : 'Civic Impact'}
                        </div>
                        <div className="text-[11px] text-[#5F616A] mt-1">
                          {pickLang(lang, meta.nameMn, meta.nameEn)}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Border Radius & Spacing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/[0.06]">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Карт ба товчны булан' : 'Corner Radius'}
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'rounded', mn: 'Бөөрөнхий', en: 'Rounded' },
                          { id: 'balanced', mn: 'Дунд', en: 'Balanced' },
                          { id: 'sharp', mn: 'Хурц', en: 'Sharp' },
                        ] as { id: BorderRadiusStyle; mn: string; en: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({ ...p, themePreset: 'custom', borderRadius: r.id }))
                          }
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                            draft.borderRadius === r.id
                              ? 'bg-[#3B3B40] text-white border-[#3B3B40]'
                              : 'bg-white text-[#5F616A] border-black/[0.1]'
                          }`}
                        >
                          {pickLang(lang, r.mn, r.en)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Хэсэг хоорондын зай' : 'Section Spacing'}
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'compact', mn: 'Шахмал', en: 'Compact' },
                          { id: 'comfortable', mn: 'Стандарт', en: 'Standard' },
                          { id: 'spacious', mn: 'Уужим', en: 'Spacious' },
                        ] as { id: SectionSpacing; mn: string; en: string }[]
                      ).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, sectionSpacing: sp.id }))}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                            draft.sectionSpacing === sp.id
                              ? 'bg-[#3B3B40] text-white border-[#3B3B40]'
                              : 'bg-white text-[#5F616A] border-black/[0.1]'
                          }`}
                        >
                          {pickLang(lang, sp.mn, sp.en)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Header & Footer toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/[0.06]">
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <span className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn' ? 'Дээд цэс наалттай (Sticky)' : 'Sticky Navigation Header'}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.headerSticky}
                      onChange={(e) => setDraft((p) => ({ ...p, headerSticky: e.target.checked }))}
                      className="w-4 h-4 accent-[#3B3B40]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F8FA] cursor-pointer">
                    <span className="text-xs font-semibold text-[#1F2024]">
                      {lang === 'mn'
                        ? 'Хөл хэсэгт товхимол харуулах'
                        : 'Show Footer Newsletter Form'}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.showFooterNewsletter}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, showFooterNewsletter: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#3B3B40]"
                    />
                  </label>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: PAGE SECTIONS (REORDER / REMOVE / ADD CUSTOM) */}
          {studioTab === 'sections' && (
            <div className="space-y-5">
              {/* Quick Add Custom Section Bar */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="font-display text-base font-bold text-[#1F2024]">
                      {lang === 'mn' ? 'Шинэ хэсэг нэмэх' : 'Add a New Section'}
                    </h3>
                    <p className="text-xs text-[#5F616A]">
                      {lang === 'mn'
                        ? 'Баннер, зурагтай тайлбар, эшлэл, 3 багана эсвэл FAQ хэсгийг хуудас руу нэмээрэй.'
                        : 'Insert custom banners, split feature stories, quotes, 3-column pillars, or FAQs.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateBlock('banner')}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {lang === 'mn' ? 'Шинэ блок нэмэх' : 'Add Custom Block'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(Object.keys(BLOCK_TYPE_META) as CustomBlockType[]).map((bt) => {
                    const meta = BLOCK_TYPE_META[bt];
                    return (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => openCreateBlock(bt)}
                        className="p-3 rounded-2xl border border-black/[0.08] hover:border-[#1F2024] bg-[#FAFBFD] hover:bg-white text-left transition-colors cursor-pointer space-y-1.5"
                      >
                        <div className="text-[#3B3B40]">{meta.icon}</div>
                        <div className="text-[11px] font-bold text-[#1F2024] leading-tight">
                          {pickLang(lang, meta.nameMn, meta.nameEn)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Ordered Sections */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
                <div className="space-y-0.5">
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn'
                      ? 'Вэбсайт дээр харагдаж буй хэсгүүд (Дараалал)'
                      : 'Active Page Sections (Vertical Order)'}
                  </h3>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Сум товчоор дээш доош зөөж байрлал солих, эсвэл нүдний товчоор вэбсайтаас хасаарай. Өөрчлөлтөө дээрх "Дизайн хадгалах" товчоор баталгаажуулна.'
                      : 'Use arrows to reorder sections or hide sections from the public page. Click "Save Design" above to publish layout changes.'}
                  </p>
                </div>

                <div className="divide-y divide-black/[0.06] border border-black/[0.08] rounded-2xl overflow-hidden">
                  {visibleSections.map((key, idx) => {
                    const info = getSectionLabel(key);
                    return (
                      <div
                        key={key}
                        className="p-3.5 sm:p-4 bg-white hover:bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono tabular-nums text-xs font-bold text-[#7C7E88] w-6 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-bold text-[#1F2024] truncate">
                              {info.title}
                            </div>
                            <div className="text-[11px] text-[#5F616A] truncate">
                              {info.isCustom
                                ? info.subtitle
                                : `${lang === 'mn' ? 'Үндсэн хэсэг' : 'Built-in'} · ${info.subtitle}`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveVisibleSection(key, -1)}
                            title={lang === 'mn' ? 'Дээш зөөх' : 'Move up'}
                            className="p-1.5 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === visibleSections.length - 1}
                            onClick={() => moveVisibleSection(key, 1)}
                            title={lang === 'mn' ? 'Доош зөөх' : 'Move down'}
                            className="p-1.5 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          {info.isCustom && info.block && (
                            <button
                              type="button"
                              onClick={() => openEditBlock(info.block!)}
                              title={lang === 'mn' ? 'Засах' : 'Edit'}
                              className="p-1.5 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={visibleSections.length <= 1}
                            onClick={() => hideSection(key)}
                            title={lang === 'mn' ? 'Хуудаснаас хасах (нуух)' : 'Remove from page'}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 disabled:opacity-30 cursor-pointer"
                          >
                            <EyeOff className="w-4 h-4" />
                          </button>
                          {info.isCustom && info.block && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteBlock(info.block!)}
                              title={lang === 'mn' ? 'Бүрмөсөн устгах' : 'Delete permanently'}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Removed / Hidden Sections Tray */}
              {removedSections.length > 0 && (
                <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-3">
                  <h3 className="font-display text-sm font-bold text-[#1F2024]">
                    {lang === 'mn'
                      ? `Хассан / Нуусан хэсгүүд (${removedSections.length})`
                      : `Removed / Hidden Sections (${removedSections.length})`}
                  </h3>
                  <div className="divide-y divide-black/[0.06] border border-black/[0.08] rounded-2xl overflow-hidden">
                    {removedSections.map((key) => {
                      const info = getSectionLabel(key);
                      return (
                        <div
                          key={key}
                          className="p-3.5 bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#5F616A] truncate">
                              {info.title}
                            </div>
                            <div className="text-[11px] text-[#7C7E88] truncate">
                              {info.subtitle}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => restoreSection(key)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-black/[0.12] text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {lang === 'mn' ? 'Буцааж нэмэх' : 'Restore'}
                            </button>
                            {info.isCustom && info.block && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBlock(info.block!)}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: LIVE MINIATURE WEBSITE PREVIEW */}
        <div className="xl:col-span-5 xl:sticky xl:top-6 space-y-3 min-w-0">
          <div className="bg-white rounded-3xl border border-black/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F2024]">
                <Sparkles className="w-3.5 h-3.5 text-[#5F616A]" />
                {lang === 'mn' ? 'Шууд урьдчилан харах' : 'Live Design Preview'}
              </div>
              <span className="text-[11px] font-mono text-[#7C7E88]">
                {draft.heroLayout} · {draft.borderRadius}
              </span>
            </div>

            {/* Browser Mockup Frame */}
            <div
              className="rounded-2xl border border-black/[0.12] overflow-hidden shadow-xs"
              style={{
                backgroundColor: draft.bgCanvas,
                color: draft.inkPrimary,
                fontFamily: previewFonts.bodyFont,
              }}
            >
              {/* Mini Header */}
              <div
                className="px-3 sm:px-4 py-2.5 border-b border-black/[0.06] flex items-center justify-between gap-2 min-w-0 overflow-hidden"
                style={{ backgroundColor: draft.bgCanvas }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <OrgLogoMark
                    logoUrl={siteSettings.logoUrl}
                    orgName={pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
                    size="sm"
                    primaryAccent={draftPrimaryAccent}
                    secondaryAccent={draftSecondaryAccent}
                  />
                  <span
                    className="text-[11px] font-bold truncate max-w-[90px] sm:max-w-[110px]"
                    style={{ fontFamily: previewFonts.displayFont }}
                  >
                    {pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-[9px] opacity-65 min-w-0 overflow-hidden">
                  {!hiddenSet.has('projects') && <span className="truncate">{lang === 'mn' ? 'Төсөл' : 'Projects'}</span>}
                  {!hiddenSet.has('news') && <span className="truncate">{lang === 'mn' ? 'Мэдээ' : 'News'}</span>}
                  {!hiddenSet.has('reports') && <span className="truncate">{lang === 'mn' ? 'Тайлан' : 'Reports'}</span>}
                </div>
                <span
                  className="px-2 py-0.5 text-[9px] font-bold shrink-0"
                  style={{
                    backgroundColor: draftPrimaryAccent,
                    color: '#181A14',
                    borderRadius: previewBtnRadius,
                  }}
                >
                  {lang === 'mn' ? 'Нэгдэх' : 'Join'}
                </span>
              </div>

              {/* Mini Sections Stack */}
              <div className="max-h-[540px] overflow-y-auto divide-y divide-black/[0.05]">
                {visibleSections.map((key) => {
                  if (key === 'hero') {
                    return (
                      <div
                        key="preview-hero"
                        className="p-4 space-y-3"
                        style={{ backgroundColor: draft.bgCanvas }}
                      >
                        <div
                          className={
                            draft.heroLayout === 'split'
                              ? 'grid grid-cols-12 gap-2.5 items-center'
                              : 'text-center space-y-2'
                          }
                        >
                          <div className={draft.heroLayout === 'split' ? 'col-span-7 space-y-1.5' : 'space-y-1.5'}>
                            <div
                              className="text-sm font-extrabold leading-tight"
                              style={{ fontFamily: previewFonts.displayFont }}
                            >
                              {pickLang(lang, siteSettings.heroPrefixMn, siteSettings.heroPrefixEn)}{' '}
                              <span style={{ color: draftSecondaryAccent }}>
                                {pickLang(
                                  lang,
                                  siteSettings.heroAccentSecondaryMn,
                                  siteSettings.heroAccentSecondaryEn
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 justify-center">
                              <span
                                className="px-2.5 py-1 text-[9px] font-bold"
                                style={{
                                  backgroundColor: draftPrimaryAccent,
                                  color: '#181A14',
                                  borderRadius: previewBtnRadius,
                                }}
                              >
                                {lang === 'mn' ? 'Төслүүд' : 'Explore'}
                              </span>
                              <span
                                className="px-2.5 py-1 text-[9px] font-bold text-white"
                                style={{
                                  backgroundColor: draftSecondaryAccent,
                                  borderRadius: previewBtnRadius,
                                }}
                              >
                                {lang === 'mn' ? 'Нэгдэх' : 'Volunteer'}
                              </span>
                            </div>
                          </div>

                          {draft.showHeroBento && draft.heroLayout === 'split' && (
                            <div className="col-span-5 grid grid-cols-2 gap-1.5">
                              <div
                                className="h-16"
                                style={{
                                  backgroundColor: draftPrimaryAccent,
                                  borderRadius: previewRadius,
                                }}
                              />
                              <div
                                className="h-16"
                                style={{
                                  backgroundColor: draft.surfaceDark,
                                  borderRadius: previewRadius,
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {draft.showHeroBento && draft.heroLayout === 'bento' && (
                          <div className="grid grid-cols-5 gap-1.5 items-end pt-1">
                            <div className="space-y-1">
                              <div
                                className="h-14 p-1.5 text-[9px] font-mono font-bold"
                                style={{
                                  backgroundColor: draft.surfaceDark,
                                  color: draftPrimaryAccent,
                                  borderRadius: previewRadius,
                                }}
                              >
                                68%
                              </div>
                              {draft.showHeroCommitmentCards && (
                                <div
                                  className="h-5"
                                  style={{
                                    backgroundColor: draftSecondaryAccent,
                                    borderRadius: previewRadius,
                                  }}
                                />
                              )}
                            </div>
                            <div
                              className="h-16"
                              style={{
                                backgroundColor: draftPrimaryAccent,
                                borderRadius: previewRadius,
                                opacity: draft.heroPhotoStyle === 'duotone' ? 0.92 : 0.65,
                              }}
                            />
                            <div
                              className="h-11"
                              style={{
                                backgroundColor: draft.surfaceDark,
                                borderRadius: previewRadius,
                              }}
                            />
                            <div
                              className="h-16"
                              style={{
                                backgroundColor: draftSecondaryAccent,
                                borderRadius: previewRadius,
                                opacity: draft.heroPhotoStyle === 'duotone' ? 0.92 : 0.65,
                              }}
                            />
                            <div className="space-y-1">
                              <div
                                className="h-14 p-1.5 text-[9px] font-mono font-bold"
                                style={{
                                  backgroundColor: draft.surfaceDark,
                                  color: draftSecondaryAccent,
                                  borderRadius: previewRadius,
                                }}
                              >
                                94%
                              </div>
                              {draft.showHeroCommitmentCards && (
                                <div
                                  className="h-5"
                                  style={{
                                    backgroundColor: draftPrimaryAccent,
                                    borderRadius: previewRadius,
                                  }}
                                />
                              )}
                            </div>
                          </div>
                        )}

                        {draft.showHeroBento && draft.heroLayout === 'minimal' && (
                          <div className="grid grid-cols-3 gap-1.5 pt-1">
                            <div
                              className="h-10 p-1.5 text-[9px] font-mono font-bold"
                              style={{
                                backgroundColor: draft.surfaceDark,
                                color: draftPrimaryAccent,
                                borderRadius: previewRadius,
                              }}
                            >
                              68%
                            </div>
                            <div
                              className="h-10"
                              style={{
                                backgroundColor: draftSecondaryAccent,
                                borderRadius: previewRadius,
                              }}
                            />
                            <div
                              className="h-10 p-1.5 text-[9px] font-mono font-bold"
                              style={{
                                backgroundColor: draft.bgSubtle,
                                color: draft.inkPrimary,
                                borderRadius: previewRadius,
                              }}
                            >
                              94%
                            </div>
                          </div>
                        )}

                        {draft.showHeroBento && draft.heroLayout === 'editorial_banner' && (
                          <div
                            className="grid grid-cols-12 overflow-hidden pt-0"
                            style={{
                              backgroundColor: draft.surfaceDark,
                              borderRadius: previewRadius,
                            }}
                          >
                            <div
                              className="col-span-7 h-16 p-2 flex items-end text-[9px] font-bold text-white"
                              style={{
                                background: `linear-gradient(135deg, ${draftSecondaryAccent} 0%, ${draft.surfaceDark} 100%)`,
                              }}
                            >
                              Feature Story
                            </div>
                            <div className="col-span-5 p-2 flex flex-col justify-between text-white">
                              <span
                                className="text-[10px] font-mono font-bold"
                                style={{ color: draftPrimaryAccent }}
                              >
                                68%
                              </span>
                              <span
                                className="text-[10px] font-mono font-bold"
                                style={{ color: draftSecondaryAccent }}
                              >
                                94%
                              </span>
                            </div>
                          </div>
                        )}

                        {draft.showHeroBento && draft.heroLayout === 'campaign_focus' && (
                          <div className="grid grid-cols-12 gap-1.5 pt-1">
                            <div
                              className="col-span-7 h-12 p-2 flex items-center justify-between text-[9px] font-mono font-bold"
                              style={{
                                backgroundColor: draft.surfaceDark,
                                color: draftPrimaryAccent,
                                borderRadius: previewRadius,
                              }}
                            >
                              <span>68%</span>
                              <span className="text-white/75 text-[8px]">Campaign</span>
                            </div>
                            <div
                              className="col-span-5 h-12 p-2 text-[8px] font-bold text-white flex items-end"
                              style={{
                                backgroundColor: draftSecondaryAccent,
                                borderRadius: previewRadius,
                              }}
                            >
                              Action
                            </div>
                          </div>
                        )}

                        {draft.showHeroBento && draft.heroLayout === 'compact_directory' && (
                          <div className="grid grid-cols-4 gap-1 pt-1">
                            {['01', '02', '03', '04'].map((idx) => (
                              <div
                                key={idx}
                                className="p-1.5 border border-black/[0.08] text-[9px] font-mono font-bold"
                                style={{
                                  backgroundColor: draft.bgSubtle,
                                  color: draft.inkPrimary,
                                  borderRadius: previewRadius,
                                }}
                              >
                                {idx}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const info = getSectionLabel(key);
                  const isSubtle =
                    key === 'stats' || key === 'partners' || key === 'reports' || key === 'faq';
                  let bg = isSubtle ? draft.bgSubtle : draft.bgCanvas;
                  let fg = draft.inkPrimary;
                  if (info.block) {
                    if (info.block.surface === 'dark') {
                      bg = draft.surfaceDark;
                      fg = '#FFFFFF';
                    } else if (info.block.surface === 'subtle') {
                      bg = draft.bgSubtle;
                    } else if (info.block.surface === 'accent_primary') {
                      bg = draftPrimaryAccent;
                      fg = '#181A14';
                    } else if (info.block.surface === 'accent_secondary') {
                      bg = draftSecondaryAccent;
                      fg = '#FFFFFF';
                    }
                  }

                  return (
                    <div
                      key={`preview-${key}`}
                      className="px-4 py-3 flex items-center justify-between gap-2"
                      style={{ backgroundColor: bg, color: fg }}
                    >
                      <span
                        className="text-[11px] font-bold truncate"
                        style={{ fontFamily: previewFonts.displayFont }}
                      >
                        {info.title}
                      </span>
                      <span className="text-[9px] opacity-60 font-mono shrink-0">
                        {info.isCustom ? info.block?.blockType : key}
                      </span>
                    </div>
                  );
                })}

                {/* Mini Footer */}
                <div
                  className="px-4 py-3 flex items-center justify-between text-[9px]"
                  style={{ backgroundColor: draft.bgSubtle, color: draft.inkPrimary }}
                >
                  <span className="opacity-70">Footer</span>
                  {draft.showFooterNewsletter && (
                    <span
                      className="px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: draftPrimaryAccent,
                        color: '#181A14',
                        borderRadius: previewBtnRadius,
                      }}
                    >
                      Newsletter
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ADD / EDIT CUSTOM SECTION MODAL */}
      {blockModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setBlockModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F2024]">
                {editingBlock
                  ? lang === 'mn'
                    ? 'Нэмэлт хэсэг засах'
                    : 'Edit Custom Section'
                  : lang === 'mn'
                    ? 'Вэбсайтад шинэ хэсэг нэмэх'
                    : 'Add New Custom Section'}
              </h3>
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F7F8FA] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  await saveCustomSection(blockForm, editingBlock?.id);
                  setBlockModalOpen(false);
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4"
            >
              {/* Block Type & Surface */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'Хэсгийн төрөл' : 'Block Type'}
                  </label>
                  <select
                    value={blockForm.blockType}
                    onChange={(e) =>
                      setBlockForm((p) => ({ ...p, blockType: e.target.value as CustomBlockType }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  >
                    {(Object.keys(BLOCK_TYPE_META) as CustomBlockType[]).map((bt) => (
                      <option key={bt} value={bt}>
                        {pickLang(lang, BLOCK_TYPE_META[bt].nameMn, BLOCK_TYPE_META[bt].nameEn)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'Дэвсгэр өнгө' : 'Background Surface'}
                  </label>
                  <select
                    value={blockForm.surface}
                    onChange={(e) =>
                      setBlockForm((p) => ({
                        ...p,
                        surface: e.target.value as CustomBlockSurface,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  >
                    {(Object.keys(SURFACE_META) as CustomBlockSurface[]).map((sf) => (
                      <option key={sf} value={sf}>
                        {pickLang(lang, SURFACE_META[sf].nameMn, SURFACE_META[sf].nameEn)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  maxLength={160}
                  placeholder={
                    blockForm.blockType === 'quote'
                      ? 'Эшлэлийн текст (MN) *'
                      : 'Хэсгийн гарчиг (MN) *'
                  }
                  value={blockForm.titleMn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, titleMn: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
                <input
                  required
                  maxLength={160}
                  placeholder={
                    blockForm.blockType === 'quote' ? 'Quote Text (EN) *' : 'Section Title (EN) *'
                  }
                  value={blockForm.titleEn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>

              {/* Subtitles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  maxLength={320}
                  placeholder={
                    blockForm.blockType === 'quote'
                      ? 'Зохиогч / Албан тушаал (MN)'
                      : 'Дэд тайлбар (MN)'
                  }
                  value={blockForm.subtitleMn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, subtitleMn: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
                <input
                  maxLength={320}
                  placeholder={
                    blockForm.blockType === 'quote' ? 'Author / Role (EN)' : 'Subtitle (EN)'
                  }
                  value={blockForm.subtitleEn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, subtitleEn: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>

              {/* Body copy for banner / split_feature / quote */}
              {(blockForm.blockType === 'banner' ||
                blockForm.blockType === 'split_feature' ||
                blockForm.blockType === 'quote') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={3}
                    maxLength={2000}
                    placeholder="Дэлгэрэнгүй тайлбар (MN)"
                    value={blockForm.bodyMn}
                    onChange={(e) => setBlockForm((p) => ({ ...p, bodyMn: e.target.value }))}
                    className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  />
                  <textarea
                    rows={3}
                    maxLength={2000}
                    placeholder="Body Content (EN)"
                    value={blockForm.bodyEn}
                    onChange={(e) => setBlockForm((p) => ({ ...p, bodyEn: e.target.value }))}
                    className="px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  />
                </div>
              )}

              {/* Image chooser for split_feature */}
              {blockForm.blockType === 'split_feature' && (
                <CloudDriveUrlField
                  mode="image"
                  lang={lang}
                  label={
                    lang === 'mn'
                      ? 'Хэсгийн зураг (Google Drive / Cloud Drive)'
                      : 'Feature Image (Google Drive / Cloud Drive)'
                  }
                  value={blockForm.imageUrl}
                  onChange={(next) => setBlockForm((p) => ({ ...p, imageUrl: next }))}
                  presets={IMAGE_CHOICES.map((c) => ({
                    label: pickLang(lang, c.labelMn, c.labelEn),
                    url: c.url,
                  }))}
                />
              )}

              {/* 3-Item editor for highlights or faq */}
              {(blockForm.blockType === 'highlights' || blockForm.blockType === 'faq') && (
                <div className="space-y-3 pt-2 border-t border-black/[0.06]">
                  <div className="text-xs font-bold text-[#1F2024]">
                    {blockForm.blockType === 'faq'
                      ? lang === 'mn'
                        ? 'Асуулт ба хариултууд (3 хүртэл)'
                        : 'Questions & Answers (up to 3)'
                      : lang === 'mn'
                        ? '3 баганат картууд'
                        : '3 Highlight Cards'}
                  </div>

                  {[1, 2, 3].map((num) => {
                    const tMnKey = `item${num}TitleMn` as keyof typeof blockForm;
                    const tEnKey = `item${num}TitleEn` as keyof typeof blockForm;
                    const dMnKey = `item${num}DescMn` as keyof typeof blockForm;
                    const dEnKey = `item${num}DescEn` as keyof typeof blockForm;
                    return (
                      <div key={num} className="p-3 rounded-2xl bg-[#F7F8FA] space-y-2">
                        <div className="text-[11px] font-mono font-bold text-[#5F616A]">
                          0{num}.
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            maxLength={120}
                            placeholder={
                              blockForm.blockType === 'faq'
                                ? `Асуулт ${num} (MN)`
                                : `Гарчиг ${num} (MN)`
                            }
                            value={String(blockForm[tMnKey])}
                            onChange={(e) =>
                              setBlockForm((p) => ({ ...p, [tMnKey]: e.target.value }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-xs"
                          />
                          <input
                            maxLength={120}
                            placeholder={
                              blockForm.blockType === 'faq'
                                ? `Question ${num} (EN)`
                                : `Title ${num} (EN)`
                            }
                            value={String(blockForm[tEnKey])}
                            onChange={(e) =>
                              setBlockForm((p) => ({ ...p, [tEnKey]: e.target.value }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-xs"
                          />
                          <textarea
                            rows={2}
                            maxLength={360}
                            placeholder={
                              blockForm.blockType === 'faq'
                                ? `Хариулт ${num} (MN)`
                                : `Тайлбар ${num} (MN)`
                            }
                            value={String(blockForm[dMnKey])}
                            onChange={(e) =>
                              setBlockForm((p) => ({ ...p, [dMnKey]: e.target.value }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-xs"
                          />
                          <textarea
                            rows={2}
                            maxLength={360}
                            placeholder={
                              blockForm.blockType === 'faq'
                                ? `Answer ${num} (EN)`
                                : `Description ${num} (EN)`
                            }
                            value={String(blockForm[dEnKey])}
                            onChange={(e) =>
                              setBlockForm((p) => ({ ...p, [dEnKey]: e.target.value }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Optional CTA Button */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-black/[0.06]">
                <input
                  maxLength={60}
                  placeholder={lang === 'mn' ? 'Товчны нэр (MN) — заавал биш' : 'Button Label (MN)'}
                  value={blockForm.ctaLabelMn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, ctaLabelMn: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-black/[0.12] text-xs"
                />
                <input
                  maxLength={60}
                  placeholder={lang === 'mn' ? 'Button Label (EN)' : 'Button Label (EN)'}
                  value={blockForm.ctaLabelEn}
                  onChange={(e) => setBlockForm((p) => ({ ...p, ctaLabelEn: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-black/[0.12] text-xs"
                />
                <input
                  maxLength={300}
                  placeholder="#engage эсвэл https://..."
                  value={blockForm.ctaHref}
                  onChange={(e) => setBlockForm((p) => ({ ...p, ctaHref: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-black/[0.12] text-xs font-mono"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024]">
                <input
                  type="checkbox"
                  checked={blockForm.published}
                  onChange={(e) => setBlockForm((p) => ({ ...p, published: e.target.checked }))}
                />
                {lang === 'mn' ? 'Вэбсайт дээр нийтлэх' : 'Publish on public website'}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBlockModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] cursor-pointer"
                >
                  {lang === 'mn' ? 'Болих' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
                >
                  {lang === 'mn' ? 'Хадгалах' : 'Save Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE CUSTOM BLOCK */}
      {confirmDeleteBlock && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteBlock(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 border border-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#1F2024]">
              {lang === 'mn' ? 'Хэсгийг бүрмөсөн устгах уу?' : 'Delete section permanently?'}
            </h3>
            <p className="text-sm text-[#5F616A]">
              {pickLang(lang, confirmDeleteBlock.titleMn, confirmDeleteBlock.titleEn)}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteBlock(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] cursor-pointer"
              >
                {lang === 'mn' ? 'Болих' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmDeleteBlock.id;
                  setConfirmDeleteBlock(null);
                  await deleteCustomSection(id);
                }}
                className="px-4 py-2 rounded-full text-xs font-bold bg-red-600 text-white cursor-pointer"
              >
                {lang === 'mn' ? 'Устгах' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
