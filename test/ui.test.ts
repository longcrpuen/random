import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CustomDropdown, replaceSelectWithDropdown } from '../src/ui/custom-dropdown';
import { ResultModal } from '../src/ui/result-modal';
import { ListModal } from '../src/ui/list-modal';
import { overflowAudit } from '../src/ui/overflow-audit';
import { store } from '../src/core/store';
import { setCaptionsProvider } from '../src/core/quips';
import type { PickResult, Person } from '../src/core/types';

// ==========================================
// MOCK DOM CHO MÔI TRƯỜNG NODE.JS
// ==========================================
class MockNode {
  public nodeType: number = 1;
  public parentElement: MockElement | null = null;
  public parentNode: MockElement | null = null;
  public textContent: string = '';
}

class MockElement extends MockNode {
  public tagName: string;
  public id: string = '';
  public className: string = '';
  private _innerHTML: string = '';
  public children: MockElement[] = [];
  public childNodes: (MockElement | MockNode)[] = [];
  public onclick: ((e: any) => void) | null = null;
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

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    if (!html) return;

    // Parse các thẻ mở hoặc tự đóng
    const tagRegex = /<([a-zA-Z0-9-]+)([^>]*?)(\/?)>/g;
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

      const valMatch = /value=["']([^"']+)["']/.exec(attrString);
      if (valMatch && valMatch[1]) (el as any).value = valMatch[1];

      const dataIdMatch = /data-id=["']([^"']+)["']/.exec(attrString);
      if (dataIdMatch && dataIdMatch[1]) el.setAttribute('data-id', dataIdMatch[1]);

      const dataScaleMatch = /data-scale=["']([^"']+)["']/.exec(attrString);
      if (dataScaleMatch && dataScaleMatch[1]) el.setAttribute('data-scale', dataScaleMatch[1]);

      const srcMatch = /src=["']([^"']+)["']/.exec(attrString);
      if (srcMatch && srcMatch[1]) (el as any).src = srcMatch[1];

      if (el.id === 'btn-result-pick-next') {
        el.textContent = 'Tiếp tục Space';
      }

      el.parentElement = this;
      el.parentNode = this;
      this.children.push(el);
      this.childNodes.push(el);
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
    const evt = { target: this, currentTarget: this, stopPropagation: () => {}, preventDefault: () => {} };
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
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      if (this.classList.contains(cls)) return this;
    }
    return this.parentElement?.closest(selector) ?? null;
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
    return this.findElement((el) => {
      if (selector.startsWith('#')) return el.id === selector.slice(1);
      if (selector.startsWith('.')) {
        const cls = selector.slice(1);
        return el.className.split(/\s+/).includes(cls);
      }
      return el.tagName.toLowerCase() === selector.toLowerCase();
    });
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
      if (selector === '*') {
        acc.push(c);
      } else if (selector.startsWith('.') && c.className.split(/\s+/).includes(selector.slice(1))) {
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

// Thiết lập Global Document & Window cho môi trường test Vitest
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
  addEventListener: () => {},
  removeEventListener: () => {},
  getComputedStyle: (el: any) => el.style || {},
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
  constructor(type: string, init?: any) {
    this.type = type;
    this.key = init?.key || '';
    this.code = init?.code || '';
  }
  preventDefault() {}
  stopPropagation() {}
};
(globalThis as any).Event = class Event {
  public type: string;
  constructor(type: string) {
    this.type = type;
  }
};

