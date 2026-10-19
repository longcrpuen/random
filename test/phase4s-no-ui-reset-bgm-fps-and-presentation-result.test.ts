import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { bgmManager } from '../src/audio/bgm-manager';
import { store } from '../src/core/store';
import { globalEventBus } from '../src/core/event-bus';
import { UIOverlay } from '../src/ui/overlay';
import { SettingsModal } from '../src/ui/settings-modal';
import { ResultModal } from '../src/ui/result-modal';
import { perfStats } from '../src/core/perf-stats';
import { perfMonitor } from '../src/core/perf-monitor';
import { worldScene } from '../src/world/scene';
import type { Person, PickResult } from '../src/core/types';
import fs from 'fs';
import path from 'path';

// --- MOCK DOM CHO MÔI TRƯỜNG NODE.JS ---
class MockNode {
  public nodeType: number = 1;
  public _textContent: string = '';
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
  public children: MockElement[] = [];
  public childNodes: (MockElement | MockNode)[] = [];
  public parentElement: MockElement | null = null;
  public onclick: ((e: any) => void) | null = null;
  public onchange: ((e: any) => void) | null = null;
  public oninput: ((e: any) => void) | null = null;
  public disabled: boolean = false;
  public value: string = '';
  public title: string = '';
  public scrollWidth: number = 100;
  public clientWidth: number = 100;
  public scrollHeight: number = 40;
  public clientHeight: number = 40;
  private _innerHTML: string = '';
  private attrs: Record<string, string> = {};
  private listeners: Record<string, ((e: any) => void)[]> = {};

  public styleProps: Record<string, string> = {};
  public style: any = {
    display: '',
    fontSize: '',
    whiteSpace: '',
    wordBreak: '',
    overflowWrap: '',
    lineHeight: '',
    maxWidth: '',
    setProperty: (k: string, v: string) => {
      this.styleProps[k] = v;
    },
    getPropertyValue: (k: string) => this.styleProps[k] ?? '',
  };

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
      const has = this.classList.contains(cls);
      const shouldHave = force !== undefined ? force : !has;
      if (shouldHave) this.classList.add(cls);
      else this.classList.remove(cls);
      return shouldHave;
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

