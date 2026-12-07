import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import { useAnalytics } from '../hooks/useAnalytics';
import type { VolunteerArea } from '../types';
import { OrgLogoMark } from './OrgLogoMark';
import { SocialLinksBar } from './SocialLinksBar';

export type EngageTab = 'volunteer' | 'contact';

interface EngagementHubProps {
  activeTab: EngageTab;
  onChangeTab: (tab: EngageTab) => void;
}

export const EngagementHub: React.FC<EngagementHubProps> = ({ activeTab, onChangeTab }) => {
  const { lang, siteSettings, submitVolunteer, submitMessage, pushToast } = useAppData();
  const { trackEvent } = useAnalytics();
  const t = UI_TEXT[lang];

  // Volunteer state
  const [volName, setVolName] = useState('');
  const [volEmail, setVolEmail] = useState('');
  const [volPhone, setVolPhone] = useState('');
  const [volArea, setVolArea] = useState<VolunteerArea>('education');
  const [volAvailability, setVolAvailability] = useState('');
  const [volSkills, setVolSkills] = useState('');
  const [volMotivation, setVolMotivation] = useState('');
  const [submittingVol, setSubmittingVol] = useState(false);
  const [volDone, setVolDone] = useState(false);

  // Contact state
  const [msgName, setMsgName] = useState('');
  const [msgEmail, setMsgEmail] = useState('');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [submittingMsg, setSubmittingMsg] = useState(false);
  const [msgDone, setMsgDone] = useState(false);

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !volName.trim() ||
      !volEmail.includes('@') ||
      volPhone.trim().length < 4 ||
      !volAvailability.trim() ||
      !volSkills.trim() ||
      !volMotivation.trim()
    ) {
      pushToast(t.common.requiredError, 'error');
      return;
    }
    setSubmittingVol(true);
    try {
      await submitVolunteer({
        fullName: volName,
        email: volEmail,
        phone: volPhone,
        interestArea: volArea,
        availability: volAvailability,
        skills: volSkills,
        motivation: volMotivation,
      });
      trackEvent('engage_volunteer_submit', 'engagement_hub', volArea);
      setVolDone(true);
      setVolName('');
      setVolEmail('');
      setVolPhone('');
      setVolAvailability('');
      setVolSkills('');
      setVolMotivation('');
    } catch {
      pushToast(
        lang === 'mn' ? 'Бүртгэл илгээхэд алдаа гарлаа.' : 'Failed to submit application.',
        'error'
      );
    } finally {
      setSubmittingVol(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgName.trim() || !msgEmail.includes('@') || !msgSubject.trim() || !msgBody.trim()) {
      pushToast(t.common.requiredError, 'error');
      return;
    }
    setSubmittingMsg(true);
    try {
      await submitMessage({
        senderName: msgName,
        senderEmail: msgEmail,
        subject: msgSubject,
        body: msgBody,
      });
      trackEvent('engage_contact_submit', 'engagement_hub', 'contact_form');
      setMsgDone(true);
      setMsgName('');
      setMsgEmail('');
      setMsgSubject('');
      setMsgBody('');
    } catch {
      pushToast(
        lang === 'mn' ? 'Мессеж илгээхэд алдаа гарлаа.' : 'Failed to send message.',
        'error'
      );
    } finally {
      setSubmittingMsg(false);
    }
  };

  return (
    <section id="engage" className="site-section site-surface-canvas">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left info column */}
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <div className="space-y-3">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] headline-balance">
                {t.engagement.sectionTitle}
              </h2>
              <p className="text-[15px] text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {t.engagement.sectionSubtitle}
              </p>
            </div>

            <div className="site-surface-dark site-card border border-transparent dark:border-white/[0.08] p-5 sm:p-7 space-y-5">
              <h3 className="font-display text-lg font-bold">
                {t.engagement.contact.directContact}
              </h3>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail
                      className="w-4 h-4 mt-1 shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-white/60">{t.engagement.contact.emailLabel}</div>
                      <div className="font-medium break-all">{siteSettings.contactEmail}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone
                      className="w-4 h-4 mt-1 shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-white/60">{t.engagement.contact.phoneLabel}</div>
                      <div className="font-mono tabular-nums font-medium break-words">
                        {siteSettings.contactPhone}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-4 h-4 mt-1 shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-white/60">
                        {t.engagement.contact.addressLabel}
                      </div>
                      <div className="font-medium leading-snug break-words">
                        {pickLang(lang, siteSettings.addressMn, siteSettings.addressEn)}
                      </div>
                    </div>
                  </div>
                </div>

                {(siteSettings.socialFacebook ||
                  siteSettings.socialInstagram ||
                  siteSettings.socialX ||
                  siteSettings.socialLinkedin ||
                  siteSettings.socialYoutube ||
                  siteSettings.socialWebsite) && (
                  <div className="pt-4 border-t border-white/10 space-y-2.5">
                    <div className="text-xs text-white/60">
                      {lang === 'mn' ? 'Биднийг дагах' : 'Follow us'}
                    </div>
                    <SocialLinksBar settings={siteSettings} variant="dark" />
                  </div>
                )}
              </div>
            </div>

            {/* Right interactive 2-tab form (Volunteer & Contact) */}
            <div className="lg:col-span-7 site-card border border-black/[0.08] dark:border-white/[0.1] site-surface-subtle p-4 sm:p-8 min-w-0">
              <div className="grid grid-cols-2 gap-1 p-1 bg-white dark:bg-[#111216] rounded-xl border border-black/[0.08] dark:border-white/[0.1] mb-6 sm:mb-7">
                {(['volunteer', 'contact'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      if (tab !== activeTab) {
                        trackEvent('engage_tab_switch', 'engagement_hub', tab);
                      }
                      onChangeTab(tab);
                    }}
                    className={`min-h-[42px] py-2 px-2 sm:px-3 text-xs sm:text-sm font-semibold rounded-lg text-center leading-tight transition-colors cursor-pointer ${
                      activeTab === tab
                        ? 'bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216]'
                        : 'text-[#5F616A] dark:text-[#B4B7C3] hover:text-[#1F2024] dark:hover:text-white'
                    }`}
                  >
                    {t.engagement.tabs[tab]}
                  </button>
                ))}
              </div>

              {/* TAB 1: VOLUNTEER */}
              {activeTab === 'volunteer' && (
                <div>
                  {volDone ? (
                    <div className="bg-white dark:bg-[#1F2128] rounded-2xl p-8 text-center space-y-4 border border-black/[0.06] dark:border-white/[0.1]">
                      <div
                        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-white"
                        style={{ backgroundColor: 'var(--accent-secondary)' }}
                      >
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#1F2024] dark:text-[#F4F5F7]">
                        {t.engagement.volunteer.successTitle}
                      </h3>
                      <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] max-w-md mx-auto">
                        {t.engagement.volunteer.successDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent('engage_volunteer_reset', 'engagement_hub', 'register_another');
                          setVolDone(false);
                        }}
                        className="site-btn px-5 py-2.5 text-sm font-semibold bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] cursor-pointer"
                      >
                        {t.engagement.volunteer.registerAnother}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleVolunteerSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.volunteer.fullName} *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={volName}
                            onChange={(e) => setVolName(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.volunteer.email} *
                          </label>
                          <input
                            type="email"
                            required
                            maxLength={120}
                            value={volEmail}
                            onChange={(e) => setVolEmail(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.volunteer.phone} *
                          </label>
                          <input
                            type="tel"
                            required
                            maxLength={30}
                            value={volPhone}
                            onChange={(e) => setVolPhone(e.target.value)}
                            className="w-full min-w-0 max-w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          />
                        </div>
                        <div className="space-y-1.5 min-w-0">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.volunteer.area} *
                          </label>
                          <select
                            value={volArea}
                            onChange={(e) => setVolArea(e.target.value as VolunteerArea)}
                            className="w-full min-w-0 max-w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          >
                            {(['education', 'health', 'environment', 'community', 'operations'] as const).map(
                              (area) => (
                                <option key={area} value={area}>
                                  {t.engagement.volunteer.areas[area]}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.engagement.volunteer.availability} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={volAvailability}
                          onChange={(e) => setVolAvailability(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.engagement.volunteer.skills} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={400}
                          value={volSkills}
                          onChange={(e) => setVolSkills(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.engagement.volunteer.motivation} *
                        </label>
                        <textarea
                          rows={3}
                          required
                          maxLength={1000}
                          value={volMotivation}
                          onChange={(e) => setVolMotivation(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingVol}
                        style={{ backgroundColor: 'var(--accent-secondary)' }}
                        className="site-btn w-full py-3 px-6 text-sm font-bold text-white transition-transform duration-150 hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
                      >
                        {submittingVol
                          ? t.engagement.volunteer.submitting
                          : t.engagement.volunteer.submit}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 2: CONTACT */}
              {activeTab === 'contact' && (
                <div>
                  {msgDone ? (
                    <div className="bg-white dark:bg-[#1F2128] rounded-2xl p-8 text-center space-y-4 border border-black/[0.06] dark:border-white/[0.1]">
                      <div
                        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-ink)',
                        }}
                      >
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#1F2024] dark:text-[#F4F5F7]">
                        {t.engagement.contact.successTitle}
                      </h3>
                      <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] max-w-md mx-auto">
                        {t.engagement.contact.successDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent('engage_contact_reset', 'engagement_hub', 'send_another');
                          setMsgDone(false);
                        }}
                        className="site-btn px-5 py-2.5 text-sm font-semibold bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] cursor-pointer"
                      >
                        {t.engagement.contact.sendAnother}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.contact.name} *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={msgName}
                            onChange={(e) => setMsgName(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                            {t.engagement.contact.email} *
                          </label>
                          <input
                            type="email"
                            required
                            maxLength={120}
                            value={msgEmail}
                            onChange={(e) => setMsgEmail(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.engagement.contact.subject} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={180}
                          value={msgSubject}
                          onChange={(e) => setMsgSubject(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#1F2024] dark:text-[#F4F5F7]">
                          {t.engagement.contact.message} *
                        </label>
                        <textarea
                          rows={4}
                          required
                          maxLength={2000}
                          value={msgBody}
                          onChange={(e) => setMsgBody(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] border border-black/[0.1] dark:border-white/[0.12] text-sm focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingMsg}
                        className="site-btn w-full py-3 px-6 text-sm font-bold bg-[#3B3B40] dark:bg-[#F4F5F7] text-white dark:text-[#111216] hover:bg-[#2B2B30] dark:hover:bg-white disabled:opacity-60 cursor-pointer"
                      >
                        {submittingMsg
                          ? t.engagement.contact.submitting
                          : t.engagement.contact.submit}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
        </div>
      </div>
    </section>
  );
};

interface PublicFooterProps {
  onOpenAdmin?: () => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onOpenAdmin }) => {
  const { lang, siteSettings, siteDesign, subscribeNewsletter, pushToast } = useAppData();
  const { trackEvent } = useAnalytics();
  const t = UI_TEXT[lang];
  const [subEmail, setSubEmail] = useState('');
  const [submittingSub, setSubmittingSub] = useState(false);
  const [subDone, setSubDone] = useState(false);

  const orgName = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);
  const hidden = new Set(siteDesign.hiddenSections);

  const footerLinks = [
    { key: 'projects', href: '#projects', label: t.nav.projects },
    { key: 'partners', href: '#partners', label: t.nav.partners },
    { key: 'news', href: '#news', label: t.nav.news },
    { key: 'reports', href: '#reports', label: t.nav.reports },
    { key: 'about', href: '#about', label: t.nav.about },
    { key: 'faq', href: '#faq', label: 'FAQ' },
    { key: 'engage', href: '#engage', label: t.nav.contact },
  ].filter((l) => !hidden.has(l.key));

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = subEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      pushToast(t.footer.newsletterInvalid, 'error');
      return;
    }
    setSubmittingSub(true);
    try {
      await subscribeNewsletter(trimmed);
      trackEvent('footer_newsletter_submit', 'footer', 'newsletter_form');
      setSubDone(true);
      setSubEmail('');
    } catch {
      pushToast(
        lang === 'mn' ? 'Бүртгүүлэхэд алдаа гарлаа.' : 'Subscription failed. Please try again.',
        'error'
      );
    } finally {
      setSubmittingSub(false);
    }
  };

  return (
    <footer className="site-surface-subtle border-t border-black/[0.06] dark:border-white/[0.08] py-10 sm:py-14 w-full max-w-full overflow-x-clip">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 sm:pb-10 border-b border-black/[0.06] dark:border-white/[0.08] items-start">
          {/* Brand & Nav */}
          <div className={`${siteDesign.showFooterNewsletter ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-5 min-w-0`}>
            <div className="space-y-3 max-w-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <OrgLogoMark logoUrl={siteSettings.logoUrl} orgName={orgName} size="md" />
                <div className="font-display text-lg font-bold text-[var(--ink-primary)] truncate">
                  {orgName}
                </div>
              </div>
              <p className="text-sm text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {pickLang(lang, siteSettings.taglineMn, siteSettings.taglineEn)}
              </p>
            </div>

            {footerLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-[#5F616A] dark:text-[#B4B7C3]">
                {footerLinks.map((link) => (
                  <a
                    key={link.key}
                    href={link.href}
                    onClick={() => trackEvent('footer_nav_click', 'footer', link.key)}
                    className="hover:text-[var(--ink-primary)] py-0.5"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            <SocialLinksBar settings={siteSettings} variant="light" />
          </div>

          {/* Newsletter Subscription Form */}
          {siteDesign.showFooterNewsletter && (
            <div className="lg:col-span-6 lg:pl-8 min-w-0">
              <div className="bg-white dark:bg-[#1F2128] site-card border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-3.5">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    {t.footer.newsletterTitle}
                  </h3>
                  <p className="text-xs text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                    {t.footer.newsletterSubtitle}
                  </p>
                </div>

                {subDone ? (
                  <div className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-2xl bg-[#F7F8FA] dark:bg-[#111216] text-xs font-medium text-[#1F2024] dark:text-[#F4F5F7]">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--accent-primary-text)' }}
                    />
                    <span>{t.footer.newsletterSuccess}</span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleNewsletterSubmit}
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="email"
                      required
                      maxLength={120}
                      value={subEmail}
                      onChange={(e) => setSubEmail(e.target.value)}
                      placeholder={t.footer.newsletterPlaceholder}
                      aria-label={t.footer.newsletterPlaceholder}
                      className="site-btn w-full min-w-0 flex-1 min-h-[44px] px-4 py-2.5 bg-[#F7F8FA] dark:bg-[#111216] border border-black/[0.1] dark:border-white/[0.12] text-sm text-[#1F2024] dark:text-[#F4F5F7] placeholder:text-[#7C7E88] dark:placeholder:text-[#8F93A2] focus:bg-white dark:focus:bg-[#181A20] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
                    />
                    <button
                      type="submit"
                      disabled={submittingSub}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-ink)',
                      }}
                      className="site-btn min-h-[44px] px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 hover:scale-[1.02] disabled:opacity-60 cursor-pointer"
                    >
                      {submittingSub ? t.footer.newsletterSubmitting : t.footer.newsletterSubmit}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#7C7E88] dark:text-[#8F93A2]">
          <span>
            © {new Date().getFullYear()} {orgName}. {t.footer.rights}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono tabular-nums break-all">{siteSettings.contactEmail}</span>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[#7C7E88] dark:text-[#8F93A2] hover:text-[var(--ink-primary)] underline underline-offset-4 transition-colors cursor-pointer"
              >
                {lang === 'mn' ? 'Админ' : 'Admin'}
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
