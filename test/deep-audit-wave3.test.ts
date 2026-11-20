import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UPDATE_PRIORITY } from 'pixi.js';
import { buildNEUBackdropLayers, nhaVanHoaLayerManager, toaA2LayerManager } from '../src/world/neu-backdrop';
import { WindSystem } from '../src/world/scene/backdrop/wind-system';
import { backdropRegistry } from '../src/world/scene/backdrop/reactive-registry';
import { PerfStatsTracker, perfStats, WEBGL_DRAW_HOOKED_SYMBOL } from '../src/core/perf-stats';
import { AdaptiveQualityController, getEffectiveDowngradeFpsThreshold } from '../src/core/adaptive-quality';
import { setDetectedRefreshRateForTesting } from '../src/core/display-refresh-rate';
import { globalEventBus } from '../src/core/event-bus';
import { store } from '../src/core/store';
import { stage } from '../src/world/stage';
import { buildUfo } from '../src/modes/ufo/ufo-actor';
import { PortalClawActor } from '../src/modes/claw/portal-claw-actor';
import { RisingWaterActor } from '../src/modes/tsunami/wave-actor';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';

describe('Deep Audit Wave 3 — AUDIT-37, 38, 39, 40', () => {
  beforeEach(() => {
    setDetectedRefreshRateForTesting(60);
    store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
  });

  describe('AUDIT-37: Tách cờ dây ra ngoài nhaVanHoa & không vẽ lại khi gió bằng 0', () => {
    it('nvh_buntingFlags được tách ra khỏi nhaVanHoa.isRenderGroup và WindSystem đứng yên không vẽ lại cờ dây', () => {
      const neu = buildNEUBackdropLayers(1920, 1080, 480, 180);
      const nvh = neu.nearLandmarks.find((c) => c.label === 'nhaVanHoaRoot');
      const buntingLayer = nhaVanHoaLayerManager.getLayer('nvh_buntingFlags');

      expect(nvh).toBeDefined();
      expect(nvh?.isRenderGroup).toBe(true);
      expect(buntingLayer).toBeDefined();
      // Cờ dây đã tách khỏi nhaVanHoa và đặt cùng cấp trong nearLandmarks
      expect(buntingLayer?.parent).not.toBe(nvh);
      expect(neu.nearLandmarks).toContain(buntingLayer);

      // lakeRipples cũng tách ra ngoài toaA2
      const toaA2 = neu.nearLandmarks.find((c) => c.label === 'toaA2Root');
      const lakeLayer = toaA2LayerManager.getLayer('lakeAndReflection');
      expect(neu.lakeRipples.parent).not.toBe(lakeLayer);
      expect(neu.lakeRipples.parent).not.toBe(toaA2);
      expect(neu.nearLandmarks).toContain(neu.lakeRipples);

      // Kiểm tra WindSystem khi đứng yên (active = false) không gọi bunting.reset() lặp lại ở 120Hz
      const reg = backdropRegistry.getRegistry();
      expect(reg.bunting).toBeDefined();
      const resetSpy = vi.spyOn(reg.bunting!, 'reset');

      const wind = new WindSystem();
      wind.update(0.5, 1920, 1080);
      wind.update(0.5, 1920, 1080);
      wind.update(0.5, 1920, 1080);

      expect(resetSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('AUDIT-38: Đo drawCalls giữa HIGH và UTILITY & chống bọc đúp WebGL prototype', () => {
    it('perfStats đếm đúng drawCalls khi beginFrame chạy trước render và endFrame chạy sau render', () => {
      expect(UPDATE_PRIORITY.HIGH).toBeGreaterThan(UPDATE_PRIORITY.LOW);
      expect(UPDATE_PRIORITY.LOW).toBeGreaterThan(UPDATE_PRIORITY.UTILITY);

      perfStats.beginFrame();
      perfStats.recordDrawCall();
      perfStats.recordDrawCall();
      perfStats.recordDrawCall();
      perfStats.endFrame();

      const snap = perfStats.getSnapshot();
      expect(snap.drawCalls).toBe(3);
    });

    it('hookWebGL không bọc đúp prototype WebGLRenderingContext khi gọi nhiều lần', () => {
      const mockDrawArrays = vi.fn();
      const mockProto: any = {
        drawArrays: mockDrawArrays,
        drawElements: vi.fn(),
      };

      const prevWebGL = (globalThis as any).WebGLRenderingContext;
      const prevWindow = (globalThis as any).window;
      try {
        (globalThis as any).window = globalThis;
        (globalThis as any).WebGLRenderingContext = { prototype: mockProto };

        const tracker1 = new PerfStatsTracker();
        const firstWrapped = mockProto.drawArrays;
        expect(mockProto[WEBGL_DRAW_HOOKED_SYMBOL]).toBe(true);

        // Gọi lại lần 2 hoặc tạo tracker mới không được bọc đúp
        (tracker1 as any).isHooked = false;
        tracker1.hookWebGL();
        const tracker2 = new PerfStatsTracker();
        void tracker2;

        expect(mockProto.drawArrays).toBe(firstWrapped);

        perfStats.beginFrame();
        mockProto.drawArrays(0, 0, 6);
        perfStats.endFrame();
        expect(perfStats.getSnapshot().drawCalls).toBe(1);
      } finally {
        (globalThis as any).WebGLRenderingContext = prevWebGL;
        (globalThis as any).window = prevWindow;
      }
    });
  });

  describe('AUDIT-39: Ngưỡng hạ chất lượng theo refresh rate + hysteresis & listener hạ DPR', () => {
    it('màn hình 60Hz mượt (58.5 - 59.9 FPS) không bị tụt xuống thap sau 4.5s', () => {
      setDetectedRefreshRateForTesting(60);
      expect(getEffectiveDowngradeFpsThreshold(60)).toBeCloseTo(51, 1);

      const ctrl = new AdaptiveQualityController({ durationSeconds: 1.5 });
      let now = 1000;
      const perfSpy = vi.spyOn(performance, 'now').mockImplementation(() => now);

      try {
        for (let step = 0; step < 12; step++) {
          now += 500;
          const res = ctrl.reportFPS(59.4, true);
          expect(res.triggered).toBe(false);
        }
        expect(ctrl.getAutoEffectiveLevel()).toBe('toi_da');
      } finally {
        perfSpy.mockRestore();
      }
    });

    it('sự kiện quality:adaptive-changed cập nhật thực tế renderer.resolution qua StageManager', () => {
      const mockRenderer = {
        resolution: 2.0,
        resize: vi.fn(),
      };
      const mockApp = {
        renderer: mockRenderer,
        screen: { width: 1920, height: 1080 },
      };

      const prevWindow = (globalThis as any).window;
      try {
        if (typeof (globalThis as any).window === 'undefined') {
          (globalThis as any).window = {
            innerWidth: 1920,
            innerHeight: 1080,
            devicePixelRatio: 2.0,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
          };
        } else {
          Object.defineProperty(window, 'devicePixelRatio', { value: 2.0, configurable: true });
        }

        const dummyContainer = typeof document !== 'undefined' ? document.createElement('div') : ({ style: {}, classList: { add: vi.fn() }, querySelector: () => null, clientWidth: 1920, clientHeight: 1080 } as any);
        stage.attach(dummyContainer, mockApp);

        globalEventBus.emit('quality:adaptive-changed', { level: 'cao' });
        expect(mockRenderer.resolution).toBe(1.5);

        globalEventBus.emit('quality:adaptive-changed', { level: 'vua' });
        expect(mockRenderer.resolution).toBe(1.25);

        globalEventBus.emit('quality:adaptive-changed', { level: 'thap' });
        expect(mockRenderer.resolution).toBe(1.0);
      } finally {
        stage.detach();
        (globalThis as any).window = prevWindow;
      }
    });
  });

  describe('AUDIT-40: Thống nhất đơn vị dtSec (giây) & sửa lỗi scale/render ở các mode', () => {
    it('UFOActor.update(dtSec) cộng đúng thời gian bằng giây (không chia 1000) và buildUfo({ scale }) không nhân bình phương scale', () => {
      const ufo = buildUfo({ scale: 1.5 });
      expect(ufo.root.scale.x).toBe(1.5);
      expect(ufo.bodyContainer.scale.x).toBe(1);

      ufo.triggerSwallow();
      expect((ufo as any).flashRimTimer).toBeCloseTo(0.6, 3);

      // Truyền 0.25s -> flashRimTimer phải giảm đúng 0.25s (còn 0.35s), không phải giảm 0.00025s
      ufo.update(0.25, 720, 1200);
      expect((ufo as any).flashRimTimer).toBeCloseTo(0.35, 3);
      // Tổng scale hiệu dụng (root.scale * bodyContainer.scale) bằng đúng 1.5, không bị nhân bình phương thành 2.25
      expect(ufo.root.scale.x * ufo.bodyContainer.scale.x).toBeCloseTo(1.5, 4);
    });

    it('Tsunami RisingWaterActor và AirBubbleActor tiến triển đúng tốc độ khi quy đổi dtSec * 60', () => {
      const water = new RisingWaterActor();
      const dtSec = 1 / 60;
      water.updateWaterLevel(0.5, 1920, 1080, dtSec * 60);
      expect((water as any).phase).toBeCloseTo(0.045, 4);

      const bubble = new AirBubbleActor('Test', 66, 1.0);
      const initialPhase = (bubble as any).floatPhase;
      bubble.updatePhysics(dtSec * 60);
      expect((bubble as any).floatPhase - initialPhase).toBeCloseTo(0.055, 4);
    });

    it('PortalClawActor.destroy() hủy sạch các Graphics con ({ children: true })', () => {
      const actor = new PortalClawActor(500, 200, 1);
      const portalGfx = actor.portalGfx;
      const cableGfx = actor.cableGfx;
      const clawGfx = actor.clawGfx;

      actor.destroy();
      expect(portalGfx.destroyed).toBe(true);
      expect(cableGfx.destroyed).toBe(true);
      expect(clawGfx.destroyed).toBe(true);
    });
  });
});
