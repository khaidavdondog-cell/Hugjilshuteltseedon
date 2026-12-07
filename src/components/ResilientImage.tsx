import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { resolveCloudImageUrl } from '../utils/cloudDrive';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  duotone?: 'none' | 'primary' | 'secondary';
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  duotone = 'none',
  priority = false,
}) => {
  const resolvedSrc = resolveCloudImageUrl(src || '', 1200);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const showFallback = !resolvedSrc || failed;

  if (showFallback) {
    const bgStyle =
      duotone === 'primary'
        ? { backgroundColor: 'var(--accent-primary)' }
        : duotone === 'secondary'
          ? { backgroundColor: 'var(--accent-secondary)' }
          : undefined;

    return (
      <div
        style={bgStyle}
        className={`relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F0F2F5] to-[#E3E6EC] text-[#5F616A] ${className}`}
      >
        <ImageIcon className="w-8 h-8 opacity-45 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium opacity-75 line-clamp-2 max-w-[180px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  if (duotone !== 'none') {
    const tintColor = duotone === 'primary' ? 'var(--accent-primary)' : 'var(--accent-secondary)';
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`} style={{ backgroundColor: tintColor }}>
        <img
          src={resolvedSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover grayscale contrast-115 brightness-105 mix-blend-multiply opacity-85 transition-transform duration-300"
        />
        <div
          className="absolute inset-0 pointer-events-none opacity-30 mix-blend-screen"
          style={{ backgroundColor: tintColor }}
        />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
