import { describe, it, expect, afterEach, vi } from 'vitest';
import { Graphics } from 'pixi.js';
import { PersonSprite } from '../src/world/person-sprite';
import { worldScene } from '../src/world/scene';
import { expectedDurationMs, drawPelicanCartoonFartBlast, PelicanToktMathFartOverlay, playGuaranteedPelicanFartBlastSfx, computePelicanMidAirHoverSlot } from '../src/modes/pelican';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import type { Person } from '../src/core/types';

describe('PHASE 4.Q MASTER VERIFICATION SUITE', () => {
  const dummyPerson: Person = {
    id: 'hero-q',
    name: 'Oogway Hero',
    gender: 'nu',
    weight: 1,
    alive: true,
  };

  afterEach(() => {
    worldScene.clearAllWinnerNamePills();
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 4Q-01: WinnerNamePill không bao giờ che đầu/mặt ở Mode UFO
  // =========================================================================
  describe('4Q-01: WinnerNamePill Positioning and Non-Overlapping Head Logic', () => {
    it('PersonSprite.getVisualHeadTopPosition() tính chính xác tọa độ đỉnh đầu phía trên sprite.root.y', () => {
      const sprite = new PersonSprite(dummyPerson, false, 0, 1920);
      sprite.root.position.set(500, 600);
      sprite.setActorScale('vua'); // 1.35x

      const headTop = sprite.getVisualHeadTopPosition();
      expect(headTop.x).toBe(500);
      // Đỉnh đầu/tóc phải nằm cao hơn ngực/gốc tọa độ root ít nhất 45px (cụ thể là -48px khi scale 1.0)
      expect(headTop.y).toBeLessThanOrEqual(sprite.root.y - 48);
    });

    it('syncWinnerNamePillPosition neo tâm pill cao hơn đỉnh tóc và khóa __maxAllowedY', () => {
      const sprite = new PersonSprite(dummyPerson, false, 0, 1920);
      sprite.root.position.set(600, 700);

      worldScene.showWinnerNamePill(sprite);
      const pill = (worldScene as any).winnerNamePills.get(sprite.id);
      expect(pill).toBeDefined();
      expect(pill.visible).toBe(true);

      const headTop = sprite.getVisualHeadTopPosition();
      // __maxAllowedY phải được lưu lại trên pill
      expect(typeof (pill as any).__maxAllowedY).toBe('number');
      // Tọa độ y của pill phải nằm cao hơn hẳn so với root.y
      expect(pill.y).toBeLessThan(headTop.y);
    });

    it('resolveWinnerPillCollisions khóa cứng cận dưới __maxAllowedY, không bao giờ đẩy đè xuống đầu người', () => {
      const s1 = new PersonSprite({ id: 'p1', name: 'User 1', gender: 'nam', weight: 1, alive: true }, false, 0, 1920);
      const s2 = new PersonSprite({ id: 'p2', name: 'User 2', gender: 'nu', weight: 1, alive: true }, false, 0, 1920);
      s1.root.position.set(400, 600);
      s2.root.position.set(405, 605); // Vị trí rất gần nhau tạo xung đột va chạm bảng tên

      worldScene.showWinnerNamePill(s1);
      worldScene.showWinnerNamePill(s2);

      const pill1 = (worldScene as any).winnerNamePills.get('p1');
      const pill2 = (worldScene as any).winnerNamePills.get('p2');

      const max1 = (pill1 as any).__maxAllowedY;
      const max2 = (pill2 as any).__maxAllowedY;

      // Chạy thuật toán giải va chạm
      worldScene.resolveWinnerPillCollisions();

      // Sau khi giải va chạm, không pill nào được vượt quá __maxAllowedY làm che đầu người!
      expect(pill1.y).toBeLessThanOrEqual(max1);
      expect(pill2.y).toBeLessThanOrEqual(max2);
    });
  });

  // =========================================================================
  // 4Q-02: Mode Bồ Nông Chuẩn Hóa Gắp-Ném & Bay Vút Khỏi Màn Hình (Pha 4)
  // =========================================================================
  describe('4Q-02: Pelican 3-Stage Snatch & Post-Fart Fly-Away Exit', () => {
    it('PelicanActor hỗ trợ root getter và setMouthOpen() mượt mà', () => {
      const pelican = new PelicanActor();
      expect(pelican.root).toBe(pelican);

      pelican.setMouthOpen(0.92);
      expect(pelican.beakOpenRatio).toBeCloseTo(0.92, 2);

      pelican.setMouthOpen(0.18);
      expect(pelican.beakOpenRatio).toBeCloseTo(0.18, 2);
    });

    it('computePelicanMidAirHoverSlot tính toán tọa độ lơ lửng an toàn trên không trung', () => {
      const bounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 };
      const slot0 = computePelicanMidAirHoverSlot(0, 3, bounds);
      const slot1 = computePelicanMidAirHoverSlot(1, 3, bounds);
      const slot2 = computePelicanMidAirHoverSlot(2, 3, bounds);

      expect(slot0.hoverY).toBeGreaterThanOrEqual(200);
      expect(slot0.hoverY).toBeLessThanOrEqual(350);
      // Khoảng cách ngang giữa các vị trí lơ lửng >= 250px
      expect(Math.abs(slot1.hoverX - slot0.hoverX)).toBeGreaterThanOrEqual(250);
      expect(Math.abs(slot2.hoverX - slot1.hoverX)).toBeGreaterThanOrEqual(250);
    });

    it('expectedDurationMs bao gồm thời lượng Pha 4 bay vút đi (d4 = 1150 * dramaFactor)', () => {
      const durNormal = expectedDurationMs(3, { dramaLevel: 'chuan' });
      const durThap = expectedDurationMs(3, { dramaLevel: 'thap' });
      const durCao = expectedDurationMs(3, { dramaLevel: 'cao' });

      expect(durNormal).toBeGreaterThan(10000);
      expect(durCao).toBeGreaterThan(durNormal);
      expect(durNormal).toBeGreaterThan(durThap);

      // Kiểm tra công thức cụ thể với 1 người
      const baseD1 = 400 + 0 + 620 + 850;
      const baseD2 = 2100;
      const baseD3 = 1450;
      const baseD4 = 1150;
      const expectedTotal1 = baseD1 + baseD2 + baseD3 + baseD4 + 5000;
      expect(expectedDurationMs(1, { dramaLevel: 'chuan' })).toBe(expectedTotal1);
    });
  });

  // =========================================================================
  // 4Q-03: SFX Ngũ Cung Kung Fu Panda / Master Oogway Cho Mode Cụ Chó
  // =========================================================================
  describe('4Q-03: Master Oogway Celestial Pentatonic Guzheng & Jade Bell SFX', () => {
    it('soundEffects.playOogwayMysticPick gọi thành công qua thang âm ngũ cung 10 bậc', () => {
      for (let i = 0; i < 10; i++) {
        expect(() => soundEffects.playOogwayMysticPick(i, 10)).not.toThrow();
      }
    });

    it('soundEffects.playOogwayAscensionChord thực thi hợp âm thăng thiên không lỗi', () => {
      expect(() => soundEffects.playOogwayAscensionChord()).not.toThrow();
    });

    it('Audio API định tuyến chính xác aura_dog_pick và aura_dog_ascend', () => {
      const pickSpy = vi.spyOn(soundEffects, 'playOogwayMysticPick');
      const ascendSpy = vi.spyOn(soundEffects, 'playOogwayAscensionChord');

      audio.play('aura_dog_pick');
      expect(pickSpy).toHaveBeenCalled();

      audio.play('aura_dog_ascend');
      expect(ascendSpy).toHaveBeenCalled();
    });
  });

  // =========================================================================
  // 4Q-04: Mode Bồ Nông TOKT — Rắm Hồng, 18 Hoa Anh Đào & 14 Ký Tự Toán
  // =========================================================================
  describe('4Q-04: TOKT Exclusive Pink Sakura Math Fart Explosion', () => {
    it('PelicanToktMathFartOverlay khởi tạo 14 ký hiệu toán học với bảng màu hồng pastel', () => {
      const overlay = new PelicanToktMathFartOverlay();
      expect(overlay.container.label).toBe('PelicanToktMathFartOverlay');
      expect(overlay.container.zIndex).toBe(945000);
      expect(PelicanToktMathFartOverlay.MATH_SYMBOLS).toHaveLength(14);
      expect(PelicanToktMathFartOverlay.MATH_SYMBOLS).toContain('∫');
      expect(PelicanToktMathFartOverlay.MATH_SYMBOLS).toContain('∑');
      expect(PelicanToktMathFartOverlay.MATH_SYMBOLS).toContain('π');
      expect(PelicanToktMathFartOverlay.MATH_SYMBOLS).toContain('∞');

      overlay.destroy();
    });

    it('updateMathParticles chỉ kích hoạt khi isToktMode === true và ẩn khi isToktMode === false', () => {
      const overlay = new PelicanToktMathFartOverlay();
      const texts = overlay.getMathTexts();

      // Khi isToktMode === false:
      overlay.updateMathParticles(960, 200, 0.5, false);
      for (const t of texts) {
        expect(t.visible).toBe(false);
      }

      // Khi isToktMode === true và đang nổ rắm:
      if (texts.length > 0) {
        overlay.updateMathParticles(960, 200, 0.5, true);
        const visibleTexts = texts.filter((t) => t.visible);
        expect(visibleTexts.length).toBeGreaterThan(0);
      }

      overlay.destroy();
    });

    it('drawPelicanCartoonFartBlast vẽ thành công ở cả chế độ thường và TOKT mode', () => {
      const gfx = new Graphics();

      // Thường (isToktMode = false)
      expect(() => drawPelicanCartoonFartBlast(gfx, 960, 200, 0.5, false)).not.toThrow();

      // TOKT Mode (isToktMode = true)
      expect(() => drawPelicanCartoonFartBlast(gfx, 960, 200, 0.5, true)).not.toThrow();

      gfx.destroy();
    });

    it('playGuaranteedPelicanFartBlastSfx phát đúng sound TOKT rắm hồng lấp lánh khi isToktMode === true', () => {
      const toktSfxSpy = vi.spyOn(soundEffects, 'playPelicanToktPinkMathFartSfx');
      const normalSfxSpy = vi.spyOn(soundEffects, 'playCartoonFartBlast');

      playGuaranteedPelicanFartBlastSfx(true);
      expect(toktSfxSpy).toHaveBeenCalled();

      playGuaranteedPelicanFartBlastSfx(false);
      expect(normalSfxSpy).toHaveBeenCalled();
    });
  });
});
