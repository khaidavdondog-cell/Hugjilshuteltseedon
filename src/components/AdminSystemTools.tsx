import React, { useRef, useState } from 'react';
import {
  Database,
  Download,
  Eraser,
  ImageDown,
  RefreshCw,
  Upload,
  Zap,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { ResetDefaultTemplateButton } from './ResetDefaultTemplateButton';

export const AdminSystemTools: React.FC = () => {
  const {
    lang,
    siteSettings,
    snapshotLastPublishedAt,
    snapshotSizeKb,
    snapshotPublishing,
    publishPublicSnapshot,
    exportSiteBackupJson,
    importSiteBackupJson,
    clearAllContentCollections,
    pushToast,
  } = useAppData();

  const isMn = lang === 'mn';
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [compressingImg, setCompressingImg] = useState(false);
  const [lastCompressedInfo, setLastCompressedInfo] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    const json = exportSiteBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (siteSettings.orgNameEn || 'organization')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    a.href = url;
    a.download = `${safeName || 'cso'}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast(
      isMn ? 'Бүх тохиргоо ба контентыг JSON файлаар татлаа.' : 'Backup JSON downloaded.',
      'success'
    );
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast(
        isMn ? 'JSON файл 2MB-аас бага байх ёстой.' : 'Backup JSON must be under 2MB.',
        'error'
      );
      return;
    }
    setImporting(true);
    try {
      const text = await file.text();
      await importSiteBackupJson(text);
    } finally {
      setImporting(false);
    }
  };

  const handleClearDemo = async () => {
    setClearing(true);
    try {
      await clearAllContentCollections();
      setConfirmClearOpen(false);
    } finally {
      setClearing(false);
    }
  };

  const handleCompressWebp = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast(
        isMn ? 'Зөвхөн зургийн файл сонгоно уу.' : 'Please select an image file.',
        'error'
      );
      return;
    }

    setCompressingImg(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 1400;
          const scale = Math.min(1, maxW / img.width);
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');
          ctx.drawImage(img, 0, 0, targetW, targetH);

          canvas.toBlob(
            (blob) => {
              setCompressingImg(false);
              if (!blob) {
                pushToast(
                  isMn ? 'Зураг шахахад алдаа гарлаа.' : 'Image compression failed.',
                  'error'
                );
                return;
              }
              const origKb = Math.max(1, Math.round(file.size / 1024));
              const outKb = Math.max(1, Math.round(blob.size / 1024));
              const baseName = file.name.replace(/\.[^.]+$/, '') || 'optimized';
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${baseName}-spark.webp`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              setLastCompressedInfo(`${origKb} KB → ${outKb} KB WebP`);
              pushToast(
                isMn
                  ? `Зургийг ${origKb}KB-аас ${outKb}KB WebP болгон татлаа. Одоо Google Drive руу хуулаарай!`
                  : `Compressed ${origKb}KB → ${outKb}KB WebP. Ready to upload to Google Drive!`,
                'success'
              );
            },
            'image/webp',
            0.8
          );
        } catch {
          setCompressingImg(false);
          pushToast(
            isMn ? 'Зургийг боловсруулахад алдаа гарлаа.' : 'Failed to compress image.',
            'error'
          );
        }
      };
      img.onerror = () => {
        setCompressingImg(false);
        pushToast(
          isMn ? 'Зургийн файл уншигдсангүй.' : 'Could not read image.',
          'error'
        );
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const formattedSnapTime = snapshotLastPublishedAt
    ? new Date(snapshotLastPublishedAt).toLocaleString(isMn ? 'mn-MN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Spark 1-Read Snapshot Card */}
      <div className="bg-[#3B3B40] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Spark 1-Read Public Snapshot</span>
            {snapshotSizeKb !== null && (
              <span className="text-white/75 font-mono tabular-nums">· {snapshotSizeKb} KB</span>
            )}
          </div>
          <h3 className="font-display text-lg font-bold">
            {isMn ? 'Хурдан олон нийтийн хувилбар (Snapshot)' : 'Fast Public Snapshot Cache'}
          </h3>
          <p className="text-xs text-white/75 leading-relaxed">
            {isMn
              ? 'Олон нийтэд харагдах бүх агуулгыг 1 багц баримт болгон хадгалснаар хэрэглэгч орох бүрт 30+ уншилт биш 1 уншилт зарцуулна.'
              : 'Bundles all published content into a single Firestore document so visitors load the site in 1 read instead of 30+.'}
          </p>
          <div className="text-[11px] text-white/65 font-mono tabular-nums">
            {formattedSnapTime
              ? `${isMn ? 'Сүүлд шинэчилсэн:' : 'Last published:'} ${formattedSnapTime}`
              : isMn
                ? 'Хараахан нийтлэгдээгүй'
                : 'Not published yet'}
          </div>
        </div>
        <button
          type="button"
          disabled={snapshotPublishing}
          onClick={() => void publishPublicSnapshot(false)}
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-ink)',
          }}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${snapshotPublishing ? 'animate-spin' : ''}`} />
          <span>
            {snapshotPublishing
              ? isMn
                ? 'Шинэчилж байна...'
                : 'Publishing...'
              : isMn
                ? 'Одоо шинэчлэх'
                : 'Publish Snapshot'}
          </span>
        </button>
      </div>

      {/* Two-Column Grid: WebP Optimizer + Full Backup / Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-black/[0.08] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center shrink-0">
              <ImageDown className="w-5 h-5 text-[#1F2024]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#1F2024]">
                {isMn ? 'Зураг WebP болгож шахах' : 'WebP Image Compressor'}
              </h3>
              <p className="text-xs text-[#5F616A] leading-relaxed">
                {isMn
                  ? 'Төсөл болон мэдээний том зургийг Google Drive-д оруулахаас өмнө 1400px хүртэл жижигрүүлж <150KB хөнгөн WebP файл болгоно.'
                  : 'Resize large photos up to 1400px and convert to lightweight WebP before uploading to Google Drive.'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#5F616A] font-mono tabular-nums">
              {lastCompressedInfo ||
                (isMn ? 'JPG, PNG, WebP файл дэмжинэ' : 'Supports JPG, PNG, WebP')}
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F2024] text-white text-xs font-semibold hover:bg-[#32343A] cursor-pointer shrink-0">
              <ImageDown className="w-3.5 h-3.5" />
              <span>
                {compressingImg
                  ? isMn
                    ? 'Боловсруулж байна...'
                    : 'Processing...'
                  : isMn
                    ? 'Зураг шахах'
                    : 'Choose Image'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCompressWebp}
                disabled={compressingImg}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.08] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] border border-black/[0.08] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5 text-[#1F2024]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#1F2024]">
                {isMn ? 'Өгөгдлийн сан нөөцлөх & Цэвэрлэх' : 'Full Site Backup & Reset'}
              </h3>
              <p className="text-xs text-[#5F616A] leading-relaxed">
                {isMn
                  ? 'Сайтын бүх агуулга, тохиргоог нэг JSON файлаар хадгалж сэргээх, эсвэл жишээ өгөгдлийг бүрэн цэвэрлэж шинээр эхлэх.'
                  : 'Download or restore a full JSON backup of your content and settings, reset to defaults, or clear starter items.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.12] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isMn ? 'Бүрэн нөөц татах (JSON)' : 'Export Full Backup'}</span>
            </button>

            <button
              type="button"
              disabled={importing}
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/[0.12] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#1F2024] cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {importing
                  ? isMn
                    ? 'Сэргээж байна...'
                    : 'Restoring...'
                  : isMn
                    ? 'Нөөцөөс сэргээх'
                    : 'Restore Backup'}
              </span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJsonFile}
              className="sr-only"
            />

            <ResetDefaultTemplateButton variant="button" />

            {!confirmClearOpen ? (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{isMn ? 'Контент хоослох' : 'Clear Content'}</span>
              </button>
            ) : (
              <div className="w-full p-3 rounded-xl bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-red-800 font-medium">
                  {isMn
                    ? 'Бүх төсөл, мэдээ, статистик, тайлан, FAQ-г устгаад хоосон эхлэх үү?'
                    : 'Delete all projects, news, stats, reports & FAQs to start fresh?'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={clearing}
                    onClick={handleClearDemo}
                    className="px-3 py-1 rounded-lg bg-red-600 text-white font-bold cursor-pointer disabled:opacity-60"
                  >
                    {clearing ? '...' : isMn ? 'Тийм, цэвэрлэ' : 'Yes, Clear'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-black/10 text-[#1F2024] font-semibold cursor-pointer"
                  >
                    {isMn ? 'Болих' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
