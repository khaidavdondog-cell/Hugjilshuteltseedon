import {
  BUILT_IN_SECTION_IDS,
  DEFAULT_SITE_ABOUT,
  DEFAULT_SITE_DESIGN,
  DEFAULT_SITE_SEO,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultData';
import {
  clampNumber,
  clampString,
  HEX_COLOR_REGEX,
  sanitizeLogoUrl,
  sanitizeOgImageUrl,
  sanitizeSocialUrl,
  sanitizeGoogleSiteVerification,
  sanitizeTwitterHandle,
  type BorderRadiusStyle,
  type CustomBlockSurface,
  type CustomBlockType,
  type CustomSection,
  type FaqItem,
  type FontPairing,
  type HeroLayoutStyle,
  type HeroPhotoStyle,
  type NewsArticle,
  type Partner,
  type Project,
  type ReportDocument,
  type SectionSpacing,
  type SiteAbout,
  type SiteDesign,
  type SiteSeo,
  type SiteSettings,
  type StatItem,
  type ThemePresetId,
} from '../types';

export interface CivicPulseTemplateExportOptions {
  templateName: string;
  includeBrandCopy: boolean;
  stripPrivateFields: boolean;
  includeSeo: boolean;
  includeStarterContent: boolean;
}

export interface CivicPulseTemplateImportOptions {
  applyStyles: boolean;
  applyStructure: boolean;
  importCustomSections: boolean;
  replaceExistingCustomSections: boolean;
  applyBrandCopy: boolean;
  applySeo: boolean;
  importStarterContent: boolean;
}

export interface CivicPulseTemplateConfig {
  format: 'civicpulse-template';
  schemaVersion: 2;
  exportedAt: string;
  meta: {
    templateName: string;
    sourceOrg: string;
    includes: {
      styles: boolean;
      structure: boolean;
      customSections: boolean;
      brandCopy: boolean;
      seo: boolean;
      starterContent: boolean;
    };
  };
  styles: {
    themePreset: ThemePresetId;
    bgCanvas: string;
    bgSubtle: string;
    surfaceDark: string;
    inkPrimary: string;
    accentPrimary: string;
    accentSecondary: string;
    fontPairing: FontPairing;
    borderRadius: BorderRadiusStyle;
    sectionSpacing: SectionSpacing;
    heroLayout: HeroLayoutStyle;
    heroPhotoStyle: HeroPhotoStyle;
    showHeroBento: boolean;
    showHeroCommitmentCards: boolean;
    headerSticky: boolean;
    showFooterNewsletter: boolean;
  };
  structure: {
    sectionOrder: string[];
    hiddenSections: string[];
  };
  customSections: Array<Omit<CustomSection, 'createdAt' | 'updatedAt'>>;
  brandCopy?: Partial<Omit<SiteSettings, 'updatedAt'>>;
  seo?: Omit<SiteSeo, 'updatedAt'>;
  about?: Omit<SiteAbout, 'updatedAt'>;
  content?: {
    stats?: Array<Omit<StatItem, 'createdAt' | 'updatedAt'>>;
    projects?: Array<Omit<Project, 'createdAt' | 'updatedAt'>>;
    partners?: Array<Omit<Partner, 'createdAt' | 'updatedAt'>>;
    news?: Array<Omit<NewsArticle, 'createdAt' | 'updatedAt'>>;
    reports?: Array<Omit<ReportDocument, 'createdAt' | 'updatedAt'>>;
    faqs?: Array<Omit<FaqItem, 'createdAt' | 'updatedAt'>>;
  };
}

export type ParsedTemplateResult =
  | { ok: true; config: CivicPulseTemplateConfig; warnings: string[] }
  | { ok: false; error: string };

export const VALID_THEME_PRESETS: readonly ThemePresetId[] = [
  'classic',
  'editorial',
  'forest',
  'slate',
  'ocean',
  'terracotta',
  'plum',
  'nordic',
  'charcoal_amber',
  'sage',
  'custom',
];
export const VALID_FONT_PAIRINGS: readonly FontPairing[] = [
  'modern',
  'editorial',
  'geometric',
  'institutional',
  'serif_grace',
  'campaign_bold',
  'humanist',
  'slab_research',
];
const VALID_BORDER_RADII: readonly BorderRadiusStyle[] = ['rounded', 'balanced', 'sharp'];
const VALID_SPACINGS: readonly SectionSpacing[] = ['compact', 'comfortable', 'spacious'];
export const VALID_HERO_LAYOUTS: readonly HeroLayoutStyle[] = [
  'bento',
  'split',
  'minimal',
  'editorial_banner',
  'campaign_focus',
  'compact_directory',
];
const VALID_HERO_PHOTOS: readonly HeroPhotoStyle[] = ['duotone', 'natural'];
const VALID_BLOCK_TYPES: readonly CustomBlockType[] = [
  'banner',
  'split_feature',
  'quote',
  'highlights',
  'faq',
];
const VALID_SURFACES: readonly CustomBlockSurface[] = [
  'canvas',
  'subtle',
  'dark',
  'accent_primary',
  'accent_secondary',
];
const SAFE_DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function pickEnum<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

function pickHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && HEX_COLOR_REGEX.test(val) ? val : fallback;
}

