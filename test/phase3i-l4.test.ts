import { describe, it, expect } from 'vitest';
import { Container } from 'pixi.js';
import { buildNEUBackdropLayers } from '../src/world/neu-backdrop';
import { calculateStageLayout } from '../src/world/stage';

describe('PHASE 3i — MỐC L4: CHÂN NHÀ VĂN HÓA VÀ TÒA A2 KHÔNG BỊ CỤT', () => {
  const dummyAssignEntity = (c: Container, getFootY: () => number) => {
    (c as any).getFootY = getFootY;
    return c;
  };

  const TEST_RESOLUTIONS = [
    { name: 'Full HD 1080p (16:9)', width: 1920, height: 1080 },
    { name: 'WUXGA 1200p (16:10)', width: 1920, height: 1200 },
    { name: 'Ultra-wide (21:9)', width: 2560, height: 1080 },
    { name: 'Laptop HD 768p (16:9)', width: 1366, height: 768 },
    { name: 'Standard HD 720p (16:9)', width: 1280, height: 720 },
  ];

  it('1. Sân trước CampusForecourtPlaza được khởi tạo và nằm trong nearLandmarks', () => {
    const res = buildNEUBackdropLayers(1920, 1080, 432, 160, dummyAssignEntity, null);
    const forecourt = res.nearLandmarks.find((c) => c.label === 'CampusForecourtPlaza');
    expect(forecourt).toBeDefined();
    expect(res.nearLandmarks.length).toBeGreaterThanOrEqual(3);
  });

  for (const { name, width, height } of TEST_RESOLUTIONS) {
    it(`2. Tại độ phân giải ${name} (${width}x${height}): Đáy Nhà Văn hóa và Tòa A2 cao hơn lòng đường >= 2% H`, () => {
      const layout = calculateStageLayout(width, height);
      const plazaTopY = Math.max(180, Math.round(height * 0.40));
      const promenadeH = Math.round((height - plazaTopY) * 0.38);

      const neuResult = buildNEUBackdropLayers(
        width,
        height,
        plazaTopY,
        promenadeH,
        dummyAssignEntity,
        null,
        layout.visibleRect
      );

      expect(neuResult.buildingMetrics).toBeDefined();
      const metrics = neuResult.buildingMetrics!;

      // 1. Kiểm tra minRequiredClearance >= 2% chiều cao màn hình
      const expectedMinClearance = height * 0.02;
      expect(metrics.minRequiredClearance).toBeCloseTo(expectedMinClearance, 1);

      // 2. Nhà Văn hóa không bị cụt chân: khoảng cách tới lòng đường >= 2% H
      expect(metrics.nhaVanHoaClearance).toBeGreaterThanOrEqual(expectedMinClearance);

      // 3. Tòa A2 không bị cụt chân: khoảng cách tới lòng đường >= 2% H
      expect(metrics.toaA2Clearance).toBeGreaterThanOrEqual(expectedMinClearance);

      // 4. Đáy các công trình phải nằm trên roadTopY
      expect(metrics.nhaVanHoaBottom).toBeLessThan(metrics.roadTopY);
      expect(metrics.toaA2Bottom).toBeLessThan(metrics.roadTopY);
    });
  }
});
