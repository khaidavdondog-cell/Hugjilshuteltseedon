import React, { useEffect, useState } from 'react';
import { sanitizeLogoUrl } from '../types';
import { resolveCloudImageUrl } from '../utils/cloudDrive';

interface OrgLogoMarkProps {
  logoUrl?: string;
  orgName: string;
  size?: 'sm' | 'md' | 'lg';
  primaryAccent?: string;
  secondaryAccent?: string;
}

export const OrgLogoMark: React.FC<OrgLogoMarkProps> = ({
  logoUrl,
  orgName,
  size = 'md',
  primaryAccent,
  secondaryAccent,
}) => {
  const safeSrc = resolveCloudImageUrl(sanitizeLogoUrl(logoUrl || ''), 480);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [safeSrc]);

  const dimensions =
    size === 'sm'
      ? { box: 'w-5 h-5 rounded-md', icon: 'w-3 h-3', img: 'h-5 max-w-[68px]' }
      : size === 'lg'
        ? { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6', img: 'h-12 max-w-[180px]' }
        : { box: 'w-9 h-9 rounded-xl', icon: 'w-5 h-5', img: 'h-9 max-w-[140px]' };

  if (safeSrc && !imgFailed) {
    return (
      <span className="inline-flex items-center justify-center shrink-0 overflow-hidden">
        <img
          src={safeSrc}
          alt={orgName}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${dimensions.img} w-auto object-contain block`}
        />
      </span>
    );
  }

  return (
    <span
      className={`${dimensions.box} flex items-center justify-center shrink-0`}
      style={{ backgroundColor: secondaryAccent || 'var(--accent-secondary)' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className={dimensions.icon} fill="none">
        <path
          d="M12 21s-6.5-4.35-8.5-8.1C1.8 9.7 3.7 6 7.3 6c1.9 0 3.4 1 4.7 2.5C13.3 7 14.8 6 16.7 6c3.6 0 5.5 3.7 3.8 6.9C18.5 16.65 12 21 12 21Z"
          fill={primaryAccent || 'var(--accent-primary)'}
        />
      </svg>
    </span>
  );
};