function stripTimestamps<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'createdAt' || k === 'updatedAt' || v === undefined) continue;
    out[k] = v;
  }
  return out;
}

function sanitizeCustomSectionInput(
  raw: Record<string, unknown>,
  index: number
): Omit<CustomSection, 'createdAt' | 'updatedAt'> {
  const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
  const safeId = SAFE_DOC_ID_REGEX.test(rawId) ? rawId : `sec-tpl-${index + 1}`;
  return {
    id: safeId,
    blockType: pickEnum(raw.blockType, VALID_BLOCK_TYPES, 'banner'),
    surface: pickEnum(raw.surface, VALID_SURFACES, 'subtle'),
    titleMn: clampString(String(raw.titleMn || ''), 160) || 'Шинэ хэсэг',
    titleEn: clampString(String(raw.titleEn || ''), 160) || 'Custom Section',
    subtitleMn: clampString(String(raw.subtitleMn || ''), 320),
    subtitleEn: clampString(String(raw.subtitleEn || ''), 320),
    bodyMn: clampString(String(raw.bodyMn || ''), 2000),
    bodyEn: clampString(String(raw.bodyEn || ''), 2000),
    ctaLabelMn: clampString(String(raw.ctaLabelMn || ''), 60),
    ctaLabelEn: clampString(String(raw.ctaLabelEn || ''), 60),
    ctaHref: clampString(String(raw.ctaHref || ''), 300),
    imageUrl: clampString(String(raw.imageUrl || ''), 500),
    item1TitleMn: clampString(String(raw.item1TitleMn || ''), 120),
    item1TitleEn: clampString(String(raw.item1TitleEn || ''), 120),
    item1DescMn: clampString(String(raw.item1DescMn || ''), 360),
    item1DescEn: clampString(String(raw.item1DescEn || ''), 360),
    item2TitleMn: clampString(String(raw.item2TitleMn || ''), 120),
    item2TitleEn: clampString(String(raw.item2TitleEn || ''), 120),
    item2DescMn: clampString(String(raw.item2DescMn || ''), 360),
    item2DescEn: clampString(String(raw.item2DescEn || ''), 360),
    item3TitleMn: clampString(String(raw.item3TitleMn || ''), 120),
    item3TitleEn: clampString(String(raw.item3TitleEn || ''), 120),
    item3DescMn: clampString(String(raw.item3DescMn || ''), 360),
    item3DescEn: clampString(String(raw.item3DescEn || ''), 360),
    published: raw.published !== false,
  };
}

