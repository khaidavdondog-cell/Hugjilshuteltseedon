import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import type { QrErrorLevel } from '../types';

export interface QrRenderOptions {
  value: string;
  fgColor?: string;
  bgColor?: string;
  errorLevel?: QrErrorLevel;
  includeLogo?: boolean;
  monogram?: string;
  accentColor?: string;
  size?: number;
  className?: string;
}

const QUIET_ZONE = 3;

function buildQrMatrix(value: string, errorLevel: QrErrorLevel) {
  const safeValue = value.trim() || 'https://example.org';
  const qr = QRCode.create(safeValue, {
    errorCorrectionLevel: errorLevel,
  });
  return {
    count: qr.modules.size,
    data: qr.modules.data,
  };
}

function getMonogramText(monogram: string | undefined): string {
  const clean = (monogram || 'QR').trim().toUpperCase();
  return clean.slice(0, 3) || 'QR';
}

export const QrCodeGraphic: React.FC<QrRenderOptions> = ({
  value,
  fgColor = '#1F2024',
  bgColor = '#FFFFFF',
  errorLevel = 'M',
  includeLogo = false,
  monogram = 'QR',
  accentColor = '#C7EC3C',
  size = 220,
  className = '',
}) => {
  const effectiveLevel: QrErrorLevel = includeLogo ? 'H' : errorLevel;

  const matrix = useMemo(
    () => buildQrMatrix(value, effectiveLevel),
    [value, effectiveLevel]
  );

  const totalModules = matrix.count + QUIET_ZONE * 2;
  const centerBoxModules = Math.max(5, Math.round(matrix.count * 0.22));
  const centerBoxStart = QUIET_ZONE + Math.floor((matrix.count - centerBoxModules) / 2);
  const centerBoxEnd = centerBoxStart + centerBoxModules;

  const moduleRects = useMemo(() => {
    const rects: { x: number; y: number }[] = [];
    for (let r = 0; r < matrix.count; r++) {
      for (let c = 0; c < matrix.count; c++) {
        const idx = r * matrix.count + c;
        if (!matrix.data[idx]) continue;
        const x = c + QUIET_ZONE;
        const y = r + QUIET_ZONE;
        if (
          includeLogo &&
          x >= centerBoxStart &&
          x < centerBoxEnd &&
          y >= centerBoxStart &&
          y < centerBoxEnd
        ) {
          continue;
        }
        rects.push({ x, y });
      }
    }
    return rects;
  }, [matrix, includeLogo, centerBoxStart, centerBoxEnd]);

  const badgeText = getMonogramText(monogram);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${totalModules} ${totalModules}`}
      width={size}
      height={size}
      role="img"
      aria-label={`QR code for ${value}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x={0} y={0} width={totalModules} height={totalModules} fill={bgColor} />
      <g fill={fgColor}>
        {moduleRects.map((m) => (
          <rect key={`${m.x}-${m.y}`} x={m.x} y={m.y} width={1} height={1} />
        ))}
      </g>
      {includeLogo && (
        <g shapeRendering="geometricPrecision">
          <rect
            x={centerBoxStart + 0.35}
            y={centerBoxStart + 0.35}
            width={centerBoxModules - 0.7}
            height={centerBoxModules - 0.7}
            rx={1.2}
            fill={bgColor}
            stroke={fgColor}
            strokeWidth={0.28}
          />
          <rect
            x={centerBoxStart + 0.85}
            y={centerBoxStart + 0.85}
            width={centerBoxModules - 1.7}
            height={centerBoxModules - 1.7}
            rx={0.85}
            fill={accentColor}
          />
          <text
            x={totalModules / 2}
            y={totalModules / 2 + 0.15}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#181A14"
            fontFamily="Manrope, system-ui, sans-serif"
            fontWeight="800"
            fontSize={centerBoxModules * 0.34}
          >
            {badgeText}
          </text>
        </g>
      )}
    </svg>
  );
};

