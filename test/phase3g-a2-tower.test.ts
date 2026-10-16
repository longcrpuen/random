import { describe, it, expect, beforeEach } from 'vitest';
import { Container, Graphics } from 'pixi.js';
import { createToaA2 } from '../src/world/neu-backdrop';
import { toaA2LayerManager } from '../src/world/scene/backdrop/a2-layers';

describe('PHASE 3g — Mục 2.2: Khắc phục lỗi đường chéo tháp trụ Tòa A2 (Cylindrical Tower Geometry)', () => {
  beforeEach(() => {
    toaA2LayerManager.clear();
  });

  it('1. createToaA2 đăng ký lớp cylindricalTower với Graphics hình học chuẩn', () => {
    const a2 = createToaA2(1.0);
    expect(a2).toBeDefined();

    const layerCyl = toaA2LayerManager.getLayer('cylindricalTower');
    expect(layerCyl).toBeDefined();
    expect(layerCyl?.children.length).toBeGreaterThan(0);

    const gCyl = layerCyl?.children[0] as Graphics;
    expect(gCyl).toBeDefined();
    expect(gCyl instanceof Graphics).toBe(true);
  });

  it('2. Tháp trụ tuân thủ kích thước hình học chuẩn theo hệ số scale (0.75, 1.0, 1.35, 2.0)', () => {
    const scales = [0.75, 1.0, 1.35, 2.0];

    for (const scale of scales) {
      toaA2LayerManager.clear();
      createToaA2(scale);
      const layerCyl = toaA2LayerManager.getLayer('cylindricalTower');
      expect(layerCyl).toBeDefined();

      const gCyl = layerCyl?.children[0] as Graphics;
      expect(gCyl).toBeDefined();

      // Bounds của graphics
      const bounds = gCyl.bounds;
      expect(bounds).toBeDefined();

      // Kiểm tra toạ độ bao bọc của tháp trụ không bị rỗng và không bị vọt ra ngoài
      const cylW = 55 * scale;
      const cylH = 235 * scale;
      // Dung sai viền nét ngoài (outer stroke)
      const strokeMargin = 15 * scale;

      expect(bounds.width).toBeGreaterThanOrEqual(cylW - strokeMargin);
      expect(bounds.width).toBeLessThanOrEqual(cylW + strokeMargin * 2);

      expect(bounds.height).toBeGreaterThanOrEqual(cylH - strokeMargin);
      expect(bounds.height).toBeLessThanOrEqual(cylH + strokeMargin * 2);
    }
  });

  it('3. Không còn đường chéo lòi ra bất thường: bounds tháp trụ không lệch sang bên trái hay dưới đáy', () => {
    toaA2LayerManager.clear();
    const scale = 1.0;
    createToaA2(scale);

    const layerCyl = toaA2LayerManager.getLayer('cylindricalTower');
    const gCyl = layerCyl?.children[0] as Graphics;
    const bounds = gCyl.bounds;

    // Chiều rộng không vượt quá kích thước tháp cộng viền outer
    expect(bounds.width).toBeLessThan(75 * scale);
    // Tỷ lệ chiều cao/chiều rộng tháp trụ đạt chuẩn tỷ lệ hình trụ kiến trúc (> 3.5 và < 5.0)
    const aspect = bounds.height / bounds.width;
    expect(aspect).toBeGreaterThan(3.5);
    expect(aspect).toBeLessThan(5.0);
  });

  it('4. Khẳng định 7 lớp Tòa A2 vẫn hiển thị đồng bộ và lớp tháp trụ isolate độc lập mượt mà', () => {
    toaA2LayerManager.clear();
    createToaA2(1.0);

    // Isolate tháp trụ
    toaA2LayerManager.isolateLayer('cylindricalTower');
    expect(toaA2LayerManager.getLayerVisibility('cylindricalTower')).toBe(true);
    expect(toaA2LayerManager.getLayerVisibility('towerBase')).toBe(false);
    expect(toaA2LayerManager.getLayerVisibility('greenGlass')).toBe(false);

    // Bật lại toàn bộ
    toaA2LayerManager.showAllLayers();
    expect(toaA2LayerManager.getLayerVisibility('cylindricalTower')).toBe(true);
    expect(toaA2LayerManager.getLayerVisibility('towerBase')).toBe(true);
    expect(toaA2LayerManager.getLayerVisibility('greenGlass')).toBe(true);
  });
});
