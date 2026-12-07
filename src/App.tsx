import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CustomSectionBlock } from './components/CustomSectionBlock';
import { EngagementHub, PublicFooter, type EngageTab } from './components/EngagementHub';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroBento } from './components/HeroBento';
import { PublicAboutSection } from './components/PublicAboutSection';
import { PublicFaqSection } from './components/PublicFaqSection';
import { PublicHeader } from './components/PublicHeader';
import { PublicSections } from './components/PublicSections';
import { QrRedirectView } from './components/QrRedirectView';

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
import { SectionDivider, type SectionSurfaceTone } from './components/SectionDivider';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import type { CustomSection, ProjectCategory } from './types';

const BUILTIN_SECTION_SURFACE: Record<string, SectionSurfaceTone> = {
  hero: 'canvas',
  stats: 'subtle',
  projects: 'canvas',
  partners: 'subtle',
  news: 'canvas',
  reports: 'subtle',
  about: 'canvas',
  faq: 'subtle',
  engage: 'canvas',
};

function getSectionSurface(
  key: string,
  customSectionMap: Map<string, CustomSection>
): SectionSurfaceTone {
  if (key in BUILTIN_SECTION_SURFACE) {
    return BUILTIN_SECTION_SURFACE[key];
  }
  if (key.startsWith('custom:')) {
    const customSec = customSectionMap.get(key.slice('custom:'.length));
    if (customSec) return customSec.surface;
  }
  return 'canvas';
}

function isAdminLocation(): boolean {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path.startsWith('/admin/') || hash === '#admin';
}

