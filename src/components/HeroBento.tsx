import React from 'react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { CURATED_IMAGES } from '../data/defaultData';
import { pickLang, UI_TEXT } from '../data/i18n';
import type { ProjectCategory } from '../types';
import { ResilientImage } from './ResilientImage';

interface HeroBentoProps {
  onVolunteerClick: () => void;
  onFilterCategory: (category: ProjectCategory) => void;
  onExploreProjects: () => void;
}

export const HeroBento: React.FC<HeroBentoProps> = ({
  onVolunteerClick,
  onFilterCategory,
  onExploreProjects,
}) => {
  const { lang, siteSettings, siteDesign, stats } = useAppData();
  const t = UI_TEXT[lang];

  const heroStats = stats.filter((s) => s.featuredInHero);
  const leftStat = heroStats[0] || stats[0];
  const rightStat = heroStats[1] || stats[1] || stats[0];
  const duotonePrimary = siteDesign.heroPhotoStyle === 'duotone' ? 'primary' : 'none';
  const duotoneSecondary = siteDesign.heroPhotoStyle === 'duotone' ? 'secondary' : 'none';

  const headline = (
    <h1
      className="font-display font-extrabold tracking-tight text-[var(--ink-primary)] headline-balance leading-[1.15] break-words"
      style={{ fontSize: 'clamp(1.75rem, 5vw, 3.85rem)' }}
    >
      <span>{pickLang(lang, siteSettings.heroPrefixMn, siteSettings.heroPrefixEn)} </span>
      <span style={{ color: 'var(--accent-primary-text)' }}>
        {pickLang(lang, siteSettings.heroAccentPrimaryMn, siteSettings.heroAccentPrimaryEn)}
      </span>{' '}
      {pickLang(lang, siteSettings.heroMiddleMn, siteSettings.heroMiddleEn) && (
        <span>{pickLang(lang, siteSettings.heroMiddleMn, siteSettings.heroMiddleEn)} </span>
      )}
      <span style={{ color: 'var(--accent-secondary)' }}>
        {pickLang(lang, siteSettings.heroAccentSecondaryMn, siteSettings.heroAccentSecondaryEn)}
      </span>
    </h1>
  );

  const ctaButtons = (
    <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 justify-center lg:justify-start">
      <button
        type="button"
        onClick={onExploreProjects}
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--accent-primary-ink)',
        }}
        className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-center transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1F2024]"
      >
        {t.hero.exploreNow}
      </button>
      <button
        type="button"
        onClick={onVolunteerClick}
        style={{ backgroundColor: 'var(--accent-secondary)' }}
        className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-white text-center transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E8CE6]"
      >
        {t.hero.volunteerNow}
      </button>
    </div>
  );

  // LAYOUT 2: EDITORIAL SPLIT HERO
  if (siteDesign.heroLayout === 'split') {
    return (
      <section
        id="home"
        className="site-section site-surface-canvas overflow-x-clip"
      >
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 text-center lg:text-left min-w-0">
              {headline}
              <p className="max-w-xl mx-auto lg:mx-0 text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
                {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
              </p>
              {ctaButtons}

              {siteDesign.showHeroCommitmentCards && (
                <div className="pt-4 grid grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto lg:mx-0 text-left w-full">
                  {leftStat && (
                    <div className="site-card-sm p-3.5 sm:p-4 border border-black/[0.08] dark:border-white/[0.1] site-surface-subtle min-w-0 overflow-hidden">
                      <div
                        className="font-mono tabular-nums text-xl sm:text-2xl font-bold break-words"
                        style={{ color: 'var(--accent-primary-text)' }}
                      >
                        {leftStat.value}
                      </div>
                      <p className="text-xs font-medium text-[#5F616A] dark:text-[#B4B7C3] mt-1 leading-snug break-words">
                        {pickLang(lang, leftStat.labelMn, leftStat.labelEn)}
                      </p>
                    </div>
                  )}
                  {rightStat && (
                    <div className="site-card-sm p-3.5 sm:p-4 border border-black/[0.08] dark:border-white/[0.1] site-surface-subtle min-w-0 overflow-hidden">
                      <div
                        className="font-mono tabular-nums text-xl sm:text-2xl font-bold break-words"
                        style={{ color: 'var(--accent-secondary-dark)' }}
                      >
                        {rightStat.value}
                      </div>
                      <p className="text-xs font-medium text-[#5F616A] dark:text-[#B4B7C3] mt-1 leading-snug break-words">
                        {pickLang(lang, rightStat.labelMn, rightStat.labelEn)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {siteDesign.showHeroBento && (
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch min-w-0 w-full">
                <button
                  type="button"
                  onClick={() => onFilterCategory('health')}
                  className="group relative site-card overflow-hidden w-full min-w-0 min-h-[260px] lg:h-full text-left cursor-pointer"
                >
                  <ResilientImage
                    src={CURATED_IMAGES.healthPortrait}
                    alt={t.hero.healthTitle}
                    duotone={duotonePrimary}
                    className="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/20 pointer-events-none" />
                  <div className="absolute inset-0 p-5 flex flex-col justify-between text-white">
                    <span className="font-display text-sm font-semibold">{t.hero.healthTitle}</span>
                    <p className="text-xs sm:text-sm font-semibold leading-snug break-words">
                      {t.hero.healthCaption}
                    </p>
                  </div>
                </button>

                <div className="flex flex-col gap-4 min-w-0 w-full">
                  <button
                    type="button"
                    onClick={() => onFilterCategory('education')}
                    className="group relative site-card overflow-hidden w-full min-w-0 flex-1 min-h-[200px] text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={CURATED_IMAGES.educationPortrait}
                      alt={t.hero.educationTitle}
                      duotone={duotoneSecondary}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/20 pointer-events-none" />
                    <div className="absolute inset-0 p-5 flex flex-col justify-between text-white">
                      <span className="font-display text-sm font-semibold">
                        {t.hero.educationTitle}
                      </span>
                      <p className="text-xs font-semibold leading-snug break-words">
                        {t.hero.educationCaption}
                      </p>
                    </div>
                  </button>

                  <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4 w-full min-w-0">
                    <p className="font-display text-sm font-bold leading-snug text-white break-words">
                      {t.hero.centerCampaignPrefix}{' '}
                      <span style={{ color: 'var(--accent-primary)' }}>
                        {t.hero.centerCampaignAccent}
                      </span>{' '}
                      {t.hero.centerCampaignSuffix}
                    </p>
                    <button
                      type="button"
                      onClick={onVolunteerClick}
                      style={{ backgroundColor: 'var(--accent-secondary)' }}
                      className="site-btn w-full min-w-0 flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <span className="truncate">{t.hero.joinNow}</span>
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-ink)',
                        }}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // LAYOUT 3: MINIMAL CENTERED HERO
  if (siteDesign.heroLayout === 'minimal') {
    return (
      <section id="home" className="site-section site-surface-canvas overflow-x-clip">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {headline}
            <p className="max-w-xl mx-auto text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
              {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
            </p>
            <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5">
              <button
                type="button"
                onClick={onExploreProjects}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-center transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
              >
                {t.hero.exploreNow}
              </button>
              <button
                type="button"
                onClick={onVolunteerClick}
                style={{ backgroundColor: 'var(--accent-secondary)' }}
                className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-white text-center transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
              >
                {t.hero.volunteerNow}
              </button>
            </div>
          </div>

          {siteDesign.showHeroBento && (
            <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full">
              <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 sm:p-6 min-w-0 flex flex-col justify-between gap-4">
                <div
                  className="font-mono tabular-nums text-3xl sm:text-4xl font-bold break-words"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {leftStat?.value || '68%'}
                </div>
                <p className="text-sm font-medium text-white/90 leading-snug break-words">
                  {leftStat ? pickLang(lang, leftStat.labelMn, leftStat.labelEn) : ''}
                </p>
              </div>
              <div
                style={{ backgroundColor: 'var(--accent-secondary)' }}
                className="site-card p-5 sm:p-6 min-w-0 text-white flex flex-col justify-between gap-4"
              >
                <p className="font-display text-lg font-bold leading-snug break-words">
                  {t.hero.centerCampaignPrefix} {t.hero.centerCampaignAccent}{' '}
                  {t.hero.centerCampaignSuffix}
                </p>
                <button
                  type="button"
                  onClick={onVolunteerClick}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 w-fit cursor-pointer"
                >
                  {t.hero.joinNow}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="site-surface-subtle site-card p-5 sm:p-6 min-w-0 border border-black/[0.08] dark:border-white/[0.1] flex flex-col justify-between gap-4">
                <div
                  className="font-mono tabular-nums text-3xl sm:text-4xl font-bold break-words"
                  style={{ color: 'var(--accent-secondary-dark)' }}
                >
                  {rightStat?.value || '94%'}
                </div>
                <p className="text-sm font-medium text-[var(--ink-primary)] leading-snug break-words">
                  {rightStat ? pickLang(lang, rightStat.labelMn, rightStat.labelEn) : ''}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // LAYOUT 4: EDITORIAL BANNER HERO (Magazine / Cultural Showcase)
  if (siteDesign.heroLayout === 'editorial_banner') {
    const orgTitle = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);
    return (
      <section id="home" className="site-section site-surface-canvas overflow-x-clip">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="border-b border-black/[0.08] dark:border-white/[0.1] pb-6 sm:pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4 min-w-0">
              <div className="text-xs font-mono uppercase tracking-[0.14em] text-[#5F616A] dark:text-[#B4B7C3]">
                {orgTitle} · {new Date().getFullYear()}
              </div>
              {headline}
            </div>
            <div className="max-w-md space-y-4 shrink-0">
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
                {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreProjects}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="site-btn min-h-[44px] px-6 py-2.5 text-sm font-semibold cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
                >
                  {t.hero.exploreNow}
                </button>
                <button
                  type="button"
                  onClick={onVolunteerClick}
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                  className="site-btn min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
                >
                  {t.hero.volunteerNow}
                </button>
              </div>
            </div>
          </div>

          {siteDesign.showHeroBento && (
            <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <button
                type="button"
                onClick={onExploreProjects}
                className="group relative lg:col-span-7 min-h-[260px] sm:min-h-[340px] w-full text-left overflow-hidden cursor-pointer"
              >
                <ResilientImage
                  src={CURATED_IMAGES.ruralEducation}
                  alt={orgTitle}
                  duotone={duotonePrimary}
                  className="group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-white/75">
                      {t.hero.educationTitle}
                    </span>
                    <p className="font-display text-base sm:text-lg font-bold leading-snug">
                      {t.hero.educationCaption}
                    </p>
                  </div>
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </button>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 divide-y divide-white/10">
                <div className="space-y-2 pb-4">
                  <p className="font-display text-lg sm:text-xl font-bold leading-snug text-white">
                    {t.hero.centerCampaignPrefix}{' '}
                    <span style={{ color: 'var(--accent-primary)' }}>
                      {t.hero.centerCampaignAccent}
                    </span>{' '}
                    {t.hero.centerCampaignSuffix}
                  </p>
                  <button
                    type="button"
                    onClick={onVolunteerClick}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white underline underline-offset-4 pt-1 cursor-pointer"
                  >
                    <span>{t.hero.joinNow}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {leftStat && (
                  <div className="pt-4 flex items-baseline justify-between gap-4">
                    <span className="text-xs sm:text-sm text-white/80 leading-snug">
                      {pickLang(lang, leftStat.labelMn, leftStat.labelEn)}
                    </span>
                    <span
                      className="font-mono tabular-nums text-2xl sm:text-3xl font-bold shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {leftStat.value}
                    </span>
                  </div>
                )}

                {rightStat && (
                  <div className="pt-4 flex items-baseline justify-between gap-4">
                    <span className="text-xs sm:text-sm text-white/80 leading-snug">
                      {pickLang(lang, rightStat.labelMn, rightStat.labelEn)}
                    </span>
                    <span
                      className="font-mono tabular-nums text-2xl sm:text-3xl font-bold shrink-0"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      {rightStat.value}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // LAYOUT 5: CAMPAIGN FOCUS HERO (Urgent Spotlight / Asymmetric Drive)
  if (siteDesign.heroLayout === 'campaign_focus') {
    return (
      <section id="home" className="site-section site-surface-canvas overflow-x-clip">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-6 min-w-0 py-2">
              <div className="space-y-5">
                {headline}
                <p className="max-w-xl text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
                  {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
                </p>
                <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={onExploreProjects}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="site-btn min-h-[46px] px-6 py-3 text-sm font-semibold text-center cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
                  >
                    {t.hero.exploreNow}
                  </button>
                  <button
                    type="button"
                    onClick={onVolunteerClick}
                    style={{ backgroundColor: 'var(--accent-secondary)' }}
                    className="site-btn min-h-[46px] px-6 py-3 text-sm font-semibold text-white text-center cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
                  >
                    {t.hero.volunteerNow}
                  </button>
                </div>
              </div>

              {siteDesign.showHeroCommitmentCards && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  <div className="site-surface-subtle site-card-sm border border-black/[0.08] dark:border-white/[0.1] p-4 flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </span>
                    <p className="text-xs font-semibold text-[var(--ink-primary)] leading-snug">
                      {t.hero.voiceCard}
                    </p>
                  </div>
                  <div className="site-surface-subtle site-card-sm border border-black/[0.08] dark:border-white/[0.1] p-4 flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: 'var(--accent-secondary)' }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                    <p className="text-xs font-semibold text-[var(--ink-primary)] leading-snug">
                      {t.hero.sourceCard}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {siteDesign.showHeroBento && (
              <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
                <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between gap-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div
                        className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {leftStat?.value || '68%'}
                      </div>
                      <p className="text-sm font-semibold text-white leading-snug">
                        {leftStat ? pickLang(lang, leftStat.labelMn, leftStat.labelEn) : ''}
                      </p>
                    </div>
                    {rightStat && (
                      <div className="text-right shrink-0 pl-4 border-l border-white/15">
                        <div
                          className="font-mono tabular-nums text-2xl font-bold"
                          style={{ color: 'var(--accent-secondary)' }}
                        >
                          {rightStat.value}
                        </div>
                        <div className="text-[11px] text-white/70 max-w-[110px] leading-tight mt-0.5">
                          {pickLang(lang, rightStat.labelMn, rightStat.labelEn)}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onVolunteerClick}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                    className="site-btn w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between text-xs font-bold cursor-pointer hover:opacity-95"
                  >
                    <span>{t.hero.joinNow}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 flex-1">
                  <button
                    type="button"
                    onClick={() => onFilterCategory('health')}
                    className="group relative site-card-sm overflow-hidden min-h-[170px] text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={CURATED_IMAGES.healthPortrait}
                      alt={t.hero.healthTitle}
                      duotone={duotonePrimary}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
                      <span className="font-display text-xs sm:text-sm font-bold leading-snug">
                        {t.hero.healthTitle}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFilterCategory('environment')}
                    className="group relative site-card-sm overflow-hidden min-h-[170px] text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={CURATED_IMAGES.environmentTree}
                      alt={t.projects.categories.environment}
                      duotone={duotoneSecondary}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
                      <span className="font-display text-xs sm:text-sm font-bold leading-snug">
                        {t.projects.categories.environment}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // LAYOUT 6: COMPACT DIRECTORY HERO (Federation / Multi-Sector Portal)
  if (siteDesign.heroLayout === 'compact_directory') {
    const sectors: Array<{
      id: ProjectCategory;
      index: string;
      title: string;
      desc: string;
    }> = [
      {
        id: 'education',
        index: '01',
        title: t.projects.categories.education,
        desc: t.hero.educationTitle,
      },
      {
        id: 'health',
        index: '02',
        title: t.projects.categories.health,
        desc: t.hero.healthTitle,
      },
      {
        id: 'environment',
        index: '03',
        title: t.projects.categories.environment,
        desc: lang === 'mn' ? 'Экологи ба ногоон хөгжил' : 'Climate & ecosystem care',
      },
      {
        id: 'community',
        index: '04',
        title: t.projects.categories.community,
        desc: lang === 'mn' ? 'Иргэдийн оролцоо ба төсөв' : 'Local civic participation',
      },
    ];

    return (
      <section id="home" className="site-section site-surface-canvas overflow-x-clip">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="site-surface-subtle site-card border border-black/[0.08] dark:border-white/[0.1] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-8 space-y-4 min-w-0">
              {headline}
              <p className="max-w-2xl text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
                {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreProjects}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="site-btn min-h-[44px] px-6 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  {t.hero.exploreNow}
                </button>
                <button
                  type="button"
                  onClick={onVolunteerClick}
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                  className="site-btn min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  {t.hero.volunteerNow}
                </button>
              </div>
            </div>

            {leftStat && (
              <div className="lg:col-span-4 site-surface-dark site-card-sm p-5 sm:p-6 space-y-2 border border-transparent dark:border-white/[0.08]">
                <div
                  className="font-mono tabular-nums text-3xl sm:text-4xl font-bold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {leftStat.value}
                </div>
                <div className="font-display text-sm font-bold text-white leading-snug">
                  {pickLang(lang, leftStat.labelMn, leftStat.labelEn)}
                </div>
                <p className="text-xs text-white/70 leading-relaxed line-clamp-2">
                  {pickLang(lang, leftStat.descriptionMn, leftStat.descriptionEn)}
                </p>
              </div>
            )}
          </div>

          {siteDesign.showHeroBento && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {sectors.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onFilterCategory(sec.id)}
                  className="group site-card-sm border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1F2128] p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono tabular-nums text-xs font-bold"
                      style={{ color: 'var(--accent-secondary-dark)' }}
                    >
                      {sec.index}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#7C7E88] group-hover:text-[var(--ink-primary)] transition-colors" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-display text-base font-bold text-[var(--ink-primary)]">
                      {sec.title}
                    </div>
                    <div className="text-xs text-[#5F616A] dark:text-[#B4B7C3] leading-snug">
                      {sec.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // LAYOUT 1 (DEFAULT): CLASSIC 5-COLUMN STAGGERED BENTO SHOWCASE
  return (
    <section id="home" className="site-section site-surface-canvas overflow-x-clip">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Headline Block matching the reference template */}
        <div className="max-w-3xl mx-auto text-center space-y-5">
          {headline}

          <p className="max-w-xl mx-auto text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed break-words">
            {pickLang(lang, siteSettings.heroSubtitleMn, siteSettings.heroSubtitleEn)}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5">
            <button
              type="button"
              onClick={onExploreProjects}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
              className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-center transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1F2024]"
            >
              {t.hero.exploreNow}
            </button>
            <button
              type="button"
              onClick={onVolunteerClick}
              style={{ backgroundColor: 'var(--accent-secondary)' }}
              className="site-btn min-h-[46px] px-5 sm:px-7 py-3 text-sm font-semibold text-white text-center transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8E8CE6]"
            >
              {t.hero.volunteerNow}
            </button>
          </div>
        </div>

        {/* Signature 5-Column Staggered Bento Showcase */}
        {siteDesign.showHeroBento && (
          <div className="mt-10 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end w-full">
            {/* Column 1: Dark Impact Stat Card + Bottom Lavender Commitment Card */}
            <div className="flex flex-col gap-4 w-full min-w-0">
              <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 sm:p-6 w-full min-w-0 flex flex-col justify-between min-h-[270px] sm:min-h-[290px]">
                <div className="space-y-3 min-w-0">
                  <div
                    className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight break-words"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {leftStat?.value || '68%'}
                  </div>
                  <p className="text-sm font-medium text-white/95 leading-snug break-words">
                    {leftStat ? pickLang(lang, leftStat.labelMn, leftStat.labelEn) : ''}
                  </p>
                  <p className="text-xs text-white/70 leading-relaxed line-clamp-3 break-words">
                    {leftStat ? pickLang(lang, leftStat.descriptionMn, leftStat.descriptionEn) : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onExploreProjects}
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                  className="site-btn mt-6 w-full min-w-0 flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
                >
                  <span className="truncate">{t.hero.learnMore}</span>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              {siteDesign.showHeroCommitmentCards && (
                <div
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                  className="site-card-sm px-4 sm:px-5 py-4 w-full min-w-0 flex items-center gap-3.5 text-white min-h-[84px]"
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-white/15"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </span>
                  <p className="text-xs font-semibold leading-snug break-words min-w-0">
                    {t.hero.voiceCard}
                  </p>
                </div>
              )}
            </div>

            {/* Column 2: Tall Lime Duotone Portrait Card (Health) */}
            <button
              type="button"
              onClick={() => onFilterCategory('health')}
              className="group relative site-card overflow-hidden w-full min-w-0 h-[320px] sm:h-[340px] lg:h-[320px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2024]"
            >
              <ResilientImage
                src={CURATED_IMAGES.healthPortrait}
                alt={t.hero.healthTitle}
                duotone={duotonePrimary}
                className="group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25 pointer-events-none" />
              <div className="absolute inset-0 p-5 flex flex-col justify-between text-white">
                <span className="font-display text-sm font-semibold tracking-tight">
                  {t.hero.healthTitle}
                </span>
                <p className="text-sm font-semibold leading-snug break-words">
                  {t.hero.healthCaption}
                </p>
              </div>
            </button>

            {/* Column 3: Shorter Center Dark Campaign Card */}
            <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 sm:p-6 w-full min-w-0 flex flex-col justify-between min-h-[210px] sm:min-h-[218px] text-center">
              <div className="space-y-1.5 my-auto py-2 min-w-0">
                <p className="font-display text-base font-bold leading-snug text-white break-words">
                  {t.hero.centerCampaignPrefix}{' '}
                  <span style={{ color: 'var(--accent-primary)' }}>
                    {t.hero.centerCampaignAccent}
                  </span>{' '}
                  {t.hero.centerCampaignSuffix}
                </p>
              </div>

              <button
                type="button"
                onClick={onVolunteerClick}
                style={{ backgroundColor: 'var(--accent-secondary)' }}
                className="site-btn mt-4 w-full min-w-0 flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
              >
                <span className="truncate">{t.hero.joinNow}</span>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                </span>
              </button>
            </div>

            {/* Column 4: Tall Lavender Duotone Portrait Card (Education) */}
            <button
              type="button"
              onClick={() => onFilterCategory('education')}
              className="group relative site-card overflow-hidden w-full min-w-0 h-[320px] sm:h-[340px] lg:h-[320px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2024]"
            >
              <ResilientImage
                src={CURATED_IMAGES.educationPortrait}
                alt={t.hero.educationTitle}
                duotone={duotoneSecondary}
                className="group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25 pointer-events-none" />
              <div className="absolute inset-0 p-5 flex flex-col justify-between text-white">
                <span className="font-display text-sm font-semibold tracking-tight">
                  {t.hero.educationTitle}
                </span>
                <p className="text-sm font-semibold leading-snug break-words">
                  {t.hero.educationCaption}
                </p>
              </div>
            </button>

            {/* Column 5: Dark Impact Stat Card + Bottom Lime Commitment Card */}
            <div className="flex flex-col gap-4 w-full min-w-0 sm:col-span-2 lg:col-span-1">
              <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 sm:p-6 w-full min-w-0 flex flex-col justify-between min-h-[270px] sm:min-h-[290px]">
                <div className="space-y-3 min-w-0">
                  <div
                    className="font-mono tabular-nums text-3xl sm:text-4xl font-bold tracking-tight break-words"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    {rightStat?.value || '94%'}
                  </div>
                  <p className="text-sm font-medium text-white/95 leading-snug break-words">
                    {rightStat ? pickLang(lang, rightStat.labelMn, rightStat.labelEn) : ''}
                  </p>
                  <p className="text-xs text-white/70 leading-relaxed line-clamp-3 break-words">
                    {rightStat
                      ? pickLang(lang, rightStat.descriptionMn, rightStat.descriptionEn)
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onExploreProjects}
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                  className="site-btn mt-6 w-full min-w-0 flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
                >
                  <span className="truncate">{t.hero.exploreNow}</span>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              {siteDesign.showHeroCommitmentCards && (
                <div
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="site-card-sm px-4 sm:px-5 py-4 w-full min-w-0 flex items-center gap-3.5 min-h-[84px]"
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-black/[0.08]"
                    style={{ color: 'var(--accent-secondary-dark)' }}
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </span>
                  <p className="text-xs font-semibold leading-snug break-words min-w-0">
                    {t.hero.sourceCard}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
