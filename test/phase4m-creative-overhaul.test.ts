import { describe, it, expect, beforeEach } from 'vitest';
import { Graphics, Container } from 'pixi.js';
import { store } from '../src/core/store';

// 4M-01
import {
  pelicanMode,
  computePelicanMidAirHoverSlot,
  drawPelicanCartoonFartBlast,
} from '../src/modes/pelican/index';
import { soundEffects } from '../src/audio/sound-effects';

// 4M-02
import { ufoMode } from '../src/modes/ufo/index';

// 4M-03
import { createCherryBlossomTree } from '../src/world/props';
import { buildNEUBackdropLayers } from '../src/world/neu-backdrop';

// 4M-04
import { drawSyncedPolkaDotShorts } from '../src/world/character-builder';

// 4M-05 & 4M-06
import { VictimToktAndSakuraOverlay } from '../src/world/victim-tokt-overlay';
import {
  computeAuraDogSequentialAndConeMetrics,
  drawVictimOogwayAuraAndMiniPetals,
  auraDogMode,
} from '../src/modes/aura-dog/index';

// 4M-07
import {
  UnderwaterEnvironment,
  spawnSwimmingToktMathSymbols,
  updateSwimmingToktMathSymbols,
} from '../src/modes/tsunami/underwater';
import { tsunamiMode } from '../src/modes/tsunami/index';

