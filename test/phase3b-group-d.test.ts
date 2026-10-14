import { describe, it, expect, beforeEach } from 'vitest';
import { ResultModal } from '../src/ui/result-modal';
import { store } from '../src/core/store';
import type { PickResult } from '../src/core/types';

// Mock DOM cho môi trường Node test
class MockElement {
  public tagName: string;
  public id: string = '';
  public className: string = '';
  private _innerHTML: string = '';
  public textContent: string = '';
  public children: MockElement[] = [];
  public parentElement: MockElement | null = null;
  public onclick: ((e: any) => void) | null = null;
  private listeners: Record<string, ((e: any) => void)[]> = {};
  private attrs: Record<string, string> = {};

  public classList = {
    contains: (cls: string) => this.className.split(/\s+/).includes(cls),
    add: (cls: string) => {
      const parts = this.className.split(/\s+/).filter(Boolean);
      if (!parts.includes(cls)) parts.push(cls);
      this.className = parts.join(' ');
    },
    remove: (cls: string) => {
      this.className = this.className.split(/\s+/).filter((c) => c !== cls).join(' ');
    },
    toggle: (cls: string, force?: boolean) => {
      const parts = this.className.split(/\s+/).filter(Boolean);
      const exists = parts.includes(cls);
      const shouldHave = force !== undefined ? force : !exists;
      if (shouldHave && !exists) parts.push(cls);
      else if (!shouldHave && exists) {
        const idx = parts.indexOf(cls);
        parts.splice(idx, 1);
      }
      this.className = parts.join(' ');
      return shouldHave;
    },
  };

  constructor(tag: string = 'div') {
    this.tagName = tag.toUpperCase();
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    if (!html) return;

    // Phân tích các thẻ HTML trong chuỗi
    const tagRegex = /<([a-zA-Z0-9\-]+)([^>]*)>/g;
    let match: RegExpExecArray | null;
    while ((match = tagRegex.exec(html)) !== null) {
      const tagName = match[1];
      if (!tagName || tagName.startsWith('/')) continue;
      const attrString = match[2] || '';
      const el = new MockElement(tagName);

      const idMatch = /id=["']([^"']+)["']/.exec(attrString);
      if (idMatch && idMatch[1]) el.id = idMatch[1];

      const classMatch = /class=["']([^"']+)["']/.exec(attrString);
      if (classMatch && classMatch[1]) el.className = classMatch[1];

      el.parentElement = this;
      this.children.push(el);
    }
  }

  setAttribute(k: string, v: string) { this.attrs[k] = v; }
  getAttribute(k: string) { return this.attrs[k] ?? null; }
  hasAttribute(k: string) { return k in this.attrs; }
  removeAttribute(k: string) { delete this.attrs[k]; }

  addEventListener(event: string, fn: (e: any) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event]!.push(fn);
  }

  click() {
    const evt = { target: this, stopPropagation: () => {} };
    this.onclick?.(evt);
    this.listeners['click']?.forEach((fn) => fn(evt));
  }

  appendChild<T extends MockElement>(child: T): T {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  querySelector(selector: string): MockElement | null {
    if (selector.startsWith('#')) {
      const id = selector.slice(1);
      return this.findElement((el) => el.id === id);
    }
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return this.findElement((el) => el.className.split(/\s+/).includes(cls));
    }
    return this.findElement((el) => el.tagName.toLowerCase() === selector.toLowerCase());
  }

  querySelectorAll(selector: string): MockElement[] {
    const res: MockElement[] = [];
    this.collectElements(selector, res);
    return res;
  }

  private findElement(predicate: (el: MockElement) => boolean): MockElement | null {
    for (const c of this.children) {
      if (predicate(c)) return c;
      const found = c.findElement(predicate);
      if (found) return found;
    }
    return null;
  }

  private collectElements(selector: string, acc: MockElement[]): void {
    for (const c of this.children) {
      if (selector.startsWith('.') && c.className.split(/\s+/).includes(selector.slice(1))) {
        acc.push(c);
      } else if (selector.startsWith('#') && c.id === selector.slice(1)) {
        acc.push(c);
      } else if (c.tagName.toLowerCase() === selector.toLowerCase()) {
        acc.push(c);
      }
      c.collectElements(selector, acc);
    }
  }
}

const mockDoc = {
  body: new MockElement('body'),
  createElement: (tag: string) => new MockElement(tag),
  getElementById: (id: string) => mockDoc.body.querySelector(`#${id}`),
  querySelectorAll: (sel: string) => mockDoc.body.querySelectorAll(sel),
};

// Gán vào globalThis nếu chưa có document/window
if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = mockDoc;
}
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

import { UIOverlay } from '../src/ui/overlay';