export function buildTemplateConfig(params: {
  siteSettings: SiteSettings;
  siteDesign: SiteDesign;
  siteSeo: SiteSeo;
  siteAbout?: SiteAbout;
  customSections: CustomSection[];
  stats: StatItem[];
  projects: Project[];
  partners: Partner[];
  news: NewsArticle[];
  reports: ReportDocument[];
  faqs: FaqItem[];
  options: CivicPulseTemplateExportOptions;
}): CivicPulseTemplateConfig {
  const {
    siteSettings,
    siteDesign,
    siteSeo,
    siteAbout,
    customSections,
    stats,
    projects,
    partners,
    news,
    reports,
    faqs,
    options,
  } = params;

  const cleanCustomSections = customSections
    .slice(0, 20)
    .map((sec, idx) => sanitizeCustomSectionInput(sec as unknown as Record<string, unknown>, idx));

  const config: CivicPulseTemplateConfig = {
    format: 'civicpulse-template',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    meta: {
      templateName:
        clampString(options.templateName, 80) ||
        `${siteSettings.orgNameEn || 'CivicPulse'} Template`,
      sourceOrg: clampString(siteSettings.orgNameEn || siteSettings.orgNameMn, 120) || 'CivicPulse',
      includes: {
        styles: true,
        structure: true,
        customSections: cleanCustomSections.length > 0,
        brandCopy: options.includeBrandCopy,
        seo: options.includeSeo,
        starterContent: options.includeStarterContent,
      },
    },
    styles: {
      themePreset: pickEnum(siteDesign.themePreset, VALID_THEME_PRESETS, 'classic'),
      bgCanvas: pickHex(siteDesign.bgCanvas, DEFAULT_SITE_DESIGN.bgCanvas),
      bgSubtle: pickHex(siteDesign.bgSubtle, DEFAULT_SITE_DESIGN.bgSubtle),
      surfaceDark: pickHex(siteDesign.surfaceDark, DEFAULT_SITE_DESIGN.surfaceDark),
      inkPrimary: pickHex(siteDesign.inkPrimary, DEFAULT_SITE_DESIGN.inkPrimary),
      accentPrimary: pickHex(siteSettings.accentPrimary, DEFAULT_SITE_SETTINGS.accentPrimary),
      accentSecondary: pickHex(siteSettings.accentSecondary, DEFAULT_SITE_SETTINGS.accentSecondary),
      fontPairing: pickEnum(siteDesign.fontPairing, VALID_FONT_PAIRINGS, 'modern'),
      borderRadius: pickEnum(siteDesign.borderRadius, VALID_BORDER_RADII, 'rounded'),
      sectionSpacing: pickEnum(siteDesign.sectionSpacing, VALID_SPACINGS, 'comfortable'),
      heroLayout: pickEnum(siteDesign.heroLayout, VALID_HERO_LAYOUTS, 'bento'),
      heroPhotoStyle: pickEnum(siteDesign.heroPhotoStyle, VALID_HERO_PHOTOS, 'duotone'),
      showHeroBento: Boolean(siteDesign.showHeroBento),
      showHeroCommitmentCards: Boolean(siteDesign.showHeroCommitmentCards),
      headerSticky: Boolean(siteDesign.headerSticky),
      showFooterNewsletter: Boolean(siteDesign.showFooterNewsletter),
    },
    structure: {
      sectionOrder:
        Array.isArray(siteDesign.sectionOrder) && siteDesign.sectionOrder.length > 0
          ? siteDesign.sectionOrder.slice(0, 20)
          : [...BUILT_IN_SECTION_IDS],
      hiddenSections: Array.isArray(siteDesign.hiddenSections)
        ? siteDesign.hiddenSections.slice(0, 20)
        : [],
    },
    customSections: cleanCustomSections,
  };

  if (options.includeBrandCopy) {
    const baseCopy = stripTimestamps(
      siteSettings as unknown as Record<string, unknown>
    ) as Partial<Omit<SiteSettings, 'updatedAt'>>;
    if (options.stripPrivateFields) {
      delete baseCopy.contactEmail;
      delete baseCopy.contactPhone;
      delete baseCopy.addressMn;
      delete baseCopy.addressEn;
      delete baseCopy.socialFacebook;
      delete baseCopy.socialInstagram;
      delete baseCopy.socialX;
      delete baseCopy.socialLinkedin;
      delete baseCopy.socialYoutube;
      delete baseCopy.socialWebsite;
      delete baseCopy.gaMeasurementId;
      delete baseCopy.logoUrl;
    }
    config.brandCopy = baseCopy;
  }

  if (options.includeSeo) {
    const cleanSeo = stripTimestamps(
      siteSeo as unknown as Record<string, unknown>
    ) as Omit<SiteSeo, 'updatedAt'>;
    if (options.stripPrivateFields) {
      cleanSeo.canonicalUrl = '';
      cleanSeo.twitterHandle = '';
      cleanSeo.googleSiteVerification = '';
    }
    config.seo = cleanSeo;
  }

  if (options.includeBrandCopy && siteAbout) {
    config.about = stripTimestamps(
      siteAbout as unknown as Record<string, unknown>
    ) as Omit<SiteAbout, 'updatedAt'>;
  }

  if (options.includeStarterContent) {
    config.content = {
      stats: stats
        .slice(0, 40)
        .map((s) => stripTimestamps(s as unknown as Record<string, unknown>) as Omit<StatItem, 'createdAt' | 'updatedAt'>),
      projects: projects
        .slice(0, 40)
        .map((p) => stripTimestamps(p as unknown as Record<string, unknown>) as Omit<Project, 'createdAt' | 'updatedAt'>),
      partners: partners
        .slice(0, 40)
        .map((p) => stripTimestamps(p as unknown as Record<string, unknown>) as Omit<Partner, 'createdAt' | 'updatedAt'>),
      news: news
        .slice(0, 40)
        .map((n) => stripTimestamps(n as unknown as Record<string, unknown>) as Omit<NewsArticle, 'createdAt' | 'updatedAt'>),
      reports: reports
        .slice(0, 40)
        .map((r) => stripTimestamps(r as unknown as Record<string, unknown>) as Omit<ReportDocument, 'createdAt' | 'updatedAt'>),
      faqs: faqs
        .slice(0, 40)
        .map((f) => stripTimestamps(f as unknown as Record<string, unknown>) as Omit<FaqItem, 'createdAt' | 'updatedAt'>),
    };
  }

  return config;
}

