import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import { BGMManager } from '../src/audio/bgm-manager';
import { PickEngine } from '../src/core/engine';
import { globalEventBus } from '../src/core/event-bus';
import { store } from '../src/core/store';
import { UIOverlay } from '../src/ui/overlay';
import type { PickMode } from '../src/core/types';
import viteConfig, { stampSwCacheToken } from '../vite.config';

describe('Deep Audit Wave 5C Regressions', () => {
  let host: MockElement;
  let windowListeners: Record<string, Array<(e: unknown) => void>>;

  beforeEach(() => {
    const { mockDocument } = setupMockDOM();
    localStorage.clear();
    host = new MockElement('div');
    host.id = 'test-wave5c-host';
    host.setAttribute('data-ui', '');
    mockDocument.body.appendChild(host);

    windowListeners = {};
    const win = globalThis.window as unknown as {
      addEventListener: (t: string, fn: (e: unknown) => void) => void;
      removeEventListener: (t: string, fn: (e: unknown) => void) => void;
    };
    const origAdd = win.addEventListener;
    const origRemove = win.removeEventListener;
    win.addEventListener = (type: string, fn: (e: unknown) => void) => {
      if (!windowListeners[type]) windowListeners[type] = [];
      windowListeners[type]!.push(fn);
      origAdd(type, fn);
    };
    win.removeEventListener = (type: string, fn: (e: unknown) => void) => {
      if (windowListeners[type]) {
        windowListeners[type] = windowListeners[type]!.filter((f) => f !== fn);
      }
      origRemove(type, fn);
    };
  });

  afterEach(() => {
    store.setIsRunning(false);
    localStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('C1. BGMManager perceptual volume curve & auto-ducking', () => {
    it('applies pow(v, 1.5) perceptual curve to audioElement.volume while keeping raw getVolume() unchanged', async () => {
      vi.useFakeTimers();

      const createdAudios: FakeAudio[] = [];
      class FakeAudio {
        onerror: ((e: unknown) => void) | null = null;
        onended: (() => void) | null = null;
        pause = vi.fn();
        play = vi.fn().mockResolvedValue(undefined);
        src: string;
        loop = false;
        preload = '';
        volume = 1;
        muted = false;
        paused = false;
        duration = 60;
        currentTime = 0;
        constructor(url: string) {
          this.src = url;
          createdAudios.push(this);
        }
      }

      (globalThis as unknown as { Audio: typeof FakeAudio }).Audio = FakeAudio;
      (globalThis.window as unknown as { location: { origin: string } }).location = {
        origin: 'http://localhost',
      };

      const mgr = new BGMManager();
      mgr.setVolume(0.15);
      expect(mgr.getVolume()).toBe(0.15);

      mgr.play('edcptk', false);
      await Promise.resolve();

      expect(createdAudios).toHaveLength(1);
      const audioEl = createdAudios[0]!;
      expect(audioEl.volume).toBeLessThan(0.15);
      expect(audioEl.volume).toBeCloseTo(Math.pow(0.15, 1.5), 5);
      expect(mgr.getVolume()).toBe(0.15);

      mgr.destroy();
    });

    it('ducks multiplier toward 0.32 on round:start and restores to 1.0 on round:end/round:error without mutating raw volume', async () => {
      vi.useFakeTimers();

      const createdAudios: FakeDuckAudio[] = [];
      class FakeDuckAudio {
        onerror: ((e: unknown) => void) | null = null;
        onended: (() => void) | null = null;
        pause = vi.fn();
        play = vi.fn().mockResolvedValue(undefined);
        src: string;
        loop = false;
        preload = '';
        volume = 1;
        muted = false;
        paused = false;
        duration = 60;
        currentTime = 0;
        constructor(url: string) {
          this.src = url;
          createdAudios.push(this);
        }
      }

      (globalThis as unknown as { Audio: typeof FakeDuckAudio }).Audio = FakeDuckAudio;
      (globalThis.window as unknown as { location: { origin: string } }).location = {
        origin: 'http://localhost',
      };

      const mgr = new BGMManager();
      mgr.init({ bgmOn: true, bgmVolume: 0.5, bgmTrackId: 'edcptk' });
      await Promise.resolve();
      vi.advanceTimersByTime(800);

      const audioEl = createdAudios[createdAudios.length - 1]!;
      const fullEffective = Math.pow(0.5, 1.5);
      expect(mgr.getDuckMultiplier()).toBe(1.0);
      expect(audioEl.volume).toBeCloseTo(fullEffective, 4);

      // round:start -> ducks toward 0.32 over 250ms
      globalEventBus.emit('round:start', { round: 1, picksRequested: 1 });
      vi.advanceTimersByTime(300);
      expect(mgr.getDuckMultiplier()).toBeCloseTo(0.32, 3);
      expect(audioEl.volume).toBeCloseTo(fullEffective * 0.32, 4);
      expect(mgr.getVolume()).toBe(0.5);

      // round:end -> restores toward 1.0 over 600ms
      globalEventBus.emit('round:end', { round: 1 });
      vi.advanceTimersByTime(650);
      expect(mgr.getDuckMultiplier()).toBeCloseTo(1.0, 3);
      expect(audioEl.volume).toBeCloseTo(fullEffective, 4);
      expect(mgr.getVolume()).toBe(0.5);

      // round:start followed by round:error -> restores to 1.0
      globalEventBus.emit('round:start', { round: 2, picksRequested: 1 });
      vi.advanceTimersByTime(300);
      expect(mgr.getDuckMultiplier()).toBeCloseTo(0.32, 3);

      globalEventBus.emit('round:error', { code: 'TEST', message: 'test error' });
      vi.advanceTimersByTime(650);
      expect(mgr.getDuckMultiplier()).toBeCloseTo(1.0, 3);
      expect(mgr.getVolume()).toBe(0.5);

      mgr.destroy();
    });
  });

  describe('C1. PickEngine.abortActiveRound in-round skip', () => {
    it('aborts a long-running customRunner, invokes mode.abort(USER_SKIP), resolves valid PickResult, and emits zero round:error events', async () => {
      store.setPersons([
        { id: 'w5c-1', name: 'An', gender: 'nam', weight: 1, alive: true },
        { id: 'w5c-2', name: 'Bình', gender: 'nu', weight: 1, alive: true },
      ]);
      store.updateConfig({
        modeSelection: 'wave5c-mock-mode',
        modeWeights: { 'wave5c-mock-mode': 1 },
        picksPerRound: 1,
        removeAfterPick: false,
      });

      const modeAbortSpy = vi.fn();
      const mockMode: PickMode = {
        id: 'wave5c-mock-mode',
        name: 'Wave5C Mock Mode',
        description: 'Mock mode for Wave 5C skip test',
        weight: 1,
        run: vi.fn(() => new Promise<void>(() => {})),
        abort: modeAbortSpy,
      };
      PickEngine.registerMode(mockMode);

      const errorSpy = vi.fn();
      const unsubErr = globalEventBus.on('round:error', errorSpy);
      const completedSpy = vi.fn();
      const unsubCompleted = globalEventBus.on('pick:completed', completedSpy);

      try {
        expect(PickEngine.abortActiveRound('USER_SKIP')).toBe(false);

        const runnerAbortSpy = vi.fn();
        const hangingRunner = Object.assign(() => new Promise<void>(() => {}), {
          abort: runnerAbortSpy,
        });

        const roundPromise = PickEngine.requestRound({
          customRunner: hangingRunner,
          skipSurpriseIntro: true,
        });

        // Wait one tick so requestRound enters the race
        await Promise.resolve();
        expect(store.getState().isRunning).toBe(true);

        const aborted = PickEngine.abortActiveRound('USER_SKIP');
        expect(aborted).toBe(true);
        // Second call after trigger cleared returns false
        expect(PickEngine.abortActiveRound('USER_SKIP')).toBe(false);

        const result = await roundPromise;
        expect(result).not.toBeNull();
        expect(result!.modeId).toBe('wave5c-mock-mode');
        expect(result!.chosen).toHaveLength(1);
        expect(modeAbortSpy).toHaveBeenCalledWith('USER_SKIP');
        expect(runnerAbortSpy).toHaveBeenCalledWith('USER_SKIP');
        expect(errorSpy).not.toHaveBeenCalled();
        expect(completedSpy).toHaveBeenCalledTimes(1);
        expect(store.getState().isRunning).toBe(false);
      } finally {
        unsubErr();
        unsubCompleted();
      }
    });
  });

  describe('C1. UIOverlay #btn-skip-round & Escape shortcut', () => {
    it('renders #btn-skip-round only while isRunning is true and wires click & Escape to abortActiveRound', () => {
      store.setIsRunning(false);
      const overlay = new UIOverlay(host as unknown as HTMLElement);
      overlay.init();

      const abortSpy = vi.spyOn(PickEngine, 'abortActiveRound').mockReturnValue(true);

      // Not running -> button absent, Escape does NOT trigger skip
      expect(host.querySelector('#btn-skip-round')).toBeNull();
      const idleEsc = { key: 'Escape', preventDefault: vi.fn() };
      for (const fn of windowListeners.keydown || []) {
        fn(idleEsc);
      }
      expect(abortSpy).not.toHaveBeenCalled();

      // Running -> button rendered in host, click triggers USER_SKIP
      store.setIsRunning(true);
      const skipBtn = host.querySelector('#btn-skip-round') as HTMLElement | null;
      expect(skipBtn).not.toBeNull();
      expect(skipBtn!.textContent).toContain('Bỏ qua (Esc)');

      skipBtn!.click();
      expect(abortSpy).toHaveBeenCalledWith('USER_SKIP');

      // Escape while running -> preventDefault + abortActiveRound('USER_SKIP')
      abortSpy.mockClear();
      const runningEsc = { key: 'Escape', preventDefault: vi.fn() };
      for (const fn of windowListeners.keydown || []) {
        fn(runningEsc);
      }
      expect(runningEsc.preventDefault).toHaveBeenCalled();
      expect(abortSpy).toHaveBeenCalledWith('USER_SKIP');

      // Stopping -> button removed automatically
      store.setIsRunning(false);
      expect(host.querySelector('#btn-skip-round')).toBeNull();

      overlay.destroy();
    });
  });

  describe('C2. Dynamic Service Worker cache token stamping', () => {
    it('public/sw.js contains __SW_BUILD_TOKEN__ placeholder and vite.config.ts exports stampSwCacheToken plugin', () => {
      const swSrc = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8');
      expect(swSrc).toContain("const CACHE_NAME = 'ai-bi-hut-__SW_BUILD_TOKEN__';");

      expect(typeof stampSwCacheToken).toBe('function');
      const plugin = stampSwCacheToken('test-token');
      expect(plugin.name).toBe('stamp-sw-cache-token');
      expect(typeof plugin.closeBundle).toBe('function');

      const plugins = Array.isArray(viteConfig.plugins) ? viteConfig.plugins : [];
      const hasStampPlugin = plugins.some(
        (p) => p && typeof p === 'object' && 'name' in p && p.name === 'stamp-sw-cache-token'
      );
      expect(hasStampPlugin).toBe(true);
    });
  });
});
