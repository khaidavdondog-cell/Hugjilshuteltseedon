import appletConfig from '../firebase-applet-config.json';

interface VercelReq {
  url?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

interface FirestoreField {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  mapValue?: { fields?: Record<string, FirestoreField> };
  arrayValue?: { values?: FirestoreField[] };
}

interface FirestoreDocResponse {
  fields?: Record<string, FirestoreField>;
}

const DEFAULT_TITLES = new Set([
  'Иргэний Импульс — Иргэний Нийгмийн Платформ',
  'CivicPulse — Civil Society Impact Platform',
  'CivicPulse — Иргэний Нийгмийн Платформ',
  '',
]);

const DEFAULT_ORG_NAMES = new Set(['Иргэний Импульс', 'CivicPulse', '']);

const DEFAULT_DESCRIPTIONS = new Set([
  'Боловсролын тэгш хүртээмж, орон нутгийн эрүүл мэнд, байгаль орчны хамгааллын төлөө олон нийтийг нэгтгэсэн ил тод иргэний нийгмийн платформ.',
  'Explore transparent civil society programs in education, community health, and reforestation, read annual reports, and join our volunteer network.',
  '',
]);

const DEFAULT_TAGLINES = new Set([
  'Боловсрол, эрүүл мэнд, ногоон ирээдүйн төлөөх иргэний оролцооны платформ',
  'A civil society platform advancing education, community health, and ecological resilience',
  '',
]);

function getEnv(): Record<string, string | undefined> {
  return (
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env || {}
  );
}

function getHeader(req: VercelReq, name: string): string {
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function parseFirebaseEnv(raw: string): { projectId: string; databaseId: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const obj = JSON.parse(trimmed) as Record<string, unknown>;
    if (typeof obj.projectId === 'string' && obj.projectId.trim()) {
      return {
        projectId: obj.projectId.trim(),
        databaseId:
          typeof obj.firestoreDatabaseId === 'string' && obj.firestoreDatabaseId.trim()
            ? obj.firestoreDatabaseId.trim()
            : '(default)',
      };
    }
  } catch {
    // Fallback to JS object literal parsing
  }
  const pidMatch = trimmed.match(/["']?projectId["']?\s*:\s*["']([^"'\n\r]+)["']/);
  if (!pidMatch) return null;
  const dbMatch = trimmed.match(/["']?firestoreDatabaseId["']?\s*:\s*["']([^"'\n\r]+)["']/);
  return {
    projectId: pidMatch[1].trim(),
    databaseId: dbMatch ? dbMatch[1].trim() : '(default)',
  };
}

function resolveFirebaseTarget(): { projectId: string; databaseId: string } {
  const env = getEnv();
  if (env.VITE_FIREBASE_CONFIG) {
    const parsed = parseFirebaseEnv(env.VITE_FIREBASE_CONFIG);
    if (parsed) {
      return {
        projectId: parsed.projectId,
        databaseId: env.VITE_FIREBASE_DATABASE_ID?.trim() || parsed.databaseId || '(default)',
      };
    }
  }
  if (env.VITE_FIREBASE_PROJECT_ID?.trim()) {
    return {
      projectId: env.VITE_FIREBASE_PROJECT_ID.trim(),
      databaseId: env.VITE_FIREBASE_DATABASE_ID?.trim() || '(default)',
    };
  }
  return {
    projectId: (appletConfig.projectId || '').trim(),
    databaseId: (appletConfig.firestoreDatabaseId || '(default)').trim(),
  };
}

function fromFirestoreValue(val: FirestoreField | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue ?? '';
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('nullValue' in val) return null;
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map((v) => fromFirestoreValue(v));
  }
  return undefined;
}

function fromFirestoreDoc(doc: FirestoreDocResponse | null): Record<string, unknown> | null {
  if (!doc || !doc.fields) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 2500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url: string, timeoutMs = 3000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function resolveOgImageUrl(raw: string, origin: string): string {
  const clean = raw.trim();
  if (!clean || clean.startsWith('data:')) return '';
  if (clean.startsWith('/')) return `${origin}${clean}`;

  const driveMatch =
    clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    clean.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/) ||
    clean.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }
  return /^https?:\/\//i.test(clean) ? clean : '';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonScript(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function upsertMetaTag(
  html: string,
  attr: 'name' | 'property',
  key: string,
  content: string
): string {
  const safeContent = escapeHtmlAttr(content);
  const tagRegex = new RegExp(
    `<meta\\s+[^>]*${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
    'i'
  );
  if (!content) {
    return html.replace(tagRegex, '');
  }
  const replacement = `<meta ${attr}="${key}" content="${safeContent}" />`;
  if (tagRegex.test(html)) {
    return html.replace(tagRegex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function upsertCanonical(html: string, href: string): string {
  if (!href) return html;
  const safeHref = escapeHtmlAttr(href);
  const linkRegex = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  const replacement = `<link rel="canonical" href="${safeHref}" />`;
  if (linkRegex.test(html)) {
    return html.replace(linkRegex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function sanitizeGoogleToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/content=["']([^"']+)["']/i);
  const token = (match ? match[1] : trimmed).trim();
  return /^[A-Za-z0-9_-]{8,140}$/.test(token) ? token : '';
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  const proto = getHeader(req, 'x-forwarded-proto').split(',')[0].trim() || 'https';
  const host =
    getHeader(req, 'x-forwarded-host').split(',')[0].trim() ||
    getHeader(req, 'host').split(',')[0].trim();

  if (!host) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Missing host header');
    return;
  }

  const origin = `${proto}://${host}`;
  const reqPath = (req.url || '/').split('?')[0] || '/';
  const baseHtml = await fetchTextWithTimeout(`${origin}/index.html`, 3000);

  if (!baseHtml) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Could not load base index.html');
    return;
  }

  let html = baseHtml;

  try {
    const { projectId, databaseId } = resolveFirebaseTarget();
    if (projectId && projectId !== 'remixed-project-id') {
      const firestoreBase = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        projectId
      )}/databases/${encodeURIComponent(databaseId || '(default)')}/documents`;

      let seo: Record<string, unknown> = {};
      let settings: Record<string, unknown> = {};

      const snapDoc = await fetchJsonWithTimeout<FirestoreDocResponse>(
        `${firestoreBase}/public_snapshot/main`,
        2500
      );
      const snapshot = fromFirestoreDoc(snapDoc);

      let snapshotForBoot: Record<string, unknown> | null = null;
      if (snapshot && (snapshot.seo || snapshot.settings)) {
        seo = (snapshot.seo as Record<string, unknown>) || {};
        settings = (snapshot.settings as Record<string, unknown>) || {};
        const { updatedAt: _omit, ...restSnapshot } = snapshot;
        void _omit;
        snapshotForBoot = restSnapshot;
      } else {
        const [seoDoc, settingsDoc] = await Promise.all([
          fetchJsonWithTimeout<FirestoreDocResponse>(`${firestoreBase}/site_seo/main`, 2200),
          fetchJsonWithTimeout<FirestoreDocResponse>(`${firestoreBase}/site_settings/main`, 2200),
        ]);
        seo = fromFirestoreDoc(seoDoc) || {};
        settings = fromFirestoreDoc(settingsDoc) || {};
      }

      const brandMn = str(settings.orgNameMn);
      const brandEn = str(settings.orgNameEn);
      const taglineMn = str(settings.taglineMn);
      const taglineEn = str(settings.taglineEn);
      const hasCustomBrand =
        (Boolean(brandMn) && !DEFAULT_ORG_NAMES.has(brandMn)) ||
        (Boolean(brandEn) && !DEFAULT_ORG_NAMES.has(brandEn));
      const customBrand =
        (brandMn && !DEFAULT_ORG_NAMES.has(brandMn) ? brandMn : '') ||
        (brandEn && !DEFAULT_ORG_NAMES.has(brandEn) ? brandEn : '');

      const seoTitleMn = str(seo.siteTitleMn);
      const seoTitleEn = str(seo.siteTitleEn);
      let finalTitle = '';
      if (seoTitleMn && !DEFAULT_TITLES.has(seoTitleMn)) {
        finalTitle = seoTitleMn;
      } else if (seoTitleEn && !DEFAULT_TITLES.has(seoTitleEn)) {
        finalTitle = seoTitleEn;
      } else if (hasCustomBrand) {
        const customTagline =
          taglineMn && !DEFAULT_TAGLINES.has(taglineMn)
            ? taglineMn
            : taglineEn && !DEFAULT_TAGLINES.has(taglineEn)
              ? taglineEn
              : '';
        finalTitle = customTagline ? `${customBrand} — ${customTagline}` : customBrand;
      } else {
        finalTitle = seoTitleMn || seoTitleEn;
      }

      const seoSiteName = str(seo.ogSiteName);
      let finalSiteName = '';
      if (seoSiteName && !DEFAULT_ORG_NAMES.has(seoSiteName)) {
        finalSiteName = seoSiteName;
      } else if (hasCustomBrand) {
        finalSiteName = customBrand;
      } else {
        finalSiteName = seoSiteName || brandMn || brandEn;
      }

      const seoDescMn = str(seo.metaDescriptionMn);
      const seoDescEn = str(seo.metaDescriptionEn);
      let finalDesc = '';
      if (seoDescMn && !DEFAULT_DESCRIPTIONS.has(seoDescMn)) {
        finalDesc = seoDescMn;
      } else if (seoDescEn && !DEFAULT_DESCRIPTIONS.has(seoDescEn)) {
        finalDesc = seoDescEn;
      } else if (taglineMn && !DEFAULT_TAGLINES.has(taglineMn)) {
        finalDesc = taglineMn;
      } else if (taglineEn && !DEFAULT_TAGLINES.has(taglineEn)) {
        finalDesc = taglineEn;
      } else {
        finalDesc = seoDescMn || seoDescEn;
      }

      const canonicalUrl = str(seo.canonicalUrl) || `${origin}${reqPath === '/' ? '/' : reqPath}`;
      const ogImage = resolveOgImageUrl(str(seo.ogImageUrl), origin);
      const ogImageAlt = str(seo.ogImageAltMn) || str(seo.ogImageAltEn) || finalTitle;
      const twitterCard = str(seo.twitterCard) || 'summary_large_image';
      const twitterHandle = str(seo.twitterHandle);
      const keywords = str(seo.keywords);
      const verificationToken = sanitizeGoogleToken(str(seo.googleSiteVerification));

      if (finalTitle) {
        html = html.replace(
          /<title>[\s\S]*?<\/title>/i,
          `<title>${escapeHtmlAttr(finalTitle)}</title>`
        );
        html = upsertMetaTag(html, 'property', 'og:title', finalTitle);
        html = upsertMetaTag(html, 'name', 'twitter:title', finalTitle);
      }

      if (finalDesc) {
        html = upsertMetaTag(html, 'name', 'description', finalDesc);
        html = upsertMetaTag(html, 'property', 'og:description', finalDesc);
        html = upsertMetaTag(html, 'name', 'twitter:description', finalDesc);
      }

      if (finalSiteName) {
        html = upsertMetaTag(html, 'property', 'og:site_name', finalSiteName);
      }

      if (canonicalUrl) {
        html = upsertMetaTag(html, 'property', 'og:url', canonicalUrl);
        html = upsertCanonical(html, canonicalUrl);
      }

      if (ogImage) {
        html = upsertMetaTag(html, 'property', 'og:image', ogImage);
        html = upsertMetaTag(html, 'property', 'og:image:alt', ogImageAlt);
        html = upsertMetaTag(html, 'name', 'twitter:image', ogImage);
      }

      html = upsertMetaTag(html, 'name', 'twitter:card', twitterCard);
      if (twitterHandle) {
        html = upsertMetaTag(html, 'name', 'twitter:site', twitterHandle);
      }
      if (keywords) {
        html = upsertMetaTag(html, 'name', 'keywords', keywords);
      }
      if (verificationToken) {
        html = upsertMetaTag(html, 'name', 'google-site-verification', verificationToken);
      }

      if (finalSiteName || finalTitle || finalDesc) {
        const sameAs = [
          str(settings.socialFacebook),
          str(settings.socialInstagram),
          str(settings.socialX),
          str(settings.socialLinkedin),
          str(settings.socialYoutube),
          str(settings.socialWebsite),
        ].filter((u) => /^https?:\/\//i.test(u));

        const jsonLd: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': 'NGO',
          name: finalSiteName || finalTitle,
          description: finalDesc,
          url: canonicalUrl,
        };
        if (ogImage) jsonLd.image = ogImage;
        if (sameAs.length > 0) jsonLd.sameAs = sameAs;

        const jsonLdRegex =
          /<script\s+type=["']application\/ld\+json["']\s+id=["']civicpulse-org-jsonld["']>[\s\S]*?<\/script>/i;
        const jsonLdTag = `<script type="application/ld+json" id="civicpulse-org-jsonld">\n${escapeJsonScript(
          jsonLd
        )}\n    </script>`;
        if (jsonLdRegex.test(html)) {
          html = html.replace(jsonLdRegex, jsonLdTag);
        }
      }

      if (snapshotForBoot) {
        const serializedBoot = JSON.stringify(snapshotForBoot).replace(/</g, '\\u003c');
        if (serializedBoot.length <= 200_000) {
          const bootScript = `<script id="civicpulse-ssr-boot" type="application/json">${serializedBoot}</script>`;
          html = html.replace('</head>', `    ${bootScript}\n  </head>`);
        }
      }
    }
  } catch {
    // Fail-safe: serve original baseHtml untouched if Firestore REST fetch errors
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
  res.end(html);
}
