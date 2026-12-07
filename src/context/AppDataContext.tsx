import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { resolveCloudImageUrl } from '../utils/cloudDrive';
import {
  buildTemplateConfig,
  parseAndValidateTemplateJson,
  VALID_FONT_PAIRINGS,
  VALID_HERO_LAYOUTS,
  VALID_THEME_PRESETS,
  type CivicPulseTemplateConfig,
  type CivicPulseTemplateExportOptions,
  type CivicPulseTemplateImportOptions,
} from '../utils/templateConfig';
import {
  ACTIVE_FIREBASE_DATABASE_ID,
  ACTIVE_FIREBASE_PROJECT_ID,
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  IS_REMIX_UNPROVISIONED,
  OperationType,
} from '../firebase';
import {
  BUILT_IN_SECTION_IDS,
  DEFAULT_FAQS,
  DEFAULT_NEWS,
  DEFAULT_PARTNERS,
  DEFAULT_PROJECTS,
  DEFAULT_REPORTS,
  DEFAULT_SITE_ABOUT,
  DEFAULT_SITE_DESIGN,
  DEFAULT_SITE_SEO,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STATS,
  FONT_PAIRING_META,
} from '../data/defaultData';
import {
  clampNumber,
  clampString,
  generateSafeDocId,
  HEX_COLOR_REGEX,
  sanitizeGaMeasurementId,
  sanitizeGoogleSiteVerification,
  sanitizeLogoUrl,
  sanitizeOgImageUrl,
  sanitizeQrSlug,
  sanitizeQrTargetUrl,
  sanitizeSocialUrl,
  sanitizeTwitterHandle,
  type AdminUser,
  type AnalyticsEvent,
  type AnalyticsEventCategory,
  type AnalyticsEventName,
  type ContactMessage,
  type CustomSection,
  type DynamicQrCode,
  type FaqItem,
  type Language,
  type MessageStatus,
  type NewsArticle,
  type NewsletterSubscriber,
  type Partner,
  type Project,
  type PublicSnapshot,
  type QrScanEvent,
  type ReportDocument,
  type SiteAbout,
  type SiteDesign,
  type SiteSeo,
  type SiteSettings,
  type StatItem,
  type SubscriberStatus,
  type ThemeMode,
  type VolunteerApplication,
  type VolunteerStatus,
} from '../types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type ClaimBlockedReason =
  | 'already_claimed'
  | 'db_already_configured'
  | 'rules_error'
  | 'unprovisioned'
  | null;

