import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Building2,
  Check,
  Copy,
  Database,
  ExternalLink,
  FileCode2,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  Inbox,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Paintbrush,
  Palette,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
  Zap,
} from 'lucide-react';
import rawFirestoreRules from '../../firestore.rules?raw';
import { useAppData } from '../context/AppDataContext';
import { ACCENT_PRESETS, CURATED_IMAGES } from '../data/defaultData';
import { pickLang, UI_TEXT } from '../data/i18n';
import { AdminAboutManager } from './AdminAboutManager';
import { AdminDeployGuide } from './AdminDeployGuide';
import { AdminDesignStudio } from './AdminDesignStudio';
import { AdminEngagementAnalytics } from './AdminEngagementAnalytics';
import { AdminFaqManager } from './AdminFaqManager';
import { AdminInboxManager } from './AdminInboxManager';
import { AdminQrManager } from './AdminQrManager';
import { AdminSeoMetadata } from './AdminSeoMetadata';
import { AdminSystemTools } from './AdminSystemTools';
import { AdminTemplateExport } from './AdminTemplateExport';
import { AdminTemplateSetupCard, type SetupJumpTab } from './AdminTemplateSetupCard';
import { CloudDriveUrlField } from './CloudDriveUrlField';
import { OrgLogoMark } from './OrgLogoMark';
import { detectCloudDriveProvider } from '../utils/cloudDrive';
import {
  ACTIVE_FIREBASE_DATABASE_ID,
  ACTIVE_FIREBASE_PROJECT_ID,
  IS_REMIX_UNPROVISIONED,
} from '../firebase';
import { SAFE_GA_ID_REGEX } from '../types';
import type {
  NewsArticle,
  NewsCategory,
  Partner,
  PartnerType,
  Project,
  ProjectCategory,
  ProjectStatus,
  ReportDocument,
  ReportType,
  SiteSettings,
  StatItem,
  StatVariant,
} from '../types';

type AdminTab =
  | 'overview'
  | 'inbox'
  | 'analytics'
  | 'qr'
  | 'projects'
  | 'news'
  | 'partners'
  | 'reports'
  | 'about'
  | 'settings'
  | 'design'
  | 'seo'
  | 'team';

type SettingsSubTab = 'brand' | 'hero' | 'contact' | 'analytics';
type ImpactSubTab = 'reports' | 'stats';
type AboutSubTab = 'about' | 'faqs';
type SystemSubTab = 'access' | 'transfer' | 'tools';

interface AdminDashboardProps {
  onBackToSite: () => void;
}

