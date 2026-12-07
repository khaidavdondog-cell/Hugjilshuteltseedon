export type Language = 'mn' | 'en';
export type ThemeMode = 'light' | 'dark';

export type StatVariant = 'dark' | 'lime' | 'lavender';
export type ProjectCategory = 'education' | 'health' | 'environment' | 'community';
export type ProjectStatus = 'active' | 'completed' | 'upcoming';
export type PartnerType = 'international' | 'government' | 'private' | 'cso';
export type NewsCategory = 'news' | 'story' | 'event' | 'press';
export type ReportType = 'annual' | 'research' | 'policy' | 'financial';
export type FaqCategory = 'general' | 'volunteering' | 'projects' | 'partnerships';
export type VolunteerStatus = 'pending' | 'approved' | 'contacted';
export type MessageStatus = 'unread' | 'read' | 'replied';
export type SubscriberStatus = 'active' | 'unsubscribed';
export type VolunteerArea = 'education' | 'health' | 'environment' | 'community' | 'operations';

export interface SiteSettings {
  orgNameMn: string;
  orgNameEn: string;
  taglineMn: string;
  taglineEn: string;
  heroPrefixMn: string;
  heroPrefixEn: string;
  heroAccentPrimaryMn: string;
  heroAccentPrimaryEn: string;
  heroMiddleMn: string;
  heroMiddleEn: string;
  heroAccentSecondaryMn: string;
  heroAccentSecondaryEn: string;
  heroSubtitleMn: string;
  heroSubtitleEn: string;
  accentPrimary: string;
  accentSecondary: string;
  contactEmail: string;
  contactPhone: string;
  addressMn: string;
  addressEn: string;
  logoUrl: string;
  socialFacebook: string;
  socialInstagram: string;
  socialX: string;
  socialLinkedin: string;
  socialYoutube: string;
  socialWebsite: string;
  gaMeasurementId: string;
  firestoreAnalyticsEnabled: boolean;
  updatedAt?: unknown;
}

