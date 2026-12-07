import React, { useMemo, useState } from 'react';
import {
  Download,
  LayoutGrid,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { UI_TEXT } from '../data/i18n';
import type { MessageStatus, SubscriberStatus, VolunteerStatus } from '../types';
import { downloadExcelXls, formatTimestampForDisplay } from '../utils/excelExport';

export type InboxSubTab = 'messages' | 'volunteers' | 'subscribers';

interface AdminInboxManagerProps {
  activeSubTab?: InboxSubTab;
  onSubTabChange?: (tab: InboxSubTab) => void;
  onConfirmDelete: (target: { label: string; onConfirm: () => Promise<void> | void }) => void;
}

type ViewMode = 'table' | 'cards';

export const AdminInboxManager: React.FC<AdminInboxManagerProps> = ({
  activeSubTab,
  onSubTabChange,
  onConfirmDelete,
}) => {
  const {
    lang,
    volunteers,
    messages,
    subscribers,
    updateVolunteerStatus,
    deleteVolunteer,
    updateMessageStatus,
    deleteMessage,
    updateSubscriberStatus,
    deleteSubscriber,
    pushToast,
  } = useAppData();

  const t = UI_TEXT[lang];
  const [internalSubTab, setInternalSubTab] = useState<InboxSubTab>('messages');
  const subTab = activeSubTab ?? internalSubTab;
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleTabChange = (nextTab: InboxSubTab) => {
    setInternalSubTab(nextTab);
    onSubTabChange?.(nextTab);
    setSearchQuery('');
    setStatusFilter('all');
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === 'unread').length,
    [messages]
  );
  const pendingVolCount = useMemo(
    () => volunteers.filter((v) => v.status === 'pending').length,
    [volunteers]
  );
  const activeSubCount = useMemo(
    () => subscribers.filter((s) => s.status === 'active').length,
    [subscribers]
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (q) {
        const hay = `${m.senderName} ${m.senderEmail} ${m.subject} ${m.body}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [messages, searchQuery, statusFilter]);

  const filteredVolunteers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return volunteers.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (q) {
        const hay = `${v.fullName} ${v.email} ${v.phone} ${v.skills} ${v.motivation} ${v.availability} ${v.interestArea}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [volunteers, searchQuery, statusFilter]);

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subscribers.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (q && !s.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [subscribers, searchQuery, statusFilter]);

  const msgStatusLabel = (status: MessageStatus) => {
    if (status === 'unread') return lang === 'mn' ? 'Уншаагүй' : 'Unread';
    if (status === 'read') return lang === 'mn' ? 'Уншсан' : 'Read';
    return lang === 'mn' ? 'Хариулсан' : 'Replied';
  };

  const volStatusLabel = (status: VolunteerStatus) => {
    if (status === 'pending') return lang === 'mn' ? 'Шинэ' : 'Pending';
    if (status === 'contacted') return lang === 'mn' ? 'Холбогдсон' : 'Contacted';
    return lang === 'mn' ? 'Батлагдсан' : 'Approved';
  };

  const subStatusLabel = (status: SubscriberStatus) => {
    return status === 'active'
      ? lang === 'mn'
        ? 'Идэвхтэй'
        : 'Active'
      : lang === 'mn'
        ? 'Цуцалсан'
        : 'Unsubscribed';
  };

  const handleExportMessagesXls = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadExcelXls({
      filename: `contact-messages-${dateStamp}.xls`,
      sheetName: lang === 'mn' ? 'Холбоо барих хүсэлт' : 'Contact Messages',
      headers:
        lang === 'mn'
          ? ['Илгээсэн огноо', 'Илгээгчийн нэр', 'И-мэйл хаяг', 'Сэдэв', 'Мессежийн агуулга', 'Төлөв']
          : ['Submitted At', 'Sender Name', 'Email', 'Subject', 'Message Body', 'Status'],
      colWidths: [120, 150, 180, 190, 320, 100],
      rows: filteredMessages.map((m) => [
        formatTimestampForDisplay(m.createdAt) || '-',
        m.senderName,
        m.senderEmail,
        m.subject,
        m.body,
        msgStatusLabel(m.status),
      ]),
    });
    pushToast(
      lang === 'mn'
        ? `${filteredMessages.length} мессеж Excel (.xls) файлаар татагдлаа.`
        : `Exported ${filteredMessages.length} messages to Excel (.xls).`,
      'success'
    );
  };

  const handleExportVolunteersXls = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadExcelXls({
      filename: `volunteers-${dateStamp}.xls`,
      sheetName: lang === 'mn' ? 'Сайн дурын ажилтнууд' : 'Volunteers',
      headers:
        lang === 'mn'
          ? [
              'Бүртгэсэн огноо',
              'Овог нэр',
              'И-мэйл хаяг',
              'Утасны дугаар',
              'Оролцох чиглэл',
              'Боломжит цаг',
              'Ур чадвар ба туршлага',
              'Шалтгаан ба зорилго',
              'Төлөв',
            ]
          : [
              'Submitted At',
              'Full Name',
              'Email',
              'Phone',
              'Interest Area',
              'Availability',
              'Skills & Experience',
              'Motivation',
              'Status',
            ],
      colWidths: [120, 150, 180, 110, 160, 140, 220, 260, 100],
      rows: filteredVolunteers.map((v) => [
        formatTimestampForDisplay(v.createdAt) || '-',
        v.fullName,
        v.email,
        v.phone,
        t.engagement.volunteer.areas[v.interestArea],
        v.availability,
        v.skills,
        v.motivation,
        volStatusLabel(v.status),
      ]),
    });
    pushToast(
      lang === 'mn'
        ? `${filteredVolunteers.length} сайн дурын бүртгэл Excel (.xls) файлаар татагдлаа.`
        : `Exported ${filteredVolunteers.length} volunteer applications to Excel (.xls).`,
      'success'
    );
  };

  const handleExportSubscribersXls = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadExcelXls({
      filename: `newsletter-subscribers-${dateStamp}.xls`,
      sheetName: lang === 'mn' ? 'Товхимол бүртгэл' : 'Subscribers',
      headers:
        lang === 'mn'
          ? ['Бүртгэсэн огноо', 'И-мэйл хаяг', 'Хэл', 'Төлөв']
          : ['Subscribed At', 'Email Address', 'Language', 'Status'],
      colWidths: [130, 240, 80, 110],
      rows: filteredSubscribers.map((s) => [
        formatTimestampForDisplay(s.createdAt) || '-',
        s.email,
        s.language.toUpperCase(),
        subStatusLabel(s.status),
      ]),
    });
    pushToast(
      lang === 'mn'
        ? `${filteredSubscribers.length} бүртгэл Excel (.xls) файлаар татагдлаа.`
        : `Exported ${filteredSubscribers.length} subscribers to Excel (.xls).`,
      'success'
    );
  };

  const activeExportCount =
    subTab === 'messages'
      ? filteredMessages.length
      : subTab === 'volunteers'
        ? filteredVolunteers.length
        : filteredSubscribers.length;

  const handleActiveXlsExport = () => {
    if (subTab === 'messages') handleExportMessagesXls();
    else if (subTab === 'volunteers') handleExportVolunteersXls();
    else handleExportSubscribersXls();
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1F2024]">{t.admin.tabs.inbox}</h2>
          <p className="text-xs text-[#5F616A] mt-0.5">
            {lang === 'mn'
              ? 'Ирсэн бүх сайн дурын бүртгэл, холбоо барих мессеж болон товхимолын и-мэйлийг цэгцтэй удирдаж Excel (.xls) хэлбэрээр татна уу.'
              : 'Review incoming volunteer applications, contact inquiries, and newsletter signups in table or card view and export directly to Excel (.xls).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-xl border border-black/[0.08] w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleTabChange('messages')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'messages' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A]'
            }`}
          >
            {lang === 'mn' ? `Мессеж (${messages.length})` : `Messages (${messages.length})`}
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('volunteers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'volunteers' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A]'
            }`}
          >
            {lang === 'mn'
              ? `Сайн дурын (${volunteers.length})`
              : `Volunteers (${volunteers.length})`}
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('subscribers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'subscribers' ? 'bg-[#3B3B40] text-white' : 'text-[#5F616A]'
            }`}
          >
            {lang === 'mn'
              ? `Товхимол (${subscribers.length})`
              : `Subscribers (${subscribers.length})`}
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleTabChange('messages')}
          className={`text-left bg-white rounded-2xl border p-4 transition-colors cursor-pointer ${
            subTab === 'messages' ? 'border-[#1F2024]' : 'border-black/[0.08] hover:border-black/20'
          }`}
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
            {lang === 'mn' ? 'Холбоо барих мессеж' : 'Contact Messages'}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold tabular-nums text-[#1F2024]">
              {messages.length}
            </span>
            <span className="text-xs font-semibold text-[#5F616A]">
              {unreadCount > 0
                ? lang === 'mn'
                  ? `${unreadCount} уншаагүй`
                  : `${unreadCount} unread`
                : lang === 'mn'
                  ? 'Бүгд шалгагдсан'
                  : 'All reviewed'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('volunteers')}
          className={`text-left bg-white rounded-2xl border p-4 transition-colors cursor-pointer ${
            subTab === 'volunteers'
              ? 'border-[#1F2024]'
              : 'border-black/[0.08] hover:border-black/20'
          }`}
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
            {lang === 'mn' ? 'Сайн дурын бүртгэл' : 'Volunteer Signups'}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold tabular-nums text-[#1F2024]">
              {volunteers.length}
            </span>
            <span className="text-xs font-semibold text-[#5F616A]">
              {pendingVolCount > 0
                ? lang === 'mn'
                  ? `${pendingVolCount} хүлээгдэж буй`
                  : `${pendingVolCount} pending`
                : lang === 'mn'
                  ? 'Шинэ анкетгүй'
                  : 'Up to date'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('subscribers')}
          className={`text-left bg-white rounded-2xl border p-4 transition-colors cursor-pointer ${
            subTab === 'subscribers'
              ? 'border-[#1F2024]'
              : 'border-black/[0.08] hover:border-black/20'
          }`}
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#7C7E88]">
            {lang === 'mn' ? 'Товхимол захиалагч' : 'Newsletter Subscribers'}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold tabular-nums text-[#1F2024]">
              {subscribers.length}
            </span>
            <span className="text-xs font-semibold text-[#5F616A]">
              {lang === 'mn' ? `${activeSubCount} идэвхтэй` : `${activeSubCount} active`}
            </span>
          </div>
        </button>
      </div>

      {/* Security Assurance Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-950">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {lang === 'mn'
            ? 'Хувийн мэдээллийн хамгаалалт: Хэрэглэгчийн овог нэр, и-мэйл, утас зөвхөн баталгаажсан админ эрхээр уншигдах (Firestore Security Rules), нийтийн өгөгдлийн багц болон кэшээс бүрэн тусгаарлагдсан, Excel (.xls) экспорт нь томьёоны халдлагаас хамгаалагдсан.'
            : 'PII Protection Active: Volunteer & contact records are locked behind admin-only Firestore Security Rules, strictly excluded from public snapshots/caches, and formula-sanitized on .xls export.'}
        </p>
      </div>

      {/* Search, Filter, View Toggle & Excel (.xls) Export Bar */}
      <div className="bg-white rounded-2xl border border-black/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="w-4 h-4 text-[#7C7E88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'mn'
                  ? 'Нэр, и-мэйл, утас эсвэл агуулгаар хайх...'
                  : 'Search by name, email, phone, or keyword...'
              }
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F7F8FA] border border-black/[0.08] text-xs text-[#1F2024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8E8CE6]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={lang === 'mn' ? 'Төлөвөөр шүүх' : 'Filter by status'}
            className="px-3 py-2 rounded-xl bg-[#F7F8FA] border border-black/[0.08] text-xs font-medium text-[#1F2024]"
          >
            <option value="all">{lang === 'mn' ? 'Бүх төлөв' : 'All statuses'}</option>
            {subTab === 'messages' && (
              <>
                <option value="unread">{lang === 'mn' ? 'Уншаагүй' : 'Unread'}</option>
                <option value="read">{lang === 'mn' ? 'Уншсан' : 'Read'}</option>
                <option value="replied">{lang === 'mn' ? 'Хариулсан' : 'Replied'}</option>
              </>
            )}
            {subTab === 'volunteers' && (
              <>
                <option value="pending">{lang === 'mn' ? 'Шинэ' : 'Pending'}</option>
                <option value="contacted">{lang === 'mn' ? 'Холбогдсон' : 'Contacted'}</option>
                <option value="approved">{lang === 'mn' ? 'Батлагдсан' : 'Approved'}</option>
              </>
            )}
            {subTab === 'subscribers' && (
              <>
                <option value="active">{lang === 'mn' ? 'Идэвхтэй' : 'Active'}</option>
                <option value="unsubscribed">{lang === 'mn' ? 'Цуцалсан' : 'Unsubscribed'}</option>
              </>
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {subTab !== 'subscribers' && (
            <div className="inline-flex items-center p-0.5 rounded-xl bg-[#F7F8FA] border border-black/[0.08]">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title={lang === 'mn' ? 'Хүснэгт харагдац' : 'Table view'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-[#1F2024] shadow-xs' : 'text-[#5F616A]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'mn' ? 'Хүснэгт' : 'Table'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                title={lang === 'mn' ? 'Карт харагдац' : 'Card view'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'cards' ? 'bg-white text-[#1F2024] shadow-xs' : 'text-[#5F616A]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'mn' ? 'Карт' : 'Cards'}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={activeExportCount === 0}
            onClick={handleActiveXlsExport}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)',
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {lang === 'mn'
                ? `Excel (.xls) татах (${activeExportCount})`
                : `Download .xls (${activeExportCount})`}
            </span>
          </button>
        </div>
      </div>

      {/* MESSAGES TAB */}
      {subTab === 'messages' && (
        <>
          {filteredMessages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] p-10 text-center text-sm text-[#5F616A]">
              {lang === 'mn' ? 'Хүсэлт эсвэл хайлтад тохирох мессеж олдсонгүй.' : 'No contact messages found.'}
            </div>
          ) : viewMode === 'table' ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[780px]">
                <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Огноо' : 'Date'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Илгээгч' : 'Sender'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Сэдэв ба мессеж' : 'Subject & Message'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Төлөв' : 'Status'}</th>
                    <th className="py-3 px-4 font-semibold text-right">{lang === 'mn' ? 'Үйлдэл' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {filteredMessages.map((m) => (
                    <tr key={m.id} className="hover:bg-[#FAFBFD] align-top">
                      <td className="py-3.5 px-4 text-[11px] font-mono tabular-nums text-[#7C7E88] whitespace-nowrap">
                        {formatTimestampForDisplay(m.createdAt) || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#1F2024]">{m.senderName}</div>
                        <a
                          href={`mailto:${encodeURIComponent(m.senderEmail)}`}
                          className="text-xs font-mono text-[#5F616A] hover:text-[#1F2024] underline underline-offset-2"
                        >
                          {m.senderEmail}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="font-semibold text-[#1F2024] mb-1">{m.subject}</div>
                        <p className="text-xs text-[#3B3B40] whitespace-pre-line leading-relaxed">
                          {m.body}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={m.status}
                          onChange={(e) =>
                            updateMessageStatus(m.id, e.target.value as MessageStatus)
                          }
                          className="px-2.5 py-1 text-xs rounded-lg border border-black/[0.12] bg-[#F7F8FA]"
                        >
                          <option value="unread">{lang === 'mn' ? 'Уншаагүй' : 'Unread'}</option>
                          <option value="read">{lang === 'mn' ? 'Уншсан' : 'Read'}</option>
                          <option value="replied">{lang === 'mn' ? 'Хариулсан' : 'Replied'}</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <a
                          href={`mailto:${encodeURIComponent(m.senderEmail)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                          title={lang === 'mn' ? 'И-мэйлээр хариу бичих' : 'Reply via Email'}
                          className="inline-flex p-1.5 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA]"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onConfirmDelete({
                              label: m.subject,
                              onConfirm: () => deleteMessage(m.id),
                            })
                          }
                          aria-label={t.admin.delete}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMessages.map((m) => (
                <div
                  key={m.id}
                  className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display font-bold text-[#1F2024]">{m.subject}</div>
                      <div className="text-xs text-[#5F616A] mt-0.5 flex flex-wrap items-center gap-2">
                        <span>{m.senderName}</span>
                        <span>·</span>
                        <a
                          href={`mailto:${encodeURIComponent(m.senderEmail)}`}
                          className="font-mono underline underline-offset-2"
                        >
                          {m.senderEmail}
                        </a>
                        {formatTimestampForDisplay(m.createdAt) && (
                          <>
                            <span>·</span>
                            <span className="font-mono text-[#7C7E88]">
                              {formatTimestampForDisplay(m.createdAt)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={m.status}
                        onChange={(e) =>
                          updateMessageStatus(m.id, e.target.value as MessageStatus)
                        }
                        className="px-2.5 py-1 text-xs rounded-lg border border-black/[0.12] bg-[#F7F8FA]"
                      >
                        <option value="unread">{lang === 'mn' ? 'Уншаагүй' : 'Unread'}</option>
                        <option value="read">{lang === 'mn' ? 'Уншсан' : 'Read'}</option>
                        <option value="replied">{lang === 'mn' ? 'Хариулсан' : 'Replied'}</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete({
                            label: m.subject,
                            onConfirm: () => deleteMessage(m.id),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#3B3B40] whitespace-pre-line">{m.body}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VOLUNTEERS TAB */}
      {subTab === 'volunteers' && (
        <>
          {filteredVolunteers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] p-10 text-center text-sm text-[#5F616A]">
              {lang === 'mn'
                ? 'Сайн дурын ажилтны бүртгэл одоогоор алга.'
                : 'No volunteer applications found.'}
            </div>
          ) : viewMode === 'table' ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[920px]">
                <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Огноо' : 'Date'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Нэр & Холбоо барих' : 'Applicant'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Чиглэл & Цаг' : 'Area & Time'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Ур чадвар & Зорилго' : 'Skills & Motivation'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Төлөв' : 'Status'}</th>
                    <th className="py-3 px-4 font-semibold text-right">{lang === 'mn' ? 'Үйлдэл' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {filteredVolunteers.map((v) => (
                    <tr key={v.id} className="hover:bg-[#FAFBFD] align-top">
                      <td className="py-3.5 px-4 text-[11px] font-mono tabular-nums text-[#7C7E88] whitespace-nowrap">
                        {formatTimestampForDisplay(v.createdAt) || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#1F2024]">{v.fullName}</div>
                        <div className="text-xs font-mono text-[#5F616A] mt-0.5">{v.email}</div>
                        <div className="text-xs font-mono text-[#5F616A] flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" />
                          <span>{v.phone}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-[#1F2024]">
                          {t.engagement.volunteer.areas[v.interestArea]}
                        </div>
                        <div className="text-[#5F616A] mt-1">{v.availability}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-md text-xs space-y-1.5">
                        <div>
                          <span className="font-semibold text-[#1F2024]">
                            {lang === 'mn' ? 'Ур чадвар: ' : 'Skills: '}
                          </span>
                          <span className="text-[#3B3B40]">{v.skills}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#1F2024]">
                            {lang === 'mn' ? 'Зорилго: ' : 'Motivation: '}
                          </span>
                          <span className="text-[#3B3B40] whitespace-pre-line">{v.motivation}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={v.status}
                          onChange={(e) =>
                            updateVolunteerStatus(v.id, e.target.value as VolunteerStatus)
                          }
                          className="px-2.5 py-1 text-xs rounded-lg border border-black/[0.12] bg-[#F7F8FA]"
                        >
                          <option value="pending">{lang === 'mn' ? 'Шинэ' : 'Pending'}</option>
                          <option value="contacted">{lang === 'mn' ? 'Холбогдсон' : 'Contacted'}</option>
                          <option value="approved">{lang === 'mn' ? 'Батлагдсан' : 'Approved'}</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <a
                          href={`mailto:${encodeURIComponent(v.email)}`}
                          title={lang === 'mn' ? 'И-мэйл бичих' : 'Email Volunteer'}
                          className="inline-flex p-1.5 rounded-lg text-[#5F616A] hover:text-[#1F2024] hover:bg-[#F7F8FA]"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onConfirmDelete({
                              label: v.fullName,
                              onConfirm: () => deleteVolunteer(v.id),
                            })
                          }
                          aria-label={t.admin.delete}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredVolunteers.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-black/[0.08] p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display font-bold text-[#1F2024]">{v.fullName}</div>
                      <div className="text-xs text-[#5F616A] mt-0.5">
                        {v.email} · {v.phone} · {t.engagement.volunteer.areas[v.interestArea]}
                        {formatTimestampForDisplay(v.createdAt)
                          ? ` · ${formatTimestampForDisplay(v.createdAt)}`
                          : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={v.status}
                        onChange={(e) =>
                          updateVolunteerStatus(v.id, e.target.value as VolunteerStatus)
                        }
                        className="px-2.5 py-1 text-xs rounded-lg border border-black/[0.12] bg-[#F7F8FA]"
                      >
                        <option value="pending">{lang === 'mn' ? 'Шинэ' : 'Pending'}</option>
                        <option value="contacted">{lang === 'mn' ? 'Холбогдсон' : 'Contacted'}</option>
                        <option value="approved">{lang === 'mn' ? 'Батлагдсан' : 'Approved'}</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete({
                            label: v.fullName,
                            onConfirm: () => deleteVolunteer(v.id),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-[#5F616A]">
                    <strong>{lang === 'mn' ? 'Цаг:' : 'Availability:'}</strong> {v.availability} ·{' '}
                    <strong>{lang === 'mn' ? 'Ур чадвар:' : 'Skills:'}</strong> {v.skills}
                  </div>
                  <p className="text-sm text-[#3B3B40] whitespace-pre-line">{v.motivation}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* SUBSCRIBERS TAB */}
      {subTab === 'subscribers' && (
        <>
          {filteredSubscribers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-black/[0.08] p-10 text-center text-sm text-[#5F616A]">
              {lang === 'mn'
                ? 'Мэдээллийн товхимолд бүртгүүлсэн и-мэйл одоогоор алга.'
                : 'No newsletter subscribers found.'}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-black/[0.08] overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/[0.06] text-xs text-[#5F616A] bg-[#FAFBFD]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">
                      {lang === 'mn' ? 'Бүртгэсэн огноо' : 'Subscribed'}
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      {lang === 'mn' ? 'И-мэйл хаяг' : 'Email Address'}
                    </th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Хэл' : 'Language'}</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'mn' ? 'Төлөв' : 'Status'}</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      {lang === 'mn' ? 'Үйлдэл' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {filteredSubscribers.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 px-4 text-[11px] font-mono tabular-nums text-[#7C7E88] whitespace-nowrap">
                        {formatTimestampForDisplay(s.createdAt) || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#1F2024]">{s.email}</td>
                      <td className="py-3 px-4 text-xs font-mono uppercase text-[#5F616A]">
                        {s.language}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={s.status}
                          onChange={(e) =>
                            updateSubscriberStatus(s.id, e.target.value as SubscriberStatus)
                          }
                          className="px-2.5 py-1 text-xs rounded-lg border border-black/[0.12] bg-[#F7F8FA]"
                        >
                          <option value="active">{lang === 'mn' ? 'Идэвхтэй' : 'Active'}</option>
                          <option value="unsubscribed">
                            {lang === 'mn' ? 'Цуцалсан' : 'Unsubscribed'}
                          </option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onConfirmDelete({
                              label: s.email,
                              onConfirm: () => deleteSubscriber(s.id),
                            })
                          }
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                          aria-label={t.admin.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
