import React, { useState } from 'react';
import { AlertTriangle, Check, RefreshCw, RotateCcw, ShieldCheck, Trash2, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { BUILT_IN_SECTION_IDS, DEFAULT_SITE_DESIGN, DEFAULT_SITE_SETTINGS } from '../data/defaultData';

interface ResetDefaultTemplateButtonProps {
  variant?: 'pill' | 'button';
  disabled?: boolean;
  onResetSuccess?: () => void;
}

export const ResetDefaultTemplateButton: React.FC<ResetDefaultTemplateButtonProps> = ({
  variant = 'button',
  disabled = false,
  onResetSuccess,
}) => {
  const { lang, customSections, resetToDefaultTemplate } = useAppData();
  const isMn = lang === 'mn';

  const [modalOpen, setModalOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      const ok = await resetToDefaultTemplate();
      if (ok) {
        setModalOpen(false);
        onResetSuccess?.();
      }
    } finally {
      setResetting(false);
    }
  };

  const buttonClasses =
    variant === 'pill'
      ? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#5F616A] border border-black/[0.12] hover:border-red-300 hover:text-red-700 hover:bg-red-50/60 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#1F2024] bg-white border border-black/[0.12] hover:border-red-300 hover:text-red-700 hover:bg-red-50/60 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0';

  return (
    <>
      <button
        type="button"
        disabled={disabled || resetting}
        onClick={() => setModalOpen(true)}
        className={buttonClasses}
      >
        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
        <span>{isMn ? 'Үндсэн загвар руу сэргээх' : 'Reset to Default Template'}</span>
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => !resetting && setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-black/[0.1] max-w-lg w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-black/[0.08]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-[#1F2024]">
                    {isMn ? 'Үндсэн загвар руу сэргээх үү?' : 'Reset to Default Template?'}
                  </h3>
                  <p className="text-xs text-[#5F616A] leading-relaxed">
                    {isMn
                      ? 'Вэбсайтын бүтэц болон өнгөний тохиргоог анхны Бенто-сүлжээ загвар руу буцааж, бүх нэмэлт хэсгүүдийг цэвэрлэнэ.'
                      : 'This restores the initial hardcoded Bento-grid structure and base styling while removing all custom sections.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={resetting}
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Breakdown */}
            <div className="p-6 space-y-4 text-xs">
              {/* Restored */}
              <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] space-y-2">
                <div className="font-semibold text-[#1F2024] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isMn ? 'Анхны байдалд сэргээгдэх зүйлс' : 'Restored to Base Configuration'}</span>
                </div>
                <ul className="space-y-1.5 text-[#5F616A] pl-5 list-disc">
                  <li>
                    {isMn
                      ? `Бенто-сүлжээ нүүр загвар (Hero: ${DEFAULT_SITE_DESIGN.heroLayout}, дуотон зураг, карт идэвхтэй)`
                      : `Default Bento-grid Hero (${DEFAULT_SITE_DESIGN.heroLayout} layout, duotone imagery, commitment cards)`}
                  </li>
                  <li className="flex flex-wrap items-center gap-1.5">
                    <span>
                      {isMn
                        ? 'Сонгодог өнгө ба фонт (Manrope / Golos, дугуй булан):'
                        : 'Base palette & Manrope / Golos typography:'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {[
                        DEFAULT_SITE_DESIGN.bgCanvas,
                        DEFAULT_SITE_DESIGN.surfaceDark,
                        DEFAULT_SITE_SETTINGS.accentPrimary,
                        DEFAULT_SITE_SETTINGS.accentSecondary,
                      ].map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          className="w-3.5 h-3.5 rounded-sm border border-black/15 inline-block"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </li>
                  <li>
                    {isMn
                      ? `Үндсэн ${BUILT_IN_SECTION_IDS.length} хэсгийн анхны дараалал (нуугдсан хэсэг байхгүй)`
                      : `Default ${BUILT_IN_SECTION_IDS.length}-section order with all built-in sections visible`}
                  </li>
                </ul>
              </div>

              {/* Cleared */}
              <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200/80 space-y-1.5">
                <div className="font-semibold text-red-900 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  <span>
                    {isMn
                      ? `Устгагдах нэмэлт хэсгүүд (${customSections.length})`
                      : `Custom Sections Cleared (${customSections.length})`}
                  </span>
                </div>
                <p className="text-red-800/85 leading-relaxed">
                  {customSections.length > 0
                    ? isMn
                      ? `Таны үүсгэсэн эсвэл бэлэн загвараас орсон ${customSections.length} ширхэг нэмэлт блок (Custom Section) бүрмөсөн устгагдана.`
                      : `All ${customSections.length} custom section(s) created or imported from templates will be permanently deleted.`
                    : isMn
                      ? 'Одоогоор нэмэлт хэсэг байхгүй бөгөөд бүх хэсгийн өөрчлөлт, нууцлалт анхны төлөвт орно.'
                      : 'No custom sections currently exist; any section reordering or hidden toggles will be reset.'}
                </p>
              </div>

              {/* Preserved */}
              <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isMn
                    ? 'Таны байгууллагын нэр, лого, холбоо барих мэдээлэл, GA4 код, төсөл, мэдээ, тайлан, FAQ болон ирсэн зурвасууд устахгүй хэвээр хадгалагдана.'
                    : 'Your organization name, logo, contact info, GA4 ID, projects, news, reports, FAQs, and inbox submissions remain untouched.'}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-black/[0.08] bg-[#F7F8FA]">
              <button
                type="button"
                disabled={resetting}
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
              >
                {isMn ? 'Болих' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {resetting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" />
                )}
                <span>
                  {resetting
                    ? isMn
                      ? 'Сэргээж байна...'
                      : 'Resetting...'
                    : isMn
                      ? 'Тийм, үндсэн загвар руу сэргээх'
                      : 'Confirm Reset to Default'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
