import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/core/store';

// 4P-01: Font Sync & Vietnamese NFC normalization
import {
  SYNCED_APP_FONT_FAMILY,
  normalizeVietnameseText,
  createSyncedPixiText,
  initGlobalFontSync,
} from '../src/world/style/font-sync';
import { FloatingOct20CelebrationFX } from '../src/world/tokt-monument';

// 4P-02: Claw Mode Sequential Void Portal
import {
  computeSequentialVoidPortalTimeline,
  computeClawTeleportShowcaseSlot,
  clawMode,
} from '../src/modes/claw/index';

// 4P-03: UFO Abduction Timing
import {
  computeUfoSequentialAbductionTiming,
  ufoMode,
} from '../src/modes/ufo/index';

// 4P-04: Pelican Mode Budget & Uninterruptible phases
import {
  calculateModeBudget,
  calculateHardCeiling,
  NO_PROGRESS_THRESHOLD_MS,
} from '../src/core/engine';
import { pelicanMode } from '../src/modes/pelican/index';

// 4P-05: Cow Pilot Speech
import { isUfoCowPilotSpeech } from '../src/world/speech/speech-manager';
import { NameBubble } from '../src/world/name-bubble';
import { UFOActor } from '../src/modes/ufo/ufo-actor';
import {
  getCowPilotDialogue,
  DEFAULT_COW_DIALOGUE,
  TOKT_HAIPHONG_COW_DIALOGUE,
  type CowPilotDialogueConfig,
} from '../custom/cow-dialogue';

