import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  MapPin,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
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
} from '../types';
import {
  detectCloudDriveProvider,
  resolveCloudDownloadUrl,
  resolveCloudViewUrl,
} from '../utils/cloudDrive';
import { ResilientImage } from './ResilientImage';

interface PublicSectionsProps {
  sectionId?: 'stats' | 'projects' | 'partners' | 'news' | 'reports';
  selectedProjectCategory: ProjectCategory | 'all';
  onSelectProjectCategory: (category: ProjectCategory | 'all') => void;
  onJoinVolunteer: () => void;
}

export const PublicSections: React.FC<PublicSectionsProps> = ({
  sectionId,
  selectedProjectCategory,
  onSelectProjectCategory,
  onJoinVolunteer,
}) => {
  const { lang, stats, projects, partners, news, reports, siteSettings, siteDesign, loadingData } =
    useAppData();
  const t = UI_TEXT[lang];
  const isEditorialLayout = siteDesign.heroLayout === 'editorial_banner';
  const isMinimalLayout = siteDesign.heroLayout === 'minimal';
  const isDirectoryLayout = siteDesign.heroLayout === 'compact_directory';
  const isCampaignLayout = siteDesign.heroLayout === 'campaign_focus';

  const [projectStatusFilter, setProjectStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [projectSearch, setProjectSearch] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const [partnerTypeFilter, setPartnerTypeFilter] = useState<PartnerType | 'all'>('all');
  const [activePartner, setActivePartner] = useState<Partner | null>(null);
  const [newsCategoryFilter, setNewsCategoryFilter] = useState<NewsCategory | 'all'>('all');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const [reportTypeFilter, setReportTypeFilter] = useState<ReportType | 'all'>('all');
  const [activeReport, setActiveReport] = useState<ReportDocument | null>(null);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return projects.filter((p) => {
      if (!p.published) return false;
      if (selectedProjectCategory !== 'all' && p.category !== selectedProjectCategory) return false;
      if (projectStatusFilter !== 'all' && p.status !== projectStatusFilter) return false;
      if (q) {
        const hay = `${p.titleMn} ${p.titleEn} ${p.summaryMn} ${p.summaryEn} ${p.locationMn} ${p.locationEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedProjectCategory, projectStatusFilter, projectSearch]);

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      if (!p.published) return false;
      if (partnerTypeFilter !== 'all' && p.type !== partnerTypeFilter) return false;
      return true;
    });
  }, [partners, partnerTypeFilter]);

  const partnerMarqueeRows = useMemo(() => {
    if (filteredPartners.length === 0) {
      return { rowOne: [] as Partner[], rowTwo: [] as Partner[] };
    }
    const buildSegment = (base: Partner[]): Partner[] => {
      const repeatCount = Math.max(2, Math.ceil(10 / base.length));
      const out: Partner[] = [];
      for (let i = 0; i < repeatCount; i += 1) {
        out.push(...base);
      }
      return out;
    };

    if (filteredPartners.length >= 4) {
      const even = filteredPartners.filter((_, idx) => idx % 2 === 0);
      const odd = filteredPartners.filter((_, idx) => idx % 2 === 1);
      return {
        rowOne: buildSegment(even),
        rowTwo: buildSegment(odd),
      };
    }

    if (filteredPartners.length >= 2) {
      return {
        rowOne: buildSegment(filteredPartners),
        rowTwo: buildSegment([...filteredPartners.slice(1), filteredPartners[0]]),
      };
    }

    return {
      rowOne: buildSegment(filteredPartners),
      rowTwo: buildSegment(filteredPartners),
    };
  }, [filteredPartners]);

  const filteredNews = useMemo(() => {
    return news.filter((n) => {
      if (!n.published) return false;
      if (newsCategoryFilter !== 'all' && n.category !== newsCategoryFilter) return false;
      return true;
    });
  }, [news, newsCategoryFilter]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (!r.published) return false;
      if (reportTypeFilter !== 'all' && r.reportType !== reportTypeFilter) return false;
      return true;
    });
  }, [reports, reportTypeFilter]);

  const handleDownloadReport = (report: ReportDocument) => {
    const resolvedDownload = resolveCloudDownloadUrl(report.downloadUrl || '');
    if (resolvedDownload) {
      const link = document.createElement('a');
      link.href = resolvedDownload;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      return;
    }

    const title = pickLang(lang, report.titleMn, report.titleEn);
    const summary = pickLang(lang, report.summaryMn, report.summaryEn);
    const highlights = pickLang(lang, report.highlightsMn, report.highlightsEn);
    const org = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);

    const content = [
      `${org} — ${t.reports.types[report.reportType]} (${report.year})`,
      '============================================================',
      title,
      '',
      summary,
      '',
      `${t.reports.keyHighlights}:`,
      highlights || '-',
      '',
      `${report.pages} ${t.reports.pages} | ${report.fileSize}`,
      `${siteSettings.contactEmail} | ${siteSettings.contactPhone}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.id}-${report.year}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const publishedStats = useMemo(() => stats.filter((s) => s.published), [stats]);

  const show = (id: 'stats' | 'projects' | 'partners' | 'news' | 'reports') =>
    !sectionId || sectionId === id;

  return (
    <>
      {/* SECTION 2: IMPACT STATISTICS */}
      {show('stats') && (
      <section id="stats" className="site-section site-surface-subtle">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.stats.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.stats.sectionSubtitle}
              </p>
            </div>
          </div>

          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-44 site-card bg-white dark:bg-[#1F2128] border border-black/[0.06] dark:border-white/[0.08] animate-pulse"
                />
              ))}
            </div>
          ) : isEditorialLayout || isMinimalLayout ? (
            <div className="bg-white dark:bg-[#1F2128] site-card border border-black/[0.08] dark:border-white/[0.1] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-black/[0.08] dark:divide-white/[0.1] overflow-hidden">
              {publishedStats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className="p-5 sm:p-7 flex flex-col justify-between gap-4 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#7C7E88] dark:text-[#8F93A2]">
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <span className="truncate">{pickLang(lang, stat.periodMn, stat.periodEn)}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div
                      className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight"
                      style={{
                        color:
                          idx % 2 === 0
                            ? 'var(--accent-primary-text)'
                            : 'var(--accent-secondary-dark)',
                      }}
                    >
                      {stat.value}
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--ink-primary)] leading-snug">
                      {pickLang(lang, stat.labelMn, stat.labelEn)}
                    </h3>
                  </div>
                  <p className="text-xs text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                    {pickLang(lang, stat.descriptionMn, stat.descriptionEn)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                isCampaignLayout
                  ? 'md:grid-cols-2 gap-4 sm:gap-5'
                  : 'sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
              } w-full`}
            >
              {publishedStats.map((stat) => {
                const isDark = stat.variant === 'dark';
                const isLime = stat.variant === 'lime';
                const cardClasses = isDark
                  ? 'site-surface-dark border-transparent dark:border-white/[0.08]'
                  : isLime
                    ? 'border-transparent'
                    : 'bg-white dark:bg-[#1F2128] text-[var(--ink-primary)] border-black/[0.08] dark:border-white/[0.1]';

                const cardStyle = isLime
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }
                  : undefined;

                const valueStyle = isDark
                  ? { color: 'var(--accent-primary)' }
                  : stat.variant === 'lavender'
                    ? { color: 'var(--accent-secondary-dark)' }
                    : undefined;

                return (
                  <div
                    key={stat.id}
                    style={cardStyle}
                    className={`site-card p-5 sm:p-6 min-w-0 w-full border flex flex-col justify-between gap-5 ${cardClasses}`}
                  >
                    <div className="space-y-2 min-w-0">
                      <div
                        className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight break-words"
                        style={valueStyle}
                      >
                        {stat.value}
                      </div>
                      <h3 className="font-display text-base font-bold leading-snug break-words">
                        {pickLang(lang, stat.labelMn, stat.labelEn)}
                      </h3>
                    </div>
                    <div className="space-y-2 min-w-0">
                      <p
                        className={`text-xs leading-relaxed break-words ${
                          isDark
                            ? 'text-white/75'
                            : isLime
                              ? 'opacity-85'
                              : 'text-[#5F616A] dark:text-[#B4B7C3]'
                        }`}
                      >
                        {pickLang(lang, stat.descriptionMn, stat.descriptionEn)}
                      </p>
                      <p
                        className={`text-[11px] font-mono tabular-nums break-words ${
                          isDark
                            ? 'text-white/55'
                            : isLime
                              ? 'opacity-70'
                              : 'text-[#7C7E88] dark:text-[#8F93A2]'
                        }`}
                      >
                        {pickLang(lang, stat.periodMn, stat.periodEn)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 3: PROJECTS & PROGRAMS */}
      {show('projects') && (
      <section id="projects" className="site-section site-surface-canvas">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-6 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.projects.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.projects.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto min-w-0">
              <div className="relative flex-1 sm:flex-initial min-w-0">
                <Search className="w-4 h-4 text-[#7C7E88] dark:text-[#8F93A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder={t.projects.searchPlaceholder}
                  className="pl-9 pr-4 py-2.5 text-sm rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#F7F8FA] dark:bg-[#1F2128] text-[#1F2024] dark:text-[#F4F5F7] placeholder:text-[#7C7E88] dark:placeholder:text-[#8F93A2] focus:bg-white dark:focus:bg-[#252730] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6] w-full sm:w-56 min-w-0"
                />
              </div>
              <select
                value={projectStatusFilter}
                onChange={(e) => setProjectStatusFilter(e.target.value as ProjectStatus | 'all')}
                aria-label="Filter by status"
                className="px-3.5 py-2.5 text-sm rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-white dark:bg-[#1F2128] text-[#1F2024] dark:text-[#F4F5F7] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6] w-full sm:w-auto min-w-0"
              >
                <option value="all">{t.projects.statuses.all}</option>
                <option value="active">{t.projects.statuses.active}</option>
                <option value="completed">{t.projects.statuses.completed}</option>
                <option value="upcoming">{t.projects.statuses.upcoming}</option>
              </select>
            </div>
          </div>

          {/* Interactive category filter bar (wraps cleanly on mobile so no item is cut off) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F7F8FA] dark:bg-[#181A20] border border-transparent dark:border-white/[0.08] rounded-2xl w-full sm:w-fit mb-8">
            {(['all', 'education', 'health', 'environment', 'community'] as const).map((cat) => {
              const active = selectedProjectCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectProjectCategory(cat)}
                  className={`min-h-[38px] px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                      : 'text-[#5F616A] dark:text-[#B4B7C3] hover:text-[#1F2024] dark:hover:text-white'
                  }`}
                >
                  {cat === 'all' ? t.projects.all : t.projects.categories[cat]}
                </button>
              );
            })}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-16 px-4 text-center rounded-3xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F7F8FA] dark:bg-[#181A20]">
              <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3]">{t.projects.empty}</p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                isEditorialLayout
                  ? 'lg:grid-cols-2 gap-5 sm:gap-6'
                  : 'md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
              } w-full`}
            >
              {filteredProjects.map((project, idx) => {
                const isWide =
                  !isDirectoryLayout &&
                  !isMinimalLayout &&
                  (isEditorialLayout
                    ? idx === 0 && filteredProjects.length >= 2
                    : idx === 0 && filteredProjects.length >= 3);
                const progressPct =
                  project.targetAmount > 0
                    ? Math.min(100, Math.round((project.raisedAmount / project.targetAmount) * 100))
                    : 0;

                return (
                  <article
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    className={`group site-card border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1F2128] overflow-hidden flex flex-col w-full min-w-0 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 ${
                      isWide
                        ? isEditorialLayout
                          ? 'lg:col-span-2 lg:flex-row'
                          : 'md:col-span-2 lg:col-span-2 lg:flex-row'
                        : isEditorialLayout
                          ? 'sm:flex-row'
                          : ''
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden shrink-0 w-full ${
                        isWide
                          ? 'aspect-[4/3] lg:aspect-auto lg:w-[46%]'
                          : isEditorialLayout
                            ? 'aspect-[4/3] sm:aspect-auto sm:w-[38%]'
                            : 'aspect-[4/3]'
                      }`}
                    >
                      <ResilientImage
                        src={project.imageUrl}
                        alt={pickLang(lang, project.titleMn, project.titleEn)}
                        className="group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>

                    <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-5 min-w-0">
                      <div className="space-y-3 min-w-0">
                        {/* Clean unboxed metadata (Zero-Pill discipline) */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5F616A] dark:text-[#B4B7C3]">
                          <span className="font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.projects.categories[project.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{t.projects.statuses[project.status]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="break-words">{pickLang(lang, project.locationMn, project.locationEn)}</span>
                        </div>

                        <h3 className="font-display text-lg sm:text-xl font-bold text-[#1F2024] dark:text-[#F4F5F7] leading-snug break-words group-hover:underline decoration-2 underline-offset-4">
                          {pickLang(lang, project.titleMn, project.titleEn)}
                        </h3>

                        <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed line-clamp-3 break-words">
                          {pickLang(lang, project.summaryMn, project.summaryEn)}
                        </p>

                        {isCampaignLayout && project.targetAmount > 0 && (
                          <div className="pt-1 space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#5F616A] dark:text-[#B4B7C3]">
                              <span>{lang === 'mn' ? 'Гүйцэтгэл' : 'Progress'}</span>
                              <span>{progressPct}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden site-btn">
                              <div
                                className="h-full"
                                style={{
                                  width: `${progressPct}%`,
                                  backgroundColor: 'var(--accent-primary)',
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F616A] dark:text-[#B4B7C3]">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {new Intl.NumberFormat('en-US').format(project.beneficiaries)}{' '}
                          {t.projects.beneficiaries}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.projects.viewDetails}
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 4: PARTNER ORGANIZATIONS */}
      {show('partners') && (
      <section id="partners" className="site-section site-surface-subtle">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.partners.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.partners.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-[#1F2128] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] w-full md:w-fit">
              {(['all', 'international', 'cso', 'government', 'private'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPartnerTypeFilter(type)}
                  className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    partnerTypeFilter === type
                      ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                      : 'text-[#5F616A] dark:text-[#B4B7C3] hover:text-[#1F2024] dark:hover:text-white'
                  }`}
                >
                  {type === 'all' ? t.partners.all : t.partners.types[type]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredPartners.length === 0 ? (
          <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-12 px-4 text-center site-card bg-white dark:bg-[#1F2128] border border-black/[0.08] dark:border-white/[0.1]">
              <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3]">
                {lang === 'mn'
                  ? 'Энэ ангилалд хамтрагч байгууллага бүртгэгдээгүй байна.'
                  : 'No partner organizations found in this category.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[1440px] mx-auto space-y-4 sm:space-y-5">
            {[
              { items: partnerMarqueeRows.rowOne, direction: 'left' as const, rowKey: 'row-1' },
              { items: partnerMarqueeRows.rowTwo, direction: 'right' as const, rowKey: 'row-2' },
            ].map(({ items, direction, rowKey }) => (
              <div key={`${partnerTypeFilter}-${rowKey}`} className="partner-marquee-viewport py-1">
                <div
                  className={`partner-marquee-track ${
                    direction === 'left'
                      ? 'partner-marquee-track--left'
                      : 'partner-marquee-track--right'
                  }`}
                >
                  {[0, 1].map((dupIdx) => (
                    <div
                      key={dupIdx}
                      aria-hidden={dupIdx === 1}
                      className={`partner-marquee-group ${
                        dupIdx === 1 ? 'partner-marquee-clone' : ''
                      }`}
                    >
                      {items.map((partner, idx) => {
                        const isDarkMark = (idx + (direction === 'right' ? 1 : 0)) % 2 === 0;
                        return (
                          <button
                            key={`${rowKey}-${dupIdx}-${partner.id}-${idx}`}
                            type="button"
                            tabIndex={dupIdx === 1 ? -1 : 0}
                            onClick={() => setActivePartner(partner)}
                            className="group shrink-0 inline-flex items-center gap-3.5 px-4 sm:px-5 py-3 sm:py-3.5 site-card-sm bg-white dark:bg-[#1F2128] border border-black/[0.08] dark:border-white/[0.1] hover:border-black/25 dark:hover:border-white/25 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E8CE6]"
                          >
                            <span
                              className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono text-xs sm:text-sm font-bold tracking-wider shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                                isDarkMark
                                  ? 'site-surface-dark border border-transparent dark:border-white/[0.1]'
                                  : 'bg-[#F4F5F8] dark:bg-[#272A34] text-[var(--ink-primary)] border border-black/[0.08] dark:border-white/[0.1]'
                              }`}
                              style={isDarkMark ? { color: 'var(--accent-primary)' } : undefined}
                            >
                              {partner.logoMonogram}
                            </span>

                            <span className="min-w-0">
                              <span className="block font-display text-sm sm:text-[15px] font-bold text-[var(--ink-primary)] whitespace-nowrap leading-snug">
                                {pickLang(lang, partner.nameMn, partner.nameEn)}
                              </span>
                              <span className="flex items-center gap-1.5 text-[11px] text-[#5F616A] dark:text-[#B4B7C3] whitespace-nowrap mt-0.5">
                                <span>{t.partners.types[partner.type]}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{partner.sinceYear}</span>
                              </span>
                            </span>

                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-[#7C7E88] dark:text-[#8F93A2] opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0 ml-1"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {/* SECTION 5: NEWS & ARTICLES */}
      {show('news') && (
      <section id="news" className="site-section site-surface-canvas">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.news.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.news.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F7F8FA] dark:bg-[#181A20] border border-transparent dark:border-white/[0.08] rounded-2xl w-full md:w-fit">
              {(['all', 'news', 'story', 'event', 'press'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewsCategoryFilter(cat)}
                  className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    newsCategoryFilter === cat
                      ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                      : 'text-[#5F616A] dark:text-[#B4B7C3] hover:text-[#1F2024] dark:hover:text-white'
                  }`}
                >
                  {cat === 'all' ? t.news.all : t.news.categories[cat]}
                </button>
              ))}
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <div className="py-14 px-4 text-center rounded-3xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F7F8FA] dark:bg-[#181A20]">
              <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3]">{t.news.empty}</p>
            </div>
          ) : isMinimalLayout ? (
            <div className="bg-white dark:bg-[#1F2128] site-card border border-black/[0.08] dark:border-white/[0.1] divide-y divide-black/[0.06] dark:divide-white/[0.08] overflow-hidden">
              {filteredNews.map((article) => (
                <article
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className="group p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 cursor-pointer hover:bg-[#FAFBFD] dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="w-full sm:w-40 aspect-[16/10] shrink-0 overflow-hidden site-card-sm">
                    <ResilientImage
                      src={article.imageUrl}
                      alt={pickLang(lang, article.titleMn, article.titleEn)}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {t.news.categories[article.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{article.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.author}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--ink-primary)] leading-snug group-hover:underline underline-offset-4">
                      {pickLang(lang, article.titleMn, article.titleEn)}
                    </h3>
                    <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] line-clamp-2 leading-relaxed">
                      {pickLang(lang, article.excerptMn, article.excerptEn)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)] shrink-0">
                    {t.news.readMore}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 w-full">
              {filteredNews.map((article, idx) => {
                const isEditorialLead =
                  (isEditorialLayout || siteDesign.heroLayout === 'split') &&
                  idx === 0 &&
                  filteredNews.length >= 2;
                return (
                  <article
                    key={article.id}
                    onClick={() => setActiveArticle(article)}
                    className={`group site-card border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1F2128] overflow-hidden flex flex-col w-full min-w-0 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 ${
                      isEditorialLead ? 'md:col-span-3 md:flex-row' : ''
                    }`}
                  >
                    <div
                      className={`overflow-hidden shrink-0 ${
                        isEditorialLead ? 'w-full md:w-[46%] aspect-[4/3] md:aspect-auto' : 'w-full aspect-[4/3]'
                      }`}
                    >
                      <ResilientImage
                        src={article.imageUrl}
                        alt={pickLang(lang, article.titleMn, article.titleEn)}
                        className="group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-4 min-w-0">
                      <div className="space-y-2.5 min-w-0">
                        <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.news.categories[article.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{article.publishedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {article.readMinutes} {t.news.minRead}
                          </span>
                        </div>

                        <h3
                          className={`font-display font-bold text-[#1F2024] dark:text-[#F4F5F7] leading-snug break-words group-hover:underline decoration-2 underline-offset-4 ${
                            isEditorialLead ? 'text-xl sm:text-2xl' : 'text-lg'
                          }`}
                        >
                          {pickLang(lang, article.titleMn, article.titleEn)}
                        </h3>

                        <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed line-clamp-3 break-words">
                          {pickLang(lang, article.excerptMn, article.excerptEn)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#5F616A] dark:text-[#B4B7C3] truncate">{article.author}</span>
                        <span className="font-semibold text-[#1F2024] dark:text-[#F4F5F7] inline-flex items-center gap-1 shrink-0">
                          {t.news.readMore}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 6: ANNUAL REPORTS & RESEARCH LIBRARY */}
      {show('reports') && (
      <section id="reports" className="site-section site-surface-subtle">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-6 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.reports.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.reports.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-[#1F2128] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] w-full md:w-fit">
              {(['all', 'annual', 'research', 'policy', 'financial'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setReportTypeFilter(type)}
                  className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    reportTypeFilter === type
                      ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                      : 'text-[#5F616A] dark:text-[#B4B7C3] hover:text-[#1F2024] dark:hover:text-white'
                  }`}
                >
                  {type === 'all' ? t.reports.all : t.reports.types[type]}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-3xl bg-white dark:bg-[#1F2128] border border-black/[0.08] dark:border-white/[0.1]">
              <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3]">{t.reports.empty}</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1F2128] site-card border border-black/[0.08] dark:border-white/[0.1] divide-y divide-black/[0.06] dark:divide-white/[0.08] overflow-hidden w-full min-w-0">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 hover:bg-[#FAFBFD] dark:hover:bg-white/[0.03] transition-colors min-w-0"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl site-surface-dark border border-transparent dark:border-white/[0.1] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {t.reports.types[report.reportType]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{report.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {report.pages} {t.reports.pages}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{report.fileSize}</span>
                        {(() => {
                          const driveInfo = detectCloudDriveProvider(report.downloadUrl || '');
                          if (!driveInfo.isExternalCloud) return null;
                          return (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[var(--ink-primary)]">
                                {lang === 'mn' ? driveInfo.labelMn : driveInfo.labelEn}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)] leading-snug break-words">
                        {pickLang(lang, report.titleMn, report.titleEn)}
                      </h3>
                      <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed max-w-2xl break-words">
                        {pickLang(lang, report.summaryMn, report.summaryEn)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveReport(report)}
                      className="site-btn min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] border border-black/[0.12] dark:border-white/[0.14] hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t.reports.preview}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(report)}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                      className="site-btn min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.reports.download}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      )}

      {/* PROJECT DETAIL MODAL */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="bg-white dark:bg-[#1A1C23] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/[0.12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9]">
              <ResilientImage
                src={activeProject.imageUrl}
                alt={pickLang(lang, activeProject.titleMn, activeProject.titleEn)}
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label={t.common.close}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 dark:bg-[#1A1C23]/95 text-[#1F2024] dark:text-white flex items-center justify-center hover:bg-white dark:hover:bg-[#252730] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-2">
                  <span className="font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                    {t.projects.categories[activeProject.category]}
                  </span>
                  <span>·</span>
                  <span>{t.projects.statuses[activeProject.status]}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {pickLang(lang, activeProject.locationMn, activeProject.locationEn)}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1F2024] dark:text-[#F4F5F7]">
                  {pickLang(lang, activeProject.titleMn, activeProject.titleEn)}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-black/[0.08] dark:border-white/[0.1]">
                <div>
                  <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3]">{lang === 'mn' ? 'Төлөв' : 'Status'}</div>
                  <div className="font-display text-base font-bold text-[#1F2024] dark:text-[#F4F5F7] mt-0.5">
                    {t.projects.statuses[activeProject.status]}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] capitalize">{t.projects.beneficiaries}</div>
                  <div className="font-mono tabular-nums text-base font-bold text-[#1F2024] dark:text-[#F4F5F7] mt-0.5">
                    {new Intl.NumberFormat('en-US').format(activeProject.beneficiaries)}
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-[15px] text-[#3B3B40] dark:text-[#D1D4DF] leading-relaxed whitespace-pre-line">
                {pickLang(lang, activeProject.descriptionMn, activeProject.descriptionEn)}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#5F616A] dark:text-[#B4B7C3] hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  {t.common.close}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(null);
                    onJoinVolunteer();
                  }}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {t.projects.joinProject}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ARTICLE READER MODAL */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white dark:bg-[#1A1C23] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/[0.12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9]">
              <ResilientImage
                src={activeArticle.imageUrl}
                alt={pickLang(lang, activeArticle.titleMn, activeArticle.titleEn)}
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label={t.common.close}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 dark:bg-[#1A1C23]/95 text-[#1F2024] dark:text-white flex items-center justify-center hover:bg-white dark:hover:bg-[#252730] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-2">
                <span className="font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                  {t.news.categories[activeArticle.category]}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">{activeArticle.publishedDate}</span>
                <span>·</span>
                <span>{activeArticle.author}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">
                  {activeArticle.readMinutes} {t.news.minRead}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1F2024] dark:text-[#F4F5F7] leading-snug">
                {pickLang(lang, activeArticle.titleMn, activeArticle.titleEn)}
              </h3>
              <p className="text-sm font-medium text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {pickLang(lang, activeArticle.excerptMn, activeArticle.excerptEn)}
              </p>
              <div className="pt-4 border-t border-black/[0.08] dark:border-white/[0.1] text-[15px] text-[#3B3B40] dark:text-[#D1D4DF] leading-relaxed whitespace-pre-line">
                {pickLang(lang, activeArticle.contentMn, activeArticle.contentEn)}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPORT PREVIEW MODAL */}
      {activeReport && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveReport(null)}
        >
          <div
            className="bg-white dark:bg-[#1A1C23] rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/[0.12] p-5 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] font-mono tabular-nums break-words">
                  {t.reports.types[activeReport.reportType]} · {activeReport.year} ·{' '}
                  {activeReport.pages} {t.reports.pages} · {activeReport.fileSize}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1F2024] dark:text-[#F4F5F7] leading-snug">
                  {pickLang(lang, activeReport.titleMn, activeReport.titleEn)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                aria-label={t.common.close}
                className="w-10 h-10 rounded-full bg-[#F7F8FA] dark:bg-[#252730] text-[#1F2024] dark:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
              {pickLang(lang, activeReport.summaryMn, activeReport.summaryEn)}
            </p>

            {(activeReport.highlightsMn || activeReport.highlightsEn) && (
              <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#252730] p-4 sm:p-5 space-y-2">
                <h4 className="font-display text-sm font-bold text-[#1F2024] dark:text-[#F4F5F7]">
                  {t.reports.keyHighlights}
                </h4>
                <div className="text-sm text-[#3B3B40] dark:text-[#D1D4DF] leading-relaxed whitespace-pre-line">
                  {pickLang(lang, activeReport.highlightsMn, activeReport.highlightsEn)}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#5F616A] dark:text-[#B4B7C3] hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06] cursor-pointer"
              >
                {t.common.close}
              </button>
              {(() => {
                const viewUrl = resolveCloudViewUrl(activeReport.downloadUrl || '');
                const driveInfo = detectCloudDriveProvider(activeReport.downloadUrl || '');
                if (!viewUrl || !driveInfo.isExternalCloud) return null;
                return (
                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold border border-black/[0.12] dark:border-white/[0.14] text-[#1F2024] dark:text-[#F4F5F7] hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>
                      {lang === 'mn' ? `${driveInfo.labelMn} нээх` : `Open in ${driveInfo.labelEn}`}
                    </span>
                  </a>
                );
              })()}
              <button
                type="button"
                onClick={() => handleDownloadReport(activeReport)}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {t.reports.download}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PARTNER DETAIL MODAL */}
      {activePartner && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePartner(null)}
        >
          <div
            className="bg-white dark:bg-[#1A1C23] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-black/10 dark:border-white/[0.12] p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-mono text-sm font-bold shrink-0 site-surface-dark border border-transparent dark:border-white/[0.1]"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {activePartner.logoMonogram}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] flex flex-wrap items-center gap-x-1.5">
                    <span>{t.partners.types[activePartner.type]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {lang === 'mn'
                        ? `${activePartner.sinceYear} ${t.partners.since}`
                        : `${t.partners.since} ${activePartner.sinceYear}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1F2024] dark:text-[#F4F5F7] leading-snug break-words">
                    {pickLang(lang, activePartner.nameMn, activePartner.nameEn)}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePartner(null)}
                aria-label={t.common.close}
                className="w-10 h-10 rounded-full bg-[#F7F8FA] dark:bg-[#252730] text-[#1F2024] dark:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-[15px] text-[#3B3B40] dark:text-[#D1D4DF] leading-relaxed">
              {pickLang(lang, activePartner.descriptionMn, activePartner.descriptionEn)}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActivePartner(null)}
                className="site-btn px-5 py-2.5 text-sm font-semibold text-[#5F616A] dark:text-[#B4B7C3] hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06] cursor-pointer"
              >
                {t.common.close}
              </button>
              {activePartner.website && /^https?:\/\//i.test(activePartner.website) && (
                <a
                  href={activePartner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="site-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                >
                  {t.partners.visitSite}
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
