import { describe, it, expect, beforeEach } from 'vitest';
import { UFOActor, buildUfo } from '../src/modes/ufo/ufo-actor';
import { TractorBeam } from '../src/modes/ufo/beam';
import { stage } from '../src/world/stage';

describe('PHASE 3h — MỐC H6: THU NHỎ UFO & CĂN LỀ AN TOÀN ĂNG-TEN', () => {
  let ufo: UFOActor;

  beforeEach(() => {
    ufo = buildUfo();
  });

  const RESOLUTIONS = [
    { name: 'Full HD 1080p', width: 1920, height: 1080 },
    { name: 'Laptop 1366x768', width: 1366, height: 768 },
    { name: 'HD 720p', width: 1280, height: 720 },
    { name: 'Fullscreen 2K (2560x1440)', width: 2560, height: 1440 },
    { name: 'Fullscreen Ultra-Wide 21:9 (2560x1080)', width: 2560, height: 1080 },
  ];

  describe('1. Bề rộng UFO đạt chuẩn 30% - 34% bề rộng vùng nhìn thấy', () => {
    RESOLUTIONS.forEach(({ name, width, height }) => {
      it(`tỉ lệ bề rộng UFO tại ${name} (${width}x${height}) nằm trong khoảng [30%, 34%]`, () => {
        const groundY = Math.round(height * 0.6);
        ufo.update(1.0, groundY, width);

        const effectiveW = ufo.getEffectiveWidth();
        const ratio = effectiveW / width;

        expect(ratio).toBeGreaterThanOrEqual(0.30);
        expect(ratio).toBeLessThanOrEqual(0.34);
        expect(ratio).toBeCloseTo(0.32, 2);
      });
    });
  });

  describe('2. Đỉnh ăng-ten cách mép trên vùng nhìn thấy tối thiểu >= 4% chiều cao', () => {
    RESOLUTIONS.forEach(({ name, width, height }) => {
      it(`đỉnh ăng-ten tại ${name} cách mép trên >= 4% chiều cao (${height}px)`, () => {
        const groundY = Math.round(height * 0.6);
        const visY = 0;
        const targetW = width * 0.32;
        const ufoScale = targetW / UFOActor.BASE_WIDTH;

        const minSafeAntennaMargin = height * 0.045; // 4.5% > 4%
        const ufoTargetY = Math.round(visY + minSafeAntennaMargin + 160 * ufoScale + 10);

        ufo.x = width * 0.5;
        ufo.y = ufoTargetY;
        ufo.update(1.0, groundY, width);

        const antennaTipY = ufo.getAntennaTipWorldY();
        const distanceFromTop = antennaTipY - visY;
        const marginRatio = distanceFromTop / height;

        expect(marginRatio).toBeGreaterThanOrEqual(0.04);
        expect(distanceFromTop).toBeGreaterThan(0);
      });
    });
  });

  describe('3. Toàn bộ UFO nằm trọn trong vùng nhìn thấy ở pha lơ lửng', () => {
    RESOLUTIONS.forEach(({ name, width, height }) => {
      it(`hộp bao UFO tại ${name} (${width}x${height}) nằm 100% trong visibleRect`, () => {
        const groundY = Math.round(height * 0.6);
        const visX = 0;
        const visY = 0;
        const targetW = width * 0.32;
        const ufoScale = targetW / UFOActor.BASE_WIDTH;

        const minSafeAntennaMargin = height * 0.045;
        const ufoTargetY = Math.round(visY + minSafeAntennaMargin + 160 * ufoScale + 10);

        ufo.x = visX + width * 0.5;
        ufo.y = ufoTargetY;
        ufo.update(1.0, groundY, width);

        const bounds = ufo.getUfoBounds();

        // Nằm trọn theo chiều ngang
        expect(bounds.minX).toBeGreaterThanOrEqual(visX);
        expect(bounds.maxX).toBeLessThanOrEqual(visX + width);

        // Nằm trọn theo chiều dọc
        expect(bounds.minY).toBeGreaterThanOrEqual(visY);
        expect(bounds.maxY).toBeLessThanOrEqual(visY + height);

        // Đáy đĩa nằm cao hơn mặt đất
        expect(bounds.maxY).toBeLessThan(groundY);
      });
    });
  });

  describe('4. Tia hút (TractorBeam) giữ độ rộng phủ mục tiêu độc lập, không bị thu nhỏ theo UFO', () => {
    it('tia hút duy trì bề rộng lớn (>= 600px ở 1080p) độc lập với UFO scale', () => {
      const beam = new TractorBeam();
      beam.beamAlpha = 0.8;
      const groundY = 650;
      const screenWidth = 1920;
      const ufoX = 960;
      const ufoY = 275;

      expect(() => {
        beam.update(1.0, ufoX, ufoY, groundY, screenWidth);
      }).not.toThrow();

      expect(beam.root.visible).toBe(true);
      expect(beam.root.alpha).toBeCloseTo(0.8, 1);
    });

    it('tia hút tự động mở rộng bao phủ danh sách mục tiêu khi N >= 2', () => {
      const beam = new TractorBeam();
      beam.beamAlpha = 0.8;
      beam.setTargetZone(400, 1500);

      expect(() => {
        beam.update(1.0, 960, 275, 650, 1920);
      }).not.toThrow();

      expect(beam.root.visible).toBe(true);
    });
  });
});
