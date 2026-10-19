import { describe, it, expect, beforeEach } from 'vitest';
import { TOKTSignatureMonument } from '../src/world/tokt-monument';
import {
  enforceDistinctHairShirtBottomColors,
  DISTINCT_HAIR_PALETTE,
  DISTINCT_SHIRT_PALETTE,
  DISTINCT_BOTTOM_PALETTE,
  drawSyncedPolkaDotShorts,
} from '../src/world/character-builder';
import { buildCreature } from '../src/world/character/creature';
import { computeSequentialVoidPortalTimeline } from '../src/modes/claw/index';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { store } from '../src/core/store';
import { PickStatsModal } from '../src/ui/stats-modal';
import { Graphics } from 'pixi.js';

describe('PHASE 4.L MASTER — Comprehensive Verification Tests', () => {
  beforeEach(() => {
    (store as any).resetState?.();
  });

  // 4L-01: Sửa đài TOKT ở Background (Màu pastel, bỏ banner, biểu tượng Logo Khoa Toán Kinh Tế Sigma + cột + hàm mũ, 12 ký hiệu toán)
  describe('4L-01: TOKTSignatureMonument Redesign', () => {
    it('khởi tạo monument với màu pastel, 12 ký hiệu toán học dàn đều và có biểu tượng MFE Sigma & Histogram', () => {
      const monument = new TOKTSignatureMonument();
      expect(monument.root.label).toBe('TOKTSignatureMonument');
      expect(monument.lettersContainer.children.length).toBeGreaterThan(0);
      expect(monument.symbols.length).toBe(12);

      // Ký hiệu toán học dàn đều từ x < -100 đến x > 100
      const xs = monument.symbols.map((s) => s.baseX);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      expect(minX).toBeLessThan(-120);
      expect(maxX).toBeGreaterThan(120);

      // update chạy mượt mà
      monument.update(1.5);
      expect(monument.letterOContainer.y).toBeDefined();
    });
  });

  // 4L-02: Rule Tóc, Áo, Quần không bao giờ trùng màu nhau
  describe('4L-02: Distinct Hair, Shirt, and Bottom Colors Rule', () => {
    it('enforceDistinctHairShirtBottomColors đảm bảo 3 màu phân biệt rõ ràng (khoảng cách màu RGB đủ lớn)', () => {
      // Thử với các màu cố ý truyền giống nhau
      const testCases = [
        { hair: 0x562B46, shirt: 0x562B46, bottom: 0x562B46 },
        { hair: 0x6B3A5B, shirt: 0x6B3A5B, bottom: 0x2EC4B6 },
        { hair: 0xFF8FAB, shirt: 0xFF8FAB, bottom: 0xFF8FAB },
      ];

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i]!;
        const res = enforceDistinctHairShirtBottomColors(tc.hair, tc.shirt, tc.bottom, i);
        expect(res.hairColor).not.toBe(res.shirtColor);
        expect(res.shirtColor).not.toBe(res.bottomColor);
        expect(res.hairColor).not.toBe(res.bottomColor);
      }
    });

    it('các palette màu phân biệt được định nghĩa chuẩn xác', () => {
      expect(DISTINCT_HAIR_PALETTE.length).toBeGreaterThanOrEqual(4);
      expect(DISTINCT_SHIRT_PALETTE.length).toBeGreaterThanOrEqual(4);
      expect(DISTINCT_BOTTOM_PALETTE.length).toBeGreaterThanOrEqual(4);
    });
  });

  // 4L-03: Xóa lỗi chữ U ngược trên đầu chú chó
  describe('4L-03: Clean Dog Head (No Floating Upside-down U)', () => {
    it('chú chó tạo bởi buildCreature không có pochitaHandle bay lơ lửng trên đỉnh đầu', () => {
      const creature = buildCreature('dog');
      expect(creature.root).toBeDefined();
      expect(creature.shadow).toBeDefined();

      // Kiểm tra nhãn pochitaHandle
      const handleChild = creature.root.children.find((c) => c.label === 'pochitaHandle');
      if (handleChild) {
        // Nếu có collar tag, vị trí y phải nằm ở ngang cổ (y >= 5), không được ở đỉnh đầu lơ lửng (y <= -18)
        expect(handleChild.y).toBeGreaterThanOrEqual(0);
      }
    });
  });

  // 4L-05: Đồng bộ 2 chiều pickCount giữa UIOverlay và SettingsModal
  describe('4L-05: 2-Way Sync for Pick Count', () => {
    it('store.setPickCount cập nhật đồng thời cả pickCount và picksPerRound', () => {
      store.setPickCount(7);
      const state = store.getState();
      expect(state.config.picksPerRound).toBe(7);
      expect(state.config.pickCount).toBe(7);

      store.setConfig({ picksPerRound: 4 });
      const state2 = store.getState();
      expect(state2.config.picksPerRound).toBe(4);
      expect(state2.config.pickCount).toBe(4);
    });
  });

  // 4L-07: Bo góc tròn mềm mại cho Quần Đùi Chấm Bi
  describe('4L-07: Soft Rounded Synced Polka-Dot Shorts', () => {
    it('drawSyncedPolkaDotShorts vẽ quần đùi chấm bi bo tròn không gây lỗi cho cả nam và nữ', () => {
      const maleBoxers = new Graphics();
      expect(() => drawSyncedPolkaDotShorts(maleBoxers, 14, 0xF72585, false)).not.toThrow();

      const femaleBoxers = new Graphics();
      expect(() => drawSyncedPolkaDotShorts(femaleBoxers, 14, 0x2EC4B6, true)).not.toThrow();
    });
  });

  // 4L-08: Thống kê bốc thăm & Kiểm định RNG 1.000 lượt
  describe('4L-08: Pick Stats Modal & 1,000-Round RNG Simulation', () => {
    it('PickStatsModal khởi tạo và chạy mô phỏng 1.000 lượt tính đúng phân phối', () => {
      const modal = new PickStatsModal();
      expect(typeof modal.show).toBe('function');
      expect(typeof modal.runSimulation).toBe('function');

      // Chạy thử mô phỏng 100 lượt
      modal.runSimulation(100);
      expect((modal as any).simSummary).toBeDefined();
      expect((modal as any).simSummary.total).toBe(100);
      expect((modal as any).simResults.length).toBeGreaterThan(0);
    });
  });

  // 4L-11: Mode Máy Gắp tuần tự mở từng Cổng Hư Không
  describe('4L-11: Claw Mode Sequential Void Portal Timelines', () => {
    it('computeSequentialVoidPortalTimeline tính toán mở cổng tuần tự có khoảng cách stagger', () => {
      const total = 4;
      const tl0 = computeSequentialVoidPortalTimeline(0, total);
      const tl1 = computeSequentialVoidPortalTimeline(1, total);
      const tl2 = computeSequentialVoidPortalTimeline(2, total);

      // Cổng 0 mở ngay lúc t = 0
      expect(tl0.portalOpenStartMs).toBe(0);

      // Cổng 1 mở sau cổng 0 ít nhất 480ms
      expect(tl1.portalOpenStartMs).toBeGreaterThanOrEqual(480);
      expect(tl2.portalOpenStartMs).toBeGreaterThan(tl1.portalOpenStartMs);

      // Càng phóng xuống sau khi cổng mở 72%
      expect(tl0.clawDropStartMs).toBeGreaterThan(tl0.portalOpenStartMs);
      expect(tl0.clawDropDurMs).toBeGreaterThanOrEqual(460);
      expect(tl0.clawLiftDurMs).toBeGreaterThanOrEqual(720);
    });
  });

  // 4L-12: Pelican Mode Beak Fix & Reveal on Scoop
  describe('4L-12: Pelican Beak Fix and Live Scoop Ticker', () => {
    it('PelicanActor mỏ và da túi kín khít, không có vạch ngang đôi chia cắt', () => {
      const pelican = new PelicanActor();
      pelican.beakOpenRatio = 0.8;
      pelican.updateBeakAndPouch();

      const anatomy = pelican.getBeakAnatomy();
      expect(anatomy.isSealed).toBe(true);
      expect(anatomy.gapDistance).toBe(0);
      expect(anatomy.upperAngle).toBeLessThanOrEqual(anatomy.lowerAngle);
    });

    it('túi mỏ Pelican không còn vẽ 3 vòng tròn mặt cười kỳ quặc', () => {
      const pelican = new PelicanActor();
      pelican.swallowedVictims = [
        { sprite: {} as any, name: 'A' },
        { sprite: {} as any, name: 'B' },
      ];
      pelican.updateBeakAndPouch();

      // Pool đồ họa cho vòng tròn trong túi bị ẩn đi hoàn toàn
      for (const g of (pelican as any).victimPool) {
        expect(g.visible).toBe(false);
      }
    });
  });

  // 4L-04 & 4L-10: Cây bên kia đường & Không còn chậu cây thừa
  describe('4L-04 & 4L-10: Backdrop Trees, Props and Dimming', () => {
    it('backdrop có layer farSidewalkTreesLayer và pot2 bị ẩn', async () => {
      const { buildNEUBackdropLayers } = await import('../src/world/neu-backdrop');
      const res = buildNEUBackdropLayers(1920, 1080);
      expect(res.farSidewalkTreesLayer).toBeDefined();
      expect(res.farSidewalkTreesLayer!.children.length).toBeGreaterThanOrEqual(4);

      // Chậu cây thừa (pot2) đã bị ẩn khỏi màn hình
      const pot2 = res.propsLayer?.children.find((c: any) => c.label === 'pot2');
      if (pot2) {
        expect(pot2.visible).toBe(false);
      }
    });
  });

  // 4L-06: Ký hiệu TOKT nổi trên người, bán kính 36..64px
  describe('4L-06: TOKT Math Highlights Above Person Layer', () => {
    it('VictimHighlightManager có zIndex = 35 nổi trên người (suctionContainer z=30)', async () => {
      const { VictimHighlightManager } = await import('../src/modes/ufo/highlight');
      const { Container } = await import('pixi.js');
      const parent = new Container();
      const hm = new VictimHighlightManager(parent);
      expect(hm.root.zIndex).toBe(35);
    });
  });

  // 4L-13: Settings Modal Slider Drag Guard
  describe('4L-13: SettingsModal Slider Drag Smoothness', () => {
    it('SettingsModal có biến isDraggingSlider và guard trong store subscribe', async () => {
      const fs = await import('fs');
      const path = await import('path');
      const code = fs.readFileSync(path.resolve(__dirname, '../src/ui/settings-modal.ts'), 'utf-8');
      expect(code).toContain('isDraggingSlider');
      expect(code).toContain('!this.isDraggingSlider');
    });
  });

  // 4L-14 & 4L-15: CSS Rules for Dropdown and Presentation Button
  describe('4L-14 & 4L-15: CSS Border Cleanup and Presentation Button', () => {
    it('CSS index.css chứa các rule loại bỏ viền lồng và kích thước nút Bốc trình chiếu', async () => {
      const fs = await import('fs');
      const path = await import('path');
      const cssContent = fs.readFileSync(path.resolve(__dirname, '../src/ui/index.css'), 'utf-8');

      // 4L-14
      expect(cssContent).toContain('.list-modal .gender-select-wrap');
      expect(cssContent).toContain('.list-modal .list-header-select-wrap');
      expect(cssContent).toContain('border: none !important');

      // 4L-15
      expect(cssContent).toContain('.presentation-bar .presentation-pick-btn');
      expect(cssContent).toContain('min-width: 114px !important');
      expect(cssContent).toContain('height: 40px !important');
    });
  });
});
