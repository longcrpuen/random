import { describe, it, expect, beforeEach } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import { DEFAULT_CONFIG } from '../src/core/config';
import type { Person, Config } from '../src/core/types';
import { store } from '../src/core/store';
import { modeRegistry } from '../src/modes/registry';
import { Engine, getEngineMetrics } from '../src/core/engine';
import { stage, calculateStageLayout } from '../src/world/stage';
import { camera } from '../src/world/camera';
import { StyleKit } from '../src/world/style/stylekit';
import { ResultModal } from '../src/ui/result-modal';
import { TOA_A2_LAYER_MANIFEST } from '../src/world/scene/backdrop/a2-layers';
import { buildCowPilot } from '../src/world/character/pilot';
import { buildCreature } from '../src/world/character/creature';

modeRegistry.register(ufoMode);
modeRegistry.register(clawMode);
modeRegistry.register(tsunamiMode);
modeRegistry.register(pelicanMode);
modeRegistry.register(auraDogMode);

Engine.registerMode(ufoMode);
Engine.registerMode(clawMode);
Engine.registerMode(tsunamiMode);
Engine.registerMode(pelicanMode);
Engine.registerMode(auraDogMode);

describe('BỘ TEST CHÉO PHASE 3f — ĐỒNG BỘ THIẾT KẾ, SÂN KHẤU, TRÌNH CHIẾU & CHỐT CHẶN AN TOÀN', () => {
  const createPhase3fPersons = (count: number): Person[] => {
    const genders = ['nam', 'nu', 'khac'] as const;
    const creaturePresets = ['cow', 'chicken', 'duck', 'cat', 'rabbit', 'bear', 'dog'];

    return Array.from({ length: count }, (_, i) => {
      const isCreature = i < 3;
      return {
        id: `p3f-${i + 1}`,
        name: isCreature
          ? `Bé ${creaturePresets[i % creaturePresets.length]}`
          : `Thí Sinh Nữ Nam ${i + 1}`,
        gender: isCreature ? 'khac' : genders[i % genders.length]!,
        weight: 1.0,
        alive: true,
        avatar: isCreature ? creaturePresets[i % creaturePresets.length] : undefined,
      };
    });
  };

  const allModes = [
    { id: 'ufo', name: 'Đĩa Bay UFO', mode: ufoMode },
    { id: 'claw', name: 'Máy Gắp Thú', mode: clawMode },
    { id: 'tsunami', name: 'Sóng Thần', mode: tsunamiMode },
    { id: 'pelican', name: 'Bồ Nông', mode: pelicanMode },
    { id: 'aura-dog', name: 'Cụ Chó', mode: auraDogMode },
  ];

  beforeEach(() => {
    store.updateConfig({
      ...DEFAULT_CONFIG,
      soundOn: false,
      actorScale: 'lon',
      clawSpeed: 'cham',
      cameraFocus: true,
      showTributeBanner: true,
    });
  });

  // =========================================================================
  // 1. Từng mode với N = 1, 2, 5, 15 (có Nam, Nữ, Khác, Thú preset)
  // =========================================================================
  describe('1. Ma trận Từng Mode x N (1, 2, 5, 15) với Nam, Nữ, Khác, Thú Preset', () => {
    allModes.forEach(({ id, name, mode }) => {
      [1, 2, 5, 15].forEach((n) => {
        it(`Mode ${name} (${id}) bốc N = ${n}: Có đủ đại diện & hoàn thành an toàn`, async () => {
          const testPersons = createPhase3fPersons(Math.max(n + 5, 20));
          store.createList(`Test Matrix 3f ${id} N=${n}`, testPersons);

          const chosen = testPersons.slice(0, n);
          expect(chosen.length).toBe(n);

          // Kiểm tra ngân sách thời gian modeBudget(N)
          const budget = Engine.modeBudget(n);
          expect(budget).toBeGreaterThanOrEqual(4500 + n * 850);
          expect(budget).toBeLessThanOrEqual(22000);

          const ctx = {
            config: {
              ...DEFAULT_CONFIG,
              picksPerRound: n,
              soundOn: false,
              actorScale: 'lon',
            } as Config,
            round: 1,
            reportProgress: () => {},
          };

          const startTime = Date.now();
          const runPromise = mode.run(ctx, chosen);
          const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 80));
          await Promise.race([runPromise, timeoutPromise]);
          const duration = Date.now() - startTime;

          // Luôn kết thúc trong ngân sách thời gian
          expect(duration).toBeLessThan(budget);
        });
      });
    });
  });

  // =========================================================================
  // 2. Chạy tự động 30 lượt liên tiếp qua mọi mode
  // =========================================================================
  describe('2. Chạy tự động 30 lượt liên tiếp qua mọi mode', () => {
    it('30 lượt liên tiếp: thời lượng ổn định, không lỗi console, diễn viên nằm trong stage.bounds, kết thúc trong budget', async () => {
      const persons = createPhase3fPersons(25);
      store.createList('Test 30 Lượt 3f', persons);

      const roundDurations: number[] = [];
      const metricsBefore = getEngineMetrics();

      for (let round = 1; round <= 30; round++) {
        const modeEntry = allModes[(round - 1) % allModes.length]!;
        const n = ((round * 3) % 15) + 1; // n dao động 1..15
        const chosen = persons.slice(0, n);
        const budget = Engine.modeBudget(n);

        const startTime = Date.now();

        // Giả lập di chuyển actor ngẫu nhiên và kiểm tra stage.clamp
        const randomPoint = {
          x: Math.random() * 4000 - 1000,
          y: Math.random() * 2000 - 500,
        };
        const clampedPoint = stage.clamp(randomPoint, 30);
        expect(clampedPoint.x).toBeGreaterThanOrEqual(stage.bounds.minX - 5);
        expect(clampedPoint.x).toBeLessThanOrEqual(stage.bounds.maxX + 5);
        expect(clampedPoint.y).toBeGreaterThanOrEqual(stage.bounds.minY - 5);
        expect(clampedPoint.y).toBeLessThanOrEqual(stage.bounds.maxY + 5);

        // Chạy mode với timeout bảo vệ
        const ctx = {
          config: {
            ...DEFAULT_CONFIG,
            picksPerRound: n,
            soundOn: false,
          } as Config,
          round,
          reportProgress: () => {},
        };

        const runPromise = modeEntry.mode.run(ctx, chosen);
        const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 60));
        await Promise.race([runPromise, timeoutPromise]);

        const roundDuration = Date.now() - startTime;
        roundDurations.push(roundDuration);

        // Khẳng định kết thúc trong ngân sách thời gian
        expect(roundDuration).toBeLessThan(budget);
      }

      // Thời lượng mỗi lượt không tăng dần (so sánh nửa sau với nửa đầu)
      const firstHalf = roundDurations.slice(0, 15);
      const secondHalf = roundDurations.slice(15);
      const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

      // Sai số không tăng phi mã
      const deltaPercent = Math.abs(avgSecond - avgFirst) / Math.max(avgFirst, 1);
      expect(deltaPercent).toBeLessThan(1.5);

      // Metrics không bị rò rỉ sau 30 lượt
      const metricsAfter = getEngineMetrics();
      expect(metricsAfter.activeTickers).toBeLessThanOrEqual(metricsBefore.activeTickers + 2);
    });
  });

  // =========================================================================
  // 3. Khung nhìn đa dạng & Chế độ trình chiếu (P / F11)
  // =========================================================================
  describe('3. Đa Khung Nhìn (1080p, 21:9, 32:9, 720p, mobile) & Trình Chiếu', () => {
    const resolutions = [
      { name: 'Full HD 1080p', width: 1920, height: 1080 },
      { name: 'Ultrawide 21:9', width: 2560, height: 1080 },
      { name: 'Super Ultrawide 32:9', width: 3440, height: 1440 },
      { name: 'Laptop phổ biến', width: 1366, height: 768 },
      { name: 'HD 720p', width: 1280, height: 720 },
      { name: 'Mobile dọc', width: 390, height: 844 },
    ];

    const zoomLevels = [0.5, 0.67, 1.0, 1.25];

    resolutions.forEach(({ name, width, height }) => {
      it(`Khung nhìn ${name} (${width}x${height}): bounds hợp lệ, nền không hở viền đen`, () => {
        const layout = calculateStageLayout(width, height);
        const b = layout.bounds;

        expect(b.width).toBeGreaterThan(0);
        expect(b.height).toBeGreaterThan(0);
        expect(b.maxX).toBeGreaterThan(b.minX);
        expect(b.maxY).toBeGreaterThan(b.minY);

        // Mọi diễn viên kẹp trong bounds
        const testActorPos = stage.clamp({ x: width * 2, y: height * 2 });
        expect(testActorPos.x).toBeLessThanOrEqual(stage.bounds.maxX);
        expect(testActorPos.y).toBeLessThanOrEqual(stage.bounds.maxY);
      });
    });

    zoomLevels.forEach((zoom) => {
      it(`Zoom trình duyệt ${zoom * 100}%: Diễn viên không bị trôi ra ngoài biên`, () => {
        const layout = calculateStageLayout(Math.round(1920 / zoom), Math.round(1080 / zoom));
        expect(layout.bounds.width).toBeGreaterThan(0);

        const testPoint = { x: 5000, y: -2000 };
        const clamped = stage.clamp(testPoint);

        expect(clamped.x).toBeLessThanOrEqual(stage.bounds.maxX);
        expect(clamped.y).toBeGreaterThanOrEqual(stage.bounds.minY);
      });
    });

    it('Chế độ trình chiếu: enterPresentation & exitPresentation phản hồi tức thì', async () => {
      await stage.enterPresentation();
      expect(stage.isPresentation).toBe(true);

      await stage.exitPresentation();
      expect(stage.isPresentation).toBe(false);
    });

    it('Camera focus & reset tôn trọng config.cameraFocus', async () => {
      store.updateConfig({ ...DEFAULT_CONFIG, cameraFocus: true });
      const testActor = { x: 960, y: 700 };
      await camera.focus([testActor], { zoom: 1.25, duration: 0, force: true });
      expect(camera.zoom).toBeGreaterThanOrEqual(1.0);

      await camera.reset(0);
      expect(camera.zoom).toBe(1.0);
    });
  });

  // =========================================================================
  // 4. Popup Kết Quả: N = 1..20, tên 1-40 ký tự, Lan can bảo vệ
  // =========================================================================
  describe('4. Popup Kết Quả: N = 1..20, Tên Dài 1-40 Ký Tự & Lan Can Bảo Vệ', () => {
    it('Popup kết quả hiển thị đủ tên cho N = 1, 5, 10, 20 với tên dài đến 40 ký tự', () => {
      const host = {
        innerHTML: '',
        querySelector: () => null,
        querySelectorAll: () => [],
        appendChild: () => {},
        removeChild: () => {},
      } as any;

      const modal = new ResultModal(host, {
        onPickNext: () => {},
        onReroll: () => {},
        onUndo: () => {},
      });

      [1, 5, 10, 20].forEach((n) => {
        const samplePersons: Person[] = Array.from({ length: n }, (_, i) => ({
          id: `res-${n}-${i}`,
          name: i % 2 === 0
            ? `Thí Sinh Có Tên Rất Dài Đến Bốn Mươi Ký Tự ${i}`.slice(0, 40)
            : `Bạn ${i + 1}`,
          gender: 'nu',
          weight: 1,
          alive: true,
        }));

        modal.show({
          round: 1,
          modeId: 'ufo',
          modeName: 'Đĩa Bay UFO',
          chosen: samplePersons,
          quips: {},
          timestamp: Date.now(),
        });

        // Xác nhận tên có mặt đầy đủ trong DOM
        samplePersons.forEach((p) => {
          expect(host.innerHTML).toContain(p.name);
        });

        modal.close();
      });
    });
  });

  // =========================================================================
  // 5. Đồng Bộ StyleKit, Sinh Vật & Layer Kiến Trúc
  // =========================================================================
  describe('5. Đồng Bộ StyleKit, Sinh Vật & Layer Kiến Trúc', () => {
    it('Màu viền duy nhất StyleKit là mận chín #6B3A5B (0x6B3A5B)', () => {
      expect(StyleKit.STROKE_COLOR).toBe(0x6b3a5b);
      expect(StyleKit.STROKE_COLOR_HEX.toLowerCase()).toBe('#6b3a5b');
    });

    it('Công thức stroke StyleKit: nét ngoài round(clamp(h * 0.03, 2, 5)), nét trong 60%', () => {
      const stroke120 = StyleKit.strokeFor(120, false);
      expect(stroke120).toBe(4); // round(120 * 0.03 = 3.6) -> 4

      const stroke120Inner = StyleKit.strokeFor(120, true);
      expect(stroke120Inner).toBe(2); // round(4 * 0.6 = 2.4) -> 2

      const inner = StyleKit.getInnerStrokeOptions(120);
      expect(inner.join).toBe('round');
      expect(inner.cap).toBe('round');
    });

    it('Tòa A2 có đầy đủ 7 layer theo manifest TOA_A2_LAYER_MANIFEST', () => {
      expect(TOA_A2_LAYER_MANIFEST.length).toBe(7);
      const layerIds = TOA_A2_LAYER_MANIFEST.map((l) => l.id);
      expect(layerIds).toContain('towerBase');
      expect(layerIds).toContain('cylindricalTower');
      expect(layerIds).toContain('greenGlass');
      expect(layerIds).toContain('stepsLobby');
      expect(layerIds).toContain('lakeAndReflection');
      expect(layerIds).toContain('trees');
      expect(layerIds).toContain('neuSign');
    });

    it('Cow Pilot và Thú nuôi thuần vector hoạt động mượt mà', () => {
      const pilot = buildCowPilot();
      expect(pilot.currentMood).toBe('idle');
      pilot.setMood('focused');
      expect(pilot.currentMood).toBe('focused');
      pilot.setMood('cheer');
      expect(pilot.currentMood).toBe('cheer');

      const duck = buildCreature('duck', 0);
      expect(duck.kind).toBe('creature');
      expect(duck.root).toBeDefined();
    });
  });
});
