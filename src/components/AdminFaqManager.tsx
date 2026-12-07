import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Database,
  Eye,
  EyeOff,
  HelpCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { pickLang, UI_TEXT } from '../data/i18n';
import type { FaqCategory, FaqItem } from '../types';

const CATEGORY_OPTIONS: FaqCategory[] = ['general', 'volunteering', 'projects', 'partnerships'];

export const AdminFaqManager: React.FC = () => {
  const {
    lang,
    faqs,
    hasCloudFaqs,
    saveFaq,
    deleteFaq,
    seedDefaultFaqs,
    pushToast,
  } = useAppData();

  const t = UI_TEXT[lang];
  const [categoryFilter, setCategoryFilter] = useState<FaqCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [seedingFaqs, setSeedingFaqs] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<FaqItem | null>(null);

  const [form, setForm] = useState<Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'>>({
    questionMn: '',
    questionEn: '',
    answerMn: '',
    answerEn: '',
    category: 'general',
    order: 1,
    published: true,
  });

  const sortedFaqs = useMemo(
    () => [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [faqs]
  );

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedFaqs.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.questionMn} ${item.questionEn} ${item.answerMn} ${item.answerEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedFaqs, categoryFilter, search]);

  const openCreate = () => {
    const nextOrder =
      sortedFaqs.length > 0 ? Math.max(...sortedFaqs.map((f) => f.order ?? 0)) + 1 : 1;
    setEditingFaq(null);
    setForm({
      questionMn: '',
      questionEn: '',
      answerMn: '',
      answerEn: '',
      category: 'general',
      order: nextOrder,
      published: true,
    });
    setModalOpen(true);
  };

  const openEdit = (item: FaqItem) => {
    setEditingFaq(item);
    setForm({
      questionMn: item.questionMn,
      questionEn: item.questionEn,
      answerMn: item.answerMn,
      answerEn: item.answerEn,
      category: item.category,
      order: item.order,
      published: item.published,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.questionMn.trim() ||
      !form.questionEn.trim() ||
      !form.answerMn.trim() ||
      !form.answerEn.trim()
    ) {
      pushToast(t.common.requiredError, 'error');
      return;
    }
    setSaving(true);
    try {
      await saveFaq(form, editingFaq && hasCloudFaqs ? editingFaq.id : undefined);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    if (!hasCloudFaqs) {
      pushToast(
        lang === 'mn'
          ? 'Эхлээд жишээ асуултуудыг үүлэн санд хуулна уу.'
          : 'Import starter FAQs to cloud first before reordering.',
        'info'
      );
      return;
    }
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sortedFaqs.length) return;
    const current = sortedFaqs[index];
    const swapWith = sortedFaqs[targetIdx];
    const orderA = current.order ?? index + 1;
    const orderB = swapWith.order ?? targetIdx + 1;
    const finalOrderA = orderA === orderB ? targetIdx + 1 : orderB;
    const finalOrderB = orderA === orderB ? index + 1 : orderA;

    await Promise.all([
      saveFaq(
        {
          questionMn: current.questionMn,
          questionEn: current.questionEn,
          answerMn: current.answerMn,
          answerEn: current.answerEn,
          category: current.category,
          order: finalOrderA,
          published: current.published,
        },
        current.id
      ),
      saveFaq(
        {
          questionMn: swapWith.questionMn,
          questionEn: swapWith.questionEn,
          answerMn: swapWith.answerMn,
          answerEn: swapWith.answerEn,
          category: swapWith.category,
          order: finalOrderB,
          published: swapWith.published,
        },
        swapWith.id
      ),
    ]);
  };

  const handleTogglePublished = async (item: FaqItem) => {
    if (!hasCloudFaqs) {
      pushToast(
        lang === 'mn'
          ? 'Эхлээд жишээ асуултуудыг үүлэн санд хуулна уу.'
          : 'Import starter FAQs to cloud first to edit them.',
        'info'
      );
      return;
    }
    await saveFaq(
      {
        questionMn: item.questionMn,
        questionEn: item.questionEn,
        answerMn: item.answerMn,
        answerEn: item.answerEn,
        category: item.category,
        order: item.order,
        published: !item.published,
      },
      item.id
    );
  };

  const handleImportDefaults = async () => {
    setSeedingFaqs(true);
    try {
      await seedDefaultFaqs();
    } finally {
      setSeedingFaqs(false);
    }
  };

  const publishedCount = sortedFaqs.filter((f) => f.published).length;

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#5F616A]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>
              {publishedCount} {lang === 'mn' ? 'нийтлэгдсэн' : 'published'} · {sortedFaqs.length}{' '}
              {lang === 'mn' ? 'нийт' : 'total'}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2024]">
            {lang === 'mn' ? 'Түгээмэл асуулт, хариулт (FAQ)' : 'Frequently Asked Questions'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5F616A]">
            {lang === 'mn'
              ? 'Олон нийтийн хуудсанд харагдах аккордеон асуулт, хариултуудыг нэмэх, засах, дарааллыг өөрчлөх.'
              : 'Create, reorder, and publish bilingual questions and answers shown in the public FAQ accordion.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-ink)',
          }}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'mn' ? 'Шинэ асуулт нэмэх' : 'Add Question'}</span>
        </button>
      </div>

      {/* Starter Seed Notice if Firestore faqs collection is still empty */}
      {!hasCloudFaqs && (
        <div className="rounded-2xl bg-[#3B3B40] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database
              className="w-5 h-5 mt-0.5 shrink-0"
              style={{ color: 'var(--accent-primary)' }}
            />
            <div className="space-y-1">
              <div className="font-display text-sm font-bold">
                {lang === 'mn'
                  ? 'Анхны жишээ FAQ харагдаж байна'
                  : 'Showing Built-In Starter FAQs'}
              </div>
              <p className="text-xs text-white/75 leading-relaxed max-w-xl">
                {lang === 'mn'
                  ? 'Одоо вэбсайт дээр анхны 6 жишээ асуулт харагдаж байна. Нэг товшилтоор Firestore руу хуулж засах эсвэл шинээр асуулт нэмнэ үү.'
                  : 'Import the 6 starter questions into Firestore to edit, reorder, or delete them, or click "Add Question" to start fresh.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seedingFaqs}
            onClick={handleImportDefaults}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)',
            }}
            className="px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {seedingFaqs
              ? t.admin.seeding
              : lang === 'mn'
                ? '6 жишээ асуултыг үүлэн санд оруулах'
                : 'Import 6 Starter FAQs'}
          </button>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', ...CATEGORY_OPTIONS] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#1F2024] text-white border-[#1F2024]'
                  : 'bg-white text-[#5F616A] border-black/[0.08] hover:text-[#1F2024]'
              }`}
            >
              {cat === 'all' ? t.faq.all : t.faq.categories[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#7C7E88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.faq.searchPlaceholder}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-black/[0.1] text-xs text-[#1F2024] focus:border-[#3B3B40] outline-none"
          />
        </div>
      </div>

      {/* FAQ Items List */}
      {filteredFaqs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/[0.08] p-10 text-center text-sm text-[#5F616A]">
          {t.faq.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((item) => {
            const globalIndex = sortedFaqs.findIndex((f) => f.id === item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-black/[0.08] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {/* Order controls */}
                  <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={globalIndex <= 0}
                      onClick={() => handleMove(globalIndex, -1)}
                      aria-label="Move up"
                      className="p-1 rounded-md border border-black/[0.08] text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono tabular-nums text-[11px] font-bold text-[#7C7E88]">
                      #{item.order}
                    </span>
                    <button
                      type="button"
                      disabled={globalIndex >= sortedFaqs.length - 1}
                      onClick={() => handleMove(globalIndex, 1)}
                      aria-label="Move down"
                      className="p-1 rounded-md border border-black/[0.08] text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F7F8FA] border border-black/[0.08] text-[11px] font-semibold text-[#5F616A]">
                        {t.faq.categories[item.category]}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.published
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.published ? t.admin.published : t.admin.draft}
                      </span>
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#1F2024] leading-snug">
                      {pickLang(lang, item.questionMn, item.questionEn)}
                    </h3>
                    <p className="text-xs text-[#5F616A] line-clamp-2 leading-relaxed">
                      {pickLang(lang, item.answerMn, item.answerEn)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(item)}
                    title={item.published ? t.admin.draft : t.admin.published}
                    className="p-2 rounded-xl border border-black/[0.08] text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={t.admin.edit}
                    className="p-2 rounded-xl border border-black/[0.08] text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {hasCloudFaqs && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(item)}
                      aria-label={t.admin.delete}
                      className="p-2 rounded-xl border border-black/[0.08] text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit FAQ Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-black/[0.08] shadow-2xl"
          >
            <div className="sticky top-0 bg-white border-b border-black/[0.06] px-6 py-4 flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#1F2024]">
                {editingFaq
                  ? lang === 'mn'
                    ? 'Асуулт засах'
                    : 'Edit FAQ Question'
                  : lang === 'mn'
                    ? 'Шинэ асуулт нэмэх'
                    : 'Add FAQ Question'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.common.close}
                className="w-9 h-9 rounded-full bg-[#F7F8FA] flex items-center justify-center text-[#1F2024] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Асуулт (Монгол) *' : 'Question (Mongolian) *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={form.questionMn}
                  onChange={(e) => setForm((p) => ({ ...p, questionMn: e.target.value }))}
                  placeholder="Жишээ: Сайн дурын ажилтнаар хэрхэн нэгдэх вэ?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Асуулт (Англи) *' : 'Question (English) *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={form.questionEn}
                  onChange={(e) => setForm((p) => ({ ...p, questionEn: e.target.value }))}
                  placeholder="e.g., How can I join as a volunteer?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Хариулт (Монгол) *' : 'Answer (Mongolian) *'}
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={form.answerMn}
                  onChange={(e) => setForm((p) => ({ ...p, answerMn: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2024]">
                  {lang === 'mn' ? 'Хариулт (Англи) *' : 'Answer (English) *'}
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={form.answerEn}
                  onChange={(e) => setForm((p) => ({ ...p, answerEn: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024] focus:bg-white focus:border-[#3B3B40] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#1F2024]">
                    {lang === 'mn' ? 'Ангилал' : 'Category'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as FaqCategory }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm text-[#1F2024]"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.faq.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#1F2024]">
                    {lang === 'mn' ? 'Харагдах дараалал' : 'Display Order'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={form.order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, order: Number(e.target.value) || 0 }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8FA] border border-black/[0.1] text-sm font-mono text-[#1F2024]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#1F2024] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#3B3B40]"
                />
                <span>
                  {lang === 'mn'
                    ? 'Олон нийтийн хуудсанд нийтлэх'
                    : 'Publish on public website'}
                </span>
              </label>

              <div className="pt-3 border-t border-black/[0.06] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-full text-xs font-semibold border border-black/[0.1] text-[#5F616A] hover:text-[#1F2024] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-ink)',
                  }}
                  className="px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? '...' : t.admin.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-black/[0.08] shadow-xl"
          >
            <h3 className="font-display text-base font-bold text-[#1F2024]">
              {t.admin.confirmDelete}
            </h3>
            <p className="text-xs text-[#5F616A] leading-relaxed">
              {pickLang(lang, confirmDelete.questionMn, confirmDelete.questionEn)}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-full text-xs font-semibold border border-black/[0.1] text-[#5F616A] cursor-pointer"
              >
                {t.admin.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = confirmDelete.id;
                  setConfirmDelete(null);
                  await deleteFaq(id);
                }}
                className="px-4 py-2 rounded-full text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
              >
                {t.admin.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
