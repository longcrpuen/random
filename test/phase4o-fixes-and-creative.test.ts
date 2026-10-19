import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/core/store';

// 4O-01
import { PersonSprite } from '../src/world/person-sprite';
import { ufoMode } from '../src/modes/ufo/index';

// 4O-02
import { FloatingOct20CelebrationFX, TOKTSignatureMonument } from '../src/world/tokt-monument';

// 4O-03
import { pelicanMode } from '../src/modes/pelican/index';
import { SpeechManager } from '../src/world/speech/speech-manager';
import { calculateModeBudget } from '../src/core/engine';

// 4O-04
import { tsunamiMode, computeTsunamiBubbleSlot } from '../src/modes/tsunami/index';

// 4O-05
import {
  computeClawTeleportShowcaseSlot,
  computeSequentialVoidPortalTimeline,
  clawMode,
} from '../src/modes/claw/index';

// 4O-06
import { getCleanModeDisplayName } from '../src/ui/overlay';

describe('PHASE 4.O MASTER — Comprehensive Fixes & Creative Test Suite', () => {
  beforeEach(() => {
    (store as any).resetState?.();
  });

  // --------------------------------------------------------------------------
  // 4O-01: Mode UFO — Synchronized Visual Foot Position (X & Y)
  // --------------------------------------------------------------------------
  describe('4O-01: UFO Mode - Synchronized Visual Foot Position (X & Y axes)', () => {
    it('ufoMode có ID ufo và hàm run', () => {
      expect(ufoMode.id).toBe('ufo');
      expect(typeof ufoMode.run).toBe('function');
    });

    it('PersonSprite.getVisualFootPosition() trả về đúng tọa độ X và Y bao gồm cả offset bay lơ lửng', () => {
      const sprite = new PersonSprite({
        id: 'victim_ufo_01',
        name: 'Mỹ Uyên',
        gender: 'nu',
      });

      sprite.x = 420;
      sprite.y = 780;
      sprite.root.x = 420;
      sprite.root.y = 780;

      // Khi ở mặt đất không float
      const groundPos = sprite.getVisualFootPosition();
      expect(groundPos.x).toBe(420);
      expect(groundPos.y).toBe(780 + 48);

      // Khi bị hút lên cao (y thay đổi từ 780 -> 360)
      sprite.root.y = 360;
      sprite.y = 360;
      sprite.floatOffsetY = -20;
      const midAirPos = sprite.getVisualFootPosition();
      expect(midAirPos.x).toBe(420);
      expect(midAirPos.y).toBe(360 - 20 + 48);
    });
  });

  // --------------------------------------------------------------------------
  // 4O-02: Banner 20/10 Font Fix & TOKT Letter O Radius
  // --------------------------------------------------------------------------
  describe('4O-02: Banner 20/10 Font Fix & TOKT Letter O Radius (r = 24.5px)', () => {
    it('FloatingOct20CelebrationFX sử dụng tiêu đề thuần không chứa ký tự Unicode ✿', () => {
      const fx = new FloatingOct20CelebrationFX();
      expect(fx.container).toBeDefined();

      // Kiểm tra tiêu đề text thuần 'MỪNG NGÀY 20/10' không chứa ✿
      const titleNode = fx.celebrationTitleText;
      expect(titleNode).toBeDefined();
      if (titleNode) {
        expect(titleNode.text).toBe('MỪNG NGÀY 20/10');
        expect(titleNode.text.includes('✿')).toBe(false);
        const style = titleNode.style;
        const fontStr = typeof style.fontFamily === 'string' ? style.fontFamily : '';
        expect(fontStr).toContain('Baloo 2');
      }
    });

    it('TOKTSignatureMonument chứa khối chữ TOKT với chữ O mở rộng', () => {
      const monument = new TOKTSignatureMonument();
      expect(monument.root).toBeDefined();
      expect(monument.root.label).toBe('TOKTSignatureMonument');

      // letterOContainer được định vị cân đối
      expect(monument.letterOContainer).toBeDefined();
      expect(monument.letterOContainer.x).toBe(-23);
      expect(monument.letterOContainer.y).toBe(-39);
    });
  });

  // --------------------------------------------------------------------------
  // 4O-03: Pelican Mode Anti-Spoiler & Guaranteed 3-Phase Execution
  // --------------------------------------------------------------------------
  describe('4O-03: Pelican Mode Anti-Spoiler & Extended Budget', () => {
    it('pelicanMode có ID pelican và hàm expectedDurationMs', () => {
      expect(pelicanMode.id).toBe('pelican');
      expect(typeof pelicanMode.expectedDurationMs).toBe('function');
      const dur1 = pelicanMode.expectedDurationMs!(1);
      const dur5 = pelicanMode.expectedDurationMs!(5);
      expect(dur5).toBeGreaterThan(dur1);
    });

    it('PersonSprite hỗ trợ isSpeechBlocked và clearSpeechBubble để chặn spoiler bong bóng thoại', () => {
      const sprite = new PersonSprite({
        id: 'victim_pelican_01',
        name: 'Tuấn Anh',
        gender: 'nam',
      });

      expect(sprite.isSpeechBlocked).toBe(false);
      sprite.isSpeechBlocked = true;
      expect(sprite.isSpeechBlocked).toBe(true);

      expect(typeof sprite.clearSpeechBubble).toBe('function');
      expect(() => sprite.clearSpeechBubble()).not.toThrow();
      expect(sprite.nameBubble).toBeDefined();
    });

    it('SpeechManager hỗ trợ clearForActor để dập tắt thoại của nhân vật ngay lập tức', () => {
      const sm = new SpeechManager();
      expect(typeof sm.clearForActor).toBe('function');
      expect(() => sm.clearForActor('any_actor_id')).not.toThrow();
    });

    it('calculateModeBudget tuân thủ công thức dự trù ngân sách hợp lệ', () => {
      const b1 = calculateModeBudget(1);
      const b5 = calculateModeBudget(5);
      expect(b1).toBeGreaterThanOrEqual(4500);
      expect(b5).toBeGreaterThan(b1);
    });
  });

  // --------------------------------------------------------------------------
  // 4O-04: Tsunami Mode 3-Stage Synchronized Water Recession
  // --------------------------------------------------------------------------
  describe('4O-04: Tsunami Mode 3-Stage Synchronized Water Recession', () => {
    it('tsunamiMode có ID tsunami và hàm run', () => {
      expect(tsunamiMode.id).toBe('tsunami');
      expect(typeof tsunamiMode.run).toBe('function');
    });

    it('computeTsunamiBubbleSlot tính toán vị trí bong bóng dàn đều với khoảng cách an toàn', () => {
      const slot1 = computeTsunamiBubbleSlot(0, 1);
      expect(slot1.hoverX).toBe(960);
      expect(slot1.hoverY).toBeGreaterThan(0);

      const slots5 = [0, 1, 2, 3, 4].map((i) => computeTsunamiBubbleSlot(i, 5));
      for (let i = 1; i < slots5.length; i++) {
        const gap = slots5[i]!.hoverX - slots5[i - 1]!.hoverX;
        expect(gap).toBeGreaterThanOrEqual(300);
      }
    });
  });

  // --------------------------------------------------------------------------
  // 4O-05: Claw Mode Slower Pacing & Teleport Showcase Lineup Slots
  // --------------------------------------------------------------------------
  describe('4O-05: Claw Mode Slower Pacing & Teleport Showcase Lineup Slots', () => {
    it('clawMode có ID claw và hàm run', () => {
      expect(clawMode.id).toBe('claw');
      expect(typeof clawMode.run).toBe('function');
    });

    it('computeClawTeleportShowcaseSlot định vị 1 người ở giữa màn hình (x = 960)', () => {
      const slot = computeClawTeleportShowcaseSlot(0, 1);
      expect(slot.showcaseX).toBe(960);
      expect(slot.showcaseY).toBe(300);
      expect(slot.exitPortalY).toBe(slot.showcaseY - 62);
    });

    it('computeClawTeleportShowcaseSlot chia đều 5 người trên 1 hàng với khoảng cách >= 310px', () => {
      const slots = [0, 1, 2, 3, 4].map((i) => computeClawTeleportShowcaseSlot(i, 5));
      for (let i = 1; i < slots.length; i++) {
        const gap = slots[i]!.showcaseX - slots[i - 1]!.showcaseX;
        expect(gap).toBeGreaterThanOrEqual(310);
      }
      // Cùng hàng y
      expect(slots[0]!.showcaseY).toBe(slots[4]!.showcaseY);
    });

    it('computeClawTeleportShowcaseSlot tự động tách thành 2 hàng khi có > 5 người', () => {
      const slotRow1 = computeClawTeleportShowcaseSlot(0, 7);
      const slotRow2 = computeClawTeleportShowcaseSlot(5, 7);
      expect(slotRow2.showcaseY).toBeGreaterThan(slotRow1.showcaseY);
    });

    it('computeSequentialVoidPortalTimeline có thời lượng mở cổng >= 840ms, drop >= 820ms, hold >= 320ms, lift >= 1060ms, tele >= 560ms', () => {
      const tl = computeSequentialVoidPortalTimeline(0, 3, 1.0);
      expect(tl.portalOpenDurMs).toBeGreaterThanOrEqual(840);
      expect(tl.clawDropDurMs).toBeGreaterThanOrEqual(820);
      expect(tl.gripHoldDurMs).toBeGreaterThanOrEqual(320);
      expect(tl.clawLiftDurMs).toBeGreaterThanOrEqual(1060);
      expect(tl.teleportShowcaseDurMs).toBeGreaterThanOrEqual(560);
      expect(tl.totalSequenceMs).toBeGreaterThan(3000);
    });
  });

  // --------------------------------------------------------------------------
  // 4O-06: Random Mode UI - Zero-Emoji & Clean Vietnamese Typography
  // --------------------------------------------------------------------------
  describe('4O-06: Random Mode UI Clean Typography & Zero-Emoji Rule', () => {
    it('getCleanModeDisplayName trả về tên chuẩn mực không chứa emoji AI slop', () => {
      const surpriseName = getCleanModeDisplayName('surprise');
      const randomName = getCleanModeDisplayName('random');

      expect(surpriseName).toBe('Ngẫu nhiên');
      expect(randomName).toBe('Ngẫu nhiên');

      const forbiddenEmojis = ['🎲', '🎰', '✨', '🔀', '❓', '🎯'];
      for (const emoji of forbiddenEmojis) {
        expect(surpriseName.includes(emoji)).toBe(false);
        expect(randomName.includes(emoji)).toBe(false);
      }
    });

    it('getCleanModeDisplayName chuẩn hóa các tên chế độ khác sắc nét thuần Việt', () => {
      expect(getCleanModeDisplayName('ufo')).toBe('Đĩa Bay UFO');
      expect(getCleanModeDisplayName('claw')).toBe('Máy Gắp Hư Không');
      expect(getCleanModeDisplayName('tsunami')).toBe('Sóng Thần Bong Bóng');
      expect(getCleanModeDisplayName('pelican')).toBe('Bồ Nông Pháo Cối');
      expect(getCleanModeDisplayName('aura-dog')).toBe('Cụ Chó Đắc Đạo');
    });
  });
});
