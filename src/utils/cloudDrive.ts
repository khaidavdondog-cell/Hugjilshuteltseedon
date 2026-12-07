export type CloudDriveProvider =
  | 'google_drive'
  | 'google_docs'
  | 'dropbox'
  | 'onedrive'
  | 'direct_https'
  | 'local'
  | 'data_uri'
  | 'empty'
  | 'invalid';

export interface CloudDriveInfo {
  provider: CloudDriveProvider;
  labelMn: string;
  labelEn: string;
  isExternalCloud: boolean;
  fileId?: string;
}

const GDRIVE_PATTERNS: RegExp[] = [
  /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i,
  /drive\.google\.com\/open\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{10,})/i,
  /drive\.google\.com\/uc\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{10,})/i,
  /drive\.google\.com\/thumbnail\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{10,})/i,
  /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{10,})/i,
];

const GDOCS_PATTERN =
  /docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{10,})/i;

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  for (const pattern of GDRIVE_PATTERNS) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function detectCloudDriveProvider(rawUrl: string): CloudDriveInfo {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { provider: 'empty', labelMn: '', labelEn: '', isExternalCloud: false };
  }
  if (url.startsWith('data:image/')) {
    return {
      provider: 'data_uri',
      labelMn: 'Firestore доторх зураг (Base64)',
      labelEn: 'Inline Firestore Image (Base64)',
      isExternalCloud: false,
    };
  }
  if (url.startsWith('/')) {
    return {
      provider: 'local',
      labelMn: 'Бэлэн локал зураг',
      labelEn: 'Bundled Local Asset',
      isExternalCloud: false,
    };
  }
  if (!/^https?:\/\//i.test(url)) {
    return {
      provider: 'invalid',
      labelMn: 'Буруу холбоос (https:// шаардлагатай)',
      labelEn: 'Invalid URL (requires https://)',
      isExternalCloud: false,
    };
  }

  const gdriveId = extractGoogleDriveFileId(url);
  if (gdriveId) {
    return {
      provider: 'google_drive',
      labelMn: 'Google Drive',
      labelEn: 'Google Drive',
      isExternalCloud: true,
      fileId: gdriveId,
    };
  }

  const gdocsMatch = url.match(GDOCS_PATTERN);
  if (gdocsMatch?.[2]) {
    return {
      provider: 'google_docs',
      labelMn: 'Google Docs / Sheets / Slides',
      labelEn: 'Google Docs / Sheets / Slides',
      isExternalCloud: true,
      fileId: gdocsMatch[2],
    };
  }

  if (/dropbox\.com|dropboxusercontent\.com/i.test(url)) {
    return {
      provider: 'dropbox',
      labelMn: 'Dropbox',
      labelEn: 'Dropbox',
      isExternalCloud: true,
    };
  }

  if (/1drv\.ms|onedrive\.live\.com|sharepoint\.com/i.test(url)) {
    return {
      provider: 'onedrive',
      labelMn: 'OneDrive / SharePoint',
      labelEn: 'OneDrive / SharePoint',
      isExternalCloud: true,
    };
  }

  return {
    provider: 'direct_https',
    labelMn: 'Гаднын HTTPS холбоос',
    labelEn: 'External HTTPS Link',
    isExternalCloud: true,
  };
}

/**
 * Converts Google Drive or Dropbox share URLs into direct, embeddable image URLs
 * so organizations can host all photos on free external cloud drives without using Firebase Storage.
 */
export function resolveCloudImageUrl(rawUrl: string, width = 1200): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';

  // Google Drive -> reliable public thumbnail endpoint (avoids cookie-gated /uc redirects)
  const gdriveId = extractGoogleDriveFileId(url);
  if (gdriveId) {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(gdriveId)}&sz=w${width}`;
  }

  // Dropbox share link -> raw=1 direct image
  if (/dropbox\.com/i.test(url) && /^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    } catch {
      return url;
    }
  }

  return url;
}

/**
 * Converts Google Drive, Google Docs/Sheets/Slides, and Dropbox share links into
 * direct file download URLs for reports, PDFs, and public documents.
 */
export function resolveCloudDownloadUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) return '';

  const gdriveId = extractGoogleDriveFileId(url);
  if (gdriveId) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(gdriveId)}`;
  }

  const gdocsMatch = url.match(GDOCS_PATTERN);
  if (gdocsMatch?.[1] && gdocsMatch?.[2]) {
    const docType = gdocsMatch[1].toLowerCase();
    const docId = encodeURIComponent(gdocsMatch[2]);
    return `https://docs.google.com/${docType}/d/${docId}/export?format=pdf`;
  }

  if (/dropbox\.com/i.test(url)) {
    try {
      const parsed = new URL(url);
      parsed.searchParams.delete('raw');
      parsed.searchParams.set('dl', '1');
      return parsed.toString();
    } catch {
      return url;
    }
  }

  return url;
}

/**
 * Returns a clean online preview URL (e.g., Google Drive viewer) for opening documents in a new tab.
 */
export function resolveCloudViewUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) return '';

  const gdriveId = extractGoogleDriveFileId(url);
  if (gdriveId) {
    return `https://drive.google.com/file/d/${encodeURIComponent(gdriveId)}/view`;
  }

  return url;
}
