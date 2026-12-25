import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import {
  saveRosterState,
  loadRosterStateOnBoot,
  KEY_SAVED_LISTS,
  STORAGE_KEY_LISTS,
  KEY_ACTIVE_LIST_ID,
  KEY_ACTIVE_PEOPLE_SNAPSHOT,
  STORAGE_KEY_CONFIG,
} from '../src/core/roster-storage';
import { AppStore, store } from '../src/core/store';
import { globalEventBus } from '../src/core/event-bus';
import { ChoreoTimeline, runSafeAnimationPhase } from '../src/core/choreo';
import { Engine } from '../src/core/engine';
import { WorldScene } from '../src/world/scene';
import { TOKTMonumentController } from '../src/world/tokt-monument';
import { UIOverlay } from '../src/ui/overlay';
import { SettingsModal } from '../src/ui/settings-modal';
import { SeasonalHudOverlayManager } from '../src/ui/seasonal-hud-overlay';
import { showSurpriseRoulette } from '../src/ui/surprise-roulette';
import { exportResultToCanvas, truncateCanvasText } from '../src/ui/export-canvas';
import { soundEffects } from '../src/audio/sound-effects';
import { BGMManager } from '../src/audio/bgm-manager';
import { PersonSprite } from '../src/world/person-sprite';
import {
  detectDisplayRefreshRate,
  observeMeasuredFps,
  resetRefreshRateDetectionForTesting,
  setDetectedRefreshRateForTesting,
} from '../src/core/display-refresh-rate';
import { getEffectiveDowngradeFpsThreshold } from '../src/core/adaptive-quality';
import type { NamedList, Person, PickMode, PickResult } from '../src/core/types';

