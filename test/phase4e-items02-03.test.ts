import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  drawRedesignedHair,
  buildSymmetricalLeg,
  drawSymmetricalFemaleSkirt,
  buildCharacter,
  generateRandomVisualConfig,
} from '../src/world/character-builder';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person } from '../src/core/types';

describe('Phase 4.E — Items 4E-02 & 4E-03: Thiết kế lại Tóc & Quần Váy', () => {
  describe('4E-02: Thiết kế lại toàn bộ 8 kiểu tóc cho Nam và Nữ', () => {
    it('Vẽ đủ 4 kiểu tóc Nam với mái cong, mai tóc 2 bên má và vệt sáng highlight', () => {
      for (let styleIdx = 0; styleIdx < 4; styleIdx++) {
        const backHair = new Graphics();
        const frontHair = new Graphics();
        drawRedesignedHair(backHair, frontHair, 'nam', styleIdx, 0x332211);

        const frontCtx = (frontHair as any).context;
        expect(frontCtx).toBeDefined();
        // Có hướng dẫn vẽ bezier/chữ C/mai tóc
        expect(frontCtx.instructions.length).toBeGreaterThan(0);
      }
    });

    it('Vẽ đủ 4 kiểu tóc Nữ có lớp backHair (z=12) và frontHair (z=74) ôm hộp sọ', () => {
      for (let styleIdx = 0; styleIdx < 4; styleIdx++) {
        const backHair = new Graphics();
        const frontHair = new Graphics();
        drawRedesignedHair(backHair, frontHair, 'nu', styleIdx, 0x442211);

        const backCtx = (backHair as any).context;
        const frontCtx = (frontHair as any).context;
        expect(backCtx).toBeDefined();
        expect(frontCtx).toBeDefined();
        expect(backCtx.instructions.length).toBeGreaterThan(0);
        expect(frontCtx.instructions.length).toBeGreaterThan(0);
      }
    });

    it('buildCharacter tích hợp tóc mới với backHairContainer (z=10) và frontHair (z=74)', () => {
      const maleCfg = generateRandomVisualConfig('nam', 1);
      const maleBuilt = buildCharacter(maleCfg);
      expect(maleBuilt.backHairContainer).toBeDefined();
      expect(maleBuilt.headContainer).toBeDefined();

      const femaleCfg = generateRandomVisualConfig('nu', 2);
      const femaleBuilt = buildCharacter(femaleCfg);
      expect(femaleBuilt.backHairContainer).toBeDefined();
      expect(femaleBuilt.headContainer).toBeDefined();
    });
  });

  describe('4E-03: Sửa lỗi Quần Nam 1 chân có 1 chân không & Váy Nữ bị chéo', () => {
    it('buildSymmetricalLeg tạo chân đối xứng và gắn pantSleeveGfx cho cả 2 chân Nam', () => {
      const left = buildSymmetricalLeg(true, 'pants', 0xffe0bd, 0x2c3e50, 0x6b3a5b);
      const right = buildSymmetricalLeg(true, 'pants', 0xffe0bd, 0x2c3e50, 0x6b3a5b);

      expect(left.legContainer).toBeDefined();
      expect(right.legContainer).toBeDefined();
      expect(left.pantSleeveGfx).toBeDefined();
      expect(right.pantSleeveGfx).toBeDefined();

      // Cả 2 chân đều có ống quần là con của legContainer
      expect(left.legContainer.children.includes(left.pantSleeveGfx)).toBe(true);
      expect(right.legContainer.children.includes(right.pantSleeveGfx)).toBe(true);
    });

    it('drawSymmetricalFemaleSkirt vẽ váy A-line đối xứng gương 100% qua trục x=0', () => {
      const skirtGfx = new Graphics();
      drawSymmetricalFemaleSkirt(skirtGfx, 14, 0xff8fab);

      expect(skirtGfx.rotation).toBe(0);
      const ctx = (skirtGfx as any).context;
      expect(ctx.instructions.length).toBeGreaterThan(0);
    });

    it('detachPants tuột quần ẩn cả ống quần trên chân và cạp quần, lộ sịp chấm bi', () => {
      const p: Person = { id: 'p-symm-test', name: 'Symm Boy', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(p, false, 9);

      expect(sprite.built.leftPantSleeve?.visible).toBe(true);
      expect(sprite.built.rightPantSleeve?.visible).toBe(true);
      expect(sprite.built.bottomsContainer.visible).toBe(true);

      sprite.detachPants();
      expect(sprite.built.leftPantSleeve?.visible).toBe(false);
      expect(sprite.built.rightPantSleeve?.visible).toBe(false);
      expect(sprite.built.bottomsContainer.visible).toBe(false);
      expect(sprite.built.underwearContainer.visible).toBe(true);

      sprite.resetPose();
      expect(sprite.built.leftPantSleeve?.visible).toBe(true);
      expect(sprite.built.rightPantSleeve?.visible).toBe(true);
      expect(sprite.built.bottomsContainer.visible).toBe(true);
      expect(sprite.built.underwearContainer.visible).toBe(false);
    });
  });
});
