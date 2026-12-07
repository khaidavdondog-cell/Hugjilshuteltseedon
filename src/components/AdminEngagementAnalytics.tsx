import React, { useMemo, useState } from 'react';
import {
  Activity,
  Download,
  Globe,
  Monitor,
  MousePointerClick,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import type { AnalyticsEventCategory, AnalyticsEventName } from '../types';

type TimeRange = '24h' | '7d' | '30d' | 'all';

const EVENT_LABELS: Record<AnalyticsEventName, { mn: string; en: string }> = {
  header_logo_click: { mn: 'Толгойн лого дарсан', en: 'Header Logo Click' },
  header_nav_click: { mn: 'Цэсний холбоос дарсан', en: 'Header Nav Click' },
  header_join_cta: { mn: 'Толгойн "Нэгдэх" CTA', en: 'Header Join CTA' },
  header_theme_toggle: { mn: 'Харанхуй/Цайвар горим', en: 'Theme Mode Toggle' },
  header_lang_switch: { mn: 'Хэл солих (MN/EN)', en: 'Language Switch' },
  header_mobile_menu_toggle: { mn: 'Гар утасны цэс', en: 'Mobile Menu Toggle' },
  engage_tab_switch: { mn: 'Оролцооны таб солих', en: 'Engagement Tab Switch' },
  engage_volunteer_submit: { mn: 'Сайн дурын бүртгэл илгээх', en: 'Volunteer Form Submit' },
  engage_volunteer_reset: { mn: 'Дахин бүртгүүлэх товч', en: 'Volunteer Reset Button' },
  engage_contact_submit: { mn: 'Холбоо барих илгээх', en: 'Contact Form Submit' },
  engage_contact_reset: { mn: 'Шинэ мессеж бичих товч', en: 'Contact Reset Button' },
  footer_nav_click: { mn: 'Хөл хэсгийн холбоос', en: 'Footer Link Click' },
  footer_newsletter_submit: { mn: 'Товхимол захиалах', en: 'Newsletter Subscribe' },
};

const CATEGORY_LABELS: Record<AnalyticsEventCategory, { mn: string; en: string }> = {
  public_header: { mn: 'Толгой цэс (Header)', en: 'PublicHeader' },
  engagement_hub: { mn: 'Оролцоо (EngagementHub)', en: 'EngagementHub' },
  footer: { mn: 'Хөл хэсэг (Footer)', en: 'Footer' },
};

function getTimestampMillis(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: unknown }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: unknown }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

