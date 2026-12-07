import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cloud, Download, ExternalLink, Image as ImageIcon, Link2 } from 'lucide-react';
import type { Language } from '../types';
import {
  detectCloudDriveProvider,
  resolveCloudDownloadUrl,
  resolveCloudImageUrl,
  resolveCloudViewUrl,
} from '../utils/cloudDrive';

export interface CloudDrivePreset {
  label: string;
  url: string;
}

interface CloudDriveUrlFieldProps {
  mode: 'image' | 'file';
  lang: Language;
  label: string;
  value: string;
  onChange: (next: string) => void;
  presets?: CloudDrivePreset[];
  placeholder?: string;
}

export const CloudDriveUrlField: React.FC<CloudDriveUrlFieldProps> = ({
  mode,
  lang,
  label,
  value,
  onChange,
  presets,
  placeholder,
}) => {
  const info = detectCloudDriveProvider(value);
  const [previewError, setPreviewError] = useState(false);

  const resolvedImg = mode === 'image' ? resolveCloudImageUrl(value, 640) : '';
  const resolvedDownload = mode === 'file' ? resolveCloudDownloadUrl(value) : '';
  const resolvedView = mode === 'file' ? resolveCloudViewUrl(value) : '';

  useEffect(() => {
    setPreviewError(false);
  }, [resolvedImg]);

  const defaultPlaceholder =
    mode === 'image'
      ? 'https://drive.google.com/file/d/.../view эсвэл HTTPS зургийн линк'
      : 'https://drive.google.com/file/d/.../view (Google Drive, OneDrive, Dropbox, PDF)';

  return (
    <div className="space-y-2.5 rounded-2xl border border-black/[0.08] bg-[#FAFBFD] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1F2024] inline-flex items-center gap-1.5">
          <Cloud className="w-3.5 h-3.5 text-[#5F616A]" />
          <span>{label}</span>
        </label>

        {info.provider !== 'empty' && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
              info.provider === 'invalid'
                ? 'bg-red-50 text-red-700'
                : info.isExternalCloud
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-black/[0.05] text-[#5F616A]'
            }`}
          >
            {info.isExternalCloud && <CheckCircle2 className="w-3 h-3 shrink-0" />}
            <span>{lang === 'mn' ? info.labelMn : info.labelEn}</span>
          </span>
        )}
      </div>

      <div className="relative">
        <Link2 className="w-3.5 h-3.5 text-[#7C7E88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          maxLength={500}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || defaultPlaceholder}
          className="w-full pl-8 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.12] text-xs font-mono text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
        />
      </div>

      <p className="text-[11px] text-[#5F616A] leading-relaxed">
        {lang === 'mn'
          ? 'Google Drive, OneDrive, Dropbox-д файлаа байршуулаад "Холбоостой бүх хүн харах (Anyone with the link)" тохиргоотой линкийг хуулж тавина уу. Firebase-ийн үнэгүй Spark багцын багтаамж зарцуулахгүй.'
          : 'Host files on Google Drive, OneDrive, or Dropbox with "Anyone with the link" access and paste the share link here. Uses zero Firebase Storage quota on the free Spark plan.'}
      </p>

      {/* Live preview for images */}
      {mode === 'image' && resolvedImg && (
        <div className="flex items-center gap-3 p-2 rounded-xl bg-white border border-black/[0.08]">
          <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#F0F2F5] shrink-0 flex items-center justify-center">
            {!previewError ? (
              <img
                src={resolvedImg}
                alt={label}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setPreviewError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-5 h-5 text-[#7C7E88]" />
            )}
          </div>
          <div className="min-w-0 flex-1 text-[11px] space-y-0.5">
            {previewError ? (
              <div className="text-amber-700 font-medium">
                {lang === 'mn'
                  ? 'Зураг уншигдсангүй — Google Drive дээр "Anyone with the link" нээлттэй эсэхийг шалгана уу.'
                  : 'Preview failed — verify the Drive file is shared as "Anyone with the link".'}
              </div>
            ) : (
              <div className="text-emerald-700 font-medium">
                {info.provider === 'google_drive'
                  ? lang === 'mn'
                    ? 'Google Drive зураг шууд харагдахаар хөрвүүлэгдлээ.'
                    : 'Google Drive link auto-converted for fast direct rendering.'
                  : lang === 'mn'
                    ? 'Зураг амжилттай танигдлаа.'
                    : 'Image preview ready.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Test actions for downloadable files */}
      {mode === 'file' && resolvedDownload && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <a
            href={resolvedDownload}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-[11px] font-semibold text-[#1F2024] hover:bg-[#F7F8FA]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{lang === 'mn' ? 'Шууд татах линк шалгах' : 'Test Direct Download'}</span>
          </a>
          {resolvedView && resolvedView !== resolvedDownload && (
            <a
              href={resolvedView}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-black/[0.1] text-[11px] font-semibold text-[#5F616A] hover:text-[#1F2024]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'mn' ? 'Драйв дээр нээх' : 'Open in Drive'}</span>
            </a>
          )}
        </div>
      )}

      {/* Optional curated preset buttons */}
      {mode === 'image' && presets && presets.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-semibold text-[#5F616A]">
            {lang === 'mn' ? 'Эсвэл бэлэн зургаас сонгох:' : 'Or choose a built-in photo:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => {
              const active = value === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B3B40] text-white border-[#3B3B40]'
                      : 'bg-white text-[#5F616A] border-black/[0.1] hover:text-[#1F2024]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
