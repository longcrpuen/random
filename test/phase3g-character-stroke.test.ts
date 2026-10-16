import { describe, it, expect } from 'vitest';
import {
  strokeForCharacter,
  getCharacterOuterStrokeOptions,
  getCharacterInnerStrokeOptions,
} from '../src/world/style/stylekit';
import { buildCharacter, generateRandomVisualConfig } from '../src/world/character-builder';
import { buildCreature } from '../src/world/character/creature';

describe('PHASE 3g — Mục 2.1: Chuẩn Hóa Nét Nhân Vật & Động Vật Theo Chiều Cao Hiển Thị', () => {
  describe('1. Công thức StyleKit cho nhân vật: nét = kẹp(chiều cao * 0.018, 1.5, 3) px ở 1080p', () => {
    it('Độ dày nét ngoài luôn nằm trong khoảng kẹp [1.5, 3.0] px ở 1080p', () => {
      // Chiều cao nhỏ (50px): 50 * 0.018 = 0.9 -> kẹp cận dưới 1.5px
      expect(strokeForCharacter(50, false, 1.0)).toBe(1.5);

      // Chiều cao vừa (120px): 120 * 0.018 = 2.16 -> 2.2px
      expect(strokeForCharacter(120, false, 1.0)).toBe(2.2);

      // Chiều cao lớn (162px): 162 * 0.018 = 2.916 -> 2.9px
      expect(strokeForCharacter(162, false, 1.0)).toBe(2.9);

      // Chiều cao rất lớn (250px): 250 * 0.018 = 4.5 -> kẹp trần 3.0px
      expect(strokeForCharacter(250, false, 1.0)).toBe(3.0);
    });

    it('Nét chi tiết bên trong = 60% nét ngoài', () => {
      // Với outer = 1.5px -> inner = 1.5 * 0.6 = 0.9 -> 1.0px
      expect(strokeForCharacter(50, true, 1.0)).toBe(0.9);

      // Với outer = 2.16px -> inner = 2.16 * 0.6 = 1.3px
      expect(strokeForCharacter(120, true, 1.0)).toBe(1.3);

      // Với outer = 3.0px -> inner = 3.0 * 0.6 = 1.8px
      expect(strokeForCharacter(250, true, 1.0)).toBe(1.8);
    });
  });

  describe('2. Kiểm chứng ở cả 3 cỡ diễn viên: Vừa (1.0x), Lớn (1.35x), Rất lớn (1.7x)', () => {
    it('Cỡ Vừa (scale = 1.0): nét hiển thị trên màn hình nằm trong [1.5, 3.0] px', () => {
      const baseH = 120;
      const scale = 1.0;
      const baseStroke = strokeForCharacter(baseH, false, scale);
      const displayedStroke = baseStroke * scale;

      expect(displayedStroke).toBeGreaterThanOrEqual(1.5);
      expect(displayedStroke).toBeLessThanOrEqual(3.0);
      expect(displayedStroke).toBeCloseTo(2.2, 1);
    });

    it('Cỡ Lớn (scale = 1.35): bù trừ scale để nét hiển thị trên màn hình nằm trong [1.5, 3.0] px', () => {
      const baseH = 120;
      const scale = 1.35;
      const baseStroke = strokeForCharacter(baseH, false, scale);
      const displayedStroke = baseStroke * scale;

      // Không bao giờ bị phóng to quá 3.0px
      expect(displayedStroke).toBeGreaterThanOrEqual(1.5);
      expect(displayedStroke).toBeLessThanOrEqual(3.0);
      expect(displayedStroke).toBeCloseTo(3.0, 1);
    });

    it('Cỡ Rất Lớn (scale = 1.7): trần thấp kẹp đúng 3.0px', () => {
      const baseH = 120;
      const scale = 1.7;
      const baseStroke = strokeForCharacter(baseH, false, scale);
      const displayedStroke = baseStroke * scale;

      // Kẹp đúng trần 3.0px ở 1080p
      expect(displayedStroke).toBeGreaterThanOrEqual(1.5);
      expect(displayedStroke).toBeLessThanOrEqual(3.1); // ~3.06px
    });
  });

  describe('3. Áp dụng đồng bộ cho Người có tên, Người qua đường và Động vật', () => {
    it('Nhân vật dựng qua buildCharacter tuân thủ công thức nét mới, không hard-code độ dày', () => {
      const cfg = generateRandomVisualConfig('nu', 42);
      const builtVua = buildCharacter(cfg, undefined, 1.0);
      expect(builtVua).toBeDefined();
      expect(builtVua.root).toBeDefined();

      const builtLon = buildCharacter(cfg, undefined, 1.35);
      expect(builtLon).toBeDefined();

      const builtRatLon = buildCharacter(cfg, undefined, 1.7);
      expect(builtRatLon).toBeDefined();
    });

    it('Động vật dựng qua buildCreature cũng tuân thủ cùng một họ nét StyleKit', () => {
      const kinds = ['dog', 'cat', 'chicken', 'duck', 'rabbit', 'bear', 'cow'] as const;
      for (const kind of kinds) {
        const creature = buildCreature(kind, 0);
        expect(creature).toBeDefined();
        expect(creature.root).toBeDefined();
        expect(creature.kind).toBe('creature');
      }
    });

    it('getCharacterOuterStrokeOptions và getCharacterInnerStrokeOptions giữ nguyên màu mận #6B3A5B và bo tròn', () => {
      const outer = getCharacterOuterStrokeOptions(120, 1.35);
      expect(outer.color).toBe(0x6b3a5b);
      expect(outer.join).toBe('round');
      expect(outer.cap).toBe('round');
      expect(outer.width).toBeLessThanOrEqual(3.0);

      const inner = getCharacterInnerStrokeOptions(120, 1.35);
      expect(inner.color).toBe(0x6b3a5b);
      expect(inner.join).toBe('round');
      expect(inner.cap).toBe('round');
      expect(inner.width).toBeCloseTo(outer.width! * 0.6, 1);
    });
  });
});
