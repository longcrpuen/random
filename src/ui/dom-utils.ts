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

function safeHasAttr(el: HTMLElement, name: string): boolean {
  return typeof el.hasAttribute === 'function' && el.hasAttribute(name);
}

function safeGetAttr(el: HTMLElement, name: string): string | null {
  return typeof el.getAttribute === 'function' ? el.getAttribute(name) : null;
}

function safeFocus(el: HTMLElement | null | undefined): void {
  if (el && typeof el.focus === 'function') {
    el.focus();
  }
}

function isHiddenElement(el: HTMLElement): boolean {
  if (safeHasAttr(el, 'hidden') || safeGetAttr(el, 'aria-hidden') === 'true') {
    return true;
  }
  if (el.classList?.contains?.('hidden')) {
    return true;
  }
  if (el.style?.display === 'none' || el.style?.visibility === 'hidden') {
    return true;
  }
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const cs = window.getComputedStyle(el);
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) {
      return true;
    }
  }
  return false;
}

function isFocusableControl(el: HTMLElement): boolean {
  if (
    (el as HTMLButtonElement).disabled ||
    safeHasAttr(el, 'disabled') ||
    safeGetAttr(el, 'aria-disabled') === 'true'
  ) {
    return false;
  }

  const tabIndexAttr = safeGetAttr(el, 'tabindex');
  if (tabIndexAttr !== null) {
    const parsed = Number(tabIndexAttr);
    if (!Number.isNaN(parsed)) {
      return parsed >= 0;
    }
  }

  const tag = (el.tagName || '').toLowerCase();
  if (tag === 'button' || tag === 'select' || tag === 'textarea' || tag === 'summary') {
    return true;
  }
  if (tag === 'a' && safeHasAttr(el, 'href')) {
    return true;
  }
  if (tag === 'input' && (safeGetAttr(el, 'type') || '').toLowerCase() !== 'hidden') {
    return true;
  }
  if (safeGetAttr(el, 'contenteditable') === 'true' || el.isContentEditable) {
    return true;
  }
  return false;
}

/**
 * Returns visible, enabled focusable controls inside `root` in document order.
 * Uses tree traversal so it works consistently in browsers and lightweight DOM mocks.
 */
export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  const result: HTMLElement[] = [];

  const walk = (parent: HTMLElement, closedDetails: boolean): void => {
    const children = Array.from(parent.children || []) as HTMLElement[];
    for (const child of children) {
      if (closedDetails && (child.tagName || '').toLowerCase() !== 'summary') {
        continue;
      }
      if (isHiddenElement(child)) {
        continue;
      }
      if (isFocusableControl(child)) {
        result.push(child);
      }
      const isClosedDetails =
        (child.tagName || '').toLowerCase() === 'details' && !safeHasAttr(child, 'open');
      walk(child, isClosedDetails);
    }
  };

  walk(root, false);
  return result;
}

/**
 * Traps Tab / Shift+Tab keyboard focus strictly inside `root` and restores previous focus on cleanup.
 */
export function installFocusTrap(root: HTMLElement | (() => HTMLElement)): () => void {
  const resolveRoot = typeof root === 'function' ? root : () => root;
  const previousActive = (
    typeof document !== 'undefined' ? document.activeElement : null
  ) as HTMLElement | null;

  // Move initial focus into the trapped container so keyboard users start inside it.
  const initialRoot = resolveRoot();
  const initialFocusables = getFocusableElements(initialRoot);
  if (initialFocusables.length > 0) {
    safeFocus(initialFocusables[0]);
  } else {
    if (!safeHasAttr(initialRoot, 'tabindex') && typeof initialRoot.setAttribute === 'function') {
      initialRoot.setAttribute('tabindex', '-1');
    }
    safeFocus(initialRoot);
  }

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab') return;

    const currentRoot = resolveRoot();
    const focusables = getFocusableElements(currentRoot);
    if (focusables.length === 0) {
      e.preventDefault();
      e.stopPropagation();
      safeFocus(currentRoot);
      return;
    }

    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    const active = (
      typeof document !== 'undefined' ? document.activeElement : null
    ) as HTMLElement | null;
    const currentIndex = active ? focusables.indexOf(active) : -1;

    if (e.shiftKey) {
      if (currentIndex <= 0) {
        e.preventDefault();
        e.stopPropagation();
        safeFocus(last);
      }
    } else if (currentIndex === -1 || currentIndex >= focusables.length - 1) {
      e.preventDefault();
      e.stopPropagation();
      safeFocus(first);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown, true);
  }

  let cleanedUp = false;
  return () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeyDown, true);
    }
    if (
      previousActive &&
      previousActive !== (typeof document !== 'undefined' ? document.body : null) &&
      previousActive.isConnected !== false
    ) {
      safeFocus(previousActive);
    }
  };
}
