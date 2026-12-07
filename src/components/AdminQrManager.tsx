import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Monitor,
  Pause,
  Pencil,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import {
  sanitizeQrSlug,
  sanitizeQrTargetUrl,
  type DynamicQrCode,
  type QrCategory,
  type QrErrorLevel,
} from '../types';
import { downloadQrPng, downloadQrSvg, QrCodeGraphic } from './QrCodeGraphic';

interface AdminQrManagerProps {
  onConfirmDelete: (target: { label: string; onConfirm: () => Promise<void> | void }) => void;
}

const CATEGORY_OPTIONS: { id: QrCategory; labelMn: string; labelEn: string }[] = [
  { id: 'campaign', labelMn: 'Кампанит ажил', labelEn: 'Campaign' },
  { id: 'volunteer', labelMn: 'Сайн дурын ажил', labelEn: 'Volunteer' },
  { id: 'event', labelMn: 'Арга хэмжээ', labelEn: 'Event' },
  { id: 'project', labelMn: 'Төсөл хөтөлбөр', labelEn: 'Project' },
  { id: 'report', labelMn: 'Тайлан, судалгаа', labelEn: 'Report' },
  { id: 'general', labelMn: 'Ерөнхий', labelEn: 'General' },
];

const QUICK_DESTINATIONS: { labelMn: string; labelEn: string; url: string }[] = [
  { labelMn: 'Сайн дурын бүртгэл', labelEn: 'Volunteer Form', url: '/#engage' },
  { labelMn: 'Төслүүдийн хэсэг', labelEn: 'Projects Section', url: '/#projects' },
  { labelMn: 'Тайлангийн сан', labelEn: 'Reports Library', url: '/#reports' },
  { labelMn: 'Мэдээ нийтлэл', labelEn: 'News & Stories', url: '/#news' },
  { labelMn: 'Бидний тухай', labelEn: 'About Us', url: '/#about' },
];

const STARTER_PRESETS: {
  slug: string;
  titleMn: string;
  titleEn: string;
  targetUrl: string;
  category: QrCategory;
  note: string;
}[] = [
  {
    slug: 'volunteer',
    titleMn: 'Сайн дурын ажилтны бүртгэл',
    titleEn: 'Volunteer Registration',
    targetUrl: '/#engage',
    category: 'volunteer',
    note: 'Постер болон танилцуулга хуудас дээр хэвлэнэ.',
  },
  {
    slug: 'projects',
    titleMn: 'Төсөл ба хөтөлбөрүүд',
    titleEn: 'Active Projects Directory',
    targetUrl: '/#projects',
    category: 'project',
    note: 'Олон нийтийн өдөрлөгийн самбар дээрх QR.',
  },
  {
    slug: 'reports-2026',
    titleMn: 'Жилийн ил тод тайлан',
    titleEn: 'Annual Transparency Reports',
    targetUrl: '/#reports',
    category: 'report',
    note: 'Санхүү, үйл ажиллагааны тайлангийн шууд холбоос.',
  },
];