describe('PHASE 3b — Group D: Gọn giao diện để tối đa khung cảnh', () => {
  let container: HTMLElement;
  let overlay: UIOverlay;

  beforeEach(() => {
    document.body.innerHTML = '';
    container = document.createElement('div');
    container.id = 'ui-root';
    document.body.appendChild(container);
    store.reviveAll();
    overlay = new UIOverlay(container);
    overlay.init();
  });

  it('D1: Thanh điều khiển dưới cùng có cấu trúc gọn gàng và hỗ trợ thu gọn thành FAB tròn', () => {
    // Ban đầu thanh điều khiển hiện diện
    const bottomBar = container.querySelector('.slim-bottom-bar');
    expect(bottomBar).not.toBeNull();

    // Bấm nút thu gọn (▼)
    const collapseBtn = container.querySelector('#btn-collapse-bar') as HTMLButtonElement;
    expect(collapseBtn).not.toBeNull();
    collapseBtn.click();

    expect(overlay.isBottomBarCollapsed).toBe(true);

    // Kiểm tra FAB tròn xuất hiện thay thế
    const fabBtn = container.querySelector('#btn-restore-bar') as HTMLButtonElement;
    expect(fabBtn).not.toBeNull();

    // Bấm FAB để phục hồi thanh
    fabBtn.click();
    expect(overlay.isBottomBarCollapsed).toBe(false);
    expect(container.querySelector('.slim-bottom-bar')).not.toBeNull();
  });

  it('D1: Chế độ trình chiếu ẩn toàn bộ thanh điều khiển và tiêu đề', () => {
    overlay.isPresentationMode = true;
    (overlay as any).render();

    // Thanh điều khiển và header bị ẩn hoàn toàn
    expect(container.querySelector('.slim-bottom-bar')).toBeNull();
    expect(container.querySelector('.slim-header')).toBeNull();

    // Có nút thoát trình chiếu
    const exitBtn = container.querySelector('#btn-exit-presentation') as HTMLButtonElement;
    expect(exitBtn).not.toBeNull();

    exitBtn.click();
    expect(overlay.isPresentationMode).toBe(false);
    expect(container.querySelector('.slim-bottom-bar')).not.toBeNull();
  });

  it('D2: Drawer bên cạnh mở ra với 2 tabs "Còn lại" và "Đã bị hút"', () => {
    // Mở drawer
    const openDrawerBtn = container.querySelector('#btn-open-drawer') as HTMLButtonElement;
    expect(openDrawerBtn).not.toBeNull();
    openDrawerBtn.click();

    expect(overlay.isSideDrawerOpen).toBe(true);
    expect(container.querySelector('.side-drawer-panel')).not.toBeNull();

    // Tab 1: Còn lại
    const tabAlive = container.querySelector('#tab-btn-alive') as HTMLButtonElement;
    expect(tabAlive).not.toBeNull();
    expect(overlay.sideDrawerTab).toBe('alive');

    // Chuyển sang Tab 2: Đã bị hút
    const tabEliminated = container.querySelector('#tab-btn-eliminated') as HTMLButtonElement;
    expect(tabEliminated).not.toBeNull();
    tabEliminated.click();
    expect(overlay.sideDrawerTab).toBe('eliminated');

    // Đóng drawer
    const closeBtn = container.querySelector('#btn-close-drawer') as HTMLButtonElement;
    closeBtn.click();
    expect(overlay.isSideDrawerOpen).toBe(false);
  });

  it('D3: ResultModal hiển thị thẻ popup nổi gần UFO và thu gọn thành chip ở góc', () => {
    const modalHost = document.createElement('div');
    document.body.appendChild(modalHost);
    const resultModal = new ResultModal(modalHost, {
      onPickNext: () => {},
      onReroll: () => {},
      onUndo: () => {},
    });

    const mockResult: PickResult = {
      round: 3,
      modeId: 'ufo',
      modeName: 'Đĩa Bay UFO',
      chosen: [
        { id: 'p1', name: 'Nguyễn Văn Hút', gender: 'nam', alive: true, weight: 1 },
      ],
      quips: { p1: 'Chạy đii!' },
      timestamp: Date.now(),
    };

    resultModal.show(mockResult);
    expect(resultModal.isOpen).toBe(true);
    expect(modalHost.querySelector('.result-compact-card')).not.toBeNull();

    // Thu gọn thành chip ở góc
    resultModal.minimizeToChip();
    expect(resultModal.isOpen).toBe(false);
    expect(resultModal.isChipVisible).toBe(true);
    expect(modalHost.querySelector('.result-corner-chip')).not.toBeNull();

    // Bấm vào chip để mở lại
    resultModal.expandFromChip();
    expect(resultModal.isOpen).toBe(true);
    expect(resultModal.isChipVisible).toBe(false);

    resultModal.close();
    expect(resultModal.isOpen).toBe(false);
    expect(resultModal.isChipVisible).toBe(false);
  });
});
