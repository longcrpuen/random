import { audio, type SfxName, type SfxOptions } from '../audio/api';

/**
 * Hàm biến đổi gia tốc hoạt ảnh (Easing Function)
 */
export type EaseFn = (t: number) => number;

export const ChoreoEase = {
  linear: (t: number) => t,
  easeInQuad: (t: number) => t * t,
  easeOutQuad: (t: number) => t * (2 - t),
  easeInOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  easeInCubic: (t: number) => t * t * t,
  easeOutCubic: (t: number) => --t * t * t + 1,
  easeInOutCubic: (t: number) =>
    t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeOutBack: (t: number) => {
    const s = 1.70158;
    return --t * t * ((s + 1) * t + s) + 1;
  },
  easeOutBounce: (t: number) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  },
} as const;

/**
 * Định nghĩa cấu hình một Điểm Nhãn Đồng Bộ (Synchronized Cue)
 * Kích hoạt đồng thời: Hình ảnh, Âm thanh SFX, Thay đổi trạng thái dữ liệu
 */
export interface ChoreoCueOptions {
  label?: string;
  /** Thay đổi diện mạo / vị trí / hiển thị hình ảnh */
  visual?: () => void;
  /** Tên SFX (từ audio/api) hoặc hàm phát âm thanh tùy chỉnh */
  sfx?: SfxName | (() => void);
  /** Tùy chọn truyền vào khi sfx là SfxName */
  sfxOptions?: SfxOptions;
  /** Thay đổi trạng thái dữ liệu lõi (vd: loại người, nhả người, cập nhật điểm) */
  state?: () => void;
  /** Hành động tổng quát tùy chọn */
  action?: () => void;
}

interface InternalCue extends ChoreoCueOptions {
  time: number;
  triggered: boolean;
}

/**
 * Cấu hình đoạn diễn hoạt liên tục (Tween Segment)
 */
export interface ChoreoTweenOptions {
  start: number | string;
  duration: number;
  ease?: EaseFn;
  /**
   * Hàm callback cập nhật mỗi frame:
   * @param progress Giá trị tuyến tính từ 0.0 -> 1.0
   * @param eased Giá trị sau khi qua hàm gia tốc easing
   * @param dt Khoảng thời gian delta frame (giây)
   */
  onUpdate: (progress: number, eased: number, dt: number) => void;
  onStart?: () => void;
  onComplete?: () => void;
}

interface InternalTween {
  startTime: number;
  duration: number;
  ease: EaseFn;
  onUpdate: (progress: number, eased: number, dt: number) => void;
  onStart?: () => void;
  onComplete?: () => void;
  started: boolean;
  completed: boolean;
}

/**
 * ChoreoTimeline: Trục thời gian đồng bộ duy nhất cho mỗi phân cảnh / mode bốc.
 * Giải quyết dứt điểm hiện tượng hình ảnh chạy trước âm thanh hoặc trạng thái bị lệch nhịp.
 */
export class ChoreoTimeline {
  private labels: Map<string, number> = new Map();
  private cues: InternalCue[] = [];
  private tweens: InternalTween[] = [];

  private currentTime: number = 0;
  private isRunning: boolean = false;
  private isCancelled: boolean = false;
  private animFrameId: number | null = null;
  private timerId: ReturnType<typeof setTimeout> | null = null;

  public totalDuration: number = 0;

  constructor() {
    this.labels.set('start', 0);
  }

  /**
   * Đặt một nhãn thời gian trên timeline (vd: 'arrive', 'beam_down', 'swallow', 'finish')
   * @param name Tên nhãn định danh
   * @param timeSeconds Tọa độ thời gian tính bằng giây (nếu bỏ trống, sẽ bằng tổng thời gian hiện tại)
   */
  public addLabel(name: string, timeSeconds?: number): this {
    const t = typeof timeSeconds === 'number' ? Math.max(0, timeSeconds) : this.totalDuration;
    this.labels.set(name, t);
    this.totalDuration = Math.max(this.totalDuration, t);
    return this;
  }

