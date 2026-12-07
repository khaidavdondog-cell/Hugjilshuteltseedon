import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import { useAnalytics } from '../hooks/useAnalytics';
import { OrgLogoMark } from './OrgLogoMark';

interface PublicHeaderProps {
  activeSection: string;
  onJoinClick: () => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({
  activeSection,
  onJoinClick,
}) => {
  const { lang, setLang, themeMode, toggleThemeMode, siteSettings, siteDesign } = useAppData();
  const { trackEvent } = useAnalytics();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_TEXT[lang];
  const orgName = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);
  const hidden = new Set(siteDesign.hiddenSections);
  const isDark = themeMode === 'dark';

  const themeToggleLabel = isDark
    ? lang === 'mn'
      ? 'Цайвар горим руу шилжих'
      : 'Switch to light mode'
    : lang === 'mn'
      ? 'Бараан горим руу шилжих'
      : 'Switch to dark mode';

  const handleThemeToggle = (source: 'desktop' | 'mobile') => {
    const nextTheme = isDark ? 'light' : 'dark';
    trackEvent('header_theme_toggle', 'public_header', `${source}_${nextTheme}`);
    toggleThemeMode();
  };

  const handleLangChange = (nextLang: 'mn' | 'en', source: 'desktop' | 'mobile') => {
    if (nextLang !== lang) {
      trackEvent('header_lang_switch', 'public_header', `${source}_${nextLang}`);
    }
    setLang(nextLang);
  };

  const handleJoinClick = (source: 'desktop_cta' | 'mobile_cta') => {
    trackEvent('header_join_cta', 'public_header', source);
    onJoinClick();
  };

  const navItems = [
    { id: 'home', sectionKey: 'hero', href: '#home', label: t.nav.home },
    { id: 'projects', sectionKey: 'projects', href: '#projects', label: t.nav.projects },
    { id: 'news', sectionKey: 'news', href: '#news', label: t.nav.news },
    { id: 'reports', sectionKey: 'reports', href: '#reports', label: t.nav.reports },
    { id: 'about', sectionKey: 'about', href: '#about', label: t.nav.about },
    { id: 'engage', sectionKey: 'engage', href: '#engage', label: t.nav.contact },
  ].filter((item) => !hidden.has(item.sectionKey));

  const isEditorialChrome =
    siteDesign.heroLayout === 'editorial_banner' || siteDesign.heroLayout === 'minimal';

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-canvas)',
        ...(siteDesign.heroLayout === 'editorial_banner'
          ? { borderTopColor: 'var(--accent-primary)' }
          : {}),
      }}
      className={`${siteDesign.headerSticky ? 'sticky top-0 z-40' : 'relative z-30'} ${
        siteDesign.heroLayout === 'editorial_banner' ? 'border-t-[3px]' : ''
      } w-full border-b border-black/[0.06] dark:border-white/[0.08] transition-colors duration-150`}
    >
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3 md:gap-6 lg:gap-8">
        {/* Zone 1: Brand wordmark (single line, truncates cleanly on narrow mobile screens) */}
        <a
          href="#home"
          onClick={() => trackEvent('header_logo_click', 'public_header', 'brand_logo')}
          className="inline-flex items-center gap-2.5 min-w-0 flex-1 md:flex-initial md:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E8CE6] rounded-lg"
        >
          <OrgLogoMark logoUrl={siteSettings.logoUrl} orgName={orgName} size="md" />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)] truncate">
            {orgName}
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className={`hidden md:flex items-center gap-5 lg:gap-7 font-medium text-[#5F616A] dark:text-[#B4B7C3] ${
            isEditorialChrome ? 'text-[13px] tracking-wide' : 'text-sm'
          }`}
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => trackEvent('header_nav_click', 'public_header', `desktop_${item.id}`)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--ink-primary)] ${
                  isActive ? 'text-[var(--ink-primary)] font-semibold' : ''
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="site-btn absolute left-0 right-0 -bottom-1 h-[2.5px]"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + Language toggle + Single Primary CTA */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => handleThemeToggle('desktop')}
            aria-label={themeToggleLabel}
            aria-pressed={isDark}
            title={themeToggleLabel}
            className="site-btn w-10 h-10 inline-flex items-center justify-center border border-black/[0.08] dark:border-white/[0.12] bg-[#F7F8FA] dark:bg-[#1F2128] text-[#1F2024] dark:text-[#F4F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E8CE6]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div
            role="group"
            aria-label="Language switcher"
            className="site-btn inline-flex items-center text-xs font-semibold text-[#5F616A] dark:text-[#B4B7C3] border border-black/[0.08] dark:border-white/[0.12] p-0.5 bg-[#F7F8FA] dark:bg-[#1F2128]"
          >
            <button
              type="button"
              onClick={() => handleLangChange('mn', 'desktop')}
              className={`site-btn px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'mn'
                  ? 'bg-white dark:bg-[#323542] text-[#1F2024] dark:text-white shadow-xs'
                  : 'hover:text-[#1F2024] dark:hover:text-white'
              }`}
            >
              MN
            </button>
            <button
              type="button"
              onClick={() => handleLangChange('en', 'desktop')}
              className={`site-btn px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#323542] text-[#1F2024] dark:text-white shadow-xs'
                  : 'hover:text-[#1F2024] dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {!hidden.has('engage') && (
            <button
              type="button"
              onClick={() => handleJoinClick('desktop_cta')}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
              className="site-btn px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E8CE6]"
            >
              {t.nav.joinCta}
            </button>
          )}
        </div>

        {/* Mobile menu controls */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleThemeToggle('mobile')}
            aria-label={themeToggleLabel}
            aria-pressed={isDark}
            title={themeToggleLabel}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-[#F7F8FA] dark:bg-[#1F2128] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.08] dark:border-white/[0.12] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => handleLangChange(lang === 'mn' ? 'en' : 'mn', 'mobile')}
            className="min-h-[40px] min-w-[40px] px-2.5 text-xs font-semibold rounded-xl bg-[#F7F8FA] dark:bg-[#1F2128] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.08] dark:border-white/[0.12] cursor-pointer"
          >
            {lang === 'mn' ? 'EN' : 'MN'}
          </button>
          <button
            type="button"
            onClick={() => {
              const nextOpen = !mobileOpen;
              trackEvent('header_mobile_menu_toggle', 'public_header', nextOpen ? 'open' : 'close');
              setMobileOpen(nextOpen);
            }}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          style={{ backgroundColor: 'var(--bg-canvas)' }}
          className="md:hidden border-t border-black/[0.08] dark:border-white/[0.1] px-4 py-4 space-y-3 shadow-lg"
        >
          <nav aria-label="Mobile" className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    trackEvent('header_nav_click', 'public_header', `mobile_${item.id}`);
                    setMobileOpen(false);
                  }}
                  className={`min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                    isActive
                      ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] font-semibold'
                      : 'text-[var(--ink-primary)] font-medium hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
          {!hidden.has('engage') && (
            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleJoinClick('mobile_cta');
                }}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="site-btn w-full min-h-[46px] py-2.5 px-4 text-sm font-semibold cursor-pointer"
              >
                {t.nav.joinCta}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
