import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { Container } from 'pixi.js';
import { CANVAS_LAYERS, DOM_Z_INDEX } from '../src/core/layer-registry';
import { applySeasonThemeToDOM } from '../src/world/style/season-themes';
import { createWarmPinkTributeOverlay, setTributeBanner, backdrop } from '../src/world/neu-backdrop';
import { WorldScene } from '../src/world/scene';
import { CrowdManager } from '../src/world/crowd';
import { PersonSprite } from '../src/world/person-sprite';
import { WaterSystem } from '../src/world/scene/backdrop/water-system';
import { AtmosphereEffects } from '../src/world/scene/backdrop/atmosphere-effects';
import { backdropRegistry } from '../src/world/scene/backdrop/reactive-registry';
import { createTOKTSignatureMonument } from '../src/world/tokt-monument';
import { AdaptiveQualityController } from '../src/core/adaptive-quality';
import { NameBubble } from '../src/world/name-bubble';
import { getActorFacing } from '../src/world/locomotion';
import { store } from '../src/core/store';

describe('Deep Audit Wave 4 (AUDIT-18, 20, 21, 28, 29, 30, 31, 33, 34, 35, 45)', () => {
  beforeEach(() => {
    setTributeBanner(false);
  });

  it('AUDIT-33: index.css does not lock .result-compact-body with overflow: hidden !important or force display: flex !important in presentation-mode', () => {
    const cssPath = path.resolve(__dirname, '../src/ui/index.css');
    const css = fs.readFileSync(cssPath, 'utf8');

    const bodyBlockMatch = css.match(/\.result-compact-body\s*\{([^}]*)\}/);
    expect(bodyBlockMatch).toBeTruthy();
    expect(bodyBlockMatch![1]).not.toContain('overflow: hidden !important');
    expect(bodyBlockMatch![1]).toContain('overflow-y: auto');

    expect(css).toContain('body.presentation-mode .result-modal:not(.hidden)');
    expect(css).not.toMatch(/\.presentation-mode\s+\.result-modal\s*\{[^}]*display:\s*flex\s*!important/);
  });

  it('AUDIT-34: LayerRegistry puts TOAST_NOTIFICATION above MODAL_BACKDROP and PELICAN_FART_CLOUD in Band 5', () => {
    expect(DOM_Z_INDEX.TOAST_NOTIFICATION).toBeGreaterThan(DOM_Z_INDEX.MODAL_BACKDROP);
    expect(DOM_Z_INDEX.RESULT_MODAL).toBeGreaterThan(500);
    expect(CANVAS_LAYERS.PELICAN_FART_CLOUD).toBeGreaterThanOrEqual(700);
    expect(CANVAS_LAYERS.PELICAN_FART_CLOUD).toBeLessThan(900);

    const scene = new WorldScene();
    expect(scene.nearShopsLayer.sortableChildren).toBe(true);
  });

  it('AUDIT-35: applySeasonThemeToDOM updates <meta name="theme-color"> and WarmPinkTributeOverlay respects tributeBanner', () => {
    const metaAttrs: Record<string, string> = { name: 'theme-color', content: '#FF8FAB' };
    const mockMeta = {
      setAttribute: (k: string, v: string) => {
        metaAttrs[k] = v;
      },
      getAttribute: (k: string) => metaAttrs[k] ?? null,
    };
    const prevDoc = (globalThis as any).document;
    (globalThis as any).document = {
      documentElement: {
        setAttribute: vi.fn(),
        style: { setProperty: vi.fn() },
      },
      head: { appendChild: vi.fn() },
      querySelector: (sel: string) => (sel === 'meta[name="theme-color"]' ? mockMeta : null),
    };

    try {
      applySeasonThemeToDOM('winter');
      expect(mockMeta.getAttribute('content')).toBe('#72C3DC');

      applySeasonThemeToDOM('spring');
      expect(mockMeta.getAttribute('content')).toBe('#FF8FAB');
    } finally {
      (globalThis as any).document = prevDoc;
    }

    setTributeBanner(false);
    const overlayOff = createWarmPinkTributeOverlay(1200, 800, false);
    expect(overlayOff.visible).toBe(false);

    setTributeBanner(true);
    expect(overlayOff.visible).toBe(true);
    setTributeBanner(false);
  });

  it('AUDIT-28: assertSceneHealth allows farHousesLayer.alpha = 0.85 in street theme and updateSpriteDepth skips captured/controlled sprites', () => {
    const scene = new WorldScene();
    scene.backdropTheme = 'street';
    const stage = new Container();
    for (const layer of [
      scene.skyLayer,
      scene.farHousesLayer,
      scene.nearShopsLayer,
      scene.roadLayer,
      scene.streetLayer,
      (backdrop as any).container,
      scene.crowdManager.charactersContainer,
      scene.crowdManager.bubblesContainer,
      scene.foregroundLayer,
      scene.ufoLayer,
    ]) {
      stage.addChild(layer);
    }
    scene.skyLayer.addChild(new Container());
    scene.streetLayer.addChild(new Container());
    scene.farHousesLayer.alpha = 0.85;

    // Attach minimal app mock
    (scene as any).app = { stage };
    const health = scene.assertSceneHealth();
    expect(health.healthy).toBe(true);
    expect(health.repaired).toBe(false);
    expect(health.issues).toEqual([]);

    const crowd = new CrowdManager();
    const person = { id: 'p1', name: 'Test', alive: true, weight: 1, gender: 'nam' as const };
    const sprite = new PersonSprite(person, false, 1);
    sprite.root.alpha = 0.25;
    sprite.isCaptured = true;
    crowd.updateSpriteDepth(sprite);
    expect(sprite.root.alpha).toBe(0.25);
  });

  it('AUDIT-29: WaterSystem restores original baseY via WeakMap, TOKTMonument.reset() restores letter O, and AtmosphereEffects skips glow when neuBgOn=false', () => {
    const bus = new Container();
    bus.visible = true;
    bus.y = 320;
    const bench = new Container();
    bench.y = 450;

    backdropRegistry.clear();
    backdropRegistry.registerLandmark('bus', bus);
    backdropRegistry.registerBench(bench);

    const water = new WaterSystem();
    water.trigger(1.0, 5);
    for (let i = 0; i < 20; i++) {
      water.update(1, 1200, 800);
    }
    water.stop();

    expect(bus.y).toBe(320);
    expect(bench.y).toBe(450);

    const monument = createTOKTSignatureMonument(1.0);
    monument.liftLetterO(-120, 0.8);
    expect(monument.isLetterOAbducted).toBe(true);
    monument.reset();
    expect(monument.isLetterOAbducted).toBe(false);

    const prevNeu = store.getState().config.neuBgOn;
    store.updateConfig({ neuBgOn: false });
    const nvh = new Container();
    nvh.visible = true;
    backdropRegistry.registerLandmark('nhaVanHoa', nvh);
    const atm = new AtmosphereEffects();
    const clearSpy = vi.spyOn((atm as any).glowGraphics, 'roundRect');
    (atm as any).renderBuildingGlow(1200, 800, 1.0, false);
    expect(clearSpy).not.toHaveBeenCalled();
    store.updateConfig({ neuBgOn: prevNeu });
  });

  it('AUDIT-30: AdaptiveQualityController only locks quality when qualityLevel or reducedEffects actually changes', () => {
    store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
    const ctrl = new AdaptiveQualityController({ fpsThreshold: 55, durationSeconds: 0.01 });
    expect(ctrl.userLockedQuality).toBe(false);

    // Unrelated config updates (volume, season) should not lock adaptive quality
    store.updateConfig({ bgmVolume: 0.25 });
    store.updateConfig({ seasonTheme: 'autumn' });
    expect(ctrl.userLockedQuality).toBe(false);

    // Explicit quality level change should lock it
    store.updateConfig({ qualityLevel: 'cao' });
    expect(ctrl.userLockedQuality).toBe(true);
    store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
  });

  it('AUDIT-31: NameBubble.drawWinnerBubble clears lastDrawnState so restoreName redraws normal bubble, and getActorFacing handles customAvatar facing right', () => {
    const bubble = new NameBubble('Nguyễn Văn A');
    bubble.setHighlightedWinnerStyle(true);
    expect(bubble.isCapturedWinner).toBe(true);
    expect((bubble as any).lastDrawnState).toBeNull();

    bubble.restoreName();
    expect(bubble.isCapturedWinner).toBe(false);
    expect((bubble as any).lastDrawnState).toEqual({
      text: expect.any(String),
      isHighlighted: false,
    });
    bubble.destroy();

    const customAvatarActor = {
      kind: 'player',
      built: {
        isCustomAvatar: true,
        root: { scale: { x: 1 } },
      },
    };
    expect(getActorFacing(customAvatarActor)).toBe(1);
    customAvatarActor.built.root.scale.x = -1;
    expect(getActorFacing(customAvatarActor)).toBe(-1);
  });
});
