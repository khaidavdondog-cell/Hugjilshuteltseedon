import React, { useMemo } from 'react';
import { ArrowRight, Check, Compass, Eye, Users } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import { ResilientImage } from './ResilientImage';

interface PublicAboutSectionProps {
  onVolunteerClick: () => void;
  onContactClick: () => void;
}

export const PublicAboutSection: React.FC<PublicAboutSectionProps> = ({
  onVolunteerClick,
  onContactClick,
}) => {
  const { lang, siteAbout, siteSettings } = useAppData();
  const t = UI_TEXT[lang];

  const title = pickLang(lang, siteAbout.titleMn, siteAbout.titleEn);
  const subtitle = pickLang(lang, siteAbout.subtitleMn, siteAbout.subtitleEn);
  const story = pickLang(lang, siteAbout.storyMn, siteAbout.storyEn);
  const mission = pickLang(lang, siteAbout.missionMn, siteAbout.missionEn);
  const vision = pickLang(lang, siteAbout.visionMn, siteAbout.visionEn);
  const teamLabel = pickLang(lang, siteAbout.teamSizeLabelMn, siteAbout.teamSizeLabelEn);
  const orgName = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);

  const valuesList = useMemo(() => {
    const raw = pickLang(lang, siteAbout.valuesMn, siteAbout.valuesEn);
    return raw
      .split(/[,\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 8);
  }, [lang, siteAbout.valuesMn, siteAbout.valuesEn]);

  return (
    <section id="about" className="site-section site-surface-canvas">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Narrative + Mission & Vision */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5F616A] dark:text-[#B4B7C3]">
                {t.about.eyebrow}
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {title}
              </h2>
              <p className="text-[15px] sm:text-base text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="text-[15px] text-[#2F3138] dark:text-[#D1D4DF] leading-relaxed whitespace-pre-line">
              {story}
            </div>

            {/* Mission & Vision Pair */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="site-surface-subtle site-card border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-ink)',
                    }}
                  >
                    <Compass className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {t.about.missionTitle}
                  </h3>
                </div>
                <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                  {mission}
                </p>
              </div>

              <div className="site-surface-subtle site-card border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: 'var(--accent-secondary)' }}
                  >
                    <Eye className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {t.about.visionTitle}
                  </h3>
                </div>
                <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                  {vision}
                </p>
              </div>
            </div>

            {/* Direct Engagement CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onVolunteerClick}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="site-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
              >
                <span>{t.about.ctaVolunteer}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onContactClick}
                className="site-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-black/[0.12] dark:border-white/[0.14] text-[var(--ink-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <span>{t.about.ctaContact}</span>
              </button>
            </div>
          </div>

          {/* Right Framed Image + Institutional Ledger + Core Values */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            {siteAbout.imageUrl && (
              <div className="site-card overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-[#F7F8FA] dark:bg-[#1F2128]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <ResilientImage
                    src={siteAbout.imageUrl}
                    alt={`${orgName} — ${title}`}
                    className="w-full h-full object-cover"
                    fallbackTitle={orgName}
                  />
                </div>
              </div>
            )}

            <div className="site-surface-subtle site-card border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-5">
              {/* Key Organization Facts */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88] dark:text-[#8F93A2]">
                    {t.about.foundedLabel}
                  </div>
                  <div className="font-display text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                    {siteAbout.foundedYear}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88] dark:text-[#8F93A2] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.about.teamLabel}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[var(--ink-primary)] leading-snug">
                    {teamLabel}
                  </div>
                </div>
              </div>

              {/* Core Values List */}
              {valuesList.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5F616A] dark:text-[#B4B7C3]">
                    {t.about.valuesTitle}
                  </h3>
                  <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                    {valuesList.map((val, idx) => (
                      <li
                        key={`${idx}-${val}`}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-2.5 text-sm font-medium text-[var(--ink-primary)]"
                      >
                        <Check
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent-secondary-dark)' }}
                        />
                        <span>{val}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
