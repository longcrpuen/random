import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import {
  escapeHtml,
  sanitizeImageUrl,
  escapeCssAttr,
  getFocusableElements,
  installFocusTrap,
} from '../src/ui/dom-utils';
import { ListModal } from '../src/ui/list-modal';
import { SettingsModal } from '../src/ui/settings-modal';
import { ResultModal } from '../src/ui/result-modal';
import { PickStatsModal, pickStatsModal } from '../src/ui/stats-modal';
import { UIOverlay } from '../src/ui/overlay';
import { renderPortraitDataUrl } from '../src/world/character-builder';
import {
  BGMManager,
  smoothstep,
  perceptualFadeIn,
  computeSoftLoopTiming,
  MANUAL_CROSSFADE_MS,
  SOFT_LOOP_CROSSFADE_MS,
  SOFT_LOOP_LEAD_SEC,
  COLD_START_FADE_MS,
  STOP_FADE_OUT_MS,
  RESUME_FADE_IN_MS,
} from '../src/audio/bgm-manager';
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

  describe('Wave 5A.1 Regressions', () => {
    const dispatchWindowKey = (init: Record<string, unknown>) => {
      const evt = {
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        repeat: false,
        shiftKey: false,
        ...init,
      };
      for (const fn of [...windowKeydownListeners]) {
        fn(evt);
      }
      return evt;
    };

    it('R1: promotes #btn-open-pick-stats to a header pill and gates debug-menu-container strictly under import.meta.env.DEV', () => {
      const overlay = new UIOverlay(host as unknown as HTMLElement);
      overlay.init();

      const topBar = host.querySelector('#top-bar');
      const statsBtn = host.querySelector('#btn-open-pick-stats');
      expect(topBar).not.toBeNull();
      expect(statsBtn).not.toBeNull();
      expect(statsBtn?.classList.contains('btn-header-pill')).toBe(true);
      expect(statsBtn?.closest('.debug-dropdown')).toBeNull();

      // Verify overlay source wraps debug-menu-container / btn-toggle-debug-menu / debug-menu-dropdown inside import.meta.env.DEV
      const overlaySrc = readFileSync(resolve(process.cwd(), 'src/ui/overlay.ts'), 'utf8');
      const devBlockMatch = overlaySrc.match(
        /const devDebugMenuHtml = import\.meta\.env\.DEV([\s\S]*?)const headerHtml =/
      );
      expect(devBlockMatch).not.toBeNull();
      expect(devBlockMatch![1]).toContain('debug-menu-container');
      expect(devBlockMatch![1]).toContain('btn-toggle-debug-menu');
      expect(devBlockMatch![1]).not.toContain('btn-open-pick-stats');

      overlay.destroy();
    });

    it('R3: ListModal closes activePresetPopover on first Escape and closes ListModal on second Escape', () => {
      const modal = new ListModal(host as unknown as HTMLElement);
      modal.open();
      expect(modal.isOpen).toBe(true);

      const activePerson = store.getActiveList().persons[0]!;
      const anchor = host.querySelector('.btn-avatar-preset') as unknown as HTMLElement;
      expect(anchor).not.toBeNull();

      modal.showSpeciesPickerPopover(anchor, activePerson.id);
      expect(document.body.querySelector('.species-picker-popover')).not.toBeNull();

      // First Escape closes only the popover; ListModal stays open
      const firstEsc = dispatchWindowKey({ key: 'Escape', code: 'Escape' });
      expect(firstEsc.preventDefault).toHaveBeenCalled();
      expect(document.body.querySelector('.species-picker-popover')).toBeNull();
      expect(modal.isOpen).toBe(true);

      // Second Escape closes ListModal
      const secondEsc = dispatchWindowKey({ key: 'Escape', code: 'Escape' });
      expect(secondEsc.preventDefault).toHaveBeenCalled();
      expect(modal.isOpen).toBe(false);
      expect(host.innerHTML).toBe('');
      modal.destroy();
    });

    it('R3: SettingsModal closes cleanly on Escape and resets isDraggingSlider', () => {
      const modal = new SettingsModal(host as unknown as HTMLElement);
      modal.open();
      expect(modal.isOpen).toBe(true);

      (modal as unknown as { isDraggingSlider: boolean }).isDraggingSlider = true;
      const esc = dispatchWindowKey({ key: 'Escape', code: 'Escape' });
      expect(esc.preventDefault).toHaveBeenCalled();
      expect(modal.isOpen).toBe(false);
      expect((modal as unknown as { isDraggingSlider: boolean }).isDraggingSlider).toBe(false);
      expect(host.innerHTML).toBe('');
      modal.destroy();
    });

    it('R3: installFocusTrap wraps Tab last -> first and Shift+Tab first -> last and restores focus', () => {
      const triggerBtn = new MockElement('button');
      triggerBtn.id = 'outside-trigger';
      const triggerFocusSpy = vi.spyOn(triggerBtn, 'focus');
      document.body.appendChild(triggerBtn as unknown as HTMLElement);
      (document as unknown as { activeElement: unknown }).activeElement = triggerBtn;

      const root = new MockElement('div');
      const btn1 = new MockElement('button');
      btn1.id = 'trap-btn-1';
      const disabledBtn = new MockElement('button');
      disabledBtn.setAttribute('disabled', '');
      const hiddenInput = new MockElement('input');
      hiddenInput.setAttribute('type', 'hidden');
      const btn2 = new MockElement('button');
      btn2.id = 'trap-btn-2';
      const btn3 = new MockElement('button');
      btn3.id = 'trap-btn-3';

      const f1 = vi.spyOn(btn1, 'focus');
      const f3 = vi.spyOn(btn3, 'focus');

      root.appendChild(btn1);
      root.appendChild(disabledBtn);
      root.appendChild(hiddenInput);
      root.appendChild(btn2);
      root.appendChild(btn3);

      const focusables = getFocusableElements(root as unknown as HTMLElement);
      expect(focusables).toHaveLength(3);
      expect(focusables[0]).toBe(btn1);
      expect(focusables[2]).toBe(btn3);

      const cleanup = installFocusTrap(root as unknown as HTMLElement);
      expect(f1).toHaveBeenCalledTimes(1);

      // Tab from last -> wraps to first
      (document as unknown as { activeElement: unknown }).activeElement = btn3;
      const tabLast = dispatchWindowKey({ key: 'Tab', code: 'Tab', shiftKey: false });
      expect(tabLast.preventDefault).toHaveBeenCalled();
      expect(f1).toHaveBeenCalledTimes(2);

      // Shift+Tab from first -> wraps to last
      (document as unknown as { activeElement: unknown }).activeElement = btn1;
      const shiftTabFirst = dispatchWindowKey({ key: 'Tab', code: 'Tab', shiftKey: true });
      expect(shiftTabFirst.preventDefault).toHaveBeenCalled();
      expect(f3).toHaveBeenCalledTimes(1);

      // Cleanup removes listener and restores previous focus
      cleanup();
      expect(triggerFocusSpy).toHaveBeenCalledTimes(1);
    });

    it('R5: BGMManager unity-sum smoothstep crossfade cancels superseded transitions cleanly and ramps volume smoothly on track switch & stop', async () => {
      vi.useFakeTimers();

      expect(smoothstep(0)).toBe(0);
      expect(smoothstep(0.5)).toBeCloseTo(0.5, 5);
      expect(smoothstep(1)).toBe(1);
      expect(smoothstep(0.5) + (1 - smoothstep(0.5))).toBeCloseTo(1, 5);

      const createdAudios: FakeCrossfadeAudio[] = [];
      class FakeCrossfadeAudio {
        onerror: ((e: unknown) => void) | null = null;
        onended: (() => void) | null = null;
        pause = vi.fn();
        play = vi.fn().mockResolvedValue(undefined);
        src: string;
        loop = false;
        preload = '';
        volume = 1;
        duration = 30;
        currentTime = 0;
        constructor(url: string) {
          this.src = url;
          createdAudios.push(this);
        }
      }

      const createdGains: Array<{
        gain: {
          value: number;
          setValueAtTime: ReturnType<typeof vi.fn>;
          linearRampToValueAtTime: ReturnType<typeof vi.fn>;
          exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
        };
        connect: ReturnType<typeof vi.fn>;
        disconnect: ReturnType<typeof vi.fn>;
      }> = [];

      class FakeAudioContext {
        state = 'running';
        currentTime = 0;
        destination = {};
        resume = vi.fn().mockResolvedValue(undefined);
        createGain = vi.fn(() => {
          const g = {
            gain: {
              value: 0.2,
              setValueAtTime: vi.fn(),
              linearRampToValueAtTime: vi.fn(),
              exponentialRampToValueAtTime: vi.fn(),
            },
            connect: vi.fn(),
            disconnect: vi.fn(),
          };
          createdGains.push(g);
          return g;
        });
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

      (globalThis as unknown as { Audio: typeof FakeCrossfadeAudio }).Audio = FakeCrossfadeAudio;
      (globalThis.window as unknown as { AudioContext: typeof FakeAudioContext }).AudioContext = FakeAudioContext;
      (globalThis.window as unknown as { location: { origin: string } }).location = { origin: 'http://localhost' };

      const mgr = new BGMManager();
      mgr.setVolume(0.4);
      mgr.play('edcptk', false);
      await Promise.resolve();
      expect(createdAudios).toHaveLength(1);
      const firstAudio = createdAudios[0]!;
      expect(firstAudio.volume).toBeCloseTo(Math.pow(0.4, 1.5), 3);

      // 1. Switch File -> Synth while playing -> starts crossfade (firstAudio fades out, synth fades in)
      mgr.setTrack('neu-lofi');
      vi.advanceTimersByTime(150);
      expect(firstAudio.volume).toBeLessThan(0.4);
      expect(firstAudio.pause).not.toHaveBeenCalled();

      // 2. Rapidly supersede mid-fade by switching to another Synth track -> cancels old crossfade cleanly & keeps new track alive
      mgr.setTrack('tokt-upbeat');
      expect(firstAudio.pause).toHaveBeenCalled();
      expect(mgr.getCurrentTrackId()).toBe('tokt-upbeat');

      // Advance past full crossfade duration -> new track stays playing
      vi.advanceTimersByTime(MANUAL_CROSSFADE_MS + 100);
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(true);
      expect(mgr.getCurrentTrackId()).toBe('tokt-upbeat');
      expect((mgr as unknown as { synthInterval: number | null }).synthInterval).not.toBeNull();

      // Verify linearRampToValueAtTime was invoked for smooth WebAudio ramp
      expect(createdGains.some((g) => g.gain.linearRampToValueAtTime.mock.calls.length > 0)).toBe(true);

      // 3. Soft-loop crossfade near end of file track spawns a fresh deck and fades out the old deck
      mgr.play('edcptk', false);
      await Promise.resolve();
      vi.advanceTimersByTime(MANUAL_CROSSFADE_MS + 100);
      const loopSrcAudio = createdAudios[createdAudios.length - 1]!;
      const countBeforeLoop = createdAudios.length;
      loopSrcAudio.duration = 20;
      loopSrcAudio.currentTime = 17.5;
      vi.advanceTimersByTime(200);
      expect(createdAudios.length).toBe(countBeforeLoop + 1);
      expect(loopSrcAudio.loop).toBe(false);
      vi.advanceTimersByTime(SOFT_LOOP_CROSSFADE_MS + 100);
      expect(loopSrcAudio.pause).toHaveBeenCalled();

      // 4. Smooth 250ms fade-out stop on manual disable -> ramps down over STOP_FADE_OUT_MS then stops cleanly
      mgr.setEnabled(false);
      expect((mgr as unknown as { isPlaying: boolean }).isPlaying).toBe(false);
      vi.advanceTimersByTime(STOP_FADE_OUT_MS + 50);
      expect((mgr as unknown as { synthInterval: number | null }).synthInterval).toBeNull();
      expect((mgr as unknown as { audioElement: unknown }).audioElement).toBeNull();

      mgr.destroy();
    });
  });

  describe('Wave 5A.2 Regressions', () => {
    it('R1: index.html loads full Vietnamese weights without legacy &subset=vietnamese and index.css inherits fonts on form controls', () => {
      const htmlSrc = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
      expect(htmlSrc).toContain(
        'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap'
      );
      expect(htmlSrc).not.toContain('subset=vietnamese');

      const cssSrc = readFileSync(resolve(process.cwd(), 'src/ui/index.css'), 'utf8');
      expect(cssSrc).toMatch(/button,\s*input,\s*select,\s*textarea\s*\{\s*font-family:\s*inherit;/);
      expect(cssSrc).not.toMatch(/font-family:[^;]*cursive/);
    });

    it('R2: PickStatsModal and #btn-open-pick-stats render unified SVG icons with zero raw 📊/🏆 emojis and non-overlapping sim chart classes', () => {
      const overlay = new UIOverlay(host as unknown as HTMLElement);
      overlay.init();

      const statsBtn = host.querySelector('#btn-open-pick-stats');
      expect(statsBtn).not.toBeNull();
      expect(statsBtn!.querySelector('svg')).not.toBeNull();
      expect(statsBtn!.textContent).not.toContain('📊');
      expect(host.innerHTML).toContain('<svg');
      expect(host.innerHTML).not.toContain('📊');

      const modalHost = new MockElement('div');
      modalHost.id = 'modal-host';
      document.body.appendChild(modalHost as unknown as HTMLElement);

      const modal = new PickStatsModal(modalHost as unknown as HTMLElement);
      modal.open();
      modal.runSimulation(200);

      const modalBackdrop = modalHost.querySelector('#pick-stats-modal');
      expect(modalBackdrop).not.toBeNull();
      const modalHtml = modalBackdrop!.innerHTML;
      expect(modalHtml).toContain('<svg');
      expect(modalBackdrop!.querySelectorAll('svg').length).toBeGreaterThan(0);
      expect(modalHtml).not.toContain('📊');
      expect(modalHtml).not.toContain('🏆');
      expect(modalHtml).not.toContain('📜');
      expect(modalHtml).not.toContain('🗑️');
      expect(modalHtml).toContain('pick-stats-sim-chart');
      expect(modalHtml).toContain('pick-stats-sim-col');
      expect(modalHtml).toContain('pick-stats-sim-label');

      modal.destroy();
      overlay.destroy();
    });

    it('R3: smoothstep() satisfies boundary values, clamping, and unity-sum invariant across [0, 1]', () => {
      expect(smoothstep(-0.5)).toBe(0);
      expect(smoothstep(0)).toBe(0);
      expect(smoothstep(0.5)).toBeCloseTo(0.5, 6);
      expect(smoothstep(1)).toBe(1);
      expect(smoothstep(1.5)).toBe(1);
      expect(smoothstep(Number.NaN)).toBe(0);

      for (const x of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
        const gIn = smoothstep(x);
        const gOut = 1 - smoothstep(x);
        expect(gIn + gOut).toBeCloseTo(1, 10);
      }
    });

    it('R3: perceptualFadeIn() matches Bông -40dB..0dB curve boundaries and is strictly monotonic', () => {
      expect(perceptualFadeIn(-1)).toBe(0);
      expect(perceptualFadeIn(0)).toBe(0);
      expect(perceptualFadeIn(0.02)).toBeGreaterThan(0);
      expect(perceptualFadeIn(0.02)).toBeLessThan(0.02);
      expect(perceptualFadeIn(0.5)).toBeCloseTo(0.1, 5); // -20 dB midpoint
      expect(perceptualFadeIn(1)).toBe(1);
      expect(perceptualFadeIn(2)).toBe(1);

      let prev = 0;
      for (let i = 1; i <= 20; i++) {
        const cur = perceptualFadeIn(i / 20);
        expect(cur).toBeGreaterThan(prev);
        prev = cur;
      }
    });

    it('R3: BGMManager uses Bông timing constants and safely caps soft-loop lead for short tracks', async () => {
      vi.useFakeTimers();

      expect(MANUAL_CROSSFADE_MS).toBe(1200);
      expect(SOFT_LOOP_CROSSFADE_MS).toBe(3000);
      expect(SOFT_LOOP_LEAD_SEC).toBe(3.0);
      expect(COLD_START_FADE_MS).toBe(700);
      expect(STOP_FADE_OUT_MS).toBe(250);
      expect(RESUME_FADE_IN_MS).toBe(400);

      // Short track (4s) caps leadSec to 1.0s (25%) and crossfadeMs to 1000ms
      expect(computeSoftLoopTiming(4)).toEqual({ leadSec: 1.0, crossfadeMs: 1000 });
      // Long track (30s) uses full 3.0s lead and 3000ms crossfade
      expect(computeSoftLoopTiming(30)).toEqual({ leadSec: 3.0, crossfadeMs: 3000 });
      // Ultra-short / invalid durations skip soft-loop
      expect(computeSoftLoopTiming(0.4)).toBeNull();
      expect(computeSoftLoopTiming(Number.NaN)).toBeNull();

      const createdAudios: FakeWave5a2Audio[] = [];
      class FakeWave5a2Audio {
        onerror: ((e: unknown) => void) | null = null;
        onended: (() => void) | null = null;
        pause = vi.fn();
        play = vi.fn().mockResolvedValue(undefined);
        src: string;
        loop = false;
        preload = '';
        volume = 1;
        duration = 4; // Short 4-second track
        currentTime = 0;
        constructor(url: string) {
          this.src = url;
          createdAudios.push(this);
        }
      }
      (globalThis as unknown as { Audio: typeof FakeWave5a2Audio }).Audio = FakeWave5a2Audio;
      (globalThis.window as unknown as { location: { origin: string } }).location = { origin: 'http://localhost' };

      const mgr = new BGMManager();
      mgr.setVolume(0.5);

      // Cold-start fade-in uses perceptualFadeIn over COLD_START_FADE_MS (700ms)
      mgr.play('edcptk', true);
      await Promise.resolve();
      const firstAudio = createdAudios[0]!;
      expect(firstAudio.volume).toBe(0);
      vi.advanceTimersByTime(350); // Midpoint (~0.5 -> ~0.1 * 0.5 = 0.05)
      expect(firstAudio.volume).toBeGreaterThan(0);
      expect(firstAudio.volume).toBeLessThan(0.15);
      vi.advanceTimersByTime(400);
      expect(firstAudio.volume).toBeCloseTo(Math.pow(0.5, 1.5), 3);

      // Short 4s track does NOT trigger soft-loop at t = 2.5s (lead capped to 1.0s => triggers at >= 3.0s)
      firstAudio.currentTime = 2.5;
      vi.advanceTimersByTime(200);
      expect(createdAudios).toHaveLength(1);

      // Triggers soft-loop at t = 3.1s (>= 4 - 1.0) and finishes capped 1000ms crossfade
      firstAudio.currentTime = 3.1;
      vi.advanceTimersByTime(200);
      expect(createdAudios).toHaveLength(2);
      expect(firstAudio.pause).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1100);
      expect(firstAudio.pause).toHaveBeenCalled();

      // Disable fades out over STOP_FADE_OUT_MS (250ms) and disposes cleanly
      const secondAudio = createdAudios[1]!;
      mgr.setEnabled(false);
      vi.advanceTimersByTime(100);
      expect(secondAudio.volume).toBeLessThan(0.5);
      expect(secondAudio.pause).not.toHaveBeenCalled();
      vi.advanceTimersByTime(200);
      expect(secondAudio.pause).toHaveBeenCalled();

      mgr.destroy();
    });
  });
});
