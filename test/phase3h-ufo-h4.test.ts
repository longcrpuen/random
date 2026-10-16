import { describe, it, expect } from 'vitest';
import { buildUfo } from '../src/modes/ufo/ufo-actor';

describe('MỐC H4: Bò Phi Công Hiện Đủ Trong Buồng Lái', () => {
  it('Hộp bao của (đầu bò + hai móng + cần gạt + mặt trên bàn điều khiển) nằm trọn trong mái kính và nằm trên đường đáy y = 0', () => {
    const ufo = buildUfo();
    const domeBounds = ufo.domeG.getBounds();

    const headBounds = ufo.pilot.headContainer.getBounds();
    const steeringBounds = ufo.pilot.steeringContainer.getBounds();
    const leftArmBounds = ufo.pilot.leftArmContainer.getBounds();
    const rightArmBounds = ufo.pilot.rightArmContainer.getBounds();
    const dashboardBounds = ufo.pilot.dashboardContainer.getBounds();

    // Tính hộp bao kết hợp của cụm buồng lái
    const clusterMinX = Math.min(
      headBounds.minX,
      steeringBounds.minX,
      leftArmBounds.minX,
      rightArmBounds.minX,
      dashboardBounds.minX
    );
    const clusterMaxX = Math.max(
      headBounds.maxX,
      steeringBounds.maxX,
      leftArmBounds.maxX,
      rightArmBounds.maxX,
      dashboardBounds.maxX
    );
    const clusterMinY = Math.min(
      headBounds.minY,
      steeringBounds.minY,
      leftArmBounds.minY,
      rightArmBounds.minY,
      dashboardBounds.minY
    );
    const clusterMaxY = Math.max(
      headBounds.maxY,
      steeringBounds.maxY,
      leftArmBounds.maxY,
      rightArmBounds.maxY,
      dashboardBounds.maxY
    );

    // 1. Cụm buồng lái nằm trọn vẹn theo chiều ngang bên trong mái kính
    expect(clusterMinX).toBeGreaterThanOrEqual(domeBounds.minX);
    expect(clusterMaxX).toBeLessThanOrEqual(domeBounds.maxX);

    // 2. Đỉnh đầu và sừng bò không chạm trần mái kính (có khoảng thở an toàn)
    expect(clusterMinY).toBeGreaterThanOrEqual(domeBounds.minY);

    // 3. Toàn bộ đầu bò, hai móng, cần gạt và cả đáy bàn điều khiển nằm HẲN TRÊN đường đáy mái kính y = 0
    expect(clusterMaxY).toBeLessThan(0);
    expect(steeringBounds.maxY).toBeLessThan(0);
    expect(leftArmBounds.maxY).toBeLessThan(0);
    expect(rightArmBounds.maxY).toBeLessThan(0);
    expect(dashboardBounds.maxY).toBeLessThan(0);

    // Mặt trên bàn điều khiển nằm cao hơn y = -25px
    expect(dashboardBounds.minY).toBeLessThanOrEqual(-25);

    ufo.destroy();
  });

  it('Khi bẻ lái ở các góc cực đại (steering = -1.0, 0, +1.0) và các mood, cần gạt và móng bò vẫn nằm trọn trên đường đáy y = 0', () => {
    const ufo = buildUfo();
    const steeringAngles = [-1.0, -0.5, 0, 0.5, 1.0];
    const moods = ['focused', 'pull', 'cheer', 'point', 'laugh', 'surprised', 'idle'] as const;

    for (const mood of moods) {
      ufo.pilot.setMood(mood);
      for (const steer of steeringAngles) {
        ufo.pilot.setSteering(steer);
        ufo.pilot.update(16.6);

        const steeringBounds = ufo.pilot.steeringContainer.getBounds();
        const leftArmBounds = ufo.pilot.leftArmContainer.getBounds();
        const rightArmBounds = ufo.pilot.rightArmContainer.getBounds();

        // Cần gạt và hai móng luôn nằm trên đường đáy y = 0
        expect(steeringBounds.maxY).toBeLessThan(0);
        expect(leftArmBounds.maxY).toBeLessThan(0);
        expect(rightArmBounds.maxY).toBeLessThan(0);
      }
    }

    ufo.destroy();
  });
});
