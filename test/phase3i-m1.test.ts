import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ResultModal } from '../src/ui/result-modal';
import { SettingsModal } from '../src/ui/settings-modal';
import type { PickResult, Person } from '../src/core/types';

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
    if (this.children.length === 0) return this._textContent;
    return this.children.map((c) => c.textContent).join(' ');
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

describe('PHASE 3i — MỐC M1: BẢNG KẾT QUẢ MỘT CHẾ ĐỘ TỰ THÍCH NGHI', () => {
  let mockBody: MockElement;
  let host: MockElement;
  let modal: ResultModal;
  let callbacks: any;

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

  it('1. Bỏ toàn bộ bộ chọn cỡ hiển thị (Vừa/Lớn/Máy chiếu) trong ResultModal', () => {
    const mockResult: PickResult = {
      round: 1,
      modeId: 'ufo',
      modeName: 'UFO',
      chosen: [{ id: 'p1', name: 'Nguyễn Phương Thảo', gender: 'nu', alive: true, weight: 1 }],
      quips: {},
      timestamp: Date.now(),
    };

    modal.show(mockResult);

    // Không tồn tại bộ chọn cỡ .result-scale-selector hay các nút .btn-scale-opt
    const scaleSelector = host.querySelector('.result-scale-selector');
    expect(scaleSelector).toBeNull();

    const scaleButtons = host.querySelectorAll('.btn-scale-opt');
    expect(scaleButtons.length).toBe(0);
  });

  it('2. Bỏ toàn bộ mục chọn cỡ kết quả trong Cài Đặt (SettingsModal)', () => {
    const settingsHost = new MockElement('div');
    mockBody.appendChild(settingsHost);

    const settingsModal = new SettingsModal(settingsHost as any);
    settingsModal.open();

    // Không tồn tại nhóm cài đặt #group-result-scale
    const resultScaleGroup = settingsHost.querySelector('#group-result-scale');
    expect(resultScaleGroup).toBeNull();

    settingsModal.close();
    settingsHost.remove();
  });

  it('3. Test ma trận N = 1..20, tên 1-40 ký tự trên nhiều độ phân giải: 100% tên trong DOM, font >= 24px ở 1080p, không ngắt giữa từ', () => {
    const resolutions = [
      { name: 'HD 720p', width: 1280, height: 720, minExpectedFont: 20 },
      { name: 'Full HD 1080p', width: 1920, height: 1080, minExpectedFont: 24 },
      { name: '21:9 Ultra-wide', width: 2560, height: 1080, minExpectedFont: 24 },
      { name: '4K Ultra HD', width: 3840, height: 2160, minExpectedFont: 24 },
    ];

    const sampleNames = [
      'An',
      'Mai',
      'Mỹ Uyên',
      'Đặng Mai Lan',
      'Nguyễn Thị Minh Khai',
      'Vũ Hoàng Mai Phương Thảo',
      'Hoàng Thị Ngọc Hân Công Chúa',
      'Trần Thị Hoàng Kim Cương Lấp Lánh 20/10',
      'Nguyễn Lê Quỳnh Hương Đóa Hoa Xinh Đẹp Rực Rỡ',
      'Đoàn Thị Bích Phương Nụ Cười Tỏa Sáng Nắng Mai',
    ];

    for (const res of resolutions) {
      (globalThis as any).window.innerWidth = res.width;
      (globalThis as any).window.innerHeight = res.height;

      for (let n = 1; n <= 20; n++) {
        const chosen: Person[] = Array.from({ length: n }, (_, i) => ({
          id: `person-${n}-${i}`,
          name: sampleNames[i % sampleNames.length] + (i > 9 ? ` #${i + 1}` : ''),
          gender: i % 2 === 0 ? 'nu' : 'nam',
          alive: true,
          weight: 1,
        }));

        const pickRes: PickResult = {
          round: n,
          modeId: 'tsunami',
          modeName: 'Sóng Thần',
          chosen,
          quips: {},
          timestamp: Date.now(),
        };

        modal.show(pickRes);

        // a) 100% tên có mặt trong DOM
        const nameElements = host.querySelectorAll('.victim-name-fit');
        expect(nameElements.length).toBe(n);

        chosen.forEach((p, idx) => {
          const el = nameElements[idx]!;
          expect(el).toBeTruthy();
          expect(el.textContent).toContain(p.name);

          // b) Quy tắc không ngắt giữa từ
          expect(el.style.wordBreak).toBe('normal');
          expect(el.style.overflowWrap).toBe('break-word');

          // c) Cỡ chữ đạt chuẩn
          const fontSize = parseFloat(el.style.fontSize || '0');
          expect(fontSize).toBeGreaterThanOrEqual(res.minExpectedFont);
        });

        // d) Dải ribbon dự phòng luôn có trong DOM
        const ribbon = host.querySelector('.result-backup-ribbon');
        expect(ribbon).toBeTruthy();
      }
    }
  });

  it('4. N = 1 dùng bố cục Hero-Single tự thích nghi cỡ Vừa tăng nhẹ (font >= 28px ở 1080p)', () => {
    (globalThis as any).window.innerWidth = 1920;
    (globalThis as any).window.innerHeight = 1080;

    modal.show({
      round: 1,
      modeId: 'ufo',
      modeName: 'UFO',
      chosen: [{ id: 'p1', name: 'Đặng Mai Lan', gender: 'nu', alive: true, weight: 1 }],
      quips: {},
      timestamp: Date.now(),
    });

    const singleRow = host.querySelector('.compact-victim-row.single-mode');
    expect(singleRow).toBeTruthy();

    const nameEl = host.querySelector('.victim-name-fit.hero-name');
    expect(nameEl).toBeTruthy();
    const fontSize = parseFloat(nameEl?.style.fontSize || '0');
    expect(fontSize).toBeGreaterThanOrEqual(28);
  });

  it('5. N = 2 dùng bố cục double-mode tương đương cỡ Lớn cũ (font >= 26px ở 1080p)', () => {
    (globalThis as any).window.innerWidth = 1920;
    (globalThis as any).window.innerHeight = 1080;

    modal.show({
      round: 2,
      modeId: 'pelican',
      modeName: 'Bồ Nông',
      chosen: [
        { id: 'p1', name: 'Mỹ Uyên', gender: 'nu', alive: true, weight: 1 },
        { id: 'p2', name: 'Nguyễn Thị Minh Khai', gender: 'nu', alive: true, weight: 1 },
      ],
      quips: {},
      timestamp: Date.now(),
    });

    const rows = host.querySelectorAll('.compact-victim-row.multi-mode.double-mode');
    expect(rows.length).toBe(2);

    const nameEls = host.querySelectorAll('.victim-name-fit');
    nameEls.forEach((el) => {
      const fontSize = parseFloat(el.style.fontSize || '0');
      expect(fontSize).toBeGreaterThanOrEqual(26);
    });
  });

  it('6. N >= 3 dùng lưới tự chia cột và chữ không nhỏ hơn mức đọc rõ từ xa (font >= 24px ở 1080p)', () => {
    (globalThis as any).window.innerWidth = 1920;
    (globalThis as any).window.innerHeight = 1080;

    for (const n of [3, 5, 8, 12, 16, 20]) {
      const chosen: Person[] = Array.from({ length: n }, (_, i) => ({
        id: `p-${n}-${i}`,
        name: `Nữ Sinh ${i + 1}`,
        gender: 'nu',
        alive: true,
        weight: 1,
      }));

      modal.show({
        round: 3,
        modeId: 'claw',
        modeName: 'Máy Gắp',
        chosen,
        quips: {},
        timestamp: Date.now(),
      });

      const body = host.querySelector('.result-compact-body');
      expect(body?.classList.contains(`grid-n-${n <= 4 ? n : n <= 6 ? 6 : n <= 8 ? 8 : n <= 10 ? 10 : n <= 12 ? 12 : n <= 16 ? 16 : 20}`)).toBe(true);

      const nameEls = host.querySelectorAll('.victim-name-fit');
      expect(nameEls.length).toBe(n);

      nameEls.forEach((el) => {
        const fontSize = parseFloat(el.style.fontSize || '0');
        expect(fontSize).toBeGreaterThanOrEqual(24);
      });
    }
  });
});