  /**
   * Chuyển đổi nhãn hoặc số giây thành tọa độ thời gian tuyệt đối
   */
  public resolveTime(timeOrLabel: number | string): number {
    if (typeof timeOrLabel === 'number') {
      return Math.max(0, timeOrLabel);
    }

    if (this.labels.has(timeOrLabel)) {
      return this.labels.get(timeOrLabel) || 0;
    }

    // Hỗ trợ cú pháp offset (non-greedy để 'finish-1' tách thành base='finish', offset=-1)
    const match = timeOrLabel.match(/^([a-zA-Z0-9_-]+?)([+-][0-9.]+)?$/);
    if (match && match[1]) {
      const baseLabel = match[1];
      const offsetStr = match[2];
      const offset = offsetStr ? parseFloat(offsetStr) : 0;
      if (this.labels.has(baseLabel)) {
        return Math.max(0, (this.labels.get(baseLabel) || 0) + offset);
      }
    }

    console.warn(`[ChoreoTimeline] Không tìm thấy nhãn "${timeOrLabel}", mặc định dùng t=0.`);
    return 0;
  }

  /**
   * Thêm một Điểm Nhãn Đồng Bộ (kích hoạt visual, sfx, state cùng lúc)
   */
  public addCue(timeOrLabel: number | string, options: ChoreoCueOptions): this {
    const time = this.resolveTime(timeOrLabel);
    if (options.label) {
      this.labels.set(options.label, time);
    }
    this.cues.push({
      ...options,
      time,
      triggered: false,
    });
    this.totalDuration = Math.max(this.totalDuration, time);
    return this;
  }

  /**
   * Viết gọn: Thêm nhãn và cue cùng lúc
   */
  public label(name: string, timeSeconds?: number, options?: Omit<ChoreoCueOptions, 'label'>): this {
    this.addLabel(name, timeSeconds);
    if (options) {
      this.addCue(name, { ...options, label: name });
    }
    return this;
  }

  /**
   * Viết gọn: Kích hoạt âm thanh SFX tại một mốc thời gian / nhãn
   */
  public sfx(timeOrLabel: number | string, name: SfxName | (() => void), opts?: SfxOptions): this {
    return this.addCue(timeOrLabel, { sfx: name, sfxOptions: opts });
  }

  /**
   * Viết gọn: Kích hoạt thay đổi hình ảnh tại một mốc thời gian / nhãn
   */
  public visual(timeOrLabel: number | string, fn: () => void): this {
    return this.addCue(timeOrLabel, { visual: fn });
  }

  /**
   * Viết gọn: Cập nhật trạng thái dữ liệu (State mutation) tại một mốc thời gian / nhãn
   */
  public state(timeOrLabel: number | string, fn: () => void): this {
    return this.addCue(timeOrLabel, { state: fn });
  }

  /**
   * Thêm một đoạn diễn hoạt chuyển động mượt mà (Tween) vào timeline
   */
  public addTween(options: ChoreoTweenOptions): this {
    const startTime = this.resolveTime(options.start);
    const duration = Math.max(0.001, options.duration);
    const ease = options.ease || ChoreoEase.linear;

    this.tweens.push({
      startTime,
      duration,
      ease,
      onUpdate: options.onUpdate,
      onStart: options.onStart,
      onComplete: options.onComplete,
      started: false,
      completed: false,
    });

    this.totalDuration = Math.max(this.totalDuration, startTime + duration);
    return this;
  }

