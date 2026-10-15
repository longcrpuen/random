/**
 * CAMERA FOCUS & KHUNG NHÌN ĐỘNG — CAMERA SUBSYSTEM (Phase 3f)
 * 
 * Quản lý zoom đẩy sát nhẹ vào nhóm nhân vật trúng giải (focus),
 * tuyệt đối không bao giờ để lộ viền ngoài cảnh (kẹp an toàn theo stage.bounds),
 * tuân thủ cài đặt config.cameraFocus, và hỗ trợ camera.reset() về toàn cảnh.
 */

import { stage } from './stage';
import { store } from '../core/store';
import type { Actor } from './actors/types';
import type { Config } from '../core/types';

// ============================================================================
// HẰNG SỐ & ĐỊNH NGHĨA GIAO DIỆN
// ============================================================================

export const DEFAULT_CAMERA_ZOOM = 1.3;        // Mức zoom nhẹ nhàng tiêu chuẩn
export const MIN_CAMERA_ZOOM = 1.0;            // Toàn cảnh chuẩn
export const MAX_CAMERA_ZOOM = 1.6;            // Zoom cận cảnh tối đa an toàn
export const DEFAULT_FOCUS_DURATION = 0.8;     // Thời gian tween focus (giây)
export const DEFAULT_RESET_DURATION = 0.6;     // Thời gian tween reset (giây)

export interface CameraFocusOptions {
  zoom?: number;       // Mức zoom (ví dụ: 1.25 -> 1.45, mặc định 1.3)
  duration?: number;   // Thời gian tween (giây, mặc định 0.8s)
  ease?: 'cubicOut' | 'quadOut' | 'sineOut' | string;
  force?: boolean;     // Bỏ qua kiểm tra config.cameraFocus (dùng cho test/debug)
}

export interface CameraResetOptions {
  duration?: number;   // Thời gian tween (giây, mặc định 0.6s)
  ease?: string;
}

export interface CameraController {
  focus(
    actors: (Actor | { x: number; y: number })[],
    options?: CameraFocusOptions
  ): Promise<void>;
  reset(options?: CameraResetOptions | number): Promise<void>;
  readonly isFocused: boolean;
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
  attach(target: any): void;
  detach(): void;
}

// ============================================================================
// HÀM EASING & HỖ TRỢ HOẠT ẢNH (TWEENING)
// ============================================================================

function cubicOut(t: number): number {
  const f = t - 1.0;
  return f * f * f + 1.0;
}

function quadOut(t: number): number {
  return t * (2 - t);
}

function getEasingFn(name?: string): (t: number) => number {
  if (name === 'quadOut') return quadOut;
  return cubicOut;
}

/**
 * Trích xuất tọa độ { x, y } từ Actor hoặc đối tượng điểm
 */
function extractPoint(target: Actor | { x: number; y: number }): { x: number; y: number } {
  if (!target) return { x: 0, y: 0 };
  if ('x' in target && 'y' in target && typeof target.x === 'number' && typeof target.y === 'number') {
    return { x: target.x, y: target.y };
  }
  if ('root' in target && target.root && typeof target.root.x === 'number' && typeof target.root.y === 'number') {
    return { x: target.root.x, y: target.root.y };
  }
  return { x: 0, y: 0 };
}

// ============================================================================
// CAMERA MANAGER IMPLEMENTATION
// ============================================================================

export class CameraManager implements CameraController {
  private _target: any = null; // Container của Pixi (app.stage hoặc worldContainer)
  private _zoom: number = 1.0;
  private _x: number = 0;
  private _y: number = 0;
  private _isFocused: boolean = false;
  private _activeTweenCancel: (() => void) | null = null;

  constructor() {
    this._x = stage.bounds.width / 2;
    this._y = stage.bounds.height / 2;
  }

  public get isFocused(): boolean {
    return this._isFocused;
  }

  public get zoom(): number {
    return this._zoom;
  }

  public get x(): number {
    return this._x;
  }

  public get y(): number {
    return this._y;
  }

  /**
   * Gắn camera vào đối tượng hiển thị (Pixi Container)
   */
  public attach(target: any): void {
    this._target = target;
    this.applyTransform();
  }

  /**
   * Hủy gắn camera
   */
  public detach(): void {
    this.cancelActiveTween();
    this._target = null;
    this._isFocused = false;
    this._zoom = 1.0;
    this._x = stage.bounds.width / 2;
    this._y = stage.bounds.height / 2;
  }

