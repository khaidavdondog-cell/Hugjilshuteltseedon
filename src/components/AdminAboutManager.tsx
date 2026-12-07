import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { CURATED_IMAGES } from '../data/defaultData';
import type { SiteAbout } from '../types';
import { CloudDriveUrlField } from './CloudDriveUrlField';
import { ResilientImage } from './ResilientImage';

const IMAGE_CHOICES = [
  { labelMn: 'Сургалтын төв', labelEn: 'Education Hub', url: CURATED_IMAGES.ruralEducation },
  { labelMn: 'Эрүүл мэндийн үзлэг', labelEn: 'Mobile Health', url: CURATED_IMAGES.mobileHealth },
  { labelMn: 'Ойжуулалт', labelEn: 'Green Steppe', url: CURATED_IMAGES.environmentTree },
  { labelMn: 'Эрүүл мэнд хөрөг', labelEn: 'Health Portrait', url: CURATED_IMAGES.healthPortrait },
  { labelMn: 'Боловсрол хөрөг', labelEn: 'Education Portrait', url: CURATED_IMAGES.educationPortrait },
];

export const AdminAboutManager: React.FC = () => {
  const { lang, siteAbout, saveSiteAbout, resetSiteAbout } = useAppData();
  const [form, setForm] = useState<Omit<SiteAbout, 'updatedAt'>>(siteAbout);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      titleMn: siteAbout.titleMn,
      titleEn: siteAbout.titleEn,
      subtitleMn: siteAbout.subtitleMn,
      subtitleEn: siteAbout.subtitleEn,
      storyMn: siteAbout.storyMn,
      storyEn: siteAbout.storyEn,
      missionMn: siteAbout.missionMn,
      missionEn: siteAbout.missionEn,
      visionMn: siteAbout.visionMn,
      visionEn: siteAbout.visionEn,
      valuesMn: siteAbout.valuesMn,
      valuesEn: siteAbout.valuesEn,
      foundedYear: siteAbout.foundedYear,
      teamSizeLabelMn: siteAbout.teamSizeLabelMn,
      teamSizeLabelEn: siteAbout.teamSizeLabelEn,
      imageUrl: siteAbout.imageUrl || '',
    });
  }, [siteAbout]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteAbout(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1F2024]">
            {lang === 'mn' ? '«Бидний тухай» хэсэг удирдах' : 'Manage About Us Section'}
          </h2>
          <p className="text-xs text-[#5F616A] mt-0.5">
            {lang === 'mn'
              ? 'Тайлан болон Холбоо барих хэсгийн голд харагдах байгууллагын танилцуулга, эрхэм зорилго, алсын хараа болон үнэт зүйлсийг эндээс засна.'
              : 'Customize your organization story, mission, vision, values, and photo displayed between Reports and Contact.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void resetSiteAbout()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-black/[0.12] bg-white text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'mn' ? 'Анхны утга сэргээх' : 'Reset Default'}</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-black/[0.08] p-5 sm:p-7 space-y-6"
      >
        {/* Headings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Хэсгийн гарчиг (Монгол) *' : 'Section Title (Mongolian) *'}
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={form.titleMn}
              onChange={(e) => setForm((p) => ({ ...p, titleMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Хэсгийн гарчиг (English) *' : 'Section Title (English) *'}
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={form.titleEn}
              onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Товч дэд гарчиг (Монгол) *' : 'Subtitle (Mongolian) *'}
            </label>
            <input
              type="text"
              required
              maxLength={320}
              value={form.subtitleMn}
              onChange={(e) => setForm((p) => ({ ...p, subtitleMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Товч дэд гарчиг (English) *' : 'Subtitle (English) *'}
            </label>
            <input
              type="text"
              required
              maxLength={320}
              value={form.subtitleEn}
              onChange={(e) => setForm((p) => ({ ...p, subtitleEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
        </div>

        {/* Organization Story */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-black/[0.06]">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Байгууллагын түүх ба танилцуулга (Монгол) *' : 'Organization Story (Mongolian) *'}
            </label>
            <textarea
              rows={5}
              required
              maxLength={4000}
              value={form.storyMn}
              onChange={(e) => setForm((p) => ({ ...p, storyMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Байгууллагын түүх ба танилцуулга (English) *' : 'Organization Story (English) *'}
            </label>
            <textarea
              rows={5}
              required
              maxLength={4000}
              value={form.storyEn}
              onChange={(e) => setForm((p) => ({ ...p, storyEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-black/[0.06]">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Эрхэм зорилго (Монгол) *' : 'Mission (Mongolian) *'}
            </label>
            <textarea
              rows={3}
              required
              maxLength={1000}
              value={form.missionMn}
              onChange={(e) => setForm((p) => ({ ...p, missionMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Эрхэм зорилго (English) *' : 'Mission (English) *'}
            </label>
            <textarea
              rows={3}
              required
              maxLength={1000}
              value={form.missionEn}
              onChange={(e) => setForm((p) => ({ ...p, missionEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Алсын хараа (Монгол) *' : 'Vision (Mongolian) *'}
            </label>
            <textarea
              rows={3}
              required
              maxLength={1000}
              value={form.visionMn}
              onChange={(e) => setForm((p) => ({ ...p, visionMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Алсын хараа (English) *' : 'Vision (English) *'}
            </label>
            <textarea
              rows={3}
              required
              maxLength={1000}
              value={form.visionEn}
              onChange={(e) => setForm((p) => ({ ...p, visionEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
        </div>

        {/* Core Values & Institutional Facts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-black/[0.06]">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn'
                ? 'Үнэт зүйлс (Монгол — таслалаар тусгаарлана)'
                : 'Core Values (Mongolian — comma separated)'}
            </label>
            <input
              type="text"
              maxLength={1200}
              value={form.valuesMn}
              onChange={(e) => setForm((p) => ({ ...p, valuesMn: e.target.value }))}
              placeholder="Нээлттэй ил тод байдал, Хүртээмж, Хамтын хариуцлага"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn'
                ? 'Үнэт зүйлс (English — comma separated)'
                : 'Core Values (English — comma separated)'}
            </label>
            <input
              type="text"
              maxLength={1200}
              value={form.valuesEn}
              onChange={(e) => setForm((p) => ({ ...p, valuesEn: e.target.value }))}
              placeholder="Transparency, Equity, Evidence-Driven Action"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Байгуулагдсан он *' : 'Founded Year *'}
            </label>
            <input
              type="number"
              required
              min={1900}
              max={2100}
              value={form.foundedYear}
              onChange={(e) =>
                setForm((p) => ({ ...p, foundedYear: Number(e.target.value) || 2019 }))
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm font-mono text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Багийн товч мэдээлэл (Монгол) *' : 'Team Summary (Mongolian) *'}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.teamSizeLabelMn}
              onChange={(e) => setForm((p) => ({ ...p, teamSizeLabelMn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1F2024]">
              {lang === 'mn' ? 'Багийн товч мэдээлэл (English) *' : 'Team Summary (English) *'}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.teamSizeLabelEn}
              onChange={(e) => setForm((p) => ({ ...p, teamSizeLabelEn: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
            />
          </div>
        </div>

        {/* Photo / Google Drive Image */}
        <div className="pt-2 border-t border-black/[0.06] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-3">
            <CloudDriveUrlField
              mode="image"
              lang={lang}
              label={
                lang === 'mn'
                  ? 'Баг эсвэл үйл ажиллагааны зураг (URL эсвэл Google Drive)'
                  : 'Team / Organization Photo URL (or Google Drive)'
              }
              value={form.imageUrl}
              onChange={(val) => setForm((p) => ({ ...p, imageUrl: val }))}
              placeholder="https://drive.google.com/file/d/..."
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#5F616A] mr-1">
                {lang === 'mn' ? 'Бэлэн зураг:' : 'Preset photos:'}
              </span>
              {IMAGE_CHOICES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, imageUrl: img.url }))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                    form.imageUrl === img.url
                      ? 'bg-[#1F2024] text-white border-[#1F2024]'
                      : 'bg-[#F7F8FA] text-[#5F616A] border-black/[0.08] hover:text-[#1F2024]'
                  }`}
                >
                  {lang === 'mn' ? img.labelMn : img.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="text-[11px] font-semibold text-[#5F616A] mb-1.5">
              {lang === 'mn' ? 'Зургийн урьдчилан харагдац' : 'Photo Preview'}
            </div>
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-black/[0.08] bg-[#F7F8FA]">
              {form.imageUrl ? (
                <ResilientImage
                  src={form.imageUrl}
                  alt={form.titleEn || 'About preview'}
                  className="w-full h-full object-cover"
                  fallbackTitle={form.titleMn || 'About'}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-[#7C7E88]">
                  {lang === 'mn' ? 'Зураггүй' : 'No image'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
          <p className="text-[11px] text-[#5F616A]">
            {lang === 'mn'
              ? 'Та “Дизайн ба загвар → Хэсгүүд” цэсээр «Бидний тухай» хэсгийн байрлалыг дээш/доош зөөх эсвэл түр нуух боломжтой.'
              : 'You can reorder or temporarily hide the About Us section under Design Studio → Sections.'}
          </p>
          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)',
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? lang === 'mn'
                  ? 'Хадгалж байна...'
                  : 'Saving...'
                : lang === 'mn'
                  ? 'Өөрчлөлтийг хадгалах'
                  : 'Save About Section'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
