import { describe, it, expect } from 'vitest';
import { buildUfo } from '../src/modes/ufo/ufo-actor';

describe('MỐC H3: Hình Dạng Mái Kính (Bán Cung Đáy Thẳng & Mask Buồng Lái)', () => {
  it('Mái kính có hình bán cung với đáy thẳng nằm ngang tại y = 0', () => {
    const ufo = buildUfo();
    const domeBounds = ufo.domeG.getBounds();

    // Chiều rộng vòm kính ~ 216px (từ -108 đến +108)
    expect(domeBounds.width).toBeGreaterThanOrEqual(200);
    expect(domeBounds.width).toBeLessThanOrEqual(230);

    // Đáy vòm kính nằm ngang tại mép thân đĩa y = 0
    // Điểm thấp nhất của hình vẽ mái kính không được vượt quá 3.5px (tính cả nửa độ dày viền ngoài 5px)
    expect(domeBounds.y + domeBounds.height).toBeLessThanOrEqual(3.5);
    expect(domeBounds.y + domeBounds.height).toBeGreaterThanOrEqual(-2);

    // Đỉnh vòm kính vươn lên tới y ≈ -112
    expect(domeBounds.y).toBeLessThanOrEqual(-108);

    ufo.destroy();
  });

  it('Mái kính, bò phi công, bàn điều khiển và cần gạt dùng chung mask hình mái kính', () => {
    const ufo = buildUfo();

    expect(ufo.domeMaskG).toBeDefined();
    expect(ufo.cockpitInteriorLayer.mask).toBe(ufo.domeMaskG);
    expect(ufo.cowBodyLayer.mask).toBe(ufo.domeMaskG);
    expect(ufo.dashboardLayer.mask).toBe(ufo.domeMaskG);
    expect(ufo.joystickAndPawsLayer.mask).toBe(ufo.domeMaskG);
    expect(ufo.domeReflectionG.mask).toBe(ufo.domeMaskG);

    ufo.destroy();
  });

  it('Thân đĩa trước (layer 8 saucerHull) phủ lên trên để che hoàn toàn mép đáy của mái kính', () => {
    const ufo = buildUfo();

    // Mép trên thân đĩa trước (saucerFrontG) võng nhẹ lên y = -12 tại tâm
    // Đảm bảo che phủ hoàn toàn mép đáy y = 0 của mái kính
    const labels = ufo.container.children.map((c) => c.label);
    const domeIdx = labels.indexOf('dome');
    const hullIdx = labels.indexOf('saucerHull');

    expect(hullIdx).toBeGreaterThan(domeIdx);

    ufo.destroy();
  });
});
