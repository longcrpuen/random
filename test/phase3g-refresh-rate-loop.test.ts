import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  detectDisplayRefreshRate,
  getDetectedRefreshRate,
  normalizeRefreshRate,
  getRefreshRateReport,
  setDetectedRefreshRateForTesting,
  resetRefreshRateDetectionForTesting,
} from '../src/core/display-refresh-rate';
import { perfStats } from '../src/core/perf-stats';
import { worldScene, WorldScene } from '../src/world/scene';

describe('PHASE 3g — Mục 5.1: Đo Tần Số Quét Màn Hình, Bỏ Giới Hạn FPS & Tách Logic 120Hz Khỏi Render', () => {
  beforeEach(() => {
    setDetectedRefreshRateForTesting(60);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Chuẩn hóa tần số quét vật lý normalizeRefreshRate về các mốc phần cứng tiêu chuẩn', () => {
    expect(normalizeRefreshRate(59.94)).toBe(60);
    expect(normalizeRefreshRate(60.05)).toBe(60);
    expect(normalizeRefreshRate(74.8)).toBe(75);
    expect(normalizeRefreshRate(89.9)).toBe(90);
    expect(normalizeRefreshRate(119.88)).toBe(120);
    expect(normalizeRefreshRate(143.9)).toBe(144);
    expect(normalizeRefreshRate(164.7)).toBe(165);
    expect(normalizeRefreshRate(239.5)).toBe(240);
  });

  it('2. Báo cáo tần số quét getRefreshRateReport nêu rõ nguyên lý V-Sync và mục tiêu FPS', () => {
    setDetectedRefreshRateForTesting(60);
    const report60 = getRefreshRateReport();
    expect(report60.hz).toBe(60);
    expect(report60.targetStableFps).toBe(60);
    expect(report60.statement).toContain('không thể vượt quá tần số quét phần cứng');
    expect(report60.statement).toContain('60 FPS ổn định');

    setDetectedRefreshRateForTesting(120);
    const report120 = getRefreshRateReport();
    expect(report120.hz).toBe(120);
    expect(report120.statement).toContain('120 Hz');
  });

  it('3. Thuật toán detectDisplayRefreshRate đo chuỗi delta requestAnimationFrame chính xác', async () => {
    // Giả lập rAF tại màn hình 144Hz (delta ~ 6.94ms)
    let callCount = 0;
    let fakeTime = 1000;
    const fakeRaf = vi.fn((cb: FrameRequestCallback) => {
      callCount++;
      fakeTime += 6.944; // 144Hz
      setTimeout(() => cb(fakeTime), 0);
      return callCount;
    });

    (globalThis as any).requestAnimationFrame = fakeRaf;

    // Reset cached refresh rate để đo mới
    resetRefreshRateDetectionForTesting();
    const measuredHz = await detectDisplayRefreshRate(10);
    expect(measuredHz).toBe(144);
    expect(getDetectedRefreshRate()).toBe(144);
  });

  it('4. PerfStatsSnapshot ghi nhận trường refreshRate chính xác', () => {
    setDetectedRefreshRateForTesting(144);
    const snapshot = perfStats.getSnapshot();
    expect(snapshot.refreshRate).toBe(144);
  });

  it('5. WorldScene.stepFrame thực thi bước logic cố định 120Hz (FIXED_LOGIC_STEP = 0.5) độc lập với render', () => {
    expect(worldScene.stepFrame).toBeDefined();
    expect(WorldScene.FIXED_LOGIC_STEP).toBe(0.5); // 0.5 tương đương 1/120s ở base 60fps

    const updateSpy = vi.spyOn(worldScene, 'update').mockImplementation(() => {});

    // Giả lập 1 frame render tại màn hình 60Hz (rawDelta = 1.0)
    // Bộ tích lũy phải chạy đúng 2 bước logic 120Hz (mỗi bước delta = 0.5)
    worldScene.stepFrame(1.0);
    expect(updateSpy).toHaveBeenCalledTimes(2);
    expect(updateSpy).toHaveBeenNthCalledWith(1, 0.5);
    expect(updateSpy).toHaveBeenNthCalledWith(2, 0.5);

    updateSpy.mockClear();

    // Giả lập 1 frame render tại màn hình 120Hz (rawDelta = 0.5)
    // Bộ tích lũy phải chạy đúng 1 bước logic 120Hz (delta = 0.5)
    worldScene.stepFrame(0.5);
    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy).toHaveBeenCalledWith(0.5);

    updateSpy.mockRestore();
  });

  it('6. Chống spiral of death: khi có lag lớn (rawDelta > 3.0), stepFrame clamp giới hạn tối đa 6 bước logic', () => {
    const updateSpy = vi.spyOn(worldScene, 'update').mockImplementation(() => {});

    // Giả lập lag lớn (delta = 10.0 ~ 160ms đóng băng)
    worldScene.stepFrame(10.0);
    // Số bước logic được chạy tối đa là 6 bước để không làm sập render loop
    expect(updateSpy.mock.calls.length).toBeLessThanOrEqual(6);

    updateSpy.mockRestore();
  });
});