  /**
   * Cập nhật timeline tiến thêm dt giây (dùng khi tích hợp vào Pixi ticker hoặc loop ngoài)
   */
  public update(dtSeconds: number): void {
    if (this.isCancelled) return;
    this.currentTime += dtSeconds;

    // 1. Kiểm tra và kích hoạt các Cues nằm trong khoảng [prevTime, currentTime]
    for (const cue of this.cues) {
      if (!cue.triggered && this.currentTime >= cue.time) {
        cue.triggered = true;

        // Kích hoạt đồng thời Visual, SFX, State
        try {
          if (cue.visual) cue.visual();
        } catch (e) {
          console.error('[ChoreoTimeline] Lỗi khi thực thi cue.visual:', e);
        }

        try {
          if (cue.sfx) {
            if (typeof cue.sfx === 'string') {
              audio.play(cue.sfx, cue.sfxOptions);
            } else if (typeof cue.sfx === 'function') {
              cue.sfx();
            }
          }
        } catch (e) {
          console.error('[ChoreoTimeline] Lỗi khi thực thi cue.sfx:', e);
        }

        try {
          if (cue.state) cue.state();
        } catch (e) {
          console.error('[ChoreoTimeline] Lỗi khi thực thi cue.state:', e);
        }

        try {
          if (cue.action) cue.action();
        } catch (e) {
          console.error('[ChoreoTimeline] Lỗi khi thực thi cue.action:', e);
        }
      }
    }

    // 2. Cập nhật các Tweens
    for (const tween of this.tweens) {
      if (this.currentTime >= tween.startTime && !tween.completed) {
        if (!tween.started) {
          tween.started = true;
          if (tween.onStart) {
            try {
              tween.onStart();
            } catch (e) {
              console.error('[ChoreoTimeline] Lỗi onStart tween:', e);
            }
          }
        }

        const elapsed = this.currentTime - tween.startTime;
        const rawProgress = Math.min(1.0, Math.max(0.0, elapsed / tween.duration));
        const easedProgress = tween.ease(rawProgress);

        try {
          tween.onUpdate(rawProgress, easedProgress, dtSeconds);
        } catch (e) {
          console.error('[ChoreoTimeline] Lỗi onUpdate tween:', e);
        }

        if (rawProgress >= 1.0) {
          tween.completed = true;
          if (tween.onComplete) {
            try {
              tween.onComplete();
            } catch (e) {
              console.error('[ChoreoTimeline] Lỗi onComplete tween:', e);
            }
          }
        }
      }
    }
  }

  public getActiveTweenCount(): number {
    if (!this.isRunning || this.isCancelled) return 0;
    return this.tweens.filter((t) => t.started && !t.completed).length;
  }

  /**
   * Chạy timeline như một Promise duy nhất đến khi hoàn tất mọi hoạt ảnh & âm thanh.
   * Đảm bảo mode kết thúc chuẩn xác, không còn timer/tween rò rỉ.
   */
  private resolvePlay: (() => void) | null = null;

  public play(options?: { speed?: number; reducedEffects?: boolean }): Promise<void> {
    // Nếu play() cũ còn treo, giải phóng trước khi bắt đầu lượt mới
    this.resolvePlay?.();
    return new Promise((resolveOuter) => {
      let settled = false;
      const resolve = () => {
        if (settled) return;
        settled = true;
        if (this.resolvePlay === resolve) this.resolvePlay = null;
        resolveOuter();
      };
      this.resolvePlay = resolve;
      this.reset();
      this.isRunning = true;
      this.isCancelled = false;
      runningTimelines.add(this);

      // MỘT nguồn timeScale duy nhất: getChoreoTimeScale() (mặc định 1.0)
      const baseSpeed = typeof options?.speed === 'number' && options.speed > 0 ? options.speed : 1.0;
      const speed = baseSpeed * choreoTimeScale;
      let lastTimestamp = performance.now();

      const cleanupRunning = () => {
        this.isRunning = false;
        if (this.animFrameId !== null && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(this.animFrameId);
          this.animFrameId = null;
        }
        if (this.timerId !== null) {
          clearTimeout(this.timerId);
          this.timerId = null;
        }
        runningTimelines.delete(this);
      };

      const step = () => {
        if (!this.isRunning || this.isCancelled) {
          cleanupRunning();
          resolve();
          return;
        }

        const now = performance.now();
        const dt = ((now - lastTimestamp) / 1000) * speed;
        lastTimestamp = now;

        // Giới hạn dt tối đa để tránh giật frame khi tab background
        this.update(Math.min(0.1, dt));

        if (this.currentTime >= this.totalDuration && this.areAllTweensFinished()) {
          cleanupRunning();
          resolve();
          return;
        }

        const isTabHidden = typeof document !== 'undefined' && document.hidden === true;
        if (!isTabHidden && typeof requestAnimationFrame === 'function') {
          this.animFrameId = requestAnimationFrame(step);
        } else {
          this.timerId = setTimeout(step, 32);
        }
      };

      const isTabHidden = typeof document !== 'undefined' && document.hidden === true;
      if (!isTabHidden && typeof requestAnimationFrame === 'function') {
        this.animFrameId = requestAnimationFrame(step);
      } else {
        this.timerId = setTimeout(step, 32);
      }
    });
  }