function getQrSlugFromLocation(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('qr');
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

function ToastShelf() {
  const { toasts, dismissToast } = useAppData();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm font-medium shadow-lg border flex items-center justify-between gap-3 ${
            toast.type === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : toast.type === 'info'
                ? 'bg-[#3B3B40] text-white border-black/10'
                : 'bg-[#1F2024] text-white border-black/10'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function CivicPlatformShell() {
  const { lang, siteDesign, customSections, loadingData, isUsingDemoFallback, isAdmin } = useAppData();
  const [view, setView] = useState<'public' | 'admin'>(() =>
    isAdminLocation() ? 'admin' : 'public'
  );
  const [qrSlug, setQrSlug] = useState<string | null>(() =>
    isAdminLocation() ? null : getQrSlugFromLocation()
  );
  const [dismissedSetupBar, setDismissedSetupBar] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedProjectCategory, setSelectedProjectCategory] = useState<ProjectCategory | 'all'>(
    'all'
  );
  const [engageTab, setEngageTab] = useState<EngageTab>('volunteer');

  useEffect(() => {
    const syncRoute = () => {
      const admin = isAdminLocation();
      setView(admin ? 'admin' : 'public');
      setQrSlug(admin ? null : getQrSlugFromLocation());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (view !== 'public') return;
    const sectionIds = ['home', 'projects', 'news', 'reports', 'about', 'engage'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view]);

  useEffect(() => {
    if (view !== 'public' || qrSlug || loadingData) return;
    const hash = window.location.hash;
    if (!hash || hash === '#admin') return;
    const targetId = hash.slice(1);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [view, qrSlug, loadingData]);

  const scrollToEngage = (tab: EngageTab) => {
    setEngageTab(tab);
    const el = document.getElementById('engage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToProjects = (category?: ProjectCategory) => {
    if (category) {
      setSelectedProjectCategory(category);
    }
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openAdmin = () => {
    window.history.pushState(null, '', '/#admin');
    setView('admin');
    window.scrollTo({ top: 0 });
  };

  const backToPublic = () => {
    window.history.pushState(null, '', '/');
    setView('public');
    window.scrollTo({ top: 0 });
  };

  const customSectionMap = useMemo(() => {
    const map = new Map(customSections.map((c) => [c.id, c]));
    return map;
  }, [customSections]);

  // Compute the ordered, actually rendered sections (built-in + published custom blocks)
  const visibleOrderedKeys = useMemo(() => {
    const hidden = new Set(siteDesign.hiddenSections);
    const ordered = [...siteDesign.sectionOrder];
    const publishedCustoms = customSections.filter((c) => c.published);
    for (const c of publishedCustoms) {
      const key = `custom:${c.id}`;
      if (!ordered.includes(key)) {
        ordered.push(key);
      }
    }
    return ordered.filter((key) => {
      if (hidden.has(key)) return false;
      if (key in BUILTIN_SECTION_SURFACE) return true;
      if (key.startsWith('custom:')) {
        const customSec = customSectionMap.get(key.slice('custom:'.length));
        return Boolean(customSec && customSec.published);
      }
      return false;
    });
  }, [siteDesign.sectionOrder, siteDesign.hiddenSections, customSections, customSectionMap]);

  if (view === 'admin') {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#F7F8FA] text-[#5F616A] flex items-center justify-center p-6 text-sm">
              Loading Admin...
            </div>
          }
        >
          <AdminDashboard onBackToSite={backToPublic} />
        </Suspense>
        <ToastShelf />
      </>
    );
  }

  if (qrSlug) {
    const handleInternalQrNavigate = (targetPath: string) => {
      const normalized = targetPath.startsWith('#') ? `/${targetPath}` : targetPath;
      window.history.replaceState(null, '', normalized);
      setQrSlug(null);
      const hashIdx = normalized.indexOf('#');
      if (hashIdx >= 0) {
        const targetId = normalized.slice(hashIdx + 1);
        window.setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 120);
      } else {
        window.scrollTo({ top: 0 });
      }
    };

    const handleBackHome = () => {
      window.history.replaceState(null, '', '/');
      setQrSlug(null);
      window.scrollTo({ top: 0 });
    };

    return (
      <>
        <QrRedirectView
          slug={qrSlug}
          onInternalNavigate={handleInternalQrNavigate}
          onBackHome={handleBackHome}
        />
        <ToastShelf />
      </>
    );
  }

  if (loadingData) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="min-h-screen w-full bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7]"
      >
        <div className="w-full border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
              <div className="h-4 w-32 rounded-md bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
            </div>
            <div className="hidden md:flex items-center gap-5">
              <div className="h-3.5 w-14 rounded bg-black/[0.05] dark:bg-white/[0.07] animate-pulse" />
              <div className="h-3.5 w-16 rounded bg-black/[0.05] dark:bg-white/[0.07] animate-pulse" />
              <div className="h-3.5 w-14 rounded bg-black/[0.05] dark:bg-white/[0.07] animate-pulse" />
              <div className="h-9 w-24 rounded-full bg-black/[0.07] dark:bg-white/[0.09] animate-pulse" />
            </div>
          </div>
        </div>
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <div className="h-9 sm:h-12 w-3/4 mx-auto rounded-xl bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
            <div className="h-4 w-2/3 mx-auto rounded bg-black/[0.04] dark:bg-white/[0.06] animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="h-56 rounded-3xl bg-black/[0.05] dark:bg-white/[0.06] animate-pulse" />
            <div className="h-56 rounded-3xl bg-black/[0.05] dark:bg-white/[0.06] animate-pulse" />
            <div className="h-56 rounded-3xl bg-black/[0.05] dark:bg-white/[0.06] animate-pulse" />
          </div>
        </div>
        <ToastShelf />
      </div>
    );
  }

  return (
    <div
      data-layout={siteDesign.heroLayout}
      data-radius={siteDesign.borderRadius}
      className="min-h-screen w-full max-w-full overflow-x-clip site-surface-canvas"
    >
      {!loadingData && isUsingDemoFallback && !isAdmin && !dismissedSetupBar && (
        <div className="bg-[#1F2024] text-white border-b border-white/10">
          <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-white/90 leading-snug">
              {lang === 'mn'
                ? 'Шинэ байгууллагын хуулбар бэлэн боллоо — Google хаягаараа нэвтэрч өөрийгөө анхны админаар идэвхжүүлнэ үү.'
                : 'Fresh organization copy ready — Sign in with Google to claim first-admin ownership.'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openAdmin}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="px-3.5 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-opacity hover:opacity-90"
              >
                {lang === 'mn' ? 'Өөрийгөө Админ болгох →' : 'Claim Admin →'}
              </button>
              <button
                type="button"
                onClick={() => setDismissedSetupBar(true)}
                aria-label="Close"
                className="p-1 text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicHeader
        activeSection={activeSection}
        onJoinClick={() => scrollToEngage('volunteer')}
      />

      <main className="w-full max-w-full overflow-x-clip">
        {visibleOrderedKeys.map((key, index) => {
          const prevKey = index > 0 ? visibleOrderedKeys[index - 1] : null;
          const divider = prevKey ? (
            <SectionDivider
              topSurface={getSectionSurface(prevKey, customSectionMap)}
              bottomSurface={getSectionSurface(key, customSectionMap)}
            />
          ) : null;

          let sectionNode: React.ReactNode = null;

          if (key === 'hero') {
            sectionNode = (
              <HeroBento
                onVolunteerClick={() => scrollToEngage('volunteer')}
                onFilterCategory={(cat) => scrollToProjects(cat)}
                onExploreProjects={() => scrollToProjects()}
              />
            );
          } else if (
            key === 'stats' ||
            key === 'projects' ||
            key === 'partners' ||
            key === 'news' ||
            key === 'reports'
          ) {
            sectionNode = (
              <PublicSections
                sectionId={key}
                selectedProjectCategory={selectedProjectCategory}
                onSelectProjectCategory={setSelectedProjectCategory}
                onJoinVolunteer={() => scrollToEngage('volunteer')}
              />
            );
          } else if (key === 'about') {
            sectionNode = (
              <PublicAboutSection
                onVolunteerClick={() => scrollToEngage('volunteer')}
                onContactClick={() => scrollToEngage('contact')}
              />
            );
          } else if (key === 'faq') {
            sectionNode = (
              <PublicFaqSection onContactClick={() => scrollToEngage('contact')} />
            );
          } else if (key === 'engage') {
            sectionNode = (
              <EngagementHub
                activeTab={engageTab}
                onChangeTab={setEngageTab}
              />
            );
          } else if (key.startsWith('custom:')) {
            const customId = key.slice('custom:'.length);
            const customSec = customSectionMap.get(customId);
            if (customSec && customSec.published) {
              sectionNode = <CustomSectionBlock section={customSec} />;
            }
          }

          if (!sectionNode) return null;

          return (
            <React.Fragment key={key}>
              {divider}
              {sectionNode}
            </React.Fragment>
          );
        })}
      </main>

      <PublicFooter onOpenAdmin={openAdmin} />
      <ToastShelf />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppDataProvider>
        <CivicPlatformShell />
      </AppDataProvider>
    </ErrorBoundary>
  );
}
