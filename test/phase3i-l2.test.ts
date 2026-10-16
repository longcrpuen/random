import { describe, it, expect } from 'vitest';
import { Container } from 'pixi.js';
import {
  buildNEUBackdropLayers,
  allocateSidewalkSlots,
  computeAABBOverlapRatio,
  measureMaxSidewalkPropsOverlap,
} from '../src/world/neu-backdrop';
import { calculateStageLayout } from '../src/world/stage';

describe('PHASE 3i — MỐC L2: BỐ TRÍ VẬT THỂ NỀN THEO SLOT DỌC VỈA HÈ KHÔNG ĐÈ NHAU', () => {
  const dummyAssignEntity = (c: Container, getFootY: () => number) => {
    (c as any).getFootY = getFootY;
    return c;
  };

  const REQUIRED_RESOLUTIONS = [
    { name: 'Full HD 1080p', width: 1920, height: 1080 },
    { name: 'Laptop HD 768p', width: 1366, height: 768 },
    { name: 'Ultra-wide 21:9', width: 2560, height: 1080 },
    { name: 'HD 720p', width: 1280, height: 720 },
  ];

  it('1. Mỗi vật thể vỉa hè có ID duy nhất, không bị đặt trùng lặp hai lần', () => {
    const res = buildNEUBackdropLayers(1920, 1080, 432, 160, dummyAssignEntity, null);
    const ids = res.props.map((p) => p.label).filter(Boolean);

    expect(ids.length).toBeGreaterThanOrEqual(10);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  for (const { name, width, height } of REQUIRED_RESOLUTIONS) {
    it(`2. Tại độ phân giải ${name} (${width}x${height}): Hộp bao mọi cặp vật thể vỉa hè giao nhau <= 5%`, () => {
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

      expect(neuResult.props.length).toBeGreaterThanOrEqual(10);

      // Đo tỉ lệ giao nhau giữa tất cả các cặp vật thể
      const overlapData = measureMaxSidewalkPropsOverlap(neuResult.props, neuResult.sidewalkBounds);

      // Tiêu chí L2: Diện tích giao nhau <= 5% (0.05) của hộp nhỏ hơn
      if (overlapData.worstPair && overlapData.maxOverlapRatio > 0.05) {
        console.error(
          `[L2 Overlap Failure at ${width}x${height}] Cặp đè nhau: ${overlapData.worstPair.idA} & ${overlapData.worstPair.idB} ratio=${overlapData.maxOverlapRatio}`
        );
      }

      expect(overlapData.maxOverlapRatio).toBeLessThanOrEqual(0.05);
    });
  }

  it('3. Tự động tính toán lại vị trí khi resize / chuyển đổi fullscreen không gây lỗi', () => {
    // Bắt đầu từ 1920x1080
    const layout1 = calculateStageLayout(1920, 1080, { isPresentation: false });
    const res1 = buildNEUBackdropLayers(1920, 1080, 432, 160, dummyAssignEntity, null, layout1.visibleRect);
    const xPositions1 = res1.props.map((p) => p.x);

    // Chuyển sang 2560x1080 (Ultra-wide / fullscreen)
    const layout2 = calculateStageLayout(2560, 1080, { isPresentation: true });
    const res2 = buildNEUBackdropLayers(2560, 1080, 432, 160, dummyAssignEntity, null, layout2.visibleRect);
    const xPositions2 = res2.props.map((p) => p.x);

    // Vị trí ngang phải dãn đều theo chiều rộng mới
    expect(xPositions2[xPositions2.length - 1]!).toBeGreaterThan(xPositions1[xPositions1.length - 1]!);

    // Cả hai cấu hình đều đạt <= 5% overlap
    const overlap1 = measureMaxSidewalkPropsOverlap(res1.props, res1.sidewalkBounds);
    const overlap2 = measureMaxSidewalkPropsOverlap(res2.props, res2.sidewalkBounds);

    expect(overlap1.maxOverlapRatio).toBeLessThanOrEqual(0.05);
    expect(overlap2.maxOverlapRatio).toBeLessThanOrEqual(0.05);
  });

  it('4. computeAABBOverlapRatio tính toán chính xác tỉ lệ giao nhau chuẩn hình học', () => {
    // Hai hộp tách rời
    const b1 = { minX: 0, maxX: 100, minY: 0, maxY: 100 };
    const b2 = { minX: 120, maxX: 200, minY: 0, maxY: 100 };
    expect(computeAABBOverlapRatio(b1, b2)).toBe(0);

    // Hai hộp giao nhau 10% diện tích hộp nhỏ
    const b3 = { minX: 0, maxX: 100, minY: 0, maxY: 100 }; // area 10000
    const b4 = { minX: 90, maxX: 190, minY: 0, maxY: 100 }; // interW = 10, interH = 100 => interArea = 1000 => ratio = 0.1
    expect(computeAABBOverlapRatio(b3, b4)).toBeCloseTo(0.1, 4);
  });

  it('5. allocateSidewalkSlots phân bổ đều các slot khi gọi trực tiếp', () => {
    const c1 = new Container();
    const c2 = new Container();
    const result = allocateSidewalkSlots(
      [
        { id: 'item-1', name: 'Item 1', container: c1, nominalWidth: 100, tier: 'back' },
        { id: 'item-2', name: 'Item 2', container: c2, nominalWidth: 100, tier: 'front' },
      ],
      {
        visibleRect: { x: 0, y: 0, width: 1000, height: 600 },
        plazaTopY: 300,
        promenadeH: 150,
        baseScale: 1.0,
      }
    );
    expect(result.items.length).toBe(2);
    expect(c2.x).toBeGreaterThan(c1.x + 100);
    expect(result.allocatedBounds.has('item-1')).toBe(true);
    expect(result.allocatedBounds.has('item-2')).toBe(true);
  });
});