export interface StatItem {
  id: string;
  value: string;
  labelMn: string;
  labelEn: string;
  descriptionMn: string;
  descriptionEn: string;
  periodMn: string;
  periodEn: string;
  variant: StatVariant;
  featuredInHero: boolean;
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Project {
  id: string;
  titleMn: string;
  titleEn: string;
  summaryMn: string;
  summaryEn: string;
  descriptionMn: string;
  descriptionEn: string;
  category: ProjectCategory;
  status: ProjectStatus;
  locationMn: string;
  locationEn: string;
  targetAmount: number;
  raisedAmount: number;
  beneficiaries: number;
  imageUrl: string;
  featured: boolean;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Partner {
  id: string;
  nameMn: string;
  nameEn: string;
  type: PartnerType;
  descriptionMn: string;
  descriptionEn: string;
  website: string;
  logoMonogram: string;
  sinceYear: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsArticle {
  id: string;
  titleMn: string;
  titleEn: string;
  excerptMn: string;
  excerptEn: string;
  contentMn: string;
  contentEn: string;
  category: NewsCategory;
  author: string;
  readMinutes: number;
  publishedDate: string;
  imageUrl: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReportDocument {
  id: string;
  titleMn: string;
  titleEn: string;
  summaryMn: string;
  summaryEn: string;
  reportType: ReportType;
  year: number;
  pages: number;
  fileSize: string;
  downloadUrl: string;
  highlightsMn: string;
  highlightsEn: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  questionMn: string;
  questionEn: string;
  answerMn: string;
  answerEn: string;
  category: FaqCategory;
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VolunteerApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  interestArea: VolunteerArea;
  availability: string;
  skills: string;
  motivation: string;
  status: VolunteerStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BuiltInSectionId =
  | 'hero'
  | 'stats'
  | 'projects'
  | 'partners'
  | 'news'
  | 'reports'
  | 'about'
  | 'faq'
  | 'engage';

export type ThemePresetId =
  | 'classic'
  | 'editorial'
  | 'forest'
  | 'slate'
  | 'ocean'
  | 'terracotta'
  | 'plum'
  | 'nordic'
  | 'charcoal_amber'
  | 'sage'
  | 'custom';
export type FontPairing =
  | 'modern'
  | 'editorial'
  | 'geometric'
  | 'institutional'
  | 'serif_grace'
  | 'campaign_bold'
  | 'humanist'
  | 'slab_research';
export type BorderRadiusStyle = 'rounded' | 'balanced' | 'sharp';
export type SectionSpacing = 'compact' | 'comfortable' | 'spacious';
export type HeroLayoutStyle =
  | 'bento'
  | 'split'
  | 'minimal'
  | 'editorial_banner'
  | 'campaign_focus'
  | 'compact_directory';
export type HeroPhotoStyle = 'duotone' | 'natural';
export type CustomBlockType = 'banner' | 'split_feature' | 'quote' | 'highlights' | 'faq';
export type CustomBlockSurface =
  | 'canvas'
  | 'subtle'
  | 'dark'
  | 'accent_primary'
  | 'accent_secondary';

export interface SiteDesign {
  themePreset: ThemePresetId;
  bgCanvas: string;
  bgSubtle: string;
  surfaceDark: string;
  inkPrimary: string;
  fontPairing: FontPairing;
  borderRadius: BorderRadiusStyle;
  sectionSpacing: SectionSpacing;
  heroLayout: HeroLayoutStyle;
  heroPhotoStyle: HeroPhotoStyle;
  showHeroBento: boolean;
  showHeroCommitmentCards: boolean;
  headerSticky: boolean;
  showFooterNewsletter: boolean;
  sectionOrder: string[];
  hiddenSections: string[];
  updatedAt?: unknown;
}

export interface CustomSection {
  id: string;
  blockType: CustomBlockType;
  surface: CustomBlockSurface;
  titleMn: string;
  titleEn: string;
  subtitleMn: string;
  subtitleEn: string;
  bodyMn: string;
  bodyEn: string;
  ctaLabelMn: string;
  ctaLabelEn: string;
  ctaHref: string;
  imageUrl: string;
  item1TitleMn: string;
  item1TitleEn: string;
  item1DescMn: string;
  item1DescEn: string;
  item2TitleMn: string;
  item2TitleEn: string;
  item2DescMn: string;
  item2DescEn: string;
  item3TitleMn: string;
  item3TitleEn: string;
  item3DescMn: string;
  item3DescEn: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TwitterCardType = 'summary_large_image' | 'summary';

export interface SiteSeo {
  siteTitleMn: string;
  siteTitleEn: string;
  metaDescriptionMn: string;
  metaDescriptionEn: string;
  ogSiteName: string;
  ogImageUrl: string;
  ogImageAltMn: string;
  ogImageAltEn: string;
  twitterCard: TwitterCardType;
  twitterHandle: string;
  keywords: string;
  canonicalUrl: string;
  googleSiteVerification?: string;
  updatedAt?: unknown;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  language: Language;
  status: SubscriberStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AnalyticsEventName =
  | 'header_logo_click'
  | 'header_nav_click'
  | 'header_join_cta'
  | 'header_theme_toggle'
  | 'header_lang_switch'
  | 'header_mobile_menu_toggle'
  | 'engage_tab_switch'
  | 'engage_volunteer_submit'
  | 'engage_volunteer_reset'
  | 'engage_contact_submit'
  | 'engage_contact_reset'
  | 'footer_nav_click'
  | 'footer_newsletter_submit';

export type AnalyticsEventCategory = 'public_header' | 'engagement_hub' | 'footer';
export type AnalyticsViewport = 'mobile' | 'desktop';

export interface AnalyticsEvent {
  id: string;
  eventName: AnalyticsEventName;
  category: AnalyticsEventCategory;
  label: string;
  language: Language;
  themeMode: ThemeMode;
  viewport: AnalyticsViewport;
  path: string;
  createdAt?: unknown;
}

export interface SiteAbout {
  titleMn: string;
  titleEn: string;
  subtitleMn: string;
  subtitleEn: string;
  storyMn: string;
  storyEn: string;
  missionMn: string;
  missionEn: string;
  visionMn: string;
  visionEn: string;
  valuesMn: string;
  valuesEn: string;
  foundedYear: number;
  teamSizeLabelMn: string;
  teamSizeLabelEn: string;
  imageUrl: string;
  updatedAt?: unknown;
}

export type QrCategory = 'campaign' | 'event' | 'project' | 'report' | 'volunteer' | 'general';
export type QrErrorLevel = 'M' | 'Q' | 'H';

export interface DynamicQrCode {
  id: string;
  slug: string;
  titleMn: string;
  titleEn: string;
  targetUrl: string;
  category: QrCategory;
  note: string;
  fgColor: string;
  bgColor: string;
  includeLogo: boolean;
  errorLevel: QrErrorLevel;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QrScanEvent {
  id: string;
  qrId: string;
  viewport: AnalyticsViewport;
  language: Language;
  createdAt?: unknown;
}

export interface PublicSnapshot {
  settings: Partial<SiteSettings>;
  design: Partial<SiteDesign>;
  seo: Partial<SiteSeo>;
  about?: Partial<SiteAbout>;
  customSections: CustomSection[];
  stats: StatItem[];
  projects: Project[];
  partners: Partner[];
  news: NewsArticle[];
  reports: ReportDocument[];
  faqs: FaqItem[];
  version: number;
  updatedAt?: unknown;
}

// Defensive payload truncation & sanitization helpers synchronized with firebase-blueprint.json
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const SAFE_HTTP_URL_REGEX = /^https?:\/\/[^\s]+$/i;
export const SAFE_LOGO_DATA_URI_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
export const SAFE_LOGO_PATH_REGEX = /^(https?:\/\/|\/)[^\s]+$/i;
export const SAFE_TWITTER_HANDLE_REGEX = /^@?[a-zA-Z0-9_]{1,50}$/;
export const SAFE_GA_ID_REGEX = /^G-[A-Z0-9]{4,16}$/;
export const SAFE_GOOGLE_VERIFICATION_REGEX = /^[A-Za-z0-9_-]{8,120}$/;
export const SAFE_QR_SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{0,62}[a-z0-9]$/;
export const SAFE_QR_TARGET_URL_REGEX =
  /^(\/|\/[a-zA-Z0-9_\-?#][a-zA-Z0-9_\-/?=&#.%]*|#[a-zA-Z0-9_\-]+|https?:\/\/[^\s]+)$/;

export function sanitizeQrSlug(val: string): string {
  const cleaned = val
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^[_-]+|[_-]+$/g, '')
    .slice(0, 64);
  if (!cleaned) return '';
  const finalSlug = cleaned.length === 1 ? `${cleaned}1` : cleaned;
  return SAFE_QR_SLUG_REGEX.test(finalSlug) ? finalSlug : '';
}

export function sanitizeQrTargetUrl(val: string): string {
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 1000) return '';
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return SAFE_QR_TARGET_URL_REGEX.test(trimmed) ? trimmed : '';
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}/.test(trimmed)
      ? `https://${trimmed}`
      : '';
  if (!withScheme || withScheme.length > 1000) return '';
  return SAFE_QR_TARGET_URL_REGEX.test(withScheme) ? withScheme : '';
}

export function sanitizeSocialUrl(val: string, maxLen = 300): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const withScheme =
    /^https?:\/\//i.test(trimmed)
      ? trimmed
      : /^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}/.test(trimmed)
        ? `https://${trimmed}`
        : '';
  if (!withScheme || withScheme.length > maxLen) return '';
  return SAFE_HTTP_URL_REGEX.test(withScheme) ? withScheme : '';
}

export function sanitizeLogoUrl(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 65000 && SAFE_LOGO_DATA_URI_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 500 && SAFE_LOGO_PATH_REGEX.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeOgImageUrl(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 220000 && SAFE_LOGO_DATA_URI_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 500 && SAFE_LOGO_PATH_REGEX.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeTwitterHandle(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const cleaned = trimmed.replace(/^@+/, '');
  if (!cleaned) return '';
  const normalized = `@${cleaned.slice(0, 50)}`;
  return SAFE_TWITTER_HANDLE_REGEX.test(normalized) ? normalized : '';
}

export function sanitizeGaMeasurementId(val: string): string {
  const normalized = val.trim().toUpperCase().slice(0, 20);
  if (!normalized) return '';
  return SAFE_GA_ID_REGEX.test(normalized) ? normalized : '';
}

/**
 * Accepts either a raw Google Search Console verification token or a full pasted
 * `<meta name="google-site-verification" content="..." />` tag and returns only the clean token.
 */
export function sanitizeGoogleSiteVerification(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const contentMatch = trimmed.match(/content\s*=\s*["']([^"']+)["']/i);
  const candidate = (contentMatch ? contentMatch[1] : trimmed).trim().slice(0, 120);
  return SAFE_GOOGLE_VERIFICATION_REGEX.test(candidate) ? candidate : '';
}

export function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  createdAt?: unknown;
}

export function generateSafeDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  const tsPart = Date.now().toString(36);
  return `${prefix}-${tsPart}-${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