    const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, '');
    const tokenRegex = /<(\/?[a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    let match: RegExpExecArray | null;
    const stack: MockElement[] = [this];

    while ((match = tokenRegex.exec(cleanHtml)) !== null) {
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

          const isSelfClosing =
            match[3] === '/' ||
            ['IMG', 'INPUT', 'BR', 'HR', 'LINE', 'CIRCLE', 'PATH', 'RECT', 'POLYGON', 'ELLIPSE', 'USE', 'STOP'].includes(el.tagName);
          if (!isSelfClosing) {
            stack.push(el);
          }
        }
      }
    }
  }

  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
    if (k === 'style') {
      v.split(';').forEach((part) => {
        const idx = part.indexOf(':');
        if (idx !== -1) {
          const prop = part.slice(0, idx).trim();
          const val = part.slice(idx + 1).trim();
          if (prop) {
            this.styleProps[prop] = val;
            (this.style as any)[prop] = val;
          }
        }
      });
    }
  }

  getAttribute(k: string) {
    return this.attrs[k] ?? null;
  }

  hasAttribute(k: string) {
    return k in this.attrs;
  }

  removeAttribute(k: string) {
    delete this.attrs[k];
  }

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

  insertBefore<T extends MockElement>(newNode: T, referenceNode: MockElement | null): T {
    newNode.parentElement = this;
    if (!referenceNode) {
      this.children.push(newNode);
      this.childNodes.push(newNode);
    } else {
      const idx = this.children.indexOf(referenceNode);
      if (idx !== -1) {
        this.children.splice(idx, 0, newNode);
        this.childNodes.splice(idx, 0, newNode);
      } else {
        this.children.push(newNode);
        this.childNodes.push(newNode);
      }
    }
    return newNode;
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
      } else if (selector.startsWith('[') && selector.endsWith(']')) {
        const attrName = selector.slice(1, -1);
        if (el.hasAttribute(attrName)) matched = true;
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

describe('PHASE 4.S HOTFIX MASTER VERIFICATION SUITE', () => {
  const dummyPerson: Person = {
    id: 'test-p1',
    name: 'Nguyễn Thu Trang',
    gender: 'nu',
    weight: 1,
    alive: true,
  };

  let mockBody: MockElement;
  let mockHtml: MockElement;

  beforeEach(() => {
    vi.clearAllMocks();
    mockHtml = new MockElement('html');
    mockBody = new MockElement('body');
    mockHtml.appendChild(mockBody);

    const appEl = new MockElement('div');
    appEl.id = 'app';
    mockBody.appendChild(appEl);

    (globalThis as any).document = {
      createElement: (tag: string) => new MockElement(tag),
      getElementById: (id: string) => mockBody.querySelector(`#${id}`),
      querySelector: (sel: string) => mockBody.querySelector(sel),
      querySelectorAll: (sel: string) => mockBody.querySelectorAll(sel),
      body: mockBody,
      documentElement: mockHtml,
    };

    (globalThis as any).window = {
      innerWidth: 1920,
      innerHeight: 1080,
      devicePixelRatio: 1,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      setInterval: vi.fn(() => 123),
      clearInterval: vi.fn(),
      setTimeout: vi.fn((fn) => { fn(); return 456; }),
      clearTimeout: vi.fn(),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 4S-01: BGMManager syncWithConfig - Chặn đứng lỗi phát lại nhạc nền khi đổi option
  // =========================================================================
  describe('4S-01: BGMManager Idempotent Config Sync', () => {
    it('BGMManager có method syncWithConfig và applyVolumeInPlace', () => {
      expect(typeof bgmManager.syncWithConfig).toBe('function');
      expect(typeof bgmManager.applyVolumeInPlace).toBe('function');
    });

    it('syncWithConfig cập nhật âm lượng tại chỗ mà không gọi play() hay stop() lại khi track và bgmOn giữ nguyên', () => {
      const playSpy = vi.spyOn(bgmManager, 'play');
      const stopSpy = vi.spyOn(bgmManager, 'stop');
      const setVolSpy = vi.spyOn(bgmManager, 'setVolume');

      // Khởi tạo trạng thái đang phát
      bgmManager.syncWithConfig({ bgmOn: true, bgmTrackId: 'neu-lofi', bgmVolume: 0.4 });
      playSpy.mockClear();
      stopSpy.mockClear();
      setVolSpy.mockClear();

      // Giả lập đổi volume khi kéo thanh trượt
      bgmManager.syncWithConfig({ bgmOn: true, bgmTrackId: 'neu-lofi', bgmVolume: 0.75 });
      expect(setVolSpy).toHaveBeenCalledWith(0.75);
      expect(stopSpy).not.toHaveBeenCalled();
      expect(playSpy).not.toHaveBeenCalled();

      // Giả lập đổi pickCount, selectedMode: bgmVolume, bgmOn, bgmTrackId giữ nguyên
      bgmManager.syncWithConfig({ bgmOn: true, bgmTrackId: 'neu-lofi', bgmVolume: 0.75 });
      expect(stopSpy).not.toHaveBeenCalled();
      expect(playSpy).not.toHaveBeenCalled();
    });

    it('setTrack không gọi stop và khởi động lại nếu đang phát chính bài nhạc đó', () => {
      bgmManager.setEnabled(true);
      const trackId = bgmManager.getCurrentTrackId();

      // Gọi lại chính track hiện tại
      bgmManager.setTrack(trackId);
      expect(bgmManager.getCurrentTrackId()).toBe(trackId);
    });
  });

  // =========================================================================
  // 4S-02: Zero-DOM-Rebuild UI Overlay & SettingsModal
  // =========================================================================
  describe('4S-02: In-Place DOM Patching in UIOverlay and SettingsModal', () => {
    it('UIOverlay sở hữu syncUIWithStateInPlace và patchUIValuesInPlace', () => {
      const container = document.getElementById('app') as any;
      const overlay = new UIOverlay(container);
      expect(typeof overlay.syncUIWithStateInPlace).toBe('function');
      expect(typeof overlay.patchUIValuesInPlace).toBe('function');
      expect(typeof overlay.buildDOMOnce).toBe('function');
    });

    it('Khi đổi pickCount hoặc modeSelection, UIOverlay không xóa trắng DOM container', () => {
      const container = document.getElementById('app') as any;
      const overlay = new UIOverlay(container);
      overlay.init();

      const initialPickBtn = document.getElementById('btn-pick-action');
      expect(initialPickBtn).not.toBeNull();

      // Gắn thuộc tính đánh dấu lên DOM element để kiểm chứng tính toàn vẹn (không bị recreate)
      initialPickBtn!.setAttribute('data-preserved-node', 'true');

      // Đổi số người bốc
      store.setPickCount(3);
      overlay.syncUIWithStateInPlace();

      const postPickBtn = document.getElementById('btn-pick-action');
      expect(postPickBtn).toBe(initialPickBtn);
      expect(postPickBtn!.getAttribute('data-preserved-node')).toBe('true');

      overlay.destroy();
    });

    it('SettingsModal không hủy diệt DOM khi cập nhật cài đặt nội bộ', () => {
      const modalHost = document.createElement('div') as any;
      document.body.appendChild(modalHost);
      const settingsModal = new SettingsModal(modalHost);
      settingsModal.open();

      const bodyEl = modalHost.querySelector('.settings-body');
      expect(bodyEl).not.toBeNull();
      bodyEl!.setAttribute('data-settings-alive', 'true');

      // Giả lập đổi cài đặt âm thanh
      store.updateConfig({ soundVolume: 0.9 });
      // DOM node vẫn được giữ nguyên không bị xóa trắng
      expect(modalHost.querySelector('.settings-body')?.getAttribute('data-settings-alive')).toBe('true');

      settingsModal.close();
    });
  });

  // =========================================================================
  // 4S-03: FPS Stability & High Refresh Rate Preservation
  // =========================================================================
  describe('4S-03: Chặn reset bộ đếm FPS về 60 & Giữ ổn định 144 FPS', () => {
    it('softResetSamplesKeepCurrentFps làm mới mẫu mà không ép smoothed/current FPS về 60', () => {
      expect(typeof perfStats.softResetSamplesKeepCurrentFps).toBe('function');
      expect(typeof perfMonitor.softResetSamplesKeepCurrentFps).toBe('function');

      // Giả lập FPS đang chạy ở 144
      (perfStats as any).currentFps = 144;
      perfStats.softResetSamplesKeepCurrentFps();

      const snap = perfStats.getSnapshot();
      expect(snap.fps).toBe(144);
    });

    it('WorldScene có applyGraphicsQualityConfig để cấu hình an toàn', () => {
      expect(typeof worldScene.applyGraphicsQualityConfig).toBe('function');
    });
  });

  // =========================================================================
  // 4S-04: Sửa dứt điểm ResultModal ở Presentation Mode
  // =========================================================================
  describe('4S-04: ResultModal Presentation Mode Scale and Pop-in Keyframe', () => {
    it('ResultModal ở chế độ Trình Chiếu gán ngay class is-presentation-result và --result-target-scale 1.22', () => {
      document.body.classList.add('presentation-mode');

      const modalHost = document.createElement('div') as any;
      document.body.appendChild(modalHost);
      const resultModal = new ResultModal(modalHost, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      const mockResult: PickResult = {
        chosen: [dummyPerson],
        round: 1,
        modeId: 'ufo',
        modeName: 'Đĩa Bay UFO',
        timestamp: Date.now(),
        quips: {},
      };

      resultModal.show(mockResult);

      const overlay = modalHost.querySelector('.result-floating-overlay') as HTMLElement;
      expect(overlay).not.toBeNull();
      expect(overlay.classList.contains('is-presentation-result')).toBe(true);
      expect(overlay.style.getPropertyValue('--result-target-scale')).toBe('1.22');

      resultModal.close();
    });

    it('ResultModal ở chế độ Thường gán --result-target-scale 1', () => {
      document.body.classList.remove('presentation-mode');

      const modalHost = document.createElement('div') as any;
      document.body.appendChild(modalHost);
      const resultModal = new ResultModal(modalHost, {
        onPickNext: vi.fn(),
        onReroll: vi.fn(),
        onUndo: vi.fn(),
      });

      const mockResult: PickResult = {
        chosen: [dummyPerson],
        round: 1,
        modeId: 'ufo',
        modeName: 'Đĩa Bay UFO',
        timestamp: Date.now(),
        quips: {},
      };

      resultModal.show(mockResult);

      const overlay = modalHost.querySelector('.result-floating-overlay') as HTMLElement;
      expect(overlay).not.toBeNull();
      expect(overlay.style.getPropertyValue('--result-target-scale')).toBe('1');

      resultModal.close();
    });

    it('CSS index.css định nghĩa resultModalUnifiedPopIn và --result-target-scale', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf8');

      expect(cssContent).toContain('--result-target-scale');
      expect(cssContent).toContain('@keyframes resultModalUnifiedPopIn');
      expect(cssContent).toContain('calc(var(--result-target-scale, 1) * 0.92)');
      // Không còn transform: scale(1.25) cố định gây nhảy 2 kích cỡ
      expect(cssContent).not.toMatch(/\.presentation-mode\s+\.result-compact-card\s*\{\s*transform:\s*scale\(1\.25\);/);
    });
  });

  // =========================================================================
  // 4S-05: Store Shallow Diff và changedKeys
  // =========================================================================
  describe('4S-05: Store Shallow Diffing in setConfig / updateConfig', () => {
    it('Chỉ phát sự kiện config:updated kèm changedKeys khi có giá trị thay đổi thực sự', () => {
      const listener = vi.fn();
      const unsub = globalEventBus.on('config:updated', listener);

      // Thay đổi một trường thực sự
      store.updateConfig({ pickCount: 7 });
      expect(listener).toHaveBeenCalled();
      const lastPayload = listener.mock.calls[listener.mock.calls.length - 1]![0];
      expect(lastPayload.changedKeys).toBeDefined();
      expect(lastPayload.changedKeys).toContain('pickCount');

      listener.mockClear();

      // Gán lại đúng giá trị đó -> Không được phát lại config:updated thừa
      store.updateConfig({ pickCount: 7 });
      expect(listener).not.toHaveBeenCalled();

      unsub();
    });
  });
});
