import React, { useMemo, useState } from 'react';
import { ChevronDown, HelpCircle, MessageSquare, Search } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import type { FaqCategory } from '../types';

interface PublicFaqSectionProps {
  onContactClick: () => void;
}

const FAQ_CATEGORIES: (FaqCategory | 'all')[] = [
  'all',
  'general',
  'volunteering',
  'projects',
  'partnerships',
];

export const PublicFaqSection: React.FC<PublicFaqSectionProps> = ({ onContactClick }) => {
  const { lang, faqs } = useAppData();
  const t = UI_TEXT[lang];

  const [categoryFilter, setCategoryFilter] = useState<FaqCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const publishedFaqs = useMemo(
    () =>
      faqs
        .filter((item) => item.published)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [faqs]
  );

  // Only display categories that actually have at least one published question
  const availableCategories = useMemo(() => {
    const present = new Set(publishedFaqs.map((f) => f.category));
    return FAQ_CATEGORIES.filter((cat) => cat === 'all' || present.has(cat));
  }, [publishedFaqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedFaqs.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.questionMn} ${item.questionEn} ${item.answerMn} ${item.answerEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedFaqs, categoryFilter, searchQuery]);

  // Default to the first visible FAQ open on initial render if user hasn't interacted yet
  const resolvedOpenId = useMemo(() => {
    if (openId === '__none__') return null;
    if (openId && filteredFaqs.some((f) => f.id === openId)) return openId;
    return filteredFaqs[0]?.id ?? null;
  }, [openId, filteredFaqs]);

  if (publishedFaqs.length === 0) {
    return null;
  }

  return (
    <section id="faq" className="site-section site-surface-canvas">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#5F616A] dark:text-[#B4B7C3]">
                <HelpCircle
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--accent-secondary)' }}
                />
                <span>FAQ</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.faq.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.faq.sectionSubtitle}
              </p>
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#7C7E88] dark:text-[#8F93A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.faq.searchPlaceholder}
                aria-label={t.faq.searchPlaceholder}
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F8FA] dark:bg-[#181A20] text-[#1F2024] dark:text-[#F4F5F7] placeholder:text-[#7C7E88] dark:placeholder:text-[#8F93A2] border border-black/[0.08] dark:border-white/[0.12] text-sm focus:bg-white dark:focus:bg-[#1F2128] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
              />
            </div>

            {/* Category filter bar */}
            {availableCategories.length > 2 && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="FAQ categories">
                {availableCategories.map((cat) => {
                  const active = categoryFilter === cat;
                  const label = cat === 'all' ? t.faq.all : t.faq.categories[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`site-btn px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                          : 'bg-[#F7F8FA] dark:bg-[#181A20] text-[#5F616A] dark:text-[#B4B7C3] border border-black/[0.06] dark:border-white/[0.08] hover:text-[#1F2024] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Direct inquiry callout card */}
            <div className="site-card site-surface-subtle border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                >
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)]">
                  {t.faq.stillHaveQuestionsTitle}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.faq.stillHaveQuestionsDesc}
              </p>
              <button
                type="button"
                onClick={onContactClick}
                className="site-btn inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] hover:opacity-90 transition-opacity cursor-pointer"
              >
                {t.faq.contactCta}
              </button>
            </div>
          </div>

          {/* Right Accordion Stack */}
          <div className="lg:col-span-7 min-w-0 space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="site-card site-surface-subtle border border-black/[0.08] dark:border-white/[0.1] p-10 text-center text-sm text-[#5F616A] dark:text-[#B4B7C3]">
                {t.faq.empty}
              </div>
            ) : (
              filteredFaqs.map((item, idx) => {
                const isOpen = resolvedOpenId === item.id;
                const question = pickLang(lang, item.questionMn, item.questionEn);
                const answer = pickLang(lang, item.answerMn, item.answerEn);
                const panelId = `faq-panel-${item.id}`;
                const triggerId = `faq-trigger-${item.id}`;

                return (
                  <div
                    key={item.id}
                    className={`site-card-sm border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? 'bg-white dark:bg-[#1F2128] border-black/[0.14] dark:border-white/[0.18] shadow-xs'
                        : 'bg-[#F7F8FA] dark:bg-[#181A20] border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.14] dark:hover:border-white/[0.16]'
                    }`}
                  >
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? '__none__' : item.id)}
                      className="w-full px-4 sm:px-6 py-4 sm:py-5 text-left flex items-start justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8E8CE6]"
                    >
                      <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
                        <span
                          className="font-mono tabular-nums text-xs font-bold mt-0.5 shrink-0"
                          style={{
                            color: isOpen
                              ? 'var(--accent-secondary-dark)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <span className="block font-display text-[15px] sm:text-base font-bold text-[var(--ink-primary)] leading-snug">
                            {question}
                          </span>
                          <span className="inline-block text-[11px] font-medium text-[#7C7E88] dark:text-[#8F93A2]">
                            {t.faq.categories[item.category]}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-180 bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] border-transparent'
                            : 'bg-white dark:bg-[#1F2128] text-[#5F616A] dark:text-[#B4B7C3] border-black/[0.08] dark:border-white/[0.12]'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-all duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-4 sm:px-6 pb-5 pt-0 pl-11 sm:pl-[56px]">
                          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed whitespace-pre-line">
                            {answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