  /**
   * Zoom đẩy sát nhẹ vào nhóm nhân vật trúng giải
   * - Tuyệt đối không để lộ viền ngoài cảnh (kẹp tâm camera theo stage.bounds)
   * - Chỉ thực hiện khi config.cameraFocus === true (hoặc options.force === true)
   */
  public async focus(
    actors: (Actor | { x: number; y: number })[],
    options?: CameraFocusOptions
  ): Promise<void> {
    // 1. Kiểm tra danh sách nhân vật
    if (!actors || actors.length === 0) {
      return;
    }

    // 2. Kiểm tra cấu hình cameraFocus từ Store (mặc định true)
    if (!options?.force) {
      const cfg = store.getState()?.config as (Config & { cameraFocus?: boolean }) | undefined;
      const isEnabled = cfg?.cameraFocus !== false; // Mặc định true nếu chưa set
      if (!isEnabled) {
        return;
      }
    }

    // 3. Tính toán trọng tâm (centroid) của nhóm diễn viên
    const points = actors.map(extractPoint).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (points.length === 0) return;

    const rawCx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const rawCy = points.reduce((sum, p) => sum + p.y, 0) / points.length;

    // 4. Mức zoom mục tiêu (kẹp an toàn từ 1.0 đến MAX_CAMERA_ZOOM)
    const targetZoom = Math.max(
      MIN_CAMERA_ZOOM,
      Math.min(MAX_CAMERA_ZOOM, options?.zoom ?? DEFAULT_CAMERA_ZOOM)
    );

    // 5. KẸP TÂM CAMERA TUYỆT ĐỐI KHÔNG LỘ VIỀN NGOÀI CẢNH
    // Với kích thước sân khấu W x H và zoom Z:
    // Cửa sổ nhìn thấy trong hệ tọa độ logic có kích thước: Vw = W / Z, Vh = H / Z.
    // Để không bao giờ lộ ra ngoài [0, W] và [0, H], tâm camera Cx, Cy phải nằm trong:
    // [Vw / 2, W - Vw / 2] và [Vh / 2, H - Vh / 2].
    const W = stage.bounds.width;
    const H = stage.bounds.height;
    const halfVw = W / (2 * targetZoom);
    const halfVh = H / (2 * targetZoom);

    const minCx = halfVw;
    const maxCx = Math.max(minCx, W - halfVw);
    const minCy = halfVh;
    const maxCy = Math.max(minCy, H - halfVh);

    const targetCx = Math.max(minCx, Math.min(maxCx, rawCx));
    const targetCy = Math.max(minCy, Math.min(maxCy, rawCy));

    const durationSec = options?.duration ?? DEFAULT_FOCUS_DURATION;

    // 6. Thực hiện tween chuyển động camera mượt mà
    await this.animateTo(targetZoom, targetCx, targetCy, durationSec, options?.ease);
    this._isFocused = true;
  }

  /**
   * Đưa khung hình về toàn cảnh ban đầu (zoom = 1.0)
   */
  public async reset(options?: CameraResetOptions | number): Promise<void> {
    let durationSec = DEFAULT_RESET_DURATION;
    let easeName: string | undefined;

    if (typeof options === 'number') {
      durationSec = options;
    } else if (options && typeof options === 'object') {
      if (typeof options.duration === 'number') {
        durationSec = options.duration;
      }
      easeName = options.ease;
    }

    const W = stage.bounds.width;
    const H = stage.bounds.height;
    const targetZoom = 1.0;
    const targetCx = W / 2;
    const targetCy = H / 2;

    await this.animateTo(targetZoom, targetCx, targetCy, durationSec, easeName);
    this._isFocused = false;

    // Đưa container về vị trí gốc hoàn toàn
    if (this._target) {
      if (this._target.pivot && this._target.position) {
        this._target.pivot.set(0, 0);
        this._target.position.set(0, 0);
        this._target.scale.set(1.0, 1.0);
      }
    }
  }

  // ============================================================================
  // HỆ THỐNG HOẠT ẢNH TWEEN CHUYỂN ĐỘNG NỘI BỘ
  // ============================================================================

  private animateTo(
    targetZoom: number,
    targetX: number,
    targetY: number,
    durationSec: number,
    easeName?: string
  ): Promise<void> {
    this.cancelActiveTween();

    const startZoom = this._zoom;
    const startX = this._x;
    const startY = this._y;
    const durationMs = Math.max(0, durationSec * 1000);
    const ease = getEasingFn(easeName);

    // Nếu thời lượng bằng 0 hoặc môi trường không có requestAnimationFrame
    if (durationMs <= 0) {
      this._zoom = targetZoom;
      this._x = targetX;
      this._y = targetY;
      this.applyTransform();
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      let isCancelled = false;
      const startTime = performance.now();

      const cancel = () => {
        isCancelled = true;
      };
      this._activeTweenCancel = cancel;

      const tick = () => {
        if (isCancelled) {
          resolve();
          return;
        }

        const now = performance.now();
        const elapsed = now - startTime;
        const progress = Math.min(1.0, elapsed / durationMs);
        const t = ease(progress);

        this._zoom = startZoom + (targetZoom - startZoom) * t;
        this._x = startX + (targetX - startX) * t;
        this._y = startY + (targetY - startY) * t;

        this.applyTransform();

        if (progress < 1.0) {
          if (typeof requestAnimationFrame !== 'undefined') {
            requestAnimationFrame(tick);
          } else {
            setTimeout(tick, 16);
          }
        } else {
          this._zoom = targetZoom;
          this._x = targetX;
          this._y = targetY;
          this.applyTransform();
          this._activeTweenCancel = null;
          resolve();
        }
      };

      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(tick);
      } else {
        setTimeout(tick, 16);
      }
    });
  }

  private cancelActiveTween(): void {
    if (this._activeTweenCancel) {
      this._activeTweenCancel();
      this._activeTweenCancel = null;
    }
  }

  /**
   * Áp dụng phép biến đổi vị trí và tỉ lệ lên container Pixi
   */
  private applyTransform(): void {
    if (!this._target) return;

    const W = stage.bounds.width;
    const H = stage.bounds.height;

    // Khi zoom = 1.0 và tâm ở giữa:
    if (this._zoom <= 1.001) {
      if (this._target.pivot && this._target.position && this._target.scale) {
        this._target.pivot.set(0, 0);
        this._target.position.set(0, 0);
        this._target.scale.set(1.0, 1.0);
      }
      return;
    }

    // Khi zoom > 1.0: đặt pivot tại tâm camera (Cx, Cy) và đưa pivot về giữa màn hình (W/2, H/2)
    if (this._target.pivot && this._target.position && this._target.scale) {
      this._target.pivot.set(this._x, this._y);
      this._target.position.set(W / 2, H / 2);
      this._target.scale.set(this._zoom, this._zoom);
    }
  }
}

// Singleton duy nhất cho toàn bộ hệ thống
export const camera: CameraController = new CameraManager();
