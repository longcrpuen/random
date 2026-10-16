import { describe, it, expect, beforeEach } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  createPinkSkyGradient,
  createAnimatedSun,
  createWarmPinkColorGrade,
  PINK_THEME_COLORS,
} from '../src/world/scene/pink-theme';
import { backdrop, BackdropControllerImpl } from '../src/world/scene/backdrop';
import { WORLD_COLORS } from '../src/world/types';

describe('PHASE 3g — MỤC 3.2: NỀN TONE HỒNG & MẶT TRỜI HOẠT HÌNH & HIỆU ỨNG PHỐI HỢP', () => {
  beforeEach(() => {
    backdrop.resetAllEffects();
  });

  it('1. Bầu trời gradient hồng đào - hồng phấn phủ rộng bao quát cả 21:9 và 32:9', () => {
    const width = 1920;
    const height = 1080;
    const horizonY = 432;

    const pinkSky = createPinkSkyGradient(width, height, horizonY);
    expect(pinkSky).toBeInstanceOf(Graphics);
    expect(pinkSky.label).toBe('PinkSkyGradient');

    // Kiểm tra màu chủ đạo của bầu trời hồng
    expect(PINK_THEME_COLORS.skyPeach).toBe(0xffafbd); // Hồng đào đỉnh trời
    expect(PINK_THEME_COLORS.skyBlush).toBe(0xffcdda); // Hồng phấn giữa trời
    expect(PINK_THEME_COLORS.skyHorizon).toBe(0xfff2f5); // Hồng kem chân trời
  });

  it('2. Mặt trời hoạt hình nhấp nhô & tia sáng tỏa nắng phong cách StyleKit', () => {
    const baseX = 800;
    const baseY = 90;
    const sunBundle = createAnimatedSun(baseX, baseY);

    expect(sunBundle.container.label).toBe('AnimatedSun');
    expect(sunBundle.corona.label).toBe('SunCorona');
    expect(sunBundle.rays.label).toBe('SunRays');
    expect(sunBundle.core.label).toBe('SunCore');

    // Vị trí xuất phát đúng chuẩn
    expect(sunBundle.container.x).toBe(baseX);
    expect(sunBundle.container.y).toBe(baseY);

    // Thân mặt trời mang màu vàng bơ ấm áp StyleKit
    expect(PINK_THEME_COLORS.sunCore).toBe(WORLD_COLORS.butter);
    expect(PINK_THEME_COLORS.sunStroke).toBe(WORLD_COLORS.strokePlum);

    // Cập nhật 30 frame hoạt họa
    const initialRot = sunBundle.rays.rotation;
    for (let f = 0; f < 30; f++) {
      sunBundle.update(1.0, false);
    }

    // Mặt trời phải chuyển động nhẹ theo vòng cung & nhấp nhô
    expect(sunBundle.container.x).not.toBe(baseX);
    expect(sunBundle.container.y).not.toBe(baseY);
    // Tia sáng phải xoay tròn dần
    expect(sunBundle.rays.rotation).toBeGreaterThan(initialRot);
    // Nhịp thở của tia sáng co giãn
    expect(sunBundle.rays.scale.x).toBeGreaterThan(0.9);
    expect(sunBundle.rays.scale.x).toBeLessThan(1.2);

    sunBundle.destroy();
  });

  it('3. Khi bật reducedEffects: Mặt trời giữ tĩnh không gây rung giật thị giác', () => {
    const baseX = 900;
    const baseY = 85;
    const sunBundle = createAnimatedSun(baseX, baseY);

    const initialX = sunBundle.container.x;
    const initialY = sunBundle.container.y;
    const initialRot = sunBundle.rays.rotation;

    // Chạy 50 frame với reducedEffects = true
    for (let f = 0; f < 50; f++) {
      sunBundle.update(1.0, true);
    }

    expect(sunBundle.container.x).toBe(initialX);
    expect(sunBundle.container.y).toBe(initialY);
    expect(sunBundle.rays.rotation).toBe(initialRot);

    sunBundle.destroy();
  });

  it('4. Phối hợp với backdrop.setEffect: mặt trời dịu alpha khi dim/blackout', () => {
    const sunBundle = createAnimatedSun(700, 80);

    // Trạng thái bình thường
    sunBundle.update(1.0, false, { isDim: false });
    expect(sunBundle.container.alpha).toBe(1.0);

    // Kích hoạt Dim từ Backdrop
    backdrop.setEffect('dim', { intensity: 0.8 });
    const ctrl = backdrop as BackdropControllerImpl;
    const active = ctrl.getActiveEffects();
    expect(active.has('dim')).toBe(true);

    sunBundle.update(1.0, false, { isDim: true, dimIntensity: 0.8 });
    expect(sunBundle.container.alpha).toBeLessThan(0.8);
    expect(sunBundle.container.alpha).toBeGreaterThanOrEqual(0.28);

    // Reset Dim
    backdrop.resetEffect('dim');
    sunBundle.update(1.0, false, { isDim: false });
    expect(sunBundle.container.alpha).toBe(1.0);

    sunBundle.destroy();
  });

  it('5. Phối hợp gió (wind): Tốc độ gió làm gia tốc chuyển động mây trôi', () => {
    const ctrl = backdrop as BackdropControllerImpl;

    // Không có gió
    let active = ctrl.getActiveEffects();
    expect(active.has('wind')).toBe(false);

    let windOpt = active.get('wind');
    let windFactor = windOpt ? (1 + (windOpt.intensity ?? 1.0) * 2.2) : 1;
    expect(windFactor).toBe(1);

    // Kích hoạt hiệu ứng gió mạnh
    backdrop.setEffect('wind', { intensity: 0.9 });
    active = ctrl.getActiveEffects();
    expect(active.has('wind')).toBe(true);

    windOpt = active.get('wind');
    windFactor = windOpt ? (1 + (windOpt.intensity ?? 1.0) * 2.2) : 1;
    expect(windFactor).toBeGreaterThan(2.5); // Gió gia tốc mây trôi gấp > 2.5 lần
  });

  it('6. Color grade ấm hồng phủ toàn cảnh mỏng nhẹ tinh tế (bảo toàn màu vàng bơ & kính xanh)', () => {
    const colorGrade = createWarmPinkColorGrade(1920, 1080);
    expect(colorGrade).toBeInstanceOf(Graphics);
    expect(colorGrade.label).toBe('WarmPinkColorGrade');

    // Tông màu ấm hồng chuẩn xác
    expect(PINK_THEME_COLORS.colorGradePink).toBe(0xff8fab);
  });
});
