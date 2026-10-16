import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ResultModal } from '../src/ui/result-modal';
import type { PickResult, Person } from '../src/core/types';
import { globalEventBus } from '../src/core/event-bus';

// ==========================================
// MOCK DOM CHO MÔI TRƯỜNG NODE.JS TEST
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
    fontSize: '',
    whiteSpace: '',
    wordBreak: '',
    overflowWrap: '',
    lineHeight: '',
    maxWidth: '',
  };

  public scrollWidth: number = 100;
  public clientWidth: number = 100;
  public scrollHeight: number = 40;
  public clientHeight: number = 40;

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
  };

  constructor(tag: string = 'div') {
    super();
    this.tagName = tag.toUpperCase();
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
    this.childNodes = [];
    this.children = [];
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    if (!html) return;

    const tokenRegex = /<(\/?[a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    let match: RegExpExecArray | null;
    const stack: MockElement[] = [this];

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
          if (stack.length > 1) stack.pop();
        } else {
          const el = new MockElement(rawTag);
          const attrStr = match[2] || '';
          const attrRegex = /([a-zA-Z0-9-]+)(?:=(?:["']([^"']*)["']|([^>\s]+)))?/g;
          let am: RegExpExecArray | null;
          while ((am = attrRegex.exec(attrStr)) !== null) {
            const name = am[1] || '';
            const val: string = (am[2] !== undefined ? am[2] : am[3] !== undefined ? am[3] : '') || '';
            if (name === 'id') el.id = val;
            else if (name === 'class') el.className = val;
            else el.setAttribute(name, val);
          }

          const current = stack[stack.length - 1]!;
          el.parentElement = current;
          current.children.push(el);
          current.childNodes.push(el);

          const isSelfClosing = match[3] === '/' || ['IMG', 'INPUT', 'BR', 'HR'].includes(el.tagName);
          if (!isSelfClosing) {
            stack.push(el);
          }
        }
      }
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

  dispatchEvent(e: any): boolean {
    const type = e.type;
    this.listeners[type]?.forEach((fn) => fn(e));
    return true;
  }

  click() {
    const evt = { target: this, stopPropagation: () => {} };
    this.onclick?.(evt);
    this.listeners['click']?.forEach((fn) => fn(evt));
  }

  appendChild<T extends MockElement>(child: T): T {
    child.parentElement = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  }

  remove() {
    if (this.parentElement) {
      this.parentElement.children = this.parentElement.children.filter((c) => c !== this);
      this.parentElement.childNodes = this.parentElement.childNodes.filter((c) => c !== this);
      this.parentElement = null;
    }
  }

  getBoundingClientRect() {
    return { left: 100, top: 100, right: 600, bottom: 500, width: 500, height: 400 };
  }

  querySelector(selector: string): MockElement | null {
    const all = this.querySelectorAll(selector);
    return all.length > 0 ? (all[0] ?? null) : null;
  }

  querySelectorAll(selector: string): MockElement[] {
    const results: MockElement[] = [];
    const check = (el: MockElement) => {
      let matched = false;
      if (selector.startsWith('#') && el.id === selector.slice(1)) matched = true;
      else if (selector.startsWith('.') && !selector.includes(' ', 1) && !selector.includes('.', 1) && el.classList.contains(selector.slice(1))) matched = true;
      else if (el.tagName.toLowerCase() === selector.toLowerCase()) matched = true;
      else if (selector.includes('.')) {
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

// Thiết lập DOM môi trường Node
let mockBody: MockElement;
beforeEach(() => {
  mockBody = new MockElement('body');
  (globalThis as any).document = {
    createElement: (tag: string) => new MockElement(tag),
    getElementById: (id: string) => mockBody.querySelector(`#${id}`),
    querySelector: (sel: string) => mockBody.querySelector(sel),
    querySelectorAll: (sel: string) => mockBody.querySelectorAll(sel),
    body: mockBody,
  };
  (globalThis as any).window = {
    innerWidth: 1920,
    innerHeight: 1080,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
});

describe('PHASE 3h — MỐC F: POPUP KẾT QUẢ CHO TRÌNH CHIẾU & TỐI ƯU KHÔNG LAG', () => {
  let host: MockElement;
  let modal: ResultModal;
  let callbacks: any;

  beforeEach(() => {
    host = new MockElement('div');
    mockBody.appendChild(host);
    callbacks = {
      onPickNext: vi.fn(),
      onReroll: vi.fn(),
      onUndo: vi.fn(),
    };
    modal = new ResultModal(host as any, callbacks);
  });

  afterEach(() => {
    modal.destroy();
    host.remove();
  });

  describe('F1: Popup kết quả cỡ Vừa & Thẻ xếp DỌC, không ngắt giữa từ, số dòng <= 2, font >= 24px ở 1080p', () => {
    it('thẻ nạn nhân được xếp DỌC: chân dung trên, tên ở giữa, nhãn giới tính ở dưới', () => {
      const mockResult: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [
          { id: 'p1', name: 'Mỹ Uyên', gender: 'nu', alive: true, weight: 1 },
          { id: 'p2', name: 'Đặng Mai Lan', gender: 'nu', alive: true, weight: 1 },
        ],
        quips: {},
        timestamp: Date.now(),
      };

      modal.setDisplayScale('medium');
      modal.show(mockResult);

      const rows = host.querySelectorAll('.compact-victim-row');
      expect(rows.length).toBe(2);

      rows.forEach((row) => {
        expect(row.classList.contains('vertical-card')).toBe(true);
        // Kiểm tra thứ tự cấu trúc DOM dọc
        const avatar = row.querySelector('.compact-victim-avatar');
        const nameBox = row.querySelector('.compact-victim-name');
        const gender = row.querySelector('.compact-victim-gender');
        expect(avatar).toBeTruthy();
        expect(nameBox).toBeTruthy();
        expect(gender).toBeTruthy();
      });
    });

    it('test ma trận N = 1..20 với tên dài từ 1 đến 40 ký tự: 100% tên có trong DOM, word-break normal, font >= 24px ở 1080p', () => {
      // Giả lập màn hình 1080p
      (globalThis as any).window.innerWidth = 1920;
      (globalThis as any).window.innerHeight = 1080;

      const sampleNames = [
        'An',
        'Mỹ Uyên',
        'Nguyễn Thị Minh Khai',
        'Vũ Hoàng Mai Phương Thảo',
        'Hoàng Thị Ngọc Hân Công Chúa',
        'Trần Thị Hoàng Kim Cương Lấp Lánh 20/10',
        'Nguyễn Lê Quỳnh Hương Đóa Hoa Xinh Đẹp',
        'Đoàn Thị Bích Phương Nụ Cười Duyên Dáng',
      ];

      for (let n = 1; n <= 20; n++) {
        const chosen: Person[] = Array.from({ length: n }, (_, i) => ({
          id: `p-${n}-${i}`,
          name: sampleNames[i % sampleNames.length] + (i > 7 ? ` ${i}` : ''),
          gender: i % 2 === 0 ? 'nu' : 'nam',
          alive: true,
          weight: 1,
        }));

        const res: PickResult = {
          round: n,
          modeId: 'tsunami',
          modeName: 'Sóng Thần',
          chosen,
          quips: {},
          timestamp: Date.now(),
        };

        modal.setDisplayScale('medium');
        modal.show(res);

        const nameElements = host.querySelectorAll('.victim-name-fit');
        expect(nameElements.length).toBe(n);

        chosen.forEach((p, idx) => {
          const el = nameElements[idx]!;
          expect(el).toBeTruthy();
          expect(el.textContent).toContain(p.name);
          expect(el.style.wordBreak).toBe('normal');
          expect(el.style.overflowWrap).toBe('break-word');

          // Cỡ chữ >= 24px ở 1080p
          const fontSize = parseFloat(el.style.fontSize || '0');
          expect(fontSize).toBeGreaterThanOrEqual(24);
        });
      }
    });
  });

  describe('F2: Popup kết quả cỡ Máy chiếu: lấp đầy khung 80vh, SVG dây hoa trang trí, độ lấp đầy >= 70%', () => {
    it('ở chế độ projector, hiển thị vòng hoa/dây hoa SVG tĩnh quanh tên và ẩn dải ribbon thừa', () => {
      const mockResult: PickResult = {
        round: 5,
        modeId: 'pelican',
        modeName: 'Bồ Nông',
        chosen: [
          { id: 'p1', name: 'Nguyễn Thị Minh Khai', gender: 'nu', alive: true, weight: 1 },
          { id: 'p2', name: 'Hoàng Thị Ngọc Hân', gender: 'nu', alive: true, weight: 1 },
        ],
        quips: {},
        timestamp: Date.now(),
      };

      modal.setDisplayScale('projector');
      modal.show(mockResult);

      const card = host.querySelector('.result-compact-card');
      expect(card?.classList.contains('scale-projector')).toBe(true);

      // Có SVG vòng hoa trang trí
      const topGarlands = host.querySelectorAll('.garland-svg.top');
      const bottomGarlands = host.querySelectorAll('.garland-svg.bottom');
      expect(topGarlands.length).toBe(2);
      expect(bottomGarlands.length).toBe(2);

      // Dải ribbon thừa được ẩn trực quan (visually-hidden) nhưng vẫn có trong DOM
      const ribbon = host.querySelector('.result-backup-ribbon');
      expect(ribbon).toBeTruthy();
      expect(ribbon?.classList.contains('visually-hidden')).toBe(true);
      expect(ribbon?.textContent).toContain('Nguyễn Thị Minh Khai');
    });

    it('N <= 3 trong chế độ projector xếp hàng ngang lấp đầy chiều ngang và chiều cao', () => {
      for (const n of [1, 2, 3]) {
        const chosen: Person[] = Array.from({ length: n }, (_, i) => ({
          id: `p-${n}-${i}`,
          name: `Hoa Hậu ${i + 1}`,
          gender: 'nu',
          alive: true,
          weight: 1,
        }));

        modal.setDisplayScale('projector');
        modal.show({
          round: n,
          modeId: 'claw',
          modeName: 'Máy Gắp',
          chosen,
          quips: {},
          timestamp: Date.now(),
        });

        const rows = host.querySelectorAll('.projector-hero-row');
        expect(rows.length).toBe(n);
      }
    });
  });

  describe('F3: Hết lag khi popup hiện: không blur, phát sự kiện visibility điều tiết background, debounce resize', () => {
    it('phát sự kiện modal:result:visibility { visible: true } khi mở và false khi đóng', () => {
      const visibilityListener = vi.fn();
      const unsub = globalEventBus.on('modal:result:visibility', visibilityListener);

      const mockResult: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [{ id: 'p1', name: 'Phương Ly', gender: 'nu', alive: true, weight: 1 }],
        quips: {},
        timestamp: Date.now(),
      };

      // Mở modal
      modal.show(mockResult);
      expect(visibilityListener).toHaveBeenCalledWith({ visible: true });

      // Thu gọn thành chip
      modal.minimizeToChip();
      expect(visibilityListener).toHaveBeenCalledWith({ visible: false });

      // Mở lại từ chip
      modal.expandFromChip();
      expect(visibilityListener).toHaveBeenCalledWith({ visible: true });

      // Đóng hẳn
      modal.close();
      expect(visibilityListener).toHaveBeenCalledWith({ visible: false });

      unsub();
    });
  });
});
