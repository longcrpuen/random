import { describe, it, expect } from 'vitest';
import { getTsunamiCoverageBounds } from '../src/modes/tsunami/coverage';
import { RisingWaterActor } from '../src/modes/tsunami/wave-actor';
import { UnderwaterEnvironment } from '../src/modes/tsunami/underwater';

describe('PHASE 3i — J1: Sóng thần phủ kín hai bên màn hình', () => {
  it('1. getTsunamiCoverageBounds mở rộng ra ngoài hai mép >= 15% ở 1920x1080', () => {
    const screenW = 1920;
    const screenH = 1080;
    const visibleRect = { x: 0, y: 0, width: 1920, height: 1080, centerX: 960, centerY: 540 };
    const stageBounds = { xMin: 96, xMax: 1824, yMin: 54, yMax: 1026, minX: 96, maxX: 1824, minY: 54, maxY: 1026, width: 1728, height: 972 };

    const cov = getTsunamiCoverageBounds(screenW, screenH, visibleRect, stageBounds);

    // Bề rộng thực là 1920
    // Mở rộng bleed tối thiểu 15% = 288px mỗi bên
    expect(cov.minX).toBeLessThanOrEqual(-288);
    expect(cov.maxX).toBeGreaterThanOrEqual(1920 + 288);
    expect(cov.width).toBeGreaterThanOrEqual(1920 * 1.30);
    expect(cov.minY).toBeLessThanOrEqual(0);
    expect(cov.maxY).toBeGreaterThanOrEqual(1080);
  });

  it('2. getTsunamiCoverageBounds mở rộng an toàn ở màn hình siêu rộng 21:9 (2560x1080)', () => {
    const screenW = 2560;
    const screenH = 1080;
    const visibleRect = { x: 0, y: 0, width: 2560, height: 1080 };
    const stageBounds = { xMin: 128, xMax: 2432, minX: 128, maxX: 2432, yMin: 0, yMax: 1080, minY: 0, maxY: 1080, width: 2304, height: 1080 };

    const cov = getTsunamiCoverageBounds(screenW, screenH, visibleRect, stageBounds);

    // 22% bleed của 2560 = 563px
    expect(cov.minX).toBeLessThanOrEqual(-384); // >= 15%
    expect(cov.maxX).toBeGreaterThanOrEqual(2560 + 384);
    expect(cov.width).toBeGreaterThanOrEqual(2560 * 1.30);
  });

  it('3. getTsunamiCoverageBounds mở rộng an toàn ở màn hình 1366x768 và 1280x720', () => {
    const resolutions: [number, number][] = [[1366, 768], [1280, 720]];
    for (const [w, h] of resolutions) {
      const cov = getTsunamiCoverageBounds(w, h);
      const bleed15 = w * 0.15;
      expect(cov.minX).toBeLessThanOrEqual(-bleed15);
      expect(cov.maxX).toBeGreaterThanOrEqual(w + bleed15);
      expect(cov.width).toBeGreaterThanOrEqual(w * 1.30);
    }
  });

  it('4. RisingWaterActor cập nhật theo coverage bounds và không để lộ viền mép màn hình', () => {
    const water = new RisingWaterActor('rising');
    const screenW = 1920;
    const screenH = 1080;
    const stageBounds = { xMin: 96, xMax: 1824, yMin: 54, yMax: 1026, minX: 96, maxX: 1824, minY: 54, maxY: 1026, width: 1728, height: 972 };
    const visibleRect = { x: 0, y: 0, width: 1920, height: 1080 };

    water.stageBounds = stageBounds;
    water.visibleRect = visibleRect;

    // Khi dâng lên 100%
    water.updateWaterLevel(1.0, screenW, screenH, 1.0);
    expect(water.waterLevel).toBe(1.0);
    expect(water.currentHeight).toBeGreaterThanOrEqual(screenH);

    // Báo hiệu nước rỉ mép đường phủ rộng toàn bộ màn hình
    expect(() => water.updateWarning(0.8, screenW, screenH, 600)).not.toThrow();

    water.destroy();
  });

  it('5. UnderwaterEnvironment phủ kín toàn cảnh với coverage bounds khi resize', () => {
    const env = new UnderwaterEnvironment();
    const screenW = 2560;
    const screenH = 1080;
    const stageBounds = { xMin: 128, xMax: 2432, minX: 128, maxX: 2432, yMin: 0, yMax: 1080, minY: 0, maxY: 1080, width: 2304, height: 1080 };
    const visibleRect = { x: 0, y: 0, width: 2560, height: 1080 };

    env.resize(screenW, screenH, stageBounds, visibleRect);
    expect(env.visibleRect).toBe(visibleRect);
    expect(env.stageBounds).toBe(stageBounds);

    // Render caustics và cập nhật boids
    expect(() => env.update(1.0, screenW, screenH)).not.toThrow();

    env.destroy();
  });
});