export function downloadQrSvg(params: {
  filename: string;
  value: string;
  fgColor: string;
  bgColor: string;
  errorLevel: QrErrorLevel;
  includeLogo: boolean;
  monogram?: string;
  accentColor?: string;
}) {
  const effectiveLevel: QrErrorLevel = params.includeLogo ? 'H' : params.errorLevel;
  const matrix = buildQrMatrix(params.value, effectiveLevel);
  const totalModules = matrix.count + QUIET_ZONE * 2;
  const centerBoxModules = Math.max(5, Math.round(matrix.count * 0.22));
  const centerBoxStart = QUIET_ZONE + Math.floor((matrix.count - centerBoxModules) / 2);
  const centerBoxEnd = centerBoxStart + centerBoxModules;

  const rects: string[] = [];
  for (let r = 0; r < matrix.count; r++) {
    for (let c = 0; c < matrix.count; c++) {
      if (!matrix.data[r * matrix.count + c]) continue;
      const x = c + QUIET_ZONE;
      const y = r + QUIET_ZONE;
      if (
        params.includeLogo &&
        x >= centerBoxStart &&
        x < centerBoxEnd &&
        y >= centerBoxStart &&
        y < centerBoxEnd
      ) {
        continue;
      }
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
  }

  const badgeText = getMonogramText(params.monogram);
  const accent = params.accentColor || '#C7EC3C';
  const logoMarkup = params.includeLogo
    ? `<g shape-rendering="geometricPrecision">
        <rect x="${centerBoxStart + 0.35}" y="${centerBoxStart + 0.35}" width="${centerBoxModules - 0.7}" height="${centerBoxModules - 0.7}" rx="1.2" fill="${params.bgColor}" stroke="${params.fgColor}" stroke-width="0.28"/>
        <rect x="${centerBoxStart + 0.85}" y="${centerBoxStart + 0.85}" width="${centerBoxModules - 1.7}" height="${centerBoxModules - 1.7}" rx="0.85" fill="${accent}"/>
        <text x="${totalModules / 2}" y="${totalModules / 2 + 0.15}" text-anchor="middle" dominant-baseline="central" fill="#181A14" font-family="Manrope, system-ui, sans-serif" font-weight="800" font-size="${centerBoxModules * 0.34}">${badgeText}</text>
      </g>`
    : '';

  const svgString = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalModules} ${totalModules}" width="1024" height="1024" shape-rendering="crispEdges">
  <rect x="0" y="0" width="${totalModules}" height="${totalModules}" fill="${params.bgColor}"/>
  <g fill="${params.fgColor}">
    ${rects.join('')}
  </g>
  ${logoMarkup}
</svg>`;

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${params.filename}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadQrPng(params: {
  filename: string;
  value: string;
  fgColor: string;
  bgColor: string;
  errorLevel: QrErrorLevel;
  includeLogo: boolean;
  monogram?: string;
  accentColor?: string;
  captionTitle?: string;
  captionSub?: string;
}) {
  const effectiveLevel: QrErrorLevel = params.includeLogo ? 'H' : params.errorLevel;
  const matrix = buildQrMatrix(params.value, effectiveLevel);
  const totalModules = matrix.count + QUIET_ZONE * 2;
  const centerBoxModules = Math.max(5, Math.round(matrix.count * 0.22));
  const centerBoxStart = QUIET_ZONE + Math.floor((matrix.count - centerBoxModules) / 2);
  const centerBoxEnd = centerBoxStart + centerBoxModules;

  const qrSize = 1024;
  const hasCaption = Boolean(params.captionTitle?.trim());
  const footerHeight = hasCaption ? 148 : 0;
  const canvas = document.createElement('canvas');
  canvas.width = qrSize;
  canvas.height = qrSize + footerHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = params.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cellSize = qrSize / totalModules;
  ctx.fillStyle = params.fgColor;

  for (let r = 0; r < matrix.count; r++) {
    for (let c = 0; c < matrix.count; c++) {
      if (!matrix.data[r * matrix.count + c]) continue;
      const x = c + QUIET_ZONE;
      const y = r + QUIET_ZONE;
      if (
        params.includeLogo &&
        x >= centerBoxStart &&
        x < centerBoxEnd &&
        y >= centerBoxStart &&
        y < centerBoxEnd
      ) {
        continue;
      }
      const px = Math.floor(x * cellSize);
      const py = Math.floor(y * cellSize);
      const pw = Math.ceil((x + 1) * cellSize) - px;
      const ph = Math.ceil((y + 1) * cellSize) - py;
      ctx.fillRect(px, py, pw, ph);
    }
  }

  if (params.includeLogo) {
    const bx = (centerBoxStart + 0.35) * cellSize;
    const by = (centerBoxStart + 0.35) * cellSize;
    const bw = (centerBoxModules - 0.7) * cellSize;
    const radius = 1.2 * cellSize;

    ctx.fillStyle = params.bgColor;
    ctx.strokeStyle = params.fgColor;
    ctx.lineWidth = Math.max(2, 0.28 * cellSize);
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bw, radius);
    ctx.fill();
    ctx.stroke();

    const ix = (centerBoxStart + 0.85) * cellSize;
    const iy = (centerBoxStart + 0.85) * cellSize;
    const iw = (centerBoxModules - 1.7) * cellSize;
    ctx.fillStyle = params.accentColor || '#C7EC3C';
    ctx.beginPath();
    ctx.roundRect(ix, iy, iw, iw, 0.85 * cellSize);
    ctx.fill();

    ctx.fillStyle = '#181A14';
    ctx.font = `800 ${Math.round(centerBoxModules * 0.34 * cellSize)}px Manrope, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getMonogramText(params.monogram), qrSize / 2, qrSize / 2 + 2);
  }

  if (hasCaption) {
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, qrSize - 6);
    ctx.lineTo(qrSize - 64, qrSize - 6);
    ctx.stroke();

    ctx.fillStyle = params.fgColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 34px Manrope, system-ui, sans-serif';
    ctx.fillText((params.captionTitle || '').slice(0, 42), qrSize / 2, qrSize + 50);

    if (params.captionSub) {
      ctx.fillStyle = '#5F616A';
      ctx.font = '500 22px "JetBrains Mono", monospace';
      ctx.fillText(params.captionSub.slice(0, 56), qrSize / 2, qrSize + 102);
    }
  }

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${params.filename}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
