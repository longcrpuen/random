import { describe, it, expect } from 'vitest';
import { buildUfo } from '../src/modes/ufo/ufo-actor';

describe('MỐC H3: Hình Dạng Mái Kính Khớp sandbox/ufo.html (3i-I1)', () => {
  it('Mái kính có hình elip với đỉnh vươn lên tới y ≈ -112 và rộng ~216px', () => {
    const ufo = buildUfo();
    const domeBounds = ufo.domeG.getBounds();

    // Chiều rộng vòm kính ~ 216px (từ -108 đến +108)
    expect(domeBounds.width).toBeGreaterThanOrEqual(200);
    expect(domeBounds.width).toBeLessThanOrEqual(230);

    // Đỉnh vòm kính vươn lên tới y ≈ -112
    expect(domeBounds.y).toBeLessThanOrEqual(-108);

    ufo.destroy();
  });

  it('Thân đĩa trước (saucerFront) phủ lên trên để che hoàn toàn mép đáy của mái kính', () => {
    const ufo = buildUfo();

    const labels = ufo.container.children.map((c) => c.label);
    const domeIdx = labels.indexOf('dome');
    const hullIdx = labels.indexOf('saucerFront');

    expect(hullIdx).toBeGreaterThan(domeIdx);

    ufo.destroy();
  });
});
