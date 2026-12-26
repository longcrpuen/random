import { getEngineMetrics } from './engine';
import { store } from './store';
import { getDetectedRefreshRate, detectDisplayRefreshRate } from './display-refresh-rate';

export interface PerfStatsSnapshot {
  fps: number;
  refreshRate: number;
  frameTimeMs: number;
  p95FrameTimeMs: number;
  drawCalls: number;
  textureMemoryMb: number;
  activeTweens: number;
  activeTickers: number;
  activeListeners: number;
  registeredActors: number;
  qualityLevel: string;
  resolution: number;
}

export const WEBGL_DRAW_HOOKED_SYMBOL = Symbol.for('__AI_BI_HUT_WEBGL_DRAW_HOOKED__');

/**
 * Bộ thu thập chỉ số hiệu năng thời gian thực (Zero-Overhead Performance Stats)
 * Đếm chính xác số Draw Calls từ WebGL, đo Frame Time và tính p95 trong ring buffer 120 frame.
 */
export class PerfStatsTracker {
  private static instance: PerfStatsTracker | null = null;

  private frameTimes: Float32Array = new Float32Array(120);
  private frameTimeIndex = 0;
  private frameTimeCount = 0;

  private lastFrameTimestamp = 0;
  private currentFrameTime = 0;
  private p95FrameTime = 0;

  private currentFps = 60;
  private fpsFrameCounter = 0;
  private lastFpsCalcTime = 0;

  private currentDrawCalls = 0;
  private lastFrameDrawCalls = 0;

  private isHooked = false;

  constructor() {
    this.hookWebGL();
    detectDisplayRefreshRate().catch(() => {});
  }

  public static getInstance(): PerfStatsTracker {
    if (!PerfStatsTracker.instance) {
      PerfStatsTracker.instance = new PerfStatsTracker();
    }
    return PerfStatsTracker.instance;
  }

  public recordDrawCall(): void {
    this.currentDrawCalls++;
  }

  /**
   * Hook WebGL rendering context để đếm chính xác số draw call mỗi frame
   * AUDIT-38: Thêm cờ Symbol/boolean trên prototype chống bọc đúp nếu được gọi lại
   */
  public hookWebGL(): void {
    if (this.isHooked || typeof window === 'undefined') return;

    try {
      type PerfWrappedFn = ((...args: unknown[]) => unknown) & { __isPerfWrapped?: boolean };
      interface HookableGLPrototype {
        [WEBGL_DRAW_HOOKED_SYMBOL]?: boolean;
        __drawCallHookInstalled?: boolean;
        drawElements?: PerfWrappedFn;
        drawArrays?: PerfWrappedFn;
        drawElementsInstanced?: PerfWrappedFn;
        drawArraysInstanced?: PerfWrappedFn;
      }

      const hookContext = (proto: HookableGLPrototype) => {
        if (!proto || proto[WEBGL_DRAW_HOOKED_SYMBOL] || proto.__drawCallHookInstalled) return;
        const origDrawElements = proto.drawElements;
        const origDrawArrays = proto.drawArrays;
        const origDrawElementsInstanced = proto.drawElementsInstanced;
        const origDrawArraysInstanced = proto.drawArraysInstanced;

        if (origDrawElements && !origDrawElements.__isPerfWrapped) {
          const wrappedDrawElements: PerfWrappedFn = function (this: unknown, ...args: unknown[]) {
            PerfStatsTracker.instance?.recordDrawCall();
            return origDrawElements.apply(this, args);
          };
          wrappedDrawElements.__isPerfWrapped = true;
          proto.drawElements = wrappedDrawElements;
        }

        if (origDrawArrays && !origDrawArrays.__isPerfWrapped) {
          const wrappedDrawArrays: PerfWrappedFn = function (this: unknown, ...args: unknown[]) {
            PerfStatsTracker.instance?.recordDrawCall();
            return origDrawArrays.apply(this, args);
          };
          wrappedDrawArrays.__isPerfWrapped = true;
          proto.drawArrays = wrappedDrawArrays;
        }

        if (origDrawElementsInstanced && !origDrawElementsInstanced.__isPerfWrapped) {
          const wrappedDrawElementsInstanced: PerfWrappedFn = function (this: unknown, ...args: unknown[]) {
            PerfStatsTracker.instance?.recordDrawCall();
            return origDrawElementsInstanced.apply(this, args);
          };
          wrappedDrawElementsInstanced.__isPerfWrapped = true;
          proto.drawElementsInstanced = wrappedDrawElementsInstanced;
        }

        if (origDrawArraysInstanced && !origDrawArraysInstanced.__isPerfWrapped) {
          const wrappedDrawArraysInstanced: PerfWrappedFn = function (this: unknown, ...args: unknown[]) {
            PerfStatsTracker.instance?.recordDrawCall();
            return origDrawArraysInstanced.apply(this, args);
          };
          wrappedDrawArraysInstanced.__isPerfWrapped = true;
          proto.drawArraysInstanced = wrappedDrawArraysInstanced;
        }

        proto[WEBGL_DRAW_HOOKED_SYMBOL] = true;
        proto.__drawCallHookInstalled = true;
      };

      if (typeof WebGLRenderingContext !== 'undefined') {
        hookContext(WebGLRenderingContext.prototype as unknown as HookableGLPrototype);
      }
      if (typeof WebGL2RenderingContext !== 'undefined') {
        hookContext(WebGL2RenderingContext.prototype as unknown as HookableGLPrototype);
      }

      this.isHooked = true;
    } catch {
      // Bỏ qua nếu môi trường headless / mock test không hỗ trợ prototype hook
    }
  }

