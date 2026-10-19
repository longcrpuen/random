import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { store } from '../src/core/store';
import { UIOverlay, formatBottomBarConditionLabel } from '../src/ui/overlay';
import { SettingsModal } from '../src/ui/settings-modal';
import { modeRegistry } from '../src/modes/registry';
import { PickEngine } from '../src/core/engine';
import type { PickMode } from '../src/core/types';
import fs from 'fs';
import path from 'path';

// =========================================================================
// MOCK DOM CHO MÔI TRƯỜNG NODE.JS
// =========================================================================
class MockNode {
  public nodeType: number = 1;
  public parentElement: MockElement | null = null;
  public parentNode: MockElement | null = null;
  protected _textContent: string = '';
  get textContent(): string {
    return this._textContent;
  }
  set textContent(v: string) {
    this._textContent = v;
  }
}

class MockElement extends MockNode {
  public tagName: string;
  public id: string = '';
  public className: string = '';
  private _innerHTML: string = '';
  public children: MockElement[] = [];
  public childNodes: (MockElement | MockNode)[] = [];
  public onclick: ((e: any) => void) | null = null;
  public oninput: ((e: any) => void) | null = null;
  public onchange: ((e: any) => void) | null = null;
  public isConnected: boolean = true;
  private listeners: Record<string, ((e: any) => void)[]> = {};
  private attrs: Record<string, string> = {};

  public style: Record<string, string> = {
    display: '',
    visibility: '',
    position: '',
    zIndex: '',
    top: '',
    bottom: '',
    left: '',
    right: '',
    width: '',
    height: '',
    fontSize: '',
    whiteSpace: '',
    maxWidth: '',
    overflow: '',
  };

  override get textContent(): string {
    if (this.childNodes.length > 0) {
      return this.childNodes.map((c) => c.textContent).filter(Boolean).join(' ').trim();
    }
    return this._textContent;
  }

  override set textContent(v: string) {
    this._textContent = v;
    this.children = [];
    this.childNodes = [];
  }


  public classList = {
    contains: (cls: string) => this.className.split(/\s+/).filter(Boolean).includes(cls),
    add: (...clss: string[]) => {
      const cur = new Set(this.className.split(/\s+/).filter(Boolean));
      clss.forEach((c) => cur.add(c));
      this.className = Array.from(cur).join(' ');
    },
    remove: (...clss: string[]) => {
      const cur = new Set(this.className.split(/\s+/).filter(Boolean));
      clss.forEach((c) => cur.delete(c));
      this.className = Array.from(cur).join(' ');
    },
    toggle: (cls: string, force?: boolean) => {
      const cur = new Set(this.className.split(/\s+/).filter(Boolean));
      const shouldHave = force !== undefined ? force : !cur.has(cls);
      if (shouldHave) cur.add(cls);
      else cur.delete(cls);
      this.className = Array.from(cur).join(' ');
      return shouldHave;
    },
  };