function formatEventTime(ts: unknown, lang: 'mn' | 'en'): string {
  const ms = getTimestampMillis(ts);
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

export const AdminEngagementAnalytics: React.FC = () => {
  const { lang, siteSettings, analyticsEvents, deleteAnalyticsEvent, clearAnalyticsEvents } =
    useAppData();
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [categoryFilter, setCategoryFilter] = useState<AnalyticsEventCategory | 'all'>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const activeGaId = (siteSettings.gaMeasurementId || '').trim();
  const firestoreTrackingActive = siteSettings.firestoreAnalyticsEnabled !== false;

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    const cutoff =
      timeRange === '24h'
        ? now - 24 * 60 * 60 * 1000
        : timeRange === '7d'
          ? now - 7 * 24 * 60 * 60 * 1000
          : timeRange === '30d'
            ? now - 30 * 24 * 60 * 60 * 1000
            : 0;

    return analyticsEvents.filter((evt) => {
      if (categoryFilter !== 'all' && evt.category !== categoryFilter) return false;
      if (cutoff > 0 && getTimestampMillis(evt.createdAt) < cutoff) return false;
      return true;
    });
  }, [analyticsEvents, timeRange, categoryFilter]);

  const metrics = useMemo(() => {
    const total = filteredEvents.length;
    const headerClicks = filteredEvents.filter((e) => e.category === 'public_header').length;
    const engageActions = filteredEvents.filter((e) => e.category === 'engagement_hub').length;
    const conversions = filteredEvents.filter(
      (e) =>
        e.eventName === 'engage_volunteer_submit' ||
        e.eventName === 'engage_contact_submit' ||
        e.eventName === 'footer_newsletter_submit'
    ).length;
    const headerJoinClicks = filteredEvents.filter((e) => e.eventName === 'header_join_cta').length;
    const mobileCount = filteredEvents.filter((e) => e.viewport === 'mobile').length;
    const desktopCount = total - mobileCount;
    const mnCount = filteredEvents.filter((e) => e.language === 'mn').length;
    const enCount = total - mnCount;

    // Breakdown by eventName
    const countsByEvent = new Map<AnalyticsEventName, number>();
    for (const evt of filteredEvents) {
      countsByEvent.set(evt.eventName, (countsByEvent.get(evt.eventName) || 0) + 1);
    }
    const rankedEvents = Array.from(countsByEvent.entries())
      .map(([eventName, count]) => ({
        eventName,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // 7-day daily activity buckets
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyBuckets = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(today.getTime() - (6 - idx) * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const shortLabel = d.toLocaleDateString(lang === 'mn' ? 'mn-MN' : 'en-US', {
        month: 'short',
        day: 'numeric',
      });
      return { key, shortLabel, header: 0, engage: 0, footer: 0, total: 0 };
    });
    const bucketMap = new Map(dailyBuckets.map((b) => [b.key, b]));

    for (const evt of filteredEvents) {
      const key = new Date(getTimestampMillis(evt.createdAt)).toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.total += 1;
        if (evt.category === 'public_header') bucket.header += 1;
        else if (evt.category === 'engagement_hub') bucket.engage += 1;
        else bucket.footer += 1;
      }
    }
    const maxDaily = Math.max(1, ...dailyBuckets.map((b) => b.total));

    return {
      total,
      headerClicks,
      engageActions,
      conversions,
      headerJoinClicks,
      mobileCount,
      desktopCount,
      mnCount,
      enCount,
      rankedEvents,
      dailyBuckets,
      maxDaily,
    };
  }, [filteredEvents, lang]);

  const handleExportCsv = () => {
    const rows = [
      ['timestamp', 'eventName', 'category', 'label', 'language', 'themeMode', 'viewport', 'path'],
      ...filteredEvents.map((e) => [
        new Date(getTimestampMillis(e.createdAt)).toISOString(),
        e.eventName,
        e.category,
        e.label,
        e.language,
        e.themeMode,
        e.viewport,
        e.path,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engagement-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      await clearAnalyticsEvents();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  const mobilePct = metrics.total > 0 ? Math.round((metrics.mobileCount / metrics.total) * 100) : 0;
  const mnPct = metrics.total > 0 ? Math.round((metrics.mnCount / metrics.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header + Controls */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#5F616A]">
            <Activity className="w-3.5 h-3.5" />
            <span>PublicHeader · EngagementHub · Footer · GA4</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2024]">
            {lang === 'mn' ? 'Хэрэглэгчийн оролцооны аналитик' : 'User Engagement Analytics'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5F616A] max-w-2xl">
            {lang === 'mn'
              ? 'Толгой цэс, "Нэгдэх" CTA товч, Сайн дурын болон Холбоо барих хэсгийн бодит харилцан үйлдлүүдийг хувийн мэдээлэл цуглуулахгүйгээр шууд хянана.'
              : 'Live, privacy-safe interaction tracking across PublicHeader navigation, Join CTA clicks, theme/language switches, and EngagementHub conversions.'}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                activeGaId
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#F7F8FA] text-[#5F616A] border border-black/[0.08]'
              }`}
            >
              <span>
                {activeGaId
                  ? `GA4: ${activeGaId}`
                  : lang === 'mn'
                    ? 'GA4 холбоогүй (Тохиргоо цэснээс G-XXXXXXXXXX оруулна)'
                    : 'GA4 not set (add G-XXXXXXXXXX in Settings)'}
              </span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                firestoreTrackingActive
                  ? 'bg-[#F7F8FA] text-[#1F2024] border border-black/[0.08]'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {firestoreTrackingActive
                ? lang === 'mn'
                  ? 'Firestore бүртгэл: Идэвхтэй'
                  : 'Firestore Log: Active'
                : lang === 'mn'
                  ? 'Spark Хэмнэлт: Firestore бичилт 0 (GA4-рүү шууд дамжина)'
                  : 'Spark Saver: 0 Firestore writes (GA4 only)'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Timeframe Selector */}
          <div className="inline-flex items-center rounded-full bg-[#F7F8FA] border border-black/[0.08] p-0.5 text-xs font-semibold">
            {(
              [
                { id: '24h', label: '24h' },
                { id: '7d', label: '7d' },
                { id: '30d', label: '30d' },
                { id: 'all', label: lang === 'mn' ? 'Бүгд' : 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeRange(opt.id)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  timeRange === opt.id ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A] hover:text-[#1F2024]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {filteredEvents.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'mn' ? 'CSV татах' : 'Export CSV'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', labelMn: 'Бүх хэсэг', labelEn: 'All Sources' },
              { id: 'public_header', labelMn: 'PublicHeader', labelEn: 'PublicHeader' },
              { id: 'engagement_hub', labelMn: 'EngagementHub', labelEn: 'EngagementHub' },
              { id: 'footer', labelMn: 'Footer', labelEn: 'Footer' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-[#1F2024] text-white border-[#1F2024]'
                  : 'bg-white text-[#5F616A] border-black/[0.08] hover:text-[#1F2024]'
              }`}
            >
              {lang === 'mn' ? cat.labelMn : cat.labelEn}
            </button>
          ))}
        </div>

        {analyticsEvents.length > 0 && (
          <div>
            {confirmClear ? (
              <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-3 py-1">
                <span className="text-[11px] font-medium text-red-700">
                  {lang === 'mn' ? 'Бүх түүхийг устгах уу?' : 'Clear all tracked events?'}
                </span>
                <button
                  type="button"
                  disabled={clearing}
                  onClick={handleClearAll}
                  className="text-[11px] font-bold text-red-700 hover:underline cursor-pointer"
                >
                  {clearing ? '...' : lang === 'mn' ? 'Тийм' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-[11px] font-medium text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
                >
                  {lang === 'mn' ? 'Болих' : 'Cancel'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F616A] hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{lang === 'mn' ? 'Түүх цэвэрлэх' : 'Clear Log'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-1.5">
          <div className="text-xs text-[#5F616A] flex items-center justify-between">
            <span>{lang === 'mn' ? 'Нийт үйлдэл' : 'Tracked Events'}</span>
            <MousePointerClick className="w-4 h-4 text-[#7C7E88]" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1F2024]">
            {metrics.total}
          </div>
          <div className="text-[11px] text-[#7C7E88]">
            {lang === 'mn' ? 'Сонгосон хугацаанд' : `In selected window (${timeRange})`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-1.5">
          <div className="text-xs text-[#5F616A]">
            {lang === 'mn' ? 'Header харилцан үйлдэл' : 'Header Interactions'}
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1F2024]">
            {metrics.headerClicks}
          </div>
          <div className="text-[11px] text-[#5F616A]">
            {lang === 'mn'
              ? `"Нэгдэх" CTA: ${metrics.headerJoinClicks} удаа`
              : `Join CTA clicks: ${metrics.headerJoinClicks}`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-1.5">
          <div className="text-xs text-[#5F616A]">
            {lang === 'mn' ? 'EngagementHub үйлдэл' : 'EngagementHub Actions'}
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1F2024]">
            {metrics.engageActions}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            {lang === 'mn'
              ? `Амжилттай илгээлт: ${metrics.conversions}`
              : `Completed conversions: ${metrics.conversions}`}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-2">
          <div className="text-xs text-[#5F616A]">
            {lang === 'mn' ? 'Төхөөрөмж ба Хэл' : 'Device & Language'}
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-[#1F2024]">
            <span className="inline-flex items-center gap-1">
              <Monitor className="w-3.5 h-3.5 text-[#5F616A]" />
              {100 - mobilePct}%
            </span>
            <span className="inline-flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5 text-[#5F616A]" />
              {mobilePct}%
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#5F616A]">
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>
              MN {mnPct}% · EN {metrics.total > 0 ? 100 - mnPct : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row: 7-Day Activity + Top Tracked Buttons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Activity Stacked Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-black/[0.08] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#1F2024]">
                {lang === 'mn' ? 'Сүүлийн 7 хоногийн идэвхжил' : '7-Day Interaction Activity'}
              </h3>
              <p className="text-xs text-[#5F616A]">
                {lang === 'mn'
                  ? 'Өдөр бүрийн бүртгэгдсэн товшилт ба илгээлтийн тоо'
                  : 'Daily clicks and submissions grouped by component'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#5F616A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#3B3B40]" />
                Header
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                />
                Engage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
                Footer
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 pt-4 border-t border-black/[0.06]">
            {metrics.dailyBuckets.map((bucket) => {
              const totalHeightPct = Math.max(
                bucket.total > 0 ? 10 : 0,
                Math.round((bucket.total / metrics.maxDaily) * 100)
              );
              const headerShare = bucket.total > 0 ? (bucket.header / bucket.total) * 100 : 0;
              const engageShare = bucket.total > 0 ? (bucket.engage / bucket.total) * 100 : 0;
              const footerShare = bucket.total > 0 ? (bucket.footer / bucket.total) * 100 : 0;

              return (
                <div key={bucket.key} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-[#1F2024]">
                    {bucket.total}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end bg-[#F7F8FA] rounded-lg overflow-hidden p-0.5">
                    {bucket.total > 0 && (
                      <div
                        style={{ height: `${totalHeightPct}%` }}
                        className="w-full rounded-md overflow-hidden flex flex-col justify-end transition-all duration-300"
                      >
                        {bucket.footer > 0 && (
                          <div
                            style={{
                              height: `${footerShare}%`,
                              backgroundColor: 'var(--accent-primary)',
                            }}
                          />
                        )}
                        {bucket.engage > 0 && (
                          <div
                            style={{
                              height: `${engageShare}%`,
                              backgroundColor: 'var(--accent-secondary)',
                            }}
                          />
                        )}
                        {bucket.header > 0 && (
                          <div
                            style={{ height: `${headerShare}%` }}
                            className="bg-[#3B3B40]"
                          />
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-[#7C7E88] truncate max-w-full">
                    {bucket.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ranked Event Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-black/[0.08] p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#1F2024]">
              {lang === 'mn' ? 'Хамгийн их ашиглагдсан товчнууд' : 'Top Tracked Interactions'}
            </h3>
            <p className="text-xs text-[#5F616A]">
              {lang === 'mn'
                ? 'Үйлдлийн төрлөөр ангилсан эзлэх хувь'
                : 'Share of clicks & submissions by tracked hook'}
            </p>
          </div>

          {metrics.rankedEvents.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7C7E88] border border-dashed border-black/[0.1] rounded-2xl px-4">
              {lang === 'mn'
                ? 'Одоогоор бүртгэгдсэн үйлдэл алга. Олон нийтийн нүүр дээрх цэс, "Нэгдэх" товч эсвэл маягтыг ашиглахад энд шууд харагдана.'
                : 'No tracked events in this timeframe yet. Click buttons in PublicHeader or EngagementHub on the public site to see live metrics populate here.'}
            </div>
          ) : (
            <div className="space-y-3">
              {metrics.rankedEvents.slice(0, 7).map((item) => {
                const label = EVENT_LABELS[item.eventName]?.[lang] || item.eventName;
                return (
                  <div key={item.eventName} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#1F2024] truncate">{label}</span>
                      <span className="font-mono tabular-nums text-[#5F616A] shrink-0">
                        {item.count} ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F3F6] overflow-hidden">
                      <div
                        style={{
                          width: `${Math.max(4, item.pct)}%`,
                          backgroundColor: item.eventName.startsWith('engage_')
                            ? 'var(--accent-secondary)'
                            : item.eventName.startsWith('footer_')
                              ? 'var(--accent-primary)'
                              : '#3B3B40',
                        }}
                        className="h-full rounded-full transition-all duration-300"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Event Feed Table */}
      <div className="bg-white rounded-3xl border border-black/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#1F2024]">
              {lang === 'mn' ? 'Сүүлийн үйлдлүүдийн тэмдэглэл' : 'Recent Interaction Log'}
            </h3>
            <p className="text-xs text-[#5F616A]">
              {lang === 'mn'
                ? `Хамгийн сүүлийн ${Math.min(50, filteredEvents.length)} бүртгэлийг харуулж байна`
                : `Showing latest ${Math.min(50, filteredEvents.length)} of ${filteredEvents.length} events`}
            </p>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5F616A]">
            {lang === 'mn'
              ? 'Энэ шүүлтүүрт тохирох үйлдэл одоогоор бүртгэгдээгүй байна.'
              : 'No events recorded for the selected filter yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-black/[0.06] bg-[#FAFBFD] text-[#5F616A]">
                <tr>
                  <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Цаг' : 'Time'}</th>
                  <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Үйлдэл' : 'Event'}</th>
                  <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Эх үүсвэр' : 'Component'}</th>
                  <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Шошго' : 'Target Label'}</th>
                  <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Орчин' : 'Context'}</th>
                  <th className="py-3 px-4 font-semibold text-right">{lang === 'mn' ? 'Устгах' : 'Remove'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {filteredEvents.slice(0, 50).map((evt) => (
                  <tr key={evt.id} className="hover:bg-[#FAFBFD]">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#5F616A] whitespace-nowrap">
                      {formatEventTime(evt.createdAt, lang)}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-[#1F2024] whitespace-nowrap">
                      {EVENT_LABELS[evt.eventName]?.[lang] || evt.eventName}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-0.5 rounded-full bg-[#F7F8FA] border border-black/[0.08] font-mono text-[10px] text-[#5F616A]">
                        {CATEGORY_LABELS[evt.category]?.[lang] || evt.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#1F2024]">
                      {evt.label}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#5F616A] whitespace-nowrap uppercase">
                      {evt.language} · {evt.themeMode} · {evt.viewport}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteAnalyticsEvent(evt.id)}
                        aria-label="Delete event"
                        className="p-1.5 rounded-lg text-[#7C7E88] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
