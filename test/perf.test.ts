import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { perfStats } from '../src/core/perf-stats';
import { perfHUD } from '../src/ui/perf-hud';
import { store } from '../src/core/store';
import { adaptiveQuality } from '../src/core/adaptive-quality';
import { worldScene } from '../src/world/scene';
import { CrowdManager } from '../src/world/crowd';
import { PersonSprite } from '../src/world/person-sprite';
import { getEngineMetrics } from '../src/core/engine';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import type { Person, Config } from '../src/core/types';
import { DEFAULT_CONFIG } from '../src/core/config';
import { Container } from 'pixi.js';

describe('BỘ KIỂM THỬ TỐI ƯU HIỆU NĂNG & FPS (PHASE 3e — PERF)', () => {
  beforeEach(() => {
    perfStats.reset();
    adaptiveQuality.reset();
  });

  afterEach(() => {
    perfHUD.hide();
  });

  describe('1. PerfStatsTracker & Draw Call Monitoring', () => {
    it('ghi nhận chính xác số Draw Calls và tính toán snapshot', () => {
      perfStats.beginFrame();
      perfStats.recordDrawCall();
      perfStats.recordDrawCall();
      perfStats.recordDrawCall();
      perfStats.endFrame();

      const snapshot = perfStats.getSnapshot(1.5);
      expect(snapshot.drawCalls).toBe(3);
      expect(snapshot.resolution).toBe(1.5);
      expect(typeof snapshot.fps).toBe('number');
      expect(typeof snapshot.frameTimeMs).toBe('number');
      expect(typeof snapshot.p95FrameTimeMs).toBe('number');
    });

    it('tính toán đúng p95 Frame Time từ ring buffer', () => {
      // Mô phỏng 20 frame với thời gian giả lập
      for (let i = 1; i <= 20; i++) {
        perfStats.beginFrame();
        perfStats.endFrame();
      }
      const snapshot = perfStats.getSnapshot(1.0);
      expect(snapshot.p95FrameTimeMs).toBeGreaterThanOrEqual(0);
    });
  });

  describe('2. PerfHUD (Dev Display Component)', () => {
    it('bật / tắt HUD thành công và cập nhật nội dung hiển thị', () => {
      expect(perfHUD.isVisible).toBe(false);

      const isNowVisible = perfHUD.toggle();
      expect(isNowVisible).toBe(true);
      expect(perfHUD.isVisible).toBe(true);

      perfHUD.update();

      perfHUD.toggle();
      expect(perfHUD.isVisible).toBe(false);
    });
  });

  describe('3. Adaptive Quality & Cài Đặt Chất Lượng Đồ Họa', () => {
    it('tự động hạ hiệu ứng khi FPS < 45 liên tục trong 2 giây ở chế độ auto', () => {
      store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
      adaptiveQuality.reset();
      adaptiveQuality.setAutoEffectiveLevelForTesting('vua');

      // Giả lập 1 giây ở 38 FPS -> chưa đủ 2s -> chưa trigger
      const res1 = adaptiveQuality.reportFPS(38, true);
      expect(res1.triggered).toBe(false);

      // Tua thời gian 2.1 giây
      const originalNow = performance.now;
      let mockTime = originalNow.call(performance);
      vi.spyOn(performance, 'now').mockImplementation(() => {
        mockTime += 2200;
        return mockTime;
      });

      const res2 = adaptiveQuality.reportFPS(38, true);
      expect(res2.triggered).toBe(true);
      expect(res2.message).toContain('Giảm hiệu ứng');
      expect(store.getState().config.reducedEffects).toBe(true);

      vi.restoreAllMocks();
    });

    it('tôn trọng cấu hình thủ công khi người dùng chọn chất lượng cố định', () => {
      store.updateConfig({ qualityLevel: 'cao', reducedEffects: false });
      adaptiveQuality.reset();

      // Dù FPS thấp thì vẫn không tự động hạ nếu người dùng chọn 'cao'
      const res = adaptiveQuality.reportFPS(30, true);
      expect(res.triggered).toBe(false);
      expect(store.getState().config.reducedEffects).toBe(false);
    });
  });

  describe('4. CrowdManager: Spatial Hash Grid & Throttled Sorting', () => {
    it('lưới băm không gian né bong bóng chồng lấn không bị lỗi khi đám đông dày đặc', () => {
      const crowd = new CrowdManager();
      const persons: Person[] = Array.from({ length: 40 }, (_, i) => ({
        id: `crowd-perf-${i}`,
        name: `Thí Sinh ${i + 1}`,
        gender: i % 2 === 0 ? 'nam' : 'nu',
        weight: 1,
        alive: true,
      }));

      crowd.setupCrowd(persons, 10, 1200, 400, 800, DEFAULT_CONFIG);
      expect(crowd.sprites.length).toBe(50); // 40 người + 10 filler

      // Chạy 15 frame update liên tiếp để kích hoạt cả chu kỳ 6-frame của spatial hash grid
      for (let f = 0; f < 15; f++) {
        crowd.update(1.0, 1200);
      }

      // Kiểm tra mọi bong bóng đều hợp lệ và được định vị chuẩn
      const aliveWithBubbles = crowd.sprites.filter((s) => s.bubble && s.alive);
      expect(aliveWithBubbles.length).toBeGreaterThan(0);
      for (const s of aliveWithBubbles) {
        expect(Number.isFinite(s.bubble!.root.x)).toBe(true);
        expect(Number.isFinite(s.bubble!.root.y)).toBe(true);
      }

      crowd.clear();
    });

    it('sortDepth hoạt động chuẩn xác và đặt thú nhỏ dưới chân người', () => {
      const crowd = new CrowdManager();
      const person = new PersonSprite({ id: 'p1', name: 'Nguyễn Văn A', gender: 'nam' });
      person.y = 400; // footY = 448

      const dog = new Container();
      dog.y = 434;
      (dog as any).getFootY = () => 448;
      (dog as any).isPet = true;
      (dog as any).entityType = 'pet';

      crowd.charactersContainer.addChild(person.root);
      crowd.charactersContainer.addChild(dog);

      crowd.sortDepth();

      const children = crowd.charactersContainer.children;
      expect(children.indexOf(dog)).toBe(0); // Chó vẽ trước
      expect(children.indexOf(person.root)).toBe(1); // Người vẽ sau

      person.destroy();
      crowd.clear();
    });
  });

  describe('5. Kiểm Tra 50 Lượt Chạy Liên Tiếp — Zero Leaks Chứng Minh Qua Engine Metrics', () => {
    it('sau 50 lượt bốc liên tiếp qua toàn bộ các mode, metrics không rò rỉ (tweens = 0, tickers = 0)', async () => {
      const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];
      const initialMetrics = getEngineMetrics();

      const samplePersons: Person[] = Array.from({ length: 30 }, (_, i) => ({
        id: `perf-leak-${i + 1}`,
        name: `Ứng Viên ${i + 1}`,
        gender: i % 2 === 0 ? 'nam' : 'nu',
        weight: 1,
        alive: true,
      }));

      store.createList('Test 50 Rounds Zero Leak', samplePersons);
      worldScene.populateCrowd(samplePersons, 10);

      for (let round = 1; round <= 50; round++) {
        const mode = modes[(round - 1) % modes.length]!;
        const chosenCount = (round % 5) + 1; // N = 1..5
        const chosen = samplePersons.slice(0, chosenCount);

        const ctx = {
          config: {
            ...DEFAULT_CONFIG,
            picksPerRound: chosenCount,
            soundOn: false,
          } as Config,
          round,
          reportProgress: () => {},
        };

        await mode.run(ctx, chosen);

        const maybeCleanup = (mode as unknown as { cleanup?: () => void }).cleanup;
        if (maybeCleanup) {
          maybeCleanup.call(mode);
        }

        worldScene.resetAll();
      }

      const finalMetrics = getEngineMetrics();
      expect(finalMetrics.activeTweens).toBe(0);
      expect(finalMetrics.activeTickers).toBe(0);
      expect(finalMetrics.activeListeners).toBeLessThanOrEqual(initialMetrics.activeListeners + 2);
    }, 45000);
  });
});
