import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, PauseCircle, QrCode, SearchX } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang } from '../data/i18n';
import { sanitizeQrTargetUrl, type DynamicQrCode } from '../types';
import { OrgLogoMark } from './OrgLogoMark';

interface QrRedirectViewProps {
  slug: string;
  onInternalNavigate: (targetPath: string) => void;
  onBackHome: () => void;
}

type RedirectState =
  | { status: 'loading' }
  | { status: 'redirecting'; qr: DynamicQrCode; safeUrl: string; isInternal: boolean }
  | { status: 'paused'; qr: DynamicQrCode }
  | { status: 'not_found' };

export const QrRedirectView: React.FC<QrRedirectViewProps> = ({
  slug,
  onInternalNavigate,
  onBackHome,
}) => {
  const { lang, siteSettings, resolveDynamicQrCode, recordQrScan } = useAppData();
  const [state, setState] = useState<RedirectState>({ status: 'loading' });
  const trackedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let navTimer: number | undefined;

    const runLookup = async () => {
      setState({ status: 'loading' });
      const qr = await resolveDynamicQrCode(slug);
      if (cancelled) return;

      if (!qr) {
        setState({ status: 'not_found' });
        return;
      }

      if (!qr.active) {
        setState({ status: 'paused', qr });
        return;
      }

      const safeUrl = sanitizeQrTargetUrl(qr.targetUrl);
      if (!safeUrl) {
        setState({ status: 'not_found' });
        return;
      }

      const isInternal = safeUrl.startsWith('/') || safeUrl.startsWith('#');
      setState({ status: 'redirecting', qr, safeUrl, isInternal });

      if (trackedSlugRef.current !== qr.id) {
        trackedSlugRef.current = qr.id;
        void recordQrScan(qr.id);
      }

      navTimer = window.setTimeout(
        () => {
          if (cancelled) return;
          if (isInternal) {
            onInternalNavigate(safeUrl);
          } else {
            window.location.replace(safeUrl);
          }
        },
        isInternal ? 450 : 750
      );
    };

    void runLookup();

    return () => {
      cancelled = true;
      if (navTimer !== undefined) {
        window.clearTimeout(navTimer);
      }
    };
  }, [slug, resolveDynamicQrCode, recordQrScan, onInternalNavigate]);

  const orgName = pickLang(lang, siteSettings.orgNameMn, siteSettings.orgNameEn);

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] dark:bg-[#111216] text-[#1F2024] dark:text-[#F4F5F7] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-[#1F2128] rounded-3xl border border-black/[0.08] dark:border-white/[0.1] p-7 sm:p-8 space-y-6 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <OrgLogoMark
            logoUrl={siteSettings.logoUrl}
            orgName={orgName}
            size="md"
            primaryAccent={siteSettings.accentPrimary}
            secondaryAccent={siteSettings.accentSecondary}
          />
          <span className="font-display text-base font-bold">{orgName}</span>
        </div>

        {state.status === 'loading' && (
          <div className="space-y-3 py-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F7F8FA] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center mx-auto animate-pulse">
              <QrCode className="w-6 h-6" />
            </div>
            <h1 className="font-display text-lg font-bold">
              {lang === 'mn' ? 'QR холбоосыг шалгаж байна...' : 'Resolving QR link...'}
            </h1>
            <p className="text-xs font-mono text-[#7C7E88]">/?qr={slug}</p>
          </div>
        )}

        {state.status === 'redirecting' && (
          <div className="space-y-4 py-2">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              <ArrowRight className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold">
                {pickLang(lang, state.qr.titleMn, state.qr.titleEn)}
              </h1>
              <p className="text-xs text-[#5F616A] dark:text-[#B4B7C3]">
                {lang === 'mn'
                  ? 'Холбоос руу шилжүүлж байна...'
                  : 'Redirecting to destination...'}
              </p>
              <div className="px-3 py-2 rounded-xl bg-[#F7F8FA] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] font-mono text-[11px] text-[#5F616A] dark:text-[#B4B7C3] break-all">
                {state.safeUrl}
              </div>
            </div>

            {state.isInternal ? (
              <button
                type="button"
                onClick={() => onInternalNavigate(state.safeUrl)}
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="w-full py-3 px-5 rounded-full text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>{lang === 'mn' ? 'Шууд үргэлжлүүлэх' : 'Continue Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <a
                href={state.safeUrl}
                rel="noopener noreferrer"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)',
                }}
                className="w-full py-3 px-5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <span>{lang === 'mn' ? 'Шууд нээх' : 'Open Destination'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}

        {state.status === 'paused' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto">
              <PauseCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-lg font-bold">
                {pickLang(lang, state.qr.titleMn, state.qr.titleEn)}
              </h1>
              <p className="text-xs text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {lang === 'mn'
                  ? 'Энэхүү QR кодын холбоос түр зогссон байна. Манай үндсэн вэбсайтаас шинэ мэдээллийг үзнэ үү.'
                  : 'This QR campaign link is currently paused. Visit our homepage for the latest updates.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-3 px-5 rounded-full bg-[#1F2024] dark:bg-white text-white dark:text-[#1F2024] text-sm font-semibold cursor-pointer"
            >
              {lang === 'mn' ? 'Нүүр хуудас руу очих' : 'Visit Homepage'}
            </button>
          </div>
        )}

        {state.status === 'not_found' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-2xl bg-black/[0.05] dark:bg-white/[0.06] text-[#5F616A] dark:text-[#B4B7C3] flex items-center justify-center mx-auto">
              <SearchX className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-lg font-bold">
                {lang === 'mn' ? 'QR холбоос олдсонгүй' : 'QR Link Not Found'}
              </h1>
              <p className="text-xs text-[#5F616A] dark:text-[#B4B7C3] leading-relaxed">
                {lang === 'mn'
                  ? 'Таны уншсан QR код хүчингүй болсон эсвэл устгагдсан байна.'
                  : 'The QR code you scanned is invalid or no longer active.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-3 px-5 rounded-full bg-[#1F2024] dark:bg-white text-white dark:text-[#1F2024] text-sm font-semibold cursor-pointer"
            >
              {lang === 'mn' ? 'Нүүр хуудас руу очих' : 'Go to Homepage'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
