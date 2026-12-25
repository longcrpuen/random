import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import { escapeHtml, sanitizeImageUrl, escapeCssAttr } from '../src/ui/dom-utils';
import { ListModal } from '../src/ui/list-modal';
import { ResultModal } from '../src/ui/result-modal';
import { PickStatsModal, pickStatsModal } from '../src/ui/stats-modal';
import { UIOverlay } from '../src/ui/overlay';
import { renderPortraitDataUrl } from '../src/world/character-builder';
import { BGMManager } from '../src/audio/bgm-manager';
import { BGM_TRACKS, DEFAULT_BGM_TRACK_ID } from '../src/custom/background-music';
import { secureRandomFloat } from '../src/core/rng';
import { store } from '../src/core/store';
import { engine } from '../src/core/engine';
import { modeRegistry } from '../src/modes/registry';
import { PerfHUD } from '../src/ui/perf-hud';
import type { Person, PickResult } from '../src/core/types';

describe('Deep Audit Wave 5A Regressions', () => {
  let host: MockElement;
  let windowKeydownListeners: Array<(e: unknown) => void>;

  beforeEach(() => {
    const { mockDocument } = setupMockDOM();
    host = new MockElement('div');
    host.id = 'test-wave5a-host';
    mockDocument.body.appendChild(host);

    // Track window keydown listeners so tests can dispatch real KeyboardEvents
    windowKeydownListeners = [];
    const origAdd = (globalThis.window as unknown as { addEventListener: (t: string, fn: (e: unknown) => void) => void }).addEventListener;
    const origRemove = (globalThis.window as unknown as { removeEventListener: (t: string, fn: (e: unknown) => void) => void }).removeEventListener;
    (globalThis.window as unknown as { addEventListener: (t: string, fn: (e: unknown) => void) => void }).addEventListener = (
      type: string,
      fn: (e: unknown) => void
    ) => {
      if (type === 'keydown') windowKeydownListeners.push(fn);
      origAdd(type, fn);
    };
    (globalThis.window as unknown as { removeEventListener: (t: string, fn: (e: unknown) => void) => void }).removeEventListener = (
      type: string,
      fn: (e: unknown) => void
    ) => {
      if (type === 'keydown') {
        windowKeydownListeners = windowKeydownListeners.filter((f) => f !== fn);
      }
      origRemove(type, fn);
    };
  });

  afterEach(() => {
    pickStatsModal.close();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('R1. dom-utils (escapeHtml, sanitizeImageUrl, escapeCssAttr)', () => {
    it('escapeHtml escapes &, <, >, ", and single quotes safely', () => {
      expect(escapeHtml(`<img src="x" onerror='alert(1)'> & test`)).toBe(
        '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp; test'
      );
      expect(escapeHtml(null)).toBe('');
      expect(escapeHtml(undefined)).toBe('');
      expect(escapeHtml(42)).toBe('42');
    });

    it('sanitizeImageUrl rejects dangerous schemes, SVG data URIs, quotes, control chars, and protocol-relative URLs', () => {
      expect(sanitizeImageUrl('javascript:alert(1)')).toBeNull();
      expect(sanitizeImageUrl('JAVASCRIPT:alert(1)')).toBeNull();
      expect(sanitizeImageUrl('data:image/svg+xml,<svg onload=alert(1)>')).toBeNull();
      expect(sanitizeImageUrl('data:image/svg+xml;base64,PHN2Zy8+')).toBeNull();
      expect(sanitizeImageUrl('https://example.com/a.png" onerror="alert(1)')).toBeNull();
      expect(sanitizeImageUrl("https://example.com/a.png' onerror='alert(1)")).toBeNull();
      expect(sanitizeImageUrl('https://example.com/a.png\njavascript:alert(1)')).toBeNull();
      expect(sanitizeImageUrl('https://example.com/a.png\u0000')).toBeNull();
      expect(sanitizeImageUrl('blob:javascript:alert(1)')).toBeNull();
      expect(sanitizeImageUrl('//evil.example.com/x.png')).toBeNull();
      expect(sanitizeImageUrl('')).toBeNull();
      expect(sanitizeImageUrl(null)).toBeNull();
    });

    it('sanitizeImageUrl allows safe base64 raster data URIs, blob:, http(s):, and root-relative paths', () => {
      const pngData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      expect(sanitizeImageUrl(`  ${pngData}  `)).toBe(pngData);
      expect(sanitizeImageUrl('blob:https://app.example.com/1234-5678')).toBe('blob:https://app.example.com/1234-5678');
      expect(sanitizeImageUrl('https://cdn.example.com/avatar.webp')).toBe('https://cdn.example.com/avatar.webp');
      expect(sanitizeImageUrl('http://localhost:5173/avatar.jpg')).toBe('http://localhost:5173/avatar.jpg');
      expect(sanitizeImageUrl('/icons/icon.svg')).toBe('/icons/icon.svg');
    });

    it('escapeCssAttr escapes quotes, brackets, and metacharacters safely', () => {
      const crafted = 'id" onclick="alert(1)]';
      const escaped = escapeCssAttr(crafted);
      expect(escaped).not.toBe(crafted);
      expect(escaped).toContain('\\"');
      expect(escaped).toContain('\\]');
    });
  });

  describe('R1. ListModal, ResultModal, and renderPortraitDataUrl sanitization', () => {
    it('ListModal escapes crafted id/name and falls back to placeholder for unsafe avatarUrl', () => {
      const craftedPerson: Person = {
        id: 'p" data-evil="1',
        name: '<script>alert(1)</script>',
        gender: 'nu',
        weight: 1,
        alive: true,
        avatarUrl: 'javascript:alert(1)" onerror="alert(1)',
      };
      const originalActiveId = store.getState().activeListId;
      const tempList = store.createList('Wave5A Crafted List', [craftedPerson]);

      const modal = new ListModal(host as unknown as HTMLElement);
      modal.open();

      const html = host.innerHTML;
      expect(html).not.toContain('javascript:alert(1)');
      expect(html).not.toContain('onerror="alert(1)');
      expect(html).not.toContain('<script>alert(1)</script>');
      expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
      expect(html).toContain('member-avatar-placeholder');
      expect(host.querySelectorAll('.member-avatar-img').length).toBe(0);

      modal.close();
      store.setActiveList(originalActiveId);
      store.deleteList(tempList.id);
    });

    it('ResultModal and renderPortraitDataUrl reject unsafe avatarUrl and fall back to safe vector portrait', () => {
      const craftedAvatarPerson: Person = {
        id: 'p" onerror="alert(1)',
        name: 'Alice',
        gender: 'nu',
        weight: 1,
        alive: true,
        avatarUrl: 'data:image/svg+xml,<svg onload=alert(1)>',
      };

      const portrait = renderPortraitDataUrl(craftedAvatarPerson, 96);
      expect(portrait).not.toContain('onload=alert(1)');
      expect(portrait.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);

      const modal = new ResultModal(host as unknown as HTMLElement, {
        onPickNext: () => {},
        onReroll: () => {},
        onUndo: () => {},
      });
      const result: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [craftedAvatarPerson],
        quips: { [craftedAvatarPerson.id]: '<img src=x onerror=alert(1)>' },
        timestamp: Date.now(),
      };

      modal.show(result);

      const html = host.innerHTML;
      expect(html).not.toContain('onload=alert(1)');
      expect(html).not.toContain('<img src=x onerror=alert(1)>');
      const avatarImg = host.querySelector('.compact-victim-avatar');
      expect(avatarImg).not.toBeNull();
      expect(avatarImg?.getAttribute('src')?.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);

      // Also verify HTML-crafted name is escaped safely
      const craftedNamePerson: Person = {
        id: 'p-xss-name',
        name: '<b>Alice</b>',
        gender: 'nu',
        weight: 1,
        alive: true,
      };
      modal.show({
        round: 2,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [craftedNamePerson],
        quips: {},
        timestamp: Date.now(),
      });
      expect(host.innerHTML).not.toContain('<b>Alice</b>');
      expect(host.innerHTML).toContain('&lt;b&gt;Alice&lt;/b&gt;');

      modal.destroy();
    });
  });

  describe('R3. PerfHUD lazy DOM mounting', () => {
    it('does not mount #perf-hud-overlay until show()/toggle() is called and removes it on destroy()', () => {
      const hud = new PerfHUD();
      expect(document.getElementById('perf-hud-overlay')).toBeNull();
      expect(hud.isVisible).toBe(false);

      hud.show();
      expect(hud.isVisible).toBe(true);
      expect(document.getElementById('perf-hud-overlay')).not.toBeNull();

      hud.destroy();
      expect(hud.isVisible).toBe(false);
      expect(document.getElementById('perf-hud-overlay')).toBeNull();
    });
  });

  describe('R4. PickStatsModal lifecycle & global Space/Enter keyboard guard', () => {
    it('PickStatsModal tracks isOpen, mounts in #modal-host, and closes on Escape', () => {
      const modalHost = new MockElement('div');
      modalHost.id = 'modal-host';
      document.body.appendChild(modalHost as unknown as HTMLElement);

      const modal = new PickStatsModal();
      expect(modal.isOpen).toBe(false);

      modal.open();
      expect(modal.isOpen).toBe(true);
      expect(modalHost.querySelector('#pick-stats-modal')).not.toBeNull();

      const escEvent = {
        key: 'Escape',
        code: 'Escape',
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      };
      for (const fn of [...windowKeydownListeners]) {
        fn(escEvent);
      }

      expect(modal.isOpen).toBe(false);
      expect(modalHost.querySelector('#pick-stats-modal')).toBeNull();
      modal.destroy();
    });

    it('blocks Space/Enter when PickStatsModal is open or when an interactive control is focused', () => {
      if (!modeRegistry.get('ufo')) {
        modeRegistry.register({
          id: 'ufo',
          name: 'UFO',
          description: 'Test UFO',
          weight: 1,
          run: async () => {},
        });
      }
      const overlay = new UIOverlay(host as unknown as HTMLElement);
      overlay.init();
      const requestRoundSpy = vi.spyOn(engine, 'requestRound').mockResolvedValue(null);

      const dispatchKey = (code: string, key: string, target: unknown = document.body) => {
        const evt = {
          code,
          key,
          repeat: false,
          target,
          preventDefault: vi.fn(),
          stopPropagation: vi.fn(),
        };
        for (const fn of [...windowKeydownListeners]) {
          fn(evt);
        }
      };

      // 1. PickStatsModal open -> Space/Enter must NOT trigger a round
      pickStatsModal.open();
      expect(pickStatsModal.isOpen).toBe(true);
      dispatchKey('Space', ' ');
      dispatchKey('Enter', 'Enter');
      expect(requestRoundSpy).not.toHaveBeenCalled();
      pickStatsModal.close();

      // 2. Focused <button> -> Space/Enter must NOT hijack it
      const btn = new MockElement('button');
      (document as unknown as { activeElement: unknown }).activeElement = btn;
      dispatchKey('Space', ' ', btn);
      dispatchKey('Enter', 'Enter', btn);
      expect(requestRoundSpy).not.toHaveBeenCalled();

      // 3. Focused <select> -> Space/Enter must NOT hijack it
      const sel = new MockElement('select');
      (document as unknown as { activeElement: unknown }).activeElement = sel;
      dispatchKey('Space', ' ', sel);
      expect(requestRoundSpy).not.toHaveBeenCalled();

      // 4. Focused [role="combobox"] -> Space/Enter must NOT hijack it
      const combo = new MockElement('div');
      combo.setAttribute('role', 'combobox');
      (document as unknown as { activeElement: unknown }).activeElement = combo;
      dispatchKey('Space', ' ', combo);
      dispatchKey('Enter', 'Enter', combo);
      expect(requestRoundSpy).not.toHaveBeenCalled();

      // 5. Reset focus to body -> Space triggers round
      (document as unknown as { activeElement: unknown }).activeElement = document.body;
      dispatchKey('Space', ' ', document.body);
      expect(requestRoundSpy).toHaveBeenCalledTimes(1);

      overlay.destroy();
    });
  });

  describe('R5. BGMManager fallback & fadeOut cancellation + dead track removal', () => {
    it('removes dead campus-mp3-sample track while preserving DEFAULT_BGM_TRACK_ID', () => {
      expect(DEFAULT_BGM_TRACK_ID).toBe('edcptk');
      expect(BGM_TRACKS.some((t) => t.id === 'campus-mp3-sample')).toBe(false);
    });

    it('file error fallback sets isPlaying = true and starts synth loop, and stops cleanly when disabled', async () => {
      vi.useFakeTimers();

      const fakeOsc = {
        type: 'sine',
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      const fakeGain = {
        gain: {
          value: 0.15,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      };
      const fakeFilter = {
        type: 'lowpass',
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
      };
      class FakeAudioContext {
        state = 'running';
        currentTime = 0;
        destination = {};
        resume = vi.fn().mockResolvedValue(undefined);
        createGain = vi.fn(() => fakeGain);
        createOscillator = vi.fn(() => fakeOsc);
        createBiquadFilter = vi.fn(() => fakeFilter);
      }

      const createdAudios: FakeAudio[] = [];

      class FakeAudio {
        onerror: ((e: unknown) => void) | null = null;
        onended: (() => void) | null = null;
        pause = vi.fn();
        play = vi.fn().mockRejectedValue(new Error('NotSupportedError'));
        src: string;
        loop = false;
        preload = '';
        volume = 1;
        constructor(url: string) {
          this.src = url;
          createdAudios.push(this);
        }
      }

      (globalThis as unknown as { Audio: typeof FakeAudio }).Audio = FakeAudio;
      (globalThis.window as unknown as { AudioContext: typeof FakeAudioContext }).AudioContext = FakeAudioContext;
      (globalThis.window as unknown as { location: { origin: string } }).location = { origin: 'http://localhost' };

      const mgr = new BGMManager();
      mgr.play('edcptk', false);
      expect(createdAudios.length).toBeGreaterThan(0);

      // Trigger file load failure -> should clean up audioElement, set isPlaying = true, start synth
      const failedAudio = createdAudios[createdAudios.length - 1]!;
      failedAudio.onerror?.(new Event('error'));
      // Flush microtask queue so rejected play() promise settles after onerror
      await Promise.resolve();
      await Promise.resolve();

      expect(failedAudio.pause).toHaveBeenCalled();
      expect(failedAudio.onerror).toBeNull();
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(true);
      expect((mgr as unknown as { synthInterval: number | null }).synthInterval).not.toBeNull();

      // Advance timer -> synth should produce notes because isPlaying === true
      vi.advanceTimersByTime(400);
      expect(fakeOsc.start).toHaveBeenCalled();

      // If disabled when error fires, should stop cleanly without starting synth
      mgr.stop();
      mgr.play('edcptk', false);
      const secondAudio = createdAudios[createdAudios.length - 1]!;
      (mgr as unknown as { isEnabled: boolean }).isEnabled = false;
      secondAudio.onerror?.(new Event('error'));
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(false);
      expect((mgr as unknown as { synthInterval: number | null }).synthInterval).toBeNull();

      mgr.destroy();
    });

    it('cancels pending fadeOut() timer when play() is called immediately afterward', async () => {
      vi.useFakeTimers();

      const fakeGain = {
        gain: {
          value: 0, // Also tests clamping from 0 -> 0.0001 to avoid RangeError
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      };
      class FakeAudioContext {
        state = 'running';
        currentTime = 0;
        destination = {};
        resume = vi.fn().mockResolvedValue(undefined);
        createGain = vi.fn(() => fakeGain);
        createOscillator = vi.fn(() => ({
          type: 'sine',
          frequency: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        }));
        createBiquadFilter = vi.fn(() => ({
          type: 'lowpass',
          frequency: { setValueAtTime: vi.fn() },
          connect: vi.fn(),
        }));
      }

      (globalThis.window as unknown as { AudioContext: typeof FakeAudioContext }).AudioContext = FakeAudioContext;

      const mgr = new BGMManager();
      mgr.play('neu-lofi', false);
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(true);

      // Force current gain to 0 to verify fadeOut clamps to 0.0001 before exponentialRampToValueAtTime
      fakeGain.gain.value = 0;
      const fadePromise = mgr.fadeOut(1000);
      expect(fakeGain.gain.setValueAtTime).toHaveBeenCalledWith(0.0001, 0);

      // Immediately start a new track before the 1000ms fadeOut completes
      mgr.play('tokt-upbeat', false);
      await fadePromise;

      // Advance past the old fadeOut timer -> newly started track must STILL be playing
      vi.advanceTimersByTime(1500);
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(true);
      expect(mgr.getCurrentTrackId()).toBe('tokt-upbeat');
      expect((mgr as unknown as { synthInterval: number | null }).synthInterval).not.toBeNull();

      mgr.destroy();
    });
  });

  describe('R6. secureRandomFloat cross-runtime Web Crypto safety', () => {
    it('uses globalThis.crypto.getRandomValues and returns values strictly in (0, 1)', () => {
      const spy = vi.spyOn(globalThis.crypto, 'getRandomValues');
      for (let i = 0; i < 50; i++) {
        const val = secureRandomFloat();
        expect(val).toBeGreaterThan(0);
        expect(val).toBeLessThan(1);
      }
      expect(spy).toHaveBeenCalledTimes(50);
    });
  });
});