  /**
   * Gọi ở đầu mỗi frame
   */
  public beginFrame(): void {
    this.currentDrawCalls = 0;
    const now = performance.now();
    if (this.lastFrameTimestamp > 0) {
      const delta = now - this.lastFrameTimestamp;
      this.currentFrameTime = delta;

      // Lưu vào ring buffer để tính p95
      this.frameTimes[this.frameTimeIndex] = delta;
      this.frameTimeIndex = (this.frameTimeIndex + 1) % this.frameTimes.length;
      if (this.frameTimeCount < this.frameTimes.length) {
        this.frameTimeCount++;
      }

      // Đếm FPS
      this.fpsFrameCounter++;
      if (now - this.lastFpsCalcTime >= 500) {
        this.currentFps = (this.fpsFrameCounter * 1000) / (now - this.lastFpsCalcTime);
        this.fpsFrameCounter = 0;
        this.lastFpsCalcTime = now;
        this.calculateP95();
      }
    } else {
      this.lastFpsCalcTime = now;
    }
    this.lastFrameTimestamp = now;
  }

  /**
   * Gọi ở cuối mỗi frame sau khi render xong
   */
  public endFrame(): void {
    this.lastFrameDrawCalls = this.currentDrawCalls;
  }

  /**
   * Tính p95 frame time từ ring buffer
   */
  private calculateP95(): void {
    if (this.frameTimeCount < 5) {
      this.p95FrameTime = this.currentFrameTime;
      return;
    }

    const count = this.frameTimeCount;
    const sorted = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      sorted[i] = this.frameTimes[i]!;
    }
    sorted.sort();

    const p95Idx = Math.floor(count * 0.95);
    this.p95FrameTime = sorted[p95Idx] ?? this.currentFrameTime;
  }

  /**
   * Lấy snapshot thống kê toàn diện
   */
  public getSnapshot(rendererResolution: number = 1.0): PerfStatsSnapshot {
    const metrics = getEngineMetrics();
    const config = store.getState()?.config;
    const qualityLevel = config?.qualityLevel || (config?.reducedEffects ? 'thap' : 'cao');

    // Ước lượng bộ nhớ heap (nếu Chrome API khả dụng)
    let memoryMb = 0;
    const perfWithMemory =
      typeof performance !== 'undefined'
        ? (performance as Performance & { memory?: { usedJSHeapSize: number } })
        : undefined;
    if (perfWithMemory?.memory) {
      memoryMb = Math.round((perfWithMemory.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10;
    }

    return {
      fps: Math.round(this.currentFps * 10) / 10,
      refreshRate: getDetectedRefreshRate(),
      frameTimeMs: Math.round(this.currentFrameTime * 10) / 10,
      p95FrameTimeMs: Math.round(this.p95FrameTime * 10) / 10,
      drawCalls: this.lastFrameDrawCalls,
      textureMemoryMb: memoryMb,
      activeTweens: metrics.activeTweens,
      activeTickers: metrics.activeTickers,
      activeListeners: metrics.activeListeners,
      registeredActors: metrics.registeredActors,
      qualityLevel,
      resolution: Math.round(rendererResolution * 100) / 100,
    };
  }

  public reset(): void {
    this.frameTimeIndex = 0;
    this.frameTimeCount = 0;
    this.lastFrameTimestamp = 0;
    this.currentDrawCalls = 0;
    this.lastFrameDrawCalls = 0;
  }

  /**
   * 4S-03: Làm mới mẫu đo nhưng giữ nguyên currentFps hiện tại (ví dụ 144Hz)
   * TUYỆT ĐỐI KHÔNG ép cứng currentFps = 60!
   */
  public softResetSamplesKeepCurrentFps(): void {
    this.frameTimeIndex = 0;
    this.frameTimeCount = 0;
    this.lastFrameTimestamp = 0;
    this.currentDrawCalls = 0;
    this.lastFrameDrawCalls = 0;
    this.fpsFrameCounter = 0;
  }
}

export const perfStats = PerfStatsTracker.getInstance();
