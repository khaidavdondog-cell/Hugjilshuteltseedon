import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Database,
  LayoutTemplate,
  RefreshCw,
  Rocket,
  Users,
  Zap,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { DEFAULT_SITE_SEO, DEFAULT_SITE_SETTINGS } from '../data/defaultData';

export type SetupJumpTab =
  | 'settings:brand'
  | 'settings:analytics'
  | 'seo'
  | 'design'
  | 'projects'
  | 'team:access'
  | 'team:tools';

interface AdminTemplateSetupCardProps {
  onJumpToTab: (target: SetupJumpTab) => void;
}

export const AdminTemplateSetupCard: React.FC<AdminTemplateSetupCardProps> = ({
  onJumpToTab,
}) => {
  const {
    lang,
    siteSettings,
    siteDesign,
    siteSeo,
    projects,
    isUsingDemoFallback,
    snapshotLastPublishedAt,
    snapshotSizeKb,
    snapshotPublishing,
    publishPublicSnapshot,
  } = useAppData();

  const isMn = lang === 'mn';

  const checklist = useMemo(() => {
    const orgCustomized =
      siteSettings.orgNameMn !== DEFAULT_SITE_SETTINGS.orgNameMn ||
      siteSettings.orgNameEn !== DEFAULT_SITE_SETTINGS.orgNameEn ||
      siteSettings.contactEmail !== DEFAULT_SITE_SETTINGS.contactEmail;

    const logoSet = Boolean(siteSettings.logoUrl && siteSettings.logoUrl.trim().length > 0);
    const gaConnected = Boolean(
      siteSettings.gaMeasurementId && siteSettings.gaMeasurementId.trim().length > 0
    );
    const seoCustomized =
      siteSeo.siteTitleMn !== DEFAULT_SITE_SEO.siteTitleMn ||
      siteSeo.siteTitleEn !== DEFAULT_SITE_SEO.siteTitleEn ||
      siteSeo.ogSiteName !== DEFAULT_SITE_SEO.ogSiteName;
    const designCustomized =
      siteDesign.themePreset !== 'classic' ||
      siteSettings.accentPrimary !== DEFAULT_SITE_SETTINGS.accentPrimary ||
      siteSettings.accentSecondary !== DEFAULT_SITE_SETTINGS.accentSecondary;
    const contentCustomized =
      !isUsingDemoFallback &&
      (projects.length === 0 || projects.some((p) => !p.id.startsWith('proj-')));
    const snapshotPublished = Boolean(snapshotLastPublishedAt);

    return [
      {
        id: 'org',
        done: orgCustomized,
        titleMn: 'Байгууллагын нэр, уриа ба холбоо барих мэдээллээ солих',
        titleEn: 'Replace organization name, tagline & contact details',
        target: 'settings:brand' as SetupJumpTab,
      },
      {
        id: 'logo',
        done: logoSet,
        titleMn: 'Өөрийн лого болон сошиал сувгууд оруулах',
        titleEn: 'Add your organization logo & social channels',
        target: 'settings:brand' as SetupJumpTab,
      },
      {
        id: 'design',
        done: designCustomized,
        titleMn: 'Дизайн загвар, өнгө ба фонтын хэв маяг сонгох',
        titleEn: 'Select design template, color palette & typography',
        target: 'design' as SetupJumpTab,
      },
      {
        id: 'content',
        done: contentCustomized,
        titleMn: 'Жишээ төсөл, мэдээ, тайлан, FAQ-аа өөрийнхөөрөө солих',
        titleEn: 'Replace demo projects, news, reports & FAQs',
        target: 'projects' as SetupJumpTab,
      },
      {
        id: 'seo',
        done: seoCustomized,
        titleMn: 'Шэйр линк (OpenGraph) ба SEO гарчиг шинэчлэх',
        titleEn: 'Update SEO title & social share link preview',
        target: 'seo' as SetupJumpTab,
      },
      {
        id: 'ga4',
        done: gaConnected,
        titleMn: 'Google Analytics 4 (GA4) кодоо холбох',
        titleEn: 'Connect your GA4 Measurement ID (G-XXXXXXXXXX)',
        target: 'settings:analytics' as SetupJumpTab,
      },
      {
        id: 'snapshot',
        done: snapshotPublished,
        titleMn: 'Хурдан олон нийтийн хувилбар (Snapshot) нийтлэх',
        titleEn: 'Publish Spark 1-Read fast public snapshot',
        action: () => void publishPublicSnapshot(false),
      },
    ];
  }, [
    isUsingDemoFallback,
    projects,
    publishPublicSnapshot,
    siteDesign.themePreset,
    siteSeo.ogSiteName,
    siteSeo.siteTitleEn,
    siteSeo.siteTitleMn,
    siteSettings.accentPrimary,
    siteSettings.accentSecondary,
    siteSettings.contactEmail,
    siteSettings.gaMeasurementId,
    siteSettings.logoUrl,
    siteSettings.orgNameEn,
    siteSettings.orgNameMn,
    snapshotLastPublishedAt,
  ]);

  const completedCount = checklist.filter((c) => c.done).length;
  const progressPct = Math.round((completedCount / checklist.length) * 100);

  const formattedSnapTime = snapshotLastPublishedAt
    ? new Date(snapshotLastPublishedAt).toLocaleString(isMn ? 'mn-MN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left 7 cols: Launch Checklist */}
      <div className="xl:col-span-7 bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F616A]">
              <Rocket className="w-3.5 h-3.5 text-[#1F2024]" />
              <span>{isMn ? 'Бэлтгэлийн хөтөч' : 'Launch Checklist'}</span>
            </div>
            <h2 className="font-display text-base font-bold text-[#1F2024]">
              {isMn ? 'Шинэ байгууллагын үндсэн 7 алхам' : 'Organization Setup Progress'}
            </h2>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono tabular-nums text-lg font-bold text-[#1F2024]">
              {completedCount}/{checklist.length}
            </div>
            <div className="font-mono tabular-nums text-[11px] text-[#7C7E88]">{progressPct}%</div>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-[#F2F3F6] overflow-hidden">
          <div
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--accent-secondary)',
            }}
            className="h-full rounded-full transition-all duration-300"
          />
        </div>

        <div className="divide-y divide-black/[0.06] border-t border-black/[0.06]">
          {checklist.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#B4B7C3] shrink-0" />
                )}
                <span
                  className={`truncate ${
                    item.done ? 'text-[#7C7E88] line-through' : 'text-[#1F2024] font-medium'
                  }`}
                >
                  {isMn ? item.titleMn : item.titleEn}
                </span>
              </div>
              {item.target ? (
                <button
                  type="button"
                  onClick={() => onJumpToTab(item.target!)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F8FA] hover:bg-[#ECEEF2] text-[#1F2024] text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <span>{isMn ? 'Тохируулах' : 'Edit'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={snapshotPublishing}
                  onClick={item.action}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3B3B40] text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Zap className="w-3 h-3" />
                  <span>{isMn ? 'Нийтлэх' : 'Publish'}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right 5 cols: Spark 1-Read Snapshot + Focused Shortcuts */}
      <div className="xl:col-span-5 space-y-5">
        <div className="bg-[#3B3B40] text-white rounded-2xl p-5 sm:p-6 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div
                className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold"
                style={{ color: 'var(--accent-primary)' }}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Spark 1-Read Engine</span>
              </div>
              <h3 className="font-display text-base font-bold">
                {isMn ? 'Олон нийтийн хурдан хувилбар' : 'Public Snapshot Cache'}
              </h3>
            </div>
            {snapshotSizeKb !== null && (
              <span className="font-mono tabular-nums text-xs px-2.5 py-1 rounded-lg bg-white/10 text-white/90 shrink-0">
                {snapshotSizeKb} KB
              </span>
            )}
          </div>

          <p className="text-xs text-white/75 leading-relaxed">
            {isMn
              ? 'Хадгалах бүрт автоматаар шинэчлэгдэнэ. Зочдод өөрчлөлтийг шууд хүргэх бол гараар шинэчилж болно.'
              : 'Auto-publishes whenever you save changes. Trigger manually anytime to refresh visitor cache.'}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-white/70 font-mono tabular-nums">
              {formattedSnapTime
                ? `${isMn ? 'Сүүлд:' : 'Published:'} ${formattedSnapTime}`
                : isMn
                  ? 'Хараахан нийтлээгүй'
                  : 'Not published yet'}
            </div>
            <button
              type="button"
              disabled={snapshotPublishing}
              onClick={() => void publishPublicSnapshot(false)}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${snapshotPublishing ? 'animate-spin' : ''}`} />
              <span>
                {snapshotPublishing
                  ? isMn
                    ? 'Нийтэлж байна...'
                    : 'Publishing...'
                  : isMn
                    ? 'Одоо шинэчлэх'
                    : 'Publish Now'}
              </span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-2.5">
          <div className="text-xs font-bold text-[#1F2024]">
            {isMn ? 'Системийн бусад тохиргоо' : 'More Workspace Tools'}
          </div>
          <div className="divide-y divide-black/[0.06]">
            <button
              type="button"
              onClick={() => onJumpToTab('design')}
              className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-xs font-medium text-[#1F2024] hover:text-black cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <LayoutTemplate className="w-4 h-4 text-[#5F616A] shrink-0" />
                <span className="truncate">
                  {isMn ? 'Бэлэн загвар ба өнгө төрх солих' : 'Switch Ready-Made Design Template'}
                </span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#7C7E88] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab('team:access')}
              className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-xs font-medium text-[#1F2024] hover:text-black cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Users className="w-4 h-4 text-[#5F616A] shrink-0" />
                <span className="truncate">
                  {isMn ? 'Шинэ админ нэмэх (Gmail) & Домэйн' : 'Invite Admin (Gmail) & Domain Setup'}
                </span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#7C7E88] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab('team:tools')}
              className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-xs font-medium text-[#1F2024] hover:text-black cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Database className="w-4 h-4 text-[#5F616A] shrink-0" />
                <span className="truncate">
                  {isMn ? 'Зураг шахах, JSON нөөц & өгөгдөл цэвэрлэх' : 'WebP Compressor, JSON Backup & Reset'}
                </span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#7C7E88] shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
