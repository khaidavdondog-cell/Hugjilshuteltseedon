import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Globe,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import rawFirestoreRules from '../../firestore.rules?raw';
import { useAppData } from '../context/AppDataContext';
import {
  ACTIVE_FIREBASE_DATABASE_ID,
  ACTIVE_FIREBASE_PROJECT_ID,
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIREBASE_CONFIG_SOURCE,
  parseFirebaseConfigSnippet,
} from '../firebase';

export const AdminDeployGuide: React.FC = () => {
  const {
    lang,
    user,
    adminUsers,
    adminEmailInvites,
    addAdminByEmail,
    removeAdminByEmail,
    removeAdminUser,
    pushToast,
  } = useAppData();
  const isMn = lang === 'mn';

  // Step 1: 1-Paste Firebase Snippet Converter
  const [rawSnippet, setRawSnippet] = useState('');
  const parsedSnippet = useMemo(() => parseFirebaseConfigSnippet(rawSnippet), [rawSnippet]);
  const singleEnvValue = useMemo(() => {
    if (!parsedSnippet) return '';
    return JSON.stringify({
      apiKey: parsedSnippet.apiKey,
      authDomain: parsedSnippet.authDomain,
      projectId: parsedSnippet.projectId,
      storageBucket: parsedSnippet.storageBucket,
      messagingSenderId: parsedSnippet.messagingSenderId,
      appId: parsedSnippet.appId,
    });
  }, [parsedSnippet]);

  // Step 2: 1-Click Personalized Firestore Rules Generator (no code editing!)
  const [ownerGmail, setOwnerGmail] = useState('');
  const personalizedRules = useMemo(() => {
    const cleanEmail = ownerGmail.trim().toLowerCase();
    const isEmailValid = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail);
    const replacement = isEmailValid
      ? `function isBootstrappedAdmin() {\n      return isVerifiedUser() && request.auth.token.email.lower() == '${cleanEmail}';\n    }`
      : `function isBootstrappedAdmin() {\n      return false;\n    }`;
    return rawFirestoreRules.replace(
      /function isBootstrappedAdmin\(\)\s*\{[\s\S]*?\}/,
      replacement
    );
  }, [ownerGmail]);

  // Step 3: Simple Gmail-only Admin Team Form (zero UID jargon!)
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [addingEmail, setAddingEmail] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (text: string, id: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
      pushToast(message, 'success');
    } catch {
      pushToast(isMn ? 'Хуулж чадсангүй.' : 'Could not copy to clipboard.', 'error');
    }
  };

  const handleInviteByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingEmail(true);
    try {
      const ok = await addAdminByEmail(inviteEmail, inviteName);
      if (ok) {
        setInviteEmail('');
        setInviteName('');
      }
    } finally {
      setAddingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Friendly Header */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F616A]">
              <Rocket className="w-4 h-4 text-[#1F2024]" />
              <span>
                {isMn
                  ? 'Код бичихгүй · 3 минутын хялбар холболт'
                  : 'Zero-Code · 3-Minute Setup Wizard'}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1F2024] tracking-tight">
              {isMn
                ? 'Шинэ байгууллагад хуулбарлах & Админ эрх олгох'
                : 'Easy Organization Setup & Admin Access'}
            </h2>
            <p className="text-sm text-[#5F616A] leading-relaxed">
              {isMn
                ? 'Техникийн мэдлэггүй оролцогчдод зориулсан хялбар туслах: Firebase-аас ганцхан хэсэг хуулж наагаад Vercel-д 1 л мөр оруулна, дүрмээ 1 товчоор хуулна, багийн админаа зөвхөн Gmail-ээр нь нэмнэ.'
                : 'Built for non-technical teams: paste your Firebase snippet once to generate a single Vercel variable, copy your personalized security rules in one click, and invite teammate admins by Gmail address.'}
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] text-xs space-y-1 shrink-0">
            <div className="flex items-center gap-1.5 font-semibold text-[#1F2024]">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {FIREBASE_CONFIG_SOURCE === 'vercel-env'
                  ? isMn
                    ? 'Идэвхтэй: Vercel холболт'
                    : 'Active: Vercel Env'
                  : isMn
                    ? 'Идэвхтэй: Загварын үндсэн сан'
                    : 'Active: Template Preview DB'}
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#5F616A]">
              Project: <strong className="text-[#1F2024]">{ACTIVE_FIREBASE_PROJECT_ID}</strong>
            </div>
            <div className="font-mono text-[11px] text-[#5F616A]">
              DB: <strong className="text-[#1F2024]">{ACTIVE_FIREBASE_DATABASE_ID}</strong>
            </div>
          </div>
        </div>

        {/* Remix Quickstart Highlight */}
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {isMn
                ? 'Хамгийн хялбар арга: AI Studio дээр шууд "Remix" дарах (Firebase автоматаар холбогдоно!)'
                : 'Easiest Path: Click "Remix" in AI Studio (Firebase Auto-Provisions!)'}
            </span>
          </div>
          <ol className="text-xs text-emerald-950/85 space-y-1.5 list-decimal pl-4 leading-relaxed">
            <li>
              {isMn
                ? 'Оролцогч өөрийн Gmail-ээр Remix дарахад гарах "1 integration will automatically be added" цонхонд зөвшөөрнө → AI Studio тухайн хүнд зориулж ШИНЭ, тусдаа Firebase сан автоматаар үүсгээд холбочихно.'
                : 'Accept the "1 integration will automatically be added" prompt when remixing → AI Studio automatically provisions a brand-new Firebase database for that account.'}
            </li>
            <li>
              {isMn
                ? 'Шинэ хуулбарын AI Studio чат дээр "Deploy firestore.rules to my Firebase database" гэж бичээд (эсвэл Админ дэлгэц дээрх 1 товчоор Rules-ээ хуулж Publish хийгээд) Админ → Google-ээр нэвтрэх → "Байгууллагын анхны админаар идэвхжүүлэх" товчийг дарна.'
                : 'Send "Deploy firestore.rules to my Firebase database" in the remixed AI Studio chat (or copy & publish rules via the 1-click button on the Admin screen), then click Admin → Sign in with Google → "Claim Organization Admin".'}
            </li>
            <li>
              {isMn
                ? 'Хэрэв дараа нь GitHub → Vercel рүү байршуулах бол: AI Studio-с Save to GitHub хийж Vercel дээр Deploy хийхэд Firebase нь аль хэдийн холбоотой байна! Зөвхөн Firebase Console → Authentication → Settings → Authorized domains дээр өөрийн *.vercel.app хаягийг нэмэхэд хангалттай.'
                : 'Optional GitHub → Vercel export: Save to GitHub from AI Studio and deploy on Vercel—Firebase is already pre-wired! Just add your *.vercel.app domain under Firebase Auth → Settings → Authorized domains.'}
            </li>
          </ol>
        </div>
      </div>

      {/* SECTION A: ADMIN TEAM BY GMAIL (EASIEST FOR NON-TECH USERS) */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-black/[0.06]">
          <div className="w-10 h-10 rounded-2xl bg-[#1F2024] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#1F2024]">
              {isMn ? 'Админ эрхтэй хаягууд (Зөвхөн Gmail бичээд нэмнэ)' : 'Admin Accounts (Invite by Gmail)'}
            </h3>
            <p className="text-xs text-[#5F616A]">
              {isMn
                ? 'Хамтрагчийнхаа Google (Gmail) хаягийг доор бичээд "Нэмэх" дарахад тэр хүн /admin руу ороход шууд админ болно.'
                : 'Type a colleague’s Google email below and click Add. They get instant admin access the moment they sign in on /admin.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleInviteByEmail} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6 space-y-1">
            <label className="block text-xs font-semibold text-[#1F2024]">
              {isMn ? 'Google / Gmail хаяг *' : 'Google / Gmail Address *'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#5F616A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="zahiral@gmail.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-black/[0.12] bg-white text-sm text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/15"
              />
            </div>
          </div>
          <div className="md:col-span-4 space-y-1">
            <label className="block text-xs font-semibold text-[#1F2024]">
              {isMn ? 'Албан тушаал эсвэл нэр (Сонголттой)' : 'Name or Role (Optional)'}
            </label>
            <input
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder={isMn ? 'Ж: Гүйцэтгэх захирал' : 'e.g. Program Director'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-black/[0.12] bg-white text-sm text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/15"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={addingEmail}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              <UserPlus className="w-4 h-4" />
              <span>{addingEmail ? '...' : isMn ? 'Админ нэмэх' : 'Add Admin'}</span>
            </button>
          </div>
        </form>

        {/* Active Admin Directory */}
        <div className="space-y-2 pt-1">
          {BOOTSTRAPPED_ADMIN_EMAIL && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F7F8FA] border border-black/[0.06] text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-[#1F2024] truncate">{BOOTSTRAPPED_ADMIN_EMAIL}</div>
                <div className="text-[11px] text-[#5F616A]">
                  {isMn ? 'Үндсэн эзэмшигч админ' : 'Primary Owner Admin'}
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                {isMn ? 'Идэвхтэй' : 'Active'}
              </span>
            </div>
          )}

          {adminEmailInvites.map((adm) => {
            const isSelf = user?.email?.toLowerCase() === adm.email.toLowerCase();
            return (
              <div
                key={`email-${adm.email}`}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-black/[0.08] bg-white text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#1F2024] truncate">
                    {adm.email}{' '}
                    {isSelf && (
                      <span className="font-normal text-[#5F616A]">({isMn ? 'Та' : 'You'})</span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#5F616A] truncate">
                    {adm.displayName || (isMn ? 'Админ' : 'Administrator')}
                  </div>
                </div>
                {!isSelf && (
                  <button
                    type="button"
                    disabled={removingKey === `email-${adm.email}`}
                    onClick={async () => {
                      setRemovingKey(`email-${adm.email}`);
                      try {
                        await removeAdminByEmail(adm.email);
                      } finally {
                        setRemovingKey(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isMn ? 'Хасах' : 'Remove'}</span>
                  </button>
                )}
              </div>
            );
          })}

          {adminUsers.map((adm) => {
            const isSelf = user?.uid === adm.uid;
            return (
              <div
                key={`uid-${adm.uid}`}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-black/[0.08] bg-white text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#1F2024] truncate">
                    {adm.email}{' '}
                    {isSelf && (
                      <span className="font-normal text-[#5F616A]">({isMn ? 'Та' : 'You'})</span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#5F616A] truncate">
                    {adm.displayName || (isMn ? 'Анхны бүртгэлтэй админ' : 'Claimed Owner Admin')}
                  </div>
                </div>
                {!isSelf && (
                  <button
                    type="button"
                    disabled={removingKey === `uid-${adm.uid}`}
                    onClick={async () => {
                      setRemovingKey(`uid-${adm.uid}`);
                      try {
                        await removeAdminUser(adm.uid);
                      } finally {
                        setRemovingKey(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isMn ? 'Хасах' : 'Remove'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION B: 3-STEP ZERO-CODE WIZARD FOR NEW PARTICIPANTS */}
      <div className="bg-white rounded-3xl border border-black/[0.08] p-6 sm:p-8 space-y-6">
        <div className="space-y-1 pb-4 border-b border-black/[0.06]">
          <h3 className="font-display text-lg font-bold text-[#1F2024]">
            {isMn
              ? 'Оролцогчдод зориулсан 3 алхамт хялбар холболт (GitHub → Vercel → Firebase)'
              : '3-Step Zero-Code Setup for Partner Organizations'}
          </h3>
          <p className="text-xs text-[#5F616A]">
            {isMn
              ? '6 тусдаа нууц түлхүүр хуулах эсвэл код дотор мөр хайж засах шаардлагагүй — доорх 2 туслах бүх зүйлийг бэлдэж өгнө.'
              : 'No splitting 6 variables or editing code files—use the two generators below to copy & paste everything ready-made.'}
          </p>
        </div>

        {/* STEP 1: 1-PASTE FIREBASE CONVERTER */}
        <div className="rounded-2xl border border-black/[0.08] bg-[#F7F8FA] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 rounded-full bg-[#1F2024] text-white text-xs font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[#1F2024]">
                {isMn
                  ? 'Firebase кодоо энд наагаад Vercel-ийн ГАНЦ мөр үүсгэх'
                  : 'Paste Firebase Snippet → Get ONE Single Vercel Variable'}
              </h4>
              <p className="text-xs text-[#5F616A] leading-relaxed">
                {isMn
                  ? 'Firebase Console → Project Settings → Your apps → Web (</>) дээр гарч ирсэн кодыг бүхлээр нь хуулаад доорх хайрцагт наана уу. Систем автоматаар Vercel-д оруулах 1 мөр болгож хөрвүүлнэ.'
                  : 'Copy the entire firebaseConfig block from Firebase Console → Project Settings → Web App and paste it below. We convert it into a single Vercel variable automatically.'}
              </p>
            </div>
          </div>

          <textarea
            rows={5}
            value={rawSnippet}
            onChange={(e) => setRawSnippet(e.target.value)}
            placeholder={`const firebaseConfig = {\n  apiKey: "AIzaSy...",\n  authDomain: "my-ngo.firebaseapp.com",\n  projectId: "my-ngo",\n  ...\n};`}
            className="w-full rounded-xl border border-black/[0.12] bg-white p-3.5 font-mono text-xs text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/15"
          />

          {rawSnippet.trim() && !parsedSnippet && (
            <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {isMn
                  ? 'apiKey болон projectId олдсонгүй. Firebase Console-оос firebaseConfig хэсгийг бүтнээр нь хуулж наана уу.'
                  : 'Could not detect apiKey and projectId. Paste the full firebaseConfig object from Firebase Console.'}
              </span>
            </div>
          )}

          {parsedSnippet && (
            <div className="rounded-xl bg-white border border-emerald-200 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isMn
                    ? `Амжилттай танигдлаа (${parsedSnippet.projectId})! Vercel → Environment Variables хэсэгт зөвхөн энэ 1 мөрийг нэмнэ:`
                    : `Parsed cleanly (${parsedSnippet.projectId})! Add just this ONE variable in Vercel → Environment Variables:`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <div className="md:col-span-4 flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F7F8FA] border border-black/[0.08]">
                  <span className="font-mono text-xs font-bold text-[#1F2024] truncate">
                    VITE_FIREBASE_CONFIG
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'VITE_FIREBASE_CONFIG',
                        'env-name',
                        isMn ? 'Хувьсагчийн нэр хуулагдлаа.' : 'Variable name copied.'
                      )
                    }
                    className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
                    title="Copy Name"
                  >
                    {copiedId === 'env-name' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#5F616A]" />
                    )}
                  </button>
                </div>

                <div className="md:col-span-8 flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#18191D] text-emerald-100">
                  <span className="font-mono text-[11px] truncate">{singleEnvValue}</span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        singleEnvValue,
                        'env-val',
                        isMn
                          ? 'VITE_FIREBASE_CONFIG утга хуулагдлаа! Vercel дээр Value хайрцагт наана уу.'
                          : 'VITE_FIREBASE_CONFIG value copied! Paste into Vercel Value field.'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    {copiedId === 'env-val' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{isMn ? 'Утга хуулах' : 'Copy Value'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STEP 2: 1-CLICK PERSONALIZED FIRESTORE RULES */}
        <div className="rounded-2xl border border-black/[0.08] bg-[#F7F8FA] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 rounded-full bg-[#1F2024] text-white text-xs font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[#1F2024]">
                {isMn
                  ? 'Өөрийн Gmail-ээ бичээд Бэлэн Хамгаалалтын дүрэм (Rules) 1 товчоор хуулах'
                  : 'Generate & Copy Ready-to-Publish Firestore Rules (Zero Code Edits)'}
              </h4>
              <p className="text-xs text-[#5F616A] leading-relaxed">
                {isMn
                  ? 'Оролцогчийн үндсэн Gmail хаягийг бичээд товч дарахад бүрэн бэлэн Firestore Rules автоматаар хуулагдана. Firebase Console → Firestore Database → Rules хэсэгт бүгдийг нь арилгаад наагаад Publish дарна.'
                  : 'Enter the organization owner’s Gmail (or leave blank for automatic 1st-login claim), click Copy Ready Rules, and paste directly into Firebase Console → Firestore → Rules → Publish.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={ownerGmail}
              onChange={(e) => setOwnerGmail(e.target.value)}
              placeholder={
                isMn
                  ? 'Байгууллагын үндсэн Gmail (ж: info.myngo@gmail.com)'
                  : 'Organization owner Gmail (e.g. director@gmail.com)'
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-black/[0.12] bg-white text-sm text-[#1F2024] focus:outline-none focus:ring-2 focus:ring-black/15"
            />
            <button
              type="button"
              onClick={() =>
                copyText(
                  personalizedRules,
                  'rules',
                  ownerGmail.trim()
                    ? isMn
                      ? `${ownerGmail.trim()} админтай бэлэн Rules хуулагдлаа! Firebase Rules дээр наагаад Publish дарна уу.`
                      : `Copied ready rules for ${ownerGmail.trim()}! Paste in Firebase Rules and click Publish.`
                    : isMn
                      ? 'Бэлэн Rules хуулагдлаа! Анх нэвтэрсэн хүн /admin дээрээс 1 товчоор админ болно.'
                      : 'Copied ready rules! First user to sign in on /admin can claim ownership.'
                )
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 shadow-sm"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)',
              }}
            >
              {copiedId === 'rules' ? (
                <Check className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {copiedId === 'rules'
                  ? isMn
                    ? 'Бэлэн Rules хуулагдлаа!'
                    : 'Ready Rules Copied!'
                  : isMn
                    ? 'Бэлэн Rules бүхлээр нь хуулах'
                    : 'Copy Complete Ready Rules'}
              </span>
            </button>
          </div>
        </div>

        {/* STEP 3: FINAL 2 CLICKS IN FIREBASE */}
        <div className="rounded-2xl border border-black/[0.08] bg-[#F7F8FA] p-5 space-y-2.5">
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 rounded-full bg-[#1F2024] text-white text-xs font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <div className="space-y-1.5 text-xs text-[#5F616A] leading-relaxed">
              <h4 className="text-sm font-bold text-[#1F2024]">
                {isMn
                  ? 'Сүүлийн 2 тохиргоо — Google нэвтрэлт ба Vercel хаяг зөвшөөрөх'
                  : 'Final 2 Toggles — Enable Google Sign-In & Authorize Vercel Domain'}
              </h4>
              <div className="flex items-start gap-2">
                <Globe className="w-3.5 h-3.5 text-[#1F2024] shrink-0 mt-0.5" />
                <span>
                  {isMn
                    ? 'Firebase Console → Authentication → Sign-in method → Google-ийг асаагаад, Settings → Authorized domains хэсэгт өөрийн *.vercel.app хаягийг нэмнэ.'
                    : 'In Firebase Console → Authentication, enable Google Sign-in and add your *.vercel.app domain under Settings → Authorized domains.'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {isMn
                    ? 'Ингээд болоо! Оролцогч өөрийн сайтын /admin хаяг руу Gmail-ээрээ нэвтрэхэд шууд админ самбар нээгдэж, лого, өнгө, бэлэн загвараа солиод ашиглаж эхэлнэ.'
                    : 'Done! Visit your-site.vercel.app/admin, sign in with Google, pick a ready-made template, and publish.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