  constructor(tagName: string = 'DIV') {
    super();
    this.tagName = tagName.toUpperCase();
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    this._textContent = '';
    if (!html) return;

    const tokenRegex = /<(\/?[a-zA-Z0-9_-]+)([^>]*)>|([^<]+)/g;
    const stack: MockElement[] = [this];
    const voidTags = new Set([
      'INPUT', 'IMG', 'BR', 'HR', 'META', 'LINK', 'SOURCE', 'AREA', 'BASE', 'COL', 'EMBED', 'PARAM', 'TRACK', 'WBR'
    ]);

    let match: RegExpExecArray | null;
    while ((match = tokenRegex.exec(html)) !== null) {
      if (match[3]) {
        const text = match[3].trim();
        if (text) {
          const textNode = new MockNode();
          textNode.textContent = text;
          textNode.parentNode = stack[stack.length - 1]!;
          textNode.parentElement = stack[stack.length - 1]!;
          const current = stack[stack.length - 1]!;
          current.childNodes.push(textNode);
          if (!current._textContent) {
            current._textContent = text;
          } else {
            current._textContent += ' ' + text;
          }
        }
      } else if (match[1]) {
        const rawTag = match[1];
        if (rawTag.startsWith('/')) {
          const closeTag = rawTag.slice(1).toUpperCase();
          for (let i = stack.length - 1; i > 0; i--) {
            if (stack[i]!.tagName === closeTag) {
              stack.length = i;
              break;
            }
          }
        } else {
          const tagName = rawTag.toUpperCase();
          const attrString = match[2] || '';
          const isSelfClosing = match[3] === '/' || voidTags.has(tagName);

          const el = new MockElement(tagName);
          const currentParent = stack[stack.length - 1]!;
          currentParent.appendChild(el);

          const attrRegex = /([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
          let aMatch: RegExpExecArray | null;
          while ((aMatch = attrRegex.exec(attrString)) !== null) {
            const k = aMatch[1];
            if (!k) continue;
            const v =
              aMatch[2] !== undefined
                ? aMatch[2]
                : aMatch[3] !== undefined
                ? aMatch[3]
                : aMatch[4] !== undefined
                ? aMatch[4]
                : '';
            el.setAttribute(k, v);
            if (k === 'id') el.id = v;
            else if (k === 'class') el.className = v;
            else if (k === 'value') (el as any).value = v;
            else if (k === 'src') (el as any).src = v;
            else if (k === 'disabled') (el as any).disabled = true;
            else if (k === 'checked') (el as any).checked = true;
          }

          if (!isSelfClosing) {
            stack.push(el);
          }
        }
      }
    }
  }

  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
    if (k === 'disabled') (this as any).disabled = true;
    if (k === 'checked') (this as any).checked = true;
  }
  getAttribute(k: string) {
    return this.attrs[k] ?? null;
  }
  hasAttribute(k: string) {
    return k in this.attrs;
  }
  removeAttribute(k: string) {
    delete this.attrs[k];
    if (k === 'disabled') (this as any).disabled = false;
    if (k === 'checked') (this as any).checked = false;
  }

  addEventListener(event: string, fn: (e: any) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event]!.push(fn);
  }
  removeEventListener(event: string, fn: (e: any) => void) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event]!.filter((f) => f !== fn);
    }
  }
  dispatchEvent(e: any): boolean {
    const evType = e.type || e;
    const fns = this.listeners[evType] || [];
    fns.forEach((fn) => fn(e));
    if (evType === 'click' && this.onclick) this.onclick(e);
    if (evType === 'input' && this.oninput) this.oninput(e);
    if (evType === 'change' && this.onchange) this.onchange(e);
    return true;
  }
  click() {
    this.dispatchEvent({ type: 'click', target: this, currentTarget: this });
  }

  appendChild<T extends MockNode>(child: T): T {
    child.parentElement = this;
    child.parentNode = this;
    if (child instanceof MockElement) {
      this.children.push(child);
    }
    this.childNodes.push(child);
    return child;
  }

  append(...nodes: (MockNode | string)[]) {
    nodes.forEach((n) => {
      if (typeof n === 'string') {
        const textNode = new MockNode();
        textNode.textContent = n;
        this.appendChild(textNode);
      } else {
        this.appendChild(n);
      }
    });
  }

  insertBefore<T extends MockNode>(newNode: T, refNode: MockNode | null): T {
    newNode.parentElement = this;
    newNode.parentNode = this;
    if (refNode) {
      const idxNode = this.childNodes.indexOf(refNode);
      if (idxNode !== -1) this.childNodes.splice(idxNode, 0, newNode);
      else this.childNodes.push(newNode);

      if (newNode instanceof MockElement) {
        const idxElem = this.children.indexOf(refNode as MockElement);
        if (idxElem !== -1) this.children.splice(idxElem, 0, newNode);
        else this.children.push(newNode);
      }
    } else {
      this.appendChild(newNode);
    }
    return newNode;
  }

  removeChild<T extends MockNode>(child: T): T {
    const idxChild = this.childNodes.indexOf(child);
    if (idxChild !== -1) this.childNodes.splice(idxChild, 1);
    if (child instanceof MockElement) {
      const idxElem = this.children.indexOf(child);
      if (idxElem !== -1) this.children.splice(idxElem, 1);
    }
    child.parentElement = null;
    child.parentNode = null;
    return child;
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, right: 300, bottom: 42, width: 300, height: 42, x: 0, y: 0, toJSON: () => {} };
  }

  closest(selector: string): MockElement | null {
    if (selector.startsWith('.') && this.classList.contains(selector.slice(1))) return this;
    if (selector.startsWith('#') && this.id === selector.slice(1)) return this;
    if (this.tagName.toLowerCase() === selector.toLowerCase()) return this;
    return this.parentElement ? this.parentElement.closest(selector) : null;
  }

  querySelector(selector: string): MockElement | null {
    const all = this.querySelectorAll(selector);
    return all.length > 0 ? (all[0] ?? null) : null;
  }

  querySelectorAll(selector: string): MockElement[] {
    if (selector.includes(',')) {
      const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
      const set = new Set<MockElement>();
      for (const p of parts) {
        this.querySelectorAll(p).forEach((el) => set.add(el));
      }
      return Array.from(set);
    }

    const results: MockElement[] = [];
    const check = (el: MockElement) => {
      let matched = false;
      if (selector.startsWith('#') && el.id === selector.slice(1)) {
        matched = true;
      } else if (selector.startsWith('.') && el.classList.contains(selector.slice(1))) {
        matched = true;
      } else if (selector.includes('[') && selector.endsWith(']')) {
        const tag = selector.slice(0, selector.indexOf('[')).trim();
        const inner = selector.slice(selector.indexOf('[') + 1, -1).trim();
        const tagMatch = !tag || el.tagName.toLowerCase() === tag.toLowerCase();
        let attrMatch = false;
        if (inner.includes('=')) {
          const [k, vRaw] = inner.split('=');
          const v = vRaw?.replace(/^["']|["']$/g, '');
          attrMatch = el.getAttribute(k!.trim()) === v;
        } else {
          attrMatch = el.hasAttribute(inner);
        }
        if (tagMatch && attrMatch) matched = true;
      } else if (el.tagName.toLowerCase() === selector.toLowerCase()) {
        matched = true;
      } else if (selector.includes('.')) {
        const parts = selector.split('.');
        const tag = parts[0];
        const cls = parts.slice(1);
        const tagMatch = !tag || el.tagName.toLowerCase() === tag.toLowerCase();
        const clsMatch = cls.every((c) => el.classList.contains(c));
        if (tagMatch && clsMatch) matched = true;
      }
      if (matched) results.push(el);
      for (const child of el.children) {
        check(child);
      }
    };
    for (const child of this.children) {
      check(child);
    }
    return results;
  }
}

const testModes: PickMode[] = [
  { id: 'ufo', name: 'Đĩa Bay UFO', description: 'Hút người chơi', weight: 1, run: vi.fn() as any },
  { id: 'tsunami', name: 'Sóng Thần', description: 'Cuốn trôi', weight: 1, run: vi.fn() as any },
  { id: 'claw', name: 'Máy Gắp Thú', description: 'Gắp', weight: 1, run: vi.fn() as any },
  { id: 'pelican', name: 'Bồ Nông', description: 'Nuốt', weight: 1, run: vi.fn() as any },
  { id: 'aura-dog', name: 'Cụ Chó', description: 'Hào quang', weight: 1, run: vi.fn() as any },
];

describe('PHASE 4.T MASTER — UI Condition Balance & Single Bottom Bar Control', () => {
  let mockBody: MockElement;
  let mockHtml: MockElement;

  beforeEach(() => {
    vi.clearAllMocks();
    mockHtml = new MockElement('html');
    mockBody = new MockElement('body');
    mockHtml.appendChild(mockBody);

    (globalThis as any).document = {
      createElement: (tag: string) => new MockElement(tag),
      getElementById: (id: string) => mockBody.querySelector(`#${id}`),
      querySelector: (sel: string) => mockBody.querySelector(sel),
      querySelectorAll: (sel: string) => mockBody.querySelectorAll(sel),
      body: mockBody,
      documentElement: mockHtml,
      activeElement: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    (globalThis as any).window = {
      innerWidth: 1920,
      innerHeight: 1080,
      devicePixelRatio: 1,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      setTimeout: vi.fn((fn) => { fn(); return 1; }),
      clearTimeout: vi.fn(),
    };

    (globalThis as any).Event = class {
      constructor(public type: string, public opts?: any) {}
    };
    (globalThis as any).KeyboardEvent = class {
      constructor(public type: string, public opts?: any) {
        Object.assign(this, opts);
      }
    };

    testModes.forEach((m) => {
      modeRegistry.register(m);
      PickEngine.registerMode(m);
    });

    store.reviveAll();
    store.setIsRunning(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 4T-01: BỐ CỤC LƯỚI 2 CỘT CÂN ĐỐI CHO "ĐIỀU KIỆN KẾT HỢP" TRONG SETTINGS
  // =========================================================================
  describe('4T-01: SettingsModal 2-Column Balanced Grid for Pick Condition', () => {
    it('render Condition Mode section với cấu trúc .setting-row--condition-balanced, .condition-section-header, và .condition-options-grid', () => {
      const modalHost = new MockElement('div');
      mockBody.appendChild(modalHost);

      const modal = new SettingsModal(modalHost as any);
      modal.open();

      const conditionRow = modalHost.querySelector('.setting-row--condition-balanced');
      expect(conditionRow).not.toBeNull();

      const header = conditionRow?.querySelector('.condition-section-header');
      expect(header).not.toBeNull();

      const titleGroup = header?.querySelector('.condition-section-title-group');
      expect(titleGroup).not.toBeNull();
      expect(titleGroup?.textContent).toContain('Điều kiện kết hợp (khi bốc ≥ 2 người)');

      const badge = header?.querySelector('.condition-active-badge');
      expect(badge).not.toBeNull();

      const grid = conditionRow?.querySelector('.condition-options-grid');
      expect(grid).not.toBeNull();
      expect(grid?.getAttribute('role')).toBe('radiogroup');
    });

    it('lưới có đúng 5 thẻ lựa chọn: 4 thẻ 2x2 thông thường và thẻ thứ 5 chiếm full-width (.condition-option-card--full)', () => {
      const modalHost = new MockElement('div');
      mockBody.appendChild(modalHost);

      const modal = new SettingsModal(modalHost as any);
      modal.open();

      const cards = modalHost.querySelectorAll('.condition-option-card');
      expect(cards.length).toBe(5);

      const fullWidthCard = modalHost.querySelector('.condition-option-card--full');
      expect(fullWidthCard).not.toBeNull();
      expect(fullWidthCard?.getAttribute('data-condition-option')).toBe('custom_quota');

      const normalCards = cards.filter((c) => !c.classList.contains('condition-option-card--full'));
      expect(normalCards.length).toBe(4);
      const normalValues = normalCards.map((c) => c.getAttribute('data-condition-option'));
      expect(normalValues).toEqual(['none', 'pair_mf', 'only_female', 'only_male']);
    });

    it('thẻ thứ 5 (custom_quota) chứa cụm nhập X Nam + Y Nữ inline ([data-quota-male] và [data-quota-female])', () => {
      const modalHost = new MockElement('div');
      mockBody.appendChild(modalHost);

      const modal = new SettingsModal(modalHost as any);
      modal.open();

      const quotaWrap = modalHost.querySelector('.condition-custom-quota-inline');
      expect(quotaWrap).not.toBeNull();

      const maleInput = quotaWrap?.querySelector('[data-quota-male]') as any;
      const femaleInput = quotaWrap?.querySelector('[data-quota-female]') as any;
      expect(maleInput).not.toBeNull();
      expect(femaleInput).not.toBeNull();

      expect(maleInput.classList.contains('quota-mini-input')).toBe(true);
      expect(femaleInput.classList.contains('quota-mini-input')).toBe(true);
    });

    it('chọn thẻ khác cập nhật class is-selected, cập nhật nội dung badge và cập nhật config trong store', () => {
      const modalHost = new MockElement('div');
      mockBody.appendChild(modalHost);

      const modal = new SettingsModal(modalHost as any);
      modal.open();

      const pairCard = modalHost.querySelector('[data-condition-option="pair_mf"]');
      expect(pairCard).not.toBeNull();

      const radio = pairCard?.querySelector('input[type="radio"]') as any;
      expect(radio).not.toBeNull();

      pairCard?.click();

      expect(pairCard?.classList.contains('is-selected')).toBe(true);

      const badge = modalHost.querySelector('.condition-active-badge');
      expect(badge?.textContent).toContain('Cân bằng 1 Nam - 1 Nữ');

      expect(store.getState().config.pickConditionMode).toBe('pair_mf');
    });

    it('syncInPlace cập nhật thẻ active, badge và quota inputs mà không cần xóa render lại modal', () => {
      const modalHost = new MockElement('div');
      mockBody.appendChild(modalHost);

      const modal = new SettingsModal(modalHost as any);
      modal.open();

      store.updateConfig({
        pickConditionMode: 'custom_quota',
        customMinMale: 3,
        customMinFemale: 4,
      });

      const fullCard = modalHost.querySelector('[data-condition-option="custom_quota"]');
      expect(fullCard?.classList.contains('is-selected')).toBe(true);

      const badge = modalHost.querySelector('.condition-active-badge');
      expect(badge?.textContent).toContain('Tùy chỉnh');

      const maleInput = modalHost.querySelector('[data-quota-male]') as any;
      const femaleInput = modalHost.querySelector('[data-quota-female]') as any;
      expect(maleInput?.value).toBe('3');
      expect(femaleInput?.value).toBe('4');
    });

    it('CSS trong src/ui/index.css định nghĩa đầy đủ quy chuẩn lưới 2 cột và gap: 10px', () => {
      const cssPath = path.resolve(process.cwd(), 'src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      expect(cssContent).toContain('.setting-row--condition-balanced');
      expect(cssContent).toContain('.condition-section-header');
      expect(cssContent).toContain('.condition-active-badge');
      expect(cssContent).toContain('.condition-options-grid');
      expect(cssContent).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
      expect(cssContent).toContain('gap: 10px');
      expect(cssContent).toContain('.condition-option-card--full');
      expect(cssContent).toContain('.condition-custom-quota-inline');
      expect(cssContent).toContain('.quota-mini-input');
    });
  });

  // =========================================================================
  // 4T-02: XÓA BỎ NÚT SELECT MỚI BỊ THỪA, CHỈ GIỮ DUY NHẤT 1 NÚT "Ghép: ..."
  // =========================================================================
  describe('4T-02: Single Bottom Bar Condition Control [ Ghép: ... v ]', () => {
    it('formatBottomBarConditionLabel định dạng chính xác từng chế độ ghép cặp', () => {
      expect(formatBottomBarConditionLabel('none')).toBe('Ghép: Tự do');
      expect(formatBottomBarConditionLabel('pair_mf')).toBe('Ghép: 👫 1 Nam - 1 Nữ');
      expect(formatBottomBarConditionLabel('only_female')).toBe('Ghép: 👩 Chỉ Nữ');
      expect(formatBottomBarConditionLabel('only_male')).toBe('Ghép: 👨 Chỉ Nam');
      expect(formatBottomBarConditionLabel('custom_quota', { customMinMale: 2, customMinFemale: 3 } as any))
        .toBe('Ghép: ⚙️ 2 Nam + 3 Nữ');
    });

    it('trên thanh điều khiển dưới (#slim-bottom-bar), thẻ select gốc select-pick-condition luôn luôn bị ẩn (display: none)', () => {
      const overlayContainer = new MockElement('div');
      mockBody.appendChild(overlayContainer);

      store.updateConfig({ picksPerRound: 3, pickConditionMode: 'pair_mf' });

      const overlay = new UIOverlay(overlayContainer as any);
      overlay.init();

      const conditionSelect = overlayContainer.querySelector('#select-pick-condition');
      expect(conditionSelect).not.toBeNull();
      // Style display phải là none
      expect(conditionSelect?.style.display).toBe('none');
    });

    it('chỉ có duy nhất 1 custom dropdown điều khiển ghép cặp hiển thị trên thanh dưới khi picksPerRound >= 2', () => {
      const overlayContainer = new MockElement('div');
      mockBody.appendChild(overlayContainer);

      store.updateConfig({ picksPerRound: 2, pickConditionMode: 'pair_mf' });

      const overlay = new UIOverlay(overlayContainer as any);
      overlay.init();

      // Kiểm tra chỉ có duy nhất 1 custom dropdown cho điều kiện kết hợp
      const conditionDropdown = (overlay as any).conditionDropdown;
      expect(conditionDropdown).not.toBeNull();
      expect(conditionDropdown.root.classList.contains('cartoon-control')).toBe(true);

      // Thẻ select gốc bị ẩn
      const conditionSelect = overlayContainer.querySelector('#select-pick-condition');
      expect(conditionSelect?.style.display).toBe('none');

      // Dropdown custom đang hiển thị
      expect(conditionDropdown.root.style.display).not.toBe('none');

      // Nhãn của trigger mang tiền tố "Ghép:"
      const labelEl = conditionDropdown.trigger.querySelector('.custom-dropdown-label');
      expect(labelEl?.textContent).toContain('Ghép: 👫 1 Nam - 1 Nữ');
    });

    it('khi picksPerRound === 1, cả dropdown custom và select gốc đều được ẩn đi', () => {
      const overlayContainer = new MockElement('div');
      mockBody.appendChild(overlayContainer);

      store.updateConfig({ picksPerRound: 1, pickConditionMode: 'none' });

      const overlay = new UIOverlay(overlayContainer as any);
      overlay.init();

      const conditionDropdown = (overlay as any).conditionDropdown;
      expect(conditionDropdown.root.style.display).toBe('none');

      const conditionSelect = overlayContainer.querySelector('#select-pick-condition');
      expect(conditionSelect?.style.display).toBe('none');
    });

    it('syncUIWithStateInPlace không bao giờ hiển thị lại thẻ select gốc khi chuyển đổi picksPerRound hoặc conditionMode', () => {
      const overlayContainer = new MockElement('div');
      mockBody.appendChild(overlayContainer);

      store.updateConfig({ picksPerRound: 1, pickConditionMode: 'none' });

      const overlay = new UIOverlay(overlayContainer as any);
      overlay.init();

      const conditionSelect = overlayContainer.querySelector('#select-pick-condition');
      expect(conditionSelect?.style.display).toBe('none');

      // Chuyển sang 2 người bốc và chế độ only_female
      store.updateConfig({ picksPerRound: 2, pickConditionMode: 'only_female' });

      overlay.syncUIWithStateInPlace();

      // Thẻ select gốc PHẢI vẫn là display: none (KHÔNG bị display: '' làm hiện nút thừa!)
      expect(conditionSelect?.style.display).toBe('none');

      // Custom dropdown hiển thị nhãn mới
      const conditionDropdown = (overlay as any).conditionDropdown;
      expect(conditionDropdown.root.style.display).not.toBe('none');
      const labelEl = conditionDropdown.trigger.querySelector('.custom-dropdown-label');
      expect(labelEl?.textContent).toBe('Ghép: 👩 Chỉ Nữ');
    });

    it('CSS trong src/ui/index.css áp dụng display: none !important cho tất cả thẻ select trên thanh dưới và style 42px cho cartoon-control', () => {
      const cssPath = path.resolve(process.cwd(), 'src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      expect(cssContent).toMatch(/select#select-pick-condition[\s\S]*display:\s*none\s*!important/);
      expect(cssContent).toContain('.cartoon-control');
      expect(cssContent).toContain('height: 42px !important;');
      expect(cssContent).toContain('border: 2.5px solid var(--color-stroke-plum) !important;');
    });
  });
});
