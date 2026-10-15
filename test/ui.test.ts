import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CustomDropdown } from '../src/ui/custom-dropdown';
import { ResultModal } from '../src/ui/result-modal';
import { SettingsModal } from '../src/ui/settings-modal';
import { UIOverlay } from '../src/ui/overlay';
import { overflowAudit } from '../src/ui/overflow-audit';
import { store } from '../src/core/store';
import { setCaptionsProvider } from '../src/core/quips';
import { engine, PickEngine } from '../src/core/engine';
import { globalEventBus } from '../src/core/event-bus';
import { modeRegistry } from '../src/modes/registry';
import { getChoreoTimeScale, setChoreoTimeScale, resetChoreoTimeScale } from '../src/core/choreo';
import type { PickResult, PickMode } from '../src/core/types';

// ==========================================
// MOCK DOM CHO MÔI TRƯỜNG NODE.JS
// ==========================================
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
    overflowX: '',
    overflowY: '',
  };

  public scrollWidth: number = 100;
  public clientWidth: number = 100;
  public offsetWidth: number = 100;
  public offsetHeight: number = 40;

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
    super();
    this.tagName = tag.toUpperCase();
  }

  static [Symbol.hasInstance](instance: any) {
    return instance && typeof instance === 'object' && 'tagName' in instance;
  }

  private _value: string = '';
  get value(): string {
    if (this.tagName === 'TEXTAREA') {
      return this.textContent;
    }
    return this._value;
  }
  set value(v: string) {
    this._value = String(v);
    if (this.tagName === 'TEXTAREA') {
      this._textContent = String(v);
    }
  }

  get textContent(): string {
    if (this.childNodes.length > 0) {
      return this.childNodes
        .map((c) => (c instanceof MockElement ? c.textContent : (c as any).textContent))
        .filter(Boolean)
        .join(' ')
        .trim();
    }
    return this._textContent;
  }

  set textContent(v: string) {
    this._textContent = v;
  }

  getAttributeNames(): string[] {
    return Object.keys(this.attrs);
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    if (!html) return;

    const stack: MockElement[] = [this];
    const voidTags = new Set([
      'AREA', 'BASE', 'BR', 'COL', 'EMBED', 'HR', 'IMG', 'INPUT',
      'LINK', 'META', 'PARAM', 'SOURCE', 'TRACK', 'WBR',
      'CIRCLE', 'ELLIPSE', 'LINE', 'PATH', 'POLYGON', 'POLYLINE', 'RECT', 'STOP'
    ]);

    const tokenRegex = /<(\/?[a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(html)) !== null) {
      if (match[4]) {
        const text = match[4].trim();
        if (text) {
          const textNode = new MockNode();
          textNode.nodeType = 3;
          textNode.textContent = text;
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

          if (el.id === 'btn-result-pick-next') {
            el.textContent = 'Tiếp tục Space';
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
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event]!.filter((f) => f !== fn);
  }

  dispatchEvent(event: any) {
    const list = this.listeners[event.type] || [];
    list.forEach((f) => f(event));
    return true;
  }

  scrollIntoView() {}

  click() {
    const evt = {
      target: this,
      currentTarget: this,
      stopPropagation: () => {},
      preventDefault: () => {},
    };
    this.onclick?.(evt);
    this.listeners['click']?.forEach((fn) => fn(evt));
  }

  appendChild<T extends MockElement>(child: T): T {
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  }

  insertBefore<T extends MockElement>(newChild: T, refChild: MockElement | null): T {
    newChild.parentElement = this;
    newChild.parentNode = this;
    if (!refChild) {
      return this.appendChild(newChild);
    }
    const idx = this.children.indexOf(refChild);
    if (idx >= 0) {
      this.children.splice(idx, 0, newChild);
      this.childNodes.splice(idx, 0, newChild);
    } else {
      this.children.push(newChild);
      this.childNodes.push(newChild);
    }
    return newChild;
  }

  removeChild<T extends MockElement>(child: T): T {
    const idx = this.children.indexOf(child);
    if (idx >= 0) {
      this.children.splice(idx, 1);
      this.childNodes.splice(idx, 1);
      child.parentElement = null;
      child.parentNode = null;
    }
    return child;
  }

  remove() {
    this.parentElement?.removeChild(this);
  }

  contains(other: any): boolean {
    if (other === this) return true;
    for (const c of this.children) {
      if (c === other || c.contains(other)) return true;
    }
    return false;
  }

  closest(selector: string): MockElement | null {
    if (this.matches(selector)) return this;
    return this.parentElement?.closest(selector) ?? null;
  }

  matches(selector: string): boolean {
    selector = selector.trim();
    if (selector === '*') return true;
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return this.className.split(/\s+/).includes(cls);
    }
    const attrMatch = /^\[([a-zA-Z0-9_-]+)(?:=["']?([^"']*)["']?)?\]$/.exec(selector);
    if (attrMatch) {
      const attr = attrMatch[1]!;
      const val = attrMatch[2];
      if (val !== undefined) return this.getAttribute(attr) === val;
      return this.hasAttribute(attr);
    }
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }

  focus() {}

  getBoundingClientRect() {
    return {
      top: 100,
      bottom: 140,
      left: 100,
      right: 200,
      width: 100,
      height: 40,
      x: 100,
      y: 100,
      toJSON: () => {},
    };
  }

  querySelector(selector: string): MockElement | null {
    const parts = selector.trim().split(/\s+/);
    if (parts.length === 1) {
      return this.findElement((el) => el.matches(parts[0]!));
    }
    const parent = this.findElement((el) => el.matches(parts[0]!));
    if (parent) {
      return parent.querySelector(parts.slice(1).join(' '));
    }
    return null;
  }

  querySelectorAll(selector: string): MockElement[] {
    const parts = selector.trim().split(/\s+/);
    if (parts.length === 1) {
      const res: MockElement[] = [];
      this.collectElements((el) => el.matches(parts[0]!), res);
      return res;
    }
    const parents: MockElement[] = [];
    this.collectElements((el) => el.matches(parts[0]!), parents);
    const res: MockElement[] = [];
    for (const p of parents) {
      res.push(...p.querySelectorAll(parts.slice(1).join(' ')));
    }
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

  private collectElements(predicate: (el: MockElement) => boolean, acc: MockElement[]): void {
    for (const c of this.children) {
      if (predicate(c)) {
        acc.push(c);
      }
      c.collectElements(predicate, acc);
    }
  }
}

// Thiết lập Global Document & Window cho môi trường test Vitest
const windowListeners: Record<string, ((e: any) => void)[]> = {};
const mockDocument = {
  body: new MockElement('body'),
  createElement: (tag: string) => new MockElement(tag),
  getElementById: (id: string) => mockDocument.body.querySelector(`#${id}`),
  querySelectorAll: (sel: string) => mockDocument.body.querySelectorAll(sel),
  querySelector: (sel: string) => mockDocument.body.querySelector(sel),
  addEventListener: () => {},
  removeEventListener: () => {},
};

(globalThis as any).document = mockDocument;
(globalThis as any).window = {
  innerWidth: 1920,
  innerHeight: 1080,
  addEventListener: (event: string, fn: (e: any) => void) => {
    if (!windowListeners[event]) windowListeners[event] = [];
    windowListeners[event]!.push(fn);
  },
  removeEventListener: (event: string, fn: (e: any) => void) => {
    if (!windowListeners[event]) return;
    windowListeners[event] = windowListeners[event]!.filter((f) => f !== fn);
  },
  getComputedStyle: (el: any) => el.style || {},
  confirm: () => true,
  alert: () => {},
};
class MockDOMNode {
  static TEXT_NODE = 3;
  static ELEMENT_NODE = 1;
}
(globalThis as any).Node = MockDOMNode;
(globalThis as any).HTMLElement = MockElement;
(globalThis as any).Element = MockElement;
(globalThis as any).KeyboardEvent = class KeyboardEvent {
  public type: string;
  public key: string;
  public code: string;
  public repeat: boolean;
  constructor(type: string, init?: any) {
    this.type = type;
    this.key = init?.key || '';
    this.code = init?.code || '';
    this.repeat = init?.repeat || false;
  }
  preventDefault() {}
  stopPropagation() {}
  stopImmediatePropagation() {}
};
(globalThis as any).Event = class Event {
  public type: string;
  constructor(type: string) {
    this.type = type;
  }
};

const storageMap = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => storageMap.get(key) ?? null,
  setItem: (key: string, val: string) => {
    storageMap.set(key, String(val));
  },
  removeItem: (key: string) => {
    storageMap.delete(key);
  },
  clear: () => {
    storageMap.clear();
  },
  get length() {
    return storageMap.size;
  },
  key: (i: number) => Array.from(storageMap.keys())[i] ?? null,
};
(globalThis as any).localStorage = mockLocalStorage;

const testModes: PickMode[] = [
  { id: 'ufo', name: 'Đĩa Bay UFO', description: 'Hút người chơi lên trời', weight: 1, run: vi.fn() as any },
  { id: 'tsunami', name: 'Sóng Thần', description: 'Cuốn trôi người chơi', weight: 1, run: vi.fn() as any },
  { id: 'claw', name: 'Máy Gắp Thú', description: 'Gắp người chơi', weight: 1, run: vi.fn() as any },
  { id: 'pelican', name: 'Bồ Nông', description: 'Nuốt chửng người chơi', weight: 1, run: vi.fn() as any },
  { id: 'aura-dog', name: 'Cụ Chó Hào Quang', description: 'Phóng hào quang', weight: 1, run: vi.fn() as any },
];

describe('PHASE 3e — Giao diện UI & Tương Tác Toàn Diện', () => {
  let host: MockElement;

  beforeEach(() => {
    storageMap.clear();
    mockDocument.body.children = [];
    mockDocument.body.innerHTML = '';
    host = new MockElement('div');
    host.id = 'test-host';
    mockDocument.body.appendChild(host);

    testModes.forEach((m) => {
      modeRegistry.register(m);
      PickEngine.registerMode(m);
    });

    store.reviveAll();
    store.setIsRunning(false);
    resetChoreoTimeScale();
  });

  afterEach(() => {
    mockDocument.body.children = [];
    vi.restoreAllMocks();
  });

  describe('1. CustomDropdown & Hỗ trợ Lựa chọn Vô hiệu hóa (Disabled Options)', () => {
    it('render dropdown với trigger chuẩn và menu gắn vào document.body qua Portal khi mở', () => {
      const dd = new CustomDropdown({
        options: [
          { value: '1', label: '1 người' },
          { value: '2', label: '2 người' },
          { value: '5', label: '5 người' },
        ],
        selectedValue: '1',
      });
      host.appendChild(dd.root as any);

      expect(dd.menu.parentElement).toBeNull();

      dd.open();
      expect(dd.isOpen).toBe(true);
      expect(dd.menu.parentElement).toBe(mockDocument.body as any);

      dd.close();
      expect(dd.isOpen).toBe(false);
      expect(dd.menu.parentElement).toBeNull();

      dd.destroy();
    });

    it('tự động phát hiện va chạm mép dưới và mở bung lên trên (drop-up)', () => {
      const dd = new CustomDropdown({
        options: [
          { value: '1', label: '1 người' },
          { value: '2', label: '2 người' },
        ],
        selectedValue: '1',
      });
      host.appendChild(dd.root as any);

      vi.spyOn(dd.trigger, 'getBoundingClientRect').mockReturnValue({
        top: 800,
        bottom: 840,
        left: 100,
        right: 200,
        width: 100,
        height: 40,
        x: 100,
        y: 800,
        toJSON: () => {},
      });

      dd.open();
      expect(dd.menu.classList.contains('drop-up')).toBe(true);
      dd.destroy();
    });

    it('tùy chọn disabled: có class disabled, aria-disabled="true" và không thể chọn được', () => {
      let selected = 'surprise';
      const dd = new CustomDropdown({
        options: [
          { value: 'surprise', label: 'Bất ngờ' },
          { value: 'ufo', label: 'UFO (đang tắt)', disabled: true },
          { value: 'tsunami', label: 'Sóng Thần' },
        ],
        selectedValue: 'surprise',
        onChange: (v) => {
          selected = v;
        },
      });
      host.appendChild(dd.root as any);

      dd.open();
      const ufoItem = dd.menu.querySelector('[data-value="ufo"]');
      expect(ufoItem).not.toBeNull();
      expect(ufoItem?.classList.contains('disabled')).toBe(true);
      expect(ufoItem?.getAttribute('aria-disabled')).toBe('true');

      // Click vào option disabled -> không thay đổi giá trị
      (ufoItem as any)?.click();
      expect(selected).toBe('surprise');

      // Click vào option enabled -> chọn bình thường
      const tsunamiItem = dd.menu.querySelector('[data-value="tsunami"]');
      (tsunamiItem as any)?.click();
      expect(selected).toBe('tsunami');

      dd.destroy();
    });
  });

  describe('2. ResultModal Chống Tràn & Đóng Tự Động theo Event', () => {
    it('hiển thị popup kết quả chuẩn phong cách và đóng tự động khi nhận modal:result:close', () => {
      const modal = new ResultModal(host as any, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      const mockResult: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [{ id: 'p-1', name: 'Ngọc Lan', gender: 'nu', weight: 1, alive: true }],
        quips: { 'p-1': 'Bị hút rồi!' },
        timestamp: Date.now(),
      };

      modal.show(mockResult);
      expect(modal.isOpen).toBe(true);

      // Phát sự kiện modal:result:close -> Modal phải tự động đóng
      globalEventBus.emit('modal:result:close', undefined);
      expect(modal.isOpen).toBe(false);

      modal.destroy();
    });

    it('tôn trọng công tắc câu thoại captionsEnabled: khi tắt không hiển thị quip', () => {
      const modal = new ResultModal(host as any, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      const mockResult: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [{ id: 'p-1', name: 'Bảo Anh', gender: 'nu', weight: 1, alive: true }],
        quips: { 'p-1': 'Câu đùa châm biếm!' },
        timestamp: Date.now(),
      };

      setCaptionsProvider(() => true);
      modal.show(mockResult);
      expect(host.querySelector('.compact-victim-quip')).not.toBeNull();

      setCaptionsProvider(() => false);
      modal.show(mockResult);
      expect(host.querySelector('.compact-victim-quip')).toBeNull();

      setCaptionsProvider(() => true);
      modal.destroy();
    });
  });

  describe('3. SettingsModal Dạng Dọc (Vertical Radio-Cards & Mode Weights 0-10)', () => {
    it('KHÔNG CÒN bất kỳ thẻ <select> nào trong SettingsModal (toàn bộ dùng vertical radio-cards)', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const selects = host.querySelectorAll('select');
      expect(selects.length).toBe(0);

      modal.close();
    });

    it('chọn chế độ (Mode Selection) bằng danh sách radio-cards xếp dọc', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const cards = host.querySelectorAll('#group-mode-selection .radio-card');
      expect(cards.length).toBeGreaterThanOrEqual(2);

      // Card đầu tiên là Bất ngờ
      const surpriseCard = host.querySelector('[data-mode-val="surprise"]');
      expect(surpriseCard).not.toBeNull();

      modal.close();
    });

    it('hệ số chế độ (Mode Weights) từ 0 đến 10 bước 0.5: hệ số 0 hiển thị nhãn Tắt nổi bật và xám mờ hàng', () => {
      const modal = new SettingsModal(host as any);

      // Đặt UFO có weight = 0
      store.updateConfig({
        modeWeights: { ufo: 0, tsunami: 2, pelican: 1 },
      });

      modal.open();

      // Hàng UFO có class mode-disabled và badge-mode-off
      const ufoRow = host.querySelector('[data-mode-row="ufo"]');
      expect(ufoRow).not.toBeNull();
      expect(ufoRow?.classList.contains('mode-disabled')).toBe(true);

      const offBadge = ufoRow?.querySelector('.badge-mode-off');
      expect(offBadge).not.toBeNull();

      // Trong danh sách chọn mode thủ công, UFO hiển thị (đang tắt) và có class disabled
      const ufoCard = host.querySelector('[data-mode-val="ufo"]');
      expect(ufoCard?.classList.contains('disabled')).toBe(true);
      expect(ufoCard?.getAttribute('aria-disabled')).toBe('true');

      modal.close();
    });

    it('khi TẤT CẢ các mode có hệ số = 0: hiển thị cảnh báo thân thiện ngay trong cài đặt', () => {
      const modal = new SettingsModal(host as any);

      // Tắt tất cả mode
      const allZeroWeights: Record<string, number> = {};
      modeRegistry.getAll().forEach((m) => {
        allZeroWeights[m.id] = 0;
      });
      store.updateConfig({ modeWeights: allZeroWeights });

      modal.open();

      const warningAlert = host.querySelector('#alert-no-modes-enabled');
      expect(warningAlert).not.toBeNull();

      // Bấm nút "Bật tất cả = 1" -> cảnh báo biến mất
      const enableAllBtn = host.querySelector('#btn-modes-enable-all') as any;
      expect(enableAllBtn).not.toBeNull();
      enableAllBtn.click();

      const warningAfter = host.querySelector('#alert-no-modes-enabled');
      expect(warningAfter).toBeNull();

      modal.close();
    });

    it('cỡ hiển thị máy chiếu và mức độ kịch tính đều chọn bằng vertical radio-cards', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      // Result scale cards
      const projectorCard = host.querySelector('[data-scale-val="projector"]');
      expect(projectorCard).not.toBeNull();
      projectorCard?.click();
      expect(localStorage.getItem('ai_bi_hut_result_scale')).toBe('projector');

      // Drama level cards
      const caoCard = host.querySelector('[data-drama-val="cao"]');
      expect(caoCard).not.toBeNull();
      caoCard?.click();
      expect(store.getState().config.dramaLevel).toBe('cao');

      modal.close();
    });

    it('hệ số từng người chơi (Person.weight) nằm trong mục "Cài đặt nâng cao" thu gọn (details/accordion)', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const details = host.querySelector('#details-advanced-settings');
      expect(details).not.toBeNull();
      expect(details?.tagName.toLowerCase()).toBe('details');

      // Nút "Đặt tất cả = 1" trong phần nâng cao
      const resetOneBtn = host.querySelector('#btn-reset-persons-weight-one') as any;
      expect(resetOneBtn).not.toBeNull();

      modal.close();
    });

    it('cụm nút Sao lưu và Khôi phục dữ liệu JSON trong SettingsModal', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const exportBtn = host.querySelector('#btn-export-json');
      expect(exportBtn).not.toBeNull();

      const importInput = host.querySelector('#input-import-json');
      expect(importInput).not.toBeNull();

      modal.close();
    });
  });

  describe('4. Cổng Bắt Đầu Lượt Duy Nhất: engine.requestRound() & Khắc Phục Lỗi Nút Bốc', () => {
    let overlay: UIOverlay;

    beforeEach(() => {
      overlay = new UIOverlay(host as any);
      overlay.init();

      // Khởi tạo mode test hợp lệ
      store.updateConfig({
        modeSelection: 'surprise',
        modeWeights: { ufo: 1, tsunami: 1 },
      });
      store.reviveAll();
      store.setIsRunning(false);
    });

    afterEach(() => {
      overlay.destroy();
    });

    it('(a) Bấm nút Bốc ở thanh điều khiển dưới gọi engine.requestRound() và đóng ResultModal nếu đang mở', async () => {
      let resolveRound: (res: any) => void;
      const roundPromise = new Promise((resolve) => {
        resolveRound = resolve;
      });

      const reqSpy = vi.spyOn(engine, 'requestRound').mockImplementation(async () => {
        globalEventBus.emit('modal:result:close', undefined);
        return roundPromise as any;
      });

      // Mở ResultModal giả định trước
      (overlay as any).resultModal.isOpen = true;
      expect((overlay as any).resultModal.isOpen).toBe(true);

      // Bấm nút Bốc ở thanh dưới
      const pickBtn = host.querySelector('#btn-pick-action') as any;
      expect(pickBtn).not.toBeNull();
      pickBtn.click();
      await new Promise((r) => setTimeout(r, 0));

      // Kiểm tra requestRound được gọi
      expect(reqSpy).toHaveBeenCalled();
      // ResultModal phải bị đóng tự động khi lượt bốc bắt đầu
      expect((overlay as any).resultModal.isOpen).toBe(false);

      // Cho round kết thúc
      resolveRound!(null);
      await new Promise((r) => setTimeout(r, 0));

      reqSpy.mockRestore();
    });

    it('(b) Bấm nút Tiếp tục trong ResultModal gọi engine.requestRound()', async () => {
      const reqSpy = vi.spyOn(engine, 'requestRound').mockResolvedValue(null);

      // Gọi onPickNext từ ResultModal callbacks
      await (overlay as any).resultModal.callbacks.onPickNext();

      expect(reqSpy).toHaveBeenCalled();
      reqSpy.mockRestore();
    });

    it('(c) Phím Space khi không mở modal nào gọi engine.requestRound()', async () => {
      const reqSpy = vi.spyOn(engine, 'requestRound').mockResolvedValue(null);

      const spaceEvent = new (globalThis as any).KeyboardEvent('keydown', {
        code: 'Space',
        key: ' ',
      });

      const listener = (overlay as any).keydownListener;
      listener(spaceEvent);
      await new Promise((r) => setTimeout(r, 0));

      expect(reqSpy).toHaveBeenCalled();
      reqSpy.mockRestore();
    });

    it('(d) Khi tất cả mode có hệ số = 0: nút Bốc bị disabled kèm thông báo và không thể kích hoạt lượt', async () => {
      const reqSpy = vi.spyOn(engine, 'requestRound');

      // Tắt tất cả mode
      const allZero: Record<string, number> = {};
      modeRegistry.getAll().forEach((m) => {
        allZero[m.id] = 0;
      });
      store.updateConfig({ modeWeights: allZero });

      const pickBtn = host.querySelector('#btn-pick-action') as any;
      expect(pickBtn.hasAttribute('disabled')).toBe(true);
      expect(pickBtn.getAttribute('title')).toContain('Tất cả chế độ đều đang tắt');

      // Thử click nút Bốc -> không gọi requestRound
      pickBtn.click();
      expect(reqSpy).not.toHaveBeenCalled();

      reqSpy.mockRestore();
    });

    it('(e) Re-entrancy Guard: Không thể kích hoạt 2 lượt cùng lúc khi isRunning === true', async () => {
      store.setIsRunning(true);
      const reqSpy = vi.spyOn(engine, 'requestRound');

      await overlay.handlePick();

      // Do isRunning === true, handlePick trở về ngay lập tức
      expect(reqSpy).not.toHaveBeenCalled();

      reqSpy.mockRestore();
    });
  });

  describe('5. Điều Tra Tốc Độ Tăng & Chỉ Báo Debug (choreo.timeScale)', () => {
    let overlay: UIOverlay;

    beforeEach(() => {
      overlay = new UIOverlay(host as any);
      overlay.init();
    });

    afterEach(() => {
      overlay.destroy();
    });

    it('chỉ báo tốc độ hiển thị "Tốc độ: 1x" và nút "Đặt lại 1x" khôi phục về 1.0x', () => {
      // Giả lập tốc độ bị đổi thành 2.5x
      setChoreoTimeScale(2.5);
      expect(getChoreoTimeScale()).toBe(2.5);

      (overlay as any).render();

      const speedIndicator = host.querySelector('#debug-speed-indicator');
      expect(speedIndicator).not.toBeNull();
      expect(speedIndicator?.textContent).toContain('2.5x');

      // Bấm nút Đặt lại 1x
      const resetBtn = host.querySelector('#btn-reset-choreo-speed') as any;
      expect(resetBtn).not.toBeNull();
      resetBtn.click();

      // Tốc độ đã trở về 1.0x
      expect(getChoreoTimeScale()).toBe(1.0);
    });
  });

  describe('6. Xuất / Nhập Dữ Liệu JSON (Sao Lưu & Khôi Phục)', () => {
    it('store.exportToJSON xuất dữ liệu hợp lệ và importFromJSON khôi phục chuẩn xác', async () => {
      const json = await store.exportToJSON();
      expect(json).toContain('Ai Bị Hút?');
      expect(json).toContain('lists');

      const res = await store.importFromJSON(json, { mode: 'overwrite' });
      expect(res.success).toBe(true);
      expect(res.importedPersonsCount).toBeGreaterThan(0);
    });
  });

  describe('7. Anti-Overflow Audit (window.__overflowAudit)', () => {
    it('giao diện SettingsModal dạng dọc không có cảnh báo tràn', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const issues = overflowAudit(host as any);
      expect(issues.length).toBe(0);

      modal.close();
    });

    it('giao diện Overlay chính không có cảnh báo tràn', () => {
      const overlay = new UIOverlay(host as any);
      overlay.init();

      const issues = overflowAudit(host as any);
      expect(issues.length).toBe(0);

      overlay.destroy();
    });
  });
});
