import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, Quote } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang } from '../data/i18n';
import type { CustomSection } from '../types';
import { ResilientImage } from './ResilientImage';

interface CustomSectionBlockProps {
  section: CustomSection;
}

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed)
  );
}

export const CustomSectionBlock: React.FC<CustomSectionBlockProps> = ({ section }) => {
  const { lang } = useAppData();
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const title = pickLang(lang, section.titleMn, section.titleEn);
  const subtitle = pickLang(lang, section.subtitleMn, section.subtitleEn);
  const body = pickLang(lang, section.bodyMn, section.bodyEn);
  const ctaLabel = pickLang(lang, section.ctaLabelMn, section.ctaLabelEn);
  const safeHref = isSafeHref(section.ctaHref) ? section.ctaHref.trim() : '';
  const isExternal = /^https?:\/\//i.test(safeHref);

  const items = [
    {
      title: pickLang(lang, section.item1TitleMn, section.item1TitleEn),
      desc: pickLang(lang, section.item1DescMn, section.item1DescEn),
    },
    {
      title: pickLang(lang, section.item2TitleMn, section.item2TitleEn),
      desc: pickLang(lang, section.item2DescMn, section.item2DescEn),
    },
    {
      title: pickLang(lang, section.item3TitleMn, section.item3TitleEn),
      desc: pickLang(lang, section.item3DescMn, section.item3DescEn),
    },
  ].filter((it) => it.title.trim() || it.desc.trim());

  const isDarkSurface = section.surface === 'dark' || section.surface === 'accent_secondary';
  const isAccentPrimary = section.surface === 'accent_primary';

  const sectionStyle: React.CSSProperties =
    section.surface === 'canvas'
      ? { backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-primary)' }
      : section.surface === 'subtle'
        ? { backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }
        : section.surface === 'dark'
          ? { backgroundColor: 'var(--surface-dark)', color: '#FFFFFF' }
          : section.surface === 'accent_primary'
            ? { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' }
            : { backgroundColor: 'var(--accent-secondary)', color: '#FFFFFF' };

  const mutedTextClass = isDarkSurface
    ? 'text-white/75'
    : isAccentPrimary
      ? 'opacity-80'
      : 'text-[#5F616A] dark:text-[#B4B7C3]';

  const cardSurfaceClass = isDarkSurface
    ? 'bg-white/10 border-white/15 text-white'
    : isAccentPrimary
      ? 'bg-black/[0.06] border-black/10'
      : 'bg-white dark:bg-[#1F2128] border-black/[0.08] dark:border-white/[0.1] text-[#1F2024] dark:text-[#F4F5F7]';

  const ctaButtonStyle: React.CSSProperties =
    section.surface === 'accent_primary'
      ? { backgroundColor: 'var(--surface-dark)', color: '#FFFFFF' }
      : { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-primary-ink)' };

  const renderCta = () => {
    if (!ctaLabel || !safeHref) return null;
    return (
      <a
        href={safeHref}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        style={ctaButtonStyle}
        className="site-btn min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-center transition-transform duration-150 hover:scale-[1.02] w-full sm:w-auto"
      >
        <span>{ctaLabel}</span>
        <ArrowUpRight className="w-4 h-4 shrink-0" />
      </a>
    );
  };

  return (
    <section
      id={`section-${section.id}`}
      style={sectionStyle}
      className="site-section overflow-x-clip"
    >
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* BLOCK 1: BANNER / CALLOUT */}
        {section.blockType === 'banner' && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
            <div className="space-y-3 max-w-2xl min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight headline-balance break-words">
                {title}
              </h2>
              {subtitle && (
                <p className={`text-base font-medium leading-relaxed break-words ${mutedTextClass}`}>
                  {subtitle}
                </p>
              )}
              {body && (
                <p className={`text-sm leading-relaxed whitespace-pre-line break-words ${mutedTextClass}`}>
                  {body}
                </p>
              )}
            </div>
            {ctaLabel && safeHref && <div className="w-full sm:w-auto shrink-0">{renderCta()}</div>}
          </div>
        )}

        {/* BLOCK 2: SPLIT FEATURE (IMAGE + STORY) */}
        {section.blockType === 'split_feature' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5 min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight headline-balance break-words">
                {title}
              </h2>
              {subtitle && (
                <p className={`text-base font-medium leading-relaxed break-words ${mutedTextClass}`}>
                  {subtitle}
                </p>
              )}
              {body && (
                <p className={`text-[15px] leading-relaxed whitespace-pre-line break-words ${mutedTextClass}`}>
                  {body}
                </p>
              )}
              {ctaLabel && safeHref && <div className="pt-2">{renderCta()}</div>}
            </div>

            <div className="lg:col-span-6 min-w-0 w-full">
              <div className="site-card overflow-hidden w-full aspect-[4/3] lg:h-full lg:min-h-[340px] border border-black/[0.08] dark:border-white/[0.1]">
                <ResilientImage src={section.imageUrl} alt={title} />
              </div>
            </div>
          </div>
        )}

        {/* BLOCK 3: MISSION QUOTE / MANIFESTO */}
        {section.blockType === 'quote' && (
          <div className="max-w-3xl mx-auto text-center space-y-5 min-w-0">
            <div className="flex justify-center">
              <Quote
                className="w-8 h-8 opacity-60"
                style={
                  isDarkSurface
                    ? { color: 'var(--accent-primary)' }
                    : isAccentPrimary
                      ? { color: 'var(--accent-primary-ink)' }
                      : { color: 'var(--accent-secondary)' }
                }
                aria-hidden="true"
              />
            </div>
            <blockquote className="font-display text-xl sm:text-3xl font-bold tracking-tight leading-snug headline-balance break-words">
              “{title}”
            </blockquote>
            {subtitle && (
              <p className={`text-sm font-semibold break-words ${mutedTextClass}`}>— {subtitle}</p>
            )}
            {body && (
              <p className={`text-sm leading-relaxed max-w-xl mx-auto break-words ${mutedTextClass}`}>
                {body}
              </p>
            )}
            {ctaLabel && safeHref && <div className="pt-2">{renderCta()}</div>}
          </div>
        )}

        {/* BLOCK 4: 3-COLUMN HIGHLIGHTS / PILLARS */}
        {section.blockType === 'highlights' && (
          <div className="space-y-8 sm:space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl min-w-0">
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight headline-balance break-words">
                  {title}
                </h2>
                {subtitle && (
                  <p className={`text-[15px] leading-relaxed break-words ${mutedTextClass}`}>
                    {subtitle}
                  </p>
                )}
              </div>
              {renderCta()}
            </div>

            {items.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className={`site-card p-5 sm:p-6 min-w-0 border flex flex-col justify-between gap-4 ${cardSurfaceClass}`}
                  >
                    <div className="space-y-2.5 min-w-0">
                      <div
                        className="font-mono tabular-nums text-xs font-bold opacity-70"
                        style={isDarkSurface ? { color: 'var(--accent-primary)' } : undefined}
                      >
                        0{idx + 1}.
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug break-words">
                        {item.title}
                      </h3>
                      <p className={`text-sm leading-relaxed break-words ${mutedTextClass}`}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BLOCK 5: INTERACTIVE FAQ ACCORDION */}
        {section.blockType === 'faq' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3 min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight headline-balance break-words">
                {title}
              </h2>
              {subtitle && (
                <p className={`text-[15px] leading-relaxed break-words ${mutedTextClass}`}>
                  {subtitle}
                </p>
              )}
              {ctaLabel && safeHref && <div className="pt-2">{renderCta()}</div>}
            </div>

            <div className="lg:col-span-7 space-y-3 min-w-0 w-full">
              {items.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className={`site-card-sm border overflow-hidden ${cardSurfaceClass}`}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display text-sm sm:text-base font-bold leading-snug break-words min-w-0">
                        {item.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className={`px-4 sm:px-5 pb-4 text-sm leading-relaxed break-words ${mutedTextClass}`}>
                        {item.desc}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