export function parseAndValidateTemplateJson(rawText: string): ParsedTemplateResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please verify the file or pasted text.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Template config must be a JSON object.' };
  }

  const root = parsed as Record<string, unknown>;
  const warnings: string[] = [];

  // Support both v2 `civicpulse-template` and v1 full site backup JSONs seamlessly
  const isV2 = root.format === 'civicpulse-template' || root.schemaVersion === 2;
  const rawStyles = (
    isV2 && root.styles && typeof root.styles === 'object'
      ? root.styles
      : root.design && typeof root.design === 'object'
        ? root.design
        : null
  ) as Record<string, unknown> | null;

  const rawSettings = (
    root.brandCopy && typeof root.brandCopy === 'object'
      ? root.brandCopy
      : root.settings && typeof root.settings === 'object'
        ? root.settings
        : null
  ) as Record<string, unknown> | null;

  const rawStructure = (
    isV2 && root.structure && typeof root.structure === 'object'
      ? root.structure
      : root.design && typeof root.design === 'object'
        ? root.design
        : null
  ) as Record<string, unknown> | null;

  const rawCustomSections = Array.isArray(root.customSections) ? root.customSections : [];
  const rawSeo = root.seo && typeof root.seo === 'object' ? (root.seo as Record<string, unknown>) : null;

  if (!rawStyles && !rawStructure && rawCustomSections.length === 0 && !rawSettings && !rawSeo) {
    return {
      ok: false,
      error:
        'Unrecognized JSON structure. Expected a CivicPulse template export with styles, structure, or customSections.',
    };
  }

  const sanitizedCustomSections = rawCustomSections
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, 20)
    .map((item, idx) => sanitizeCustomSectionInput(item, idx));

  if (rawCustomSections.length > 20) {
    warnings.push('Only the first 20 custom sections will be imported.');
  }

  const rawOrder = Array.isArray(rawStructure?.sectionOrder)
    ? (rawStructure?.sectionOrder as unknown[])
        .map((s) => clampString(String(s), 64))
        .filter(Boolean)
    : [];
  const cleanOrder = Array.from(new Set(rawOrder)).slice(0, 20);
  const finalOrder = cleanOrder.length > 0 ? cleanOrder : [...BUILT_IN_SECTION_IDS];

  const rawHidden = Array.isArray(rawStructure?.hiddenSections)
    ? (rawStructure?.hiddenSections as unknown[])
        .map((s) => clampString(String(s), 64))
        .filter(Boolean)
    : [];
  const finalHidden = Array.from(new Set(rawHidden)).slice(0, 20);

  const rawMeta =
    root.meta && typeof root.meta === 'object' ? (root.meta as Record<string, unknown>) : {};

  const styles = {
    themePreset: pickEnum(rawStyles?.themePreset, VALID_THEME_PRESETS, DEFAULT_SITE_DESIGN.themePreset),
    bgCanvas: pickHex(rawStyles?.bgCanvas, DEFAULT_SITE_DESIGN.bgCanvas),
    bgSubtle: pickHex(rawStyles?.bgSubtle, DEFAULT_SITE_DESIGN.bgSubtle),
    surfaceDark: pickHex(rawStyles?.surfaceDark, DEFAULT_SITE_DESIGN.surfaceDark),
    inkPrimary: pickHex(rawStyles?.inkPrimary, DEFAULT_SITE_DESIGN.inkPrimary),
    accentPrimary: pickHex(
      rawStyles?.accentPrimary ?? rawSettings?.accentPrimary,
      DEFAULT_SITE_SETTINGS.accentPrimary
    ),
    accentSecondary: pickHex(
      rawStyles?.accentSecondary ?? rawSettings?.accentSecondary,
      DEFAULT_SITE_SETTINGS.accentSecondary
    ),
    fontPairing: pickEnum(rawStyles?.fontPairing, VALID_FONT_PAIRINGS, DEFAULT_SITE_DESIGN.fontPairing),
    borderRadius: pickEnum(rawStyles?.borderRadius, VALID_BORDER_RADII, DEFAULT_SITE_DESIGN.borderRadius),
    sectionSpacing: pickEnum(
      rawStyles?.sectionSpacing,
      VALID_SPACINGS,
      DEFAULT_SITE_DESIGN.sectionSpacing
    ),
    heroLayout: pickEnum(rawStyles?.heroLayout, VALID_HERO_LAYOUTS, DEFAULT_SITE_DESIGN.heroLayout),
    heroPhotoStyle: pickEnum(
      rawStyles?.heroPhotoStyle,
      VALID_HERO_PHOTOS,
      DEFAULT_SITE_DESIGN.heroPhotoStyle
    ),
    showHeroBento:
      typeof rawStyles?.showHeroBento === 'boolean'
        ? rawStyles.showHeroBento
        : DEFAULT_SITE_DESIGN.showHeroBento,
    showHeroCommitmentCards:
      typeof rawStyles?.showHeroCommitmentCards === 'boolean'
        ? rawStyles.showHeroCommitmentCards
        : DEFAULT_SITE_DESIGN.showHeroCommitmentCards,
    headerSticky:
      typeof rawStyles?.headerSticky === 'boolean'
        ? rawStyles.headerSticky
        : DEFAULT_SITE_DESIGN.headerSticky,
    showFooterNewsletter:
      typeof rawStyles?.showFooterNewsletter === 'boolean'
        ? rawStyles.showFooterNewsletter
        : DEFAULT_SITE_DESIGN.showFooterNewsletter,
  };

  let brandCopy: Partial<Omit<SiteSettings, 'updatedAt'>> | undefined;
  if (rawSettings) {
    brandCopy = {};
    const strFields: Array<[keyof Omit<SiteSettings, 'updatedAt'>, number]> = [
      ['orgNameMn', 120],
      ['orgNameEn', 120],
      ['taglineMn', 200],
      ['taglineEn', 200],
      ['heroPrefixMn', 100],
      ['heroPrefixEn', 100],
      ['heroAccentPrimaryMn', 80],
      ['heroAccentPrimaryEn', 80],
      ['heroMiddleMn', 100],
      ['heroMiddleEn', 100],
      ['heroAccentSecondaryMn', 80],
      ['heroAccentSecondaryEn', 80],
      ['heroSubtitleMn', 300],
      ['heroSubtitleEn', 300],
      ['contactEmail', 120],
      ['contactPhone', 40],
      ['addressMn', 240],
      ['addressEn', 240],
    ];
    for (const [key, maxLen] of strFields) {
      if (typeof rawSettings[key] === 'string' && (rawSettings[key] as string).trim().length > 0) {
        (brandCopy as Record<string, unknown>)[key] = clampString(rawSettings[key] as string, maxLen);
      }
    }
    if (typeof rawSettings.logoUrl === 'string') {
      brandCopy.logoUrl = sanitizeLogoUrl(rawSettings.logoUrl);
    }
    if (typeof rawSettings.socialFacebook === 'string') {
      brandCopy.socialFacebook = sanitizeSocialUrl(rawSettings.socialFacebook, 300);
    }
    if (typeof rawSettings.socialInstagram === 'string') {
      brandCopy.socialInstagram = sanitizeSocialUrl(rawSettings.socialInstagram, 300);
    }
    if (typeof rawSettings.socialX === 'string') {
      brandCopy.socialX = sanitizeSocialUrl(rawSettings.socialX, 300);
    }
    if (typeof rawSettings.socialLinkedin === 'string') {
      brandCopy.socialLinkedin = sanitizeSocialUrl(rawSettings.socialLinkedin, 300);
    }
    if (typeof rawSettings.socialYoutube === 'string') {
      brandCopy.socialYoutube = sanitizeSocialUrl(rawSettings.socialYoutube, 300);
    }
    if (typeof rawSettings.socialWebsite === 'string') {
      brandCopy.socialWebsite = sanitizeSocialUrl(rawSettings.socialWebsite, 300);
    }
  }

  let seo: Omit<SiteSeo, 'updatedAt'> | undefined;
  if (rawSeo) {
    seo = {
      siteTitleMn: clampString(String(rawSeo.siteTitleMn || ''), 120) || DEFAULT_SITE_SEO.siteTitleMn,
      siteTitleEn: clampString(String(rawSeo.siteTitleEn || ''), 120) || DEFAULT_SITE_SEO.siteTitleEn,
      metaDescriptionMn:
        clampString(String(rawSeo.metaDescriptionMn || ''), 320) ||
        DEFAULT_SITE_SEO.metaDescriptionMn,
      metaDescriptionEn:
        clampString(String(rawSeo.metaDescriptionEn || ''), 320) ||
        DEFAULT_SITE_SEO.metaDescriptionEn,
      ogSiteName: clampString(String(rawSeo.ogSiteName || ''), 80) || DEFAULT_SITE_SEO.ogSiteName,
      ogImageUrl: sanitizeOgImageUrl(String(rawSeo.ogImageUrl || '')),
      ogImageAltMn: clampString(String(rawSeo.ogImageAltMn || ''), 160),
      ogImageAltEn: clampString(String(rawSeo.ogImageAltEn || ''), 160),
      twitterCard: rawSeo.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
      twitterHandle: sanitizeTwitterHandle(String(rawSeo.twitterHandle || '')),
      keywords: clampString(String(rawSeo.keywords || ''), 300),
      canonicalUrl: sanitizeSocialUrl(String(rawSeo.canonicalUrl || ''), 300),
      googleSiteVerification: sanitizeGoogleSiteVerification(
        String(rawSeo.googleSiteVerification || '')
      ),
    };
  }

  const rawContentRoot =
    isV2 && root.content && typeof root.content === 'object'
      ? (root.content as Record<string, unknown>)
      : root;

  const hasStarterContent = Boolean(
    (Array.isArray(rawContentRoot.stats) && rawContentRoot.stats.length > 0) ||
      (Array.isArray(rawContentRoot.projects) && rawContentRoot.projects.length > 0) ||
      (Array.isArray(rawContentRoot.partners) && rawContentRoot.partners.length > 0) ||
      (Array.isArray(rawContentRoot.news) && rawContentRoot.news.length > 0) ||
      (Array.isArray(rawContentRoot.reports) && rawContentRoot.reports.length > 0) ||
      (Array.isArray(rawContentRoot.faqs) && rawContentRoot.faqs.length > 0)
  );

  const content = hasStarterContent
    ? {
        stats: Array.isArray(rawContentRoot.stats)
          ? (rawContentRoot.stats as Array<Omit<StatItem, 'createdAt' | 'updatedAt'>>).slice(0, 40)
          : undefined,
        projects: Array.isArray(rawContentRoot.projects)
          ? (rawContentRoot.projects as Array<Omit<Project, 'createdAt' | 'updatedAt'>>).slice(0, 40)
          : undefined,
        partners: Array.isArray(rawContentRoot.partners)
          ? (rawContentRoot.partners as Array<Omit<Partner, 'createdAt' | 'updatedAt'>>).slice(0, 40)
          : undefined,
        news: Array.isArray(rawContentRoot.news)
          ? (rawContentRoot.news as Array<Omit<NewsArticle, 'createdAt' | 'updatedAt'>>).slice(0, 40)
          : undefined,
        reports: Array.isArray(rawContentRoot.reports)
          ? (rawContentRoot.reports as Array<Omit<ReportDocument, 'createdAt' | 'updatedAt'>>).slice(
              0,
              40
            )
          : undefined,
        faqs: Array.isArray(rawContentRoot.faqs)
          ? (rawContentRoot.faqs as Array<Omit<FaqItem, 'createdAt' | 'updatedAt'>>).slice(0, 40)
          : undefined,
      }
    : undefined;

  const rawAbout =
    root.about && typeof root.about === 'object' ? (root.about as Record<string, unknown>) : null;
  let about: Omit<SiteAbout, 'updatedAt'> | undefined;
  if (rawAbout) {
    about = {
      titleMn: clampString(String(rawAbout.titleMn || ''), 160) || DEFAULT_SITE_ABOUT.titleMn,
      titleEn: clampString(String(rawAbout.titleEn || ''), 160) || DEFAULT_SITE_ABOUT.titleEn,
      subtitleMn: clampString(String(rawAbout.subtitleMn || ''), 320) || DEFAULT_SITE_ABOUT.subtitleMn,
      subtitleEn: clampString(String(rawAbout.subtitleEn || ''), 320) || DEFAULT_SITE_ABOUT.subtitleEn,
      storyMn: clampString(String(rawAbout.storyMn || ''), 4000) || DEFAULT_SITE_ABOUT.storyMn,
      storyEn: clampString(String(rawAbout.storyEn || ''), 4000) || DEFAULT_SITE_ABOUT.storyEn,
      missionMn: clampString(String(rawAbout.missionMn || ''), 1000) || DEFAULT_SITE_ABOUT.missionMn,
      missionEn: clampString(String(rawAbout.missionEn || ''), 1000) || DEFAULT_SITE_ABOUT.missionEn,
      visionMn: clampString(String(rawAbout.visionMn || ''), 1000) || DEFAULT_SITE_ABOUT.visionMn,
      visionEn: clampString(String(rawAbout.visionEn || ''), 1000) || DEFAULT_SITE_ABOUT.visionEn,
      valuesMn: clampString(String(rawAbout.valuesMn || ''), 1200),
      valuesEn: clampString(String(rawAbout.valuesEn || ''), 1200),
      foundedYear: clampNumber(Number(rawAbout.foundedYear) || DEFAULT_SITE_ABOUT.foundedYear, 1900, 2100),
      teamSizeLabelMn:
        clampString(String(rawAbout.teamSizeLabelMn || ''), 120) || DEFAULT_SITE_ABOUT.teamSizeLabelMn,
      teamSizeLabelEn:
        clampString(String(rawAbout.teamSizeLabelEn || ''), 120) || DEFAULT_SITE_ABOUT.teamSizeLabelEn,
      imageUrl: clampString(String(rawAbout.imageUrl || ''), 500),
    };
  }

  const config: CivicPulseTemplateConfig = {
    format: 'civicpulse-template',
    schemaVersion: 2,
    exportedAt:
      typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
    meta: {
      templateName:
        clampString(String(rawMeta.templateName || ''), 80) ||
        (isV2 ? 'CivicPulse Template' : 'CivicPulse Backup'),
      sourceOrg: clampString(String(rawMeta.sourceOrg || ''), 120) || 'CivicPulse',
      includes: {
        styles: Boolean(rawStyles),
        structure: Boolean(rawStructure),
        customSections: sanitizedCustomSections.length > 0,
        brandCopy: Boolean(brandCopy && Object.keys(brandCopy).length > 0),
        seo: Boolean(seo),
        starterContent: hasStarterContent,
      },
    },
    styles,
    structure: {
      sectionOrder: finalOrder,
      hiddenSections: finalHidden,
    },
    customSections: sanitizedCustomSections,
    ...(brandCopy && Object.keys(brandCopy).length > 0 ? { brandCopy } : {}),
    ...(seo ? { seo } : {}),
    ...(about ? { about } : {}),
    ...(content ? { content } : {}),
  };

  return { ok: true, config, warnings };
}
