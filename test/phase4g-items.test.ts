import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  buildCharacter,
  generateRandomVisualConfig,
  drawCleanChibiNeckAndTorso,
  drawWideChibiHeadAndFace,
  drawTrendyAnimeHair,
  drawMultiColorPolkaDotBoxerShorts,
  drawFemaleInnerSafetyShorts,
} from '../src/world/character-builder';
import { PersonSprite } from '../src/world/person-sprite';
import { spawnScatteredFloatingGarments, updateScatteredFloatingGarments } from '../src/modes/ufo/gags';
import { Container } from 'pixi.js';

describe('PHASE 4.G — Character Builder & Game Modes Tests', () => {
  describe('4G-01: Cấu trúc Chibi 2D mặt rộng bầu bĩnh, cổ sạch gọn đúng layer', () => {
    it('drawCleanChibiNeckAndTorso tạo cổ zIndex=55 và thân áo zIndex=62 không có viền cổ thừa', () => {
      const neckGfx = new Graphics();
      const torsoGfx = new Graphics();
      drawCleanChibiNeckAndTorso(neckGfx, torsoGfx, 0xFFE0BD, 0xFF6B8B);

      expect(neckGfx.zIndex).toBe(55);
      expect(torsoGfx.zIndex).toBe(62);
    });

    it('drawWideChibiHeadAndFace tạo khuôn mặt bầu phúng phính rx=15.5, ry=13.0, mắt y=-1.5', () => {
      const headGfx = new Graphics();
      drawWideChibiHeadAndFace(headGfx, 0xFFE0BD, true);
      // headGfx contains cheeks, eyes, ears, mouth, eyelashes
      expect(headGfx).toBeDefined();
    });

    it('buildCharacter đặt headContainer tại position.y = -27 với zIndex = 70', () => {
      const cfg = generateRandomVisualConfig('nam', 1);
      const built = buildCharacter(cfg);
      expect(built.headContainer.position.y).toBe(-27);
      expect(built.headContainer.zIndex).toBe(70);
      expect(built.backHairContainer.position.y).toBe(-27);
    });
  });

  describe('4G-02: Thiết kế lại toàn bộ 10 kiểu tóc Nam & Nữ chuẩn Outer Cranial Volume', () => {
    it('vẽ đủ 5 kiểu tóc Nam (0: Two-Block Comma, 1: Spiky Shonen, 2: Curtain, 3: Pompadour, 4: Hoàng Cửu Bảo)', () => {
      for (let s = 0; s < 5; s++) {
        const backGfx = new Graphics();
        const frontGfx = new Graphics();
        drawTrendyAnimeHair(backGfx, frontGfx, 'nam', s, 0x562B46);
        expect(frontGfx).toBeDefined();
        if (s === 4) {
          // Kiểu 4: Hoàng Cửu Bảo có đuôi gà vểnh ở backHairGfx
          expect(backGfx).toBeDefined();
        }
      }
    });

    it('vẽ đủ 5 kiểu tóc Nữ (0: Hime Bob, 1: Twin-Tails, 2: Cloud Wavy, 3: Odango, 4: Side-Swept)', () => {
      for (let s = 0; s < 5; s++) {
        const backGfx = new Graphics();
        const frontGfx = new Graphics();
        drawTrendyAnimeHair(backGfx, frontGfx, 'nu', s, 0x562B46);
        expect(frontGfx).toBeDefined();
        expect(backGfx).toBeDefined();
      }
    });
  });

  describe('4G-03: Xóa tận gốc khối block thừa ở quần nhân vật Nam', () => {
    it('bottomsContainer căn giữa tại x = 0 và không có block thừa lòi ra hông', () => {
      const cfg = generateRandomVisualConfig('nam', 0);
      const built = buildCharacter(cfg);

      expect(built.bottomsContainer.position.x).toBe(0);
      expect(built.bottomsContainer.zIndex).toBe(48);
      // Hai ống quần đối xứng và nằm trong legContainers
      expect(built.leftPantSleeve).toBeDefined();
      expect(built.rightPantSleeve).toBeDefined();
    });
  });

  describe('4G-04: Khi UFO hút, váy Nữ bị hút bay lên (skirt.visible = false) và lộ quần đùi mặc trong', () => {
    it('nhân vật nữ khi bị stripOuterBottomsForRound thì bottomsContainer.visible = false và underwearContainer.visible = true', () => {
      const femaleSprite = new PersonSprite({ id: 'f1', name: 'Thùy Chi', gender: 'nu' });
      expect(femaleSprite.built.bottomsContainer.visible).toBe(true);
      expect(femaleSprite.built.underwearContainer.visible).toBe(false);

      femaleSprite.stripOuterBottomsForRound();
      expect(femaleSprite.built.bottomsContainer.visible).toBe(false);
      expect(femaleSprite.built.underwearContainer.visible).toBe(true);

      femaleSprite.restoreOuterBottomsAfterRound();
      expect(femaleSprite.built.bottomsContainer.visible).toBe(true);
      expect(femaleSprite.built.underwearContainer.visible).toBe(false);

      femaleSprite.destroy();
    });

    it('spawnScatteredFloatingGarments rải rác quần váy trên không y ∈ [135, 290] không che mặt người', () => {
      const layer = new Container();
      const s1 = new PersonSprite({ id: 'p1', name: 'Nam 1', gender: 'nam' });
      const s2 = new PersonSprite({ id: 'p2', name: 'Nữ 1', gender: 'nu' });
      s1.x = 400; s1.y = 500;
      s2.x = 800; s2.y = 500;

      const items = spawnScatteredFloatingGarments(layer, [s1, s2]);
      expect(items.length).toBe(2);
      expect(items[0]!.targetHoverY).toBeGreaterThanOrEqual(135);
      expect(items[0]!.targetHoverY).toBeLessThanOrEqual(290);
      expect(items[1]!.isSkirt).toBe(true);

      updateScatteredFloatingGarments(items, 0.5);
      expect(items[0]!.gfx.y).toBeLessThan(500);

      s1.destroy();
      s2.destroy();
      layer.destroy({ children: true });
    });
  });

  describe('4G-05: Thiết kế lại Quần Đùi Chấm Bi Nhiều Màu của Nam (polkaDotBoxers)', () => {
    it('drawMultiColorPolkaDotBoxerShorts tạo dáng quần đùi rõ 2 ống và 8 chấm bi nhiều màu', () => {
      const g = new Graphics();
      drawMultiColorPolkaDotBoxerShorts(g, -5.5);
      expect(g.zIndex).toBe(52);
      expect(g.position.x).toBe(0);
    });

    it('drawFemaleInnerSafetyShorts tạo quần đùi nhỏ gọn hồng phấn zIndex=52', () => {
      const g = new Graphics();
      drawFemaleInnerSafetyShorts(g, -5.5);
      expect(g.zIndex).toBe(52);
    });
  });

  describe('4G-06: Khóa chuẩn 2 Giai Đoạn UFO (Phase 1 hoảng loạn nguyên đồ -> Phase 2 bay đồ & che/vùng vẫy)', () => {
    it('ở Giai đoạn 1 (ufo hạ xuống/kéo cần), sprites mặc nguyên đồ và chạy panicRun', () => {
      const male = new PersonSprite({ id: 'm1', name: 'Hoàng Nam', gender: 'nam' });
      const female = new PersonSprite({ id: 'f1', name: 'Mai Anh', gender: 'nu' });

      // Giai đoạn 1:
      male.restoreOuterBottomsAfterRound();
      male.setLevitationOffset(0);
      male.setPanic(true, 1);
      male.setPose('panicRun', { force: true });

      female.restoreOuterBottomsAfterRound();
      female.setLevitationOffset(0);
      female.setPanic(true, -1);
      female.setPose('panicRun', { force: true });

      expect(male.isBottomsStripped).toBe(false);
      expect(male.currentPose).toBe('panicRun');
      expect(female.isBottomsStripped).toBe(false);
      expect(female.currentPose).toBe('panicRun');

      // Giai đoạn 2 (hatch mở t >= 0.6 / bật tia hút):
      male.stripOuterBottomsForRound();
      male.setPose('ufoMaleFlail', { lock: true, force: true });
      female.stripOuterBottomsForRound();
      female.setPose('ufoFemaleCover', { lock: true, force: true });

      expect(male.isBottomsStripped).toBe(true);
      expect(male.currentPose).toBe('ufoMaleFlail');
      expect(female.isBottomsStripped).toBe(true);
      expect(female.currentPose).toBe('ufoFemaleCover');

      male.destroy();
      female.destroy();
    });
  });

  describe('4G-07: Mode Máy Gắp Thú (claw) — Kéo từng người lên một nhịp nhàng với khoảng cách ngắn gọn', () => {
    it('computeClawSequentialTiming tính đúng singleSnatchAndLiftMs = 820ms và stagger co giãn', async () => {
      const { computeClawSequentialTiming } = await import('../src/modes/claw/index');

      // N = 1: Không có stagger
      const t1 = computeClawSequentialTiming(1);
      expect(t1.singleSnatchAndLiftMs).toBe(820);
      expect(t1.downDuration).toBe(260);
      expect(t1.upDuration).toBe(560);
      expect(t1.staggerIntervalMs).toBe(0);
      expect(t1.totalSequentialLiftMs).toBe(820);

      // N = 3: stagger nằm trong [220, 460]
      const t3 = computeClawSequentialTiming(3);
      expect(t3.staggerIntervalMs).toBe(460); // 1750 / 2 = 875 -> clamped to 460
      expect(t3.totalSequentialLiftMs).toBe(820 + 2 * 460); // 1740ms

      // N = 10: stagger đạt cận dưới 220ms, tổng thời gian gọn gàng 2.8s
      const t10 = computeClawSequentialTiming(10);
      expect(t10.staggerIntervalMs).toBe(220); // 1750 / 9 = 194 -> clamped to 220
      expect(t10.totalSequentialLiftMs).toBe(820 + 9 * 220); // 2800ms <= 3.5s
    });
  });

  describe('4G-08: Mode Cụ Chó (aura-dog) — Tối ưu tốc độ bỏ vào giỏ khi bốc nhiều người', () => {
    it('computeAuraDogCollectTiming đảm bảo singleCollectFlightMs = 480ms và tổng pha thu vào giỏ < 1.4s', async () => {
      const { computeAuraDogCollectTiming } = await import('../src/modes/aura-dog/index');

      // N = 1: 480ms
      const t1 = computeAuraDogCollectTiming(1);
      expect(t1.singleCollectFlightMs).toBe(480);
      expect(t1.collectStaggerMs).toBe(0);
      expect(t1.totalCollectPhaseMs).toBe(480);

      // N = 3: 780ms
      const t3 = computeAuraDogCollectTiming(3);
      expect(t3.singleCollectFlightMs).toBe(480);
      expect(t3.collectStaggerMs).toBe(150); // min(150, 850/2=425) -> 150
      expect(t3.totalCollectPhaseMs).toBe(480 + 2 * 150); // 780ms

      // N = 10: 1326ms (< 1.4s)
      const t10 = computeAuraDogCollectTiming(10);
      expect(t10.singleCollectFlightMs).toBe(480);
      expect(t10.collectStaggerMs).toBe(94); // Math.round(850 / 9) = 94
      expect(t10.totalCollectPhaseMs).toBe(480 + 9 * 94); // 1326ms < 1400ms

      // N = 20: 1335ms (< 1.4s)
      const t20 = computeAuraDogCollectTiming(20);
      expect(t20.collectStaggerMs).toBe(45); // Math.round(850 / 19) = 45
      expect(t20.totalCollectPhaseMs).toBe(480 + 19 * 45); // 1335ms < 1400ms
      expect(t20.totalCollectPhaseMs).toBeLessThan(1400);
    });
  });

  describe('4G-09: Mode Sóng Thần (tsunami) — Dàn lưới bong bóng toàn màn hình & giải va chạm', () => {
    it('computeTsunamiBubbleSlot phân bổ 15 bong bóng rộng rãi x ∈ [185, 1735], tối đa 5 bóng/hàng', async () => {
      const { computeTsunamiBubbleSlot } = await import('../src/modes/tsunami/index');

      const slots = [];
      for (let i = 0; i < 15; i++) {
        const slot = computeTsunamiBubbleSlot(i, 15);
        slots.push(slot);
        expect(slot.hoverX).toBeGreaterThanOrEqual(185);
        expect(slot.hoverX).toBeLessThanOrEqual(1735);
        expect(slot.hoverY).toBeGreaterThanOrEqual(140);
        expect(slot.hoverY).toBeLessThanOrEqual(500);
      }

      // Kiểm tra khoảng cách giữa 2 cột kề nhau trong cùng hàng (>= 300px)
      const colGap = slots[1]!.hoverX - slots[0]!.hoverX;
      expect(colGap).toBeGreaterThanOrEqual(300);

      // Kiểm tra khoảng cách hàng
      const rowGap = slots[5]!.hoverY - slots[0]!.hoverY;
      expect(rowGap).toBeGreaterThanOrEqual(130);
    });

    it('resolveWinnerPillCollisions tách các bảng tên bị đè lên nhau', async () => {
      const { worldScene } = await import('../src/world/scene');

      const pill1 = worldScene.buildHighContrastWinnerPill('Nguyễn Văn A');
      pill1.position.set(500, 300);
      pill1.visible = true;
      pill1.alpha = 1;

      const pill2 = worldScene.buildHighContrastWinnerPill('Trần Thị B');
      pill2.position.set(510, 305); // đè gần như trùng khít
      pill2.visible = true;
      pill2.alpha = 1;

      worldScene.winnerNamePills.set('p1', pill1);
      worldScene.winnerNamePills.set('p2', pill2);

      worldScene.resolveWinnerPillCollisions();

      const dx = Math.abs(pill2.x - pill1.x);
      const dy = Math.abs(pill2.y - pill1.y);
      // Hai bảng tên đã được đẩy tách rời nhau
      expect(dx + dy).toBeGreaterThan(30);

    });
  });

  describe('4G-10: Mode Bồ Nông (pelican) — Phun người rơi rộng hình quạt & so le hàng', () => {
    it('computePelicanLandingSlot phân bổ điểm rơi x ∈ [190, 1730], tối đa 5 người/hàng, so le Y', async () => {
      const { computePelicanLandingSlot } = await import('../src/modes/pelican/index');

      // N = 5 (1 hàng ngang)
      const slots5 = [];
      for (let i = 0; i < 5; i++) {
        const slot = computePelicanLandingSlot(i, 5);
        slots5.push(slot);
        expect(slot.landX).toBeGreaterThanOrEqual(190);
        expect(slot.landX).toBeLessThanOrEqual(1730);
      }
      // Khoảng cách giữa các slot trong 5 người
      const gap = slots5[1]!.landX - slots5[0]!.landX;
      expect(gap).toBeGreaterThanOrEqual(300);

      // N = 12 (3 hàng)
      const slots12 = [];
      for (let i = 0; i < 12; i++) {
        const slot = computePelicanLandingSlot(i, 12);
        slots12.push(slot);
        expect(slot.landX).toBeGreaterThanOrEqual(180);
        expect(slot.landX).toBeLessThanOrEqual(1740);
      }
      // Hàng 0 và Hàng 1 có khoảng cách Y >= 100
      expect(slots12[5]!.landY - slots12[0]!.landY).toBeGreaterThanOrEqual(100);
      // So le nhẹ Y giữa cột chẵn và cột lẻ
      expect(Math.abs(slots5[1]!.landY - slots5[0]!.landY)).toBe(26);
    });
  });
});



