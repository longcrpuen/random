import { describe, it, expect, afterEach } from 'vitest';
import { Text } from 'pixi.js';
import { createAutoFitText, getEffectiveTextResolution } from '../src/world/scene/backdrop/text-autofit';
import { createStoneBench, createTeaStand, createBusStopSign, createCuteBus } from '../src/world/props';
import { createBusStopShelter, createStanfordPhoVongStall } from '../src/world/neu-backdrop';

describe('PHASE 3g — Mục 2.4: Khử chữ mờ trên ghế đá, xe bán hàng, trạm xe buýt (devicePixelRatio, resolution)', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow) {
      globalThis.window = originalWindow;
    }
  });

  it('1. getEffectiveTextResolution tính resolution tối thiểu >= 2, nâng lên 3 ở zoom 125% và 4 ở 4K', () => {
    // 1080p tiêu chuẩn (dpr = 1)
    (globalThis as any).window = { devicePixelRatio: 1 };
    expect(getEffectiveTextResolution()).toBeGreaterThanOrEqual(2);

    // Zoom 125% (dpr = 1.25)
    (globalThis as any).window = { devicePixelRatio: 1.25 };
    const resZoom = getEffectiveTextResolution();
    expect(resZoom).toBeGreaterThanOrEqual(2);

    // 4K / Retina cao cấp (dpr = 2)
    (globalThis as any).window = { devicePixelRatio: 2 };
    const res4K = getEffectiveTextResolution();
    expect(res4K).toBeGreaterThanOrEqual(3);
    expect(res4K).toBeLessThanOrEqual(4);
  });

  it('2. createAutoFitText tự động bật roundPixels = true và resolution cao', () => {
    (globalThis as any).window = { devicePixelRatio: 1.5 };
    const textNode = createAutoFitText('CHỮ THỬ NGHIỆM', {
      maxWidth: 100,
      maxHeight: 20,
    });

    expect(textNode.roundPixels).toBe(true);
    expect(textNode.resolution).toBeGreaterThanOrEqual(2);
  });

  it('3. Chữ trên ghế đá (StoneBench) có resolution cao và tọa độ nguyên không lẻ nửa pixel', () => {
    const bench = createStoneBench(1.0, 'KÍNH TẶNG NEU');
    const textNode = bench.children.find((c) => c instanceof Text) as Text;
    expect(textNode).toBeDefined();

    expect(textNode.text).toBe('KÍNH TẶNG NEU');
    expect(textNode.resolution).toBeGreaterThanOrEqual(2);
    expect(textNode.roundPixels).toBe(true);

    // Tọa độ phải là số nguyên (không có phần thập phân lẻ nửa pixel)
    expect(Number.isInteger(textNode.x)).toBe(true);
    expect(Number.isInteger(textNode.y)).toBe(true);
  });

  it('4. Chữ trên xe bánh mì que (TeaStand) có resolution cao và tọa độ nguyên', () => {
    const stand = createTeaStand(1.0);
    const textNode = stand.children.find((c) => c instanceof Text) as Text;
    expect(textNode).toBeDefined();

    expect(textNode.text).toBe('BÁNH MÌ QUE');
    expect(textNode.resolution).toBeGreaterThanOrEqual(2);
    expect(textNode.roundPixels).toBe(true);

    expect(Number.isInteger(textNode.x)).toBe(true);
    expect(Number.isInteger(textNode.y)).toBe(true);
  });

  it('5. Chữ trên biển trạm xe buýt và mái che trạm 207 Giải Phóng có resolution cao và tọa độ nguyên', () => {
    const sign = createBusStopSign(1.0);
    const signTexts = sign.children.filter((c) => c instanceof Text) as Text[];
    expect(signTexts.length).toBeGreaterThanOrEqual(2);

    for (const t of signTexts) {
      expect(t.resolution).toBeGreaterThanOrEqual(2);
      expect(t.roundPixels).toBe(true);
      expect(Number.isInteger(t.x)).toBe(true);
      expect(Number.isInteger(t.y)).toBe(true);
    }

    const shelter = createBusStopShelter(1.0);
    const shelterTexts = shelter.children.filter((c) => c instanceof Text) as Text[];
    expect(shelterTexts.length).toBeGreaterThanOrEqual(2);

    for (const t of shelterTexts) {
      expect(t.resolution).toBeGreaterThanOrEqual(2);
      expect(t.roundPixels).toBe(true);
      expect(Number.isInteger(t.x)).toBe(true);
      expect(Number.isInteger(t.y)).toBe(true);
    }
  });

  it('6. Chữ trên biển "Stanford Phố Vọng" và Xe buýt "207 NEU" sắc nét và nguyên pixel', () => {
    const stanford = createStanfordPhoVongStall(1.0);
    const stanfordText = stanford.children.find((c) => c instanceof Text) as Text;
    expect(stanfordText).toBeDefined();
    expect(stanfordText.text).toBe('Stanford Phố Vọng');
    expect(stanfordText.resolution).toBeGreaterThanOrEqual(2);
    expect(stanfordText.roundPixels).toBe(true);
    expect(Number.isInteger(stanfordText.x)).toBe(true);
    expect(Number.isInteger(stanfordText.y)).toBe(true);

    const bus = createCuteBus(1.0);
    const busText = bus.children.find((c) => c instanceof Text) as Text;
    expect(busText).toBeDefined();
    expect(busText.text).toBe('207 NEU');
    expect(busText.resolution).toBeGreaterThanOrEqual(2);
    expect(busText.roundPixels).toBe(true);
    expect(Number.isInteger(busText.x)).toBe(true);
    expect(Number.isInteger(busText.y)).toBe(true);
  });
});
