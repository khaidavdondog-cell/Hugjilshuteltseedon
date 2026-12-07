import React from 'react';
import { useAppData } from '../context/AppDataContext';
import type { CustomSection } from '../types';

export type SectionSurfaceTone = CustomSection['surface'];

interface SectionDividerProps {
  topSurface?: SectionSurfaceTone;
  bottomSurface?: SectionSurfaceTone;
}

const SURFACE_VAR_MAP: Record<SectionSurfaceTone, string> = {
  canvas: 'var(--bg-canvas)',
  subtle: 'var(--bg-subtle)',
  dark: 'var(--surface-dark)',
  accent_primary: 'var(--accent-primary)',
  accent_secondary: 'var(--accent-secondary)',
};

function isDarkTone(surface: SectionSurfaceTone): boolean {
  return surface === 'dark' || surface === 'accent_secondary';
}

export const SectionDivider: React.FC<SectionDividerProps> = ({
  topSurface = 'canvas',
  bottomSurface = 'canvas',
}) => {
  const { themeMode } = useAppData();
  const topColor = SURFACE_VAR_MAP[topSurface];
  const bottomColor = SURFACE_VAR_MAP[bottomSurface];
  const onDarkBoundary =
    (isDarkTone(topSurface) && isDarkTone(bottomSurface)) ||
    (themeMode === 'dark' && topSurface !== 'accent_primary' && bottomSurface !== 'accent_primary');
  const tickStroke = onDarkBoundary ? 'rgba(255, 255, 255, 0.38)' : 'var(--accent-secondary)';
  const coreFill =
    topSurface === 'accent_primary' ? 'var(--accent-primary-ink)' : 'var(--accent-primary)';

  const backgroundStyle: React.CSSProperties =
    topSurface === bottomSurface
      ? { backgroundColor: topColor }
      : {
          backgroundImage: `linear-gradient(to bottom, ${topColor} 0%, ${topColor} 50%, ${bottomColor} 50%, ${bottomColor} 100%)`,
        };

  return (
    <div
      className={`site-section-divider w-full max-w-full overflow-x-clip select-none ${
        onDarkBoundary ? 'site-section-divider--dark' : ''
      }`}
      style={backgroundStyle}
      aria-hidden="true"
    >
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-3 sm:gap-4 lg:gap-5 h-6 sm:h-8 min-w-0">
          <hr className="site-section-rule site-section-rule--left flex-1 min-w-0" />

          <svg
            width="44"
            height="14"
            viewBox="0 0 44 14"
            fill="none"
            className="shrink-0 overflow-visible"
            focusable="false"
          >
            {/* Left & right fine architectural ticks */}
            <line
              x1="0"
              y1="7"
              x2="11"
              y2="7"
              stroke={tickStroke}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <line
              x1="33"
              y1="7"
              x2="44"
              y2="7"
              stroke={tickStroke}
              strokeWidth="1.25"
              strokeLinecap="round"
            />

            {/* Center rotated editorial diamond frame */}
            <rect
              x="17.75"
              y="2.75"
              width="8.5"
              height="8.5"
              rx="1.5"
              transform="rotate(45 22 7)"
              fill={topColor}
              stroke={onDarkBoundary ? 'rgba(255, 255, 255, 0.48)' : 'var(--accent-secondary)'}
              strokeWidth="1.35"
            />

            {/* Inner geometric core in primary theme accent */}
            <rect
              x="20.1"
              y="5.1"
              width="3.8"
              height="3.8"
              rx="0.6"
              transform="rotate(45 22 7)"
              fill={coreFill}
            />
          </svg>

          <hr className="site-section-rule site-section-rule--right flex-1 min-w-0" />
        </div>
      </div>
    </div>
  );
};
