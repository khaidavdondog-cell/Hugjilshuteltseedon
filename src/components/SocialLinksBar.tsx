import React from 'react';
import { Globe } from 'lucide-react';
import { sanitizeSocialUrl, type SiteSettings } from '../types';

interface SocialLinksBarProps {
  settings: Pick<
    SiteSettings,
    | 'socialFacebook'
    | 'socialInstagram'
    | 'socialX'
    | 'socialLinkedin'
    | 'socialYoutube'
    | 'socialWebsite'
  >;
  variant?: 'light' | 'dark';
}

interface SocialItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({
  settings,
  variant = 'light',
}) => {
  const candidates: Array<{ id: string; label: string; raw: string; icon: React.ReactNode }> = [
    {
      id: 'facebook',
      label: 'Facebook',
      raw: settings.socialFacebook || '',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.55l.38-3H13.5V8.58c0-.87.24-1.46 1.49-1.46h1.59V4.44c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.87 1.4-3.87 3.98v2.2H8v3h2.39V21h3.11Z" />
        </svg>
      ),
    },
    {
      id: 'instagram',
      label: 'Instagram',
      raw: settings.socialInstagram || '',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      id: 'x',
      label: 'X',
      raw: settings.socialX || '',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      raw: settings.socialLinkedin || '',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.29 7.42 1.96 1.96 0 0 0 5.25 3.5ZM20.44 13.02c0-3.09-1.65-4.77-4.08-4.77-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04.96 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.48V19.5h3.43v-6.48Z" />
        </svg>
      ),
    },
    {
      id: 'youtube',
      label: 'YouTube',
      raw: settings.socialYoutube || '',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 1.93 12c0 1.63.17 3.24.49 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95c.32-1.57.49-3.18.49-4.81 0-1.63-.17-3.24-.49-4.81ZM10 15.15V8.85L15.45 12 10 15.15Z" />
        </svg>
      ),
    },
    {
      id: 'website',
      label: 'Website',
      raw: settings.socialWebsite || '',
      icon: <Globe className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const items: SocialItem[] = candidates
    .map((c) => ({
      id: c.id,
      label: c.label,
      href: sanitizeSocialUrl(c.raw),
      icon: c.icon,
    }))
    .filter((item) => Boolean(item.href));

  if (items.length === 0) return null;

  const buttonClasses =
    variant === 'dark'
      ? 'w-10 h-10 rounded-xl bg-white/10 text-white/85 hover:bg-white/20 hover:text-white border border-white/10'
      : 'w-10 h-10 rounded-xl bg-white dark:bg-[#1F2128] text-[#5F616A] dark:text-[#B4B7C3] hover:text-[var(--ink-primary)] border border-black/[0.08] dark:border-white/[0.1] hover:border-black/20 dark:hover:border-white/25';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className={`${buttonClasses} inline-flex items-center justify-center shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E8CE6]`}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};
