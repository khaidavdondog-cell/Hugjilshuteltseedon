import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { CURATED_IMAGES } from '../data/defaultData';
import {
  sanitizeGoogleSiteVerification,
  type Language,
  type SiteSeo,
  type TwitterCardType,
} from '../types';
import { detectCloudDriveProvider, resolveCloudImageUrl } from '../utils/cloudDrive';

const OG_IMAGE_GALLERY = [
  { labelMn: 'Сургалтын төв', labelEn: 'Education Hub', url: CURATED_IMAGES.ruralEducation },
  { labelMn: 'Эрүүл мэндийн үзлэг', labelEn: 'Mobile Health', url: CURATED_IMAGES.mobileHealth },
  { labelMn: 'Ойжуулалт', labelEn: 'Green Steppe', url: CURATED_IMAGES.environmentTree },
  { labelMn: 'Эрүүл мэнд хөрөг', labelEn: 'Health Portrait', url: CURATED_IMAGES.healthPortrait },
  { labelMn: 'Боловсрол хөрөг', labelEn: 'Education Portrait', url: CURATED_IMAGES.educationPortrait },
];

function LengthBadge({
  current,
  idealMin,
  idealMax,
  hardMax,
  lang,
}: {
  current: number;
  idealMin: number;
  idealMax: number;
  hardMax: number;
  lang: Language;
}) {
  const isOptimal = current >= idealMin && current <= idealMax;
  const isLong = current > idealMax;
  const tone = isOptimal
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : isLong
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-[#F7F8FA] text-[#5F616A] border-black/[0.08]';

  const hint = isOptimal
    ? lang === 'mn'
      ? 'Тохиромжтой'
      : 'Optimal'
    : isLong
      ? lang === 'mn'
        ? 'Хайлтад таслагдаж магадгүй'
        : 'May truncate'
      : lang === 'mn'
        ? `${idealMin}–${idealMax} тэмдэгт зөвлөнө`
        : `Aim ${idealMin}–${idealMax}`;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium ${tone}`}
    >
      <span className="font-mono tabular-nums">
        {current}/{hardMax}
      </span>
      <span className="opacity-80">· {hint}</span>
    </span>
  );
}

export const AdminSeoMetadata: React.FC = () => {
  const { lang, siteSeo, siteSettings, saveSiteSeo, resetSiteSeo, pushToast } = useAppData();

  const [form, setForm] = useState<Omit<SiteSeo, 'updatedAt'>>({
    siteTitleMn: siteSeo.siteTitleMn,
    siteTitleEn: siteSeo.siteTitleEn,
    metaDescriptionMn: siteSeo.metaDescriptionMn,
    metaDescriptionEn: siteSeo.metaDescriptionEn,
    ogSiteName: siteSeo.ogSiteName,
    ogImageUrl: siteSeo.ogImageUrl,
    ogImageAltMn: siteSeo.ogImageAltMn,
    ogImageAltEn: siteSeo.ogImageAltEn,
    twitterCard: siteSeo.twitterCard,
    twitterHandle: siteSeo.twitterHandle,
    keywords: siteSeo.keywords,
    canonicalUrl: siteSeo.canonicalUrl,
    googleSiteVerification: siteSeo.googleSiteVerification || '',
  });

  const [previewLang, setPreviewLang] = useState<Language>(lang);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showMetaCode, setShowMetaCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedVerificationTag, setCopiedVerificationTag] = useState(false);

  useEffect(() => {
    setForm({
      siteTitleMn: siteSeo.siteTitleMn,
      siteTitleEn: siteSeo.siteTitleEn,
      metaDescriptionMn: siteSeo.metaDescriptionMn,
      metaDescriptionEn: siteSeo.metaDescriptionEn,
      ogSiteName: siteSeo.ogSiteName,
      ogImageUrl: siteSeo.ogImageUrl || '',
      ogImageAltMn: siteSeo.ogImageAltMn || '',
      ogImageAltEn: siteSeo.ogImageAltEn || '',
      twitterCard: siteSeo.twitterCard || 'summary_large_image',
      twitterHandle: siteSeo.twitterHandle || '',
      keywords: siteSeo.keywords || '',
      canonicalUrl: siteSeo.canonicalUrl || '',
      googleSiteVerification: siteSeo.googleSiteVerification || '',
    });
  }, [siteSeo]);

  const handleOgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    if (file.size > 6 * 1024 * 1024) {
      pushToast(
        lang === 'mn' ? 'Зургийн хэмжээ 6MB-аас бага байх ёстой.' : 'Image must be under 6MB.',
        'error'
      );
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          // Center-crop / scale cleanly into standard 1200x630 OpenGraph ratio
          const targetW = 1200;
          const targetH = 630;
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');

          const srcRatio = img.width / img.height;
          const targetRatio = targetW / targetH;
          let sx = 0;
          let sy = 0;
          let sw = img.width;
          let sh = img.height;

          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / targetRatio;
            sy = (img.height - sh) / 2;
          }

          ctx.fillStyle = '#1F2024';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

          // Try WebP first, then progressive JPEG qualities to stay safely under 210KB
          let dataUrl = canvas.toDataURL('image/webp', 0.82);
          if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 210000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          }
          if (dataUrl.length > 210000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.68);
          }
          if (dataUrl.length > 210000) {
            // Downscale to 960x504 if image has very high visual entropy
            canvas.width = 960;
            canvas.height = 504;
            const ctx2 = canvas.getContext('2d');
            if (ctx2) {
              ctx2.fillStyle = '#1F2024';
              ctx2.fillRect(0, 0, 960, 504);
              ctx2.drawImage(img, sx, sy, sw, sh, 0, 0, 960, 504);
              dataUrl = canvas.toDataURL('image/jpeg', 0.72);
            }
          }

          if (dataUrl.length > 220000) {
            pushToast(
              lang === 'mn'
                ? 'Зураг шахагдсан ч хэт том байна. Гаднын HTTPS зургийн линк ашиглана уу.'
                : 'Compressed image is still too large. Please paste a hosted HTTPS image URL instead.',
              'error'
            );
            return;
          }

          setForm((prev) => ({ ...prev, ogImageUrl: dataUrl }));
          pushToast(
            lang === 'mn'
              ? 'OpenGraph зураг (1200×630) бэлэн боллоо. Хадгалах товч дарж баталгаажуулна уу.'
              : 'OpenGraph image (1200×630) ready. Click Save to publish.',
            'info'
          );
        } catch {
          pushToast(
            lang === 'mn' ? 'Зургийг боловсруулахад алдаа гарлаа.' : 'Failed to process image.',
            'error'
          );
        } finally {
          setUploadingImage(false);
        }
      };
      img.onerror = () => {
        setUploadingImage(false);
        pushToast(
          lang === 'mn' ? 'Зургийн файл уншигдсангүй.' : 'Could not read image file.',
          'error'
        );
      };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => {
      setUploadingImage(false);
      pushToast(
        lang === 'mn' ? 'Файл уншихад алдаа гарлаа.' : 'Could not read file.',
        'error'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSeo(form);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetSiteSeo();
    } finally {
      setResetting(false);
    }
  };

  const handleAutofillFromBrand = () => {
    setForm((prev) => ({
      ...prev,
      siteTitleMn: `${siteSettings.orgNameMn} — ${siteSettings.taglineMn}`.slice(0, 120),
      siteTitleEn: `${siteSettings.orgNameEn} — ${siteSettings.taglineEn}`.slice(0, 120),
      metaDescriptionMn: siteSettings.heroSubtitleMn.slice(0, 320),
      metaDescriptionEn: siteSettings.heroSubtitleEn.slice(0, 320),
      ogSiteName: siteSettings.orgNameEn || siteSettings.orgNameMn,
      ogImageAltMn: `${siteSettings.orgNameMn} — ${siteSettings.taglineMn}`.slice(0, 160),
      ogImageAltEn: `${siteSettings.orgNameEn} — ${siteSettings.taglineEn}`.slice(0, 160),
    }));
    pushToast(
      lang === 'mn'
        ? 'Байгууллагын брэнд мэдээллээс SEO талбаруудыг дүүргэлээ.'
        : 'Filled SEO fields from your Brand & Settings.',
      'info'
    );
  };

  const previewTitle =
    (previewLang === 'mn' ? form.siteTitleMn : form.siteTitleEn).trim() ||
    (previewLang === 'mn' ? siteSettings.orgNameMn : siteSettings.orgNameEn);

  const previewDescription =
    (previewLang === 'mn' ? form.metaDescriptionMn : form.metaDescriptionEn).trim() ||
    (previewLang === 'mn' ? siteSettings.taglineMn : siteSettings.taglineEn);

  const previewImageAlt =
    (previewLang === 'mn' ? form.ogImageAltMn : form.ogImageAltEn).trim() || previewTitle;

  const displayUrl = useMemo(() => {
    const raw =
      form.canonicalUrl.trim() ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://civicpulse.mn');
    try {
      const parsed = new URL(raw);
      return {
        full: raw,
        host: parsed.hostname.replace(/^www\./, ''),
        breadcrumb: `${parsed.hostname}${parsed.pathname === '/' ? '' : parsed.pathname}`,
      };
    } catch {
      return {
        full: raw,
        host: 'civicpulse.mn',
        breadcrumb: 'civicpulse.mn',
      };
    }
  }, [form.canonicalUrl]);

  const cleanGoogleVerification = useMemo(
    () => sanitizeGoogleSiteVerification(form.googleSiteVerification || ''),
    [form.googleSiteVerification]
  );

  const hasGaConnected = Boolean((siteSettings.gaMeasurementId || '').trim());
  const hasSocialLinks = Boolean(
    [
      siteSettings.socialFacebook,
      siteSettings.socialInstagram,
      siteSettings.socialLinkedin,
      siteSettings.socialYoutube,
      siteSettings.socialX,
    ].some((u) => /^https?:\/\//i.test((u || '').trim()))
  );

  const generatedMetaSnippet = useMemo(() => {
    const ogImg = form.ogImageUrl.startsWith('data:')
      ? '[embedded-uploaded-og-image-1200x630]'
      : form.ogImageUrl || `${displayUrl.full}/og-image.jpg`;
    const lines = [
      `<title>${previewTitle}</title>`,
      `<meta name="description" content="${previewDescription}" />`,
      form.keywords.trim() ? `<meta name="keywords" content="${form.keywords.trim()}" />` : null,
      cleanGoogleVerification
        ? `<meta name="google-site-verification" content="${cleanGoogleVerification}" />`
        : null,
      `<link rel="canonical" href="${displayUrl.full}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${form.ogSiteName || siteSettings.orgNameEn}" />`,
      `<meta property="og:title" content="${previewTitle}" />`,
      `<meta property="og:description" content="${previewDescription}" />`,
      `<meta property="og:url" content="${displayUrl.full}" />`,
      form.ogImageUrl ? `<meta property="og:image" content="${ogImg}" />` : null,
      form.ogImageUrl ? `<meta property="og:image:alt" content="${previewImageAlt}" />` : null,
      `<meta name="twitter:card" content="${form.twitterCard}" />`,
      `<meta name="twitter:title" content="${previewTitle}" />`,
      `<meta name="twitter:description" content="${previewDescription}" />`,
      form.ogImageUrl ? `<meta name="twitter:image" content="${ogImg}" />` : null,
      form.twitterHandle.trim()
        ? `<meta name="twitter:site" content="${form.twitterHandle.trim()}" />`
        : null,
    ].filter(Boolean);
    return lines.join('\n');
  }, [
    cleanGoogleVerification,
    displayUrl.full,
    form.keywords,
    form.ogImageUrl,
    form.ogSiteName,
    form.twitterCard,
    form.twitterHandle,
    previewDescription,
    previewImageAlt,
    previewTitle,
    siteSettings.orgNameEn,
  ]);

  const handleDownloadSitemap = () => {
    const baseUrl = displayUrl.full.replace(/\/+$/, '');
    const today = new Date().toISOString().slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${baseUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
    pushToast(
      lang === 'mn'
        ? 'sitemap.xml татагдлаа. Vercel/GitHub-ийн public/ хавтаст байршуулж ашиглана уу.'
        : 'Downloaded sitemap.xml! Place it in your public/ folder if hosting on Vercel.',
      'success'
    );
  };

  const handleCopyVerificationTag = async () => {
    if (!cleanGoogleVerification) return;
    try {
      await navigator.clipboard.writeText(
        `<meta name="google-site-verification" content="${cleanGoogleVerification}" />`
      );
      setCopiedVerificationTag(true);
      window.setTimeout(() => setCopiedVerificationTag(false), 2000);
      pushToast(
        lang === 'mn' ? 'Баталгаажуулах <meta> таг хуулагдлаа.' : 'Verification <meta> tag copied.',
        'success'
      );
    } catch {
      pushToast(
        lang === 'mn' ? 'Хуулахад алдаа гарлаа.' : 'Could not copy to clipboard.',
        'error'
      );
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(generatedMetaSnippet);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      pushToast(
        lang === 'mn' ? 'Хуулахад алдаа гарлаа.' : 'Could not copy to clipboard.',
        'error'
      );
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Action Bar */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#5F616A]">
            <Globe className="w-3.5 h-3.5" />
            <span>SEO · OpenGraph · Twitter Cards · Schema.org</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2024]">
            {lang === 'mn' ? 'SEO ба Сошиал Мета Өгөгдөл' : 'SEO & Social Metadata'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5F616A] max-w-2xl">
            {lang === 'mn'
              ? 'Google хайлтын илэрц болон Facebook, X, LinkedIn, Messenger дээр линк хуваалцахад харагдах гарчиг, тайлбар, OpenGraph зургийг эндээс удирдана.'
              : 'Configure your site title, meta description, and OpenGraph social share image for Google search snippets and rich link previews on Facebook, X, LinkedIn, and Slack.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAutofillFromBrand}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-black/[0.1] bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] hover:bg-[#ECEEF2] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'mn' ? 'Брэндээс бөглөх' : 'Sync from Brand'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-black/[0.1] text-xs font-semibold text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'mn' ? 'Анхны утга' : 'Reset'}</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)',
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold hover:brightness-95 transition-all cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? lang === 'mn'
                  ? 'Хадгалж байна...'
                  : 'Saving...'
                : lang === 'mn'
                  ? 'SEO хадгалах'
                  : 'Save SEO Metadata'}
            </span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace: Left Form / Right Live Social & Search Previews */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Metadata Form */}
        <div className="xl:col-span-7 space-y-6">
          {/* Card 1: Page Titles & Meta Descriptions */}
          <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-black/[0.06]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center text-[#1F2024]">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Вэбсайтын гарчиг ба Мета тайлбар' : 'Site Title & Meta Description'}
                </h3>
                <p className="text-xs text-[#5F616A]">
                  {lang === 'mn'
                    ? 'Гарчиг 30–60 тэмдэгт, тайлбар 120–160 тэмдэгт байх нь хайлтын системд хамгийн тохиромжтой.'
                    : 'Keep titles within 30–60 characters and descriptions within 120–160 characters for crisp search snippets.'}
                </p>
              </div>
            </div>

            {/* Mongolian Title */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Вэбсайтын гарчиг (Монгол — <title>)' : 'Site Title (Mongolian — <title>)'}
                </label>
                <LengthBadge
                  current={form.siteTitleMn.length}
                  idealMin={30}
                  idealMax={60}
                  hardMax={120}
                  lang={lang}
                />
              </div>
              <input
                type="text"
                required
                maxLength={120}
                value={form.siteTitleMn}
                onChange={(e) => setForm((p) => ({ ...p, siteTitleMn: e.target.value }))}
                placeholder="Иргэний Импульс — Иргэний Нийгмийн Платформ"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none transition-colors"
              />
            </div>

            {/* English Title */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Вэбсайтын гарчиг (Англи — <title>)' : 'Site Title (English — <title>)'}
                </label>
                <LengthBadge
                  current={form.siteTitleEn.length}
                  idealMin={30}
                  idealMax={60}
                  hardMax={120}
                  lang={lang}
                />
              </div>
              <input
                type="text"
                required
                maxLength={120}
                value={form.siteTitleEn}
                onChange={(e) => setForm((p) => ({ ...p, siteTitleEn: e.target.value }))}
                placeholder="CivicPulse — Civil Society Impact Platform"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none transition-colors"
              />
            </div>

            {/* Mongolian Meta Description */}
            <div className="space-y-1.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? 'Мета тайлбар (Монгол — meta description)'
                    : 'Meta Description (Mongolian)'}
                </label>
                <LengthBadge
                  current={form.metaDescriptionMn.length}
                  idealMin={120}
                  idealMax={160}
                  hardMax={320}
                  lang={lang}
                />
              </div>
              <textarea
                required
                rows={3}
                maxLength={320}
                value={form.metaDescriptionMn}
                onChange={(e) => setForm((p) => ({ ...p, metaDescriptionMn: e.target.value }))}
                placeholder="Байгууллагын эрхэм зорилго, хэрэгжүүлж буй төслүүд болон олон нийтийн оролцооны товч тайлбар..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none transition-colors resize-none"
              />
            </div>

            {/* English Meta Description */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? 'Мета тайлбар (Англи — meta description)'
                    : 'Meta Description (English)'}
                </label>
                <LengthBadge
                  current={form.metaDescriptionEn.length}
                  idealMin={120}
                  idealMax={160}
                  hardMax={320}
                  lang={lang}
                />
              </div>
              <textarea
                required
                rows={3}
                maxLength={320}
                value={form.metaDescriptionEn}
                onChange={(e) => setForm((p) => ({ ...p, metaDescriptionEn: e.target.value }))}
                placeholder="Concise summary of your organization's mission, programs, and how citizens can participate..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none transition-colors resize-none"
              />
            </div>
          </div>

          {/* Card 2: OpenGraph Social Share Image */}
          <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center text-[#1F2024]">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn' ? 'OpenGraph хуваалцах зураг (og:image)' : 'OpenGraph Share Image (og:image)'}
                  </h3>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Зөвлөмж хэмжээ: 1200 × 630 px (1.91:1). Файл хуулах, HTTPS линк оруулах эсвэл бэлэн зургаас сонгоно уу.'
                      : 'Recommended size: 1200 × 630 px (1.91:1). Upload a cover, paste a public HTTPS URL, or choose from your gallery.'}
                  </p>
                </div>
              </div>
              {form.ogImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, ogImageUrl: '' }))}
                  className="text-xs font-medium text-[#5F616A] hover:text-red-600 transition-colors cursor-pointer"
                >
                  {lang === 'mn' ? 'Зураг арилгах' : 'Remove image'}
                </button>
              )}
            </div>

            {/* Cloud Drive / Direct HTTPS URL (Recommended for Spark plan) + optional local upload */}
            <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.07] space-y-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-semibold text-[#1F2024]">
                    {lang === 'mn'
                      ? 'Google Drive / OneDrive / Dropbox эсвэл HTTPS зургийн линк (Spark багцад зөвлөнө)'
                      : 'Google Drive / OneDrive / Dropbox or HTTPS image URL (Recommended for Spark)'}
                  </label>
                  {(() => {
                    const info = detectCloudDriveProvider(form.ogImageUrl);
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
                          ? ` · ${Math.round(form.ogImageUrl.length / 1024)}KB`
                          : ''}
                      </span>
                    );
                  })()}
                </div>
                <input
                  type="text"
                  maxLength={500}
                  value={form.ogImageUrl.startsWith('data:') ? '' : form.ogImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, ogImageUrl: e.target.value }))}
                  placeholder={
                    form.ogImageUrl.startsWith('data:')
                      ? lang === 'mn'
                        ? 'Хуулсан зураг бэлэн — дата хэмнэх бол Google Drive линкээр солино уу'
                        : 'Inline Base64 image active — paste a Google Drive URL to save Firestore bandwidth'
                      : 'https://drive.google.com/file/d/.../view'
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/[0.12] text-xs font-mono text-[#1F2024]"
                />
                <p className="text-[11px] text-[#5F616A]">
                  {lang === 'mn'
                    ? 'Google Drive-д зургаа байршуулаад "Anyone with the link" болгон линкийг хуулж тавибал Firestore-ийн дата ба багтаамж зарцуулахгүй.'
                    : 'Hosting the OG cover on Google Drive ("Anyone with the link") avoids storing Base64 inside Firestore and saves Spark egress quota.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-black/[0.06]">
                <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-black/[0.12] text-[#1F2024] text-xs font-semibold hover:bg-[#FAFBFD] transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {uploadingImage
                      ? lang === 'mn'
                        ? 'Боловсруулж байна...'
                        : 'Processing...'
                      : lang === 'mn'
                        ? 'Эсвэл төхөөрөмжөөс хуулах'
                        : 'Or upload from device'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleOgImageUpload}
                    disabled={uploadingImage}
                    className="sr-only"
                  />
                </label>
                <span className="text-[11px] text-[#5F616A]">
                  {lang === 'mn'
                    ? 'PNG / JPG / WebP — автоматаар 1200×630 харьцаанд тохируулна'
                    : 'PNG / JPG / WebP — auto-cropped to 1200×630'}
                </span>
              </div>
            </div>

            {/* Quick-pick gallery */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#1F2024]">
                {lang === 'mn' ? 'Бэлэн зургуудаас сонгох' : 'Or choose from organization photos'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {OG_IMAGE_GALLERY.map((item) => {
                  const selected = form.ogImageUrl === item.url;
                  return (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, ogImageUrl: item.url }))}
                      className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#1F2024] ring-2 ring-[#C7EC3C]'
                          : 'border-black/[0.08] hover:border-black/25'
                      }`}
                    >
                      <div className="aspect-[1200/630] bg-[#1F2024] overflow-hidden">
                        <img
                          src={item.url}
                          alt={lang === 'mn' ? item.labelMn : item.labelEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="px-2 py-1.5 bg-white text-[10px] font-semibold text-[#1F2024] truncate">
                        {lang === 'mn' ? item.labelMn : item.labelEn}
                      </div>
                      {selected && (
                        <span
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-ink)',
                          }}
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow"
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Image Alt text (Bilingual) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Зургийн тайлбар — og:image:alt (MN)' : 'Image Alt Text (MN)'}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={form.ogImageAltMn}
                  onChange={(e) => setForm((p) => ({ ...p, ogImageAltMn: e.target.value }))}
                  placeholder="Иргэний Импульс — Олон нийтийн төслүүд"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-xs text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Зургийн тайлбар — og:image:alt (EN)' : 'Image Alt Text (EN)'}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={form.ogImageAltEn}
                  onChange={(e) => setForm((p) => ({ ...p, ogImageAltEn: e.target.value }))}
                  placeholder="CivicPulse — Community education and health programs"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-xs text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Social Card Settings, Keywords & Canonical URL */}
          <div className="bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-black/[0.06]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center text-[#1F2024]">
                <Share2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? 'Сошиал карт, түлхүүр үг ба үндсэн хаяг'
                    : 'Social Card, Keywords & Canonical URL'}
                </h3>
                <p className="text-xs text-[#5F616A]">
                  {lang === 'mn'
                    ? 'OpenGraph сайтын нэр, X (Twitter) картын загвар болон хайлтын түлхүүр үгс.'
                    : 'OpenGraph site name, X/Twitter card layout, SEO keywords, and optional canonical domain.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Сайтын нэр (og:site_name)' : 'OG Site Name (og:site_name)'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={form.ogSiteName}
                  onChange={(e) => setForm((p) => ({ ...p, ogSiteName: e.target.value }))}
                  placeholder="CivicPulse"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'X / Twitter хаяг (@handle)' : 'X / Twitter Handle (@handle)'}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={form.twitterHandle}
                  onChange={(e) => setForm((p) => ({ ...p, twitterHandle: e.target.value }))}
                  placeholder="@civicpulse_mn"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm font-mono text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>
            </div>

            {/* Twitter Card Style Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#1F2024]">
                {lang === 'mn' ? 'X / Twitter картын төрөл (twitter:card)' : 'X / Twitter Card Format'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      id: 'summary_large_image' as TwitterCardType,
                      titleMn: 'Том зурагтай карт (Зөвлөмж)',
                      titleEn: 'Large Image Card (Recommended)',
                      descMn: 'Өргөн 1.91:1 баннер зурагтай — сошиал сүлжээнд илүү анхаарал татна',
                      descEn: 'Wide 1.91:1 hero banner above title & description',
                    },
                    {
                      id: 'summary' as TwitterCardType,
                      titleMn: 'Жижиг дөрвөлжин карт',
                      titleEn: 'Compact Summary Card',
                      descMn: 'Зүүн талд жижиг дөрвөлжин зураг, баруун талд тексттэй',
                      descEn: 'Square thumbnail beside headline and summary',
                    },
                  ] as const
                ).map((option) => {
                  const active = form.twitterCard === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, twitterCard: option.id }))}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#1F2024] bg-[#F7F8FA] ring-1 ring-[#1F2024]'
                          : 'border-black/[0.08] bg-white hover:bg-[#FAFBFD]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1F2024]">
                          {lang === 'mn' ? option.titleMn : option.titleEn}
                        </span>
                        <span className="font-mono text-[10px] text-[#7C7E88]">{option.id}</span>
                      </div>
                      <p className="text-[11px] text-[#5F616A] mt-1 leading-relaxed">
                        {lang === 'mn' ? option.descMn : option.descEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1F2024]">
                {lang === 'mn' ? 'Түлхүүр үгс (таслалаар тусгаарлана)' : 'SEO Keywords (comma-separated)'}
              </label>
              <input
                type="text"
                maxLength={300}
                value={form.keywords}
                onChange={(e) => setForm((p) => ({ ...p, keywords: e.target.value }))}
                placeholder="иргэний нийгэм, сайн дурын ажил, боловсрол, NGO, civil society"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Үндсэн URL (Canonical URL — заавал биш)' : 'Canonical URL (optional)'}
                </label>
                <span className="text-[11px] text-[#7C7E88]">
                  {lang === 'mn'
                    ? 'Хоосон бол одоогийн домайн автоматаар ашиглагдана'
                    : 'Auto-uses current site URL if left blank'}
                </span>
              </div>
              <input
                type="url"
                maxLength={300}
                value={form.canonicalUrl}
                onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
                placeholder="https://your-organization.org"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm font-mono text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
              />
            </div>
          </div>

          {/* 4. Google Search Console & Search Visibility Guide */}
          <div className="bg-white rounded-3xl border border-black/[0.08] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn'
                      ? 'Google Search Console холбох ба хайлтад гарах'
                      : 'Google Search Console & Search Indexing'}
                  </h3>
                  <p className="text-xs text-[#5F616A]">
                    {lang === 'mn'
                      ? 'Байгууллагын нэр, түлхүүр үгээр Google хайлтад харагдах 4 энгийн алхам'
                      : 'Connect Google Search Console so your organization name & keywords appear on Google'}
                  </p>
                </div>
              </div>
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-black/[0.1] text-xs font-semibold text-[#1F2024] hover:bg-[#ECEEF2] transition-colors"
              >
                <span>Google Search Console</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Live Google Search Readiness Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  ok: Boolean(form.siteTitleMn.trim() && form.siteTitleEn.trim()),
                  labelMn: 'Байгууллагын нэр ба гарчиг (Title)',
                  labelEn: 'Organization Name & Page Title',
                },
                {
                  ok: Boolean(form.metaDescriptionMn.trim() && form.keywords.trim()),
                  labelMn: 'Тайлбар ба Түлхүүр үгс (Keywords)',
                  labelEn: 'Meta Description & Keywords',
                },
                {
                  ok: Boolean(form.canonicalUrl.trim()),
                  labelMn: 'Үндсэн домайн хаяг (Canonical URL)',
                  labelEn: 'Public Domain (Canonical URL)',
                },
                {
                  ok: hasGaConnected || Boolean(cleanGoogleVerification),
                  labelMn: hasGaConnected
                    ? 'GA4 холбогдсон (1 товчоор баталгаажна)'
                    : 'Search Console эсвэл GA4 холболт',
                  labelEn: hasGaConnected
                    ? 'GA4 Connected (1-click GSC verify)'
                    : 'Search Console or GA4 Verification',
                },
                {
                  ok: hasSocialLinks,
                  labelMn: 'Сошиал хаягууд (Schema.org sameAs)',
                  labelEn: 'Social Profiles Linked (Schema.org)',
                },
                {
                  ok: true,
                  labelMn: 'robots.txt + NGO/WebSite Schema бэлэн',
                  labelEn: 'robots.txt + NGO/WebSite Schema Ready',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
                    item.ok
                      ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
                      : 'bg-[#F7F8FA] border-black/[0.06] text-[#5F616A]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      item.ok ? 'text-emerald-600' : 'text-[#9FA2AD]'
                    }`}
                  />
                  <span className="font-medium leading-snug">
                    {lang === 'mn' ? item.labelMn : item.labelEn}
                  </span>
                </div>
              ))}
            </div>

            {/* Google Site Verification Code Input */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn'
                    ? 'Google Search Console баталгаажуулах код (HTML Tag — заавал биш)'
                    : 'Google Search Console Verification Code (HTML Tag — optional)'}
                </label>
                {cleanGoogleVerification && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                    <Check className="w-3 h-3" />
                    {lang === 'mn' ? 'Зөв форматтай код' : 'Valid token'}
                  </span>
                )}
              </div>
              <input
                type="text"
                maxLength={220}
                value={form.googleSiteVerification || ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  const extracted = sanitizeGoogleSiteVerification(raw);
                  setForm((p) => ({
                    ...p,
                    googleSiteVerification: raw.includes('content=') && extracted ? extracted : raw,
                  }));
                }}
                placeholder={
                  lang === 'mn'
                    ? 'Кодоо эсвэл <meta name="google-site-verification" content="..." /> мөрийг бүтнээр нь хуулж тавина'
                    : 'Paste your code or full <meta name="google-site-verification" content="..." /> tag'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-xs font-mono text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
              />
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleDownloadSitemap}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-black/[0.1] text-xs font-semibold text-[#1F2024] hover:bg-[#ECEEF2] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'mn' ? 'sitemap.xml татах' : 'Download sitemap.xml'}</span>
                </button>
                {cleanGoogleVerification && (
                  <button
                    type="button"
                    onClick={() => void handleCopyVerificationTag()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-black/[0.1] text-xs font-semibold text-[#1F2024] hover:bg-[#ECEEF2] cursor-pointer"
                  >
                    {copiedVerificationTag ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {lang === 'mn'
                        ? 'Баталгаажуулах <meta> хуулах'
                        : 'Copy verification <meta>'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* 4-Step Non-Technical Guide */}
            <div className="rounded-2xl bg-[#F7F8FA] border border-black/[0.06] p-4 space-y-2.5 text-xs text-[#3F4149] leading-relaxed">
              <div className="font-bold text-[#1F2024]">
                {lang === 'mn'
                  ? 'Оролцогчдод зориулсан 4 алхамт заавар (код бичихгүй):'
                  : '4-Step Non-Technical Setup Guide:'}
              </div>
              <ol className="space-y-2 list-decimal list-inside">
                <li>
                  <strong className="text-[#1F2024]">
                    {lang === 'mn' ? 'Нийтийн вэб хаягтай болох: ' : 'Publish to a public URL: '}
                  </strong>
                  {lang === 'mn'
                    ? 'Google хайлтад орохын тулд вэбсайтаа Vercel (жишээ нь: your-ngo.vercel.app) эсвэл өөрийн .mn / .org домайн дээр байршуулна (AI Studio-ийн дотоод Preview линк Google-д бүртгэгддэггүй).'
                    : 'Deploy your site to Vercel (e.g., your-ngo.vercel.app) or connect your own .mn / .org domain so Googlebot can crawl it publicly.'}
                </li>
                <li>
                  <strong className="text-[#1F2024]">
                    {lang === 'mn' ? 'Байгууллагын нэр ба түлхүүр үгээ бөглөх: ' : 'Fill Title, Keywords & URL above: '}
                  </strong>
                  {lang === 'mn'
                    ? 'Дээрх “Сайтын гарчиг”-т байгууллагын нэр + үндсэн чиглэлээ, “Тайлбар” ба “Түлхүүр үгс”-т иргэд хайдаг гол үгсийг, “Үндсэн URL”-д вэбсайтынхаа хаягийг бичээд Хадгалах дарна. Ингэснээр Google-д байгууллагын нэр (Schema.org NGO + WebSite) автоматаар дамжина.'
                    : 'Put your Organization Name + mission in Page Title, common search terms in Description & Keywords, and your live address in Canonical URL, then Save.'}
                </li>
                <li>
                  <strong className="text-[#1F2024]">
                    {lang === 'mn' ? 'Google Search Console-д баталгаажуулах: ' : 'Verify in Google Search Console: '}
                  </strong>
                  {lang === 'mn'
                    ? 'search.google.com/search-console → URL prefix дээр хаягаа бичнэ. Хамгийн хялбар арга: “Брэнд ба тохиргоо” цэсэд Google Analytics (G-XXXXXXXXXX) кодоо оруулсан бол “Google Analytics” сонголтоор шууд баталгаажна (эсвэл өөрийн .mn/.org домайнтай бол Domain → DNS TXT бичлэгээр баталгаажуулна).'
                    : 'Open search.google.com/search-console → enter your URL under URL prefix. Easiest zero-code method: if your GA4 ID (G-XXXXXXXXXX) is saved under Brand & Settings, choose “Google Analytics” to verify in 1 click (or use DNS TXT for custom domains).'}
                </li>
                <li>
                  <strong className="text-[#1F2024]">
                    {lang === 'mn' ? 'Google-д бүртгүүлэх (Request Indexing): ' : 'Request Indexing on Google: '}
                  </strong>
                  {lang === 'mn'
                    ? 'Search Console-ийн дээд хайлтын мөрөнд вэбсайтынхаа хаягийг оруулаад “Request Indexing” дарна. Мөн байгууллагын Facebook/Instagram хуудас дээрээ вэбсайтынхаа линкийг тавьж, мэдээ/төслөө тогтмол шинэчилбэл 3–14 хоногийн дотор байгууллагын нэр болон түлхүүр үгээр Google-д гарч эхэлнэ.'
                    : 'Paste your homepage URL into the top URL Inspection bar and click “Request Indexing”. Link your site from Facebook/Instagram and publish regular news/projects so Google indexes your name and keywords within days.'}
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Previews (Sticky on xl) */}
        <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-6">
          {/* Preview Language Toggle */}
          <div className="bg-white rounded-3xl border border-black/[0.08] p-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Шууд харагдах байдал' : 'Live Share & Search Previews'}
                </h3>
                <p className="text-[11px] text-[#5F616A]">
                  {lang === 'mn'
                    ? 'Бичих явцад бодитоор шинэчлэгдэнэ'
                    : 'Updates live as you edit metadata'}
                </p>
              </div>
              <div className="inline-flex items-center rounded-full bg-[#F7F8FA] border border-black/[0.08] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewLang('mn')}
                  className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    previewLang === 'mn' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A]'
                  }`}
                >
                  MN
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang('en')}
                  className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    previewLang === 'en' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A]'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* 1. Google Search Result Preview */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
                {lang === 'mn' ? 'Google Хайлтын Илэрц' : 'Google Search Snippet'}
              </div>
              <div className="rounded-2xl border border-black/[0.08] bg-white p-4 space-y-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#F1F3F4] border border-black/[0.06] flex items-center justify-center text-[10px] font-bold text-[#1F2024] shrink-0 overflow-hidden">
                    {siteSettings.logoUrl ? (
                      <img
                        src={siteSettings.logoUrl}
                        alt=""
                        className="w-full h-full object-contain p-0.5"
                      />
                    ) : (
                      (form.ogSiteName || 'C').slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-medium text-[#202124] truncate">
                      {form.ogSiteName || siteSettings.orgNameEn}
                    </div>
                    <div className="text-[11px] text-[#4D5156] truncate">{displayUrl.breadcrumb}</div>
                  </div>
                </div>
                <div className="text-[17px] leading-snug font-medium text-[#1A0DAB] line-clamp-1 pt-0.5">
                  {previewTitle}
                </div>
                <p className="text-xs text-[#4D5156] leading-relaxed line-clamp-2">
                  {previewDescription}
                </p>
              </div>
            </div>

            {/* 2. Facebook / LinkedIn / Slack OpenGraph Card Preview */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
                {lang === 'mn' ? 'Facebook / LinkedIn OpenGraph Карт' : 'Facebook / LinkedIn OpenGraph Card'}
              </div>
              <div className="rounded-2xl border border-black/[0.1] overflow-hidden bg-[#F2F3F5]">
                <div className="aspect-[1200/630] bg-[#2B2C32] relative overflow-hidden flex items-center justify-center">
                  {form.ogImageUrl ? (
                    <img
                      src={resolveCloudImageUrl(form.ogImageUrl, 1200)}
                      alt={previewImageAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center px-4 text-white/60 space-y-1">
                      <ImageIcon className="w-7 h-7 mx-auto opacity-70" />
                      <div className="text-[11px]">
                        {lang === 'mn' ? 'OpenGraph зураг сонгоогүй' : 'No OpenGraph image set'}
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-3.5 bg-[#F2F3F5] border-t border-black/[0.08] space-y-1">
                  <div className="text-[11px] uppercase tracking-wide text-[#65676B] font-medium truncate">
                    {displayUrl.host}
                  </div>
                  <div className="text-sm font-bold text-[#1C1E21] line-clamp-1">
                    {previewTitle}
                  </div>
                  <div className="text-xs text-[#65676B] line-clamp-2 leading-snug">
                    {previewDescription}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. X (Twitter) Card Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
                <span>{lang === 'mn' ? 'X (Twitter) Карт' : 'X (Twitter) Card'}</span>
                <span className="lowercase">{form.twitterCard}</span>
              </div>

              {form.twitterCard === 'summary_large_image' ? (
                <div className="rounded-2xl border border-black/[0.1] overflow-hidden bg-white">
                  <div className="aspect-[1200/630] bg-[#1F2024] relative overflow-hidden flex items-center justify-center">
                    {form.ogImageUrl ? (
                      <img
                        src={resolveCloudImageUrl(form.ogImageUrl, 1200)}
                        alt={previewImageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-7 h-7 text-white/40" />
                    )}
                    <div className="absolute bottom-2.5 left-2.5 max-w-[90%] px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium truncate">
                      {previewTitle}
                    </div>
                  </div>
                  <div className="px-3.5 py-2 text-[11px] text-[#5F616A] flex items-center justify-between gap-2">
                    <span className="truncate">{displayUrl.host}</span>
                    {form.twitterHandle && (
                      <span className="font-mono text-[#1F2024] shrink-0">
                        {form.twitterHandle}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-black/[0.1] overflow-hidden bg-white flex items-stretch">
                  <div className="w-24 sm:w-28 shrink-0 bg-[#1F2024] flex items-center justify-center overflow-hidden">
                    {form.ogImageUrl ? (
                      <img
                        src={resolveCloudImageUrl(form.ogImageUrl, 640)}
                        alt={previewImageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-white/40" />
                    )}
                  </div>
                  <div className="p-3 min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] text-[#5F616A] truncate">{displayUrl.host}</div>
                    <div className="text-xs font-bold text-[#1F2024] line-clamp-1">
                      {previewTitle}
                    </div>
                    <div className="text-[11px] text-[#5F616A] line-clamp-2 leading-snug">
                      {previewDescription}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Generated HTML Meta Tag Inspector */}
            <div className="pt-2 border-t border-black/[0.06]">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowMetaCode((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>
                    {showMetaCode
                      ? lang === 'mn'
                        ? 'HTML мета тагуудыг нуух'
                        : 'Hide Generated Meta Tags'
                      : lang === 'mn'
                        ? 'Үүсгэсэн <meta> тагуудыг харах'
                        : 'Inspect Generated <meta> Tags'}
                  </span>
                </button>
                {showMetaCode && (
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F2024] px-2.5 py-1 rounded-lg bg-[#F7F8FA] border border-black/[0.08] hover:bg-[#ECEEF2] cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? (lang === 'mn' ? 'Хууллаа' : 'Copied') : (lang === 'mn' ? 'Хуулах' : 'Copy')}</span>
                  </button>
                )}
              </div>

              {showMetaCode && (
                <pre className="mt-3 p-3.5 rounded-xl bg-[#1F2024] text-[#E5E7EB] text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
                  {generatedMetaSnippet}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
