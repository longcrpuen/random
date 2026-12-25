/**
 * Defensive DOM, HTML, image URL, and CSS attribute selector escaping helpers.
 */

const INVALID_IMAGE_URL_CHARS = /[\s"'`<>\\]/;
const SAFE_DATA_IMAGE_BASE64 = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_BLOB_URL = /^blob:(https?:\/\/[^\s"'`<>\\]+|null\/[^\s"'`<>\\]+)$/i;

function hasControlChar(str: string): boolean {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Escapes &, <, >, ", ' safely for both HTML text nodes and quoted HTML attributes.
 */
export function escapeHtml(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates and sanitizes an image URL for use in <img src>.
 * Allows only:
 * - data:image/(png|jpeg|jpg|webp|gif);base64,... (rejects svg+xml script vectors)
 * - blob:...
 * - https://... / http://...
 * - root-relative /... paths (rejects protocol-relative //...)
 * Returns null if invalid.
 */
export function sanitizeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || hasControlChar(trimmed) || INVALID_IMAGE_URL_CHARS.test(trimmed)) return null;

  if (SAFE_DATA_IMAGE_BASE64.test(trimmed)) {
    return trimmed;
  }

  if (SAFE_BLOB_URL.test(trimmed) && trimmed.length > 5) {
    return trimmed;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.length > 0) {
        return trimmed;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Escapes a value for safe interpolation inside a CSS attribute selector (e.g. [data-pid="..."]).
 */
export function escapeCssAttr(raw: string): string {
  const str = String(raw);
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(str);
  }
  return str.replace(/([!"#$%&'()*+,./:;<=>?@[\\\]^`{|}~\s])/g, '\\$1');
}
