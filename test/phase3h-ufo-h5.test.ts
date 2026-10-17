import { describe, it, expect, beforeEach } from 'vitest';
import { UFOActor, buildUfo } from '../src/modes/ufo/ufo-actor';
import { buildCowPilot } from '../src/world/character/pilot';
import { ufoMode } from '../src/modes/ufo';
import type { Person, PickModeContext } from '../src/core/types';
import { DEFAULT_CONFIG } from '../src/core/config';

describe('PHASE 3h — MỐC H5: CỬA BỤNG CÓ ĐỘ MỞ & ĐỒNG BỘ CHOREO', () => {
  let ufo: UFOActor;

  beforeEach(() => {
    ufo = buildUfo({
      initialHatchOpen: 0,
    });
  });

  describe('1. Tham số hatchOpen và trạng thái mở cửa bụng (0 -> 1)', () => {
    it('khởi tạo với hatchOpen = 0 và isHatchOpenEnough(0.6) trả về false', () => {
      expect(ufo.hatchOpen).toBe(0);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(false);
      expect(ufo.isHatchOpenEnough()).toBe(false);
    });

    it('setHatchOpen kẹp giá trị trong khoảng [0, 1] và tính toán độ mở chính xác', () => {
      ufo.setHatchOpen(0.3);
      expect(ufo.hatchOpen).toBeCloseTo(0.3, 3);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(false);

      ufo.setHatchOpen(0.6);
      expect(ufo.hatchOpen).toBeCloseTo(0.6, 3);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(true);

      ufo.setHatchOpen(1.0);
      expect(ufo.hatchOpen).toBe(1.0);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(true);

      // Kẹp cận
      ufo.setHatchOpen(-0.5);
      expect(ufo.hatchOpen).toBe(0);

      ufo.setHatchOpen(1.8);
      expect(ufo.hatchOpen).toBe(1.0);
    });

    it('vẽ cửa bụng (drawHatch) mượt mà không lỗi ở mọi mức độ mở (0, 0.3, 0.6, 1.0)', () => {
      const levels = [0, 0.25, 0.6, 0.85, 1.0];
      for (const lvl of levels) {
        expect(() => {
          ufo.setHatchOpen(lvl);
        }).not.toThrow();
        expect(ufo.hatchG.visible).toBe(true);
      }
    });

    it('hatchPoint() trả về tọa độ chính xác tại miệng cửa hút dưới bụng đĩa', () => {
      ufo.x = 400;
      ufo.y = 200;
      const pt = ufo.hatchPoint();
      expect(pt.x).toBeCloseTo(400, 1);
      // y = 200 + hatchY (58 theo Phase 4B-06 hạ 12px) = 258
      expect(pt.y).toBeCloseTo(258, 1);
    });
  });

  describe('2. Bò Phi Công: Động tác thật khi kéo cần gạt (lever_pull) và trả về', () => {
    it('khi mood = "pull", cần gạt nghiêng 30 độ (π/6 rad) và hai móng bám chặt knob', () => {
      const pilot = buildCowPilot();
      pilot.setPosition!(0, -44);
      pilot.setMood('pull');
      pilot.update(1.0);

      expect(pilot.isPulling).toBe(true);
      expect(pilot.joystickTiltAngle).toBeCloseTo(Math.PI / 6, 2);

      // Đầu và vai bò ngả theo về phía trước
      expect(pilot.bodyContainer.y).toBe(2);
      expect(pilot.bodyContainer.scale.y).toBeCloseTo(0.98, 2);

      // Hai móng trước nắm cần gạt
      expect(pilot.leftArmContainer.rotation).toBeCloseTo(0.52, 1);
      expect(pilot.rightArmContainer.rotation).toBeCloseTo(-0.52, 1);
    });

    it('khi mood chuyển sang "cheer", cần gạt trả về 0 độ và bò giơ móng reo mừng', () => {
      const pilot = buildCowPilot();
      pilot.setPosition!(0, -44);
      pilot.setMood('pull');
      pilot.update(1.0);
      expect(pilot.isPulling).toBe(true);

      // Kết thúc lượt: mood = "cheer"
      pilot.setMood('cheer');
      pilot.update(1.0);

      expect(pilot.isPulling).toBe(false);
      expect(pilot.joystickTiltAngle).toBe(0);
      expect(pilot.bodyContainer.y).toBe(0);
      expect(pilot.bodyContainer.scale.y).toBe(1.0);

      // Móng giơ cao reo mừng
      expect(pilot.leftArmContainer.rotation).toBeLessThan(-1.5);
      expect(pilot.rightArmContainer.rotation).toBeGreaterThan(1.5);
    });
  });

  describe('3. Đồng bộ choreo timeline: lever_pull -> hatch_open -> phase_beam -> phase_suction -> phase_outro', () => {
    it('chạy trọn vẹn mode UFO với chuỗi hoạt cảnh đồng bộ không lỗi', async () => {
      const chosen: Person[] = [
        { id: 'ufo-h5-1', name: 'Đỗ Thị Hường', gender: 'nu', weight: 1, alive: true },
        { id: 'ufo-h5-2', name: 'Nguyễn Văn Minh', gender: 'nam', weight: 1, alive: true },
      ];

      const phasesReported: string[] = [];
      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 2 },
        round: 1,
        reportProgress: (phase) => phasesReported.push(phase),
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      expect(phasesReported).toContain('bao_hieu');
      expect(phasesReported).toContain('action');
      expect(phasesReported).toContain('dang_hut');
      expect(phasesReported).toContain('outro');
      expect(phasesReported).toContain('hoan_tat');
    });
  });
});