function getTimestampMillis(ts: unknown): number {
  if (
    ts &&
    typeof ts === 'object' &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (
    ts &&
    typeof ts === 'object' &&
    'seconds' in ts &&
    typeof (ts as { seconds: unknown }).seconds === 'number'
  ) {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return 0;
}

function formatDateTime(ts: unknown, lang: 'mn' | 'en'): string {
  const ms = getTimestampMillis(ts);
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleString(lang === 'mn' ? 'mn-MN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  }
}

function buildOrgMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'QR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
}

export const AdminQrManager: React.FC<AdminQrManagerProps> = ({ onConfirmDelete }) => {
  const {
    lang,
    siteSettings,
    qrCodes,
    qrScans,
    saveQrCode,
    deleteQrCode,
    clearQrScansForCode,
    pushToast,
  } = useAppData();

  const t = UI_TEXT[lang];
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [categoryFilter, setCategoryFilter] = useState<QrCategory | 'all'>('all');
  const [selectedQrId, setSelectedQrId] = useState<string | null>(null);
  const [includePosterCaption, setIncludePosterCaption] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [creatingPresetSlug, setCreatingPresetSlug] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQr, setEditingQr] = useState<DynamicQrCode | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<Omit<DynamicQrCode, 'id' | 'createdAt' | 'updatedAt'>>({
    slug: '',
    titleMn: '',
    titleEn: '',
    targetUrl: '/#engage',
    category: 'campaign',
    note: '',
    fgColor: '#1F2024',
    bgColor: '#FFFFFF',
    includeLogo: true,
    errorLevel: 'H',
    active: true,
  });

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://example.org';
  const orgMonogram = useMemo(
    () => buildOrgMonogram(pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn)),
    [lang, siteSettings.orgNameEn, siteSettings.orgNameMn]
  );

  const getDynamicShortUrl = (slug: string) => `${origin}/?qr=${encodeURIComponent(slug)}`;

  // Aggregate scan metrics per QR code
  const scanStatsByQr = useMemo(() => {
    const map = new Map<
      string,
      { total: number; mobile: number; desktop: number; lastScanTs: number }
    >();
    for (const scan of qrScans) {
      const current = map.get(scan.qrId) || { total: 0, mobile: 0, desktop: 0, lastScanTs: 0 };
      current.total += 1;
      if (scan.viewport === 'mobile') current.mobile += 1;
      else current.desktop += 1;
      const ms = getTimestampMillis(scan.createdAt);
      if (ms > current.lastScanTs) current.lastScanTs = ms;
      map.set(scan.qrId, current);
    }
    return map;
  }, [qrScans]);

  const summaryMetrics = useMemo(() => {
    const activeCount = qrCodes.filter((q) => q.active).length;
    const pausedCount = qrCodes.length - activeCount;
    const totalScans = qrScans.length;
    const mobileScans = qrScans.filter((s) => s.viewport === 'mobile').length;
    const mobilePct = totalScans > 0 ? Math.round((mobileScans / totalScans) * 100) : 0;

    let topQr: DynamicQrCode | null = null;
    let topScans = 0;
    for (const q of qrCodes) {
      const count = scanStatsByQr.get(q.id)?.total || 0;
      if (count > topScans) {
        topScans = count;
        topQr = q;
      }
    }

    return {
      totalCodes: qrCodes.length,
      activeCount,
      pausedCount,
      totalScans,
      mobilePct,
      topQr,
      topScans,
    };
  }, [qrCodes, qrScans, scanStatsByQr]);

  const filteredQrCodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return qrCodes.filter((item) => {
      if (statusFilter === 'active' && !item.active) return false;
      if (statusFilter === 'paused' && item.active) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (q) {
        const hay =
          `${item.slug} ${item.titleMn} ${item.titleEn} ${item.targetUrl} ${item.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [qrCodes, statusFilter, categoryFilter, search]);

  const activeSelectedQr = useMemo(() => {
    if (qrCodes.length === 0) return null;
    if (selectedQrId) {
      const found = qrCodes.find((q) => q.id === selectedQrId);
      if (found) return found;
    }
    return filteredQrCodes[0] || qrCodes[0] || null;
  }, [qrCodes, filteredQrCodes, selectedQrId]);

  const openCreateModal = () => {
    setEditingQr(null);
    setSlugTouched(false);
    setForm({
      slug: '',
      titleMn: '',
      titleEn: '',
      targetUrl: '/#engage',
      category: 'campaign',
      note: '',
      fgColor: '#1F2024',
      bgColor: '#FFFFFF',
      includeLogo: true,
      errorLevel: 'H',
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: DynamicQrCode) => {
    setEditingQr(item);
    setSlugTouched(true);
    setForm({
      slug: item.slug,
      titleMn: item.titleMn,
      titleEn: item.titleEn,
      targetUrl: item.targetUrl,
      category: item.category,
      note: item.note || '',
      fgColor: item.fgColor || '#1F2024',
      bgColor: item.bgColor || '#FFFFFF',
      includeLogo: Boolean(item.includeLogo),
      errorLevel: item.errorLevel || 'H',
      active: Boolean(item.active),
    });
    setModalOpen(true);
  };

  const handleCopyShortUrl = async (slug: string) => {
    const url = getDynamicShortUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(slug);
      window.setTimeout(() => setCopiedId((prev) => (prev === slug ? null : prev)), 2000);
      pushToast(
        lang === 'mn' ? 'Динамик QR холбоос хуулагдлаа.' : 'Dynamic QR short link copied.',
        'success'
      );
    } catch {
      pushToast(
        lang === 'mn' ? 'Хуулах боломжгүй байна.' : 'Could not copy to clipboard.',
        'error'
      );
    }
  };

  const handleToggleActive = async (item: DynamicQrCode) => {
    await saveQrCode(
      {
        slug: item.slug,
        titleMn: item.titleMn,
        titleEn: item.titleEn,
        targetUrl: item.targetUrl,
        category: item.category,
        note: item.note,
        fgColor: item.fgColor,
        bgColor: item.bgColor,
        includeLogo: item.includeLogo,
        errorLevel: item.errorLevel,
        active: !item.active,
      },
      item.id
    );
  };

  const handleCreateFromPreset = async (preset: (typeof STARTER_PRESETS)[number]) => {
    setCreatingPresetSlug(preset.slug);
    try {
      const ok = await saveQrCode({
        slug: preset.slug,
        titleMn: preset.titleMn,
        titleEn: preset.titleEn,
        targetUrl: preset.targetUrl,
        category: preset.category,
        note: preset.note,
        fgColor: '#1F2024',
        bgColor: '#FFFFFF',
        includeLogo: true,
        errorLevel: 'H',
        active: true,
      });
      if (ok) {
        setSelectedQrId(preset.slug);
      }
    } finally {
      setCreatingPresetSlug(null);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedSlug = editingQr ? editingQr.slug : sanitizeQrSlug(form.slug);
    const resolvedUrl = sanitizeQrTargetUrl(form.targetUrl);

    if (!form.titleMn.trim() || !form.titleEn.trim() || !resolvedSlug || !resolvedUrl) {
      pushToast(
        lang === 'mn'
          ? 'Нэр, богино код (slug) болон хүчинтэй зорилтот холбоосыг бөглөнө үү.'
          : 'Please enter title, valid slug, and valid target URL.',
        'error'
      );
      return;
    }

    setSaving(true);
    try {
      const ok = await saveQrCode(
        {
          ...form,
          slug: resolvedSlug,
          targetUrl: resolvedUrl,
        },
        editingQr?.id
      );
      if (ok) {
        setSelectedQrId(resolvedSlug);
        setModalOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const getCategoryLabel = (cat: QrCategory) => {
    const found = CATEGORY_OPTIONS.find((c) => c.id === cat);
    return found ? pickLang(lang, found.labelMn, found.labelEn) : cat;
  };

  const previewSlug = sanitizeQrSlug(form.slug) || 'preview';
  const selectedScanStats = activeSelectedQr
    ? scanStatsByQr.get(activeSelectedQr.id) || { total: 0, mobile: 0, desktop: 0, lastScanTs: 0 }
    : { total: 0, mobile: 0, desktop: 0, lastScanTs: 0 };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#7C7E88]">
            <span className="font-mono tabular-nums">
              {summaryMetrics.totalCodes} {lang === 'mn' ? 'нийт QR' : 'total QRs'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-emerald-700 font-medium">
              {summaryMetrics.activeCount} {lang === 'mn' ? 'идэвхтэй' : 'active'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summaryMetrics.totalScans} {lang === 'mn' ? 'нийт уншилт' : 'total scans'}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#1F2024]">
            {lang === 'mn' ? 'Динамик QR код үүсгэгч ба удирдлага' : 'Dynamic QR Code Studio'}
          </h2>
          <p className="text-xs text-[#5F616A] max-w-2xl leading-relaxed">
            {lang === 'mn'
              ? 'Хэвлэмэл постер, тайлан болон урилга дээрх QR кодыг дахин хэвлэхгүйгээр очих линкийг нь хүссэн үедээ сольж, хэдэн удаа уншигдсаныг шууд хянана.'
              : 'Create dynamic QR codes whose destination URL can be changed anytime without reprinting, and track real-time scan activity.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-ink)',
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'mn' ? 'Шинэ QR код үүсгэх' : 'Create Dynamic QR'}</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5F616A]">
            {lang === 'mn' ? 'Нийт динамик QR' : 'Dynamic QR Codes'}
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#1F2024] mt-1">
            {summaryMetrics.totalCodes}
          </div>
          <div className="text-[11px] text-[#7C7E88] mt-1">
            {summaryMetrics.activeCount} {lang === 'mn' ? 'идэвхтэй' : 'active'} ·{' '}
            {summaryMetrics.pausedCount} {lang === 'mn' ? 'түр зогссон' : 'paused'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5F616A]">
            {lang === 'mn' ? 'Нийт уншилтын тоо' : 'Total Scans'}
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#1F2024] mt-1">
            {summaryMetrics.totalScans}
          </div>
          <div className="text-[11px] text-[#7C7E88] mt-1">
            {lang === 'mn' ? 'Сүүлийн 500 бүртгэлээр' : 'Across logged scan events'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5F616A]">
            {lang === 'mn' ? 'Гар утасны хувь' : 'Mobile Share'}
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#1F2024] mt-1">
            {summaryMetrics.mobilePct}%
          </div>
          <div className="text-[11px] text-[#7C7E88] mt-1">
            {lang === 'mn' ? 'Камераар уншсан хувь' : 'Scanned on mobile screens'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5F616A]">
            {lang === 'mn' ? 'Хамгийн идэвхтэй QR' : 'Top Performing QR'}
          </div>
          <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#1F2024] mt-1 truncate">
            {summaryMetrics.topQr ? `/?qr=${summaryMetrics.topQr.slug}` : '—'}
          </div>
          <div className="text-[11px] text-[#7C7E88] mt-1 font-mono tabular-nums">
            {summaryMetrics.topQr
              ? `${summaryMetrics.topScans} ${lang === 'mn' ? 'удаа уншигдсан' : 'scans'}`
              : lang === 'mn'
                ? 'Уншилт хараахан алга'
                : 'No scans recorded yet'}
          </div>
        </div>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: QR List & Filter Toolbar */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-black/[0.08] overflow-hidden">
            {/* Search & Filters */}
            <div className="p-4 border-b border-black/[0.06] flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#7C7E88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    lang === 'mn'
                      ? 'Нэр, богино код (slug), холбоосоор хайх...'
                      : 'Search by title, slug, or target URL...'
                  }
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F7F8FA] border border-black/[0.08] text-xs text-[#1F2024]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F8FA] border border-black/[0.06]">
                  {(
                    [
                      { id: 'all', labelMn: 'Бүгд', labelEn: 'All' },
                      { id: 'active', labelMn: 'Идэвхтэй', labelEn: 'Active' },
                      { id: 'paused', labelMn: 'Зогссон', labelEn: 'Paused' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStatusFilter(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        statusFilter === opt.id
                          ? 'bg-white text-[#1F2024] shadow-xs'
                          : 'text-[#5F616A] hover:text-[#1F2024]'
                      }`}
                    >
                      {lang === 'mn' ? opt.labelMn : opt.labelEn}
                    </button>
                  ))}
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as QrCategory | 'all')}
                  aria-label={lang === 'mn' ? 'Ангилал шүүх' : 'Filter category'}
                  className="px-2.5 py-1.5 rounded-xl bg-[#F7F8FA] border border-black/[0.08] text-xs font-medium text-[#1F2024]"
                >
                  <option value="all">{lang === 'mn' ? 'Бүх төрөл' : 'All types'}</option>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {pickLang(lang, c.labelMn, c.labelEn)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Empty State with Quick-Start Presets */}
            {qrCodes.length === 0 ? (
              <div className="p-6 sm:p-8 space-y-5">
                <div className="text-center max-w-md mx-auto space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center mx-auto text-[#1F2024]">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1F2024]">
                    {lang === 'mn'
                      ? 'Одоогоор динамик QR код үүсгээгүй байна'
                      : 'No dynamic QR codes yet'}
                  </h3>
                  <p className="text-xs text-[#5F616A] leading-relaxed">
                    {lang === 'mn'
                      ? 'Шинэ QR код үүсгэх эсвэл доорх бэлэн загваруудаас 1 товшилтоор шууд эхлүүлээрэй.'
                      : 'Create your first dynamic QR code or start instantly from one of the presets below.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {STARTER_PRESETS.map((preset) => (
                    <button
                      key={preset.slug}
                      type="button"
                      disabled={creatingPresetSlug === preset.slug}
                      onClick={() => void handleCreateFromPreset(preset)}
                      className="p-3.5 rounded-xl bg-[#F7F8FA] border border-black/[0.08] hover:border-black/25 text-left transition-colors cursor-pointer disabled:opacity-60 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#1F2024]">
                          ?qr={preset.slug}
                        </span>
                        <Plus className="w-3.5 h-3.5 text-[#5F616A] shrink-0" />
                      </div>
                      <div className="text-xs font-semibold text-[#1F2024] line-clamp-1">
                        {pickLang(lang, preset.titleMn, preset.titleEn)}
                      </div>
                      <div className="text-[11px] text-[#7C7E88] font-mono truncate">
                        → {preset.targetUrl}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : filteredQrCodes.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#5F616A]">
                {lang === 'mn'
                  ? 'Шүүлтүүрт тохирох QR код олдсонгүй.'
                  : 'No dynamic QR codes match your filter.'}
              </div>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {filteredQrCodes.map((item) => {
                  const isSelected = activeSelectedQr?.id === item.id;
                  const stats = scanStatsByQr.get(item.id) || {
                    total: 0,
                    mobile: 0,
                    desktop: 0,
                    lastScanTs: 0,
                  };
                  const shortUrl = getDynamicShortUrl(item.slug);
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedQrId(item.id)}
                      className={`p-4 flex items-start gap-3.5 cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#F7F8FA]' : 'hover:bg-[#FAFBFD]'
                      }`}
                    >
                      {/* Mini QR thumbnail */}
                      <div className="p-1.5 rounded-xl bg-white border border-black/[0.08] shrink-0">
                        <QrCodeGraphic
                          value={shortUrl}
                          fgColor={item.fgColor}
                          bgColor={item.bgColor}
                          errorLevel={item.errorLevel}
                          includeLogo={item.includeLogo}
                          monogram={orgMonogram}
                          accentColor={siteSettings.accentPrimary}
                          size={56}
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-semibold text-sm text-[#1F2024] truncate">
                            {pickLang(lang, item.titleMn, item.titleEn)}
                          </div>
                          <span
                            className={`text-[11px] font-semibold shrink-0 ${
                              item.active ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {item.active
                              ? lang === 'mn'
                                ? 'Идэвхтэй'
                                : 'Active'
                              : lang === 'mn'
                                ? 'Зогссон'
                                : 'Paused'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5F616A]">
                          <span className="font-mono text-[#1F2024] font-medium">
                            /?qr={item.slug}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{getCategoryLabel(item.category)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums font-semibold text-[#1F2024]">
                            {stats.total} {lang === 'mn' ? 'уншилт' : 'scans'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-[#7C7E88] font-mono truncate">
                          <Link2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">{item.targetUrl}</span>
                        </div>
                      </div>

                      {/* Row quick actions */}
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => void handleCopyShortUrl(item.slug)}
                          title={lang === 'mn' ? 'Линк хуулах' : 'Copy QR Link'}
                          className="p-2 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-white border border-transparent hover:border-black/[0.08] cursor-pointer"
                        >
                          {copiedId === item.slug ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleActive(item)}
                          title={
                            item.active
                              ? lang === 'mn'
                                ? 'Түр зогсоох'
                                : 'Pause QR'
                              : lang === 'mn'
                                ? 'Идэвхжүүлэх'
                                : 'Activate QR'
                          }
                          className="p-2 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-white border border-transparent hover:border-black/[0.08] cursor-pointer"
                        >
                          {item.active ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title={t.admin.edit}
                          className="p-2 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-white border border-transparent hover:border-black/[0.08] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onConfirmDelete({
                              label: `${pickLang(lang, item.titleMn, item.titleEn)} (/?qr=${item.slug})`,
                              onConfirm: () => deleteQrCode(item.id),
                            })
                          }
                          title={t.admin.delete}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Live QR Studio Preview & Export */}
        <div className="lg:col-span-5 lg:sticky lg:top-[88px]">
          {activeSelectedQr ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] font-medium text-[#7C7E88]">
                    {getCategoryLabel(activeSelectedQr.category)} ·{' '}
                    <span
                      className={
                        activeSelectedQr.active
                          ? 'text-emerald-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {activeSelectedQr.active
                        ? lang === 'mn'
                          ? 'Идэвхтэй'
                          : 'Active'
                        : lang === 'mn'
                          ? 'Түр зогссон'
                          : 'Paused'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1F2024] truncate">
                    {pickLang(lang, activeSelectedQr.titleMn, activeSelectedQr.titleEn)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(activeSelectedQr)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.1] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{lang === 'mn' ? 'Линк засах' : 'Edit Target'}</span>
                </button>
              </div>

              {/* QR Card Preview */}
              <div className="p-6 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] flex flex-col items-center justify-center gap-3">
                <div
                  className="p-3 rounded-2xl border border-black/[0.08] shadow-xs"
                  style={{ backgroundColor: activeSelectedQr.bgColor }}
                >
                  <QrCodeGraphic
                    value={getDynamicShortUrl(activeSelectedQr.slug)}
                    fgColor={activeSelectedQr.fgColor}
                    bgColor={activeSelectedQr.bgColor}
                    errorLevel={activeSelectedQr.errorLevel}
                    includeLogo={activeSelectedQr.includeLogo}
                    monogram={orgMonogram}
                    accentColor={siteSettings.accentPrimary}
                    size={210}
                    className="block"
                  />
                </div>
                {includePosterCaption && (
                  <div className="text-center space-y-0.5 max-w-full px-2">
                    <div className="text-xs font-bold text-[#1F2024] truncate">
                      {pickLang(lang, activeSelectedQr.titleMn, activeSelectedQr.titleEn)}
                    </div>
                    <div className="text-[11px] font-mono text-[#5F616A] truncate">
                      {getDynamicShortUrl(activeSelectedQr.slug)}
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Short URL & Target URL */}
              <div className="space-y-2.5 text-xs">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Динамик QR холбоос (Өөрчлөгдөхгүй)' : 'Dynamic QR Short URL'}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={getDynamicShortUrl(activeSelectedQr.slug)}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#F7F8FA] border border-black/[0.08] font-mono text-[11px] text-[#1F2024]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyShortUrl(activeSelectedQr.slug)}
                      className="px-3 py-2 rounded-xl bg-[#1F2024] text-white text-xs font-semibold hover:bg-[#32343A] cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                    >
                      {copiedId === activeSelectedQr.slug ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{lang === 'mn' ? 'Хуулах' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'Одоо чиглүүлж буй хаяг (Хэзээ ч сольж болно)' : 'Current Destination URL'}
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#F7F8FA] border border-black/[0.06] font-mono text-[11px] text-[#1F2024] break-all">
                    {activeSelectedQr.targetUrl}
                  </div>
                </div>

                {activeSelectedQr.note && (
                  <p className="text-[11px] text-[#5F616A] leading-relaxed">
                    {activeSelectedQr.note}
                  </p>
                )}
              </div>

              {/* Poster Caption Toggle & Downloads */}
              <div className="space-y-3 pt-2 border-t border-black/[0.06]">
                <label className="flex items-center gap-2 text-xs text-[#5F616A] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includePosterCaption}
                    onChange={(e) => setIncludePosterCaption(e.target.checked)}
                    className="rounded border-black/20"
                  />
                  <span>
                    {lang === 'mn'
                      ? 'PNG татахад гарчиг ба холбоос доор нь бичих'
                      : 'Include title & URL caption in PNG download'}
                  </span>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      downloadQrPng({
                        filename: `qr-${activeSelectedQr.slug}`,
                        value: getDynamicShortUrl(activeSelectedQr.slug),
                        fgColor: activeSelectedQr.fgColor,
                        bgColor: activeSelectedQr.bgColor,
                        errorLevel: activeSelectedQr.errorLevel,
                        includeLogo: activeSelectedQr.includeLogo,
                        monogram: orgMonogram,
                        accentColor: siteSettings.accentPrimary,
                        captionTitle: includePosterCaption
                          ? pickLang(lang, activeSelectedQr.titleMn, activeSelectedQr.titleEn)
                          : undefined,
                        captionSub: includePosterCaption
                          ? `/?qr=${activeSelectedQr.slug}`
                          : undefined,
                      })
                    }
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="py-2.5 px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'mn' ? 'PNG татах (1024px)' : 'Download PNG'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadQrSvg({
                        filename: `qr-${activeSelectedQr.slug}`,
                        value: getDynamicShortUrl(activeSelectedQr.slug),
                        fgColor: activeSelectedQr.fgColor,
                        bgColor: activeSelectedQr.bgColor,
                        errorLevel: activeSelectedQr.errorLevel,
                        includeLogo: activeSelectedQr.includeLogo,
                        monogram: orgMonogram,
                        accentColor: siteSettings.accentPrimary,
                      })
                    }
                    className="py-2.5 px-3.5 rounded-xl border border-black/[0.12] bg-white text-[#1F2024] text-xs font-semibold hover:bg-[#F7F8FA] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'mn' ? 'SVG вектор' : 'Download SVG'}</span>
                  </button>
                </div>

                <a
                  href={`/?qr=${encodeURIComponent(activeSelectedQr.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl border border-black/[0.08] bg-[#F7F8FA] text-[#1F2024] text-xs font-medium hover:bg-[#ECEEF2] inline-flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'mn' ? 'Шилжилтийг туршиж үзэх' : 'Test Dynamic Redirect'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Scan Telemetry Breakdown */}
              <div className="pt-3 border-t border-black/[0.06] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1F2024]">
                    {lang === 'mn' ? 'Уншилтын статистик' : 'Scan Telemetry'}
                  </span>
                  {selectedScanStats.total > 0 && (
                    <button
                      type="button"
                      onClick={() => void clearQrScansForCode(activeSelectedQr.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5F616A] hover:text-red-600 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{lang === 'mn' ? 'Тоолуур тэглэх' : 'Reset Scans'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.05]">
                    <div className="font-mono tabular-nums text-base font-bold text-[#1F2024]">
                      {selectedScanStats.total}
                    </div>
                    <div className="text-[10px] text-[#5F616A]">
                      {lang === 'mn' ? 'Нийт' : 'Total'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.05]">
                    <div className="font-mono tabular-nums text-base font-bold text-[#1F2024] inline-flex items-center justify-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-[#5F616A]" />
                      {selectedScanStats.mobile}
                    </div>
                    <div className="text-[10px] text-[#5F616A]">
                      {lang === 'mn' ? 'Утас' : 'Mobile'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.05]">
                    <div className="font-mono tabular-nums text-base font-bold text-[#1F2024] inline-flex items-center justify-center gap-1">
                      <Monitor className="w-3.5 h-3.5 text-[#5F616A]" />
                      {selectedScanStats.desktop}
                    </div>
                    <div className="text-[10px] text-[#5F616A]">
                      {lang === 'mn' ? 'Компьютер' : 'Desktop'}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-[#7C7E88] flex items-center justify-between">
                  <span>{lang === 'mn' ? 'Сүүлд уншсан:' : 'Last scanned:'}</span>
                  <span className="font-mono tabular-nums">
                    {selectedScanStats.lastScanTs
                      ? formatDateTime({ seconds: selectedScanStats.lastScanTs / 1000 }, lang)
                      : '—'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-black/[0.08] p-6 text-center space-y-2">
              <QrCode className="w-8 h-8 text-[#7C7E88] mx-auto" />
              <div className="text-sm font-semibold text-[#1F2024]">
                {lang === 'mn' ? 'QR кодын урьдчилсан харагдац' : 'Live QR Preview Studio'}
              </div>
              <p className="text-xs text-[#5F616A]">
                {lang === 'mn'
                  ? 'Шинэ QR код үүсгэх эсвэл жагсаалтаас сонгоход энд харагдана.'
                  : 'Create or select a QR code to preview, customize, and download PNG/SVG files.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Dynamic QR Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-black/[0.08] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-black/[0.06]">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1F2024]">
                  {editingQr
                    ? lang === 'mn'
                      ? 'Динамик QR код засах'
                      : 'Edit Dynamic QR Code'
                    : lang === 'mn'
                      ? 'Шинэ динамик QR код үүсгэх'
                      : 'Create Dynamic QR Code'}
                </h3>
                <p className="text-xs text-[#5F616A] mt-0.5">
                  {editingQr
                    ? lang === 'mn'
                      ? 'Богино код хэвээр үлдэх тул хэвлэсэн QR кодоо солих шаардлагагүй.'
                      : 'The short link stays identical so printed QR codes continue working seamlessly.'
                    : lang === 'mn'
                      ? 'Өөрийн сайтын хэсэг эсвэл гадны ямар ч холбоос руу чиглүүлэх QR үүсгэнэ.'
                      : 'Point this dynamic QR code to any internal section or external HTTPS link.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.common.close}
                className="p-2 rounded-xl hover:bg-[#F7F8FA] text-[#5F616A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-5">
              {/* Live Mini Preview Strip inside Modal */}
              <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] flex flex-col sm:flex-row items-center gap-4">
                <div
                  className="p-2 rounded-xl border border-black/[0.08] shrink-0"
                  style={{ backgroundColor: form.bgColor }}
                >
                  <QrCodeGraphic
                    value={getDynamicShortUrl(previewSlug)}
                    fgColor={form.fgColor}
                    bgColor={form.bgColor}
                    errorLevel={form.errorLevel}
                    includeLogo={form.includeLogo}
                    monogram={orgMonogram}
                    accentColor={siteSettings.accentPrimary}
                    size={96}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                  <div className="text-[11px] font-semibold text-[#5F616A]">
                    {lang === 'mn' ? 'QR дотор кодлогдох хаяг:' : 'Encoded Dynamic URL:'}
                  </div>
                  <div className="font-mono text-xs font-bold text-[#1F2024] break-all">
                    {getDynamicShortUrl(previewSlug)}
                  </div>
                  <div className="text-[11px] text-[#7C7E88] font-mono truncate">
                    → {form.targetUrl || '—'}
                  </div>
                </div>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'QR кодын нэр (MN) *' : 'QR Title (MN) *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={form.titleMn}
                    onChange={(e) => setForm((p) => ({ ...p, titleMn: e.target.value }))}
                    placeholder="ж.нь: 2026 Хаврын уулзалтын бүртгэл"
                    className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'QR кодын нэр (EN) *' : 'QR Title (EN) *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={form.titleEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({
                        ...p,
                        titleEn: val,
                        slug: !editingQr && !slugTouched ? sanitizeQrSlug(val) : p.slug,
                      }));
                    }}
                    placeholder="e.g. Spring Forum Registration"
                    className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                  />
                </div>
              </div>

              {/* Slug & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'Богино код (Slug) *' : 'Short Slug *'}
                  </label>
                  <div className="flex items-center rounded-xl border border-black/[0.12] overflow-hidden bg-white">
                    <span className="px-2.5 py-2 bg-[#F7F8FA] border-r border-black/[0.08] font-mono text-xs text-[#5F616A] shrink-0">
                      ?qr=
                    </span>
                    <input
                      type="text"
                      required
                      disabled={Boolean(editingQr)}
                      maxLength={64}
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((p) => ({
                          ...p,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                        }));
                      }}
                      placeholder="spring-forum"
                      className="w-full px-3 py-2 font-mono text-xs disabled:bg-[#F7F8FA] disabled:text-[#5F616A]"
                    />
                  </div>
                  <p className="text-[11px] text-[#7C7E88]">
                    {editingQr
                      ? lang === 'mn'
                        ? 'Хэвлэсэн QR эвдрэхгүй байх үүднээс богино код түгжигдсэн.'
                        : 'Locked after creation so printed QR codes remain valid.'
                      : lang === 'mn'
                        ? 'Зөвхөн жижиг латин үсэг, тоо, "-" ашиглана (2–64 тэмдэгт).'
                        : 'Lowercase letters, numbers, hyphens only (2–64 chars).'}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#1F2024]">
                    {lang === 'mn' ? 'Ангилал' : 'Category'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as QrCategory }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm bg-white"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {pickLang(lang, c.labelMn, c.labelEn)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target URL + Quick Pickers */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#1F2024]">
                  {lang === 'mn' ? 'Очих зорилтот холбоос (Target URL) *' : 'Target Destination URL *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={1000}
                  value={form.targetUrl}
                  onChange={(e) => setForm((p) => ({ ...p, targetUrl: e.target.value }))}
                  placeholder="https://forms.gle/... эсвэл /#projects"
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] font-mono text-xs"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#7C7E88] mr-1">
                    {lang === 'mn' ? 'Сайтын хэсэг сонгох:' : 'Quick site section:'}
                  </span>
                  {QUICK_DESTINATIONS.map((dest) => (
                    <button
                      key={dest.url}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, targetUrl: dest.url }))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                        form.targetUrl === dest.url
                          ? 'bg-[#1F2024] text-white border-[#1F2024]'
                          : 'bg-[#F7F8FA] text-[#1F2024] border-black/[0.08] hover:border-black/25'
                      }`}
                    >
                      {pickLang(lang, dest.labelMn, dest.labelEn)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1F2024]">
                  {lang === 'mn' ? 'Тэмдэглэл (заавал биш)' : 'Internal Note (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={form.note}
                  onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                  placeholder={
                    lang === 'mn'
                      ? 'ж.нь: Арга хэмжээний тайзны баннер дээр ашиглана'
                      : 'e.g. Printed on event stage banner'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-black/[0.12] text-sm"
                />
              </div>

              {/* Colors & QR Visual Options */}
              <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1F2024]">
                    {lang === 'mn' ? 'QR харагдах байдал' : 'QR Visual Styling'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { label: 'Classic', fg: '#1F2024', bg: '#FFFFFF' },
                      { label: 'Dark Slate', fg: '#FFFFFF', bg: '#1F2024' },
                      { label: 'Indigo', fg: '#312E81', bg: '#FFFFFF' },
                      { label: 'Forest', fg: '#14532D', bg: '#FFFFFF' },
                    ].map((swatch) => (
                      <button
                        key={swatch.label}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, fgColor: swatch.fg, bgColor: swatch.bg }))
                        }
                        className="px-2 py-1 rounded-lg bg-white border border-black/[0.1] text-[11px] font-medium text-[#1F2024] hover:border-black/30 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <span
                          className="w-3 h-3 rounded-xs border border-black/15"
                          style={{ backgroundColor: swatch.fg }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-black/[0.08]">
                    <input
                      type="color"
                      value={form.fgColor}
                      onChange={(e) => setForm((p) => ({ ...p, fgColor: e.target.value }))}
                      className="w-8 h-8 rounded-lg border border-black/10 cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#5F616A]">
                        {lang === 'mn' ? 'QR өнгө' : 'Foreground'}
                      </div>
                      <div className="font-mono text-[11px] text-[#1F2024]">{form.fgColor}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-black/[0.08]">
                    <input
                      type="color"
                      value={form.bgColor}
                      onChange={(e) => setForm((p) => ({ ...p, bgColor: e.target.value }))}
                      className="w-8 h-8 rounded-lg border border-black/10 cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#5F616A]">
                        {lang === 'mn' ? 'Дэвсгэр өнгө' : 'Background'}
                      </div>
                      <div className="font-mono text-[11px] text-[#1F2024]">{form.bgColor}</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-black/[0.08] flex flex-col justify-center">
                    <label className="text-[11px] font-semibold text-[#5F616A]">
                      {lang === 'mn' ? 'Нарийвчлал' : 'Error Level'}
                    </label>
                    <select
                      value={form.includeLogo ? 'H' : form.errorLevel}
                      disabled={form.includeLogo}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, errorLevel: e.target.value as QrErrorLevel }))
                      }
                      className="text-xs font-semibold text-[#1F2024] bg-transparent mt-0.5 disabled:opacity-60"
                    >
                      <option value="M">M (15%)</option>
                      <option value="Q">Q (25%)</option>
                      <option value="H">H (30%)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#1F2024] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.includeLogo}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          includeLogo: e.target.checked,
                          errorLevel: e.target.checked ? 'H' : p.errorLevel,
                        }))
                      }
                      className="rounded border-black/20"
                    />
                    <span>
                      {lang === 'mn'
                        ? `Төв хэсэгт "${orgMonogram}" тэмдэг оруулах`
                        : `Show centered "${orgMonogram}" brand badge`}
                    </span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#1F2024] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                      className="rounded border-black/20"
                    />
                    <span>{lang === 'mn' ? 'Идэвхтэй (шууд чиглүүлнэ)' : 'Active (redirect enabled)'}</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-black/[0.12] text-xs font-semibold text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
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
                  className="px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? lang === 'mn'
                      ? 'Хадгалж байна...'
                      : 'Saving...'
                    : t.admin.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