describe('Deep Audit Wave 5B Regressions', () => {
  let host: MockElement;
  let windowListeners: Record<string, Array<(e: unknown) => void>>;

  beforeEach(() => {
    const { mockDocument } = setupMockDOM();
    localStorage.clear();
    host = new MockElement('div');
    host.id = 'test-wave5b-host';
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

  describe('R1. Storage deduplication, snapshot safety & export/import integrity', () => {
    it('strips inline data:image base64 avatars from localStorage, omits duplicate config blobs & members arrays, and preserves RAM state', () => {
      const base64Avatar = 'data:image/png;base64,' + 'A'.repeat(2048);
      const persons: Person[] = [
        {
          id: 'p-1',
          name: 'An',
          gender: 'nam',
          weight: 1,
          alive: true,
          avatar: base64Avatar,
          customAvatar: base64Avatar,
          presetId: 'cow',
        },
        {
          id: 'p-2',
          name: 'Bình',
          gender: 'nu',
          weight: 2,
          alive: true,
          avatar: 'cat',
        },
      ];
      const lists: NamedList[] = [
        {
          id: 'list-a',
          name: 'Nhóm A',
          persons,
          createdAt: 1000,
          updatedAt: 1000,
        },
      ];

      const res = saveRosterState(lists, 'list-a', persons);

      // In-memory state retains full base64 avatar
      expect(res.currentPeople[0]?.avatar).toBe(base64Avatar);
      expect(res.currentPeople[0]?.customAvatar).toBe(base64Avatar);

      // localStorage payloads strip inline data:image/* while keeping non-base64 preset/URL strings
      const rawDict = localStorage.getItem(KEY_SAVED_LISTS) || '';
      const rawLists = localStorage.getItem(STORAGE_KEY_LISTS) || '';
      const rawSnap = localStorage.getItem(KEY_ACTIVE_PEOPLE_SNAPSHOT) || '';

      expect(rawDict).not.toContain('data:image/');
      expect(rawLists).not.toContain('data:image/');
      expect(rawSnap).not.toContain('data:image/');

      const parsedDict = JSON.parse(rawDict);
      expect(parsedDict['list-a'].members).toBeUndefined();
      expect(parsedDict['list-a'].persons[0].avatar).toBeUndefined();
      expect(parsedDict['list-a'].persons[0].customAvatar).toBeUndefined();
      expect(parsedDict['list-a'].persons[0].presetId).toBe('cow');
      expect(parsedDict['list-a'].persons[1].avatar).toBe('cat');

      const parsedLists = JSON.parse(rawLists);
      expect(parsedLists[0].members).toBeUndefined();

      // Does not write savedLists or people into STORAGE_KEY_CONFIG
      const rawCfg = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (rawCfg) {
        const cfg = JSON.parse(rawCfg);
        expect(cfg.savedLists).toBeUndefined();
        expect(cfg.people).toBeUndefined();
      }
    });

    it('prevents KEY_ACTIVE_PEOPLE_SNAPSHOT from cross-overwriting another list with identical length', () => {
      const listA: NamedList = {
        id: 'list-a',
        name: 'List A',
        persons: [
          { id: 'a-1', name: 'Alice', gender: 'nu', weight: 1, alive: true },
          { id: 'a-2', name: 'Alex', gender: 'nam', weight: 1, alive: true },
        ],
        createdAt: 1,
        updatedAt: 1,
      };
      const listB: NamedList = {
        id: 'list-b',
        name: 'List B',
        persons: [
          { id: 'b-1', name: 'Bob', gender: 'nam', weight: 1, alive: true },
          { id: 'b-2', name: 'Bella', gender: 'nu', weight: 1, alive: true },
        ],
        createdAt: 2,
        updatedAt: 2,
      };

      saveRosterState([listA, listB], 'list-b', listB.persons);

      // 1. New structured snapshot belonging to list-a must NOT overwrite active list-b
      localStorage.setItem(
        KEY_ACTIVE_PEOPLE_SNAPSHOT,
        JSON.stringify({ activeListId: 'list-a', persons: listA.persons })
      );
      let boot = loadRosterStateOnBoot();
      expect(boot.activeListId).toBe('list-b');
      expect(boot.currentPeople.map((p) => p.id)).toEqual(['b-1', 'b-2']);

      // 2. Legacy array snapshot from list-a (same length = 2, disjoint IDs) must NOT overwrite list-b
      localStorage.setItem(KEY_ACTIVE_PEOPLE_SNAPSHOT, JSON.stringify(listA.persons));
      boot = loadRosterStateOnBoot();
      expect(boot.currentPeople.map((p) => p.id)).toEqual(['b-1', 'b-2']);

      // 3. Legacy array snapshot matching list-b IDs still hydrates cleanly for backwards compatibility
      const updatedListB = [
        { id: 'b-1', name: 'Bob', gender: 'nam', weight: 1, alive: false },
        { id: 'b-2', name: 'Bella', gender: 'nu', weight: 1, alive: true },
      ];
      localStorage.setItem(KEY_ACTIVE_PEOPLE_SNAPSHOT, JSON.stringify(updatedListB));
      boot = loadRosterStateOnBoot();
      expect(boot.currentPeople[0]?.alive).toBe(false);
      expect(boot.currentPeople[1]?.alive).toBe(true);
    });

    it('continues reading legacy members arrays on boot', () => {
      localStorage.setItem(
        KEY_SAVED_LISTS,
        JSON.stringify({
          'legacy-1': {
            id: 'legacy-1',
            name: 'Legacy List',
            members: [{ id: 'm-1', name: 'Minh', gender: 'nam', weight: 1, alive: true }],
          },
        })
      );
      localStorage.setItem(KEY_ACTIVE_LIST_ID, 'legacy-1');
      const boot = loadRosterStateOnBoot();
      expect(boot.activeListId).toBe('legacy-1');
      expect(boot.currentPeople).toHaveLength(1);
      expect(boot.currentPeople[0]?.name).toBe('Minh');
    });

    it('deduplicates localStorage roster writes to 1 pass per store mutation', () => {
      const appStore = new AppStore();
      const spy = vi.spyOn(appStore, 'syncSavedListsToStorage');

      appStore.updateActivePersons([
        { id: 'u-1', name: 'A', gender: 'nam', weight: 1, alive: true },
        { id: 'u-2', name: 'B', gender: 'nu', weight: 1, alive: true },
      ]);
      expect(spy).toHaveBeenCalledTimes(1);

      spy.mockClear();
      appStore.togglePersonParticipation('u-1');
      expect(spy).toHaveBeenCalledTimes(1);

      spy.mockClear();
      appStore.removePersonPermanently('u-2');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('eliminatePersons emits person:eliminated with alive === false after state update', () => {
      const appStore = new AppStore();
      appStore.updateActivePersons([
        { id: 'e-1', name: 'Chi', gender: 'nu', weight: 1, alive: true },
      ]);

      const received: Array<{ alive: boolean; stateAlive: boolean | undefined }> = [];
      const unsub = globalEventBus.on('person:eliminated', ({ person }) => {
        const statePerson = appStore.getState().persons.find((p) => p.id === person.id);
        received.push({ alive: person.alive, stateAlive: statePerson?.alive });
      });

      appStore.eliminatePersons(['e-1']);
      unsub();

      expect(received).toEqual([{ alive: false, stateAlive: false }]);
    });

    it('exportToJSON preserves presetId, customAvatar, avatarUrl, eliminated, genderWarning and importFromJSON merges tributeBanner/quips/cowDialogue', async () => {
      const appStore = new AppStore();
      appStore.updateActivePersons([
        {
          id: 'exp-1',
          name: 'Dương',
          gender: 'khac',
          weight: 2,
          alive: false,
          eliminated: true,
          presetId: 'duck',
          customAvatar: 'https://example.com/custom.png',
          avatarUrl: 'https://example.com/avatar.png',
          genderWarning: true,
        },
      ]);

      const rawJson = await appStore.exportToJSON();
      const parsed = JSON.parse(rawJson);
      const exportedPerson = parsed.lists[0].persons[0];
      expect(exportedPerson.presetId).toBe('duck');
      expect(exportedPerson.customAvatar).toBe('https://example.com/custom.png');
      expect(exportedPerson.avatarUrl).toBe('https://example.com/avatar.png');
      expect(exportedPerson.eliminated).toBe(true);
      expect(exportedPerson.genderWarning).toBe(true);

      // Merge mode should respect canonical tributeBanner, quips, and cowDialogue
      const mergePayload = JSON.stringify({
        version: 2,
        lists: [
          {
            id: 'imported-merge',
            name: 'Merged List',
            persons: [
              {
                id: 'm-p1',
                name: 'Lan',
                gender: 'nu',
                weight: 1,
                alive: true,
                presetId: 'cat',
                avatarUrl: 'https://example.com/lan.png',
              },
            ],
          },
        ],
        config: { tributeBanner: true },
        quips: ['Câu thoại merge độc nhất!'],
        cowDialogue: { lockTarget: ['Bò merge khóa mục tiêu!'] },
      });

      const importRes = await appStore.importFromJSON(mergePayload, { mode: 'merge' });
      expect(importRes.success).toBe(true);
      expect(appStore.getState().config.tributeBanner).toBe(true);
      expect(appStore.getState().config.showTributeBanner).toBe(true);
      expect(appStore.getState().quips).toContain('Câu thoại merge độc nhất!');
      expect(appStore.getState().cowDialogue.lockTarget).toContain('Bò merge khóa mục tiêu!');
    });
  });

  describe('R2. WorldScene resize debounce & TOKTMonumentController timer cleanup', () => {
    it('TOKTMonumentController cancels pending impact setTimeout on reset() and destroy()', () => {
      vi.useFakeTimers();
      const tokt = new TOKTMonumentController(1);
      const onDone = vi.fn();

      tokt.triggerGroundImpactCracks(onDone);
      tokt.reset();
      vi.advanceTimersByTime(1500);
      expect(onDone).not.toHaveBeenCalled();

      tokt.triggerGroundImpactCracks(onDone);
      tokt.destroy();
      vi.advanceTimersByTime(1500);
      expect(onDone).not.toHaveBeenCalled();
    });

    it('debounces rapid window resize events to 1 buildWorld call and cancels pending resize on destroy', async () => {
      vi.useFakeTimers();
      const { Application, Container } = await import('pixi.js');
      const fakeCanvas = new MockElement('canvas');
      const fakeStage = new Container();
      const fakeTicker = { maxFPS: 60, add: vi.fn() };
      const fakeResize = vi.fn();
      const fakeDestroy = vi.fn();

      vi.spyOn(Application.prototype, 'init').mockImplementation(async function (this: unknown) {
        Object.defineProperties(this, {
          canvas: { value: fakeCanvas, configurable: true },
          stage: { value: fakeStage, configurable: true },
          ticker: { value: fakeTicker, configurable: true },
          screen: { value: { width: 1280, height: 720 }, configurable: true },
          renderer: { value: { resolution: 1, resize: vi.fn() }, configurable: true },
          resize: { value: fakeResize, configurable: true },
          destroy: { value: fakeDestroy, configurable: true },
        });
      });

      const scene = new WorldScene();
      const buildSpy = vi.spyOn(scene, 'buildWorld').mockImplementation(() => {});
      const reclampSpy = vi
        .spyOn(scene.crowdManager, 'reclampAllToStageBounds')
        .mockImplementation(() => {});

      const origRaf = globalThis.requestAnimationFrame;
      const origCancelRaf = globalThis.cancelAnimationFrame;
      let rafSeq = 1;
      const rafCallbacks = new Map<number, FrameRequestCallback>();
      globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
        const id = rafSeq++;
        rafCallbacks.set(id, cb);
        return id;
      }) as typeof requestAnimationFrame;
      globalThis.cancelAnimationFrame = ((id: number) => {
        rafCallbacks.delete(id);
      }) as typeof cancelAnimationFrame;

      try {
        await scene.init(host as unknown as HTMLElement);
        expect(buildSpy).toHaveBeenCalledTimes(1); // initial buildWorld
        buildSpy.mockClear();
        reclampSpy.mockClear();

        // Fire 5 rapid consecutive resize events
        const resizeFns = windowListeners['resize'] || [];
        expect(resizeFns.length).toBeGreaterThan(0);
        for (let i = 0; i < 5; i++) {
          resizeFns.forEach((fn) => fn(new Event('resize')));
          vi.advanceTimersByTime(10);
        }

        // Not yet rebuilt before 60ms quiet period
        expect(buildSpy).toHaveBeenCalledTimes(0);

        // Advance past 60ms debounce -> schedules 1 RAF
        vi.advanceTimersByTime(60);
        expect(rafCallbacks.size).toBe(1);
        for (const [id, cb] of Array.from(rafCallbacks.entries())) {
          rafCallbacks.delete(id);
          cb(performance.now());
        }

        expect(fakeResize).toHaveBeenCalledTimes(1);
        expect(buildSpy).toHaveBeenCalledTimes(1);
        expect(reclampSpy).toHaveBeenCalledTimes(1);

        // Now fire resize and immediately destroy() before debounce elapses
        buildSpy.mockClear();
        resizeFns.forEach((fn) => fn(new Event('resize')));
        scene.destroy();
        vi.advanceTimersByTime(200);
        expect(buildSpy).toHaveBeenCalledTimes(0);
        expect(rafCallbacks.size).toBe(0);
      } finally {
        globalThis.requestAnimationFrame = origRaf;
        globalThis.cancelAnimationFrame = origCancelRaf;
      }
    });
  });

  describe('R3. UIOverlay, SettingsModal, SeasonalHudOverlay & SurpriseRoulette', () => {
    it('UIOverlay.destroy() removes store and globalEventBus subscriptions', () => {
      const overlayHost = new MockElement('div');
      overlayHost.id = 'ui-overlay-test';
      document.body.appendChild(overlayHost as unknown as Node);

      const beforeListeners = globalEventBus.getActiveListenerCount();
      const overlay = new UIOverlay(overlayHost as unknown as HTMLElement);
      overlay.init();
      expect(globalEventBus.getActiveListenerCount()).toBeGreaterThan(beforeListeners);

      overlay.destroy();
      expect(globalEventBus.getActiveListenerCount()).toBe(beforeListeners);
    });

    it('SettingsModal releases isDraggingSlider on window pointerup and unsubscribes on destroy', () => {
      const modal = new SettingsModal(host as unknown as HTMLElement);
      modal.open();

      const syncSpy = vi.spyOn(modal, 'syncInPlace');
      (modal as unknown as { isDraggingSlider: boolean }).isDraggingSlider = true;

      // While dragging, syncInPlace is blocked
      store.updateConfig({ soundVolume: 0.7 });
      expect(syncSpy).not.toHaveBeenCalled();

      // Releasing pointer outside slider track on window clears isDraggingSlider
      const pointerUpFns = windowListeners['pointerup'] || [];
      expect(pointerUpFns.length).toBeGreaterThan(0);
      pointerUpFns.forEach((fn) => fn(new Event('pointerup')));
      expect((modal as unknown as { isDraggingSlider: boolean }).isDraggingSlider).toBe(false);

      // Now syncInPlace resumes on external store updates
      store.updateConfig({ soundVolume: 0.6 });
      expect(syncSpy).toHaveBeenCalled();

      // destroy() unsubscribes store listener
      syncSpy.mockClear();
      modal.destroy();
      modal.isOpen = true;
      store.updateConfig({ soundVolume: 0.5 });
      expect(syncSpy).not.toHaveBeenCalled();
    });

    it('SeasonalHudOverlayManager guards autumn leaves when document.hidden and does not duplicate mouseenter listeners', () => {
      vi.useFakeTimers();
      const topBar = new MockElement('div');
      topBar.id = 'top-bar';
      const bottomBar = new MockElement('div');
      bottomBar.id = 'bottom-bar';
      const pickBtn = new MockElement('button');
      pickBtn.id = 'btn-pick-action';
      document.body.appendChild(topBar as unknown as Node);
      document.body.appendChild(bottomBar as unknown as Node);
      document.body.appendChild(pickBtn as unknown as Node);

      const addSpy = vi.spyOn(bottomBar, 'addEventListener');
      const removeSpy = vi.spyOn(bottomBar, 'removeEventListener');

      const mgr = SeasonalHudOverlayManager.getInstance();
      mgr.mount();
      mgr.mount();
      expect(addSpy).toHaveBeenCalledWith('mouseenter', expect.any(Function));
      expect(removeSpy).toHaveBeenCalledWith('mouseenter', expect.any(Function));

      // Autumn interval must not spawn leaves when document.hidden === true
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      mgr.applySeason('autumn');
      vi.advanceTimersByTime(6500);
      const leafStage = document.getElementById('hud-falling-leaf-stage');
      expect(leafStage?.children.length ?? 0).toBe(0);

      mgr.destroy();
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    });

    it('showSurpriseRoulette aborts cleanly on AbortSignal, removes banner, and skips post-abort sounds', async () => {
      vi.useFakeTimers();
      const tickSpy = vi.spyOn(soundEffects, 'playWheelTick').mockImplementation(() => {});
      const fanfareSpy = vi.spyOn(soundEffects, 'playFanfare').mockImplementation(() => {});
      vi.spyOn(soundEffects, 'playSuspenseTension').mockImplementation(() => {});

      const modeA: PickMode = {
        id: 'ufo',
        name: 'UFO',
        description: '',
        weight: 1,
        run: async () => {},
      };
      const modeB: PickMode = {
        id: 'claw',
        name: 'Claw',
        description: '',
        weight: 1,
        run: async () => {},
      };

      const ac = new AbortController();
      const promise = showSurpriseRoulette({
        selectedMode: modeA,
        eligibleModes: [modeA, modeB],
        container: host as unknown as HTMLElement,
        durationMs: 1800,
        signal: ac.signal,
      });

      // Banner mounted initially
      expect(host.children.some((c) => c.className.includes('surprise-intro-banner'))).toBe(true);

      // Abort mid-flight
      ac.abort();
      await promise;

      const ticksAtAbort = tickSpy.mock.calls.length;
      vi.advanceTimersByTime(3000);

      // No post-abort sounds and banner removed cleanly
      expect(tickSpy.mock.calls.length).toBe(ticksAtAbort);
      expect(fanfareSpy).not.toHaveBeenCalled();
      expect(host.children.some((c) => c.className.includes('surprise-intro-banner'))).toBe(false);
    });
  });

  describe('R4. ChoreoTimeline, Engine.requestRound guard & export-canvas', () => {
    it('ChoreoTimeline.resolveTime parses negative offsets like finish-1 correctly', () => {
      const tl = new ChoreoTimeline();
      tl.addLabel('finish', 5);
      tl.addLabel('phase-1', 2.5);

      expect(tl.resolveTime('finish-1')).toBe(4);
      expect(tl.resolveTime('finish-0.5')).toBe(4.5);
      expect(tl.resolveTime('finish+1.5')).toBe(6.5);
      expect(tl.resolveTime('phase-1')).toBe(2.5);
      expect(tl.resolveTime('phase-1-0.5')).toBe(2);
    });

    it('runSafeAnimationPhase invokes the final completion tick at safeDurationMs exactly once', async () => {
      vi.useFakeTimers();
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });

      const ticks: number[] = [];
      const phasePromise = runSafeAnimationPhase(100, (elapsedMs) => {
        ticks.push(elapsedMs);
      });

      await vi.advanceTimersByTimeAsync(200);
      await phasePromise;

      const finalTicks = ticks.filter((t) => t === 100);
      expect(finalTicks).toHaveLength(1);
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    });

    it('Engine.requestRound does not emit modal:result:close when isRunning === true', async () => {
      store.setIsRunning(true);
      const closeSpy = vi.fn();
      const unsub = globalEventBus.on('modal:result:close', closeSpy);

      const res = await Engine.requestRound();
      unsub();

      expect(res).toBeNull();
      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('truncateCanvasText truncates overly long text with ellipsis within maxWidth', () => {
      const fakeCtx = {
        measureText: (txt: string) => ({ width: txt.length * 10 }),
      } as unknown as CanvasRenderingContext2D;

      expect(truncateCanvasText(fakeCtx, 'Short', 100)).toBe('Short');
      const truncated = truncateCanvasText(fakeCtx, 'Nguyễn Hoàng Phương Thảo Siêu Dài Quá Mức', 120);
      expect(truncated.endsWith('…')).toBe(true);
      expect(fakeCtx.measureText(truncated).width).toBeLessThanOrEqual(120);
    });

    it('exportResultToCanvas awaits canvas.toBlob completion and truncates long victim name & quip', async () => {
      const drawnTexts: Array<{ text: string; x: number; y: number }> = [];
      let resolveBlob!: (b: Blob | null) => void;
      let toBlobCalled = false;

      const fakeCtx = {
        save: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        roundRect: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        arc: vi.fn(),
        clip: vi.fn(),
        drawImage: vi.fn(),
        strokeRect: vi.fn(),
        fillRect: vi.fn(),
        createLinearGradient: () => ({ addColorStop: vi.fn() }),
        measureText: (txt: string) => ({ width: txt.length * 12 }),
        fillText: (text: string, x: number, y: number) => {
          drawnTexts.push({ text, x, y });
        },
        font: '',
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        textAlign: 'left',
        textBaseline: 'top',
      };

      const origCreateElement = document.createElement.bind(document);
      const clickSpy = vi.fn();
      vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
        if (tag === 'canvas') {
          const canvasEl = origCreateElement('canvas') as unknown as Record<string, unknown>;
          canvasEl.getContext = () => fakeCtx;
          canvasEl.toBlob = (cb: (b: Blob | null) => void) => {
            toBlobCalled = true;
            resolveBlob = cb;
          };
          return canvasEl as unknown as HTMLElement;
        }
        const el = origCreateElement(tag);
        if (tag === 'a') {
          (el as unknown as { click: () => void }).click = clickSpy;
        }
        return el;
      });

      const origCreateObjectURL = URL.createObjectURL;
      const origRevokeObjectURL = URL.revokeObjectURL;
      URL.createObjectURL = vi.fn(() => 'blob:mock-png');
      URL.revokeObjectURL = vi.fn();

      try {
        const longName = 'Tên Rất Rất Rất Dài ' + 'A'.repeat(120);
        const longQuip = 'Câu thoại siêu dài không được tràn viền ' + 'B'.repeat(140);
        const pickResult: PickResult = {
          round: 3,
          modeId: 'ufo',
          modeName: 'UFO',
          chosen: [{ id: 'p-long', name: longName, gender: 'nu', weight: 1, alive: true }],
          quips: { 'p-long': longQuip },
          timestamp: Date.now(),
        };

        let resolved = false;
        const exportPromise = exportResultToCanvas(pickResult).then(() => {
          resolved = true;
        });

        // Allow microtasks (fonts.ready etc.) to run up to canvas.toBlob
        await Promise.resolve();
        await Promise.resolve();
        expect(toBlobCalled).toBe(true);
        // Must NOT resolve before toBlob fires!
        expect(resolved).toBe(false);

        resolveBlob(new Blob(['png'], { type: 'image/png' }));
        await exportPromise;
        expect(resolved).toBe(true);
        expect(clickSpy).toHaveBeenCalledTimes(1);

        // Name and quip must both be truncated with ellipsis
        const nameDraw = drawnTexts.find((d) => d.text.startsWith('Tên Rất'));
        const quipDraw = drawnTexts.find((d) => d.text.startsWith('“Câu thoại'));
        expect(nameDraw?.text.endsWith('…')).toBe(true);
        expect(quipDraw?.text.endsWith('…')).toBe(true);
      } finally {
        URL.createObjectURL = origCreateObjectURL;
        URL.revokeObjectURL = origRevokeObjectURL;
      }
    });
  });

  describe('Wave 5B.1 — Live preview hotfix regressions', () => {
    it('H1: PersonSprite.__sprite is non-enumerable and saveHistory serializes without circular JSON or base64 avatars', () => {
      const base64Avatar = 'data:image/png;base64,' + 'B'.repeat(256);
      const person: Person = {
        id: 'h1-p1',
        name: 'Minh',
        gender: 'nam',
        weight: 1,
        alive: true,
        customAvatar: base64Avatar,
        avatar: base64Avatar,
      };
      const sprite = new PersonSprite(person, false, 1, 1280);
      const desc = Object.getOwnPropertyDescriptor(person, '__sprite');
      expect(desc?.enumerable).toBe(false);
      expect(Object.keys(person)).not.toContain('__sprite');
      expect((person as unknown as { __sprite?: PersonSprite }).__sprite).toBe(sprite);

      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const appStore = new AppStore();
      const result: PickResult = {
        round: 1,
        modeId: 'ufo',
        modeName: 'UFO',
        chosen: [person],
        quips: { 'h1-p1': 'Bay nào!' },
        timestamp: Date.now(),
      };
      appStore.addHistory(result);

      expect(warnSpy).not.toHaveBeenCalled();
      const rawHistory = localStorage.getItem('ai_bi_hut_history_v1') || '';
      expect(rawHistory).toBeTruthy();
      expect(rawHistory).not.toContain('data:image/');
      const parsed = JSON.parse(rawHistory);
      expect(parsed[0].chosen[0].id).toBe('h1-p1');
      expect(parsed[0].chosen[0].customAvatar).toBeUndefined();
      // In-memory history retains original person
      expect(appStore.getState().history[0]?.chosen[0]?.customAvatar).toBe(base64Avatar);
    });

    it('H2: BGMManager unlockHandler does not fadeIn or dip volume when audio is already audibly playing', () => {
      const bgm = new BGMManager();
      const fakeAudio = {
        paused: false,
        muted: false,
        volume: 0.65,
        play: vi.fn().mockResolvedValue(undefined),
      };
      (bgm as unknown as { isEnabled: boolean }).isEnabled = true;
      (bgm as unknown as { audioElement: unknown }).audioElement = fakeAudio;
      const fadeInSpy = vi.spyOn(
        bgm as unknown as { fadeIn: (ms: number) => void },
        'fadeIn'
      );

      (bgm as unknown as { unlocked: boolean; unlockBound: boolean }).unlocked = false;
      (bgm as unknown as { unlocked: boolean; unlockBound: boolean }).unlockBound = false;
      (bgm as unknown as { setupUserUnlock: () => void }).setupUserUnlock();
      const pointerHandlers = windowListeners.pointerdown || [];
      expect(pointerHandlers.length).toBeGreaterThan(0);
      pointerHandlers[pointerHandlers.length - 1]!(new Event('pointerdown'));

      expect(fadeInSpy).not.toHaveBeenCalled();
      expect(fakeAudio.volume).toBe(0.65);
    });

    it('H3: detectDisplayRefreshRate resists 40% boot-jank on 144Hz, observeMeasuredFps promotes 75 -> 144 without demoting', async () => {
      resetRefreshRateDetectionForTesting();
      const origRaf = globalThis.requestAnimationFrame;
      const origCancelRaf = globalThis.cancelAnimationFrame;
      const origNow = performance.now;
      let t = 0;
      let frameIdx = 0;
      // 60% steady 144Hz frames (~6.94ms) + 40% slow boot-jank frames (~22ms)
      const deltas = Array.from({ length: 32 }, (_, i) => (i % 5 < 2 ? 22 : 1000 / 144));

      performance.now = () => t;
      globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
        const dt = deltas[frameIdx] ?? 1000 / 144;
        frameIdx += 1;
        t += dt;
        Promise.resolve().then(() => cb(t));
        return frameIdx;
      }) as typeof requestAnimationFrame;
      globalThis.cancelAnimationFrame = (() => {}) as typeof cancelAnimationFrame;

      try {
        const hz = await detectDisplayRefreshRate(30);
        expect(hz).toBe(144);
      } finally {
        globalThis.requestAnimationFrame = origRaf;
        globalThis.cancelAnimationFrame = origCancelRaf;
        performance.now = origNow;
      }

      setDetectedRefreshRateForTesting(75);
      expect(observeMeasuredFps(138)).toBe(75);
      expect(observeMeasuredFps(142)).toBe(75);
      expect(observeMeasuredFps(144)).toBe(144);
      // Never demotes downward on lag
      expect(observeMeasuredFps(45)).toBe(144);
      expect(observeMeasuredFps(40)).toBe(144);
      expect(observeMeasuredFps(35)).toBe(144);
    });

    it('H3: getEffectiveDowngradeFpsThreshold scales for high-refresh displays while keeping 60Hz at 51', () => {
      expect(getEffectiveDowngradeFpsThreshold(60)).toBe(51);
      expect(getEffectiveDowngradeFpsThreshold(120)).toBe(102);
      expect(getEffectiveDowngradeFpsThreshold(144)).toBe(115);
    });
  });
});
