import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ResultModal } from '../src/ui/result-modal';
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
      else if (selector.startsWith('.') && el.classList.contains(selector.slice(1))) matched = true;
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

describe('PHASE 3g — Mục 4.1: UI Kết Quả Bố Cục Liền Lạc, Cute Tri Ân 20/10 & Máy Chiếu', () => {
  let host: MockElement;
  let modal: ResultModal;
  let callbacks: { onPickNext: any; onReroll: any; onUndo: any };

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

  it('1. Bố cục N = 1 liền lạc: chip nhỏ -> chân dung tròn lớn viền hồng -> TÊN cực lớn mận đậm -> quip vừa cỡ -> nút Bốc tiếp nổi bật', () => {
    const mockResult: PickResult = {
      round: 11,
      modeId: 'ufo',
      modeName: 'Đĩa Bay UFO',
      chosen: [
        {
          id: 'p-1',
          name: 'Nguyễn Thị Minh Khai',
          gender: 'nu',
          weight: 1,
          alive: true,
        },
      ],
      quips: {
        'p-1': 'Bị hút êm ái lên thiên hà tri ân 20/10!',
      },
      timestamp: Date.now(),
    };

    modal.show(mockResult);
    expect(modal.isOpen).toBe(true);

    const card = host.querySelector('.result-compact-card');
    expect(card).toBeTruthy();
    expect(card?.classList.contains('is-single')).toBe(true);

    // 1.1 Chip nhỏ phân cấp rõ ràng
    const chip = card?.querySelector('.result-round-pill');
    expect(chip?.textContent).toContain('Vòng 11 · 1 người bị hút');

    // 1.2 Chân dung tròn lớn có viền hồng
    const avatar = card?.querySelector('.hero-avatar');
    expect(avatar).toBeTruthy();
    expect(avatar?.classList.contains('compact-victim-avatar')).toBe(true);

    // 1.3 TÊN cực lớn tông mận đậm
    const nameEl = card?.querySelector('.hero-name');
    expect(nameEl).toBeTruthy();
    expect(nameEl?.textContent).toContain('Nguyễn Thị Minh Khai');
    expect(nameEl?.classList.contains('victim-name-fit')).toBe(true);

    // 1.4 Quip vừa cỡ canh giữa
    const quipEl = card?.querySelector('.hero-quip');
    expect(quipEl?.textContent).toContain('Bị hút êm ái lên thiên hà tri ân 20/10!');

    // 1.5 Nút chính "Bốc tiếp" nổi bật ở đáy
    const nextBtn = card?.querySelector('#btn-result-pick-next');
    expect(nextBtn).toBeTruthy();
    expect(nextBtn?.textContent).toContain('Bốc tiếp');
    expect(nextBtn?.textContent).toContain('Space');

    // 1.6 Chi tiết cute tri ân 20/10 (cánh hoa, trái tim, confetti)
    const decorations = card?.querySelector('.result-cute-decorations');
    expect(decorations).toBeTruthy();
    expect(decorations?.textContent).toContain('🌸');
    expect(decorations?.textContent).toContain('💖');
  });

  it('2. Bố cục N > 1: Lưới thẻ đều nhau tự chia cột theo N (N = 2..20), mỗi thẻ có chân dung viền hồng và tên fit-text', () => {
    const makePeople = (n: number): Person[] => {
      return Array.from({ length: n }, (_, i) => ({
        id: `p-${i + 1}`,
        name: `Cô Giáo Thảo ${i + 1}`,
        gender: i % 2 === 0 ? 'nu' : 'nam',
        weight: 1,
        alive: true,
      }));
    };

    // Kiểm tra N = 5 (chia ô grid-n-6)
    const res5: PickResult = {
      round: 5,
      modeId: 'tsunami',
      modeName: 'Sóng Thần',
      chosen: makePeople(5),
      quips: {},
      timestamp: Date.now(),
    };
    modal.show(res5);
    const body5 = host.querySelector('.result-compact-body');
    expect(body5?.classList.contains('grid-n-6')).toBe(true);
    const rows5 = host.querySelectorAll('.compact-victim-row.multi-mode');
    expect(rows5.length).toBe(5);

    // Mỗi thẻ có chân dung tròn viền hồng và tên fit-text
    rows5.forEach((row, i) => {
      const avatar = row.querySelector('.compact-victim-avatar');
      const name = row.querySelector('.victim-name-fit');
      expect(avatar).toBeTruthy();
      expect(name?.textContent).toContain(`Cô Giáo Thảo ${i + 1}`);
    });

    // Kiểm tra N = 15 (chia ô grid-n-16)
    const res15: PickResult = {
      round: 15,
      modeId: 'claw',
      modeName: 'Máy Gắp',
      chosen: makePeople(15),
      quips: {},
      timestamp: Date.now(),
    };
    modal.show(res15);
    const body15 = host.querySelector('.result-compact-body');
    expect(body15?.classList.contains('grid-n-16')).toBe(true);
    const rows15 = host.querySelectorAll('.compact-victim-row.multi-mode');
    expect(rows15.length).toBe(15);
  });

  it('3. Thuật toán Fit-Text co giãn mượt mà cho tên ngắn (1 ký tự) đến tên rất dài (40 ký tự)', () => {
    const longName = 'Nguyễn Thị Hoàng Mai Trần Lan Anh Vy 1234'; // 40 ký tự
    const shortName = 'A'; // 1 ký tự

    const mockResult: PickResult = {
      round: 8,
      modeId: 'aura-dog',
      modeName: 'Cụ Chó',
      chosen: [
        {
          id: 'p-long',
          name: longName,
          gender: 'nu',
          weight: 1,
          alive: true,
        },
        {
          id: 'p-short',
          name: shortName,
          gender: 'nam',
          weight: 1,
          alive: true,
        },
      ],
      quips: {},
      timestamp: Date.now(),
    };

    modal.show(mockResult);
    const names = host.querySelectorAll('.victim-name-fit');
    expect(names.length).toBe(2);

    // Khẳng định tên không bị cắt bỏ hoặc rỗng
    expect(names[0]?.textContent).toContain(longName);
    expect(names[1]?.textContent).toContain(shortName);

    // Dải băng ribbon dự phòng chứa đủ cả 2 tên
    const ribbonNames = host.querySelector('.ribbon-names-list')?.textContent;
    expect(ribbonNames).toContain(longName);
    expect(ribbonNames).toContain(shortName);
  });

  it('4. Bấm nút Bốc tiếp đóng popup và kích hoạt callback bốc tiếp ngay lập tức', () => {
    const mockResult: PickResult = {
      round: 1,
      modeId: 'ufo',
      modeName: 'Đĩa Bay UFO',
      chosen: [
        {
          id: 'p-1',
          name: 'Phạm Thị Hương',
          gender: 'nu',
          weight: 1,
          alive: true,
        },
      ],
      quips: {},
      timestamp: Date.now(),
    };

    modal.show(mockResult);
    expect(modal.isOpen).toBe(true);

    const pickBtn = host.querySelector('#btn-result-pick-next');
    expect(pickBtn).toBeTruthy();
    pickBtn?.click();

    expect(modal.isOpen).toBe(false);
    expect(callbacks.onPickNext).toHaveBeenCalled();
  });

  it('5. Lan can bảo vệ kiểm tra DOM không thiếu bất kỳ tên người trúng nào', () => {
    const mockResult: PickResult = {
      round: 9,
      modeId: 'pelican',
      modeName: 'Bồ Nông',
      chosen: [
        {
          id: 'p-1',
          name: 'Đặng Thùy Trâm',
          gender: 'nu',
          weight: 1,
          alive: true,
        },
        {
          id: 'p-2',
          name: 'Võ Thị Sáu',
          gender: 'nu',
          weight: 1,
          alive: true,
        },
      ],
      quips: {},
      timestamp: Date.now(),
    };

    modal.show(mockResult);

    // Cố tình xóa 1 tên để kiểm tra Lan Can Bảo Vệ
    const firstName = host.querySelector('.victim-name-fit');
    if (firstName) {
      firstName.textContent = '';
    }

    modal.applyGuardrails();

    // Khẳng định sau khi applyGuardrails, layout chuyển sang emergency bảo toàn 100% tên
    const emergencyPills = host.querySelectorAll('.emergency-victim-pill');
    expect(emergencyPills.length).toBe(2);
    expect(host.textContent).toContain('Đặng Thùy Trâm');
    expect(host.textContent).toContain('Võ Thị Sáu');
  });

  it('6. Khả năng chuyển đổi kích cỡ hiển thị (medium / large / projector) và giữ trạng thái', () => {
    const mockResult: PickResult = {
      round: 2,
      modeId: 'ufo',
      modeName: 'Đĩa Bay UFO',
      chosen: [
        {
          id: 'p-1',
          name: 'Lê Thị Riêng',
          gender: 'nu',
          weight: 1,
          alive: true,
        },
      ],
      quips: {},
      timestamp: Date.now(),
    };

    modal.show(mockResult);
    expect(modal.displayScale).toBe('large');

    modal.setDisplayScale('projector');
    expect(modal.displayScale).toBe('projector');
    const cardProjector = host.querySelector('.result-compact-card');
    expect(cardProjector?.classList.contains('scale-projector')).toBe(true);

    modal.setDisplayScale('medium');
    expect(modal.displayScale).toBe('medium');
    const cardMedium = host.querySelector('.result-compact-card');
    expect(cardMedium?.classList.contains('scale-medium')).toBe(true);
  });
});