interface AppDataContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;

  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  canClaimFirstAdmin: boolean;
  claimBlockedReason: ClaimBlockedReason;
  claimErrorDetail: string | null;
  claimingAdmin: boolean;
  claimFirstAdmin: () => Promise<void>;
  recheckAdminAccess: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  siteSettings: SiteSettings;
  siteDesign: SiteDesign;
  siteSeo: SiteSeo;
  siteAbout: SiteAbout;
  customSections: CustomSection[];
  stats: StatItem[];
  projects: Project[];
  partners: Partner[];
  news: NewsArticle[];
  reports: ReportDocument[];
  faqs: FaqItem[];
  hasCloudFaqs: boolean;

  volunteers: VolunteerApplication[];
  messages: ContactMessage[];
  subscribers: NewsletterSubscriber[];
  analyticsEvents: AnalyticsEvent[];
  adminUsers: AdminUser[];
  adminEmailInvites: AdminUser[];
  addAdminByEmail: (email: string, displayName: string) => Promise<boolean>;
  removeAdminByEmail: (email: string) => Promise<boolean>;
  addAdminUser: (uid: string, email: string, displayName: string) => Promise<boolean>;
  removeAdminUser: (uid: string) => Promise<boolean>;

  loadingData: boolean;
  isUsingDemoFallback: boolean;
  seeding: boolean;
  snapshotLastPublishedAt: number | null;
  snapshotSizeKb: number | null;
  snapshotPublishing: boolean;
  publishPublicSnapshot: (silent?: boolean) => Promise<void>;
  exportTemplateConfigJson: (options: CivicPulseTemplateExportOptions) => string;
  importTemplateConfig: (
    config: CivicPulseTemplateConfig,
    options: CivicPulseTemplateImportOptions
  ) => Promise<boolean>;
  exportSiteBackupJson: () => string;
  importSiteBackupJson: (rawJson: string) => Promise<boolean>;
  clearAllContentCollections: () => Promise<void>;

  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Admin CRUD
  saveSiteSettings: (settings: Omit<SiteSettings, 'updatedAt'>) => Promise<void>;
  saveSiteDesign: (design: Omit<SiteDesign, 'updatedAt'>) => Promise<void>;
  resetSiteDesign: () => Promise<void>;
  resetToDefaultTemplate: () => Promise<boolean>;
  saveSiteSeo: (seo: Omit<SiteSeo, 'updatedAt'>) => Promise<void>;
  resetSiteSeo: () => Promise<void>;
  saveSiteAbout: (about: Omit<SiteAbout, 'updatedAt'>) => Promise<void>;
  resetSiteAbout: () => Promise<void>;
  saveCustomSection: (
    item: Omit<CustomSection, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<string | undefined>;
  deleteCustomSection: (id: string) => Promise<void>;
  seedDemoDataToFirestore: () => Promise<void>;

  saveStat: (item: Omit<StatItem, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteStat: (id: string) => Promise<void>;

  saveProject: (item: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  savePartner: (item: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deletePartner: (id: string) => Promise<void>;

  saveNews: (item: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;

  saveReport: (item: Omit<ReportDocument, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;

  saveFaq: (item: Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteFaq: (id: string) => Promise<void>;
  seedDefaultFaqs: () => Promise<void>;

  // Public Submissions
  submitVolunteer: (payload: {
    fullName: string;
    email: string;
    phone: string;
    interestArea: VolunteerApplication['interestArea'];
    availability: string;
    skills: string;
    motivation: string;
  }) => Promise<void>;

  submitMessage: (payload: {
    senderName: string;
    senderEmail: string;
    subject: string;
    body: string;
  }) => Promise<void>;

  subscribeNewsletter: (email: string) => Promise<void>;

  // Inbox Status Updates
  updateVolunteerStatus: (id: string, status: VolunteerStatus) => Promise<void>;
  deleteVolunteer: (id: string) => Promise<void>;

  updateMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;

  updateSubscriberStatus: (id: string, status: SubscriberStatus) => Promise<void>;
  deleteSubscriber: (id: string) => Promise<void>;

  // Engagement Analytics
  trackAnalyticsEvent: (
    eventName: AnalyticsEventName,
    category: AnalyticsEventCategory,
    label: string
  ) => void;
  deleteAnalyticsEvent: (id: string) => Promise<void>;
  clearAnalyticsEvents: () => Promise<void>;

  // Dynamic QR Codes
  qrCodes: DynamicQrCode[];
  qrScans: QrScanEvent[];
  saveQrCode: (
    item: Omit<DynamicQrCode, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<boolean>;
  deleteQrCode: (id: string) => Promise<void>;
  clearQrScansForCode: (qrId: string) => Promise<void>;
  resolveDynamicQrCode: (slug: string) => Promise<DynamicQrCode | null>;
  recordQrScan: (qrId: string) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

function hexToLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function darkenHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#6b8e0a';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const PUBLIC_CACHE_KEY = `civicpulse_public_cache_v2:${ACTIVE_FIREBASE_PROJECT_ID}:${ACTIVE_FIREBASE_DATABASE_ID}`;
const PUBLIC_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes (saves ~90% of Spark daily reads)

interface PublicCachePayload {
  ts: number;
  settings: SiteSettings | null;
  design: SiteDesign | null;
  seo: SiteSeo | null;
  about?: SiteAbout | null;
  customSections: CustomSection[];
  stats: StatItem[];
  projects: Project[];
  partners: Partner[];
  news: NewsArticle[];
  reports: ReportDocument[];
  faqs: FaqItem[];
}

function readPublicCache(): PublicCachePayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicCachePayload;
    if (!parsed || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > PUBLIC_CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePublicCache(payload: Omit<PublicCachePayload, 'ts'>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({ ...payload, ts: Date.now() }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function clearPublicCache() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function normalizeSnapshotPayload(data: PublicSnapshot): Omit<PublicCachePayload, 'ts'> {
  const hasSettings = Boolean(data.settings && Object.keys(data.settings).length > 0);
  const hasDesign = Boolean(data.design && Object.keys(data.design).length > 0);
  const hasSeo = Boolean(data.seo && Object.keys(data.seo).length > 0);
  const hasAbout = Boolean(data.about && Object.keys(data.about).length > 0);

  return {
    settings: hasSettings ? (data.settings as SiteSettings) : null,
    design: hasDesign ? (data.design as SiteDesign) : null,
    seo: hasSeo ? (data.seo as SiteSeo) : null,
    about: hasAbout ? (data.about as SiteAbout) : null,
    customSections: Array.isArray(data.customSections) ? data.customSections : [],
    stats: Array.isArray(data.stats)
      ? [...data.stats].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    partners: Array.isArray(data.partners)
      ? [...data.partners].sort((a, b) => (a.sinceYear ?? 2020) - (b.sinceYear ?? 2020))
      : [],
    news: Array.isArray(data.news)
      ? [...data.news].sort((a, b) =>
          (b.publishedDate || '').localeCompare(a.publishedDate || '')
        )
      : [],
    reports: Array.isArray(data.reports)
      ? [...data.reports].sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
      : [],
    faqs: Array.isArray(data.faqs)
      ? [...data.faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      : [],
  };
}

function readSsrBootPayload(): Omit<PublicCachePayload, 'ts'> | null {
  if (typeof document === 'undefined') return null;
  try {
    const el = document.getElementById('civicpulse-ssr-boot');
    if (!el || !el.textContent) return null;
    const raw = JSON.parse(el.textContent) as PublicSnapshot;
    if (!raw || typeof raw !== 'object') return null;
    return normalizeSnapshotPayload(raw);
  } catch {
    return null;
  }
}

interface InitialPublicBoot {
  source: 'cache' | 'ssr' | 'none';
  payload: Omit<PublicCachePayload, 'ts'> | null;
}

function readInitialPublicBoot(): InitialPublicBoot {
  const cached = readPublicCache();
  if (cached) {
    return { source: 'cache', payload: cached };
  }
  const ssr = readSsrBootPayload();
  if (ssr) {
    return { source: 'ssr', payload: ssr };
  }
  return { source: 'none', payload: null };
}

const ALWAYS_TRACK_EVENTS = new Set<AnalyticsEventName>([
  'engage_volunteer_submit',
  'engage_contact_submit',
  'footer_newsletter_submit',
  'header_join_cta',
]);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialBoot] = useState<InitialPublicBoot>(() => readInitialPublicBoot());

  const [lang, setLangState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('civicpulse_lang');
      return stored === 'en' ? 'en' : 'mn';
    } catch {
      return 'mn';
    }
  });

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem('civicpulse_theme');
      if (stored === 'dark' || stored === 'light') return stored;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        return 'dark';
      }
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDocVerified, setIsAdminDocVerified] = useState(false);
  const [canClaimFirstAdmin, setCanClaimFirstAdmin] = useState(false);
  const [claimBlockedReason, setClaimBlockedReason] = useState<ClaimBlockedReason>(null);
  const [claimErrorDetail, setClaimErrorDetail] = useState<string | null>(null);
  const [claimingAdmin, setClaimingAdmin] = useState(false);

  const [cloudSettings, setCloudSettings] = useState<SiteSettings | null>(
    () => initialBoot.payload?.settings ?? null
  );
  const [cloudDesign, setCloudDesign] = useState<SiteDesign | null>(
    () => initialBoot.payload?.design ?? null
  );
  const [cloudSeo, setCloudSeo] = useState<SiteSeo | null>(
    () => initialBoot.payload?.seo ?? null
  );
  const [cloudAbout, setCloudAbout] = useState<SiteAbout | null>(
    () => initialBoot.payload?.about ?? null
  );
  const [customSections, setCustomSections] = useState<CustomSection[]>(
    () => initialBoot.payload?.customSections ?? []
  );
  const [cloudStats, setCloudStats] = useState<StatItem[] | null>(
    () => initialBoot.payload?.stats ?? null
  );
  const [cloudProjects, setCloudProjects] = useState<Project[] | null>(
    () => initialBoot.payload?.projects ?? null
  );
  const [cloudPartners, setCloudPartners] = useState<Partner[] | null>(
    () => initialBoot.payload?.partners ?? null
  );
  const [cloudNews, setCloudNews] = useState<NewsArticle[] | null>(
    () => initialBoot.payload?.news ?? null
  );
  const [cloudReports, setCloudReports] = useState<ReportDocument[] | null>(
    () => initialBoot.payload?.reports ?? null
  );
  const [cloudFaqs, setCloudFaqs] = useState<FaqItem[] | null>(
    () => initialBoot.payload?.faqs ?? null
  );

  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [qrCodes, setQrCodes] = useState<DynamicQrCode[]>([]);
  const [qrScans, setQrScans] = useState<QrScanEvent[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [adminEmailInvites, setAdminEmailInvites] = useState<AdminUser[]>([]);

  const [loadingData, setLoadingData] = useState(
    () => initialBoot.source === 'none' && !IS_REMIX_UNPROVISIONED
  );
  const publicFetchCompletedRef = useRef(false);
  const [seeding, setSeeding] = useState(false);
  const [snapshotLastPublishedAt, setSnapshotLastPublishedAt] = useState<number | null>(null);
  const [snapshotSizeKb, setSnapshotSizeKb] = useState<number | null>(null);
  const [snapshotPublishing, setSnapshotPublishing] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('civicpulse_lang', next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'mn' ? 'en' : 'mn');
  }, [lang, setLang]);

  const setThemeMode = useCallback((next: ThemeMode) => {
    setThemeModeState(next);
    try {
      localStorage.setItem('civicpulse_theme', next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleThemeMode = useCallback(() => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  }, [themeMode, setThemeMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
  }, [themeMode]);

  const verifyAdminStatus = useCallback(async (currentUser: User | null, attempt = 0): Promise<void> => {
    if (!currentUser || !currentUser.emailVerified) {
      setIsAdminDocVerified(false);
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason(null);
      setClaimErrorDetail(null);
      return;
    }

    if (IS_REMIX_UNPROVISIONED) {
      setIsAdminDocVerified(false);
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason('unprovisioned');
      setClaimErrorDetail(null);
      return;
    }

    const isBootstrapped = Boolean(
      BOOTSTRAPPED_ADMIN_EMAIL &&
        currentUser.email &&
        currentUser.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
    );
    const normalizedEmail = (currentUser.email || '').trim().toLowerCase();

    const [adminRes, emailAdminRes, lockRes, settingsRes] = await Promise.allSettled([
      getDoc(doc(db, 'admins', currentUser.uid)),
      normalizedEmail
        ? getDoc(doc(db, 'admin_emails', normalizedEmail))
        : Promise.resolve(null),
      getDoc(doc(db, 'setup_lock', 'owner')),
      getDoc(doc(db, 'site_settings', 'main')),
    ]);

    const adminExists = adminRes.status === 'fulfilled' && adminRes.value.exists();
    const emailAdminExists =
      emailAdminRes.status === 'fulfilled' && Boolean(emailAdminRes.value?.exists());
    const lockReadable = lockRes.status === 'fulfilled';
    const lockExists = lockReadable && lockRes.value.exists();
    const settingsReadable = settingsRes.status === 'fulfilled';
    const settingsExists = settingsReadable && settingsRes.value.exists();

    if (adminExists || emailAdminExists || isBootstrapped) {
      setIsAdminDocVerified(true);
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason(null);
      setClaimErrorDetail(null);
      return;
    }

    if (!lockReadable || !settingsReadable) {
      const rejectedReason =
        lockRes.status === 'rejected'
          ? lockRes.reason
          : settingsRes.status === 'rejected'
            ? settingsRes.reason
            : null;
      const errCode =
        rejectedReason && typeof rejectedReason === 'object' && 'code' in rejectedReason
          ? String((rejectedReason as { code?: unknown }).code || '')
          : '';
      const errMsg =
        rejectedReason instanceof Error ? rejectedReason.message : String(rejectedReason || '');

      const isTransient =
        errCode.includes('unavailable') ||
        errCode.includes('deadline-exceeded') ||
        errCode.includes('aborted') ||
        errMsg.toLowerCase().includes('client is offline');

      if (isTransient && attempt < 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        return verifyAdminStatus(currentUser, attempt + 1);
      }

      setIsAdminDocVerified(false);
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason('rules_error');
      setClaimErrorDetail(errCode || errMsg.slice(0, 120) || 'permission-denied');
      return;
    }

    setIsAdminDocVerified(false);
    setClaimErrorDetail(null);
    if (lockExists) {
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason('already_claimed');
    } else if (settingsExists) {
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason('db_already_configured');
    } else {
      setCanClaimFirstAdmin(true);
      setClaimBlockedReason(null);
    }
  }, []);

  const recheckAdminAccess = useCallback(async () => {
    await verifyAdminStatus(auth.currentUser);
  }, [verifyAdminStatus]);

  // Auth listener + First-Owner Claim detection for freshly copied CSO databases
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      await verifyAdminStatus(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [verifyAdminStatus]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return isAdminDocVerified;
  }, [user, isAdminDocVerified]);

  const claimFirstAdmin = useCallback(async () => {
    if (!user || !user.email || !user.emailVerified || !canClaimFirstAdmin) return;
    setClaimingAdmin(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'setup_lock', 'owner'), {
        ownerUid: user.uid,
        ownerEmail: clampString(user.email, 120),
        claimedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'admins', user.uid), {
        email: clampString(user.email, 120),
        displayName: clampString(user.displayName || user.email.split('@')[0] || 'Admin', 120),
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      setIsAdminDocVerified(true);
      setCanClaimFirstAdmin(false);
      setClaimBlockedReason(null);
      setClaimErrorDetail(null);
      pushToast(
        lang === 'mn'
          ? 'Та энэ байгууллагын анхны админаар амжилттай бүртгэгдлээ!'
          : 'Organization ownership claimed! You now have full admin access.',
        'success'
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'setup_lock/owner');
      } catch {
        // Logged via handleFirestoreError; refresh state and surface user-friendly message
      }
      pushToast(
        lang === 'mn'
          ? 'Админ эрх баталгаажуулахад алдаа гарлаа. Firestore Rules болон төлөвийг шалгана уу.'
          : 'Could not claim admin ownership. Please verify Firestore rules and re-check.',
        'error'
      );
      await verifyAdminStatus(user);
    } finally {
      setClaimingAdmin(false);
    }
  }, [canClaimFirstAdmin, lang, pushToast, user, verifyAdminStatus]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast(lang === 'mn' ? 'Амжилттай нэвтэрлээ.' : 'Signed in successfully.', 'success');
    } catch (error) {
      const errCode =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      const msg = error instanceof Error ? error.message : String(error);
      const combined = `${errCode} ${msg}`;
      if (combined.includes('popup-closed-by-user') || combined.includes('cancelled-popup-request')) {
        return;
      }
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      if (combined.includes('unauthorized-domain')) {
        pushToast(
          lang === 'mn'
            ? `Энэ домайн (${host}) Firebase-д зөвшөөрөгдөөгүй байна. Firebase Console → Authentication → Settings → Authorized domains хэсэгт "${host}"-ийг нэмнэ үү.`
            : `Domain (${host}) is not authorized. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`,
          'error'
        );
      } else if (combined.includes('operation-not-allowed')) {
        pushToast(
          lang === 'mn'
            ? 'Firebase Console → Authentication → Sign-in method хэсэгт Google нэвтрэлтийг идэвхжүүлнэ үү.'
            : 'Enable Google sign-in under Firebase Console → Authentication → Sign-in method.',
          'error'
        );
      } else if (combined.includes('popup-blocked')) {
        pushToast(
          lang === 'mn'
            ? 'Хөтөч Google нэвтрэх цонхыг хаалаа (Popup blocked). Энэ сайтын pop-up зөвшөөрлийг асаана уу.'
            : 'Browser blocked the Google sign-in popup. Please allow popups for this site.',
          'error'
        );
      } else {
        pushToast(
          lang === 'mn'
            ? `Нэвтрэхэд алдаа гарлаа (${errCode || 'auth-error'}).`
            : `Sign-in failed (${errCode || 'auth-error'}).`,
          'error'
        );
      }
    }
  }, [lang, pushToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    pushToast(lang === 'mn' ? 'Системээс гарлаа.' : 'Signed out.', 'info');
  }, [lang, pushToast]);

  // Spark-Plan Ultra-Light Public Data Loading:
  // 1) Instant synchronous hydration from localStorage cache or Vercel SSR boot payload (0ms, zero default flash).
  // 2) Parallel public_snapshot/main fetch immediately on mount — never waits for Firebase Auth and is NOT cancelled when authReady transitions!
  // 3) Automatic fallback to direct collection reads if public_snapshot/main is not yet published.
  // - Signed-in admins upgrade seamlessly to live onSnapshot listeners + auto-publish snapshot.
  useEffect(() => {
    if (IS_REMIX_UNPROVISIONED) {
      setLoadingData(false);
      return;
    }

    if (isAdmin) {
      return;
    }

    if (initialBoot.source === 'cache' || publicFetchCompletedRef.current) {
      setLoadingData(false);
      return;
    }

    let cancelled = false;
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) setLoadingData(false);
    }, 2000);

    const publicColQuery = (colName: string) =>
      query(collection(db, colName), where('published', '==', true), limit(60));

    const fetchPublicOnce = async () => {
      try {
          // Fast path: 1 single Firestore read via public_snapshot/main
          try {
            const snapDoc = await getDoc(doc(db, 'public_snapshot', 'main'));
            if (!cancelled && snapDoc.exists()) {
              const normalized = normalizeSnapshotPayload(snapDoc.data() as PublicSnapshot);

              setCloudSettings(normalized.settings);
              setCloudDesign(normalized.design);
              setCloudSeo(normalized.seo);
              setCloudAbout(normalized.about ?? null);
              setCustomSections(normalized.customSections);
              setCloudStats(normalized.stats);
              setCloudProjects(normalized.projects);
              setCloudPartners(normalized.partners);
              setCloudNews(normalized.news);
              setCloudReports(normalized.reports);
              setCloudFaqs(normalized.faqs);
              publicFetchCompletedRef.current = true;
              setLoadingData(false);

              writePublicCache(normalized);
              return;
            }
          } catch (err) {
            const code =
              err && typeof err === 'object' && 'code' in err
                ? String((err as { code?: unknown }).code || '')
                : '';
            const msg = err instanceof Error ? err.message.toLowerCase() : '';
            if (code.includes('unavailable') || msg.includes('client is offline')) {
              return;
            }
            // Otherwise fall through cleanly to direct collection reads
          }

        const [
          settingsRes,
          designRes,
          seoRes,
          aboutRes,
          customRes,
          statsRes,
          projectsRes,
          partnersRes,
          newsRes,
          reportsRes,
          faqsRes,
        ] = await Promise.allSettled([
          getDoc(doc(db, 'site_settings', 'main')),
          getDoc(doc(db, 'site_design', 'main')),
          getDoc(doc(db, 'site_seo', 'main')),
          getDoc(doc(db, 'site_about', 'main')),
          getDocs(publicColQuery('custom_sections')),
          getDocs(publicColQuery('stats')),
          getDocs(publicColQuery('projects')),
          getDocs(publicColQuery('partners')),
          getDocs(publicColQuery('news')),
          getDocs(publicColQuery('reports')),
          getDocs(publicColQuery('faqs')),
        ]);

        if (cancelled) return;

        const nextSettings =
          settingsRes.status === 'fulfilled' && settingsRes.value.exists()
            ? (settingsRes.value.data() as SiteSettings)
            : null;
        const nextDesign =
          designRes.status === 'fulfilled' && designRes.value.exists()
            ? (designRes.value.data() as SiteDesign)
            : null;
        const nextSeo =
          seoRes.status === 'fulfilled' && seoRes.value.exists()
            ? (seoRes.value.data() as SiteSeo)
            : null;
        const nextAbout =
          aboutRes.status === 'fulfilled' && aboutRes.value.exists()
            ? (aboutRes.value.data() as SiteAbout)
            : null;
        const nextCustomSections =
          customRes.status === 'fulfilled'
            ? customRes.value.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<CustomSection, 'id'>),
              }))
            : [];
        const nextStats =
          statsRes.status === 'fulfilled'
            ? statsRes.value.docs
                .map((d) => ({ id: d.id, ...(d.data() as Omit<StatItem, 'id'>) }))
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            : [];
        const nextProjects =
          projectsRes.status === 'fulfilled'
            ? projectsRes.value.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<Project, 'id'>),
              }))
            : [];
        const nextPartners =
          partnersRes.status === 'fulfilled'
            ? partnersRes.value.docs
                .map((d) => ({ id: d.id, ...(d.data() as Omit<Partner, 'id'>) }))
                .sort((a, b) => (a.sinceYear ?? 2020) - (b.sinceYear ?? 2020))
            : [];
        const nextNews =
          newsRes.status === 'fulfilled'
            ? newsRes.value.docs
                .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) }))
                .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''))
            : [];
        const nextReports =
          reportsRes.status === 'fulfilled'
            ? reportsRes.value.docs
                .map((d) => ({ id: d.id, ...(d.data() as Omit<ReportDocument, 'id'>) }))
                .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
            : [];
        const nextFaqs =
          faqsRes.status === 'fulfilled'
            ? faqsRes.value.docs
                .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            : [];

        setCloudSettings(nextSettings);
        setCloudDesign(nextDesign);
        setCloudSeo(nextSeo);
        setCloudAbout(nextAbout);
        setCustomSections(nextCustomSections);
        setCloudStats(nextStats);
        setCloudProjects(nextProjects);
        setCloudPartners(nextPartners);
        setCloudNews(nextNews);
        setCloudReports(nextReports);
        setCloudFaqs(nextFaqs);
        publicFetchCompletedRef.current = true;
        setLoadingData(false);

        const hasActualCloudData = Boolean(
          nextSettings ||
            nextDesign ||
            nextSeo ||
            nextAbout ||
            nextCustomSections.length > 0 ||
            nextProjects.length > 0 ||
            nextStats.length > 0 ||
            nextNews.length > 0 ||
            nextPartners.length > 0 ||
            nextReports.length > 0 ||
            nextFaqs.length > 0
        );
        if (hasActualCloudData) {
          writePublicCache({
            settings: nextSettings,
            design: nextDesign,
            seo: nextSeo,
            about: nextAbout,
            customSections: nextCustomSections,
            stats: nextStats,
            projects: nextProjects,
            partners: nextPartners,
            news: nextNews,
            reports: nextReports,
            faqs: nextFaqs,
          });
        }
      } finally {
        window.clearTimeout(safetyTimer);
        if (!cancelled) {
          publicFetchCompletedRef.current = true;
          setLoadingData(false);
        }
      }
    };

    void fetchPublicOnce();
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [initialBoot.source, isAdmin]);

  // Signed-in Admin: live listeners + clear public cache so edits appear immediately
  useEffect(() => {
    if (IS_REMIX_UNPROVISIONED || !authReady || !isAdmin) {
      return;
    }

    publicFetchCompletedRef.current = false;
    clearPublicCache();
    let settingsDone = false;
    let projectsDone = false;
    const adminSafetyTimer = window.setTimeout(() => {
      setLoadingData(false);
    }, 3000);
    const checkLoaded = () => {
      if (settingsDone && projectsDone) {
        window.clearTimeout(adminSafetyTimer);
        setLoadingData(false);
      }
    };

    const unsubSettings = onSnapshot(
      doc(db, 'site_settings', 'main'),
      (snap) => {
        setCloudSettings(snap.exists() ? (snap.data() as SiteSettings) : null);
        settingsDone = true;
        checkLoaded();
      },
      (error) => {
        console.error('site_settings listener error:', error);
        settingsDone = true;
        checkLoaded();
      }
    );

    const unsubDesign = onSnapshot(
      doc(db, 'site_design', 'main'),
      (snap) => {
        setCloudDesign(snap.exists() ? (snap.data() as SiteDesign) : null);
      },
      (error) => {
        console.error('site_design listener error:', error);
      }
    );

    const unsubSeo = onSnapshot(
      doc(db, 'site_seo', 'main'),
      (snap) => {
        setCloudSeo(snap.exists() ? (snap.data() as SiteSeo) : null);
      },
      (error) => {
        console.error('site_seo listener error:', error);
      }
    );

    const unsubAbout = onSnapshot(
      doc(db, 'site_about', 'main'),
      (snap) => {
        setCloudAbout(snap.exists() ? (snap.data() as SiteAbout) : null);
      },
      (error) => {
        console.error('site_about listener error:', error);
      }
    );

    const adminColQuery = (colName: string) => query(collection(db, colName), limit(100));

    const unsubCustomSections = onSnapshot(
      adminColQuery('custom_sections'),
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CustomSection, 'id'>),
        }));
        setCustomSections(items);
      },
      (error) => {
        console.error('custom_sections listener error:', error);
      }
    );

    const unsubStats = onSnapshot(
      adminColQuery('stats'),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<StatItem, 'id'>) }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCloudStats(items);
      },
      (error) => {
        console.error('stats listener error:', error);
      }
    );

    const unsubProjects = onSnapshot(
      adminColQuery('projects'),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Project, 'id'>) }));
        setCloudProjects(items);
        projectsDone = true;
        checkLoaded();
      },
      (error) => {
        console.error('projects listener error:', error);
        projectsDone = true;
        checkLoaded();
      }
    );

    const unsubPartners = onSnapshot(
      adminColQuery('partners'),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Partner, 'id'>) }))
          .sort((a, b) => (a.sinceYear ?? 2020) - (b.sinceYear ?? 2020));
        setCloudPartners(items);
      },
      (error) => {
        console.error('partners listener error:', error);
      }
    );

    const unsubNews = onSnapshot(
      adminColQuery('news'),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) }))
          .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
        setCloudNews(items);
      },
      (error) => {
        console.error('news listener error:', error);
      }
    );

    const unsubReports = onSnapshot(
      adminColQuery('reports'),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ReportDocument, 'id'>) }))
          .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
        setCloudReports(items);
      },
      (error) => {
        console.error('reports listener error:', error);
      }
    );

    const unsubFaqs = onSnapshot(
      adminColQuery('faqs'),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setCloudFaqs(items);
      },
      (error) => {
        console.error('faqs listener error:', error);
      }
    );

    return () => {
      window.clearTimeout(adminSafetyTimer);
      unsubSettings();
      unsubDesign();
      unsubSeo();
      unsubAbout();
      unsubCustomSections();
      unsubStats();
      unsubProjects();
      unsubPartners();
      unsubNews();
      unsubReports();
      unsubFaqs();
    };
  }, [authReady, isAdmin]);

  // Admin-only private PII inbox, engagement analytics & snapshot status (bounded with limit() for Spark quota safety)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setVolunteers([]);
      setMessages([]);
      setSubscribers([]);
      setAnalyticsEvents([]);
      setQrCodes([]);
      setQrScans([]);
      setSnapshotLastPublishedAt(null);
      setSnapshotSizeKb(null);
      return;
    }

    // Read existing public_snapshot/main status once on admin load (1 read)
    void getDoc(doc(db, 'public_snapshot', 'main'))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as PublicSnapshot;
          const ts = data.updatedAt as { toMillis?: () => number; seconds?: number } | undefined;
          const ms =
            ts && typeof ts.toMillis === 'function'
              ? ts.toMillis()
              : ts && typeof ts.seconds === 'number'
                ? ts.seconds * 1000
                : Date.now();
          setSnapshotLastPublishedAt(ms);
          try {
            const bytes = new Blob([JSON.stringify(data)]).size;
            setSnapshotSizeKb(Math.max(1, Math.round(bytes / 1024)));
          } catch {
            setSnapshotSizeKb(null);
          }
        } else {
          setSnapshotLastPublishedAt(null);
          setSnapshotSizeKb(null);
        }
      })
      .catch(() => {
        // Ignore if not yet created
      });

    const toMillis = (ts: unknown): number => {
      if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: unknown }).toMillis === 'function') {
        return (ts as { toMillis: () => number }).toMillis();
      }
      if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: unknown }).seconds === 'number') {
        return (ts as { seconds: number }).seconds * 1000;
      }
      return 0;
    };

    const unsubVolunteers = onSnapshot(
      query(collection(db, 'volunteers'), limit(200)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<VolunteerApplication, 'id'>),
          }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setVolunteers(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'volunteers');
      }
    );

    const unsubMessages = onSnapshot(
      query(collection(db, 'messages'), limit(200)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setMessages(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'messages');
      }
    );

    const unsubSubscribers = onSnapshot(
      query(collection(db, 'subscribers'), limit(500)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<NewsletterSubscriber, 'id'>),
          }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setSubscribers(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'subscribers');
      }
    );

    const unsubAnalytics = onSnapshot(
      query(collection(db, 'analytics_events'), limit(300)),
      (snap) => {
        const toMillis = (ts: unknown): number => {
          if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: unknown }).toMillis === 'function') {
            return (ts as { toMillis: () => number }).toMillis();
          }
          if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: unknown }).seconds === 'number') {
            return (ts as { seconds: number }).seconds * 1000;
          }
          return 0;
        };
        const items = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AnalyticsEvent, 'id'>),
          }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setAnalyticsEvents(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'analytics_events');
      }
    );

    const unsubAdmins = onSnapshot(
      query(collection(db, 'admins'), limit(50)),
      (snap) => {
        const items: AdminUser[] = snap.docs.map((d) => {
          const data = d.data() as Omit<AdminUser, 'uid'>;
          return {
            uid: d.id,
            email: data.email || '',
            displayName: data.displayName || '',
            role: 'admin',
            createdAt: data.createdAt,
          };
        });
        setAdminUsers(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    );

    const unsubAdminEmails = onSnapshot(
      query(collection(db, 'admin_emails'), limit(50)),
      (snap) => {
        const items: AdminUser[] = snap.docs.map((d) => {
          const data = d.data() as Omit<AdminUser, 'uid'>;
          return {
            uid: d.id,
            email: data.email || d.id,
            displayName: data.displayName || '',
            role: 'admin',
            createdAt: data.createdAt,
          };
        });
        setAdminEmailInvites(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admin_emails');
      }
    );

    const unsubQrCodes = onSnapshot(
      query(collection(db, 'qr_codes'), limit(100)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DynamicQrCode, 'id'>),
          }))
          .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setQrCodes(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'qr_codes');
      }
    );

    const unsubQrScans = onSnapshot(
      query(collection(db, 'qr_scans'), limit(500)),
      (snap) => {
        const items = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<QrScanEvent, 'id'>),
          }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setQrScans(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'qr_scans');
      }
    );

    return () => {
      unsubVolunteers();
      unsubMessages();
      unsubSubscribers();
      unsubAnalytics();
      unsubAdmins();
      unsubAdminEmails();
      unsubQrCodes();
      unsubQrScans();
    };
  }, [authReady, isAdmin]);

  // Determine whether Firestore is empty and fallback demo data should be shown publicly
  const hasCloudContent = Boolean(
    cloudSettings ||
      cloudAbout ||
      (cloudProjects && cloudProjects.length > 0) ||
      (cloudStats && cloudStats.length > 0) ||
      (cloudNews && cloudNews.length > 0) ||
      (cloudPartners && cloudPartners.length > 0) ||
      (cloudReports && cloudReports.length > 0)
  );

  const isUsingDemoFallback = !loadingData && !hasCloudContent;

  const siteSettings = useMemo<SiteSettings>(
    () =>
      cloudSettings
        ? {
            ...DEFAULT_SITE_SETTINGS,
            ...cloudSettings,
          }
        : DEFAULT_SITE_SETTINGS,
    [cloudSettings]
  );
  const siteDesign = useMemo<SiteDesign>(() => {
    if (!cloudDesign) return DEFAULT_SITE_DESIGN;
    const rawOrder =
      Array.isArray(cloudDesign.sectionOrder) && cloudDesign.sectionOrder.length > 0
        ? [...cloudDesign.sectionOrder]
        : [...BUILT_IN_SECTION_IDS];
    const hidden = Array.isArray(cloudDesign.hiddenSections) ? cloudDesign.hiddenSections : [];

    // Ensure pre-existing saved site_design docs automatically surface the About section right after Reports unless explicitly hidden
    if (!rawOrder.includes('about') && !hidden.includes('about')) {
      const reportsIdx = rawOrder.indexOf('reports');
      const faqIdx = rawOrder.indexOf('faq');
      const engageIdx = rawOrder.indexOf('engage');
      if (reportsIdx >= 0) {
        rawOrder.splice(reportsIdx + 1, 0, 'about');
      } else if (faqIdx >= 0) {
        rawOrder.splice(faqIdx, 0, 'about');
      } else if (engageIdx >= 0) {
        rawOrder.splice(engageIdx, 0, 'about');
      } else {
        rawOrder.push('about');
      }
    }

    // Ensure pre-existing saved site_design docs automatically surface the FAQ section unless explicitly hidden
    if (!rawOrder.includes('faq') && !hidden.includes('faq')) {
      const engageIdx = rawOrder.indexOf('engage');
      if (engageIdx >= 0) {
        rawOrder.splice(engageIdx, 0, 'faq');
      } else {
        rawOrder.push('faq');
      }
    }

    return {
      ...DEFAULT_SITE_DESIGN,
      ...cloudDesign,
      sectionOrder: rawOrder,
      hiddenSections: hidden,
    };
  }, [cloudDesign]);

  const siteSeo = useMemo<SiteSeo>(
    () =>
      cloudSeo
        ? {
            ...DEFAULT_SITE_SEO,
            ...cloudSeo,
          }
        : DEFAULT_SITE_SEO,
    [cloudSeo]
  );

  const siteAbout = useMemo<SiteAbout>(
    () =>
      cloudAbout
        ? {
            ...DEFAULT_SITE_ABOUT,
            ...cloudAbout,
          }
        : DEFAULT_SITE_ABOUT,
    [cloudAbout]
  );

  const stats = cloudStats && cloudStats.length > 0 ? cloudStats : hasCloudContent ? [] : DEFAULT_STATS;
  const projects =
    cloudProjects && cloudProjects.length > 0 ? cloudProjects : hasCloudContent ? [] : DEFAULT_PROJECTS;
  const partners =
    cloudPartners && cloudPartners.length > 0 ? cloudPartners : hasCloudContent ? [] : DEFAULT_PARTNERS;
  const news = cloudNews && cloudNews.length > 0 ? cloudNews : hasCloudContent ? [] : DEFAULT_NEWS;
  const reports =
    cloudReports && cloudReports.length > 0 ? cloudReports : hasCloudContent ? [] : DEFAULT_REPORTS;
  const hasCloudFaqs = Boolean(cloudFaqs && cloudFaqs.length > 0);
  const faqs = hasCloudFaqs ? cloudFaqs! : DEFAULT_FAQS;

  // Apply white-label CSS theme tokens from siteSettings + siteDesign + active light/dark mode
  useEffect(() => {
    const root = document.documentElement;
    const isDark = themeMode === 'dark';
    const primary = HEX_COLOR_REGEX.test(siteSettings.accentPrimary)
      ? siteSettings.accentPrimary
      : '#C7EC3C';
    const secondary = HEX_COLOR_REGEX.test(siteSettings.accentSecondary)
      ? siteSettings.accentSecondary
      : '#8E8CE6';

    const primaryLum = hexToLuminance(primary);
    const primaryInk = primaryLum > 0.35 ? '#181A14' : '#FFFFFF';
    const primaryTextOnSurface = isDark
      ? primary
      : primaryLum > 0.45
        ? darkenHex(primary, 0.72)
        : primary;
    const secondaryTextOnSurface = isDark ? secondary : darkenHex(secondary, 0.78);

    const bgCanvas = isDark
      ? '#111216'
      : HEX_COLOR_REGEX.test(siteDesign.bgCanvas)
        ? siteDesign.bgCanvas
        : '#FFFFFF';
    const bgSubtle = isDark
      ? '#181A20'
      : HEX_COLOR_REGEX.test(siteDesign.bgSubtle)
        ? siteDesign.bgSubtle
        : '#F7F8FA';
    const surfaceCard = isDark ? '#1F2128' : '#FFFFFF';
    const surfaceDark = isDark
      ? '#252730'
      : HEX_COLOR_REGEX.test(siteDesign.surfaceDark)
        ? siteDesign.surfaceDark
        : '#3B3B40';
    const inkPrimary = isDark
      ? '#F4F5F7'
      : HEX_COLOR_REGEX.test(siteDesign.inkPrimary)
        ? siteDesign.inkPrimary
        : '#1F2024';
    const inkSecondary = isDark ? '#B4B7C3' : '#5F616A';
    const inkMuted = isDark ? '#8F93A2' : '#7C7E88';
    const borderHairline = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';

    const fonts = FONT_PAIRING_META[siteDesign.fontPairing] ?? FONT_PAIRING_META.modern;

    const radiusMap = {
      rounded: { card: '28px', cardSm: '20px', btn: '9999px' },
      balanced: { card: '16px', cardSm: '12px', btn: '12px' },
      sharp: { card: '6px', cardSm: '4px', btn: '6px' },
    } as const;
    const radii = radiusMap[siteDesign.borderRadius] ?? radiusMap.rounded;

    const spacingMap = {
      compact: '3rem',
      comfortable: '4.5rem',
      spacious: '6rem',
    } as const;
    const sectionPy = spacingMap[siteDesign.sectionSpacing] ?? spacingMap.comfortable;

    root.style.setProperty('--accent-primary', primary);
    root.style.setProperty('--accent-primary-ink', primaryInk);
    root.style.setProperty('--accent-primary-text', primaryTextOnSurface);
    root.style.setProperty('--accent-secondary', secondary);
    root.style.setProperty('--accent-secondary-dark', secondaryTextOnSurface);

    root.style.setProperty('--bg-canvas', bgCanvas);
    root.style.setProperty('--bg-subtle', bgSubtle);
    root.style.setProperty('--surface-card', surfaceCard);
    root.style.setProperty('--surface-dark', surfaceDark);
    root.style.setProperty('--ink-primary', inkPrimary);
    root.style.setProperty('--ink-secondary', inkSecondary);
    root.style.setProperty('--ink-muted', inkMuted);
    root.style.setProperty('--border-hairline', borderHairline);
    root.style.setProperty('--site-font-display', fonts.displayFont);
    root.style.setProperty('--site-font-body', fonts.bodyFont);
    root.style.setProperty('--radius-card', radii.card);
    root.style.setProperty('--radius-card-sm', radii.cardSm);
    root.style.setProperty('--radius-btn', radii.btn);
    root.style.setProperty('--section-py', sectionPy);
  }, [siteSettings.accentPrimary, siteSettings.accentSecondary, siteDesign, themeMode]);

  // Synchronize live document <head> SEO metadata, OpenGraph, Twitter Cards & Schema.org JSON-LD
  useEffect(() => {
    if (loadingData) return;
    const isDefaultBrand = (v: string) =>
      !v || v === 'Иргэний Импульс' || v === 'CivicPulse';
    const isDefaultTitle = (v: string) =>
      !v ||
      v === DEFAULT_SITE_SEO.siteTitleMn ||
      v === DEFAULT_SITE_SEO.siteTitleEn ||
      v === 'CivicPulse — Иргэний Нийгмийн Платформ';
    const isDefaultDesc = (v: string) =>
      !v ||
      v === DEFAULT_SITE_SEO.metaDescriptionMn ||
      v === DEFAULT_SITE_SEO.metaDescriptionEn;

    const brandName = (lang === 'mn' ? siteSettings.orgNameMn : siteSettings.orgNameEn).trim();
    const brandTagline = (lang === 'mn' ? siteSettings.taglineMn : siteSettings.taglineEn).trim();
    const hasCustomBrand = !isDefaultBrand(brandName);

    const rawSeoTitle = (lang === 'mn' ? siteSeo.siteTitleMn : siteSeo.siteTitleEn).trim();
    const activeTitle =
      !isDefaultTitle(rawSeoTitle)
        ? rawSeoTitle
        : hasCustomBrand
          ? brandTagline
            ? `${brandName} — ${brandTagline}`
            : brandName
          : rawSeoTitle || brandName;

    const rawSeoDesc = (lang === 'mn' ? siteSeo.metaDescriptionMn : siteSeo.metaDescriptionEn).trim();
    const activeDesc =
      !isDefaultDesc(rawSeoDesc)
        ? rawSeoDesc
        : hasCustomBrand && brandTagline
          ? brandTagline
          : rawSeoDesc || brandTagline;

    const activeOgAlt = (lang === 'mn' ? siteSeo.ogImageAltMn : siteSeo.ogImageAltEn).trim() || activeTitle;
    const rawSiteName = siteSeo.ogSiteName.trim();
    const siteName = !isDefaultBrand(rawSiteName)
      ? rawSiteName
      : hasCustomBrand
        ? brandName
        : rawSiteName || siteSettings.orgNameEn || siteSettings.orgNameMn;
    const resolvedCanonical =
      siteSeo.canonicalUrl.trim() ||
      (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

    const rawOgImage = resolveCloudImageUrl(siteSeo.ogImageUrl.trim(), 1200);
    const resolvedOgImage =
      rawOgImage.startsWith('/') && typeof window !== 'undefined'
        ? `${window.location.origin}${rawOgImage}`
        : rawOgImage;

    document.documentElement.lang = lang;
    document.title = activeTitle;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      const selector = `meta[${attr}="${key}"]`;
      let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!content) {
        if (tag) tag.remove();
        return;
      }
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // Standard SEO meta tags
    upsertMeta('name', 'description', activeDesc);
    upsertMeta('name', 'keywords', siteSeo.keywords.trim());
    upsertMeta(
      'name',
      'google-site-verification',
      sanitizeGoogleSiteVerification(siteSeo.googleSiteVerification || '')
    );

    // Canonical <link>
    let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (resolvedCanonical) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', resolvedCanonical);
    } else if (canonicalLink) {
      canonicalLink.remove();
    }

    // OpenGraph tags
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:title', activeTitle);
    upsertMeta('property', 'og:description', activeDesc);
    upsertMeta('property', 'og:url', resolvedCanonical);
    upsertMeta('property', 'og:locale', lang === 'mn' ? 'mn_MN' : 'en_US');
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('property', 'og:image:alt', resolvedOgImage ? activeOgAlt : '');

    // Twitter / X Card tags
    upsertMeta('name', 'twitter:card', siteSeo.twitterCard || 'summary_large_image');
    upsertMeta('name', 'twitter:title', activeTitle);
    upsertMeta('name', 'twitter:description', activeDesc);
    upsertMeta('name', 'twitter:image', resolvedOgImage);
    upsertMeta('name', 'twitter:image:alt', resolvedOgImage ? activeOgAlt : '');
    upsertMeta('name', 'twitter:site', siteSeo.twitterHandle.trim());

    // Schema.org NGO + WebSite JSON-LD (@graph) for Google Site Name & bilingual org-name discovery
    const sameAs = [
      siteSettings.socialFacebook,
      siteSettings.socialInstagram,
      siteSettings.socialX,
      siteSettings.socialLinkedin,
      siteSettings.socialYoutube,
      siteSettings.socialWebsite,
    ]
      .map((u) => (u || '').trim())
      .filter((u) => /^https?:\/\//i.test(u));

    const primaryOrgName =
      (lang === 'mn' ? siteSettings.orgNameMn : siteSettings.orgNameEn).trim() || siteName;
    const alternateNames = Array.from(
      new Set(
        [siteSettings.orgNameMn, siteSettings.orgNameEn, siteSeo.ogSiteName]
          .map((n) => (n || '').trim())
          .filter((n) => n && n !== primaryOrgName)
      )
    );
    const knowsAbout = siteSeo.keywords
      .split(/[,，\n]+/)
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 20);

    const ngoNode: Record<string, unknown> = {
      '@type': 'NGO',
      name: primaryOrgName,
      description: activeDesc,
      url: resolvedCanonical || undefined,
      email: siteSettings.contactEmail || undefined,
      telephone: siteSettings.contactPhone || undefined,
      address: lang === 'mn' ? siteSettings.addressMn : siteSettings.addressEn,
    };
    if (alternateNames.length > 0) {
      ngoNode.alternateName = alternateNames;
    }
    if (knowsAbout.length > 0) {
      ngoNode.knowsAbout = knowsAbout;
    }
    if (resolvedOgImage && !resolvedOgImage.startsWith('data:')) {
      ngoNode.image = resolvedOgImage;
    }
    if (siteSettings.logoUrl && !siteSettings.logoUrl.startsWith('data:')) {
      ngoNode.logo =
        siteSettings.logoUrl.startsWith('/') && typeof window !== 'undefined'
          ? `${window.location.origin}${siteSettings.logoUrl}`
          : siteSettings.logoUrl;
    }
    if (sameAs.length > 0) {
      ngoNode.sameAs = sameAs;
    }

    const webSiteNode: Record<string, unknown> = {
      '@type': 'WebSite',
      name: primaryOrgName,
      url: resolvedCanonical || undefined,
      inLanguage: ['mn', 'en'],
    };
    if (alternateNames.length > 0) {
      webSiteNode.alternateName = alternateNames;
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [ngoNode, webSiteNode],
    };

    let ldScript = document.getElementById('civicpulse-org-jsonld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.type = 'application/ld+json';
      ldScript.id = 'civicpulse-org-jsonld';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(jsonLd);
  }, [siteSeo, siteSettings, lang, loadingData]);

  // Synchronize Schema.org FAQPage structured data for published FAQs
  useEffect(() => {
    const published = faqs
      .filter((item) => item.published)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const existing = document.getElementById('civicpulse-faq-jsonld') as HTMLScriptElement | null;
    if (published.length === 0) {
      if (existing) existing.remove();
      return;
    }

    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: published.map((item) => ({
        '@type': 'Question',
        name: (lang === 'mn' ? item.questionMn : item.questionEn).trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: (lang === 'mn' ? item.answerMn : item.answerEn).trim(),
        },
      })),
    };

    let script = existing;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'civicpulse-faq-jsonld';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(faqJsonLd);
  }, [faqs, lang, loadingData]);

  // Spark-Plan 1-Read Public Snapshot Publisher (aggregates all published non-PII content into public_snapshot/main)
  const publishPublicSnapshot = useCallback(
    async (silent = false) => {
      if (!isAdmin) return;
      setSnapshotPublishing(true);
      const stripMeta = <T extends Record<string, unknown>>(obj: T): Record<string, unknown> => {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(obj)) {
          if (k === 'createdAt' || k === 'updatedAt' || v === undefined) continue;
          out[k] = v;
        }
        return out;
      };

      try {
        const pubQuery = (colName: string) =>
          query(collection(db, colName), where('published', '==', true), limit(60));
        const [
          settingsSnap,
          designSnap,
          seoSnap,
          aboutSnap,
          customSnap,
          statsSnap,
          projectsSnap,
          partnersSnap,
          newsSnap,
          reportsSnap,
          faqsSnap,
        ] = await Promise.all([
          getDoc(doc(db, 'site_settings', 'main')),
          getDoc(doc(db, 'site_design', 'main')),
          getDoc(doc(db, 'site_seo', 'main')),
          getDoc(doc(db, 'site_about', 'main')),
          getDocs(pubQuery('custom_sections')),
          getDocs(pubQuery('stats')),
          getDocs(pubQuery('projects')),
          getDocs(pubQuery('partners')),
          getDocs(pubQuery('news')),
          getDocs(pubQuery('reports')),
          getDocs(pubQuery('faqs')),
        ]);

        const snapshotBody = {
          settings: settingsSnap.exists()
            ? stripMeta(settingsSnap.data() as Record<string, unknown>)
            : {},
          design: designSnap.exists()
            ? stripMeta(designSnap.data() as Record<string, unknown>)
            : {},
          seo: seoSnap.exists() ? stripMeta(seoSnap.data() as Record<string, unknown>) : {},
          about: aboutSnap.exists() ? stripMeta(aboutSnap.data() as Record<string, unknown>) : {},
          customSections: customSnap.docs
            .slice(0, 30)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          stats: statsSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          projects: projectsSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          partners: partnersSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          news: newsSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          reports: reportsSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          faqs: faqsSnap.docs
            .slice(0, 60)
            .map((d) => ({ id: d.id, ...stripMeta(d.data() as Record<string, unknown>) })),
          version: 1,
        };

        const estimatedBytes = new Blob([JSON.stringify(snapshotBody)]).size;
        if (estimatedBytes > 750_000) {
          if (!silent) {
            pushToast(
              lang === 'mn'
                ? 'Нийт өгөгдөл 750KB-аас хэтэрсэн тул Лого эсвэл OpenGraph зургаа Google Drive линкээр солино уу.'
                : 'Snapshot exceeds 750KB. Replace Base64 logos/OG images with Google Drive links to enable 1-read snapshots.',
              'error'
            );
          }
          return;
        }

        await setDoc(doc(db, 'public_snapshot', 'main'), {
          ...snapshotBody,
          updatedAt: serverTimestamp(),
        });
        clearPublicCache();
        setSnapshotLastPublishedAt(Date.now());
        setSnapshotSizeKb(Math.max(1, Math.round(estimatedBytes / 1024)));

        if (!silent) {
          pushToast(
            lang === 'mn'
              ? `Spark 1-уншилтын хурдан хувилбар шинэчлэгдлээ (${Math.max(1, Math.round(estimatedBytes / 1024))} KB).`
              : `Spark 1-Read Fast Snapshot published (${Math.max(1, Math.round(estimatedBytes / 1024))} KB).`,
            'success'
          );
        }
      } catch (error) {
        if (!silent) {
          handleFirestoreError(error, OperationType.WRITE, 'public_snapshot/main');
        } else {
          console.warn('Background public_snapshot refresh skipped:', error);
        }
      } finally {
        setSnapshotPublishing(false);
      }
    },
    [isAdmin, lang, pushToast]
  );

  const snapshotDebounceRef = useRef<number | null>(null);
  const scheduleSnapshotRefresh = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (snapshotDebounceRef.current !== null) {
      window.clearTimeout(snapshotDebounceRef.current);
    }
    snapshotDebounceRef.current = window.setTimeout(() => {
      snapshotDebounceRef.current = null;
      void publishPublicSnapshot(true);
    }, 600);
  }, [publishPublicSnapshot]);

  useEffect(() => {
    return () => {
      if (snapshotDebounceRef.current !== null) {
        window.clearTimeout(snapshotDebounceRef.current);
      }
    };
  }, []);

  // Admin write methods (strictly synchronized with firebase-blueprint.json & firestore.rules)
  const saveSiteSettings = useCallback(
    async (input: Omit<SiteSettings, 'updatedAt'>) => {
      const payload = {
        orgNameMn: clampString(input.orgNameMn, 120) || 'CivicPulse',
        orgNameEn: clampString(input.orgNameEn, 120) || 'CivicPulse',
        taglineMn: clampString(input.taglineMn, 200) || '-',
        taglineEn: clampString(input.taglineEn, 200) || '-',
        heroPrefixMn: clampString(input.heroPrefixMn, 100) || '-',
        heroPrefixEn: clampString(input.heroPrefixEn, 100) || '-',
        heroAccentPrimaryMn: clampString(input.heroAccentPrimaryMn, 80) || '-',
        heroAccentPrimaryEn: clampString(input.heroAccentPrimaryEn, 80) || '-',
        heroMiddleMn: clampString(input.heroMiddleMn, 100),
        heroMiddleEn: clampString(input.heroMiddleEn, 100),
        heroAccentSecondaryMn: clampString(input.heroAccentSecondaryMn, 80) || '-',
        heroAccentSecondaryEn: clampString(input.heroAccentSecondaryEn, 80) || '-',
        heroSubtitleMn: clampString(input.heroSubtitleMn, 300) || '-',
        heroSubtitleEn: clampString(input.heroSubtitleEn, 300) || '-',
        accentPrimary: HEX_COLOR_REGEX.test(input.accentPrimary) ? input.accentPrimary : '#C7EC3C',
        accentSecondary: HEX_COLOR_REGEX.test(input.accentSecondary) ? input.accentSecondary : '#8E8CE6',
        contactEmail: clampString(input.contactEmail, 120) || 'info@civicpulse.mn',
        contactPhone: clampString(input.contactPhone, 40) || '+976 7711-2480',
        addressMn: clampString(input.addressMn, 240) || '-',
        addressEn: clampString(input.addressEn, 240) || '-',
        logoUrl: sanitizeLogoUrl(input.logoUrl || ''),
        socialFacebook: sanitizeSocialUrl(input.socialFacebook || '', 300),
        socialInstagram: sanitizeSocialUrl(input.socialInstagram || '', 300),
        socialX: sanitizeSocialUrl(input.socialX || '', 300),
        socialLinkedin: sanitizeSocialUrl(input.socialLinkedin || '', 300),
        socialYoutube: sanitizeSocialUrl(input.socialYoutube || '', 300),
        socialWebsite: sanitizeSocialUrl(input.socialWebsite || '', 300),
        gaMeasurementId: sanitizeGaMeasurementId(input.gaMeasurementId || ''),
        firestoreAnalyticsEnabled: input.firestoreAnalyticsEnabled !== false,
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'site_settings', 'main'), payload);
        scheduleSnapshotRefresh();
        pushToast(
          lang === 'mn' ? 'Байгууллагын тохиргоо хадгалагдлаа.' : 'Site settings saved.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'site_settings/main');
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const saveSiteDesign = useCallback(
    async (input: Omit<SiteDesign, 'updatedAt'>) => {
      const cleanOrder = Array.from(
        new Set(
          (input.sectionOrder || BUILT_IN_SECTION_IDS)
            .map((s) => clampString(String(s), 64))
            .filter(Boolean)
        )
      ).slice(0, 20);
      const finalOrder = cleanOrder.length > 0 ? cleanOrder : [...BUILT_IN_SECTION_IDS];

      const cleanHidden = Array.from(
        new Set(
          (input.hiddenSections || [])
            .map((s) => clampString(String(s), 64))
            .filter(Boolean)
        )
      ).slice(0, 20);

      const safeThemePreset = VALID_THEME_PRESETS.includes(input.themePreset)
        ? input.themePreset
        : 'classic';
      const safeFontPairing = VALID_FONT_PAIRINGS.includes(input.fontPairing)
        ? input.fontPairing
        : 'modern';
      const safeHeroLayout = VALID_HERO_LAYOUTS.includes(input.heroLayout)
        ? input.heroLayout
        : 'bento';

      const payload = {
        themePreset: safeThemePreset,
        bgCanvas: HEX_COLOR_REGEX.test(input.bgCanvas) ? input.bgCanvas : '#FFFFFF',
        bgSubtle: HEX_COLOR_REGEX.test(input.bgSubtle) ? input.bgSubtle : '#F7F8FA',
        surfaceDark: HEX_COLOR_REGEX.test(input.surfaceDark) ? input.surfaceDark : '#3B3B40',
        inkPrimary: HEX_COLOR_REGEX.test(input.inkPrimary) ? input.inkPrimary : '#1F2024',
        fontPairing: safeFontPairing,
        borderRadius: input.borderRadius,
        sectionSpacing: input.sectionSpacing,
        heroLayout: safeHeroLayout,
        heroPhotoStyle: input.heroPhotoStyle,
        showHeroBento: Boolean(input.showHeroBento),
        showHeroCommitmentCards: Boolean(input.showHeroCommitmentCards),
        headerSticky: Boolean(input.headerSticky),
        showFooterNewsletter: Boolean(input.showFooterNewsletter),
        sectionOrder: finalOrder,
        hiddenSections: cleanHidden,
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'site_design', 'main'), payload);
        scheduleSnapshotRefresh();
        pushToast(
          lang === 'mn' ? 'Вэбсайтын дизайн амжилттай хадгалагдлаа.' : 'Website design saved.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'site_design/main');
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const resetSiteDesign = useCallback(async () => {
    const customIds = customSections.map((c) => `custom:${c.id}`);
    await saveSiteDesign({
      ...DEFAULT_SITE_DESIGN,
      sectionOrder: [...BUILT_IN_SECTION_IDS, ...customIds].slice(0, 20),
      hiddenSections: [],
    });
  }, [customSections, saveSiteDesign]);

  const saveSiteSeo = useCallback(
    async (input: Omit<SiteSeo, 'updatedAt'>) => {
      const payload = {
        siteTitleMn: clampString(input.siteTitleMn, 120) || DEFAULT_SITE_SEO.siteTitleMn,
        siteTitleEn: clampString(input.siteTitleEn, 120) || DEFAULT_SITE_SEO.siteTitleEn,
        metaDescriptionMn:
          clampString(input.metaDescriptionMn, 320) || DEFAULT_SITE_SEO.metaDescriptionMn,
        metaDescriptionEn:
          clampString(input.metaDescriptionEn, 320) || DEFAULT_SITE_SEO.metaDescriptionEn,
        ogSiteName: clampString(input.ogSiteName, 80) || siteSettings.orgNameEn || 'CivicPulse',
        ogImageUrl: sanitizeOgImageUrl(input.ogImageUrl || ''),
        ogImageAltMn: clampString(input.ogImageAltMn || '', 160),
        ogImageAltEn: clampString(input.ogImageAltEn || '', 160),
        twitterCard:
          input.twitterCard === 'summary' ? ('summary' as const) : ('summary_large_image' as const),
        twitterHandle: sanitizeTwitterHandle(input.twitterHandle || ''),
        keywords: clampString(input.keywords || '', 300),
        canonicalUrl: sanitizeSocialUrl(input.canonicalUrl || '', 300),
        googleSiteVerification: sanitizeGoogleSiteVerification(input.googleSiteVerification || ''),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'site_seo', 'main'), payload);
        scheduleSnapshotRefresh();
        pushToast(
          lang === 'mn' ? 'SEO ба OpenGraph мета өгөгдөл хадгалагдлаа.' : 'SEO metadata saved.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'site_seo/main');
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh, siteSettings.orgNameEn]
  );

  const resetSiteSeo = useCallback(async () => {
    await saveSiteSeo({ ...DEFAULT_SITE_SEO });
  }, [saveSiteSeo]);

  const saveSiteAbout = useCallback(
    async (input: Omit<SiteAbout, 'updatedAt'>) => {
      const payload = {
        titleMn: clampString(input.titleMn, 160) || DEFAULT_SITE_ABOUT.titleMn,
        titleEn: clampString(input.titleEn, 160) || DEFAULT_SITE_ABOUT.titleEn,
        subtitleMn: clampString(input.subtitleMn, 320) || DEFAULT_SITE_ABOUT.subtitleMn,
        subtitleEn: clampString(input.subtitleEn, 320) || DEFAULT_SITE_ABOUT.subtitleEn,
        storyMn: clampString(input.storyMn, 4000) || DEFAULT_SITE_ABOUT.storyMn,
        storyEn: clampString(input.storyEn, 4000) || DEFAULT_SITE_ABOUT.storyEn,
        missionMn: clampString(input.missionMn, 1000) || DEFAULT_SITE_ABOUT.missionMn,
        missionEn: clampString(input.missionEn, 1000) || DEFAULT_SITE_ABOUT.missionEn,
        visionMn: clampString(input.visionMn, 1000) || DEFAULT_SITE_ABOUT.visionMn,
        visionEn: clampString(input.visionEn, 1000) || DEFAULT_SITE_ABOUT.visionEn,
        valuesMn: clampString(input.valuesMn || '', 1200),
        valuesEn: clampString(input.valuesEn || '', 1200),
        foundedYear: clampNumber(Number(input.foundedYear) || DEFAULT_SITE_ABOUT.foundedYear, 1900, 2100),
        teamSizeLabelMn:
          clampString(input.teamSizeLabelMn, 120) || DEFAULT_SITE_ABOUT.teamSizeLabelMn,
        teamSizeLabelEn:
          clampString(input.teamSizeLabelEn, 120) || DEFAULT_SITE_ABOUT.teamSizeLabelEn,
        imageUrl: clampString(input.imageUrl || '', 500),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'site_about', 'main'), payload);
        scheduleSnapshotRefresh();
        pushToast(
          lang === 'mn' ? '«Бидний тухай» мэдээлэл хадгалагдлаа.' : 'About Us section saved.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'site_about/main');
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const resetSiteAbout = useCallback(async () => {
    await saveSiteAbout({ ...DEFAULT_SITE_ABOUT });
  }, [saveSiteAbout]);

  const saveCustomSection = useCallback(
    async (
      item: Omit<CustomSection, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): Promise<string | undefined> => {
      const sanitized = {
        blockType: item.blockType,
        surface: item.surface,
        titleMn: clampString(item.titleMn, 160) || '-',
        titleEn: clampString(item.titleEn, 160) || '-',
        subtitleMn: clampString(item.subtitleMn, 320),
        subtitleEn: clampString(item.subtitleEn, 320),
        bodyMn: clampString(item.bodyMn, 2000),
        bodyEn: clampString(item.bodyEn, 2000),
        ctaLabelMn: clampString(item.ctaLabelMn, 60),
        ctaLabelEn: clampString(item.ctaLabelEn, 60),
        ctaHref: clampString(item.ctaHref, 300),
        imageUrl: clampString(item.imageUrl, 500),
        item1TitleMn: clampString(item.item1TitleMn, 120),
        item1TitleEn: clampString(item.item1TitleEn, 120),
        item1DescMn: clampString(item.item1DescMn, 360),
        item1DescEn: clampString(item.item1DescEn, 360),
        item2TitleMn: clampString(item.item2TitleMn, 120),
        item2TitleEn: clampString(item.item2TitleEn, 120),
        item2DescMn: clampString(item.item2DescMn, 360),
        item2DescEn: clampString(item.item2DescEn, 360),
        item3TitleMn: clampString(item.item3TitleMn, 120),
        item3TitleEn: clampString(item.item3TitleEn, 120),
        item3DescMn: clampString(item.item3DescMn, 360),
        item3DescEn: clampString(item.item3DescEn, 360),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('sec');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'custom_sections', id), sanitized);
        } else {
          await setDoc(doc(db, 'custom_sections', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
          });
          // Automatically place newly created custom section right before 'engage' (or at end)
          const key = `custom:${id}`;
          if (!siteDesign.sectionOrder.includes(key)) {
            const nextOrder = [...siteDesign.sectionOrder];
            const engageIdx = nextOrder.indexOf('engage');
            if (engageIdx >= 0) {
              nextOrder.splice(engageIdx, 0, key);
            } else {
              nextOrder.push(key);
            }
            await setDoc(doc(db, 'site_design', 'main'), {
              ...siteDesign,
              sectionOrder: nextOrder.slice(0, 20),
              updatedAt: serverTimestamp(),
            });
          }
        }
        scheduleSnapshotRefresh();
        pushToast(
          lang === 'mn' ? 'Шинэ хэсэг хадгалагдлаа.' : 'Custom section saved.',
          'success'
        );
        return id;
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          `custom_sections/${id}`
        );
        return undefined;
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh, siteDesign]
  );

  const deleteCustomSection = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'custom_sections', id));
        const key = `custom:${id}`;
        if (siteDesign.sectionOrder.includes(key) || siteDesign.hiddenSections.includes(key)) {
          const nextOrder = siteDesign.sectionOrder.filter((s) => s !== key);
          const nextHidden = siteDesign.hiddenSections.filter((s) => s !== key);
          await setDoc(doc(db, 'site_design', 'main'), {
            ...siteDesign,
            sectionOrder: nextOrder.length > 0 ? nextOrder : [...BUILT_IN_SECTION_IDS],
            hiddenSections: nextHidden,
            updatedAt: serverTimestamp(),
          });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Хэсэг устгагдлаа.' : 'Custom section deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `custom_sections/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh, siteDesign]
  );

  const seedDemoDataToFirestore = useCallback(async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);

      batch.set(doc(db, 'site_settings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'site_design', 'main'), {
        ...DEFAULT_SITE_DESIGN,
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'site_seo', 'main'), {
        ...DEFAULT_SITE_SEO,
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'site_about', 'main'), {
        ...DEFAULT_SITE_ABOUT,
        updatedAt: serverTimestamp(),
      });

      for (const s of DEFAULT_STATS) {
        const { id, ...rest } = s;
        batch.set(doc(db, 'stats', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const p of DEFAULT_PROJECTS) {
        const { id, ...rest } = p;
        batch.set(doc(db, 'projects', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const pt of DEFAULT_PARTNERS) {
        const { id, ...rest } = pt;
        batch.set(doc(db, 'partners', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const n of DEFAULT_NEWS) {
        const { id, ...rest } = n;
        batch.set(doc(db, 'news', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const r of DEFAULT_REPORTS) {
        const { id, ...rest } = r;
        batch.set(doc(db, 'reports', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const f of DEFAULT_FAQS) {
        const { id, ...rest } = f;
        batch.set(doc(db, 'faqs', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      scheduleSnapshotRefresh();
      pushToast(
        lang === 'mn'
          ? 'Анхны жишээ өгөгдлийг Firebase үүлэн санд амжилттай хууллаа.'
          : 'Starter dataset seeded to Firebase Firestore.',
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
    } finally {
      setSeeding(false);
    }
  }, [lang, pushToast, scheduleSnapshotRefresh]);

  const saveStat = useCallback(
    async (item: Omit<StatItem, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const sanitized = {
        value: clampString(item.value, 24) || '0',
        labelMn: clampString(item.labelMn, 100) || '-',
        labelEn: clampString(item.labelEn, 100) || '-',
        descriptionMn: clampString(item.descriptionMn, 260) || '-',
        descriptionEn: clampString(item.descriptionEn, 260) || '-',
        periodMn: clampString(item.periodMn, 60) || '-',
        periodEn: clampString(item.periodEn, 60) || '-',
        variant: item.variant,
        featuredInHero: Boolean(item.featuredInHero),
        order: clampNumber(Number(item.order), 0, 1000),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('stat');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'stats', id), sanitized);
        } else {
          await setDoc(doc(db, 'stats', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Статистик хадгалагдлаа.' : 'Statistic saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `stats/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deleteStat = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'stats', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Статистик устгагдлаа.' : 'Statistic deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `stats/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const saveProject = useCallback(
    async (item: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const sanitized = {
        titleMn: clampString(item.titleMn, 140) || '-',
        titleEn: clampString(item.titleEn, 140) || '-',
        summaryMn: clampString(item.summaryMn, 320) || '-',
        summaryEn: clampString(item.summaryEn, 320) || '-',
        descriptionMn: clampString(item.descriptionMn, 4000) || '-',
        descriptionEn: clampString(item.descriptionEn, 4000) || '-',
        category: item.category,
        status: item.status,
        locationMn: clampString(item.locationMn, 120) || '-',
        locationEn: clampString(item.locationEn, 120) || '-',
        targetAmount: clampNumber(Number(item.targetAmount), 0, 100000000000),
        raisedAmount: clampNumber(Number(item.raisedAmount), 0, 100000000000),
        beneficiaries: clampNumber(Number(item.beneficiaries), 0, 100000000),
        imageUrl: clampString(item.imageUrl, 500),
        featured: Boolean(item.featured),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('proj');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'projects', id), sanitized);
        } else {
          await setDoc(doc(db, 'projects', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Төсөл хадгалагдлаа.' : 'Project saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'projects', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Төсөл устгагдлаа.' : 'Project deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const savePartner = useCallback(
    async (item: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const sanitized = {
        nameMn: clampString(item.nameMn, 120) || '-',
        nameEn: clampString(item.nameEn, 120) || '-',
        type: item.type,
        descriptionMn: clampString(item.descriptionMn, 300) || '-',
        descriptionEn: clampString(item.descriptionEn, 300) || '-',
        website: clampString(item.website, 300),
        logoMonogram: clampString(item.logoMonogram, 8) || 'ORG',
        sinceYear: clampNumber(Number(item.sinceYear), 1950, 2100),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('part');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'partners', id), sanitized);
        } else {
          await setDoc(doc(db, 'partners', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Хамтрагч хадгалагдлаа.' : 'Partner saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `partners/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deletePartner = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'partners', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Хамтрагч устгагдлаа.' : 'Partner deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `partners/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const saveNews = useCallback(
    async (item: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const sanitized = {
        titleMn: clampString(item.titleMn, 180) || '-',
        titleEn: clampString(item.titleEn, 180) || '-',
        excerptMn: clampString(item.excerptMn, 360) || '-',
        excerptEn: clampString(item.excerptEn, 360) || '-',
        contentMn: clampString(item.contentMn, 8000) || '-',
        contentEn: clampString(item.contentEn, 8000) || '-',
        category: item.category,
        author: clampString(item.author, 100) || 'Admin',
        readMinutes: clampNumber(Number(item.readMinutes), 1, 60),
        publishedDate: clampString(item.publishedDate, 30) || new Date().toISOString().slice(0, 10),
        imageUrl: clampString(item.imageUrl, 500),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('news');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'news', id), sanitized);
        } else {
          await setDoc(doc(db, 'news', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Мэдээ хадгалагдлаа.' : 'Article saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `news/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deleteNews = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'news', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Мэдээ устгагдлаа.' : 'Article deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `news/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const saveReport = useCallback(
    async (item: Omit<ReportDocument, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const sanitized = {
        titleMn: clampString(item.titleMn, 180) || '-',
        titleEn: clampString(item.titleEn, 180) || '-',
        summaryMn: clampString(item.summaryMn, 500) || '-',
        summaryEn: clampString(item.summaryEn, 500) || '-',
        reportType: item.reportType,
        year: clampNumber(Number(item.year), 2000, 2100),
        pages: clampNumber(Number(item.pages), 1, 1000),
        fileSize: clampString(item.fileSize, 30) || '1.0 MB PDF',
        downloadUrl: clampString(item.downloadUrl, 500),
        highlightsMn: clampString(item.highlightsMn, 1000),
        highlightsEn: clampString(item.highlightsEn, 1000),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('rep');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'reports', id), sanitized);
        } else {
          await setDoc(doc(db, 'reports', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Тайлан хадгалагдлаа.' : 'Report saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `reports/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deleteReport = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'reports', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Тайлан устгагдлаа.' : 'Report deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reports/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const saveFaq = useCallback(
    async (item: Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const validCategories = ['general', 'volunteering', 'projects', 'partnerships'] as const;
      const category = validCategories.includes(item.category) ? item.category : 'general';
      const sanitized = {
        questionMn: clampString(item.questionMn, 240) || '-',
        questionEn: clampString(item.questionEn, 240) || '-',
        answerMn: clampString(item.answerMn, 2000) || '-',
        answerEn: clampString(item.answerEn, 2000) || '-',
        category,
        order: clampNumber(Number(item.order), 0, 1000),
        published: Boolean(item.published),
        updatedAt: serverTimestamp(),
      };
      const id = existingId || generateSafeDocId('faq');
      try {
        if (existingId) {
          await updateDoc(doc(db, 'faqs', id), sanitized);
        } else {
          await setDoc(doc(db, 'faqs', id), { ...sanitized, createdAt: serverTimestamp() });
        }
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Асуулт хадгалагдлаа.' : 'FAQ saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `faqs/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'faqs', id));
        scheduleSnapshotRefresh();
        pushToast(lang === 'mn' ? 'Асуулт устгагдлаа.' : 'FAQ deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `faqs/${id}`);
      }
    },
    [lang, pushToast, scheduleSnapshotRefresh]
  );

  const seedDefaultFaqs = useCallback(async () => {
    try {
      const batch = writeBatch(db);
      for (const f of DEFAULT_FAQS) {
        const { id, ...rest } = f;
        batch.set(doc(db, 'faqs', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      pushToast(
        lang === 'mn'
          ? 'Анхны 6 түгээмэл асуултыг үүлэн санд хууллаа.'
          : 'Starter FAQs imported to Firestore.',
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'faqs-seed');
    }
  }, [lang, pushToast]);

  // Public Submissions
  const submitVolunteer = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      interestArea: VolunteerApplication['interestArea'];
      availability: string;
      skills: string;
      motivation: string;
    }) => {
      const id = generateSafeDocId('vol');
      const docPayload = {
        fullName: clampString(payload.fullName, 120),
        email: clampString(payload.email, 120),
        phone: clampString(payload.phone, 30),
        interestArea: payload.interestArea,
        availability: clampString(payload.availability, 100),
        skills: clampString(payload.skills, 400),
        motivation: clampString(payload.motivation, 1000),
        status: 'pending' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'volunteers', id), docPayload);
        pushToast(
          lang === 'mn' ? 'Сайн дурын ажилтны анкет хүлээн авлаа.' : 'Volunteer application submitted.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `volunteers/${id}`);
      }
    },
    [lang, pushToast]
  );

  const submitMessage = useCallback(
    async (payload: { senderName: string; senderEmail: string; subject: string; body: string }) => {
      const id = generateSafeDocId('msg');
      const docPayload = {
        senderName: clampString(payload.senderName, 120),
        senderEmail: clampString(payload.senderEmail, 120),
        subject: clampString(payload.subject, 180),
        body: clampString(payload.body, 2000),
        status: 'unread' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'messages', id), docPayload);
        pushToast(
          lang === 'mn' ? 'Мессеж амжилттай илгээгдлээ.' : 'Message sent successfully.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
      }
    },
    [lang, pushToast]
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const id = generateSafeDocId('sub');
      const normalizedEmail = clampString(email.toLowerCase(), 120);
      const docPayload = {
        email: normalizedEmail,
        language: lang,
        status: 'active' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'subscribers', id), docPayload);
        pushToast(
          lang === 'mn'
            ? 'Мэдээллийн товхимолд амжилттай бүртгүүллээ.'
            : 'Subscribed to our newsletter.',
          'success'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `subscribers/${id}`);
      }
    },
    [lang, pushToast]
  );

  // Admin Inbox Updates
  const updateVolunteerStatus = useCallback(
    async (id: string, status: VolunteerStatus) => {
      try {
        await updateDoc(doc(db, 'volunteers', id), { status, updatedAt: serverTimestamp() });
        pushToast(lang === 'mn' ? 'Төлөв шинэчлэгдлээ.' : 'Status updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `volunteers/${id}`);
      }
    },
    [lang, pushToast]
  );

  const deleteVolunteer = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'volunteers', id));
        pushToast(lang === 'mn' ? 'Бүртгэл устгагдлаа.' : 'Record deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `volunteers/${id}`);
      }
    },
    [lang, pushToast]
  );

  const updateMessageStatus = useCallback(
    async (id: string, status: MessageStatus) => {
      try {
        await updateDoc(doc(db, 'messages', id), { status, updatedAt: serverTimestamp() });
        pushToast(lang === 'mn' ? 'Төлөв шинэчлэгдлээ.' : 'Status updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
      }
    },
    [lang, pushToast]
  );

  const deleteMessage = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'messages', id));
        pushToast(lang === 'mn' ? 'Мессеж устгагдлаа.' : 'Message deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
      }
    },
    [lang, pushToast]
  );

  const updateSubscriberStatus = useCallback(
    async (id: string, status: SubscriberStatus) => {
      try {
        await updateDoc(doc(db, 'subscribers', id), { status, updatedAt: serverTimestamp() });
        pushToast(lang === 'mn' ? 'Төлөв шинэчлэгдлээ.' : 'Status updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `subscribers/${id}`);
      }
    },
    [lang, pushToast]
  );

  const deleteSubscriber = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'subscribers', id));
        pushToast(lang === 'mn' ? 'Бүртгэл устгагдлаа.' : 'Subscriber removed.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `subscribers/${id}`);
      }
    },
    [lang, pushToast]
  );

  // Privacy-safe Engagement Event Tracking (Spark-plan optimized: session-deduplicated UI clicks,
  // while always recording high-value conversions; full granular events still forwarded to GA4 in useAnalytics)
  const trackAnalyticsEvent = useCallback(
    (eventName: AnalyticsEventName, category: AnalyticsEventCategory, label: string) => {
      const cleanLabel = clampString(label || eventName, 80) || eventName;

      if (!ALWAYS_TRACK_EVENTS.has(eventName) && typeof window !== 'undefined') {
        try {
          const dedupeKey = `civicpulse_evt_${eventName}_${cleanLabel}`;
          if (sessionStorage.getItem(dedupeKey) === '1') {
            return;
          }
          sessionStorage.setItem(dedupeKey, '1');
        } catch {
          // Ignore sessionStorage errors
        }
      }

      const id = generateSafeDocId('evt');
      const viewport =
        typeof window !== 'undefined' && window.innerWidth < 768 ? ('mobile' as const) : ('desktop' as const);
      const rawPath =
        typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
      const cleanPath = clampString(rawPath, 120) || '/';

      const docPayload = {
        eventName,
        category,
        label: cleanLabel,
        language: lang,
        themeMode,
        viewport,
        path: cleanPath,
        createdAt: serverTimestamp(),
      };

      void setDoc(doc(db, 'analytics_events', id), docPayload).catch((error) => {
        // Non-blocking: never interrupt user clicks if offline or throttled
        console.warn('analytics_events write skipped:', error);
      });
    },
    [lang, themeMode]
  );

  const deleteAnalyticsEvent = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'analytics_events', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `analytics_events/${id}`);
      }
    },
    []
  );

  const clearAnalyticsEvents = useCallback(async () => {
    if (analyticsEvents.length === 0) return;
    try {
      const chunkSize = 400;
      for (let i = 0; i < analyticsEvents.length; i += chunkSize) {
        const batch = writeBatch(db);
        const slice = analyticsEvents.slice(i, i + chunkSize);
        for (const evt of slice) {
          batch.delete(doc(db, 'analytics_events', evt.id));
        }
        await batch.commit();
      }
      pushToast(
        lang === 'mn' ? 'Аналитик түүх цэвэрлэгдлээ.' : 'Analytics event log cleared.',
        'info'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'analytics_events');
    }
  }, [analyticsEvents, lang, pushToast]);

  const saveQrCode = useCallback(
    async (
      item: Omit<DynamicQrCode, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): Promise<boolean> => {
      if (!isAdmin) return false;
      const slug = existingId ? existingId : sanitizeQrSlug(item.slug);
      if (!slug) {
        pushToast(
          lang === 'mn'
            ? 'Богино код (slug) хамгийн багадаа 2 тэмдэгттэй, зөвхөн латин үсэг, тоо, "-" агуулсан байна.'
            : 'Slug must be 2–64 characters using lowercase letters, numbers, hyphens, or underscores.',
          'error'
        );
        return false;
      }
      const targetUrl = sanitizeQrTargetUrl(item.targetUrl);
      if (!targetUrl) {
        pushToast(
          lang === 'mn'
            ? 'Зөв зорилтот холбоос оруулна уу (ж.нь: https://... эсвэл /#projects).'
            : 'Please enter a valid target URL (e.g. https://... or /#projects).',
          'error'
        );
        return false;
      }

      const validCategories = ['campaign', 'event', 'project', 'report', 'volunteer', 'general'] as const;
      const category = validCategories.includes(item.category) ? item.category : 'general';
      const validErrorLevels = ['M', 'Q', 'H'] as const;
      const includeLogo = Boolean(item.includeLogo);
      const errorLevel = includeLogo
        ? 'H'
        : validErrorLevels.includes(item.errorLevel)
          ? item.errorLevel
          : 'M';
      const fgColor = HEX_COLOR_REGEX.test(item.fgColor) ? item.fgColor : '#1F2024';
      const bgColor = HEX_COLOR_REGEX.test(item.bgColor) ? item.bgColor : '#FFFFFF';

      const basePayload = {
        titleMn: clampString(item.titleMn, 140) || slug,
        titleEn: clampString(item.titleEn, 140) || slug,
        targetUrl,
        category,
        note: clampString(item.note, 300),
        fgColor,
        bgColor,
        includeLogo,
        errorLevel,
        active: Boolean(item.active),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingId) {
          await updateDoc(doc(db, 'qr_codes', existingId), basePayload);
          pushToast(
            lang === 'mn'
              ? 'Динамик QR кодын мэдээлэл шинэчлэгдлээ.'
              : 'Dynamic QR code updated.',
            'success'
          );
        } else {
          const existingSnap = await getDoc(doc(db, 'qr_codes', slug));
          if (existingSnap.exists()) {
            pushToast(
              lang === 'mn'
                ? `"${slug}" нэртэй QR код аль хэдийн байна. Өөр богино код сонгоно уу.`
                : `A QR code with slug "${slug}" already exists. Choose a different slug.`,
              'error'
            );
            return false;
          }
          await setDoc(doc(db, 'qr_codes', slug), {
            ...basePayload,
            slug,
            createdAt: serverTimestamp(),
          });
          pushToast(
            lang === 'mn' ? 'Шинэ динамик QR код үүслээ.' : 'Dynamic QR code created.',
            'success'
          );
        }
        return true;
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          `qr_codes/${slug}`
        );
        return false;
      }
    },
    [isAdmin, lang, pushToast]
  );

  const deleteQrCode = useCallback(
    async (id: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'qr_codes', id));
        const relatedScans = qrScans.filter((s) => s.qrId === id);
        for (let i = 0; i < relatedScans.length; i += 400) {
          const batch = writeBatch(db);
          for (const scan of relatedScans.slice(i, i + 400)) {
            batch.delete(doc(db, 'qr_scans', scan.id));
          }
          await batch.commit();
        }
        pushToast(lang === 'mn' ? 'QR код устгагдлаа.' : 'Dynamic QR code deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `qr_codes/${id}`);
      }
    },
    [isAdmin, lang, pushToast, qrScans]
  );

  const clearQrScansForCode = useCallback(
    async (qrId: string) => {
      if (!isAdmin) return;
      const relatedScans = qrScans.filter((s) => s.qrId === qrId);
      if (relatedScans.length === 0) return;
      try {
        for (let i = 0; i < relatedScans.length; i += 400) {
          const batch = writeBatch(db);
          for (const scan of relatedScans.slice(i, i + 400)) {
            batch.delete(doc(db, 'qr_scans', scan.id));
          }
          await batch.commit();
        }
        pushToast(
          lang === 'mn' ? 'Скан тоолуур тэглэгдлээ.' : 'Scan history cleared for this QR code.',
          'info'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, 'qr_scans');
      }
    },
    [isAdmin, lang, pushToast, qrScans]
  );

  const resolveDynamicQrCode = useCallback(async (rawSlug: string): Promise<DynamicQrCode | null> => {
    const slug = sanitizeQrSlug(rawSlug);
    if (!slug || IS_REMIX_UNPROVISIONED) return null;
    try {
      const snap = await getDoc(doc(db, 'qr_codes', slug));
      if (!snap.exists()) return null;
      return {
        id: snap.id,
        ...(snap.data() as Omit<DynamicQrCode, 'id'>),
      };
    } catch (error) {
      console.warn('QR lookup failed:', error);
      return null;
    }
  }, []);

  const recordQrScan = useCallback(
    async (qrId: string) => {
      const slug = sanitizeQrSlug(qrId);
      if (!slug || IS_REMIX_UNPROVISIONED) return;
      const id = generateSafeDocId('qrs');
      const viewport =
        typeof window !== 'undefined' && window.innerWidth < 768
          ? ('mobile' as const)
          : ('desktop' as const);
      try {
        await setDoc(doc(db, 'qr_scans', id), {
          qrId: slug,
          viewport,
          language: lang,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn('qr_scans write skipped:', error);
      }
    },
    [lang]
  );

  // Template Export & Import (structure, custom sections, styles + optional brand copy/SEO/content)
  const exportTemplateConfigJson = useCallback(
    (options: CivicPulseTemplateExportOptions): string => {
      const config = buildTemplateConfig({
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
      });
      return JSON.stringify(config, null, 2);
    },
    [
      customSections,
      faqs,
      news,
      partners,
      projects,
      reports,
      siteAbout,
      siteDesign,
      siteSeo,
      siteSettings,
      stats,
    ]
  );

  const importTemplateConfig = useCallback(
    async (
      config: CivicPulseTemplateConfig,
      options: CivicPulseTemplateImportOptions
    ): Promise<boolean> => {
      if (!isAdmin) return false;
      try {
        // 1. Import Custom Sections (handles both brand-new DBs and existing populated DBs safely)
        const activeCustomSectionIds = new Set<string>(
          options.replaceExistingCustomSections ? [] : customSections.map((c) => c.id)
        );
        const importedCustomIds: string[] = [];

        if (options.importCustomSections) {
          if (options.replaceExistingCustomSections && customSections.length > 0) {
            const delBatch = writeBatch(db);
            for (const existing of customSections) {
              delBatch.delete(doc(db, 'custom_sections', existing.id));
            }
            await delBatch.commit();
          }

          const existingAfterDelete = new Set<string>(
            options.replaceExistingCustomSections ? [] : customSections.map((c) => c.id)
          );

          for (const sec of config.customSections.slice(0, 20)) {
            const targetId = sec.id || generateSafeDocId('sec');
            const sanitized = {
              blockType: sec.blockType,
              surface: sec.surface,
              titleMn: clampString(sec.titleMn, 160) || '-',
              titleEn: clampString(sec.titleEn, 160) || '-',
              subtitleMn: clampString(sec.subtitleMn, 320),
              subtitleEn: clampString(sec.subtitleEn, 320),
              bodyMn: clampString(sec.bodyMn, 2000),
              bodyEn: clampString(sec.bodyEn, 2000),
              ctaLabelMn: clampString(sec.ctaLabelMn, 60),
              ctaLabelEn: clampString(sec.ctaLabelEn, 60),
              ctaHref: clampString(sec.ctaHref, 300),
              imageUrl: clampString(sec.imageUrl, 500),
              item1TitleMn: clampString(sec.item1TitleMn, 120),
              item1TitleEn: clampString(sec.item1TitleEn, 120),
              item1DescMn: clampString(sec.item1DescMn, 360),
              item1DescEn: clampString(sec.item1DescEn, 360),
              item2TitleMn: clampString(sec.item2TitleMn, 120),
              item2TitleEn: clampString(sec.item2TitleEn, 120),
              item2DescMn: clampString(sec.item2DescMn, 360),
              item2DescEn: clampString(sec.item2DescEn, 360),
              item3TitleMn: clampString(sec.item3TitleMn, 120),
              item3TitleEn: clampString(sec.item3TitleEn, 120),
              item3DescMn: clampString(sec.item3DescMn, 360),
              item3DescEn: clampString(sec.item3DescEn, 360),
              published: Boolean(sec.published),
              updatedAt: serverTimestamp(),
            };

            if (existingAfterDelete.has(targetId)) {
              await updateDoc(doc(db, 'custom_sections', targetId), sanitized);
            } else {
              await setDoc(doc(db, 'custom_sections', targetId), {
                ...sanitized,
                createdAt: serverTimestamp(),
              });
            }
            activeCustomSectionIds.add(targetId);
            importedCustomIds.push(targetId);
          }
        }

        // 2. Apply Styles and/or Site Structure to site_design/main
        if (options.applyStyles || options.applyStructure || options.importCustomSections) {
          const builtInSet = new Set<string>(BUILT_IN_SECTION_IDS);
          const isValidSectionKey = (key: string) =>
            builtInSet.has(key) ||
            (key.startsWith('custom:') && activeCustomSectionIds.has(key.slice(7)));

          let nextOrder = options.applyStructure
            ? [...config.structure.sectionOrder]
            : [...siteDesign.sectionOrder];
          nextOrder = nextOrder.filter(isValidSectionKey);

          for (const customId of importedCustomIds) {
            const key = `custom:${customId}`;
            if (!nextOrder.includes(key)) {
              const engageIdx = nextOrder.indexOf('engage');
              if (engageIdx >= 0) {
                nextOrder.splice(engageIdx, 0, key);
              } else {
                nextOrder.push(key);
              }
            }
          }

          if (nextOrder.length === 0) {
            nextOrder = [...BUILT_IN_SECTION_IDS];
          }

          const rawHidden = options.applyStructure
            ? config.structure.hiddenSections
            : siteDesign.hiddenSections;
          const nextHidden = Array.from(new Set(rawHidden.filter(isValidSectionKey))).slice(0, 20);

          const rawThemePreset = options.applyStyles
            ? config.styles.themePreset
            : siteDesign.themePreset;
          const rawFontPairing = options.applyStyles
            ? config.styles.fontPairing
            : siteDesign.fontPairing;
          const rawHeroLayout = options.applyStyles
            ? config.styles.heroLayout
            : siteDesign.heroLayout;

          const nextDesignPayload = {
            themePreset: VALID_THEME_PRESETS.includes(rawThemePreset) ? rawThemePreset : 'classic',
            bgCanvas: options.applyStyles ? config.styles.bgCanvas : siteDesign.bgCanvas,
            bgSubtle: options.applyStyles ? config.styles.bgSubtle : siteDesign.bgSubtle,
            surfaceDark: options.applyStyles ? config.styles.surfaceDark : siteDesign.surfaceDark,
            inkPrimary: options.applyStyles ? config.styles.inkPrimary : siteDesign.inkPrimary,
            fontPairing: VALID_FONT_PAIRINGS.includes(rawFontPairing) ? rawFontPairing : 'modern',
            borderRadius: options.applyStyles ? config.styles.borderRadius : siteDesign.borderRadius,
            sectionSpacing: options.applyStyles
              ? config.styles.sectionSpacing
              : siteDesign.sectionSpacing,
            heroLayout: VALID_HERO_LAYOUTS.includes(rawHeroLayout) ? rawHeroLayout : 'bento',
            heroPhotoStyle: options.applyStyles
              ? config.styles.heroPhotoStyle
              : siteDesign.heroPhotoStyle,
            showHeroBento: options.applyStyles
              ? config.styles.showHeroBento
              : siteDesign.showHeroBento,
            showHeroCommitmentCards: options.applyStyles
              ? config.styles.showHeroCommitmentCards
              : siteDesign.showHeroCommitmentCards,
            headerSticky: options.applyStyles ? config.styles.headerSticky : siteDesign.headerSticky,
            showFooterNewsletter: options.applyStyles
              ? config.styles.showFooterNewsletter
              : siteDesign.showFooterNewsletter,
            sectionOrder: Array.from(new Set(nextOrder)).slice(0, 20),
            hiddenSections: nextHidden,
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'site_design', 'main'), nextDesignPayload);
        }

        // 3. Apply Accent Colors & Optional Brand Copy to site_settings/main (always preserving local GA4 ID)
        if (options.applyStyles || (options.applyBrandCopy && config.brandCopy)) {
          const mergedSettings: Omit<SiteSettings, 'updatedAt'> = {
            ...DEFAULT_SITE_SETTINGS,
            ...siteSettings,
            ...(options.applyBrandCopy && config.brandCopy ? config.brandCopy : {}),
            ...(options.applyStyles
              ? {
                  accentPrimary: config.styles.accentPrimary,
                  accentSecondary: config.styles.accentSecondary,
                }
              : {}),
            gaMeasurementId: siteSettings.gaMeasurementId || '',
            firestoreAnalyticsEnabled: siteSettings.firestoreAnalyticsEnabled !== false,
          };
          await setDoc(doc(db, 'site_settings', 'main'), {
            orgNameMn: clampString(mergedSettings.orgNameMn, 120) || 'CivicPulse',
            orgNameEn: clampString(mergedSettings.orgNameEn, 120) || 'CivicPulse',
            taglineMn: clampString(mergedSettings.taglineMn, 200) || '-',
            taglineEn: clampString(mergedSettings.taglineEn, 200) || '-',
            heroPrefixMn: clampString(mergedSettings.heroPrefixMn, 100) || '-',
            heroPrefixEn: clampString(mergedSettings.heroPrefixEn, 100) || '-',
            heroAccentPrimaryMn: clampString(mergedSettings.heroAccentPrimaryMn, 80) || '-',
            heroAccentPrimaryEn: clampString(mergedSettings.heroAccentPrimaryEn, 80) || '-',
            heroMiddleMn: clampString(mergedSettings.heroMiddleMn, 100),
            heroMiddleEn: clampString(mergedSettings.heroMiddleEn, 100),
            heroAccentSecondaryMn: clampString(mergedSettings.heroAccentSecondaryMn, 80) || '-',
            heroAccentSecondaryEn: clampString(mergedSettings.heroAccentSecondaryEn, 80) || '-',
            heroSubtitleMn: clampString(mergedSettings.heroSubtitleMn, 300) || '-',
            heroSubtitleEn: clampString(mergedSettings.heroSubtitleEn, 300) || '-',
            accentPrimary: HEX_COLOR_REGEX.test(mergedSettings.accentPrimary)
              ? mergedSettings.accentPrimary
              : '#C7EC3C',
            accentSecondary: HEX_COLOR_REGEX.test(mergedSettings.accentSecondary)
              ? mergedSettings.accentSecondary
              : '#8E8CE6',
            contactEmail: clampString(mergedSettings.contactEmail, 120) || 'info@civicpulse.mn',
            contactPhone: clampString(mergedSettings.contactPhone, 40) || '+976 7711-2480',
            addressMn: clampString(mergedSettings.addressMn, 240) || '-',
            addressEn: clampString(mergedSettings.addressEn, 240) || '-',
            logoUrl: sanitizeLogoUrl(mergedSettings.logoUrl || ''),
            socialFacebook: sanitizeSocialUrl(mergedSettings.socialFacebook || '', 300),
            socialInstagram: sanitizeSocialUrl(mergedSettings.socialInstagram || '', 300),
            socialX: sanitizeSocialUrl(mergedSettings.socialX || '', 300),
            socialLinkedin: sanitizeSocialUrl(mergedSettings.socialLinkedin || '', 300),
            socialYoutube: sanitizeSocialUrl(mergedSettings.socialYoutube || '', 300),
            socialWebsite: sanitizeSocialUrl(mergedSettings.socialWebsite || '', 300),
            gaMeasurementId: sanitizeGaMeasurementId(mergedSettings.gaMeasurementId || ''),
            firestoreAnalyticsEnabled: mergedSettings.firestoreAnalyticsEnabled !== false,
            updatedAt: serverTimestamp(),
          });
        }

        // 4. Optional SEO Metadata
        if (options.applySeo && config.seo) {
          await setDoc(doc(db, 'site_seo', 'main'), {
            ...config.seo,
            updatedAt: serverTimestamp(),
          });
        }

        // 4b. Optional About Us Content
        if (options.applyBrandCopy && config.about) {
          await setDoc(doc(db, 'site_about', 'main'), {
            ...DEFAULT_SITE_ABOUT,
            ...config.about,
            updatedAt: serverTimestamp(),
          });
        }

        // 5. Optional Starter Content Collections (upsert safely for both empty and populated DBs)
        if (options.importStarterContent && config.content) {
          const existingStatIds = new Set((cloudStats || []).map((s) => s.id));
          const existingProjectIds = new Set((cloudProjects || []).map((p) => p.id));
          const existingPartnerIds = new Set((cloudPartners || []).map((p) => p.id));
          const existingNewsIds = new Set((cloudNews || []).map((n) => n.id));
          const existingReportIds = new Set((cloudReports || []).map((r) => r.id));
          const existingFaqIds = new Set((cloudFaqs || []).map((f) => f.id));

          if (Array.isArray(config.content.stats)) {
            for (const item of config.content.stats.slice(0, 40)) {
              const { id, ...rest } = item as StatItem;
              await saveStat(rest, id && existingStatIds.has(id) ? id : undefined);
            }
          }
          if (Array.isArray(config.content.projects)) {
            for (const item of config.content.projects.slice(0, 40)) {
              const { id, ...rest } = item as Project;
              await saveProject(rest, id && existingProjectIds.has(id) ? id : undefined);
            }
          }
          if (Array.isArray(config.content.partners)) {
            for (const item of config.content.partners.slice(0, 40)) {
              const { id, ...rest } = item as Partner;
              await savePartner(rest, id && existingPartnerIds.has(id) ? id : undefined);
            }
          }
          if (Array.isArray(config.content.news)) {
            for (const item of config.content.news.slice(0, 40)) {
              const { id, ...rest } = item as NewsArticle;
              await saveNews(rest, id && existingNewsIds.has(id) ? id : undefined);
            }
          }
          if (Array.isArray(config.content.reports)) {
            for (const item of config.content.reports.slice(0, 40)) {
              const { id, ...rest } = item as ReportDocument;
              await saveReport(rest, id && existingReportIds.has(id) ? id : undefined);
            }
          }
          if (Array.isArray(config.content.faqs)) {
            for (const item of config.content.faqs.slice(0, 40)) {
              const { id, ...rest } = item as FaqItem;
              await saveFaq(rest, id && existingFaqIds.has(id) ? id : undefined);
            }
          }
        }

        await publishPublicSnapshot(true);
        pushToast(
          lang === 'mn'
            ? 'Загварын JSON тохиргоо амжилттай импортлогдлоо!'
            : 'Template configuration imported successfully!',
          'success'
        );
        return true;
      } catch (error) {
        console.error('Template import failed:', error);
        handleFirestoreError(error, OperationType.WRITE, 'template-import');
        return false;
      }
    },
    [
      cloudFaqs,
      cloudNews,
      cloudPartners,
      cloudProjects,
      cloudReports,
      cloudStats,
      customSections,
      isAdmin,
      lang,
      publishPublicSnapshot,
      pushToast,
      saveFaq,
      saveNews,
      savePartner,
      saveProject,
      saveReport,
      saveStat,
      siteDesign,
      siteSettings,
    ]
  );

  // Zero-Code Full Site Backup JSON Export & Import (delegates to unified v2 template format)
  const exportSiteBackupJson = useCallback(() => {
    return exportTemplateConfigJson({
      templateName: `${siteSettings.orgNameEn || 'CivicPulse'} Full Backup`,
      includeBrandCopy: true,
      stripPrivateFields: false,
      includeSeo: true,
      includeStarterContent: true,
    });
  }, [exportTemplateConfigJson, siteSettings.orgNameEn]);

  const importSiteBackupJson = useCallback(
    async (rawJson: string): Promise<boolean> => {
      const parsed = parseAndValidateTemplateJson(rawJson);
      if (!parsed.ok) {
        pushToast(
          lang === 'mn'
            ? 'JSON файлын бүтэц буруу эсвэл хуулах боломжгүй байна.'
            : parsed.error,
          'error'
        );
        return false;
      }
      return importTemplateConfig(parsed.config, {
        applyStyles: true,
        applyStructure: true,
        importCustomSections: parsed.config.customSections.length > 0,
        replaceExistingCustomSections: false,
        applyBrandCopy: Boolean(parsed.config.brandCopy),
        applySeo: Boolean(parsed.config.seo),
        importStarterContent: Boolean(parsed.config.content),
      });
    },
    [importTemplateConfig, lang, pushToast]
  );

  const clearAllContentCollections = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const targetCols = [
        'stats',
        'projects',
        'partners',
        'news',
        'reports',
        'faqs',
        'custom_sections',
      ] as const;

      const batch = writeBatch(db);
      let count = 0;
      for (const colName of targetCols) {
        const snap = await getDocs(query(collection(db, colName), limit(60)));
        for (const d of snap.docs) {
          batch.delete(d.ref);
          count += 1;
        }
      }
      if (count > 0) {
        await batch.commit();
      }
      // Ensure site_settings/main exists so public site no longer falls back to default demo items
      if (!cloudSettings) {
        await setDoc(doc(db, 'site_settings', 'main'), {
          ...DEFAULT_SITE_SETTINGS,
          updatedAt: serverTimestamp(),
        });
      }
      await publishPublicSnapshot(true);
      pushToast(
        lang === 'mn'
          ? 'Бүх жишээ контент цэвэрлэгдлээ. Одоо өөрийн байгууллагын мэдээллээ оруулж эхлээрэй!'
          : 'All sample content cleared. Ready for your own organization data!',
        'success'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'clear-demo-content');
    }
  }, [cloudSettings, isAdmin, lang, publishPublicSnapshot, pushToast]);

  const resetToDefaultTemplate = useCallback(async (): Promise<boolean> => {
    if (!isAdmin) return false;
    try {
      // 1. Delete all custom sections so custom block edits are completely cleared
      const existingCustomSnap = await getDocs(collection(db, 'custom_sections'));
      if (!existingCustomSnap.empty) {
        const docs = existingCustomSnap.docs;
        for (let i = 0; i < docs.length; i += 400) {
          const batch = writeBatch(db);
          docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
          await batch.commit();
        }
      }

      // 2. Restore site_design/main to initial hardcoded Bento-grid default configuration
      await setDoc(doc(db, 'site_design', 'main'), {
        themePreset: DEFAULT_SITE_DESIGN.themePreset,
        bgCanvas: DEFAULT_SITE_DESIGN.bgCanvas,
        bgSubtle: DEFAULT_SITE_DESIGN.bgSubtle,
        surfaceDark: DEFAULT_SITE_DESIGN.surfaceDark,
        inkPrimary: DEFAULT_SITE_DESIGN.inkPrimary,
        fontPairing: DEFAULT_SITE_DESIGN.fontPairing,
        borderRadius: DEFAULT_SITE_DESIGN.borderRadius,
        sectionSpacing: DEFAULT_SITE_DESIGN.sectionSpacing,
        heroLayout: DEFAULT_SITE_DESIGN.heroLayout,
        heroPhotoStyle: DEFAULT_SITE_DESIGN.heroPhotoStyle,
        showHeroBento: DEFAULT_SITE_DESIGN.showHeroBento,
        showHeroCommitmentCards: DEFAULT_SITE_DESIGN.showHeroCommitmentCards,
        headerSticky: DEFAULT_SITE_DESIGN.headerSticky,
        showFooterNewsletter: DEFAULT_SITE_DESIGN.showFooterNewsletter,
        sectionOrder: [...BUILT_IN_SECTION_IDS],
        hiddenSections: [],
        updatedAt: serverTimestamp(),
      });

      // 3. Restore base accent colors in site_settings/main while preserving org identity, logo, socials & GA4
      const { updatedAt: _u, ...currentSettings } = siteSettings;
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...currentSettings,
        accentPrimary: DEFAULT_SITE_SETTINGS.accentPrimary,
        accentSecondary: DEFAULT_SITE_SETTINGS.accentSecondary,
        updatedAt: serverTimestamp(),
      });

      // 4. Immediately refresh public 1-read Spark snapshot
      await publishPublicSnapshot(true);

      pushToast(
        lang === 'mn'
          ? 'Үндсэн Бенто загвар ба анхны стиль сэргээгдэж, бүх нэмэлт хэсгүүд цэвэрлэгдлээ.'
          : 'Restored default Bento-grid template & base styling and cleared all custom sections.',
        'success'
      );
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'reset-default-template');
      return false;
    }
  }, [isAdmin, lang, publishPublicSnapshot, pushToast, siteSettings]);

  const addAdminUser = useCallback(
    async (rawUid: string, rawEmail: string, rawDisplayName: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const uid = rawUid.trim();
      const email = clampString(rawEmail, 120);
      const displayName = clampString(rawDisplayName || email.split('@')[0] || 'Admin', 120);
      if (!/^[a-zA-Z0-9_-]{6,128}$/.test(uid)) {
        pushToast(
          lang === 'mn'
            ? 'Хүчинтэй Firebase User UID оруулна уу.'
            : 'Please enter a valid Firebase User UID.',
          'error'
        );
        return false;
      }
      if (email.length < 3 || !email.includes('@')) {
        pushToast(
          lang === 'mn' ? 'Зөв и-мэйл хаяг оруулна уу.' : 'Please enter a valid email address.',
          'error'
        );
        return false;
      }
      try {
        await setDoc(doc(db, 'admins', uid), {
          email,
          displayName,
          role: 'admin',
          createdAt: serverTimestamp(),
        });
        pushToast(
          lang === 'mn' ? `${email} админаар нэмэгдлээ.` : `Added ${email} as an administrator.`,
          'success'
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admins/${uid}`);
        return false;
      }
    },
    [isAdmin, lang, pushToast]
  );

  const removeAdminUser = useCallback(
    async (uid: string): Promise<boolean> => {
      if (!isAdmin) return false;
      if (user?.uid === uid && !(BOOTSTRAPPED_ADMIN_EMAIL && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase())) {
        pushToast(
          lang === 'mn'
            ? 'Өөрийн идэвхтэй админ эрхийг устгах боломжгүй.'
            : 'You cannot remove your own active admin access.',
          'error'
        );
        return false;
      }
      try {
        await deleteDoc(doc(db, 'admins', uid));
        pushToast(
          lang === 'mn' ? 'Админ эрх хасагдлаа.' : 'Administrator access removed.',
          'success'
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
        return false;
      }
    },
    [isAdmin, lang, pushToast, user]
  );

  const addAdminByEmail = useCallback(
    async (rawEmail: string, rawDisplayName: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const email = rawEmail.trim().toLowerCase();
      if (
        email.length < 3 ||
        email.length > 120 ||
        !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)
      ) {
        pushToast(
          lang === 'mn'
            ? 'Зөв Gmail / и-мэйл хаяг оруулна уу.'
            : 'Please enter a valid Google email address.',
          'error'
        );
        return false;
      }
      const displayName = clampString(rawDisplayName || email.split('@')[0] || 'Admin', 120);
      try {
        await setDoc(doc(db, 'admin_emails', email), {
          email,
          displayName,
          role: 'admin',
          createdAt: serverTimestamp(),
        });
        pushToast(
          lang === 'mn'
            ? `${email} админаар нэмэгдлээ! Google-ээр нэвтрэхэд шууд эрх нь нээгдэнэ.`
            : `${email} added as admin! They can sign in with Google right away.`,
          'success'
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admin_emails/${email}`);
        return false;
      }
    },
    [isAdmin, lang, pushToast]
  );

  const removeAdminByEmail = useCallback(
    async (rawEmail: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const email = rawEmail.trim().toLowerCase();
      if (
        user?.email?.toLowerCase() === email &&
        !(
          BOOTSTRAPPED_ADMIN_EMAIL &&
          user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
        )
      ) {
        pushToast(
          lang === 'mn'
            ? 'Өөрийн идэвхтэй админ эрхийг хасах боломжгүй.'
            : 'You cannot remove your own active admin email.',
          'error'
        );
        return false;
      }
      try {
        await deleteDoc(doc(db, 'admin_emails', email));
        pushToast(
          lang === 'mn'
            ? `${email} хаягийн админ эрх хасагдлаа.`
            : `Removed admin access for ${email}.`,
          'success'
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `admin_emails/${email}`);
        return false;
      }
    },
    [isAdmin, lang, pushToast, user]
  );

  const value: AppDataContextValue = {
    lang,
    setLang,
    toggleLang,
    themeMode,
    setThemeMode,
    toggleThemeMode,
    user,
    authReady,
    isAdmin,
    canClaimFirstAdmin,
    claimBlockedReason,
    claimErrorDetail,
    claimingAdmin,
    claimFirstAdmin,
    recheckAdminAccess,
    signInWithGoogle,
    logout,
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
    hasCloudFaqs,
    volunteers,
    messages,
    subscribers,
    analyticsEvents,
    adminUsers,
    adminEmailInvites,
    addAdminByEmail,
    removeAdminByEmail,
    addAdminUser,
    removeAdminUser,
    loadingData,
    isUsingDemoFallback,
    seeding,
    snapshotLastPublishedAt,
    snapshotSizeKb,
    snapshotPublishing,
    publishPublicSnapshot,
    exportTemplateConfigJson,
    importTemplateConfig,
    exportSiteBackupJson,
    importSiteBackupJson,
    clearAllContentCollections,
    toasts,
    pushToast,
    dismissToast,
    saveSiteSettings,
    saveSiteDesign,
    resetSiteDesign,
    resetToDefaultTemplate,
    saveSiteSeo,
    resetSiteSeo,
    saveSiteAbout,
    resetSiteAbout,
    saveCustomSection,
    deleteCustomSection,
    seedDemoDataToFirestore,
    saveStat,
    deleteStat,
    saveProject,
    deleteProject,
    savePartner,
    deletePartner,
    saveNews,
    deleteNews,
    saveReport,
    deleteReport,
    saveFaq,
    deleteFaq,
    seedDefaultFaqs,
    submitVolunteer,
    submitMessage,
    subscribeNewsletter,
    updateVolunteerStatus,
    deleteVolunteer,
    updateMessageStatus,
    deleteMessage,
    updateSubscriberStatus,
    deleteSubscriber,
    trackAnalyticsEvent,
    deleteAnalyticsEvent,
    clearAnalyticsEvents,
    qrCodes,
    qrScans,
    saveQrCode,
    deleteQrCode,
    clearQrScansForCode,
    resolveDynamicQrCode,
    recordQrScan,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