const IMAGE_CHOICES = [
  { label: 'Education Hub', url: CURATED_IMAGES.ruralEducation },
  { label: 'Mobile Health', url: CURATED_IMAGES.mobileHealth },
  { label: 'Green Steppe', url: CURATED_IMAGES.environmentTree },
  { label: 'Health Portrait', url: CURATED_IMAGES.healthPortrait },
  { label: 'Education Portrait', url: CURATED_IMAGES.educationPortrait },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const {
    lang,
    setLang,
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
    stats,
    projects,
    partners,
    news,
    reports,
    faqs,
    volunteers,
    messages,
    subscribers,
    analyticsEvents,
    qrCodes,
    isUsingDemoFallback,
    seeding,
    seedDemoDataToFirestore,
    saveSiteSettings,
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
    pushToast,
  } = useAppData();

  const t = UI_TEXT[lang];
  const [recheckingAccess, setRecheckingAccess] = useState(false);
  const [copiedGateId, setCopiedGateId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('brand');
  const [inboxSubTab, setInboxSubTab] = useState<'messages' | 'volunteers' | 'subscribers'>('messages');
  const [impactSubTab, setImpactSubTab] = useState<ImpactSubTab>('reports');
  const [aboutSubTab, setAboutSubTab] = useState<AboutSubTab>('about');
  const [systemSubTab, setSystemSubTab] = useState<SystemSubTab>('access');
  const [projectSearch, setProjectSearch] = useState('');
  const [projectStatusFilter, setProjectStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [newsSearch, setNewsSearch] = useState('');
  const [newsStatusFilter, setNewsStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [partnerSearch, setPartnerSearch] = useState('');
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [reportSearch, setReportSearch] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [statStatusFilter, setStatStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<Omit<SiteSettings, 'updatedAt'>>(siteSettings);
  useEffect(() => {
    setSettingsForm({
      orgNameMn: siteSettings.orgNameMn,
      orgNameEn: siteSettings.orgNameEn,
      taglineMn: siteSettings.taglineMn,
      taglineEn: siteSettings.taglineEn,
      heroPrefixMn: siteSettings.heroPrefixMn,
      heroPrefixEn: siteSettings.heroPrefixEn,
      heroAccentPrimaryMn: siteSettings.heroAccentPrimaryMn,
      heroAccentPrimaryEn: siteSettings.heroAccentPrimaryEn,
      heroMiddleMn: siteSettings.heroMiddleMn,
      heroMiddleEn: siteSettings.heroMiddleEn,
      heroAccentSecondaryMn: siteSettings.heroAccentSecondaryMn,
      heroAccentSecondaryEn: siteSettings.heroAccentSecondaryEn,
      heroSubtitleMn: siteSettings.heroSubtitleMn,
      heroSubtitleEn: siteSettings.heroSubtitleEn,
      accentPrimary: siteSettings.accentPrimary,
      accentSecondary: siteSettings.accentSecondary,
      contactEmail: siteSettings.contactEmail,
      contactPhone: siteSettings.contactPhone,
      addressMn: siteSettings.addressMn,
      addressEn: siteSettings.addressEn,
      logoUrl: siteSettings.logoUrl || '',
      socialFacebook: siteSettings.socialFacebook || '',
      socialInstagram: siteSettings.socialInstagram || '',
      socialX: siteSettings.socialX || '',
      socialLinkedin: siteSettings.socialLinkedin || '',
      socialYoutube: siteSettings.socialYoutube || '',
      socialWebsite: siteSettings.socialWebsite || '',
      gaMeasurementId: siteSettings.gaMeasurementId || '',
      firestoreAnalyticsEnabled: siteSettings.firestoreAnalyticsEnabled !== false,
    });
  }, [siteSettings]);

  const [logoUploading, setLogoUploading] = useState(false);

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      pushToast(
        lang === 'mn'
          ? 'Зөвхөн PNG, JPG эсвэл WebP зураг оруулна уу.'
          : 'Please upload a PNG, JPG, or WebP image.',
        'error'
      );
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      pushToast(
        lang === 'mn' ? 'Зургийн хэмжээ 4MB-аас бага байх ёстой.' : 'Image must be under 4MB.',
        'error'
      );
      return;
    }

    setLogoUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 240;
          const maxH = 120;
          const scale = Math.min(1, maxW / img.width, maxH / img.height);
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          // Prefer PNG/WebP to preserve transparent backgrounds while staying under 60KB
          let dataUrl = canvas.toDataURL('image/webp', 0.88);
          if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 60000) {
            dataUrl = canvas.toDataURL('image/png');
          }
          if (dataUrl.length > 60000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          }
          if (dataUrl.length > 65000) {
            pushToast(
              lang === 'mn'
                ? 'Лого файл хэт том байна. Илүү энгийн зураг эсвэл HTTPS линк ашиглана уу.'
                : 'Compressed logo is still too large. Use a simpler image or HTTPS URL.',
              'error'
            );
            return;
          }

          setSettingsForm((prev) => ({ ...prev, logoUrl: dataUrl }));
          pushToast(
            lang === 'mn'
              ? 'Лого ачаалагдлаа. Хадгалах товч дарж баталгаажуулна уу.'
              : 'Logo loaded. Click Save to apply.',
            'info'
          );
        } catch {
          pushToast(
            lang === 'mn' ? 'Зургийг боловсруулахад алдаа гарлаа.' : 'Failed to process image.',
            'error'
          );
        } finally {
          setLogoUploading(false);
        }
      };
      img.onerror = () => {
        setLogoUploading(false);
        pushToast(
          lang === 'mn' ? 'Зургийн файл уншигдсангүй.' : 'Could not read image file.',
          'error'
        );
      };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => {
      setLogoUploading(false);
      pushToast(
        lang === 'mn' ? 'Файл уншихад алдаа гарлаа.' : 'Could not read file.',
        'error'
      );
    };
    reader.readAsDataURL(file);
  };

  // CRUD Modal States
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState<Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>({
    titleMn: '',
    titleEn: '',
    summaryMn: '',
    summaryEn: '',
    descriptionMn: '',
    descriptionEn: '',
    category: 'education',
    status: 'active',
    locationMn: '',
    locationEn: '',
    targetAmount: 50000000,
    raisedAmount: 0,
    beneficiaries: 100,
    imageUrl: CURATED_IMAGES.ruralEducation,
    featured: true,
    published: true,
  });

  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [newsForm, setNewsForm] = useState<Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>>({
    titleMn: '',
    titleEn: '',
    excerptMn: '',
    excerptEn: '',
    contentMn: '',
    contentEn: '',
    category: 'news',
    author: '',
    readMinutes: 4,
    publishedDate: new Date().toISOString().slice(0, 10),
    imageUrl: CURATED_IMAGES.environmentTree,
    published: true,
  });

  const [editingStat, setEditingStat] = useState<StatItem | null>(null);
  const [statModalOpen, setStatModalOpen] = useState(false);
  const [statForm, setStatForm] = useState<Omit<StatItem, 'id' | 'createdAt' | 'updatedAt'>>({
    value: '',
    labelMn: '',
    labelEn: '',
    descriptionMn: '',
    descriptionEn: '',
    periodMn: '2026 он',
    periodEn: '2026 Impact',
    variant: 'dark',
    featuredInHero: false,
    order: 1,
    published: true,
  });

  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerForm, setPartnerForm] = useState<Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>>({
    nameMn: '',
    nameEn: '',
    type: 'international',
    descriptionMn: '',
    descriptionEn: '',
    website: '',
    logoMonogram: 'ORG',
    sinceYear: 2024,
    published: true,
  });

  const [editingReport, setEditingReport] = useState<ReportDocument | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportForm, setReportForm] = useState<
    Omit<ReportDocument, 'id' | 'createdAt' | 'updatedAt'>
  >({
    titleMn: '',
    titleEn: '',
    summaryMn: '',
    summaryEn: '',
    reportType: 'annual',
    year: 2026,
    pages: 24,
    fileSize: '2.0 MB PDF',
    downloadUrl: '',
    highlightsMn: '',
    highlightsEn: '',
    published: true,
  });

  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{
    label: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);

  // Auth Loading Gate
  if (!authReady) {
    return (
      <div
        style={{ colorScheme: 'light' }}
        className="min-h-screen bg-[#F7F8FA] text-[#1F2024] flex items-center justify-center p-6"
      >
        <p className="text-sm text-[#5F616A]">{t.common.loading}</p>
      </div>
    );
  }

  // Unauthenticated Google Login Gate
  if (!user) {
    return (
      <div
        style={{ colorScheme: 'light' }}
        className="min-h-screen bg-[#F7F8FA] text-[#1F2024] flex flex-col items-center justify-center p-6"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border border-black/[0.08] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.admin.backToSite}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'mn' ? 'en' : 'mn')}
              className="px-2.5 py-1 text-xs font-semibold rounded-full bg-[#F7F8FA] text-[#1F2024] border border-black/[0.08] cursor-pointer"
            >
              {lang === 'mn' ? 'EN' : 'MN'}
            </button>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#1F2024]">{t.admin.signInTitle}</h1>
            <p className="text-sm text-[#5F616A] leading-relaxed">{t.admin.signInSubtitle}</p>
          </div>

          {IS_REMIX_UNPROVISIONED && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-bold">
                {lang === 'mn'
                  ? 'Firebase холболт хараахан идэвхжээгүй байна'
                  : 'Firebase integration not provisioned yet'}
              </div>
              <p className="leading-relaxed">
                {lang === 'mn'
                  ? 'AI Studio дээр Remix хийхэд гарч ирдэг Firebase холболтыг зөвшөөрөх эсвэл Vercel дээр VITE_FIREBASE_CONFIG хувьсагчаа оруулсны дараа Google-ээр нэвтэрнэ үү.'
                  : 'Please accept the automatic Firebase integration prompt in AI Studio (or set VITE_FIREBASE_CONFIG in Vercel) before signing in.'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 px-5 rounded-full bg-[#3B3B40] text-white text-sm font-semibold hover:bg-[#2B2B30] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#FFFFFF"
                d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.97 3v2.49h3.18c1.86-1.71 2.94-4.24 2.94-7.21 0-.4-.04-.8-.24-1.2Z"
              />
              <path
                fill="#C7EC3C"
                d="M12.17 22c2.65 0 4.88-.88 6.5-2.38l-3.18-2.49c-.88.59-2 .94-3.32.94-2.55 0-4.72-1.72-5.49-4.04H3.4v2.57A9.83 9.83 0 0 0 12.17 22Z"
              />
              <path
                fill="#8E8CE6"
                d="M6.68 14.03a5.9 5.9 0 0 1 0-3.79V7.67H3.4a9.84 9.84 0 0 0 0 8.93l3.28-2.57Z"
              />
              <path
                fill="#FFFFFF"
                d="M12.17 6.2c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.24 14.82 2.27 12.17 2.27A9.83 9.83 0 0 0 3.4 7.67l3.28 2.57c.77-2.32 2.94-4.04 5.49-4.04Z"
              />
            </svg>
            {t.admin.signInGoogle}
          </button>
        </div>
      </div>
    );
  }

  // Signed-in but Unauthorized Gate (supports 1-click First-Owner Claim on freshly copied empty databases)
  if (!isAdmin) {
    return (
      <div
        style={{ colorScheme: 'light' }}
        className="min-h-screen bg-[#F7F8FA] text-[#1F2024] flex items-center justify-center p-6"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border border-black/[0.08] p-8 space-y-5">
          {canClaimFirstAdmin ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h1 className="font-display text-xl font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? 'Шинэ байгууллагын админ идэвхжүүлэх'
                    : 'Claim Organization Admin Ownership'}
                </h1>
                <p className="text-sm text-[#5F616A] leading-relaxed">
                  {lang === 'mn'
                    ? 'Энэ хуулбар вэбсайтын өгөгдлийн сан одоогоор хоосон байна. Доорх товчийг дарснаар таны Google хаяг энэ байгууллагын анхны админаар бүртгэгдэж, код бичихгүйгээр бүх мэдээллээ солих боломжтой болно.'
                    : 'This copied database has no administrator yet. Click below to register your verified Google account as the organization owner and customize everything with zero code.'}
                </p>
                <p className="text-xs font-mono text-[#1F2024] bg-[#F7F8FA] px-3 py-2 rounded-xl border border-black/[0.06]">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                disabled={claimingAdmin}
                onClick={() => void claimFirstAdmin()}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="w-full py-3 px-5 rounded-full text-sm font-bold transition-opacity cursor-pointer disabled:opacity-60"
              >
                {claimingAdmin
                  ? lang === 'mn'
                    ? 'Идэвхжүүлж байна...'
                    : 'Activating...'
                  : lang === 'mn'
                    ? 'Байгууллагын анхны админаар идэвхжүүлэх'
                    : 'Claim Organization Admin'}
              </button>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="flex-1 py-2.5 px-4 rounded-full text-xs font-semibold border border-black/[0.12] text-[#1F2024] cursor-pointer"
                >
                  {t.admin.backToSite}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="py-2.5 px-4 rounded-full text-xs font-semibold bg-[#3B3B40] text-white cursor-pointer"
                >
                  {t.admin.signOut}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h1 className="font-display text-xl font-bold text-[#1F2024]">
                  {t.admin.unauthorizedTitle}
                </h1>
                <p className="text-sm text-[#5F616A] leading-relaxed">{t.admin.unauthorizedDesc}</p>
                <div className="p-3 rounded-xl bg-[#F7F8FA] border border-black/[0.06] space-y-1.5">
                  <div className="text-xs font-mono text-[#1F2024] truncate">{user.email}</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[#5F616A] truncate">
                      UID: {user.uid}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(user.uid);
                          pushToast(
                            lang === 'mn'
                              ? 'User UID хуулагдлаа. Үндсэн админдаа илгээнэ үү.'
                              : 'User UID copied. Share it with your organization admin.',
                            'success'
                          );
                        } catch {
                          // ignore clipboard error
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-black/[0.12] text-[11px] font-semibold text-[#1F2024] hover:bg-black/[0.03] cursor-pointer shrink-0"
                    >
                      {lang === 'mn' ? 'UID хуулах' : 'Copy UID'}
                    </button>
                  </div>
                </div>
                {claimBlockedReason && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-3 leading-relaxed">
                    <div className="font-bold text-[13px]">
                      {claimBlockedReason === 'db_already_configured'
                        ? lang === 'mn'
                          ? 'Яагаад “Өөрийгөө Админ болгох” товч харагдахгүй байна вэ?'
                          : 'Why is the 1-click Claim Admin button hidden?'
                        : claimBlockedReason === 'already_claimed'
                          ? lang === 'mn'
                            ? 'Энэ өгөгдлийн сан аль хэдийн үндсэн админтай байна'
                            : 'This database already has a claimed owner'
                          : claimBlockedReason === 'unprovisioned'
                            ? lang === 'mn'
                              ? 'Firebase холболт хараахан идэвхжээгүй байна'
                              : 'Firebase is not provisioned yet'
                            : claimErrorDetail?.includes('permission-denied')
                              ? lang === 'mn'
                                ? 'Шинэ Firebase сан дээр Firestore Rules хараахан байршаагүй байна'
                                : 'Firestore Rules are not deployed to this new database yet'
                              : lang === 'mn'
                                ? 'Өгөгдлийн сангийн эрх шалгахад саатлаа'
                                : 'Could not verify database ownership status'}
                    </div>
                    <p>
                      {claimBlockedReason === 'db_already_configured'
                        ? lang === 'mn'
                          ? 'Энэ вэбсайтын өгөгдлийн санд аль хэдийн байгууллагын мэдээлэл хадгалагдсан байгаа тул аюулгүй байдлын үүднээс гаднын хүн өөрийгөө админ болгох товч нуугдсан байна. Та үндсэн админаар өөрийн Gmail-ээ нэмүүлэх, эсвэл шинэ байгууллагын хоосон хуулбар үүсгэх бол AI Studio дээр Remix дарна уу.'
                          : 'This database already contains organization data, so 1-click admin claim is disabled for security. Ask the existing admin to add your Gmail, or click Remix in AI Studio to create a fresh empty database.'
                        : claimBlockedReason === 'already_claimed'
                          ? lang === 'mn'
                            ? 'Анхны админ аль хэдийн бүртгэгдсэн тул үндсэн админаас “Админ баг & Vercel” цэсээр таны Gmail-ийг нэмж өгөхийг хүснэ үү.'
                            : 'An owner has already claimed this site. Ask them to add your Gmail under Admin → Team & Deploy.'
                          : claimBlockedReason === 'unprovisioned'
                            ? lang === 'mn'
                              ? 'AI Studio дээр Remix хийхэд гарч ирэх Firebase холболтыг зөвшөөрсний дараа “Дахин шалгах” товчийг дарна уу.'
                              : 'Please accept the automatic Firebase integration on Remix, then click Re-check.'
                            : claimErrorDetail?.includes('permission-denied')
                              ? lang === 'mn'
                                ? 'Шинээр үүссэн Firebase өгөгдлийн сан анхнаасаа бүх хандалтыг хаасан байдаг тул доорх 2 аргын аль нэгээр 10 секундийн дотор Rules-ээ идэвхжүүлээд “Дахин шалгах” товчийг дарна уу.'
                                : 'Freshly provisioned Firestore databases start locked until security rules are deployed. Activate your rules using either quick option below, then click Re-check.'
                              : lang === 'mn'
                                ? 'Firestore Rules байршаагүй эсвэл түр холболтын алдаа гарсан байж болзошгүй. Доорх заавраар Rules-ээ байршуулах эсвэл хэдэн секунд хүлээгээд “Дахин шалгах” дарна уу.'
                                : 'Firestore rules may not be deployed yet or the connection timed out. Deploy rules below or wait a few seconds and click Re-check.'}
                    </p>

                    {claimBlockedReason === 'rules_error' && (
                      <div className="space-y-2.5 pt-1 border-t border-amber-200/80">
                        <div className="text-[11px] font-mono text-amber-900/80 break-all">
                          Project: <strong>{ACTIVE_FIREBASE_PROJECT_ID || '—'}</strong> · DB:{' '}
                          <strong>{ACTIVE_FIREBASE_DATABASE_ID || '(default)'}</strong>
                          {claimErrorDetail ? ` · (${claimErrorDetail})` : ''}
                        </div>

                        <div className="p-3 rounded-xl bg-white/85 border border-amber-200/80 space-y-2">
                          <div className="text-[11px] font-bold text-[#1F2024]">
                            {lang === 'mn'
                              ? 'Арга 1 (AI Studio Remix дотор бол — хамгийн амархан):'
                              : 'Option 1 (Inside AI Studio Remix — fastest):'}
                          </div>
                          <p className="text-[11px] text-[#5F616A]">
                            {lang === 'mn'
                              ? 'Доорх командыг хуулж аваад өөрийн AI Studio чат руу илгээхэд Rules автоматаар байршина:'
                              : 'Copy this 1-line prompt and send it in your AI Studio chat to deploy firestore.rules automatically:'}
                          </p>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(
                                  'Deploy firestore.rules to my Firebase database'
                                );
                                setCopiedGateId('prompt');
                                window.setTimeout(() => setCopiedGateId(null), 2000);
                                pushToast(
                                  lang === 'mn'
                                    ? 'AI Studio руу бичих команд хуулагдлаа!'
                                    : 'Copied AI Studio command!',
                                  'success'
                                );
                              } catch {
                                // ignore clipboard error
                              }
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-[#1F2024] text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#32343A]"
                          >
                            {copiedGateId === 'prompt' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {copiedGateId === 'prompt'
                                ? lang === 'mn'
                                  ? 'Хуулагдлаа — AI Studio чат руу Paste хийнэ үү'
                                  : 'Copied — paste into AI Studio chat'
                                : lang === 'mn'
                                  ? 'AI Studio-д өгөх 1 мөр команд хуулах'
                                  : 'Copy 1-line AI Studio Deploy Prompt'}
                            </span>
                          </button>
                        </div>

                        <div className="p-3 rounded-xl bg-white/85 border border-amber-200/80 space-y-2">
                          <div className="text-[11px] font-bold text-[#1F2024]">
                            {lang === 'mn'
                              ? 'Арга 2 (Firebase Console дээр гараар — Vercel болон бүх үед):'
                              : 'Option 2 (Firebase Console — works for AI Studio & Vercel):'}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(rawFirestoreRules);
                                  setCopiedGateId('rules');
                                  window.setTimeout(() => setCopiedGateId(null), 2000);
                                  pushToast(
                                    lang === 'mn'
                                      ? 'Firestore Rules хуулагдлаа. Firebase Console → Rules дээр наагаад Publish дарна уу.'
                                      : 'Copied firestore.rules! Paste in Firebase Console → Rules and click Publish.',
                                    'success'
                                  );
                                } catch {
                                  // ignore clipboard error
                                }
                              }}
                              className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-[#F7F8FA] border border-black/[0.12] text-[#1F2024] text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#ECEEF2]"
                            >
                              {copiedGateId === 'rules' ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {lang === 'mn' ? 'Firestore Rules хуулах' : 'Copy Firestore Rules'}
                              </span>
                            </button>
                            <a
                              href={
                                ACTIVE_FIREBASE_PROJECT_ID &&
                                ACTIVE_FIREBASE_PROJECT_ID !== 'remixed-project-id'
                                  ? `https://console.firebase.google.com/project/${ACTIVE_FIREBASE_PROJECT_ID}/firestore/databases/${
                                      ACTIVE_FIREBASE_DATABASE_ID &&
                                      ACTIVE_FIREBASE_DATABASE_ID !== '(default)'
                                        ? ACTIVE_FIREBASE_DATABASE_ID
                                        : '-default-'
                                    }/rules`
                                  : 'https://console.firebase.google.com/'
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2 px-3 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-semibold inline-flex items-center justify-center gap-1 hover:bg-amber-200/70"
                            >
                              <span>{lang === 'mn' ? 'Rules цонх нээх' : 'Open Rules'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={recheckingAccess}
                  onClick={async () => {
                    setRecheckingAccess(true);
                    try {
                      await recheckAdminAccess();
                    } finally {
                      setRecheckingAccess(false);
                    }
                  }}
                  className="py-2.5 px-4 rounded-full text-xs font-semibold bg-[#F7F8FA] border border-black/[0.12] text-[#1F2024] hover:bg-black/[0.04] cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${recheckingAccess ? 'animate-spin' : ''}`} />
                  <span>
                    {recheckingAccess
                      ? lang === 'mn'
                        ? 'Шалгаж байна...'
                        : 'Checking...'
                      : lang === 'mn'
                        ? 'Дахин шалгах'
                        : 'Re-check'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="flex-1 py-2.5 px-4 rounded-full text-sm font-semibold border border-black/[0.12] text-[#1F2024] cursor-pointer"
                >
                  {t.admin.backToSite}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="py-2.5 px-4 rounded-full text-sm font-semibold bg-[#3B3B40] text-white cursor-pointer"
                >
                  {t.admin.signOut}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const unreadMessagesCount = messages.filter((m) => m.status === 'unread').length;
  const pendingVolunteersCount = volunteers.filter((v) => v.status === 'pending').length;
  const totalInboxPending = unreadMessagesCount + pendingVolunteersCount;
  const publishedProjectsCount = projects.filter((p) => p.published).length;
  const publishedNewsCount = news.filter((n) => n.published).length;

  const isSettingsDirty =
    settingsForm.orgNameMn !== siteSettings.orgNameMn ||
    settingsForm.orgNameEn !== siteSettings.orgNameEn ||
    settingsForm.taglineMn !== siteSettings.taglineMn ||
    settingsForm.taglineEn !== siteSettings.taglineEn ||
    settingsForm.heroPrefixMn !== siteSettings.heroPrefixMn ||
    settingsForm.heroPrefixEn !== siteSettings.heroPrefixEn ||
    settingsForm.heroAccentPrimaryMn !== siteSettings.heroAccentPrimaryMn ||
    settingsForm.heroAccentPrimaryEn !== siteSettings.heroAccentPrimaryEn ||
    settingsForm.heroMiddleMn !== siteSettings.heroMiddleMn ||
    settingsForm.heroMiddleEn !== siteSettings.heroMiddleEn ||
    settingsForm.heroAccentSecondaryMn !== siteSettings.heroAccentSecondaryMn ||
    settingsForm.heroAccentSecondaryEn !== siteSettings.heroAccentSecondaryEn ||
    settingsForm.heroSubtitleMn !== siteSettings.heroSubtitleMn ||
    settingsForm.heroSubtitleEn !== siteSettings.heroSubtitleEn ||
    settingsForm.accentPrimary !== siteSettings.accentPrimary ||
    settingsForm.accentSecondary !== siteSettings.accentSecondary ||
    settingsForm.contactEmail !== siteSettings.contactEmail ||
    settingsForm.contactPhone !== siteSettings.contactPhone ||
    settingsForm.addressMn !== siteSettings.addressMn ||
    settingsForm.addressEn !== siteSettings.addressEn ||
    (settingsForm.logoUrl || '') !== (siteSettings.logoUrl || '') ||
    (settingsForm.socialFacebook || '') !== (siteSettings.socialFacebook || '') ||
    (settingsForm.socialInstagram || '') !== (siteSettings.socialInstagram || '') ||
    (settingsForm.socialX || '') !== (siteSettings.socialX || '') ||
    (settingsForm.socialLinkedin || '') !== (siteSettings.socialLinkedin || '') ||
    (settingsForm.socialYoutube || '') !== (siteSettings.socialYoutube || '') ||
    (settingsForm.socialWebsite || '') !== (siteSettings.socialWebsite || '') ||
    (settingsForm.gaMeasurementId || '') !== (siteSettings.gaMeasurementId || '') ||
    settingsForm.firestoreAnalyticsEnabled !== (siteSettings.firestoreAnalyticsEnabled !== false);

  type NavItem = {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    count?: number;
  };

  const navGroups: { id: string; title: string; items: NavItem[] }[] = [
    {
      id: 'workspace',
      title: lang === 'mn' ? 'Хяналт ба Оролцоо' : 'Workspace',
      items: [
        { id: 'overview', label: t.admin.tabs.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'inbox',
          label: t.admin.tabs.inbox,
          icon: <Inbox className="w-4 h-4" />,
          badge: totalInboxPending > 0 ? totalInboxPending : undefined,
        },
        { id: 'analytics', label: t.admin.tabs.analytics, icon: <Activity className="w-4 h-4" /> },
        {
          id: 'qr',
          label: t.admin.tabs.qr,
          icon: <QrCode className="w-4 h-4" />,
          count: qrCodes.length,
        },
      ],
    },
    {
      id: 'content',
      title: lang === 'mn' ? 'Вэбсайтын агуулга' : 'Site Content',
      items: [
        {
          id: 'projects',
          label: t.admin.tabs.projects,
          icon: <FolderKanban className="w-4 h-4" />,
          count: projects.length,
        },
        {
          id: 'news',
          label: t.admin.tabs.news,
          icon: <Newspaper className="w-4 h-4" />,
          count: news.length,
        },
        {
          id: 'partners',
          label: t.admin.tabs.partners,
          icon: <Building2 className="w-4 h-4" />,
          count: partners.length,
        },
        {
          id: 'reports',
          label: t.admin.tabs.reports,
          icon: <FileText className="w-4 h-4" />,
          count: reports.length + stats.length,
        },
        {
          id: 'about',
          label: t.admin.tabs.about,
          icon: <Info className="w-4 h-4" />,
        },
      ],
    },
    {
      id: 'appearance',
      title: lang === 'mn' ? 'Дизайн ба Систем' : 'Brand & System',
      items: [
        { id: 'settings', label: t.admin.tabs.settings, icon: <Palette className="w-4 h-4" /> },
        { id: 'design', label: t.admin.tabs.design, icon: <Paintbrush className="w-4 h-4" /> },
        { id: 'seo', label: t.admin.tabs.seo, icon: <Globe className="w-4 h-4" /> },
        { id: 'team', label: t.admin.tabs.team, icon: <Users className="w-4 h-4" /> },
      ],
    },
  ];

  const activeGroupTitle =
    navGroups.find((g) => g.items.some((item) => item.id === activeTab))?.title || t.admin.title;

  const handleSetupJump = (target: SetupJumpTab) => {
    if (target === 'settings:brand') {
      setSettingsSubTab('brand');
      setActiveTab('settings');
    } else if (target === 'settings:analytics') {
      setSettingsSubTab('analytics');
      setActiveTab('settings');
    } else if (target === 'team:access') {
      setSystemSubTab('access');
      setActiveTab('team');
    } else if (target === 'team:tools') {
      setSystemSubTab('tools');
      setActiveTab('team');
    } else {
      setActiveTab(target);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesStatus =
      projectStatusFilter === 'all' ||
      (projectStatusFilter === 'published' && p.published) ||
      (projectStatusFilter === 'draft' && !p.published);
    const q = projectSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (p.titleMn.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.locationMn.toLowerCase().includes(q) ||
        p.locationEn.toLowerCase().includes(q))
    );
  });

  const filteredNews = news.filter((n) => {
    const matchesStatus =
      newsStatusFilter === 'all' ||
      (newsStatusFilter === 'published' && n.published) ||
      (newsStatusFilter === 'draft' && !n.published);
    const q = newsSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (n.titleMn.toLowerCase().includes(q) ||
        n.titleEn.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q))
    );
  });

  const filteredPartners = partners.filter((p) => {
    const matchesStatus =
      partnerStatusFilter === 'all' ||
      (partnerStatusFilter === 'published' && p.published) ||
      (partnerStatusFilter === 'draft' && !p.published);
    const q = partnerSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (p.nameMn.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.logoMonogram.toLowerCase().includes(q) ||
        p.website.toLowerCase().includes(q))
    );
  });

  const filteredReports = reports.filter((r) => {
    const matchesStatus =
      reportStatusFilter === 'all' ||
      (reportStatusFilter === 'published' && r.published) ||
      (reportStatusFilter === 'draft' && !r.published);
    const q = reportSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (r.titleMn.toLowerCase().includes(q) ||
        r.titleEn.toLowerCase().includes(q) ||
        String(r.year).includes(q))
    );
  });

  const filteredStats = stats.filter((s) => {
    if (statStatusFilter === 'all') return true;
    return statStatusFilter === 'published' ? s.published : !s.published;
  });

  // Open modal helpers
  const openCreateProject = () => {
    setEditingProject(null);
    setProjectForm({
      titleMn: '',
      titleEn: '',
      summaryMn: '',
      summaryEn: '',
      descriptionMn: '',
      descriptionEn: '',
      category: 'education',
      status: 'active',
      locationMn: '',
      locationEn: '',
      targetAmount: 50000000,
      raisedAmount: 0,
      beneficiaries: 100,
      imageUrl: CURATED_IMAGES.ruralEducation,
      featured: true,
      published: true,
    });
    setProjectModalOpen(true);
  };

  const openEditProject = (p: Project) => {
    setEditingProject(p);
    setProjectForm({
      titleMn: p.titleMn,
      titleEn: p.titleEn,
      summaryMn: p.summaryMn,
      summaryEn: p.summaryEn,
      descriptionMn: p.descriptionMn,
      descriptionEn: p.descriptionEn,
      category: p.category,
      status: p.status,
      locationMn: p.locationMn,
      locationEn: p.locationEn,
      targetAmount: p.targetAmount,
      raisedAmount: p.raisedAmount,
      beneficiaries: p.beneficiaries,
      imageUrl: p.imageUrl,
      featured: p.featured,
      published: p.published,
    });
    setProjectModalOpen(true);
  };

  const openCreateNews = () => {
    setEditingNews(null);
    setNewsForm({
      titleMn: '',
      titleEn: '',
      excerptMn: '',
      excerptEn: '',
      contentMn: '',
      contentEn: '',
      category: 'news',
      author: user.displayName || 'Admin',
      readMinutes: 4,
      publishedDate: new Date().toISOString().slice(0, 10),
      imageUrl: CURATED_IMAGES.environmentTree,
      published: true,
    });
    setNewsModalOpen(true);
  };

  const openEditNews = (n: NewsArticle) => {
    setEditingNews(n);
    setNewsForm({
      titleMn: n.titleMn,
      titleEn: n.titleEn,
      excerptMn: n.excerptMn,
      excerptEn: n.excerptEn,
      contentMn: n.contentMn,
      contentEn: n.contentEn,
      category: n.category,
      author: n.author,
      readMinutes: n.readMinutes,
      publishedDate: n.publishedDate,
      imageUrl: n.imageUrl,
      published: n.published,
    });
    setNewsModalOpen(true);
  };

  const openCreateStat = () => {
    setEditingStat(null);
    setStatForm({
      value: '',
      labelMn: '',
      labelEn: '',
      descriptionMn: '',
      descriptionEn: '',
      periodMn: '2026 он',
      periodEn: '2026 Impact',
      variant: 'dark',
      featuredInHero: false,
      order: stats.length + 1,
      published: true,
    });
    setStatModalOpen(true);
  };

  const openEditStat = (s: StatItem) => {
    setEditingStat(s);
    setStatForm({
      value: s.value,
      labelMn: s.labelMn,
      labelEn: s.labelEn,
      descriptionMn: s.descriptionMn,
      descriptionEn: s.descriptionEn,
      periodMn: s.periodMn,
      periodEn: s.periodEn,
      variant: s.variant,
      featuredInHero: s.featuredInHero,
      order: s.order,
      published: s.published,
    });
    setStatModalOpen(true);
  };

  const openCreatePartner = () => {
    setEditingPartner(null);
    setPartnerForm({
      nameMn: '',
      nameEn: '',
      type: 'international',
      descriptionMn: '',
      descriptionEn: '',
      website: '',
      logoMonogram: 'ORG',
      sinceYear: 2025,
      published: true,
    });
    setPartnerModalOpen(true);
  };

  const openEditPartner = (p: Partner) => {
    setEditingPartner(p);
    setPartnerForm({
      nameMn: p.nameMn,
      nameEn: p.nameEn,
      type: p.type,
      descriptionMn: p.descriptionMn,
      descriptionEn: p.descriptionEn,
      website: p.website,
      logoMonogram: p.logoMonogram,
      sinceYear: p.sinceYear,
      published: p.published,
    });
    setPartnerModalOpen(true);
  };

  const openCreateReport = () => {
    setEditingReport(null);
    setReportForm({
      titleMn: '',
      titleEn: '',
      summaryMn: '',
      summaryEn: '',
      reportType: 'annual',
      year: 2026,
      pages: 24,
      fileSize: '2.0 MB PDF',
      downloadUrl: '',
      highlightsMn: '',
      highlightsEn: '',
      published: true,
    });
    setReportModalOpen(true);
  };

  const openEditReport = (r: ReportDocument) => {
    setEditingReport(r);
    setReportForm({
      titleMn: r.titleMn,
      titleEn: r.titleEn,
      summaryMn: r.summaryMn,
      summaryEn: r.summaryEn,
      reportType: r.reportType,
      year: r.year,
      pages: r.pages,
      fileSize: r.fileSize,
      downloadUrl: r.downloadUrl,
      highlightsMn: r.highlightsMn,
      highlightsEn: r.highlightsEn,
      published: r.published,
    });
    setReportModalOpen(true);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(settingsForm);
    } finally {
      setSaving(false);
    }
  };

  const handleResetUnsavedSettings = () => {
    setSettingsForm({
      orgNameMn: siteSettings.orgNameMn,
      orgNameEn: siteSettings.orgNameEn,
      taglineMn: siteSettings.taglineMn,
      taglineEn: siteSettings.taglineEn,
      heroPrefixMn: siteSettings.heroPrefixMn,
      heroPrefixEn: siteSettings.heroPrefixEn,
      heroAccentPrimaryMn: siteSettings.heroAccentPrimaryMn,
      heroAccentPrimaryEn: siteSettings.heroAccentPrimaryEn,
      heroMiddleMn: siteSettings.heroMiddleMn,
      heroMiddleEn: siteSettings.heroMiddleEn,
      heroAccentSecondaryMn: siteSettings.heroAccentSecondaryMn,
      heroAccentSecondaryEn: siteSettings.heroAccentSecondaryEn,
      heroSubtitleMn: siteSettings.heroSubtitleMn,
      heroSubtitleEn: siteSettings.heroSubtitleEn,
      accentPrimary: siteSettings.accentPrimary,
      accentSecondary: siteSettings.accentSecondary,
      contactEmail: siteSettings.contactEmail,
      contactPhone: siteSettings.contactPhone,
      addressMn: siteSettings.addressMn,
      addressEn: siteSettings.addressEn,
      logoUrl: siteSettings.logoUrl || '',
      socialFacebook: siteSettings.socialFacebook || '',
      socialInstagram: siteSettings.socialInstagram || '',
      socialX: siteSettings.socialX || '',
      socialLinkedin: siteSettings.socialLinkedin || '',
      socialYoutube: siteSettings.socialYoutube || '',
      socialWebsite: siteSettings.socialWebsite || '',
      gaMeasurementId: siteSettings.gaMeasurementId || '',
      firestoreAnalyticsEnabled: siteSettings.firestoreAnalyticsEnabled !== false,
    });
  };

  return (
    <div
      style={{ colorScheme: 'light' }}
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F7F8FA] text-[#1F2024] flex flex-col lg:flex-row"
    >
      {/* Mobile Compact Sticky Top Bar + Grouped Drawer */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-black/[0.08] w-full">
        <div className="h-14 px-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle Admin Menu"
              aria-expanded={mobileNavOpen}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#1F2024] hover:bg-[#F7F8FA] shrink-0 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#1F2024] truncate">
                {t.admin.tabs[activeTab]}
              </div>
              <div className="text-[11px] text-[#7C7E88] truncate">
                {pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'mn' ? 'en' : 'mn')}
              className="min-h-[38px] min-w-[38px] px-2 text-xs font-semibold rounded-xl bg-[#F7F8FA] text-[#1F2024] border border-black/[0.08] cursor-pointer"
            >
              {lang === 'mn' ? 'EN' : 'MN'}
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              aria-label={t.admin.backToSite}
              className="min-h-[38px] px-2.5 rounded-xl text-xs font-semibold border border-black/[0.1] text-[#1F2024] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'mn' ? 'Сайт' : 'Site'}</span>
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-black/[0.06] bg-white px-3.5 py-3 space-y-4 shadow-lg max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            <nav aria-label="Admin Mobile Navigation" className="space-y-4">
              {navGroups.map((group) => (
                <div key={group.id} className="space-y-1">
                  <div className="px-3 text-[11px] font-semibold text-[#7C7E88]">
                    {group.title}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => {
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileNavOpen(false);
                          }}
                          className={`min-h-[42px] w-full flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3B3B40] text-white'
                              : 'text-[#5F616A] hover:bg-[#F7F8FA] hover:text-[#1F2024]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0 truncate">
                            {item.icon}
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge !== undefined ? (
                            <span
                              style={{
                                backgroundColor: 'var(--accent-primary)',
                                color: 'var(--accent-primary-ink)',
                              }}
                              className="font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0"
                            >
                              {item.badge}
                            </span>
                          ) : item.count !== undefined ? (
                            <span
                              className={`font-mono tabular-nums text-[11px] shrink-0 ${
                                active ? 'text-white/75' : 'text-[#7C7E88]'
                              }`}
                            >
                              {item.count}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="pt-2 border-t border-black/[0.06] space-y-1.5">
              <div className="text-xs text-[#7C7E88] truncate px-2">{user.email}</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="min-h-[42px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2024] border border-black/[0.1] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="truncate">{t.admin.backToSite}</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="min-h-[42px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.admin.signOut}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Sticky Grouped Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:w-[268px] bg-white border-r border-black/[0.08] flex-col shrink-0 overflow-hidden">
        <div className="h-[68px] px-5 flex items-center justify-between gap-2.5 border-b border-black/[0.06] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <OrgLogoMark
              logoUrl={siteSettings.logoUrl}
              orgName={pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
              size="sm"
              primaryAccent={siteSettings.accentPrimary}
              secondaryAccent={siteSettings.accentSecondary}
            />
            <span className="font-display text-sm font-bold text-[#1F2024] truncate">
              {pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === 'mn' ? 'en' : 'mn')}
            className="px-2 py-1 text-xs font-semibold rounded-md bg-[#F7F8FA] text-[#1F2024] border border-black/[0.08] shrink-0 cursor-pointer hover:bg-[#ECEEF2]"
          >
            {lang === 'mn' ? 'EN' : 'MN'}
          </button>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-3 text-[11px] font-semibold text-[#7C7E88]">
                {group.title}
              </div>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        if (typeof window !== 'undefined' && window.scrollY > 0) {
                          window.scrollTo({ top: 0, behavior: 'auto' });
                        }
                      }}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3B3B40] text-white'
                          : 'text-[#5F616A] hover:bg-[#F7F8FA] hover:text-[#1F2024]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined ? (
                        <span
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-ink)',
                          }}
                          className="font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-md shrink-0"
                        >
                          {item.badge}
                        </span>
                      ) : item.count !== undefined ? (
                        <span
                          className={`font-mono tabular-nums text-[11px] shrink-0 ${
                            active ? 'text-white/75' : 'text-[#7C7E88]'
                          }`}
                        >
                          {item.count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-black/[0.06] space-y-2 shrink-0 bg-white">
          <div className="text-xs text-[#5F616A] truncate px-2">{user.email}</div>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.admin.backToSite}
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t.admin.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex sticky top-0 z-20 h-[68px] bg-white/95 backdrop-blur-xs border-b border-black/[0.06] px-8 items-center justify-between gap-6">
          <div className="text-sm text-[#5F616A] flex items-center gap-2 truncate">
            <span>{activeGroupTitle}</span>
            <span className="text-[#B4B7C3]">/</span>
            <span className="font-semibold text-[#1F2024]">{t.admin.tabs[activeTab]}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'mn' ? 'en' : 'mn')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#F7F8FA] text-[#1F2024] border border-black/[0.08] hover:bg-[#ECEEF2] cursor-pointer whitespace-nowrap shrink-0"
            >
              {lang === 'mn' ? 'EN' : 'MN'}
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-black/[0.1] text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.admin.backToSite}</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full min-w-0 space-y-6">
          {/* Cloud Seed Banner when Firestore is empty */}
          {isUsingDemoFallback && (
            <div className="rounded-2xl bg-[#3B3B40] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <Database
                  className="w-5 h-5 mt-0.5 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <div className="space-y-1">
                  <h2 className="font-display text-base font-bold">{t.admin.seedBannerTitle}</h2>
                  <p className="text-xs text-white/75 leading-relaxed max-w-xl">
                    {t.admin.seedBannerDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={seedDemoDataToFirestore}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {seeding ? t.admin.seeding : t.admin.seedButton}
              </button>
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Pending Inbox Alert (only when action is needed) */}
              {totalInboxPending > 0 && (
                <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
                    <div className="text-xs sm:text-sm text-amber-950">
                      <span className="font-semibold">
                        {lang === 'mn' ? 'Шалгах шаардлагатай хүсэлт: ' : 'Pending inbox items: '}
                      </span>
                      <span className="font-mono tabular-nums font-bold">{unreadMessagesCount}</span>{' '}
                      {lang === 'mn' ? 'шинэ мессеж' : 'unread messages'}
                      <span className="mx-1.5">·</span>
                      <span className="font-mono tabular-nums font-bold">{pendingVolunteersCount}</span>{' '}
                      {lang === 'mn' ? 'хүлээгдэж буй сайн дурын анкет' : 'pending volunteer signups'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {unreadMessagesCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInboxSubTab('messages');
                          setActiveTab('inbox');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold hover:bg-amber-100/70 cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'mn' ? 'Мессеж харах' : 'View Messages'}
                      </button>
                    )}
                    {pendingVolunteersCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInboxSubTab('volunteers');
                          setActiveTab('inbox');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-950 text-white text-xs font-semibold hover:bg-amber-900 cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'mn' ? 'Анкет харах' : 'View Signups'}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Concise Overview Header + Primary Actions */}
              <div className="bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1F2024] truncate">
                    {pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)}
                  </h1>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Вэбсайтын агуулга, дизайн болон олон нийтийн оролцооны нэгдсэн хяналтын самбар.'
                      : 'Unified control center for your site content, visual design, and community engagement.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('projects');
                      openCreateProject();
                    }}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {lang === 'mn' ? 'Шинэ төсөл' : 'New Project'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('news');
                      openCreateNews();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.12] bg-white text-[#1F2024] text-xs font-semibold cursor-pointer hover:bg-[#F7F8FA] whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {lang === 'mn' ? 'Шинэ мэдээ' : 'New Article'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('design')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.12] bg-white text-[#1F2024] text-xs font-semibold cursor-pointer hover:bg-[#F7F8FA] whitespace-nowrap"
                  >
                    <Paintbrush className="w-3.5 h-3.5" />
                    {t.admin.tabs.design}
                  </button>
                </div>
              </div>

              {/* Organized Metrics: Site Content & Community */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Вэбсайт дээрх агуулга' : 'Published Site Content'}
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {[
                      {
                        label: t.admin.tabs.projects,
                        value: projects.length,
                        sub: `${publishedProjectsCount} ${lang === 'mn' ? 'нийтлэгдсэн' : 'published'}`,
                        onClick: () => setActiveTab('projects'),
                      },
                      {
                        label: t.admin.tabs.news,
                        value: news.length,
                        sub: `${publishedNewsCount} ${lang === 'mn' ? 'нийтлэгдсэн' : 'published'}`,
                        onClick: () => setActiveTab('news'),
                      },
                      {
                        label: t.admin.tabs.partners,
                        value: partners.length,
                        sub: `${partners.filter((p) => p.published).length} ${lang === 'mn' ? 'идэвхтэй' : 'active'}`,
                        onClick: () => setActiveTab('partners'),
                      },
                      {
                        label: t.admin.tabs.reports,
                        value: reports.length + stats.length,
                        sub: `${reports.length} ${lang === 'mn' ? 'тайлан' : 'reports'} · ${stats.length} ${lang === 'mn' ? 'тоо' : 'stats'}`,
                        onClick: () => {
                          setImpactSubTab('reports');
                          setActiveTab('reports');
                        },
                      },
                    ].map((kpi) => (
                      <button
                        key={kpi.label}
                        type="button"
                        onClick={kpi.onClick}
                        className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5 text-left hover:border-black/25 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-medium text-[#5F616A]">{kpi.label}</div>
                        <div className="font-mono tabular-nums text-2xl font-bold text-[#1F2024] mt-1">
                          {kpi.value}
                        </div>
                        <div className="text-[11px] text-[#7C7E88] mt-1">{kpi.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Ирсэн хүсэлт ба Оролцоо' : 'Community & Engagement'}
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {[
                      {
                        label: lang === 'mn' ? 'Шинэ мессеж' : 'Unread Messages',
                        value: unreadMessagesCount,
                        sub: `${messages.length} ${lang === 'mn' ? 'нийт мессеж' : 'total'}`,
                        onClick: () => {
                          setInboxSubTab('messages');
                          setActiveTab('inbox');
                        },
                      },
                      {
                        label: lang === 'mn' ? 'Сайн дурын анкет' : 'Volunteer Signups',
                        value: volunteers.length,
                        sub: `${pendingVolunteersCount} ${lang === 'mn' ? 'шинэ хүсэлт' : 'pending'}`,
                        onClick: () => {
                          setInboxSubTab('volunteers');
                          setActiveTab('inbox');
                        },
                      },
                      {
                        label: lang === 'mn' ? 'Товхимол захиалагч' : 'Newsletter Subscribers',
                        value: subscribers.filter((s) => s.status === 'active').length,
                        sub: `${subscribers.length} ${lang === 'mn' ? 'бүртгэлтэй' : 'registered'}`,
                        onClick: () => {
                          setInboxSubTab('subscribers');
                          setActiveTab('inbox');
                        },
                      },
                      {
                        label: lang === 'mn' ? 'Оролцооны үйлдэл' : 'Tracked Engagement',
                        value: analyticsEvents.length,
                        sub: lang === 'mn' ? 'Сүүлийн бүртгэлүүд' : 'Recent interactions',
                        onClick: () => setActiveTab('analytics'),
                      },
                    ].map((kpi) => (
                      <button
                        key={kpi.label}
                        type="button"
                        onClick={kpi.onClick}
                        className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5 text-left hover:border-black/25 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-medium text-[#5F616A]">{kpi.label}</div>
                        <div className="font-mono tabular-nums text-2xl font-bold text-[#1F2024] mt-1">
                          {kpi.value}
                        </div>
                        <div className="text-[11px] text-[#7C7E88] mt-1">{kpi.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clean Launch Checklist & Snapshot Status */}
              <AdminTemplateSetupCard onJumpToTab={handleSetupJump} />
            </div>
          )}

          {/* TAB: PROJECTS CRUD */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
                    <span className="font-mono tabular-nums">
                      {projects.length} {lang === 'mn' ? 'нийт' : 'total'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-emerald-700 font-medium">
                      {publishedProjectsCount} {lang === 'mn' ? 'нийтлэгдсэн' : 'published'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1F2024]">
                    {t.admin.tabs.projects}
                  </h2>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Вэбсайтын "Хөтөлбөр, төсөл" хэсэгт харагдах санаачилгуудыг эндээс нэмж засна.'
                      : 'Manage initiatives displayed in the public Projects & Programs section.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateProject}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  {t.admin.addNew}
                </button>
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#7C7E88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder={lang === 'mn' ? 'Төслийн нэр эсвэл байршлаар хайх...' : 'Search by title or location...'}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.1] text-xs text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/10"
                  />
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-black/[0.08] w-fit">
                  {(
                    [
                      { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                      { id: 'published', labelMn: 'Нийтлэгдсэн', labelEn: 'Published' },
                      { id: 'draft', labelMn: 'Ноорог', labelEn: 'Draft' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setProjectStatusFilter(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        projectStatusFilter === opt.id
                          ? 'bg-[#3B3B40] text-white'
                          : 'text-[#5F616A] hover:text-[#1F2024]'
                      }`}
                    >
                      {lang === 'mn' ? opt.labelMn : opt.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
                {filteredProjects.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-[#5F616A]">
                      {projects.length === 0
                        ? lang === 'mn'
                          ? 'Одоогоор төсөл бүртгэгдээгүй байна.'
                          : 'No projects added yet.'
                        : lang === 'mn'
                          ? 'Хайлтад тохирох төсөл олдсонгүй.'
                          : 'No projects match your current filter.'}
                    </p>
                    {projects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setProjectSearch('');
                          setProjectStatusFilter('all');
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-black/[0.12] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        {lang === 'mn' ? 'Шүүлтийг цэвэрлэх' : 'Clear filters'}
                      </button>
                    )}
                  </div>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Төслийн нэр' : 'Title'}</th>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Чиглэл' : 'Category'}</th>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Төлөв' : 'Status'}</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          {lang === 'mn' ? 'Үр шим хүртэгчид' : 'Beneficiaries'}
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">{lang === 'mn' ? 'Үйлдэл' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06]">
                      {filteredProjects.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAFBFD]">
                          <td className="py-3 px-4 font-medium text-[#1F2024]">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="w-11 h-9 rounded-lg bg-[#F2F3F6] border border-black/[0.06] overflow-hidden shrink-0">
                                {p.imageUrl ? (
                                  <img
                                    src={p.imageUrl}
                                    alt={pickLang(lang, p.titleMn, p.titleEn)}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : null}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-[#1F2024]">
                                  {pickLang(lang, p.titleMn, p.titleEn)}
                                </div>
                                <div className="text-xs text-[#7C7E88] flex items-center gap-1.5 truncate">
                                  <span className={p.published ? 'text-emerald-700 font-medium' : 'text-[#7C7E88]'}>
                                    {p.published ? t.admin.published : t.admin.draft}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{pickLang(lang, p.locationMn, p.locationEn)}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                            {t.projects.categories[p.category]}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                            {t.projects.statuses[p.status]}
                          </td>
                          <td className="py-3 px-4 text-xs font-mono tabular-nums text-right text-[#1F2024]">
                            {new Intl.NumberFormat('en-US').format(p.beneficiaries)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditProject(p)}
                              title={t.admin.edit}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                              aria-label={t.admin.edit}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{t.admin.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteTarget({
                                  label: pickLang(lang, p.titleMn, p.titleEn),
                                  onConfirm: () => deleteProject(p.id),
                                })
                              }
                              title={t.admin.delete}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer ml-0.5"
                              aria-label={t.admin.delete}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB: NEWS CRUD */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
                    <span className="font-mono tabular-nums">
                      {news.length} {lang === 'mn' ? 'нийт' : 'total'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-emerald-700 font-medium">
                      {publishedNewsCount} {lang === 'mn' ? 'нийтлэгдсэн' : 'published'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1F2024]">{t.admin.tabs.news}</h2>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Мэдээ, нөлөөллийн түүх болон арга хэмжээний заруудыг нийтэлнэ.'
                      : 'Publish field dispatches, impact stories, events, and press releases.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateNews}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  {t.admin.addNew}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#7C7E88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={newsSearch}
                    onChange={(e) => setNewsSearch(e.target.value)}
                    placeholder={lang === 'mn' ? 'Гарчиг эсвэл зохиогчоор хайх...' : 'Search by headline or author...'}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.1] text-xs text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/10"
                  />
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-black/[0.08] w-fit">
                  {(
                    [
                      { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                      { id: 'published', labelMn: 'Нийтлэгдсэн', labelEn: 'Published' },
                      { id: 'draft', labelMn: 'Ноорог', labelEn: 'Draft' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNewsStatusFilter(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        newsStatusFilter === opt.id
                          ? 'bg-[#3B3B40] text-white'
                          : 'text-[#5F616A] hover:text-[#1F2024]'
                      }`}
                    >
                      {lang === 'mn' ? opt.labelMn : opt.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
                {filteredNews.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-[#5F616A]">
                      {news.length === 0
                        ? lang === 'mn'
                          ? 'Одоогоор нийтлэл байхгүй байна.'
                          : 'No articles added yet.'
                        : lang === 'mn'
                          ? 'Хайлтад тохирох нийтлэл олдсонгүй.'
                          : 'No articles match your current filter.'}
                    </p>
                    {news.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewsSearch('');
                          setNewsStatusFilter('all');
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-black/[0.12] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        {lang === 'mn' ? 'Шүүлтийг цэвэрлэх' : 'Clear filters'}
                      </button>
                    )}
                  </div>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Гарчиг' : 'Headline'}</th>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Ангилал' : 'Category'}</th>
                        <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Огноо' : 'Date'}</th>
                        <th className="py-3 px-4 font-semibold text-right">{lang === 'mn' ? 'Үйлдэл' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06]">
                      {filteredNews.map((n) => (
                        <tr key={n.id} className="hover:bg-[#FAFBFD]">
                          <td className="py-3 px-4 font-medium text-[#1F2024]">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="w-11 h-9 rounded-lg bg-[#F2F3F6] border border-black/[0.06] overflow-hidden shrink-0">
                                {n.imageUrl ? (
                                  <img
                                    src={n.imageUrl}
                                    alt={pickLang(lang, n.titleMn, n.titleEn)}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : null}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-[#1F2024]">
                                  {pickLang(lang, n.titleMn, n.titleEn)}
                                </div>
                                <div className="text-xs text-[#7C7E88] flex items-center gap-1.5 truncate">
                                  <span className={n.published ? 'text-emerald-700 font-medium' : 'text-[#7C7E88]'}>
                                    {n.published ? t.admin.published : t.admin.draft}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{n.author}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                            {t.news.categories[n.category]}
                          </td>
                          <td className="py-3 px-4 text-xs font-mono tabular-nums text-[#5F616A] whitespace-nowrap">
                            {n.publishedDate}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditNews(n)}
                              title={t.admin.edit}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{t.admin.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteTarget({
                                  label: pickLang(lang, n.titleMn, n.titleEn),
                                  onConfirm: () => deleteNews(n.id),
                                })
                              }
                              title={t.admin.delete}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer ml-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB: PARTNERS CRUD */}
          {activeTab === 'partners' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
                    <span className="font-mono tabular-nums">
                      {partners.length} {lang === 'mn' ? 'нийт' : 'total'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-emerald-700 font-medium">
                      {partners.filter((p) => p.published).length}{' '}
                      {lang === 'mn' ? 'нийтлэгдсэн' : 'published'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1F2024]">
                    {t.admin.tabs.partners}
                  </h2>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Хамтран ажиллагч, хандивлагч болон олон улсын түнш байгууллагууд.'
                      : 'Partner organizations, donors, municipal partners, and civil society allies.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreatePartner}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  {t.admin.addNew}
                </button>
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#7C7E88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={partnerSearch}
                    onChange={(e) => setPartnerSearch(e.target.value)}
                    placeholder={
                      lang === 'mn'
                        ? 'Байгууллагын нэр эсвэл товчлолоор хайх...'
                        : 'Search by name or monogram...'
                    }
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.1] text-xs text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/10"
                  />
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-black/[0.08] w-fit">
                  {(
                    [
                      { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                      { id: 'published', labelMn: 'Нийтлэгдсэн', labelEn: 'Published' },
                      { id: 'draft', labelMn: 'Ноорог', labelEn: 'Draft' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPartnerStatusFilter(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        partnerStatusFilter === opt.id
                          ? 'bg-[#3B3B40] text-white'
                          : 'text-[#5F616A] hover:text-[#1F2024]'
                      }`}
                    >
                      {lang === 'mn' ? opt.labelMn : opt.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
                {filteredPartners.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-[#5F616A]">
                      {partners.length === 0
                        ? lang === 'mn'
                          ? 'Одоогоор хамтрагч байгууллага бүртгэгдээгүй байна.'
                          : 'No partner organizations added yet.'
                        : lang === 'mn'
                          ? 'Хайлтад тохирох хамтрагч олдсонгүй.'
                          : 'No partners match your current filter.'}
                    </p>
                    {partners.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPartnerSearch('');
                          setPartnerStatusFilter('all');
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-black/[0.12] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        {lang === 'mn' ? 'Шүүлтийг цэвэрлэх' : 'Clear filters'}
                      </button>
                    )}
                  </div>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">
                          {lang === 'mn' ? 'Байгууллага' : 'Partner'}
                        </th>
                        <th className="py-3 px-4 font-semibold">
                          {lang === 'mn' ? 'Ангилал' : 'Type'}
                        </th>
                        <th className="py-3 px-4 font-semibold">
                          {lang === 'mn' ? 'Он' : 'Since'}
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          {lang === 'mn' ? 'Үйлдэл' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06]">
                      {filteredPartners.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAFBFD]">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <span className="w-9 h-9 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center font-mono text-[11px] font-bold text-[#1F2024] shrink-0">
                                {p.logoMonogram}
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-[#1F2024] truncate">
                                  {pickLang(lang, p.nameMn, p.nameEn)}
                                </div>
                                <div className="text-[11px] text-[#7C7E88] flex items-center gap-1.5 truncate max-w-[280px]">
                                  <span
                                    className={
                                      p.published ? 'text-emerald-700 font-medium' : 'text-[#7C7E88]'
                                    }
                                  >
                                    {p.published ? t.admin.published : t.admin.draft}
                                  </span>
                                  {p.website && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="truncate">{p.website}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                            {t.partners.types[p.type]}
                          </td>
                          <td className="py-3 px-4 text-xs font-mono tabular-nums text-[#5F616A] whitespace-nowrap">
                            {p.sinceYear}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditPartner(p)}
                              title={t.admin.edit}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{t.admin.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteTarget({
                                  label: pickLang(lang, p.nameMn, p.nameEn),
                                  onConfirm: () => deletePartner(p.id),
                                })
                              }
                              title={t.admin.delete}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer ml-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB: UNIFIED REPORTS & IMPACT STATS */}
          {activeTab === 'reports' && (
            <div className="space-y-5">
              {/* Clean Sub-tab Switcher */}
              <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-black/[0.08] w-full sm:w-fit">
                <button
                  type="button"
                  onClick={() => setImpactSubTab('reports')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    impactSubTab === 'reports'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {lang === 'mn' ? 'Тайлан, судалгаа' : 'Reports Library'} ({reports.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setImpactSubTab('stats')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    impactSubTab === 'stats'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {lang === 'mn' ? 'Нөлөөллийн тоо' : 'Impact Stats'} ({stats.length})
                  </span>
                </button>
              </div>

              {impactSubTab === 'reports' ? (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
                        <span className="font-mono tabular-nums">
                          {reports.length} {lang === 'mn' ? 'нийт' : 'total'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-emerald-700 font-medium">
                          {reports.filter((r) => r.published).length}{' '}
                          {lang === 'mn' ? 'нийтлэгдсэн' : 'published'}
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#1F2024]">
                        {lang === 'mn' ? 'Тайлан, судалгааны сан' : 'Reports & Publications'}
                      </h2>
                      <p className="text-xs text-[#5F616A]">
                        {lang === 'mn'
                          ? 'Жилийн тайлан, санхүүгийн аудит болон судалгааны PDF файлуудыг нэмнэ.'
                          : 'Publish annual reports, financial audits, and research PDF links.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateReport}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      {t.admin.addNew}
                    </button>
                  </div>

                  {/* Search & Status Filter */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#7C7E88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={reportSearch}
                        onChange={(e) => setReportSearch(e.target.value)}
                        placeholder={
                          lang === 'mn'
                            ? 'Тайлангийн нэр эсвэл оноор хайх...'
                            : 'Search by title or year...'
                        }
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.1] text-xs text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/10"
                      />
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-black/[0.08] w-fit">
                      {(
                        [
                          { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                          { id: 'published', labelMn: 'Нийтлэгдсэн', labelEn: 'Published' },
                          { id: 'draft', labelMn: 'Ноорог', labelEn: 'Draft' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setReportStatusFilter(opt.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            reportStatusFilter === opt.id
                              ? 'bg-[#3B3B40] text-white'
                              : 'text-[#5F616A] hover:text-[#1F2024]'
                          }`}
                        >
                          {lang === 'mn' ? opt.labelMn : opt.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
                    {filteredReports.length === 0 ? (
                      <div className="p-10 text-center space-y-3">
                        <p className="text-sm text-[#5F616A]">
                          {reports.length === 0
                            ? lang === 'mn'
                              ? 'Одоогоор тайлан бүртгэгдээгүй байна.'
                              : 'No reports added yet.'
                            : lang === 'mn'
                              ? 'Хайлтад тохирох тайлан олдсонгүй.'
                              : 'No reports match your current filter.'}
                        </p>
                        {reports.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setReportSearch('');
                              setReportStatusFilter('all');
                            }}
                            className="px-3.5 py-1.5 rounded-lg border border-black/[0.12] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                          >
                            {lang === 'mn' ? 'Шүүлтийг цэвэрлэх' : 'Clear filters'}
                          </button>
                        )}
                      </div>
                    ) : (
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                          <tr>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Тайлангийн нэр' : 'Title'}
                            </th>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Төрөл' : 'Type'}
                            </th>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Он' : 'Year'}
                            </th>
                            <th className="py-3 px-4 font-semibold text-right">
                              {lang === 'mn' ? 'Үйлдэл' : 'Actions'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.06]">
                          {filteredReports.map((r) => (
                            <tr key={r.id} className="hover:bg-[#FAFBFD]">
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-[#1F2024]">
                                  {pickLang(lang, r.titleMn, r.titleEn)}
                                </div>
                                <div className="text-xs text-[#7C7E88]">
                                  <span
                                    className={
                                      r.published ? 'text-emerald-700 font-medium' : 'text-[#7C7E88]'
                                    }
                                  >
                                    {r.published ? t.admin.published : t.admin.draft}
                                  </span>{' '}
                                  · {r.fileSize}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                                {t.reports.types[r.reportType]}
                              </td>
                              <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-[#5F616A] whitespace-nowrap">
                                {r.year} · {r.pages}p
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => openEditReport(r)}
                                  title={t.admin.edit}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">{t.admin.edit}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteTarget({
                                      label: pickLang(lang, r.titleMn, r.titleEn),
                                      onConfirm: () => deleteReport(r.id),
                                    })
                                  }
                                  title={t.admin.delete}
                                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer ml-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-black/[0.08] p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
                        <span className="font-mono tabular-nums">
                          {stats.length} {lang === 'mn' ? 'нийт' : 'total'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-emerald-700 font-medium">
                          {stats.filter((s) => s.published).length}{' '}
                          {lang === 'mn' ? 'нийтлэгдсэн' : 'published'}
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#1F2024]">
                        {t.admin.tabs.stats}
                      </h2>
                      <p className="text-xs text-[#5F616A]">
                        {lang === 'mn'
                          ? 'Нүүр хэсэг болон Нөлөөллийн тоон үзүүлэлт картуудад харагдах гол тоо баримтууд.'
                          : 'Key figures displayed in the Hero showcase and Verified Impact section.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateStat}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      {t.admin.addNew}
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-black/[0.08] w-fit">
                      {(
                        [
                          { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                          { id: 'published', labelMn: 'Нийтлэгдсэн', labelEn: 'Published' },
                          { id: 'draft', labelMn: 'Ноорог', labelEn: 'Draft' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStatStatusFilter(opt.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            statStatusFilter === opt.id
                              ? 'bg-[#3B3B40] text-white'
                              : 'text-[#5F616A] hover:text-[#1F2024]'
                          }`}
                        >
                          {lang === 'mn' ? opt.labelMn : opt.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
                    {filteredStats.length === 0 ? (
                      <div className="p-10 text-center space-y-3">
                        <p className="text-sm text-[#5F616A]">
                          {stats.length === 0
                            ? lang === 'mn'
                              ? 'Тоон үзүүлэлт бүртгэгдээгүй байна.'
                              : 'No impact metrics added yet.'
                            : lang === 'mn'
                              ? 'Сонгосон шүүлтэд тохирох үзүүлэлт алга.'
                              : 'No metrics match the selected filter.'}
                        </p>
                      </div>
                    ) : (
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                          <tr>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Утга' : 'Value'}
                            </th>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Үзүүлэлт' : 'Metric'}
                            </th>
                            <th className="py-3 px-4 font-semibold">
                              {lang === 'mn' ? 'Байрлал' : 'Placement'}
                            </th>
                            <th className="py-3 px-4 font-semibold text-right">
                              {lang === 'mn' ? 'Үйлдэл' : 'Actions'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.06]">
                          {filteredStats.map((s) => (
                            <tr key={s.id} className="hover:bg-[#FAFBFD]">
                              <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-base text-[#1F2024] whitespace-nowrap">
                                {s.value}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-semibold text-[#1F2024]">
                                  {pickLang(lang, s.labelMn, s.labelEn)}
                                </div>
                                <div className="text-xs text-[#7C7E88]">
                                  <span
                                    className={
                                      s.published ? 'text-emerald-700 font-medium' : 'text-[#7C7E88]'
                                    }
                                  >
                                    {s.published ? t.admin.published : t.admin.draft}
                                  </span>{' '}
                                  · {pickLang(lang, s.periodMn, s.periodEn)} · #{s.order}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[#5F616A] whitespace-nowrap">
                                {s.featuredInHero
                                  ? lang === 'mn'
                                    ? 'Нүүр (Hero)'
                                    : 'Hero Card'
                                  : lang === 'mn'
                                    ? 'Статистик хэсэг'
                                    : 'Impact Grid'}
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => openEditStat(s)}
                                  title={t.admin.edit}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">{t.admin.edit}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteTarget({
                                      label: `${s.value} — ${pickLang(lang, s.labelMn, s.labelEn)}`,
                                      onConfirm: () => deleteStat(s.id),
                                    })
                                  }
                                  title={t.admin.delete}
                                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer ml-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: UNIFIED ABOUT US & FAQ */}
          {activeTab === 'about' && (
            <div className="space-y-5">
              <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-black/[0.08] w-full sm:w-fit">
                <button
                  type="button"
                  onClick={() => setAboutSubTab('about')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    aboutSubTab === 'about'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'mn' ? 'Бидний тухай' : 'About Us'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAboutSubTab('faqs')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    aboutSubTab === 'faqs'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.admin.tabs.faqs} ({faqs.length})
                  </span>
                </button>
              </div>

              {aboutSubTab === 'about' ? <AdminAboutManager /> : <AdminFaqManager />}
            </div>
          )}

          {/* TAB: INBOX (MESSAGES, VOLUNTEERS, SUBSCRIBERS + EXCEL .XLS EXPORT) */}
          {activeTab === 'inbox' && (
            <AdminInboxManager
              activeSubTab={inboxSubTab}
              onSubTabChange={setInboxSubTab}
              onConfirmDelete={setConfirmDeleteTarget}
            />
          )}

          {/* TAB: ENGAGEMENT ANALYTICS */}
          {activeTab === 'analytics' && <AdminEngagementAnalytics />}

          {/* TAB: DYNAMIC QR STUDIO */}
          {activeTab === 'qr' && <AdminQrManager onConfirmDelete={setConfirmDeleteTarget} />}

          {/* TAB: DESIGN STUDIO */}
          {activeTab === 'design' && <AdminDesignStudio />}

          {/* TAB: SEO METADATA */}
          {activeTab === 'seo' && <AdminSeoMetadata />}

          {/* TAB: UNIFIED TEAM, TEMPLATE TRANSFER & SYSTEM TOOLS */}
          {activeTab === 'team' && (
            <div className="space-y-5">
              <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-black/[0.08] w-full sm:w-fit">
                <button
                  type="button"
                  onClick={() => setSystemSubTab('access')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    systemSubTab === 'access'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'mn' ? '1. Админ баг & Домэйн' : '1. Team & Domain'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSystemSubTab('transfer')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    systemSubTab === 'transfer'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {lang === 'mn' ? '2. Загвар Экспорт / Импорт' : '2. Template JSON'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSystemSubTab('tools')}
                  className={`flex-1 sm:flex-initial justify-center min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    systemSubTab === 'tools'
                      ? 'bg-[#1F2024] text-white'
                      : 'text-[#5F616A] hover:text-[#1F2024]'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'mn' ? '3. Нөөцлөх & Өгөгдөл' : '3. Backup & Tools'}</span>
                </button>
              </div>

              {systemSubTab === 'access' && <AdminDeployGuide />}
              {systemSubTab === 'transfer' && <AdminTemplateExport />}
              {systemSubTab === 'tools' && <AdminSystemTools />}
            </div>
          )}

          {/* TAB: WHITE-LABEL BRANDING & SETTINGS (ORGANIZED INTO 4 SUB-TABS) */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              {/* Settings Header + Sub-Tab Switcher */}
              <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-bold text-[#1F2024]">
                      {t.admin.tabs.settings}
                    </h2>
                    <p className="text-xs text-[#5F616A]">
                      {lang === 'mn'
                        ? 'Лого, өнгөний сэдэв, нүүр гарчиг болон холбоо барих мэдээллээ доорх 4 хэсгээр цэгцтэй тохируулна.'
                        : 'Configure your logo, colors, bilingual hero messaging, contact links, and GA4 across 4 clean sections.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#F7F8FA] border border-black/[0.07] w-full sm:w-auto">
                  {(
                    [
                      { id: 'brand', labelMn: '1. Лого ба Өнгө', labelEn: '1. Logo & Colors' },
                      { id: 'hero', labelMn: '2. Нэр ба Нүүр', labelEn: '2. Name & Hero' },
                      { id: 'contact', labelMn: '3. Холбоо & Сошиал', labelEn: '3. Contact & Social' },
                      { id: 'analytics', labelMn: '4. Google Analytics', labelEn: '4. Analytics (GA4)' },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSettingsSubTab(sub.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        settingsSubTab === sub.id
                          ? 'bg-[#1F2024] text-white'
                          : 'text-[#5F616A] hover:text-[#1F2024]'
                      }`}
                    >
                      {lang === 'mn' ? sub.labelMn : sub.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1: LOGO & COLORS */}
              {settingsSubTab === 'brand' && (
                <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-7">
                  {/* Organization Logo Uploader & URL */}
                  <div className="space-y-3.5 pb-6 border-b border-black/[0.06]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#1F2024]">
                          {lang === 'mn' ? 'Байгууллагын лого' : 'Organization Logo'}
                        </div>
                        <p className="text-xs text-[#5F616A] mt-0.5">
                          {lang === 'mn'
                            ? 'PNG, JPG, WebP файл хуулах эсвэл Google Drive / HTTPS зураг холбоно уу. Хоосон орхивол стандарт тэмдэг харагдана.'
                            : 'Upload a PNG, JPG, or WebP logo or paste an HTTPS image URL. Leave empty to use the default themed emblem.'}
                        </p>
                      </div>
                      {settingsForm.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setSettingsForm((p) => ({ ...p, logoUrl: '' }))}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.1] text-xs font-medium text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{lang === 'mn' ? 'Стандарт болгох' : 'Reset default'}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.07]">
                      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-black/[0.08] shrink-0 min-w-0 max-w-full">
                        <OrgLogoMark
                          logoUrl={settingsForm.logoUrl}
                          orgName={pickLang(lang, settingsForm.orgNameMn, settingsForm.orgNameEn)}
                          size="md"
                          primaryAccent={settingsForm.accentPrimary}
                          secondaryAccent={settingsForm.accentSecondary}
                        />
                        <span className="font-display text-sm font-bold text-[#1F2024] truncate max-w-[160px]">
                          {pickLang(lang, settingsForm.orgNameMn, settingsForm.orgNameEn)}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#1F2024]">
                              {lang === 'mn'
                                ? 'Google Drive / OneDrive / HTTPS лого линк (Spark багцад зөвлөнө)'
                                : 'Google Drive / OneDrive / HTTPS Logo Link (Recommended for Spark)'}
                            </span>
                            {(() => {
                              const info = detectCloudDriveProvider(settingsForm.logoUrl);
                              if (info.provider === 'empty') return null;
                              return (
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                    info.isExternalCloud
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : info.provider === 'data_uri'
                                        ? 'bg-amber-50 text-amber-700'
                                        : 'bg-black/[0.06] text-[#5F616A]'
                                  }`}
                                >
                                  {lang === 'mn' ? info.labelMn : info.labelEn}
                                  {info.provider === 'data_uri'
                                    ? ` · ${Math.round(settingsForm.logoUrl.length / 1024)}KB`
                                    : ''}
                                </span>
                              );
                            })()}
                          </div>
                          <input
                            type="text"
                            value={settingsForm.logoUrl.startsWith('data:') ? '' : settingsForm.logoUrl}
                            onChange={(e) =>
                              setSettingsForm((p) => ({ ...p, logoUrl: e.target.value }))
                            }
                            maxLength={500}
                            placeholder={
                              settingsForm.logoUrl.startsWith('data:')
                                ? lang === 'mn'
                                  ? 'Хуулсан лого бэлэн байна — дата хэмнэх бол Google Drive линкээр солино уу'
                                  : 'Inline logo active — paste a Google Drive link to save Firestore bandwidth'
                                : 'https://drive.google.com/file/d/.../view'
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/[0.12] text-xs font-mono"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-black/[0.12] text-[#1F2024] text-xs font-semibold hover:bg-[#FAFBFD] transition-colors cursor-pointer">
                            <Upload className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {logoUploading
                                ? lang === 'mn'
                                  ? 'Ачаалж байна...'
                                  : 'Processing...'
                                : lang === 'mn'
                                  ? 'Эсвэл жижиг файл хуулах (<60KB)'
                                  : 'Or upload tiny file (<60KB)'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleLogoFileUpload}
                              disabled={logoUploading}
                              className="sr-only"
                            />
                          </label>
                          <span className="text-[11px] text-[#5F616A]">
                            {lang === 'mn'
                              ? 'Google Drive дээр "Anyone with the link" болгоод хуулна уу.'
                              : 'Share on Google Drive as "Anyone with the link".'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Color presets & pickers */}
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm font-bold text-[#1F2024]">
                        {lang === 'mn' ? 'Брэндийн өнгөний загвар' : 'Brand Accent Palette'}
                      </div>
                      <p className="text-xs text-[#5F616A] mt-0.5">
                        {lang === 'mn'
                          ? 'Бэлэн хослолоос сонгох эсвэл доорх өнгө сонгогчоор өөрийн байгууллагын өнгийг тааруулна уу.'
                          : 'Choose a curated color preset or fine-tune your custom primary and secondary colors.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {ACCENT_PRESETS.map((preset) => {
                        const isSelected =
                          settingsForm.accentPrimary.toLowerCase() === preset.accentPrimary.toLowerCase() &&
                          settingsForm.accentSecondary.toLowerCase() === preset.accentSecondary.toLowerCase();
                        return (
                          <button
                            key={preset.nameEn}
                            type="button"
                            onClick={() =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                accentPrimary: preset.accentPrimary,
                                accentSecondary: preset.accentSecondary,
                              }))
                            }
                            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                              isSelected
                                ? 'border-[#1F2024] bg-[#F7F8FA]'
                                : 'border-black/[0.1] hover:border-black/30'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                              style={{ backgroundColor: preset.accentPrimary }}
                            />
                            <span
                              className="w-5 h-5 rounded-full shrink-0 border border-black/10 -ml-3"
                              style={{ backgroundColor: preset.accentSecondary }}
                            />
                            <span className="text-xs font-medium text-[#1F2024] truncate">
                              {pickLang(lang, preset.nameMn, preset.nameEn)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F8FA] border border-black/[0.06]">
                        <input
                          type="color"
                          value={settingsForm.accentPrimary}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, accentPrimary: e.target.value }))
                          }
                          className="w-10 h-10 rounded-lg border border-black/10 cursor-pointer shrink-0"
                        />
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-[#5F616A]">
                            {lang === 'mn' ? 'Гол онцлох өнгө (Товч, эхний үг)' : 'Primary Accent (Hex)'}
                          </label>
                          <input
                            type="text"
                            value={settingsForm.accentPrimary}
                            onChange={(e) =>
                              setSettingsForm((p) => ({ ...p, accentPrimary: e.target.value }))
                            }
                            className="w-full px-3 py-1.5 mt-1 rounded-lg bg-white border border-black/[0.1] font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F8FA] border border-black/[0.06]">
                        <input
                          type="color"
                          value={settingsForm.accentSecondary}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, accentSecondary: e.target.value }))
                          }
                          className="w-10 h-10 rounded-lg border border-black/10 cursor-pointer shrink-0"
                        />
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-[#5F616A]">
                            {lang === 'mn' ? 'Хоёрдогч өнгө (Чиглэл, хоёр дахь үг)' : 'Secondary Accent (Hex)'}
                          </label>
                          <input
                            type="text"
                            value={settingsForm.accentSecondary}
                            onChange={(e) =>
                              setSettingsForm((p) => ({ ...p, accentSecondary: e.target.value }))
                            }
                            className="w-full px-3 py-1.5 mt-1 rounded-lg bg-white border border-black/[0.1] font-mono text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: ORGANIZATION NAME & HERO HEADLINE */}
              {settingsSubTab === 'hero' && (
                <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-6">
                  {/* Live Hero Headline Preview */}
                  <div className="p-5 rounded-2xl bg-[#1F2024] text-white space-y-2">
                    <div className="text-[11px] text-white/60">
                      {lang === 'mn'
                        ? 'Нүүр хуудасны гарчиг харагдах байдал (Шууд урьдчилан харах)'
                        : 'Live Hero Headline Preview'}
                    </div>
                    <div className="font-display text-xl sm:text-2xl font-bold leading-snug">
                      <span>{lang === 'mn' ? settingsForm.heroPrefixMn : settingsForm.heroPrefixEn} </span>
                      <span
                        style={{
                          backgroundColor: settingsForm.accentPrimary,
                          color: '#1F2024',
                        }}
                        className="px-2 py-0.5 rounded-lg inline-block"
                      >
                        {lang === 'mn' ? settingsForm.heroAccentPrimaryMn : settingsForm.heroAccentPrimaryEn}
                      </span>{' '}
                      <span>{lang === 'mn' ? settingsForm.heroMiddleMn : settingsForm.heroMiddleEn} </span>
                      <span
                        style={{
                          backgroundColor: settingsForm.accentSecondary,
                          color: '#FFFFFF',
                        }}
                        className="px-2 py-0.5 rounded-lg inline-block"
                      >
                        {lang === 'mn'
                          ? settingsForm.heroAccentSecondaryMn
                          : settingsForm.heroAccentSecondaryEn}
                      </span>
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed max-w-2xl">
                      {lang === 'mn' ? settingsForm.heroSubtitleMn : settingsForm.heroSubtitleEn}
                    </p>
                  </div>

                  {/* Org Name & Tagline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Байгууллагын нэр (MN) *</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.orgNameMn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, orgNameMn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Organization Name (EN) *</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.orgNameEn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, orgNameEn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Товч уриа (MN) *</label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={settingsForm.taglineMn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, taglineMn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Tagline (EN) *</label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={settingsForm.taglineEn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, taglineEn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                  </div>

                  {/* Hero headline parts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-black/[0.06]">
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-[#1F2024]">Нүүр хуудасны гарчиг (Монгол)</div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">1. Эхлэл үг</label>
                        <input
                          type="text"
                          value={settingsForm.heroPrefixMn}
                          onChange={(e) => setSettingsForm((p) => ({ ...p, heroPrefixMn: e.target.value }))}
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">
                          2. Онцлох үг 1 (Гол өнгө)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.heroAccentPrimaryMn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroAccentPrimaryMn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">3. Дунд үг</label>
                        <input
                          type="text"
                          value={settingsForm.heroMiddleMn}
                          onChange={(e) => setSettingsForm((p) => ({ ...p, heroMiddleMn: e.target.value }))}
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">
                          4. Онцлох үг 2 (Хоёрдогч өнгө)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.heroAccentSecondaryMn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroAccentSecondaryMn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">Дэд тайлбар (MN)</label>
                        <textarea
                          rows={2}
                          value={settingsForm.heroSubtitleMn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroSubtitleMn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs font-bold text-[#1F2024]">Hero Headline (English)</div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">1. Prefix Words</label>
                        <input
                          type="text"
                          value={settingsForm.heroPrefixEn}
                          onChange={(e) => setSettingsForm((p) => ({ ...p, heroPrefixEn: e.target.value }))}
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">
                          2. Primary Accent Word
                        </label>
                        <input
                          type="text"
                          value={settingsForm.heroAccentPrimaryEn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroAccentPrimaryEn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">3. Middle Words</label>
                        <input
                          type="text"
                          value={settingsForm.heroMiddleEn}
                          onChange={(e) => setSettingsForm((p) => ({ ...p, heroMiddleEn: e.target.value }))}
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">
                          4. Secondary Accent Word
                        </label>
                        <input
                          type="text"
                          value={settingsForm.heroAccentSecondaryEn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroAccentSecondaryEn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-[#5F616A]">Hero Subtitle (EN)</label>
                        <textarea
                          rows={2}
                          value={settingsForm.heroSubtitleEn}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, heroSubtitleEn: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: CONTACT & SOCIAL LINKS */}
              {settingsSubTab === 'contact' && (
                <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#1F2024]">
                      {lang === 'mn' ? 'Шууд холбоо барих мэдээлэл' : 'Direct Contact Information'}
                    </h3>
                    <p className="text-xs text-[#5F616A]">
                      {lang === 'mn'
                        ? 'Вэбсайтын Холбоо барих хэсэг болон хөл хэсэгт харагдана.'
                        : 'Displayed in the public Contact card and Footer.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Contact Email *</label>
                      <input
                        type="email"
                        required
                        value={settingsForm.contactEmail}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, contactEmail: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Contact Phone *</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.contactPhone}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, contactPhone: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Хаяг (MN) *</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.addressMn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, addressMn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#1F2024]">Address (EN) *</label>
                      <input
                        type="text"
                        required
                        value={settingsForm.addressEn}
                        onChange={(e) => setSettingsForm((p) => ({ ...p, addressEn: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-3.5 pt-5 border-t border-black/[0.06]">
                    <div className="flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-[#5F616A]" />
                      <div>
                        <div className="text-sm font-bold text-[#1F2024]">
                          {lang === 'mn' ? 'Сошиал сувгууд ба вэб холбоос' : 'Social Media & Web Links'}
                        </div>
                        <p className="text-xs text-[#5F616A]">
                          {lang === 'mn'
                            ? 'Бөглөсөн холбоосууд холбоо барих хэсэг болон хөл хэсэгт харагдана. Хоосон талбар нуугдана.'
                            : 'Filled links appear in the Contact card and Footer. Leave unused channels blank to hide them.'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">Facebook</label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialFacebook}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialFacebook: e.target.value }))
                          }
                          placeholder="https://facebook.com/your-org"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">Instagram</label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialInstagram}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialInstagram: e.target.value }))
                          }
                          placeholder="https://instagram.com/your-org"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">X (Twitter)</label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialX}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialX: e.target.value }))
                          }
                          placeholder="https://x.com/your-org"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">LinkedIn</label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialLinkedin}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialLinkedin: e.target.value }))
                          }
                          placeholder="https://linkedin.com/company/your-org"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">YouTube</label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialYoutube}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialYoutube: e.target.value }))
                          }
                          placeholder="https://youtube.com/@your-org"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#1F2024]">
                          {lang === 'mn' ? 'Бусад вэб / Портал' : 'External Website / Portal'}
                        </label>
                        <input
                          type="text"
                          maxLength={300}
                          value={settingsForm.socialWebsite}
                          onChange={(e) =>
                            setSettingsForm((p) => ({ ...p, socialWebsite: e.target.value }))
                          }
                          placeholder="https://your-org.mn"
                          className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: GOOGLE ANALYTICS 4 & SPARK QUOTA SAVER */}
              {settingsSubTab === 'analytics' && (
                <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-5">
                  <div className="flex items-start gap-2.5">
                    <Zap className="w-4 h-4 text-[#5F616A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-[#1F2024]">
                        {lang === 'mn'
                          ? 'Google Analytics 4 (GA4) ба Spark Дата Хэмнэлт (Код бичихгүй)'
                          : 'Google Analytics 4 (GA4) & Spark Quota Saver (No-Code)'}
                      </div>
                      <p className="text-xs text-[#5F616A] mt-0.5">
                        {lang === 'mn'
                          ? 'Байгууллагынхаа GA4 Measurement ID-г энд оруулснаар код өөрчлөхгүйгээр шууд хандалт хэмжинэ. Spark багц дээр Firestore бичилт хэмнэх бол доорх товчийг унтраана уу.'
                          : 'Paste your organization GA4 Measurement ID here—no code or .env files needed. Turn off Firestore click logging below to achieve 0 daily analytics writes on Spark.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-[#1F2024]">
                          GA4 Measurement ID
                        </label>
                        {settingsForm.gaMeasurementId.trim() && (
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                              SAFE_GA_ID_REGEX.test(settingsForm.gaMeasurementId.trim().toUpperCase())
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {SAFE_GA_ID_REGEX.test(settingsForm.gaMeasurementId.trim().toUpperCase())
                              ? lang === 'mn'
                                ? 'Зөв формат (GA4 бэлэн)'
                                : 'Valid GA4 ID'
                              : lang === 'mn'
                                ? 'G-XXXXXXXXXX форматтай байна'
                                : 'Format: G-XXXXXXXXXX'}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={20}
                        value={settingsForm.gaMeasurementId}
                        onChange={(e) =>
                          setSettingsForm((p) => ({
                            ...p,
                            gaMeasurementId: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="G-XXXXXXXXXX"
                        className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono"
                      />
                      <p className="text-[11px] text-[#7C7E88]">
                        {lang === 'mn'
                          ? 'Google Analytics → Admin → Data Streams → Measurement ID хэсгээс хуулна.'
                          : 'Find in Google Analytics → Admin → Data Streams → Measurement ID.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.07] flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-[#1F2024]">
                          {lang === 'mn'
                            ? 'Дотоод аналитик бүртгэл (Firestore)'
                            : 'Built-in Firestore Click Telemetry'}
                        </div>
                        <p className="text-[11px] text-[#5F616A] leading-relaxed">
                          {settingsForm.firestoreAnalyticsEnabled
                            ? lang === 'mn'
                              ? 'Идэвхтэй: Товч даралтууд Админы "Оролцооны аналитик" цэсэнд харагдана.'
                              : 'Active: Button interactions appear live in the Admin Engagement Analytics tab.'
                            : lang === 'mn'
                              ? 'Spark Хэмнэлтийн горим: Firestore бичилт 0 болсон (бүх үйлдэл үнэгүй GA4 рүү дамжина).'
                              : 'Spark Saver ON: 0 Firestore analytics writes (all events still sent free to GA4).'}
                        </p>
                      </div>
                      <label className="inline-flex items-center cursor-pointer shrink-0 pt-0.5">
                        <input
                          type="checkbox"
                          checked={settingsForm.firestoreAnalyticsEnabled}
                          onChange={(e) =>
                            setSettingsForm((p) => ({
                              ...p,
                              firestoreAnalyticsEnabled: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-[#3B3B40] cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Persistent Sticky Save Bar */}
              <div className="sticky bottom-4 z-10 bg-white/95 backdrop-blur-xs rounded-2xl border border-black/[0.1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="text-xs font-medium text-[#5F616A]">
                  {isSettingsDirty ? (
                    <span className="text-amber-700 font-semibold">
                      {lang === 'mn'
                        ? 'Хадгалаагүй өөрчлөлт байна — доорх товчоор баталгаажуулна уу.'
                        : 'You have unsaved changes — click Save to publish.'}
                    </span>
                  ) : (
                    <span className="text-emerald-700">
                      {lang === 'mn'
                        ? 'Бүх брэндийн тохиргоо хадгалагдсан.'
                        : 'All brand settings are saved.'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isSettingsDirty && (
                    <button
                      type="button"
                      onClick={handleResetUnsavedSettings}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] border border-black/[0.1] hover:bg-[#F7F8FA] cursor-pointer"
                    >
                      {lang === 'mn' ? 'Буцаах' : 'Discard'}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="px-6 py-2.5 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {saving
                      ? lang === 'mn'
                        ? 'Хадгалж байна...'
                        : 'Saving...'
                      : t.admin.save}
                  </button>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* PROJECT MODAL */}
      {projectModalOpen && (
        <ModalShell
          title={
            editingProject
              ? lang === 'mn'
                ? 'Төсөл засах'
                : 'Edit Project'
              : lang === 'mn'
                ? 'Шинэ төсөл нэмэх'
                : 'Add Project'
          }
          onClose={() => setProjectModalOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                await saveProject(projectForm, editingProject?.id);
                setProjectModalOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Төслийн нэр (MN) *' : 'Project Title (MN) *'}
                </label>
                <input
                  required
                  placeholder="Төслийн нэр (MN)"
                  value={projectForm.titleMn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, titleMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Төслийн нэр (EN) *' : 'Project Title (EN) *'}
                </label>
                <input
                  required
                  placeholder="Project Title (EN)"
                  value={projectForm.titleEn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Ангилал' : 'Category'}
                </label>
                <select
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm((p) => ({ ...p, category: e.target.value as ProjectCategory }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="education">{t.projects.categories.education}</option>
                  <option value="health">{t.projects.categories.health}</option>
                  <option value="environment">{t.projects.categories.environment}</option>
                  <option value="community">{t.projects.categories.community}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Хэрэгжилтийн төлөв' : 'Project Status'}
                </label>
                <select
                  value={projectForm.status}
                  onChange={(e) =>
                    setProjectForm((p) => ({ ...p, status: e.target.value as ProjectStatus }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="active">{t.projects.statuses.active}</option>
                  <option value="completed">{t.projects.statuses.completed}</option>
                  <option value="upcoming">{t.projects.statuses.upcoming}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Байршил (MN) *' : 'Location (MN) *'}
                </label>
                <input
                  required
                  placeholder="Ж.нь: Улаанбаатар ба 6 аймаг"
                  value={projectForm.locationMn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, locationMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Байршил (EN) *' : 'Location (EN) *'}
                </label>
                <input
                  required
                  placeholder="e.g. Ulaanbaatar & 6 Provinces"
                  value={projectForm.locationEn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, locationEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Үр шим хүртэгчдийн тоо' : 'Beneficiaries Reached'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={projectForm.beneficiaries}
                  onChange={(e) =>
                    setProjectForm((p) => ({ ...p, beneficiaries: Number(e.target.value) }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                />
              </div>
              <CloudDriveUrlField
                mode="image"
                lang={lang}
                label={lang === 'mn' ? 'Төслийн зураг (Google Drive / Cloud Drive)' : 'Project Photo (Google Drive / Cloud Drive)'}
                value={projectForm.imageUrl}
                onChange={(next) => setProjectForm((p) => ({ ...p, imageUrl: next }))}
                presets={IMAGE_CHOICES}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч танилцуулга (MN) *' : 'Short Summary (MN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Карт дээр харагдах товч өгүүлбэр"
                  value={projectForm.summaryMn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, summaryMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч танилцуулга (EN) *' : 'Short Summary (EN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Card summary in English"
                  value={projectForm.summaryEn}
                  onChange={(e) => setProjectForm((p) => ({ ...p, summaryEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#5F616A]">
                {lang === 'mn' ? 'Дэлгэрэнгүй тайлбар (MN) *' : 'Full Description (MN) *'}
              </label>
              <textarea
                required
                rows={3}
                placeholder="Төслийн зорилго, үйл ажиллагаа, хүрсэн үр дүн..."
                value={projectForm.descriptionMn}
                onChange={(e) => setProjectForm((p) => ({ ...p, descriptionMn: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#5F616A]">
                {lang === 'mn' ? 'Дэлгэрэнгүй тайлбар (EN) *' : 'Full Description (EN) *'}
              </label>
              <textarea
                required
                rows={3}
                placeholder="Full description in English..."
                value={projectForm.descriptionEn}
                onChange={(e) => setProjectForm((p) => ({ ...p, descriptionEn: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
              />
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={projectForm.published}
                  onChange={(e) => setProjectForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#3B3B40]"
                />
                {lang === 'mn' ? 'Вэбсайт дээр нийтлэх' : t.admin.published}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (lang === 'mn' ? 'Хадгалж байна...' : 'Saving...') : t.admin.save}
                </button>
              </div>
            </div>
          </form>
        </ModalShell>
      )}

      {/* NEWS MODAL */}
      {newsModalOpen && (
        <ModalShell
          title={
            editingNews
              ? lang === 'mn'
                ? 'Мэдээ засах'
                : 'Edit Article'
              : lang === 'mn'
                ? 'Шинэ мэдээ нэмэх'
                : 'Add Article'
          }
          onClose={() => setNewsModalOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                await saveNews(newsForm, editingNews?.id);
                setNewsModalOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Мэдээний гарчиг (MN) *' : 'Headline (MN) *'}
                </label>
                <input
                  required
                  placeholder="Гарчиг (MN)"
                  value={newsForm.titleMn}
                  onChange={(e) => setNewsForm((p) => ({ ...p, titleMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Мэдээний гарчиг (EN) *' : 'Headline (EN) *'}
                </label>
                <input
                  required
                  placeholder="Headline (EN)"
                  value={newsForm.titleEn}
                  onChange={(e) => setNewsForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Төрөл' : 'Category'}
                </label>
                <select
                  value={newsForm.category}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, category: e.target.value as NewsCategory }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="news">{t.news.categories.news}</option>
                  <option value="story">{t.news.categories.story}</option>
                  <option value="event">{t.news.categories.event}</option>
                  <option value="press">{t.news.categories.press}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Зохиогч / Нийтэлсэн *' : 'Author *'}
                </label>
                <input
                  required
                  placeholder="Зохиогч / Багийн нэр"
                  value={newsForm.author}
                  onChange={(e) => setNewsForm((p) => ({ ...p, author: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Нийтлэгдсэн огноо *' : 'Published Date *'}
                </label>
                <input
                  type="date"
                  required
                  value={newsForm.publishedDate}
                  onChange={(e) => setNewsForm((p) => ({ ...p, publishedDate: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Унших хугацаа (минут)' : 'Read Time (minutes)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={newsForm.readMinutes}
                  onChange={(e) =>
                    setNewsForm((p) => ({ ...p, readMinutes: Number(e.target.value) || 4 }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <CloudDriveUrlField
              mode="image"
              lang={lang}
              label={lang === 'mn' ? 'Мэдээний зураг (Google Drive / Cloud Drive)' : 'Article Photo (Google Drive / Cloud Drive)'}
              value={newsForm.imageUrl}
              onChange={(next) => setNewsForm((p) => ({ ...p, imageUrl: next }))}
              presets={IMAGE_CHOICES}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч хураангуй (MN) *' : 'Excerpt (MN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Жагсаалтад харагдах хураангуй"
                  value={newsForm.excerptMn}
                  onChange={(e) => setNewsForm((p) => ({ ...p, excerptMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч хураангуй (EN) *' : 'Excerpt (EN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Short excerpt in English"
                  value={newsForm.excerptEn}
                  onChange={(e) => setNewsForm((p) => ({ ...p, excerptEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#5F616A]">
                {lang === 'mn' ? 'Нийтлэлийн бүтэн эх (MN) *' : 'Article Body (MN) *'}
              </label>
              <textarea
                required
                rows={4}
                placeholder="Мэдээ, нийтлэлийн үндсэн бичвэр..."
                value={newsForm.contentMn}
                onChange={(e) => setNewsForm((p) => ({ ...p, contentMn: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#5F616A]">
                {lang === 'mn' ? 'Нийтлэлийн бүтэн эх (EN) *' : 'Article Body (EN) *'}
              </label>
              <textarea
                required
                rows={4}
                placeholder="Full article body in English..."
                value={newsForm.contentEn}
                onChange={(e) => setNewsForm((p) => ({ ...p, contentEn: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
              />
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={newsForm.published}
                  onChange={(e) => setNewsForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#3B3B40]"
                />
                {lang === 'mn' ? 'Вэбсайт дээр нийтлэх' : t.admin.published}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewsModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (lang === 'mn' ? 'Хадгалж байна...' : 'Saving...') : t.admin.save}
                </button>
              </div>
            </div>
          </form>
        </ModalShell>
      )}

      {/* STAT MODAL */}
      {statModalOpen && (
        <ModalShell
          title={
            editingStat
              ? lang === 'mn'
                ? 'Үр нөлөөний тоо засах'
                : 'Edit Impact Stat'
              : lang === 'mn'
                ? 'Шинэ үр нөлөөний тоо нэмэх'
                : 'Add Impact Stat'
          }
          onClose={() => setStatModalOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                await saveStat(statForm, editingStat?.id);
                setStatModalOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Гол тоо / хувь *' : 'Metric Value *'}
                </label>
                <input
                  required
                  placeholder="Ж.нь: 68% эсвэл 12,400+"
                  value={statForm.value}
                  onChange={(e) => setStatForm((p) => ({ ...p, value: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Картын өнгө' : 'Card Theme'}
                </label>
                <select
                  value={statForm.variant}
                  onChange={(e) =>
                    setStatForm((p) => ({ ...p, variant: e.target.value as StatVariant }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="dark">{lang === 'mn' ? 'Хар саарал (Dark)' : 'Dark Charcoal'}</option>
                  <option value="lime">{lang === 'mn' ? 'Гол өнгө (Accent)' : 'Primary Accent'}</option>
                  <option value="lavender">{lang === 'mn' ? 'Цайвар карт (Light)' : 'Light Card'}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Дараалал' : 'Display Order'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={statForm.order}
                  onChange={(e) => setStatForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Үзүүлэлтийн нэр (MN) *' : 'Label (MN) *'}
                </label>
                <input
                  required
                  placeholder="Ж.нь: Оролцогч залуус"
                  value={statForm.labelMn}
                  onChange={(e) => setStatForm((p) => ({ ...p, labelMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Үзүүлэлтийн нэр (EN) *' : 'Label (EN) *'}
                </label>
                <input
                  required
                  placeholder="e.g. Youth Participants"
                  value={statForm.labelEn}
                  onChange={(e) => setStatForm((p) => ({ ...p, labelEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Хугацаа / Хүрээ (MN) *' : 'Timeframe (MN) *'}
                </label>
                <input
                  required
                  placeholder="Ж.нь: 2021–2025 он"
                  value={statForm.periodMn}
                  onChange={(e) => setStatForm((p) => ({ ...p, periodMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Хугацаа / Хүрээ (EN) *' : 'Timeframe (EN) *'}
                </label>
                <input
                  required
                  placeholder="e.g. 2021–2025"
                  value={statForm.periodEn}
                  onChange={(e) => setStatForm((p) => ({ ...p, periodEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Тайлбар (MN) *' : 'Description (MN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Богино тайлбар"
                  value={statForm.descriptionMn}
                  onChange={(e) => setStatForm((p) => ({ ...p, descriptionMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Тайлбар (EN) *' : 'Description (EN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Short description in English"
                  value={statForm.descriptionEn}
                  onChange={(e) => setStatForm((p) => ({ ...p, descriptionEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statForm.featuredInHero}
                    onChange={(e) =>
                      setStatForm((p) => ({ ...p, featuredInHero: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#3B3B40]"
                  />
                  {lang === 'mn' ? 'Эхний нүүрэнд онцлох' : 'Show in Hero Bento'}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statForm.published}
                    onChange={(e) => setStatForm((p) => ({ ...p, published: e.target.checked }))}
                    className="w-4 h-4 accent-[#3B3B40]"
                  />
                  {lang === 'mn' ? 'Нийтлэх' : t.admin.published}
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (lang === 'mn' ? 'Хадгалж байна...' : 'Saving...') : t.admin.save}
                </button>
              </div>
            </div>
          </form>
        </ModalShell>
      )}

      {/* PARTNER MODAL */}
      {partnerModalOpen && (
        <ModalShell
          title={
            editingPartner
              ? lang === 'mn'
                ? 'Хамтрагч байгууллага засах'
                : 'Edit Partner'
              : lang === 'mn'
                ? 'Шинэ хамтрагч нэмэх'
                : 'Add Partner'
          }
          onClose={() => setPartnerModalOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                await savePartner(partnerForm, editingPartner?.id);
                setPartnerModalOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Байгууллагын нэр (MN) *' : 'Partner Name (MN) *'}
                </label>
                <input
                  required
                  placeholder="Байгууллагын нэр (MN)"
                  value={partnerForm.nameMn}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, nameMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Байгууллагын нэр (EN) *' : 'Partner Name (EN) *'}
                </label>
                <input
                  required
                  placeholder="Partner Name (EN)"
                  value={partnerForm.nameEn}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, nameEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Төрөл' : 'Partner Type'}
                </label>
                <select
                  value={partnerForm.type}
                  onChange={(e) =>
                    setPartnerForm((p) => ({ ...p, type: e.target.value as PartnerType }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="international">{t.partners.types.international}</option>
                  <option value="cso">{t.partners.types.cso}</option>
                  <option value="government">{t.partners.types.government}</option>
                  <option value="private">{t.partners.types.private}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Товч үсэг *' : 'Monogram *'}
                  </label>
                  <input
                    required
                    maxLength={8}
                    placeholder="OEF"
                    value={partnerForm.logoMonogram}
                    onChange={(e) =>
                      setPartnerForm((p) => ({ ...p, logoMonogram: e.target.value.toUpperCase() }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-black/[0.12] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Хамтарсан он' : 'Since Year'}
                  </label>
                  <input
                    type="number"
                    min={1950}
                    max={2100}
                    value={partnerForm.sinceYear}
                    onChange={(e) =>
                      setPartnerForm((p) => ({ ...p, sinceYear: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-black/[0.12] text-sm font-mono tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-[#5F616A]">
                {lang === 'mn' ? 'Вэбсайт (URL)' : 'Website URL'}
              </label>
              <input
                type="url"
                placeholder="https://example.org"
                value={partnerForm.website}
                onChange={(e) => setPartnerForm((p) => ({ ...p, website: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Хамтын ажиллагаа (MN) *' : 'Description (MN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Ямар чиглэлээр хамтран ажилладаг"
                  value={partnerForm.descriptionMn}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, descriptionMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Хамтын ажиллагаа (EN) *' : 'Description (EN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Partnership description in English"
                  value={partnerForm.descriptionEn}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, descriptionEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={partnerForm.published}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#3B3B40]"
                />
                {lang === 'mn' ? 'Вэбсайт дээр харуулах' : t.admin.published}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (lang === 'mn' ? 'Хадгалж байна...' : 'Saving...') : t.admin.save}
                </button>
              </div>
            </div>
          </form>
        </ModalShell>
      )}

      {/* REPORT MODAL */}
      {reportModalOpen && (
        <ModalShell
          title={
            editingReport
              ? lang === 'mn'
                ? 'Тайлан засах'
                : 'Edit Report'
              : lang === 'mn'
                ? 'Шинэ тайлан нэмэх'
                : 'Add Report'
          }
          onClose={() => setReportModalOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                await saveReport(reportForm, editingReport?.id);
                setReportModalOpen(false);
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Тайлангийн нэр (MN) *' : 'Report Title (MN) *'}
                </label>
                <input
                  required
                  placeholder="Тайлангийн нэр (MN)"
                  value={reportForm.titleMn}
                  onChange={(e) => setReportForm((p) => ({ ...p, titleMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Тайлангийн нэр (EN) *' : 'Report Title (EN) *'}
                </label>
                <input
                  required
                  placeholder="Report Title (EN)"
                  value={reportForm.titleEn}
                  onChange={(e) => setReportForm((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Тайлангийн төрөл' : 'Report Type'}
                </label>
                <select
                  value={reportForm.reportType}
                  onChange={(e) =>
                    setReportForm((p) => ({ ...p, reportType: e.target.value as ReportType }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                >
                  <option value="annual">{t.reports.types.annual}</option>
                  <option value="research">{t.reports.types.research}</option>
                  <option value="policy">{t.reports.types.policy}</option>
                  <option value="financial">{t.reports.types.financial}</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Он' : 'Year'}
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2100}
                    value={reportForm.year}
                    onChange={(e) => setReportForm((p) => ({ ...p, year: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-black/[0.12] text-xs font-mono tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Хуудас' : 'Pages'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={reportForm.pages}
                    onChange={(e) => setReportForm((p) => ({ ...p, pages: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-black/[0.12] text-xs font-mono tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Хэмжээ *' : 'File Size *'}
                  </label>
                  <input
                    required
                    placeholder="2.4 MB"
                    value={reportForm.fileSize}
                    onChange={(e) => setReportForm((p) => ({ ...p, fileSize: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-black/[0.12] text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <CloudDriveUrlField
              mode="file"
              lang={lang}
              label={
                lang === 'mn'
                  ? 'Тайлан татах линк (Google Drive / OneDrive / Dropbox / PDF)'
                  : 'Downloadable File Link (Google Drive / OneDrive / Dropbox / PDF)'
              }
              value={reportForm.downloadUrl}
              onChange={(next) => setReportForm((p) => ({ ...p, downloadUrl: next }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч агуулга (MN) *' : 'Summary (MN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Тайлангийн товч танилцуулга"
                  value={reportForm.summaryMn}
                  onChange={(e) => setReportForm((p) => ({ ...p, summaryMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Товч агуулга (EN) *' : 'Summary (EN) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Summary in English"
                  value={reportForm.summaryEn}
                  onChange={(e) => setReportForm((p) => ({ ...p, summaryEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Гол дүгнэлтүүд (MN)' : 'Key Highlights (MN)'}
                </label>
                <textarea
                  rows={2}
                  placeholder="Гол тоо баримт, дүгнэлт"
                  value={reportForm.highlightsMn}
                  onChange={(e) => setReportForm((p) => ({ ...p, highlightsMn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#5F616A]">
                  {lang === 'mn' ? 'Гол дүгнэлтүүд (EN)' : 'Key Highlights (EN)'}
                </label>
                <textarea
                  rows={2}
                  placeholder="Key highlights in English"
                  value={reportForm.highlightsEn}
                  onChange={(e) => setReportForm((p) => ({ ...p, highlightsEn: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F2024] cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={reportForm.published}
                  onChange={(e) => setReportForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 accent-[#3B3B40]"
                />
                {lang === 'mn' ? 'Вэбсайт дээр нийтлэх' : t.admin.published}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] hover:bg-[#F7F8FA] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (lang === 'mn' ? 'Хадгалж байна...' : 'Saving...') : t.admin.save}
                </button>
              </div>
            </div>
          </form>
        </ModalShell>
      )}

      {/* DELETE CONFIRMATION MODAL (No window.confirm!) */}
      {confirmDeleteTarget && (
        <ModalShell
          title={t.admin.delete}
          onClose={() => setConfirmDeleteTarget(null)}
        >
          <div className="space-y-4">
            <p className="text-sm text-[#5F616A]">{t.admin.confirmDelete}</p>
            <p className="text-sm font-semibold text-[#1F2024]">{confirmDeleteTarget.label}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteTarget(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] cursor-pointer"
              >
                {t.admin.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDeleteTarget.onConfirm;
                  setConfirmDeleteTarget(null);
                  await fn();
                }}
                className="px-5 py-2 rounded-full text-xs font-bold bg-red-600 text-white cursor-pointer"
              >
                {t.admin.delete}
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
};

const ModalShell: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 border border-black/10"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-[#1F2024]">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-[#F7F8FA] flex items-center justify-center text-[#1F2024] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      {children}
    </div>
  </div>
);
