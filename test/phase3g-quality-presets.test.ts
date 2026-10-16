import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { store } from '../src/core/store';
import {
  adaptiveQuality,
  QUALITY_PROFILES,
} from '../src/core/adaptive-quality';
import type { QualityLevel } from '../src/core/types';

describe('PHASE 3g — Mục 5.2: Cài Đặt Chất Lượng Đồ Họa (Tự động / Tối đa / Cao / Vừa / Thấp)', () => {
  beforeEach(() => {
    adaptiveQuality.reset();
    store.updateConfig({
      qualityLevel: 'auto',
      reducedEffects: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Đầy đủ 5 mức chất lượng với cấu hình đồ họa chi tiết', () => {
    const levels: QualityLevel[] = ['auto', 'toi_da', 'cao', 'vua', 'thap'];
    expect(levels.length).toBe(5);

    // Mức Tối đa: DPR tới 2.0, antialias bật, hạt tối đa 80, hiệu ứng đầy đủ
    const toiDa = QUALITY_PROFILES.toi_da;
    expect(toiDa.maxDpr).toBe(2.0);
    expect(toiDa.antialias).toBe(true);
    expect(toiDa.sakuraPetalsCount).toBe(80);
    expect(toiDa.reducedEffects).toBe(false);

    // Mức Cao: DPR 1.5, antialias tắt, hạt 50
    const cao = QUALITY_PROFILES.cao;
    expect(cao.maxDpr).toBe(1.5);
    expect(cao.antialias).toBe(false);
    expect(cao.sakuraPetalsCount).toBe(50);
    expect(cao.reducedEffects).toBe(false);

    // Mức Vừa: DPR 1.25, hạt 30
    const vua = QUALITY_PROFILES.vua;
    expect(vua.maxDpr).toBe(1.25);
    expect(vua.antialias).toBe(false);
    expect(vua.sakuraPetalsCount).toBe(30);

    // Mức Thấp: DPR 1.0, hạt tối thiểu 12, reducedEffects bật
    const thap = QUALITY_PROFILES.thap;
    expect(thap.maxDpr).toBe(1.0);
    expect(thap.sakuraPetalsCount).toBe(12);
    expect(thap.reducedEffects).toBe(true);
  });

  it('2. Chế độ Tự động mặc định hướng lên mức Tối đa khi máy đủ mạnh', () => {
    store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
    expect(adaptiveQuality.getAutoEffectiveLevel()).toBe('toi_da');
  });

  it('3. Chế độ Tự động hạ dần chất lượng (Tối đa -> Cao -> Vừa -> Thấp) khi FPS tụt liên tục', () => {
    store.updateConfig({ qualityLevel: 'auto', reducedEffects: false });
    expect(adaptiveQuality.getAutoEffectiveLevel()).toBe('toi_da');

    // Lần 1: FPS thấp (< 45) duy trì quá 2 giây
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    adaptiveQuality.reportFPS(30, true); // bắt đầu đếm
    now += 2500; // trôi qua 2.5 giây
    const step1 = adaptiveQuality.reportFPS(30, true);

    expect(step1.triggered).toBe(true);
    expect(step1.message).toContain('Cao');
    expect(adaptiveQuality.getAutoEffectiveLevel()).toBe('cao');

    // Lần 2: Vẫn tiếp tục tụt FPS
    now += 100;
    adaptiveQuality.reportFPS(32, true);
    now += 2500;
    const step2 = adaptiveQuality.reportFPS(32, true);

    expect(step2.triggered).toBe(true);
    expect(step2.message).toContain('Vừa');
    expect(adaptiveQuality.getAutoEffectiveLevel()).toBe('vua');

    // Lần 3: Vẫn tiếp tục tụt FPS -> hạ xuống Thấp và kích hoạt reducedEffects
    now += 100;
    adaptiveQuality.reportFPS(25, true);
    now += 2500;
    const step3 = adaptiveQuality.reportFPS(25, true);

    expect(step3.triggered).toBe(true);
    expect(step3.message).toContain('Thấp');
    expect(adaptiveQuality.getAutoEffectiveLevel()).toBe('thap');
    expect(store.getState().config.reducedEffects).toBe(true);
  });

  it('4. Khi người dùng chủ động chọn mức cố định (ví dụ Tối đa), hệ thống không tự động hạ', () => {
    store.updateConfig({ qualityLevel: 'toi_da', reducedEffects: false });

    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    adaptiveQuality.reportFPS(20, true);
    now += 5000;
    const res = adaptiveQuality.reportFPS(20, true);

    expect(res.triggered).toBe(false); // Không bị ép hạ
    expect(store.getState().config.qualityLevel).toBe('toi_da');
  });
});