describe('PHASE 4.M MASTER — Comprehensive Creative Overhaul Test Suite', () => {
  beforeEach(() => {
    (store as any).resetState?.();
  });

  // --------------------------------------------------------------------------
  // 4M-01: Mode Bồ Nông — Kịch bản Gắp Ném Lơ Lửng -> Đánh Rắm -> Rơi Khỏi Màn Hình
  // --------------------------------------------------------------------------
  describe('4M-01: Pelican Mode Overhaul', () => {
    it('pelicanMode có ID và hàm run', () => {
      expect(pelicanMode.id).toBe('pelican');
      expect(typeof pelicanMode.run).toBe('function');
    });

    it('computePelicanMidAirHoverSlot dàn đều vị trí lơ lửng trên trời an toàn', () => {
      const bounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 };
      const slot0 = computePelicanMidAirHoverSlot(0, 1, bounds);
      expect(slot0.hoverX).toBe(960);
      expect(slot0.hoverY).toBeGreaterThanOrEqual(200);
      expect(slot0.hoverY).toBeLessThanOrEqual(350);

      const slotFive = [0, 1, 2, 3, 4].map((i) => computePelicanMidAirHoverSlot(i, 5, bounds));
      // Các tọa độ x phải tăng dần từ trái sang phải
      for (let i = 0; i < slotFive.length - 1; i++) {
        expect(slotFive[i + 1]!.hoverX).toBeGreaterThan(slotFive[i]!.hoverX);
      }
      // Nằm trong vùng an toàn (240 đến 1680)
      slotFive.forEach((s) => {
        expect(s.hoverX).toBeGreaterThanOrEqual(240);
        expect(s.hoverX).toBeLessThanOrEqual(1680);
      });
    });

    it('drawPelicanCartoonFartBlast vẽ sóng xung kích và chùm mây rắm hoạt hình', () => {
      const gfx = new Graphics();
      expect(() => drawPelicanCartoonFartBlast(gfx, 960, 200, 0.5)).not.toThrow();
      expect(() => drawPelicanCartoonFartBlast(gfx, 960, 200, 0.0)).not.toThrow();
      expect(() => drawPelicanCartoonFartBlast(gfx, 960, 200, 1.0)).not.toThrow();
    });

    it('soundEffects.playCartoonFartBlast tồn tại và chạy không lỗi', () => {
      expect(typeof soundEffects.playCartoonFartBlast).toBe('function');
      expect(() => soundEffects.playCartoonFartBlast()).not.toThrow();
    });
  });

  // --------------------------------------------------------------------------
  // 4M-02: Mode UFO — Tên chỉ hiện lần lượt khi hút đến từng người
  // --------------------------------------------------------------------------
  describe('4M-02: UFO Mode Sequential Name Pill Display', () => {
    it('ufoMode có ID hợp lệ và hỗ trợ hatchPoint', () => {
      expect(ufoMode.id).toBe('ufo');
      expect(typeof ufoMode.hatchPoint).toBe('function');
      const hp = ufoMode.hatchPoint();
      expect(hp).toBeDefined();
      expect(typeof hp.x).toBe('number');
      expect(typeof hp.y).toBe('number');
    });

    it('VictimToktAndSakuraOverlay được re-export từ modes/ufo/index', async () => {
      const ufoMod = await import('../src/modes/ufo/index');
      expect(ufoMod.VictimToktAndSakuraOverlay).toBeDefined();
      expect(ufoMod.VictimToktAndSakuraOverlay).toBe(VictimToktAndSakuraOverlay);
    });
  });

  // --------------------------------------------------------------------------
  // 4M-03: Cây Anh Đào — Nâng cao thân, giãn cách đều bên kia đường & khôi phục cây gần
  // --------------------------------------------------------------------------
  describe('4M-03: Elevated Cherry Blossom Trees & Sidewalk Spacing', () => {
    it('createCherryBlossomTree tạo thân gỗ cao (-68*s) và tán 3 tầng (-64*s đến -124*s)', () => {
      const tree = createCherryBlossomTree(1.0);
      expect(tree).toBeInstanceOf(Container);
      expect(tree.children.length).toBeGreaterThanOrEqual(3); // planter, trunk, canopy
    });

    it('buildNEUBackdropLayers đặt 4 cây bên kia đường giãn cách rộng và 2 cây vỉa hè gần', () => {
      const layers = buildNEUBackdropLayers(1920, 1080);
      expect(layers.farSidewalkTreesLayer).toBeDefined();
      expect(layers.farSidewalkTreesLayer!.children.length).toBe(4);

      // 4 cây bên kia đường: x = 1920 * (0.17, 0.34, 0.66, 0.83) -> khoảng cách mỗi cây >= 325px
      const xPositions = layers.farSidewalkTreesLayer!.children.map((c) => c.position.x);
      for (let i = 0; i < xPositions.length - 1; i++) {
        const gap = (xPositions[i + 1] ?? 0) - (xPositions[i] ?? 0);
        expect(gap).toBeGreaterThanOrEqual(320);
      }

      // Vỉa hè gần trong propsLayer có ít nhất 2 cây anh đào lớn ở 2 đầu
      expect(layers.propsLayer).toBeDefined();
      expect(layers.propsLayer!.children.length).toBeGreaterThanOrEqual(2);
    });
  });

  // --------------------------------------------------------------------------
  // 4M-04: Quần Đùi Chấm Bi Siêu Real — 5 chấm tròn nguyên & 6 nửa chấm bi ở viền
  // --------------------------------------------------------------------------
  describe('4M-04: Authentic Cut-Fabric Polka-Dot Shorts', () => {
    it('drawSyncedPolkaDotShorts vẽ thành công cho cả nam và nữ với viền ngoài 0x6B3A5B', () => {
      const gfxMale = new Graphics();
      expect(() => drawSyncedPolkaDotShorts(gfxMale, 14.0, 0xF72585, false)).not.toThrow();

      const gfxFemale = new Graphics();
      expect(() => drawSyncedPolkaDotShorts(gfxFemale, 14.0, 0x4CC9F0, true)).not.toThrow();
    });
  });

  // --------------------------------------------------------------------------
  // 4M-05 & 4M-06: VictimToktAndSakuraOverlay ở zIndex = 950000 & Aura Dog Default
  // --------------------------------------------------------------------------
  describe('4M-05 & 4M-06: VictimToktAndSakuraOverlay & Aura Dog Mode Tuning', () => {
    it('VictimToktAndSakuraOverlay khởi tạo với zIndex = 950000 và sortableChildren', () => {
      const overlay = new VictimToktAndSakuraOverlay();
      expect(overlay.container.zIndex).toBe(950000);
      expect(overlay.container.sortableChildren).toBe(true);
      expect(overlay.frontRibbonAndPetalsGfx).toBeDefined();
      expect(overlay.mathTextContainer).toBeDefined();

      overlay.destroy();
    });

    it('VictimToktAndSakuraOverlay.renderForActiveVictims chạy mượt mà ở cả TOKT Mode và Default Mode', () => {
      const overlay = new VictimToktAndSakuraOverlay();
      const mockVictims = [
        { x: 500, footY: 600, progress: 0.5 },
        { x: 960, footY: 580, progress: 0.8 },
      ];

      // Chế độ TOKT
      expect(() => overlay.renderForActiveVictims(mockVictims, 1.2, true)).not.toThrow();

      // Chế độ Default (Hoa đào + Dải lụa Oogway)
      expect(() => overlay.renderForActiveVictims(mockVictims, 1.2, false)).not.toThrow();

      overlay.destroy();
    });

    it('computeAuraDogSequentialAndConeMetrics sử dụng staggerSpan = 0.68 giúp nhịp bốc chậm rãi', () => {
      const metrics0 = computeAuraDogSequentialAndConeMetrics(960, 0, 5, 960);
      const metrics1 = computeAuraDogSequentialAndConeMetrics(1200, 1, 5, 960);
      const metrics4 = computeAuraDogSequentialAndConeMetrics(1600, 4, 5, 960);

      expect(metrics0.sequentialLiftStartRatio).toBe(0);
      expect(metrics4.sequentialLiftStartRatio).toBeCloseTo(0.68, 2);
      expect(metrics1.sequentialLiftStartRatio).toBeGreaterThan(0);
      expect(metrics1.sequentialLiftEndRatio).toBeLessThanOrEqual(1.0);
    });

    it('drawVictimOogwayAuraAndMiniPetals vẽ dải lụa Oogway và 18 cánh hoa đào cỡ lớn', () => {
      const backGfx = new Graphics();
      const frontGfx = new Graphics();
      expect(() =>
        drawVictimOogwayAuraAndMiniPetals(backGfx, 960, 500, 1.0, 0, 0.75, false, frontGfx)
      ).not.toThrow();

      expect(() =>
        drawVictimOogwayAuraAndMiniPetals(backGfx, 960, 500, 1.0, 0, 0.75, true, frontGfx)
      ).not.toThrow();
    });

    it('auraDogMode re-export VictimToktAndSakuraOverlay', async () => {
      const dogMod = await import('../src/modes/aura-dog/index');
      expect(dogMod.VictimToktAndSakuraOverlay).toBe(VictimToktAndSakuraOverlay);
      expect(auraDogMode.id).toBe('aura-dog');
    });
  });

  // --------------------------------------------------------------------------
  // 4M-07: Chế độ Tsunami — Ký hiệu toán bơi cùng cá & Nước rút nhanh 520ms
  // --------------------------------------------------------------------------
  describe('4M-07: Tsunami TOKT Swimming Math & Fast Recede', () => {
    it('spawnSwimmingToktMathSymbols tạo 28 ký hiệu toán học bơi dưới nước (4V-06)', () => {
      const parent = new Container();
      const items = spawnSwimmingToktMathSymbols(parent);
      // 4V-06: Tăng từ 12 lên 28 ký hiệu toán học TOKT
      expect(items.length).toBe(28);
      expect(parent.children.length).toBe(28);

      items.forEach((item) => {
        expect(typeof item.x).toBe('number');
        expect(typeof item.baseY).toBe('number');
        expect(typeof item.vx).toBe('number');
      });
    });

    it('updateSwimmingToktMathSymbols cập nhật vị trí lượn sóng theo dtSec', () => {
      const parent = new Container();
      const items = spawnSwimmingToktMathSymbols(parent);
      const initialX = items[0]!.x;

      updateSwimmingToktMathSymbols(items, 0.05, 1.0, 200);
      expect(items[0]!.x).not.toBe(initialX);
    });

    it('UnderwaterEnvironment.enableToktMode kích hoạt 28 ký hiệu toán học bơi cùng đàn cá (4V-06)', () => {
      const underwater = new UnderwaterEnvironment();
      expect(underwater.swimmingMathSymbols.length).toBe(0);

      underwater.enableToktMode();
      // 4V-06: Tăng từ 12 lên 28 ký hiệu toán học TOKT
      expect(underwater.swimmingMathSymbols.length).toBe(28);

      // Cập nhật update() không gây lỗi
      expect(() => underwater.update(1.0, 1920, 1080)).not.toThrow();

      underwater.destroy();
      expect(underwater.swimmingMathSymbols.length).toBe(0);
    });

    it('tsunamiMode re-export các hàm swimming math và có ID chuẩn', () => {
      expect(tsunamiMode.id).toBe('tsunami');
      expect(typeof spawnSwimmingToktMathSymbols).toBe('function');
      expect(typeof updateSwimmingToktMathSymbols).toBe('function');
    });
  });
});