  /**
   * Dừng khẩn cấp timeline và dọn dẹp tài nguyên
   */
  public stop(): void {
    this.isRunning = false;
    this.isCancelled = true;
    if (this.animFrameId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    runningTimelines.delete(this);
    const rp = this.resolvePlay;
    this.resolvePlay = null;
    rp?.();
  }

  /**
   * Hủy bỏ timeline (alias của stop)
   */
  public cancel(): void {
    this.stop();
  }

  /**
   * Khôi phục trạng thái ban đầu của timeline
   */
  public reset(): void {
    this.currentTime = 0;
    this.cues.forEach((c) => (c.triggered = false));
    this.tweens.forEach((t) => {
      t.started = false;
      t.completed = false;
    });
    runningTimelines.delete(this);
  }

  private areAllTweensFinished(): boolean {
    return this.tweens.every((t) => t.completed);
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  /**
   * Bảo vệ từng bước diễn xuất chống treo: nếu quá maxMs tự động gọi onTimeout để chuyển bước.
   */
  public step<T = void>(
    name: string,
    options: ChoreoStepOptions,
    action?: () => Promise<T> | T
  ): Promise<T | void> | ChoreoStepHandle {
    if (action) {
      return step(name, options, action);
    }
    return step(name, options);
  }
}

// ==========================================
// QUẢN LÝ TIMESCALE DUY NHẤT & METRICS RÒ RỈ
// ==========================================

let choreoTimeScale = 1.0;
const runningTimelines = new Set<ChoreoTimeline>();

/**
 * Đặt hệ số thời gian (timeScale) hoạt ảnh toàn cục.
 * Mặc định luôn là 1.0.
 */
export function setChoreoTimeScale(scale: number): void {
  if (typeof scale === 'number' && Number.isFinite(scale) && scale > 0) {
    choreoTimeScale = scale;
  } else {
    choreoTimeScale = 1.0;
  }
}

/**
 * Lấy hệ số thời gian (timeScale) hoạt ảnh toàn cục hiện tại.
 */
export function getChoreoTimeScale(): number {
  return choreoTimeScale;
}

/**
 * Khôi phục hệ số thời gian về mức mặc định 1.0.
 */
export function resetChoreoTimeScale(): void {
  choreoTimeScale = 1.0;
}

/**
 * Lấy số lượng timelines/tickers đang hoạt động.
 */
export function getActiveTimelineCount(): number {
  return runningTimelines.size;
}

/**
 * Lấy số lượng tweens đang thực thi trong các timeline đang chạy.
 */
export function getActiveTweensCount(): number {
  let count = 0;
  for (const tl of runningTimelines) {
    count += tl.getActiveTweenCount();
  }
  return count;
}

/**
 * Dừng khẩn cấp toàn bộ các timelines đang chạy và giải phóng tài nguyên.
 */
export function stopAllTimelines(): void {
  for (const tl of Array.from(runningTimelines)) {
    tl.stop();
  }
  runningTimelines.clear();
}

// ==========================================
// CHỐT CHẶN BƯỚC DIỄN HOẠT: choreo.step()
// ==========================================

export interface ChoreoStepOptions {
  maxMs: number;
  onTimeout?: (stepName: string) => void;
}

export interface ChoreoStepHandle extends PromiseLike<void> {
  readonly name: string;
  readonly maxMs: number;
  readonly isTimedOut: boolean;
  readonly isFinished: boolean;
  finish: () => void;
  run: <T>(action: () => Promise<T> | T) => Promise<T | void>;
}

/**
 * Bảo vệ từng bước diễn xuất (animation step) chống treo:
 * Nếu bước vượt quá maxMs, tự động kích hoạt callback onTimeout để chuyển bước kế tiếp.
 */
export function step<T = void>(
  name: string,
  options: ChoreoStepOptions,
  action: () => Promise<T> | T
): Promise<T | void>;
export function step(
  name: string,
  options: ChoreoStepOptions
): ChoreoStepHandle;
export function step<T = void>(
  name: string,
  options: ChoreoStepOptions,
  action?: () => Promise<T> | T
): Promise<T | void> | ChoreoStepHandle {
  let isFinished = false;
  let isTimedOut = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let resolvePromise: () => void;

  const promise = new Promise<void>((resolve) => {
    resolvePromise = resolve;
  });

  const finish = () => {
    if (isFinished || isTimedOut) return;
    isFinished = true;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    resolvePromise();
  };

  const handleTimeout = () => {
    if (isFinished || isTimedOut) return;
    isTimedOut = true;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    try {
      options.onTimeout?.(name);
    } catch (err) {
      console.error(`[choreo.step] Lỗi trong callback onTimeout của bước "${name}":`, err);
    }
    resolvePromise();
  };

  const maxMs = Math.max(1, options.maxMs);
  timer = setTimeout(handleTimeout, maxMs);

  const handle: ChoreoStepHandle = {
    name,
    maxMs,
    get isTimedOut() {
      return isTimedOut;
    },
    get isFinished() {
      return isFinished;
    },
    finish,
    run: async <R>(act: () => Promise<R> | R): Promise<R | void> => {
      try {
        const actPromise = Promise.resolve().then(() => act());
        const result = await Promise.race([
          actPromise,
          promise.then(() => undefined),
        ]);
        finish();
        return result as R;
      } catch (err) {
        finish();
        throw err;
      }
    },
    then(onfulfilled, onrejected) {
      return promise.then(onfulfilled, onrejected);
    },
  };

  if (action) {
    return handle.run(action);
  }

  return handle;
}

/**
 * 4U-02: Helper chạy Phase hoạt ảnh an toàn tuyệt đối (Không bao giờ treo khi người dùng Alt+Tab ẩn trình duyệt!)
 */
export function runSafeAnimationPhase(
  durationMs: number,
  onTick: (elapsedMs: number, elapsedSec: number) => void,
  abortSignal?: AbortSignal
): Promise<void> {
  const safeDurationMs = Math.max(50, Math.min(90000, durationMs));
  return new Promise<void>((resolve) => {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let finished = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    const cleanup = () => {
      if (timerId !== null) clearTimeout(timerId);
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
    };

    // Bảo hiểm cứng (Hard Watchdog Ceiling): Dù tab bị đóng băng hoàn toàn bởi OS,
    // Promise vẫn tự động hoàn tất sau safeDurationMs + 1500ms, tuyệt đối không bao giờ treo app!
    const watchdogId = setTimeout(() => {
      if (!finished) {
        finished = true;
        cleanup();
        try {
          onTick(safeDurationMs, safeDurationMs * 0.001);
        } catch {
          // ignore
        }
        resolve();
      }
    }, safeDurationMs + 1500);

    const step = () => {
      if (finished) return;
      if (abortSignal?.aborted) {
        finished = true;
        clearTimeout(watchdogId);
        cleanup();
        resolve();
        return;
      }

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsedMs = Math.max(0, now - startTime);
      const elapsedSec = elapsedMs * 0.001;

      if (elapsedMs >= safeDurationMs) {
        finished = true;
        clearTimeout(watchdogId);
        cleanup();
        try {
          onTick(safeDurationMs, safeDurationMs * 0.001);
        } catch (err) {
          console.warn('[SafeAnimationPhase final tick caught]', err);
        }
        resolve();
        return;
      }

      try {
        onTick(elapsedMs, elapsedSec);
      } catch (err) {
        console.warn('[SafeAnimationPhase tick caught]', err);
      }

      // Nếu tab đang bị ẩn (document.hidden === true), requestAnimationFrame sẽ bị dừng bởi trình duyệt ->
      // Tự động dùng setTimeout(32ms) để hoạt ảnh vẫn trôi đúng thời gian thực!
      const isTabHidden = typeof document !== 'undefined' && document.hidden === true;
      if (!isTabHidden && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(step);
      } else {
        timerId = setTimeout(step, 32);
      }
    };

    step();
  });
}

/**
 * Namespace choreo chính để các mode và tests sử dụng thuận tiện:
 * choreo.step(name, options, action?)
 * choreo.timeline()
 * choreo.stopAll()
 * choreo.runSafeAnimationPhase(...)
 */
export const choreo = {
  step,
  timeline: () => new ChoreoTimeline(),
  Timeline: ChoreoTimeline,
  Ease: ChoreoEase,
  setTimeScale: setChoreoTimeScale,
  getTimeScale: getChoreoTimeScale,
  resetTimeScale: resetChoreoTimeScale,
  stopAll: stopAllTimelines,
  runSafeAnimationPhase,
};