describe('PHASE 4.P MASTER — Comprehensive Fixes & Verification Test Suite', () => {
  beforeEach(() => {
    (store as any).resetState?.();
  });

  // --------------------------------------------------------------------------
  // 4P-01: Global Font Sync & Ribbon 20/10 NFC + Weight 800
  // --------------------------------------------------------------------------
  describe('4P-01: Global Font Synchronization & Ribbon 20/10 Font Fix', () => {
    it('SYNCED_APP_FONT_FAMILY contains Baloo 2 and clean fallbacks', () => {
      expect(SYNCED_APP_FONT_FAMILY).toContain('Baloo 2');
      expect(SYNCED_APP_FONT_FAMILY).toContain('Nunito');
      expect(SYNCED_APP_FONT_FAMILY).toContain('sans-serif');
    });

    it('normalizeVietnameseText chuẩn hóa Unicode NFC chính xác cho tiếng Việt', () => {
      const inputDecomposed = 'M\u01AF\u0300NG NGA\u0300Y 20/10'; // NFD
      const normalized = normalizeVietnameseText(inputDecomposed);
      expect(normalized).toBe('MỪNG NGÀY 20/10');
      expect(normalized.normalize('NFC')).toBe(normalized);
    });

    it('createSyncedPixiText tạo đối tượng Text với font chuẩn, weight 800 và stroke đẹp', () => {
      const textNode = createSyncedPixiText('MỪNG NGÀY 20/10', {
        fontSize: 18,
        fontWeight: '800',
        fill: 0xffffff,
        stroke: { color: 0xf72585, width: 3 },
      });

      expect(textNode).toBeDefined();
      expect(textNode.text).toBe('MỪNG NGÀY 20/10');
      expect(textNode.style.fontFamily).toBe(SYNCED_APP_FONT_FAMILY);
      expect(textNode.style.fontWeight).toBe('800');
      expect(textNode.style.fontSize).toBe(18);
    });

    it('FloatingOct20CelebrationFX dùng font đồng bộ và tiêu đề fontWeight 800', () => {
      const fx = new FloatingOct20CelebrationFX();
      expect(fx.celebrationTitleText).toBeDefined();
      expect(fx.celebrationTitleText?.text).toBe('MỪNG NGÀY 20/10');
      expect(fx.celebrationTitleText?.style.fontWeight).toBe('800');
      expect(fx.celebrationTitleText?.style.fontFamily).toBe(SYNCED_APP_FONT_FAMILY);
      fx.destroy();
    });

    it('initGlobalFontSync đăng ký font sync thành công', () => {
      let refreshed = false;
      const unbind = initGlobalFontSync(() => {
        refreshed = true;
      });
      expect(typeof unbind).toBe('function');
      unbind();
      expect(refreshed).toBe(false);
    });
  });

  // --------------------------------------------------------------------------
  // 4P-02: Claw Mode — Fixed 1450ms Delay & Alignment Gate
  // --------------------------------------------------------------------------
  describe('4P-02: Claw Mode - 1450ms Stagger Delay & Alignment Completion Gate', () => {
    it('computeSequentialVoidPortalTimeline thiết lập staggerMs = 1450ms giữa các lần gắp', () => {
      const timing1 = computeSequentialVoidPortalTimeline(0, 3, 1.0);
      const timing2 = computeSequentialVoidPortalTimeline(1, 3, 1.0);
      const timing3 = computeSequentialVoidPortalTimeline(2, 3, 1.0);

      expect(timing1.staggerMs).toBe(1450);
      expect(timing2.portalOpenStartMs - timing1.portalOpenStartMs).toBe(1450);
      expect(timing3.portalOpenStartMs - timing2.portalOpenStartMs).toBe(1450);
      // 4V-03 & 4W-03: Thời gian treo người sau khi căn chỉnh (1000ms ở 4V, tăng lên 1750ms ở 4W)
      expect([1000, 1750]).toContain(timing1.holdAfterAllAlignedMs);
      expect(timing1.singleClawCycleMs).toBeGreaterThan(0);
    });

    it('computeSequentialVoidPortalTimeline áp dụng đúng dramaFactor', () => {
      const timingDramaHigh = computeSequentialVoidPortalTimeline(0, 3, 1.25);
      expect(timingDramaHigh.staggerMs).toBe(Math.round(1450 * 1.25));
      expect([Math.round(1000 * 1.25), Math.round(1750 * 1.25)]).toContain(timingDramaHigh.holdAfterAllAlignedMs);

      const timingDramaLow = computeSequentialVoidPortalTimeline(0, 3, 0.8);
      expect(timingDramaLow.staggerMs).toBe(Math.round(1450 * 0.8));
    });

    it('computeClawTeleportShowcaseSlot phân bổ nạn nhân dàn đều hàng ngang không vượt biên', () => {
      const total = 5;
      const slots = Array.from({ length: total }, (_, i) =>
        computeClawTeleportShowcaseSlot(i, total, { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 })
      );

      for (const slot of slots) {
        expect(slot.showcaseX).toBeGreaterThanOrEqual(140);
        expect(slot.showcaseX).toBeLessThanOrEqual(1780);
        expect(slot.showcaseY).toBeGreaterThan(0);
        expect(slot.showcaseY).toBeLessThan(1080);
      }

      // Đảm bảo thứ tự tăng dần từ trái sang phải
      for (let i = 0; i < total - 1; i++) {
        expect(slots[i + 1]!.showcaseX).toBeGreaterThan(slots[i]!.showcaseX);
      }
    });

    it('clawMode.expectedDurationMs tính toán đúng thời gian kèm buffer đủ cho 100% người vào hàng', () => {
      const dur1 = clawMode.expectedDurationMs!(1);
      const dur3 = clawMode.expectedDurationMs!(3);
      const dur7 = clawMode.expectedDurationMs!(7);

      expect(dur1).toBeGreaterThanOrEqual(7500);
      expect(dur3).toBeGreaterThan(dur1);
      expect(dur7).toBeGreaterThan(dur3);
    });
  });

  // --------------------------------------------------------------------------
  // 4P-03: UFO Mode — 1250ms Delay Between Suctions
  // --------------------------------------------------------------------------
  describe('4P-03: UFO Mode - 1250ms Delay Between Suctions & Sequential Timing', () => {
    it('computeUfoSequentialAbductionTiming thiết lập abductStaggerMs = 1250ms', () => {
      const t1 = computeUfoSequentialAbductionTiming(0, 4, 1.0);
      const t2 = computeUfoSequentialAbductionTiming(1, 4, 1.0);
      const t3 = computeUfoSequentialAbductionTiming(2, 4, 1.0);

      expect(t1.abductStaggerMs).toBe(1250);
      expect(t2.abductStartMs - t1.abductStartMs).toBe(1250);
      expect(t3.abductStartMs - t2.abductStartMs).toBe(1250);
      expect(t1.singleAbductFlightMs).toBe(1650);
    });

    it('computeUfoSequentialAbductionTiming với 1 người có staggerMs = 0', () => {
      const single = computeUfoSequentialAbductionTiming(0, 1, 1.0);
      expect(single.abductStaggerMs).toBe(0);
      expect(single.abductStartMs).toBe(0);
      expect(single.singleAbductFlightMs).toBe(1650);
      expect(single.totalAbductPhaseMs).toBe(1650 + 550);
    });

    it('ufoMode.expectedDurationMs tỷ lệ thuận với số lượng người bị hút', () => {
      const d1 = ufoMode.expectedDurationMs!(1);
      const d4 = ufoMode.expectedDurationMs!(4);
      expect(d4).toBeGreaterThan(d1);
      expect(d4 - d1).toBeGreaterThanOrEqual(3 * 1250);
    });
  });

  // --------------------------------------------------------------------------
  // 4P-04: Pelican Mode — Zero Early Exit & 90s Mode Budget
  // --------------------------------------------------------------------------
  describe('4P-04: Pelican Mode - Zero Early Exit & Extended Mode Budget', () => {
    it('NO_PROGRESS_THRESHOLD_MS được nâng lên 25.000ms và calculateHardCeiling >= 120.000ms', () => {
      expect(NO_PROGRESS_THRESHOLD_MS).toBe(25000);
      const ceilingPelican = calculateHardCeiling(5);
      expect(ceilingPelican).toBeGreaterThanOrEqual(120000);
      expect(calculateModeBudget(5)).toBeGreaterThanOrEqual(8750);
    });

    it('pelicanMode.expectedDurationMs tính toán đủ cả 3 pha: gắp tuần tự + rắm khổng lồ + rơi tự do', () => {
      const dur3 = pelicanMode.expectedDurationMs!(3);
      const dur8 = pelicanMode.expectedDurationMs!(8);

      // Phải bao gồm pha 2 (2100ms), pha 3 (1450ms), buffer (5000ms)
      expect(dur3).toBeGreaterThan(2100 + 1450 + 5000);
      expect(dur8).toBeGreaterThan(dur3);
      // Với 8 người, thời gian gắp tuần tự 7 * 920ms = 6440ms
      expect(dur8 - dur3).toBeGreaterThanOrEqual(5 * 900);
    });
  });

  // --------------------------------------------------------------------------
  // 4P-05: UFO Pilot Cow Dialogue — 24px Font, High Visibility, Custom Dialogue
  // --------------------------------------------------------------------------
  describe('4P-05: UFO Pilot Cow Dialogue - 24px Font & Custom Compatibility', () => {
    it('isUfoCowPilotSpeech nhận diện chính xác các biến thể của Cow Pilot', () => {
      expect(isUfoCowPilotSpeech('ufo_pilot')).toBe(true);
      expect(isUfoCowPilotSpeech('cow_pilot')).toBe(true);
      expect(isUfoCowPilotSpeech('ufo')).toBe(true);
      expect(isUfoCowPilotSpeech('cow-pilot-171829384')).toBe(true);
      expect(isUfoCowPilotSpeech('some_actor', { isCowPilot: true })).toBe(true);
      expect(isUfoCowPilotSpeech('other_id', { owner: 'ufo_pilot' })).toBe(true);
      expect(isUfoCowPilotSpeech('normal_person_01')).toBe(false);
    });

    it('NameBubble.setCowPilotSpeech thiết lập font size 24px, weight 800 và zIndex 985000', () => {
      const bubble = new NameBubble('Bò Phi Công');
      bubble.setCowPilotSpeech('Ụ bòooo! Khóa mục tiêu, cùng đi về Hải Phòng nào!');

      expect(bubble.isCowPilotSpeech).toBe(true);
      const textNode = (bubble as any).textNode;
      expect(textNode.style.fontSize).toBe(24);
      expect(textNode.style.fontWeight).toBe('800');
      expect(textNode.style.fontFamily).toBe(SYNCED_APP_FONT_FAMILY);
      expect(textNode.style.wordWrap).toBe(true);
      expect(textNode.style.wordWrapWidth).toBe(400);
      expect(bubble.root.zIndex).toBe(985000);
      expect(bubble.root.visible).toBe(true);

      // Khi khôi phục về tên thường
      bubble.restoreName();
      expect(bubble.isCowPilotSpeech).toBe(false);
      expect(textNode.style.fontSize).toBeLessThan(24);
      bubble.destroy();
    });

    it('UFOActor có method showPilotSpeech và hidePilotSpeech nổi trước kính buồng lái zIndex = 999', () => {
      const ufo = new UFOActor();
      expect(ufo.pilotSpeechOverlay).toBeDefined();
      expect(ufo.pilotSpeechOverlay.zIndex).toBeGreaterThanOrEqual(950);
      expect(ufo.pilotSpeechOverlay.position.y).toBe(-76);

      ufo.showPilotSpeech('Hải Phòng là không lòng vòng! Bay về Đồ Sơn quẩy thôi!');
      expect(ufo.pilotSpeechOverlay.visible).toBe(true);

      ufo.hidePilotSpeech();
      expect(ufo.pilotSpeechOverlay.visible).toBe(false);
      ufo.destroy();
    });

    it('getCowPilotDialogue tương thích 100% với custom thoại con bò và trả về NFC', () => {
      // 1. Chế độ thường
      const normalLine = getCowPilotDialogue('lockTarget', false);
      expect(DEFAULT_COW_DIALOGUE.lockTarget).toContain(normalLine);
      expect(normalLine.normalize('NFC')).toBe(normalLine);

      // 2. Chế độ TOKT (Hải Phòng)
      const toktLine = getCowPilotDialogue('lockTarget', true);
      expect(TOKT_HAIPHONG_COW_DIALOGUE.lockTarget).toContain(toktLine);
      expect(toktLine.normalize('NFC')).toBe(toktLine);

      // 3. Custom config trực tiếp
      const customConfig: Partial<CowPilotDialogueConfig> = {
        pull: ['Custom Cow Pull Line!'],
      };
      const customLine = getCowPilotDialogue('pull', { isToktMode: false, customConfig });
      expect(customLine).toBe('Custom Cow Pull Line!');
    });
  });
});
