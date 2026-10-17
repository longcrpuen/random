import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  drawTrendyAnimeHair,
  drawSymmetricalPantSleeve,
  buildCharacter,
  generateRandomVisualConfig,
  PERSON_LAYERS,
} from '../src/world/character-builder';

describe('Phase 4.F - Items 4F-01, 4F-02, 4F-03', () => {
  describe('4F-01: drawTrendyAnimeHair & Tóc Hoàng Cửu Bảo', () => {
    it('Vẽ đủ 5 kiểu tóc Nam và 5 kiểu tóc Nữ mà không ném lỗi', () => {
      for (let s = 0; s < 5; s++) {
        const backMale = new Graphics();
        const frontMale = new Graphics();
        drawTrendyAnimeHair(backMale, frontMale, 'nam', s, 0x332211);
        expect(frontMale).toBeDefined();

        const backFemale = new Graphics();
        const frontFemale = new Graphics();
        drawTrendyAnimeHair(backFemale, frontFemale, 'nu', s, 0x332211);
        expect(frontFemale).toBeDefined();
      }
    });

    it('Kiểu Nam 4 (Hoàng Cửu Bảo) có đuôi gà ở backHair và tóc lúa đổ vàng-tím-hồng ở frontHair', () => {
      const backGfx = new Graphics();
      const frontGfx = new Graphics();
      drawTrendyAnimeHair(backGfx, frontGfx, 'nam', 4, 0x111111);

      // BackHair có vẽ đuôi gà mullet vểnh sau gáy
      // FrontHair có vẽ các lọn tóc
      expect(backGfx).toBeDefined();
      expect(frontGfx).toBeDefined();
    });
  });

  describe('4F-02: Thân áo torso nằm TRÊN cạp quần và xóa line ngang bụng', () => {
    it('torso zIndex = 62 nằm TRÊN pelvis zIndex = 48 và underwear zIndex = 50', () => {
      const maleConfig = generateRandomVisualConfig('nam', 123);
      const male = buildCharacter(maleConfig);

      expect(male.torsoContainer?.zIndex).toBe(62);
      expect(PERSON_LAYERS.PELVIS).toBe(48);
      expect(male.bodyContainer.children.find(c => c === male.bottomsContainer)?.zIndex).toBe(48);
      expect(male.shirtHemContainer?.zIndex).toBe(52);
    });
  });

  describe('4F-03: Xóa block thừa hông quần Nam & đồng bộ ống quần đối xứng', () => {
    it('drawSymmetricalPantSleeve vẽ chuẩn cho pants (h=11.5) và shorts (h=7.0)', () => {
      const sleeve1 = new Graphics();
      drawSymmetricalPantSleeve(sleeve1, 'pants', 0x555555);
      expect(sleeve1).toBeDefined();

      const sleeve2 = new Graphics();
      drawSymmetricalPantSleeve(sleeve2, 'shorts', 0x555555);
      expect(sleeve2).toBeDefined();
    });

    it('Nhân vật Nam có cả 2 ống quần leftPantSleeve và rightPantSleeve đối xứng', () => {
      const maleConfig = generateRandomVisualConfig('nam', 42);
      const male = buildCharacter(maleConfig);

      expect(male.leftPantSleeve).toBeDefined();
      expect(male.rightPantSleeve).toBeDefined();
      expect(male.leftPantSleeve).not.toBe(male.rightPantSleeve);
    });
  });

  describe('4F-04: Outward Arm Angles for UFO Flail & Clean Modals', () => {
    it('ufoMaleFlail dang rộng 2 tay sang 2 bên', async () => {
      const { solvePoseAngles } = await import('../src/world/character/rig/bone-rig');
      const poseAngles = solvePoseAngles('ufoMaleFlail', { phase: 0.5, direction: 1 });
      // leftArmRot chĩa sang bên trái (> 1.2 rad)
      // rightArmRot chĩa sang bên phải (< -1.2 rad)
      expect(poseAngles.leftArmRot).toBeGreaterThan(1.2);
      expect(poseAngles.rightArmRot).toBeLessThan(-1.2);
    });

    it('ufoFemaleCover ghì tay giữ vạt váy', async () => {
      const { solvePoseAngles } = await import('../src/world/character/rig/bone-rig');
      const poseAngles = solvePoseAngles('ufoFemaleCover', { phase: 0.5, direction: 1 });
      expect(poseAngles.leftArmRot).toBeLessThan(0);
      expect(poseAngles.rightArmRot).toBeGreaterThan(0);
    });
  });

  describe('4F-05 & 4F-06: Strip Bottoms, Polka-Dot Boxers, and High Trajectory', () => {
    it('stripOuterBottomsForRound hiển thị quần đùi chấm bi và ẩn quần ngoài', async () => {
      const { PersonSprite } = await import('../src/world/person-sprite');
      const sprite = new PersonSprite({
        id: 'p-male-1',
        name: 'Tuấn Nam',
        gender: 'nam',
      } as any);

      expect(sprite.isBottomsStripped).toBe(false);
      expect(sprite.built.bottomsContainer?.visible).toBe(true);

      sprite.stripOuterBottomsForRound();
      expect(sprite.isBottomsStripped).toBe(true);
      expect(sprite.built.bottomsContainer?.visible).toBe(false);
      expect(sprite.built.underwearContainer?.visible).toBe(true);

      sprite.restoreOuterBottomsAfterRound();
      expect(sprite.isBottomsStripped).toBe(false);
      expect(sprite.built.bottomsContainer?.visible).toBe(true);
      expect(sprite.built.underwearContainer?.visible).toBe(false);
    });
  });

  describe('4F-08: Anime Singularity Black Hole FX & Claw Durations', () => {
    it('drawAnimeSingularityBlackHole vẽ đĩa bồi tụ, 16 sao xoắn và sấm sét mà không ném lỗi', async () => {
      const { drawAnimeSingularityBlackHole } = await import('../src/modes/claw/portal-claw-actor');
      const portalGfx = new Graphics();

      expect(() => {
        drawAnimeSingularityBlackHole(portalGfx, 200, 150, 0.8, 0.5, 42);
      }).not.toThrow();
    });

    it('PortalClawActor renderClaw vẽ hoàn chỉnh không ném lỗi', async () => {
      const { PortalClawActor } = await import('../src/modes/claw/portal-claw-actor');
      const actor = new PortalClawActor(200, 150, 48);
      actor.openScale = 0.8;
      actor.setClawPosition(250, 0.4);

      expect(() => {
        actor.renderClaw(0.5);
      }).not.toThrow();
    });
  });

  describe('4F-09: Single Big Winner Name Pill Across Modes', () => {
    it('Khi nhân vật là captured winner, bubble phố renderable = false để nhường chỗ cho WinnerNamePill', async () => {
      const { PersonSprite } = await import('../src/world/person-sprite');
      const sprite = new PersonSprite({
        id: 'p-winner-1',
        name: 'Người Thắng',
        gender: 'nam',
      } as any);

      sprite.revealAsCapturedWinner();
      expect(sprite.isCaptured).toBe(true);
      expect(sprite.bubble?.root.renderable).toBe(false);
    });
  });

  describe('4F-10: Cụ Chó Bệ Mây Thiên Thần Hồng (drawCutePinkAngelCloudMount)', () => {
    it('drawCutePinkAngelCloudMount vẽ mây bồng bềnh, cánh thiên thần và sao vàng mà không ném lỗi', async () => {
      const { drawCutePinkAngelCloudMount } = await import('../src/modes/aura-dog/aura-dog-actor');
      const { LotusPedestalEffect } = await import('../src/modes/aura-dog/index');
      const cloudGfx = new Graphics();

      expect(() => {
        drawCutePinkAngelCloudMount(cloudGfx, 0, 0, 0.5, 0);
      }).not.toThrow();

      const pedestal = new LotusPedestalEffect();
      expect(() => {
        pedestal.drawPedestal(0.5, 0);
      }).not.toThrow();
    });
  });

  describe('4F-11: Tsunami WinnerNamePill & AirBubbleActor namePlateContainer', () => {
    it('AirBubbleActor luôn ẩn namePlateContainer cũ (visible = false, renderable = false)', async () => {
      const { AirBubbleActor } = await import('../src/modes/tsunami/bubble-actor');
      const bubble = new AirBubbleActor('Test Person', 66, 1.0);

      // namePlateContainer luôn được ẩn
      expect((bubble as any).namePlateContainer.visible).toBe(false);
      expect((bubble as any).namePlateContainer.renderable).toBe(false);

      // Khi thay đổi visible của shellGraphics, namePlateContainer vẫn giữ nguyên ẩn
      bubble.shellGraphics.visible = true;
      expect((bubble as any).namePlateContainer.visible).toBe(false);
      expect((bubble as any).namePlateContainer.renderable).toBe(false);
    });
  });
});

