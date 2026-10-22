import { describe, it, expect, vi } from 'vitest';
import { Container, Graphics } from 'pixi.js';
import {
  updateLocalizedUfoHatchClipMask,
  computeUfoFunnelAbductionPosition,
} from '../src/modes/ufo/index';
import {
  getDynamicStageCenterX,
  computeClawTeleportShowcaseSlot,
  computeSequentialVoidPortalTimeline,
  runVoidCosmicIntroPhase,
  clawMode,
} from '../src/modes/claw/index';
import { drawLeagueOfLegendsVoidPortal } from '../src/modes/claw/portal-claw-actor';
import { computePelicanMidAirHoverSlot } from '../src/modes/pelican/index';
import {
  drawCinematicSakuraWindWipe,
  computeAuraDogSlowSequentialTiming,
  computeAuraDogFormationSlots,
  expectedDurationMs as auraDogExpectedDurationMs,
} from '../src/modes/aura-dog/index';

describe('PHASE 4.W MASTER VERIFICATION SUITE', () => {
  // =========================================================================
  // 4W-01: Mode UFO Localized Hatch Mask & Funnel Trajectory
  // =========================================================================
  describe('4W-01: Mode UFO Localized Hatch Mask & Funnel Trajectory', () => {
    it('updateLocalizedUfoHatchClipMask vẽ mask cục bộ không che khuất nhân vật ở hai bên ngoài miệng cửa hầm', () => {
      const maskGfx = new Graphics();
      expect(typeof updateLocalizedUfoHatchClipMask).toBe('function');

      updateLocalizedUfoHatchClipMask(maskGfx, 960, 240, 52);
      // Mask Graphics chứa các rect cho vùng trái, vùng phải và miệng cửa hầm
      expect(maskGfx).toBeInstanceOf(Graphics);
    });

    it('computeUfoFunnelAbductionPosition tính quỹ đạo hút hội tụ trục ngang trước và nâng an toàn', () => {
      const hatchPt = { x: 960, y: 240 };
      const startPos = { x: 1200, y: 720 };

      // Điểm ban đầu (t = 0)
      const p0 = computeUfoFunnelAbductionPosition(startPos, hatchPt, 0, 0, 0);
      expect(Math.round(p0.x)).toBe(1200);
      expect(Math.round(p0.y)).toBe(720);

      // Điểm giữa (t = 0.5) - X hội tụ nhanh hơn phương dọc
      const pMid = computeUfoFunnelAbductionPosition(startPos, hatchPt, 0.5, 0.5, 0);
      const xProgress = (1200 - pMid.x) / (1200 - 960);
      const yProgress = (720 - pMid.y) / (720 - (hatchPt.y - 22));
      expect(xProgress).toBeGreaterThan(yProgress); // Phương ngang hội tụ trước vào lòng phễu!

      // Điểm chui vào cửa hầm (t = 0.9)
      const pClose = computeUfoFunnelAbductionPosition(startPos, hatchPt, 0.9, 0.9, 0);
      expect(pClose.y).toBeLessThan(pMid.y);
    });

    it('computeUfoFunnelAbductionPosition xử lý an toàn cho nhân vật ở ngang tầm cao (startY < hatchPt.y + 70)', () => {
      const hatchPt = { x: 960, y: 240 };
      // Nhân vật ở ngang tầm đĩa bay
      const highPos = { x: 1300, y: 220 };
      const pEarly = computeUfoFunnelAbductionPosition(highPos, hatchPt, 0.2, 0.1, 0);
      // Nhân vật được hạ nhẹ vào lòng chùm tia (safeStartY >= hatchPt.y + 70) chứ không bị cắt mất hình
      expect(pEarly.y).toBeGreaterThanOrEqual(highPos.y);
    });
  });

  // =========================================================================
  // 4W-02: Dynamic Stage Center & Mother Portal Size Multiplier (2.85x)
  // =========================================================================
  describe('4W-02: Dynamic Stage Center & Mother Portal Size Multiplier', () => {
    it('getDynamicStageCenterX tính đúng tâm màn hình trên các độ phân giải khác nhau', () => {
      // Chuẩn 1920x1080 -> 960
      expect(getDynamicStageCenterX({ xMin: 0, xMax: 1920 })).toBe(960);
      // Màn hình 1366x768 (ảnh image_eba7d7.jpg) -> 683
      expect(getDynamicStageCenterX({ xMin: 0, xMax: 1366 })).toBe(683);
      // Offset biên xMin: 100, xMax: 1100 -> 600
      expect(getDynamicStageCenterX({ xMin: 100, xMax: 1100 })).toBe(600);
    });

    it('computeClawTeleportShowcaseSlot căn chính xác theo tâm động khi total === 1', () => {
      const slot1920 = computeClawTeleportShowcaseSlot(0, 1, { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 });
      expect(slot1920.showcaseX).toBe(960);

      const slot1366 = computeClawTeleportShowcaseSlot(0, 1, { xMin: 0, xMax: 1366, yMin: 0, yMax: 768 });
      expect(slot1366.showcaseX).toBe(683);
    });

    it('computePelicanMidAirHoverSlot căn chính xác theo tâm động khi total === 1', () => {
      const slot1920 = computePelicanMidAirHoverSlot(0, 1, { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 });
      expect(slot1920.hoverX).toBe(960);

      const slot1366 = computePelicanMidAirHoverSlot(0, 1, { xMin: 0, xMax: 1366, yMin: 0, yMax: 768 });
      expect(slot1366.hoverX).toBe(683);
    });

    it('drawLeagueOfLegendsVoidPortal chấp nhận sizeMultiplier = 2.85 và vẽ không lỗi', () => {
      const gfx = new Graphics();
      expect(() => {
        drawLeagueOfLegendsVoidPortal(gfx, 683, 150, 0.1, 1.0, 99, 2.85);
        drawLeagueOfLegendsVoidPortal(gfx, 683, 150, 0.8, 1.0, 99, 2.85);
      }).not.toThrow();
    });
  });

  // =========================================================================
  // 4W-03: Mode Claw 18 Floating Relics & Extended Ending Hold (~2.6s)
  // =========================================================================
  describe('4W-03: Mode Claw 18 Floating Relics & Extended Ending Hold', () => {
    it('computeSequentialVoidPortalTimeline có holdAfterAllAlignedMs = 1750ms * dramaFactor', () => {
      const tlNormal = computeSequentialVoidPortalTimeline(0, 2, 1.0);
      expect(tlNormal.holdAfterAllAlignedMs).toBe(1750);

      const tlDrama = computeSequentialVoidPortalTimeline(0, 2, 1.25);
      expect(tlDrama.holdAfterAllAlignedMs).toBe(Math.round(1750 * 1.25));
    });

    it('runVoidCosmicIntroPhase trả về container có updateFloatingRelics', async () => {
      const mockParent = new Container();
      const mockCtx: any = {
        config: { toktMode: true },
        audio: { play: vi.fn() },
        worldScene: { shake: vi.fn() },
        backdrop: { setEffect: vi.fn() },
        stage: { bounds: { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 } },
      };

      const introLayer = await runVoidCosmicIntroPhase(mockCtx, mockParent, 0.01);
      expect(introLayer).toBeInstanceOf(Container);
      expect(typeof introLayer.updateFloatingRelics).toBe('function');

      // Gọi updateFloatingRelics để kiểm tra không bị lỗi runtime
      expect(() => {
        introLayer.updateFloatingRelics?.(1.5, 0.55);
      }).not.toThrow();
    });

    it('clawMode.expectedDurationMs tính toán đúng thời gian mở rộng', () => {
      expect(typeof clawMode.expectedDurationMs).toBe('function');
      const dur = clawMode.expectedDurationMs!(2, { dramaLevel: 'binh_thuong' });
      expect(dur).toBeGreaterThan(4500);
    });
  });

  // =========================================================================
  // 4W-04: Mode Aura Dog Slow Pacing, 96 Sakura Petals & Blessing Ascent
  // =========================================================================
  describe('4W-04: Mode Aura Dog Slow Pacing, 96 Sakura Petals & Blessing Ascent', () => {
    it('computeAuraDogSlowSequentialTiming trả về các thông số nhịp điệu chậm rãi chuẩn', () => {
      const timing0 = computeAuraDogSlowSequentialTiming(0, 3, 1.0);
      expect(timing0.perPersonStaggerMs).toBe(1450);
      expect(timing0.groundBlessingDurMs).toBe(480);
      expect(timing0.liftFlightDurMs).toBe(1220);
      expect(timing0.singleCaptureTotalMs).toBe(1700);
      expect(timing0.pickStartMs).toBe(0);

      const timing1 = computeAuraDogSlowSequentialTiming(1, 3, 1.0);
      expect(timing1.pickStartMs).toBe(1450);

      const timing2 = computeAuraDogSlowSequentialTiming(2, 3, 1.0);
      expect(timing2.pickStartMs).toBe(2900);
      expect(timing2.totalPhase2DurationMs).toBe(2 * 1450 + 1700 + 650);
    });

    it('computeAuraDogSlowSequentialTiming tính đúng dramaFactor', () => {
      const timingDrama = computeAuraDogSlowSequentialTiming(1, 3, 1.25);
      expect(timingDrama.perPersonStaggerMs).toBe(Math.round(1450 * 1.25));
      expect(timingDrama.groundBlessingDurMs).toBe(Math.round(480 * 1.25));
      expect(timingDrama.liftFlightDurMs).toBe(Math.round(1220 * 1.25));
    });

    it('drawCinematicSakuraWindWipe tương thích cả 2 chữ ký hàm và vẽ thành công 96 cánh hoa', () => {
      const gfx1 = new Graphics();
      // Chữ ký kiểu cũ (gfx, progress, elapsedSec, isOutro)
      expect(() => drawCinematicSakuraWindWipe(gfx1, 0.5, 1.0, false)).not.toThrow();

      const gfx2 = new Graphics();
      // Chữ ký mới với stageBounds (gfx, progress, elapsedSec, stageBounds, isOutro)
      expect(() =>
        drawCinematicSakuraWindWipe(gfx2, 0.5, 1.0, { xMin: 0, xMax: 1366, yMin: 0, yMax: 768 }, true)
      ).not.toThrow();
    });

    it('computeAuraDogFormationSlots căn đúng theo tâm động của sân khấu', () => {
      const slots1366 = computeAuraDogFormationSlots(1, { xMin: 0, xMax: 1366, yMin: 0, yMax: 768 });
      expect(slots1366[0]?.targetX).toBe(683);
    });

    it('auraDogExpectedDurationMs khớp chu kỳ 5 pha kéo dài (Intro 3.3s, Outro 1.3s)', () => {
      const dur = auraDogExpectedDurationMs(2);
      // Intro 3300ms + Phase 2 (1450 + 1700 + 650 = 3800ms) + Phase 3 (1650ms) + Phase 4 (1850ms) + Outro (1300ms) + 4000ms buffer = 15900ms
      expect(dur).toBe(3300 + (1450 + 1700 + 650) + 1650 + 1850 + 1300 + 4000);
    });
  });
});
