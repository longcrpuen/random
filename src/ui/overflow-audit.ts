/// <reference types="vite/client" />
/**
 * Công cụ kiểm tra tràn text và tràn viewport toàn ứng dụng (Anti-Overflow Audit)
 * Tự động gắn vào window.__overflowAudit() trong môi trường dev & test.
 */

export interface OverflowIssue {
  selector: string;
  tagName: string;
  className: string;
  id: string;
  issue: 'text_overflow_horizontal' | 'viewport_overflow_right' | 'viewport_overflow_left';
  textSnippet: string;
  scrollWidth: number;
  clientWidth: number;
  rect: { top: number; left: number; right: number; bottom: number; width: number; height: number };
}

export function overflowAudit(root: Element = document.body): OverflowIssue[] {
  const issues: OverflowIssue[] = [];
  const viewportWidth = window.innerWidth || 1920;

  // Thu thập mọi phần tử con
  const allElements = root.querySelectorAll('*');

  allElements.forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (!htmlEl || typeof htmlEl.getAttribute !== 'function') return;

    // Bỏ qua các phần tử bị ẩn hoàn toàn
    const style = (window.getComputedStyle ? window.getComputedStyle(htmlEl) : htmlEl.style) as CSSStyleDeclaration;
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      parseFloat(style.opacity || '1') === 0 ||
      htmlEl.offsetWidth === 0 ||
      htmlEl.offsetHeight === 0
    ) {
      return;
    }

    // Bỏ qua canvas, svg và các phần tử vẽ đồ họa
    const tag = htmlEl.tagName.toLowerCase();
    if (tag === 'canvas' || tag === 'svg' || tag === 'path' || tag === 'g' || tag === 'circle') {
      return;
    }

    // Bỏ qua các container cho phép cuộn ngang có chủ đích
    if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
      return;
    }

    const scrollWidth = htmlEl.scrollWidth;
    const clientWidth = htmlEl.clientWidth;

    // 1. Kiểm tra tràn chữ ngang (scrollWidth > clientWidth với dung sai 1.5px cho subpixel rendering)
    if (clientWidth > 0 && scrollWidth > clientWidth + 1.5) {
      // Bỏ qua nếu là phần tử chỉ có thanh cuộn dọc hợp lệ mà clientWidth thu nhỏ do scrollbar width
      const hasDirectText = Array.from(htmlEl.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
      );
      const isCardOrPillOrButton =
        htmlEl.classList.contains('compact-victim-name') ||
        htmlEl.classList.contains('victim-name-fit') ||
        htmlEl.classList.contains('btn-compact-pick') ||
        htmlEl.classList.contains('btn-header-pill') ||
        htmlEl.classList.contains('status-chip-compact') ||
        htmlEl.classList.contains('game-title') ||
        hasDirectText;

      if (isCardOrPillOrButton) {
        const text = (htmlEl.textContent || '').trim().slice(0, 50);
        issues.push({
          selector: buildSelector(htmlEl),
          tagName: tag,
          className: htmlEl.className || '',
          id: htmlEl.id || '',
          issue: 'text_overflow_horizontal',
          textSnippet: text,
          scrollWidth,
          clientWidth,
          rect: getCleanRect(htmlEl),
        });
      }
    }

    // 2. Kiểm tra phần tử bị tràn ra ngoài rìa phải màn hình
    const rect = htmlEl.getBoundingClientRect();
    if (rect.width > 0 && rect.right > viewportWidth + 2) {
      // Bỏ qua backdrop hoặc drawer ẩn ngoài màn hình
      if (
        !htmlEl.classList.contains('modal-backdrop') &&
        !htmlEl.classList.contains('drawer-backdrop') &&
        !htmlEl.closest('.ui-animating-hidden')
      ) {
        issues.push({
          selector: buildSelector(htmlEl),
          tagName: tag,
          className: htmlEl.className || '',
          id: htmlEl.id || '',
          issue: 'viewport_overflow_right',
          textSnippet: (htmlEl.textContent || '').trim().slice(0, 40),
          scrollWidth,
          clientWidth,
          rect: getCleanRect(htmlEl),
        });
      }
    }
  });

  return issues;
}

function buildSelector(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  const tag = el.tagName.toLowerCase();
  const classes = el.className && typeof el.className === 'string'
    ? '.' + el.className.trim().split(/\s+/).join('.')
    : '';
  return `${tag}${classes}`;
}

function getCleanRect(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return {
    top: Math.round(r.top),
    left: Math.round(r.left),
    right: Math.round(r.right),
    bottom: Math.round(r.bottom),
    width: Math.round(r.width),
    height: Math.round(r.height),
  };
}

// Gắn tự động vào window chỉ trong môi trường dev & test
if (typeof window !== 'undefined' && (import.meta.env.DEV || import.meta.env.MODE === 'test')) {
  (window as unknown as { __overflowAudit: typeof overflowAudit }).__overflowAudit = overflowAudit;
}