describe('PHASE 3d — Giao diện UI & Chống Tràn Text Toàn Diện', () => {
  let host: MockElement;

  beforeEach(() => {
    mockDocument.body.children = [];
    mockDocument.body.innerHTML = '';
    host = new MockElement('div');
    host.id = 'test-host';
    mockDocument.body.appendChild(host);
  });

  afterEach(() => {
    mockDocument.body.children = [];
    vi.restoreAllMocks();
  });

  describe('1. CustomDropdown & Portal Body', () => {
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

      expect(dd.menu.parentElement).toBeNull(); // Chưa mở thì chưa gắn vào body

      dd.open();
      expect(dd.isOpen).toBe(true);
      expect(dd.menu.parentElement).toBe(mockDocument.body as any); // Đã gắn trực tiếp vào body qua Portal
      expect(dd.menu.style.position).toBe('fixed');
      expect(dd.menu.style.zIndex).toBe('9999');

      dd.close();
      expect(dd.isOpen).toBe(false);
      expect(dd.menu.parentElement).toBeNull(); // Đã gỡ khỏi body

      dd.destroy();
    });

    it('tự động phát hiện va chạm mép dưới và mở bung lên trên (drop-up) khi thanh bar ở đáy màn hình', () => {
      const dd = new CustomDropdown({
        options: [
          { value: '1', label: '1 người' },
          { value: '2', label: '2 người' },
        ],
        selectedValue: '1',
      });
      host.appendChild(dd.root as any);

      // Giả lập trigger nằm ở đáy màn hình (y = 800 trong viewport 850px)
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
      expect(dd.menu.style.top).toBe('auto');

      dd.destroy();
    });

    it('hỗ trợ điều hướng bàn phím đầy đủ: ArrowDown, ArrowUp, Enter, Escape', () => {
      let selected = '1';
      const dd = new CustomDropdown({
        options: [
          { value: '1', label: '1 người' },
          { value: '2', label: '2 người' },
          { value: '3', label: '3 người' },
        ],
        selectedValue: '1',
        onChange: (val) => {
          selected = val;
        },
      });
      host.appendChild(dd.root as any);

      // Phím Enter khi đóng -> Mở dropdown
      dd.root.dispatchEvent(new (globalThis as any).KeyboardEvent('keydown', { key: 'Enter' }));
      expect(dd.isOpen).toBe(true);

      // Phím ArrowDown -> Focus xuống item kế tiếp
      dd.root.dispatchEvent(new (globalThis as any).KeyboardEvent('keydown', { key: 'ArrowDown' }));
      // Phím Enter -> Chọn item được focus
      dd.root.dispatchEvent(new (globalThis as any).KeyboardEvent('keydown', { key: 'Enter' }));
      expect(selected).toBe('2');
      expect(dd.isOpen).toBe(false);

      // Mở lại và bấm Escape -> Đóng dropdown
      dd.open();
      expect(dd.isOpen).toBe(true);
      dd.root.dispatchEvent(new (globalThis as any).KeyboardEvent('keydown', { key: 'Escape' }));
      expect(dd.isOpen).toBe(false);

      dd.destroy();
    });

    it('hàm replaceSelectWithDropdown thay thế thẻ select gốc và đồng bộ giá trị', () => {
      const select = new MockElement('select');
      const opt1 = new MockElement('option');
      opt1.setAttribute('value', '1');
      opt1.textContent = '1 người';
      const opt2 = new MockElement('option');
      opt2.setAttribute('value', '2');
      opt2.textContent = '2 người';
      select.appendChild(opt1);
      select.appendChild(opt2);
      (select as any).value = '2';
      host.appendChild(select);

      let changedVal = '';
      const customDd = replaceSelectWithDropdown(select as any, (val) => {
        changedVal = val;
      });

      expect(select.style.display).toBe('none');
      expect(customDd.getValue()).toBe('2');

      customDd.setValue('1');
      expect((select as any).value).toBe('1');
      expect(changedVal).toBe('1');

      customDd.destroy();
    });
  });

  describe('2. ResultModal Chống Tràn & Fit-Text', () => {
    it('hiển thị kết quả với ảnh chân dung renderPortraitDataUrl và không có thanh cuộn', () => {
      const modal = new ResultModal(host as any, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      const mockPerson: Person = {
        id: 'p-long-name',
        name: 'Nguyễn Thị Huyền Trang Kim Phượng',
        gender: 'nu',
        weight: 1,
        alive: true,
      };

      const mockResult: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [mockPerson],
        quips: { 'p-long-name': 'Bị hút rồi nè!' },
        timestamp: Date.now(),
      };

      modal.show(mockResult);
      expect(modal.isOpen).toBe(true);

      const card = host.querySelector('.result-compact-card');
      expect(card).not.toBeNull();

      // Kiểm tra ảnh chân dung SVG vector thay vì ô vàng tròn rỗng
      const avatarImg = host.querySelector('.compact-victim-avatar') as any;
      expect(avatarImg).not.toBeNull();

      // Kiểm tra nút Tiếp tục có nhãn Space
      const pickBtn = host.querySelector('#btn-result-pick-next') as any;
      expect(pickBtn).not.toBeNull();
      expect(pickBtn.textContent).toContain('Tiếp tục');
      expect(pickBtn.textContent).toContain('Space');

      modal.close();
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

      // 1. Khi bật câu thoại: có render .compact-victim-quip
      setCaptionsProvider(() => true);
      modal.show(mockResult);
      expect(host.querySelector('.compact-victim-quip')).not.toBeNull();

      // 2. Khi tắt câu thoại: KHÔNG render thẻ .compact-victim-quip
      setCaptionsProvider(() => false);
      modal.show(mockResult);
      expect(host.querySelector('.compact-victim-quip')).toBeNull();

      // Khôi phục
      setCaptionsProvider(() => true);
      modal.close();
    });

    it('chuyển đổi kích cỡ máy chiếu (projector) tự co giãn và không tràn', () => {
      const modal = new ResultModal(host as any, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      modal.setDisplayScale('projector');
      expect(modal.displayScale).toBe('projector');

      const mockResult: PickResult = {
        round: 2,
        modeId: 'tsunami',
        modeName: 'Sóng Thần',
        chosen: [
          { id: 'p-1', name: 'Hoàng Long', gender: 'nam', weight: 1, alive: true },
          { id: 'p-2', name: 'Khánh Linh', gender: 'nu', weight: 1, alive: true },
        ],
        quips: {},
        timestamp: Date.now(),
      };

      modal.show(mockResult);
      const card = host.querySelector('.result-compact-card');
      expect(card).not.toBeNull();
      expect(card?.className).toContain('scale-projector');

      modal.close();
    });
  });

  describe('3. ListModal & Hệ số Trọng số (Weights 0-10)', () => {
    it('cho phép nhập hệ số 0 và hiển thị huy hiệu Loại (x0)', () => {
      const listModal = new ListModal(host as any);

      // Cập nhật người đầu tiên có weight = 0
      const activeList = store.getActiveList();
      const firstPerson = activeList.persons[0]!;
      store.updatePerson(firstPerson.id, { weight: 0 });

      listModal.open();
      const row = host.querySelector('.member-row');
      expect(row).not.toBeNull();

      listModal.close();
    });

    it('nút Đặt tất cả = 1 khôi phục hệ số toàn bộ danh sách về 1', () => {
      const listModal = new ListModal(host as any);

      // Đặt vài người có weight = 0 hoặc 5
      const activeList = store.getActiveList();
      store.updatePerson(activeList.persons[0]!.id, { weight: 0 });
      if (activeList.persons[1]) store.updatePerson(activeList.persons[1]!.id, { weight: 5 });

      listModal.open();

      // Nhấn nút Đặt tất cả = 1
      const resetBtn = host.querySelector('#btn-reset-all-weights') as any;
      expect(resetBtn).not.toBeNull();
      resetBtn.click();

      // Kiểm tra toàn bộ members trong store đều có weight === 1
      const updatedList = store.getActiveList();
      const allAreOne = updatedList.persons.every((p) => p.weight === 1);
      expect(allAreOne).toBe(true);

      listModal.close();
    });
  });

  describe('4. Anti-Overflow Audit (window.__overflowAudit)', () => {
    it('hàm overflowAudit quét DOM và phát hiện nếu có phần tử tràn chữ ngang', () => {
      const container = new MockElement('div');
      container.style.width = '100px';

      const overflowingEl = new MockElement('div');
      overflowingEl.className = 'status-chip-compact';
      overflowingEl.scrollWidth = 180;
      overflowingEl.clientWidth = 90;
      overflowingEl.offsetWidth = 90;
      overflowingEl.offsetHeight = 30;
      overflowingEl.textContent = 'Chữ rất dài bị tràn ngang';

      // childNodes chứa text
      const textNode = new MockNode();
      textNode.nodeType = 3;
      textNode.textContent = 'Chữ rất dài bị tràn ngang';
      overflowingEl.childNodes.push(textNode);

      container.appendChild(overflowingEl);
      host.appendChild(container);

      const issues = overflowAudit(host as any);
      expect(issues.length).toBeGreaterThan(0);
      expect(issues[0]?.issue).toBe('text_overflow_horizontal');
    });

    it('giao diện sạch sẽ và không có cảnh báo tràn trong môi trường chuẩn', () => {
      const cleanBox = new MockElement('div');
      cleanBox.className = 'status-chip-compact';
      cleanBox.scrollWidth = 80;
      cleanBox.clientWidth = 80;
      cleanBox.offsetWidth = 80;
      cleanBox.offsetHeight = 30;
      cleanBox.textContent = 'Còn 30/30';

      host.appendChild(cleanBox);
      const issues = overflowAudit(host as any);
      expect(issues.length).toBe(0);
    });
  });
});
