import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import { buildCreature } from '../src/world/character/creature';
import { PersonSprite, setPose, unlockPose } from '../src/world/person-sprite';
import { buildCustomImageRig } from '../src/world/character-builder';
import { createCherryBlossomTree } from '../src/world/props';
import { soundEffects } from '../src/audio/sound-effects';
import {
  computeAuraDogFormationSlots,
  drawVictimOogwayAuraAndMiniPetals,
  auraDogMode,
} from '../src/modes/aura-dog';
import {
  drawLeagueOfLegendsVoidPortal,
  PortalClawActor,
} from '../src/modes/claw/portal-claw-actor';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 4.I — Features, Improvements and Bug Fixes Verification', () => {
  describe('4I-01: Creature Mascot Head Stability (baseHeadX/baseHeadY invariant)', () => {
    const creatureKinds = ['chicken', 'cow', 'cat', 'duck', 'rabbit', 'bear', 'dog'] as const;

    it('Lưu trữ baseHeadX/Y, baseBodyX/Y chuẩn xác cho tất cả 7 loài thú mascot', () => {
      for (const kind of creatureKinds) {
        const mascot = buildCreature(kind, 0);
        expect(mascot.baseHeadX).toBeDefined();
        expect(mascot.baseHeadY).toBeDefined();
        expect(mascot.baseBodyX).toBeDefined();
        expect(mascot.baseBodyY).toBeDefined();
        expect(typeof mascot.baseHeadX).toBe('number');
        expect(typeof mascot.baseHeadY).toBe('number');
        expect(mascot.playPanic).toBeDefined();
        expect(mascot.resetPose).toBeDefined();
      }
    });

    it('Đầu thú không bao giờ bị kéo về (0,0) khi chạy playPanic, playWalk, playFlail hoặc resetPose', () => {
      for (const kind of creatureKinds) {
        const mascot = buildCreature(kind, 0);
        const originalHeadY = mascot.baseHeadY;

        // Đi bộ
        mascot.playWalk(1.0);
        expect(Math.abs(mascot.headContainer.y - originalHeadY)).toBeLessThan(10);
        expect(mascot.headContainer.y).not.toBe(0);

        // Hoảng loạn
        mascot.playPanic(1.0);
        expect(Math.abs(mascot.headContainer.y - originalHeadY)).toBeLessThan(15);
        expect(mascot.headContainer.y).not.toBe(0);

        // Vùng vẫy
        mascot.playFlail(1.0);
        expect(Math.abs(mascot.headContainer.y - originalHeadY)).toBeLessThan(15);
        expect(mascot.headContainer.y).not.toBe(0);

        // Reset pose
        mascot.resetPose();
        expect(mascot.headContainer.x).toBe(mascot.baseHeadX);
        expect(mascot.headContainer.y).toBe(mascot.baseHeadY);
      }
    });

    it('PersonSprite với mascot không bị HEAD_Y của người đè lên đầu thú', () => {
      const cowPerson: Person = {
        id: 'p-cow-mascot',
        name: 'Bò Tót',
        gender: 'khac',
        alive: true,
        weight: 1,
        avatar: 'preset:cow',
      };
      const sprite = new PersonSprite(cowPerson, false, 0, 1000);
      expect(sprite.built.creature).toBeDefined();
      const baseHeadY = sprite.built.creature!.baseHeadY;

      // Update frame bình thường
      sprite.update(1.0, 1920);
      expect(Math.abs(sprite.built.creature!.headContainer.y - baseHeadY)).toBeLessThan(10);

      // Hoảng loạn
      sprite.setPanic(true);
      sprite.update(1.0, 1920);
      expect(Math.abs(sprite.built.creature!.headContainer.y - baseHeadY)).toBeLessThan(15);

      // Trở về idle
      sprite.setPanic(false);
      sprite.resetPose();
      expect(sprite.built.creature!.headContainer.y).toBe(baseHeadY);
    });
  });

  describe('4I-02: Cherry Blossom Tree Curb Planter & Positioning', () => {
    it('createCherryBlossomTree vẽ bồn cây viền đá planterG không ném lỗi', () => {
      const tree = createCherryBlossomTree();
      expect(tree).toBeDefined();
      expect(tree.children.some((child) => (child as any).label === 'planterG')).toBe(true);
    });
  });

  describe('4I-03: Crystalline Cosmic UFO Sound Synthesis', () => {
    it('Các hàm âm thanh UFO thực thi an toàn và êm ái', () => {
      expect(() => {
        soundEffects.playUfoHum();
        soundEffects.startUfoBeamLoop();
        soundEffects.pulseUfoBeam(1.0);
        soundEffects.stopUfoBeamLoop();
        soundEffects.playLaserBeam();
        soundEffects.playPopVacuum();
        soundEffects.playUfoFlyAway();
      }).not.toThrow();
    });
  });

  describe('4I-05: Custom Image Avatar Rig & Distinct Animations', () => {
    it('buildCustomImageRig tạo rig với bàn chân, sticker container và hỗ trợ 4 animation', () => {
      const testDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      const rig = buildCustomImageRig(testDataUrl);

      expect(rig.container).toBeDefined();
      expect(rig.cardContainer).toBeDefined();
      expect(rig.leftFoot).toBeDefined();
      expect(rig.rightFoot).toBeDefined();
      expect(rig.sweatDrop).toBeDefined();

      // Đi bộ (playWalk) nhún nhảy và không hiện mồ hôi
      rig.playWalk(1.0);
      expect(rig.sweatDrop.visible).toBe(false);

      // Hoảng loạn (playPanic) bật giọt mồ hôi
      rig.playPanic(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Vùng vẫy (playFlail)
      rig.playFlail(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Dangle (playDangle)
      rig.playDangle(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Reset
      rig.resetPose();
      expect(rig.sweatDrop.visible).toBe(false);
      expect(rig.cardContainer.rotation).toBe(0);
    });

    it('PersonSprite với custom avatar điều phối mượt mà qua customRig', () => {
      const customPerson: Person = {
        id: 'p-custom-img',
        name: 'Ảnh Đẹp',
        gender: 'nu',
        alive: true,
        weight: 1,
        avatar: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };
      const sprite = new PersonSprite(customPerson, false, 0, 1000);
      expect(sprite.built.customRig).toBeDefined();

      sprite.update(1.0, 1920);
      sprite.setPanic(true);
      sprite.update(1.0, 1920);
      expect(sprite.built.customRig!.sweatDrop.visible).toBe(true);

      setPose(sprite, 'dangle');
      expect(sprite.currentPose).toBe('dangle');

      unlockPose(sprite);
      sprite.resetPose();
      expect(sprite.built.customRig!.sweatDrop.visible).toBe(false);
    });
  });

  describe('4I-06: Master Oogway Grand Aura Dog Scene', () => {
    it('computeAuraDogFormationSlots tính toán các vị trí bệ hoa hình vòng cung thấp hơn Cụ Chó', () => {
      const slots1 = computeAuraDogFormationSlots(1);
      expect(slots1).toHaveLength(1);
      expect(slots1[0]!.targetX).toBe(960);
      expect(slots1[0]!.targetY).toBeGreaterThanOrEqual(475);

      const slots6 = computeAuraDogFormationSlots(6);
      expect(slots6).toHaveLength(6);
      // Mọi vị trí y đều >= 475 (thấp hơn vị trí Cụ Chó ở y = 235 tới hơn 240px)
      slots6.forEach((slot) => {
        expect(slot.targetY).toBeGreaterThanOrEqual(475);
        expect(slot.targetX).toBeGreaterThanOrEqual(200);
        expect(slot.targetX).toBeLessThanOrEqual(1720);
      });
    });

    it('drawVictimOogwayAuraAndMiniPetals vẽ hào quang linh khí và cánh hoa đào mà không ném lỗi', () => {
      const g = new Graphics();
      expect(() => {
        drawVictimOogwayAuraAndMiniPetals(g, 960, 500, 1.5, 0, 1.0);
        drawVictimOogwayAuraAndMiniPetals(g, 700, 500, 2.0, 1, 0.5);
      }).not.toThrow();
    });

    it('AuraDogMode chạy hoàn hảo và bắt chính xác tập chosen', async () => {
      const chosen: Person[] = [
        { id: 'p-oogway-1', name: 'Sư Huynh', gender: 'nam', alive: true, weight: 1 },
        { id: 'p-oogway-2', name: 'Sư Muội', gender: 'nu', alive: true, weight: 1 },
      ];

      const mockCtx: PickModeContext = {
        config: {
          picksPerRound: 2,
          removeAfterPick: true,
          modeSelection: 'aura-dog',
          modeWeights: { 'aura-dog': 5 },
          fillerCount: 5,
          dramaLevel: 'thap',
          soundOn: false,
          reducedEffects: true,
          showFunnyCaptions: true,
          clothingGagAllowed: true,
        },
        round: 1,
        reportProgress: () => {},
      };

      await auraDogMode.run(mockCtx, chosen);
      expect(auraDogMode.lastCapturedIds).toEqual(['p-oogway-1', 'p-oogway-2']);
    });
  });

  describe('4I-07: The Void Rift Teleportation Portal (League of Legends Inspiration)', () => {
    it('drawLeagueOfLegendsVoidPortal vẽ vết nứt và cổng Hư Không 12 đỉnh không ném lỗi', () => {
      const g = new Graphics();
      expect(() => {
        // Giai đoạn 1: Vết nứt rạch toạc không gian
        drawLeagueOfLegendsVoidPortal(g, 400, 200, 0.15, 0.5, 0);
        // Giai đoạn 2: Cổng Hư Không bung mở toàn phần
        drawLeagueOfLegendsVoidPortal(g, 400, 200, 1.0, 1.5, 1);
      }).not.toThrow();
    });

    it('PortalClawActor tích hợp drawLeagueOfLegendsVoidPortal vẽ trơn tru', () => {
      const portal = new PortalClawActor(450, 150, 42);
      portal.openScale = 1.0;
      portal.setClawPosition(300, 0.8);

      expect(() => {
        portal.renderClaw(1.2);
      }).not.toThrow();
      expect(portal.currentClawTipY).toBe(300);

      portal.destroy();
    });
  });
});
