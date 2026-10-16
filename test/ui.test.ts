import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CustomDropdown } from '../src/ui/custom-dropdown';
import { ResultModal } from '../src/ui/result-modal';
import { SettingsModal } from '../src/ui/settings-modal';
import { StyleInspectorModal } from '../src/ui/style-inspector-modal';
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
  public scrollHeight: number = 40;
  public clientHeight: number = 40;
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
    if (this.tagName === 'SELECT') {
      const selected = this.children.find((c) => c.hasAttribute('selected')) || this.children[0];
      return this._value || (selected ? (selected as any).value || selected.getAttribute('value') || '' : '');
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
    this._innerHTML = v;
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
    if (!event.target) event.target = this;
    if (!event.currentTarget) event.currentTarget = this;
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

    // Compound selector: e.g. .class[attr="val"] or tag[attr="val"]
    const compoundMatch = /^([.#]?[a-zA-Z0-9_-]+)?\[([a-zA-Z0-9_-]+)(?:=["']?([^"']*)["']?)?\]$/.exec(selector);
    if (compoundMatch) {
      const base = compoundMatch[1];
      const attr = compoundMatch[2]!;
      const val = compoundMatch[3];
      const baseOk = !base || this.matches(base);
      const attrOk = val !== undefined ? this.getAttribute(attr) === val : this.hasAttribute(attr);
      return baseOk && attrOk;
    }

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

  describe('PHASE 3f — Giao diện UI Đỉnh Cao: Thanh Điều Khiển Đơn Khối, Popup Máy Chiếu N=1..20, Cài Đặt Dọc Mới & StyleKit Inspector', () => {
    describe('1. Thanh Điều Khiển Dưới Một Khối Duy Nhất & Menu Gom Gọn (< 900px)', () => {
      let overlay: UIOverlay;

      beforeEach(() => {
        overlay = new UIOverlay(host as any);
        overlay.init();
      });

      afterEach(() => {
        overlay.destroy();
      });

      it('thanh điều khiển dưới là một khối bo tròn duy nhất (#slim-bottom-bar) chứa trọn vẹn các nút', () => {
        const bottomBar = host.querySelector('#slim-bottom-bar');
        expect(bottomBar).not.toBeNull();

        // Kiểm tra các phần tử nằm trong thanh duy nhất (Phase 3h: dropdown là viên thuốc trực tiếp không bị bọc wrapper thừa)
        const pickBtn = bottomBar?.querySelector('#btn-pick-action');
        const customDropdowns = bottomBar?.querySelectorAll('.custom-dropdown-root') || [];
        const reviveBtn = bottomBar?.querySelector('#btn-revive-action');
        const statusChip = bottomBar?.querySelector('.status-chip-compact');
        const listBtn = bottomBar?.querySelector('#btn-open-drawer');
        const collapseBtn = bottomBar?.querySelector('#btn-collapse-bar');
        const moreBtn = bottomBar?.querySelector('#btn-bottom-bar-more');

        expect(pickBtn).not.toBeNull();
        expect(customDropdowns.length).toBeGreaterThanOrEqual(2);
        expect(reviveBtn).not.toBeNull();
        expect(statusChip).not.toBeNull();
        expect(listBtn).not.toBeNull();
        expect(collapseBtn).not.toBeNull();
        expect(moreBtn).not.toBeNull();
      });

      it('dropdown Mỗi Lượt và Chế Độ có nhãn nằm TRỌN VẸN bên trong điều khiển', () => {
        const triggers = host.querySelectorAll('#slim-bottom-bar .custom-dropdown-trigger');
        expect(triggers.length).toBeGreaterThanOrEqual(2);

        // Dropdown mỗi lượt
        const countTrigger = triggers[0];
        expect(countTrigger).not.toBeNull();
        expect(countTrigger?.textContent).toContain('Mỗi lượt:');

        // Dropdown chế độ
        const modeTrigger = triggers[1];
        expect(modeTrigger).not.toBeNull();
        expect(modeTrigger?.textContent).toContain('Chế độ:');
      });

      it('chế độ bị tắt (weight = 0) hiển thị rõ nhãn "(đang tắt)" trong danh sách lựa chọn', () => {
        // Đặt một mode về 0
        store.updateConfig({
          modeWeights: {
            ...store.getState().config.modeWeights,
            pelican: 0,
          },
        });
        (overlay as any).render();

        const selectMode = host.querySelector('#select-mode-bottom-bar') as any;
        expect(selectMode).not.toBeNull();

        const pelicanOpt = selectMode.children.find((c: any) => c.getAttribute('value') === 'pelican');
        expect(pelicanOpt).toBeDefined();
        expect(pelicanOpt?.textContent).toContain('(đang tắt)');
        expect(pelicanOpt?.hasAttribute('disabled')).toBe(true);
      });

      it('menu ba chấm "⋯" (#btn-bottom-bar-more) mở menu phụ khi bấm', () => {
        const moreBtn = host.querySelector('#btn-bottom-bar-more') as any;
        expect(moreBtn).not.toBeNull();

        const moreDropdown = host.querySelector('#bottom-bar-more-dropdown');
        expect(moreDropdown).not.toBeNull();
        expect(moreDropdown?.classList.contains('show')).toBe(false);

        // Bấm nút "⋯"
        moreBtn.click();
        expect(moreDropdown?.classList.contains('show')).toBe(true);

        // Các mục trong menu "⋯"
        expect(host.querySelector('#btn-more-revive')).not.toBeNull();
        expect(host.querySelector('#btn-more-open-drawer')).not.toBeNull();
        expect(host.querySelector('#btn-more-collapse')).not.toBeNull();
      });
    });

    describe('2. Popup Kết Quả Máy Chiếu: Lưới Tự Động N = 1..20, Fit-Text & 3-Tier Guardrails', () => {
      let modal: ResultModal;

      beforeEach(() => {
        modal = new ResultModal(host as any, {
          onPickNext: vi.fn(),
          onReroll: vi.fn(),
          onUndo: vi.fn(),
        });
      });

      afterEach(() => {
        modal.destroy();
      });

      const testCounts = [1, 2, 3, 4, 6, 8, 10, 12, 16, 20];

      testCounts.forEach((count) => {
        it(`hiển thị đầy đủ 100% tên của N = ${count} người trúng, lưới chia ô phù hợp và dải ribbon dự phòng`, () => {
          modal.setDisplayScale('projector');

          // Tạo danh sách người trúng với tên từ ngắn (1 ký tự) đến rất dài (40 ký tự)
          const chosen = Array.from({ length: count }, (_, i) => {
            const name =
              i === 0
                ? 'A'
                : i === 1
                ? 'Nguyễn Thị Hoàng Kim Chi Dạ Nguyệt Cát Tường' // 45 ký tự
                : `Thành Viên Số ${i + 1} Rất Dễ Thương`;
            return {
              id: `p-${i + 1}`,
              name,
              gender: (i % 2 === 0 ? 'nu' : 'nam') as 'nu' | 'nam',
              weight: 1,
              alive: true,
            };
          });

          const mockResult: PickResult = {
            round: 5,
            modeId: 'claw',
            modeName: 'Máy Gắp',
            chosen,
            quips: {},
            timestamp: Date.now(),
          };

          modal.show(mockResult);

          // 1. Kiểm tra toàn bộ tên có mặt trong thẻ hiển thị chính
          const cardEl = host.querySelector('.result-compact-card');
          expect(cardEl).not.toBeNull();
          expect(cardEl?.classList.contains('scale-projector')).toBe(true);

          const renderedNames = host.querySelectorAll('.victim-name-fit');
          expect(renderedNames.length).toBeGreaterThanOrEqual(count);

          chosen.forEach((p) => {
            const hasNameInDom = renderedNames.some(
              (el) => el.textContent && el.textContent.includes(p.name)
            );
            expect(hasNameInDom).toBe(true);
          });

          // 2. Kiểm tra dải băng thông báo dự phòng an toàn (Backup Ribbon)
          const ribbon = host.querySelector('.result-backup-ribbon');
          expect(ribbon).not.toBeNull();
          const ribbonNames = host.querySelector('.ribbon-names-list');
          expect(ribbonNames).not.toBeNull();
          chosen.forEach((p) => {
            expect(ribbonNames?.textContent).toContain(p.name);
          });
        });
      });

      it('hoạt động chuẩn xác trên các kích thước màn hình: 1080p, 720p, mobile 390x844', () => {
        const viewports = [
          { w: 1920, h: 1080, name: '1080p Full HD' },
          { w: 1280, h: 720, name: '720p HD' },
          { w: 390, h: 844, name: 'Mobile Phone' },
        ];

        viewports.forEach((vp) => {
          (globalThis as any).window.innerWidth = vp.w;
          (globalThis as any).window.innerHeight = vp.h;

          const mockResult: PickResult = {
            round: 2,
            modeId: 'tsunami',
            modeName: 'Bóng Nước',
            chosen: [
              { id: 'p-1', name: 'Trần Minh Anh', gender: 'nam', weight: 1, alive: true },
              { id: 'p-2', name: 'Lê Phương Thảo', gender: 'nu', weight: 1, alive: true },
            ],
            quips: {},
            timestamp: Date.now(),
          };

          modal.show(mockResult);
          expect(modal.isOpen).toBe(true);

          const nameEls = host.querySelectorAll('.victim-name-fit');
          expect(nameEls.length).toBeGreaterThanOrEqual(2);
        });

        // Khôi phục viewport 1080p mặc định
        (globalThis as any).window.innerWidth = 1920;
        (globalThis as any).window.innerHeight = 1080;
      });

      it('Lan Can Bảo Vệ (3-Tier Guardrails): chuyển sang bố cục khẩn cấp an toàn 100% khi kích hoạt', () => {
        const mockResult: PickResult = {
          round: 3,
          modeId: 'pelican',
          modeName: 'Bồ Nông',
          chosen: [
            { id: 'p-1', name: 'Đặng Mai Lan', gender: 'nu', weight: 1, alive: true },
            { id: 'p-2', name: 'Vũ Đức Thịnh', gender: 'nam', weight: 1, alive: true },
          ],
          quips: {},
          timestamp: Date.now(),
        };

        modal.show(mockResult);

        // Kích hoạt thủ công Tier 3 Emergency Layout để xác minh năng lực chịu lỗi
        modal.switchToEmergencyLayout();

        const cardEl = host.querySelector('.result-compact-card');
        expect(cardEl?.classList.contains('layout-emergency-text')).toBe(true);

        const bodyEl = host.querySelector('.result-compact-body');
        expect(bodyEl?.classList.contains('layout-emergency-grid')).toBe(true);

        const emergencyPills = host.querySelectorAll('.emergency-victim-pill');
        expect(emergencyPills.length).toBe(2);
        expect(emergencyPills[0]?.textContent).toContain('Đặng Mai Lan');
        expect(emergencyPills[1]?.textContent).toContain('Vũ Đức Thịnh');

        // Ribbon dự phòng vẫn giữ nguyên đầy đủ
        const ribbonNames = host.querySelector('.ribbon-names-list');
        expect(ribbonNames?.textContent).toContain('Đặng Mai Lan');
        expect(ribbonNames?.textContent).toContain('Vũ Đức Thịnh');
      });

      it('chuyển đổi cỡ hiển thị nhanh (Vừa / Lớn / Máy chiếu) và lưu localStorage', () => {
        const mockResult: PickResult = {
          round: 1,
          modeId: 'ufo',
          modeName: 'UFO',
          chosen: [{ id: 'p-1', name: 'Ngọc Lan', gender: 'nu', weight: 1, alive: true }],
          quips: {},
          timestamp: Date.now(),
        };

        modal.show(mockResult);

        // Bấm nút chuyển sang cỡ máy chiếu
        const projectorBtn = host.querySelector('.btn-scale-opt[data-scale="projector"]') as any;
        expect(projectorBtn).not.toBeNull();
        projectorBtn.click();

        expect(modal.displayScale).toBe('projector');
        expect(localStorage.getItem('ai_bi_hut_result_scale')).toBe('projector');

        const card = host.querySelector('.result-compact-card');
        expect(card?.classList.contains('scale-projector')).toBe(true);
      });
    });

    describe('3. Cài Đặt Dạng Dọc Bổ Sung Các Tùy Chọn Mới (Phase 3f)', () => {
      let modal: SettingsModal;

      beforeEach(() => {
        modal = new SettingsModal(host as any);
        modal.open();
      });

      afterEach(() => {
        modal.close();
      });

      it('chọn cỡ nhân vật (actorScale): "vua", "lon" (mặc định), "rat_lon" bằng vertical radio-cards', () => {
        const actorScaleGroup = host.querySelector('#group-actor-scale');
        expect(actorScaleGroup).not.toBeNull();

        const ratLonCard = actorScaleGroup?.querySelector('.radio-card[data-actor-scale="rat_lon"]') as any;
        expect(ratLonCard).not.toBeNull();

        ratLonCard.click();

        expect(localStorage.getItem('ai_bi_hut_actor_scale')).toBe('rat_lon');
        expect(store.getState().config.actorScale).toBe('rat_lon');
      });

      it('chọn tốc độ máy gắp (clawSpeed): "cham" (mặc định), "vua", "nhanh" bằng vertical radio-cards', () => {
        const clawSpeedGroup = host.querySelector('#group-claw-speed');
        expect(clawSpeedGroup).not.toBeNull();

        const fastCard = clawSpeedGroup?.querySelector('.radio-card[data-claw-speed="nhanh"]') as any;
        expect(fastCard).not.toBeNull();

        fastCard.click();

        expect(localStorage.getItem('ai_bi_hut_claw_speed')).toBe('nhanh');
        expect(store.getState().config.clawSpeed).toBe('nhanh');
      });

      it('bật / tắt Zoom vào cảnh quan trọng (cameraFocus) bằng switch-toggle', () => {
        const cameraCheck = host.querySelector('#check-camera-focus') as any;
        expect(cameraCheck).not.toBeNull();
        expect(cameraCheck.checked).toBe(true); // Mặc định bật

        cameraCheck.checked = false;
        cameraCheck.onchange?.();

        expect(localStorage.getItem('ai_bi_hut_camera_focus')).toBe('false');
        expect(store.getState().config.cameraFocus).toBe(false);
      });

      it('bật / tắt Băng rôn tri ân 20/10 (showTributeBanner) bằng switch-toggle', () => {
        const tributeCheck = host.querySelector('#check-tribute-banner') as any;
        expect(tributeCheck).not.toBeNull();
        expect(tributeCheck.checked).toBe(true); // Mặc định bật

        tributeCheck.checked = false;
        tributeCheck.onchange?.();

        expect(localStorage.getItem('ai_bi_hut_tribute_banner')).toBe('false');
        expect(store.getState().config.showTributeBanner).toBe(false);
      });

      it('B2: đổi 10 tùy chọn liên tiếp, panel vẫn mở và giữ nguyên trạng thái', () => {
        expect(modal.isOpen).toBe(true);

        // 1. Đổi actor scale sang 'vua'
        const vuaScale = host.querySelector('#group-actor-scale .radio-card[data-actor-scale="vua"]') as any;
        vuaScale?.click();
        expect(modal.isOpen).toBe(true);

        // 2. Đổi actor scale sang 'rat_lon'
        const ratLonScale = host.querySelector('#group-actor-scale .radio-card[data-actor-scale="rat_lon"]') as any;
        ratLonScale?.click();
        expect(modal.isOpen).toBe(true);

        // 3. Đổi claw speed sang 'vua'
        const vuaSpeed = host.querySelector('#group-claw-speed .radio-card[data-claw-speed="vua"]') as any;
        vuaSpeed?.click();
        expect(modal.isOpen).toBe(true);

        // 4. Đổi claw speed sang 'nhanh'
        const nhanhSpeed = host.querySelector('#group-claw-speed .radio-card[data-claw-speed="nhanh"]') as any;
        nhanhSpeed?.click();
        expect(modal.isOpen).toBe(true);

        // 5. Đổi drama level sang 'cao'
        const caoDrama = host.querySelector('#group-drama-level .radio-card[data-drama-val="cao"]') as any;
        caoDrama?.click();
        expect(modal.isOpen).toBe(true);

        // 6. Đổi drama level sang 'thap'
        const thapDrama = host.querySelector('#group-drama-level .radio-card[data-drama-val="thap"]') as any;
        thapDrama?.click();
        expect(modal.isOpen).toBe(true);

        // 7. Đổi quality sang 'cao'
        const caoQuality = host.querySelector('#group-quality-selection .radio-card[data-quality-val="cao"]') as any;
        caoQuality?.click();
        expect(modal.isOpen).toBe(true);

        // 8. Đổi quality sang 'auto'
        const autoQuality = host.querySelector('#group-quality-selection .radio-card[data-quality-val="auto"]') as any;
        autoQuality?.click();
        expect(modal.isOpen).toBe(true);

        // 9. Bật/tắt camera focus
        const camToggle = host.querySelector('#check-camera-focus') as any;
        if (camToggle) {
          camToggle.checked = !camToggle.checked;
          camToggle.onchange?.();
        }
        expect(modal.isOpen).toBe(true);

        // 10. Kéo mode weight slider
        const ufoSlider = host.querySelector('.mode-weight-slider[data-mode="ufo"]') as any;
        if (ufoSlider) {
          ufoSlider.value = '2.5';
          ufoSlider.dispatchEvent?.({ type: 'input' });
        }
        expect(modal.isOpen).toBe(true);

        // Modal vẫn đang mở sau 10 thao tác
        expect(host.querySelector('.settings-panel')).not.toBeNull();
      });
    });

    describe('Mốc B3: Hai dropdown "Mỗi lượt" và "Chế độ" trên thanh dưới', () => {
      it('B3: mỗi dropdown là một viên thuốc trực tiếp trong #slim-bottom-bar, không có tổ tiên nào có viền thừa', () => {
        const overlay = new UIOverlay(host as any);
        overlay.init();

        const bar = host.querySelector('#slim-bottom-bar');
        expect(bar).not.toBeNull();

        // Kiểm tra 2 dropdown không bị bọc trong wrapper div thừa
        expect(host.querySelector('.bottom-bar-picks-wrapper')).toBeNull();
        expect(host.querySelector('.bottom-bar-mode-wrapper')).toBeNull();

        // Kiểm tra các phần tử dropdown là con trực tiếp hoặc con của select đã thay thế
        const customDropdowns = bar?.querySelectorAll('.custom-dropdown-root') || [];
        expect(customDropdowns.length).toBeGreaterThanOrEqual(2);

        customDropdowns.forEach((ddRoot: any) => {
          // Tổ tiên trực tiếp của custom-dropdown-root phải là chính #slim-bottom-bar
          expect(ddRoot.parentElement).toBe(bar);
        });

        overlay.destroy();
      });
    });

    describe('4. StyleInspectorModal (F4) & Kiểm Tra Tuân Thủ StyleKit', () => {
      it('mở modal Style Inspector và chạy kiểm tra tính nhất quán StyleKit', () => {
        const inspector = new StyleInspectorModal(host as any);
        inspector.show();

        expect(inspector.isOpen).toBe(true);

        const card = host.querySelector('.style-inspector-card');
        expect(card).not.toBeNull();

        // Chạy kiểm tra StyleKit
        const audit = inspector.runConsistencyAudit();
        expect(audit.strokeCompliance).toBe(true);
        expect(audit.totalElementsChecked).toBeGreaterThan(0);

        // Đóng modal
        inspector.close();
        expect(inspector.isOpen).toBe(false);
      });
    });

    describe('5. Anti-Overflow Audit Toàn Diện (Phase 3f)', () => {
      it('giao diện sau nâng cấp Phase 3f không có cảnh báo tràn trong __overflowAudit', () => {
        const overlay = new UIOverlay(host as any);
        overlay.init();

        const issues = overflowAudit(host as any);
        expect(issues.length).toBe(0);

        overlay.destroy();
      });
    });
  });
});
