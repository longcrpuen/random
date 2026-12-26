/**
 * CAMERA SUBSYSTEM (Phase 3f & Phase 4.E)
 *
 * 4E-11: Xóa bỏ hoàn toàn Dynamic Camera Focus.
 * camera.focus() và camera.reset() là các no-op trả về Promise.resolve() ngay lập tức,
 * khóa worldContainer scale = 1.0 và position = (0, 0) để không làm lệch tọa độ hay cắt góc nhìn.
 */

import { stage } from './stage';
import type { Actor } from './actors/types';

export const DEFAULT_CAMERA_ZOOM = 1.3;
export const MIN_CAMERA_ZOOM = 1.0;
export const MAX_CAMERA_ZOOM = 1.6;
export const DEFAULT_FOCUS_DURATION = 0.8;
export const DEFAULT_RESET_DURATION = 0.6;

export interface CameraFocusOptions {
  zoom?: number;
  duration?: number;
  ease?: string;
  force?: boolean;
}

export interface CameraResetOptions {
  duration?: number;
  ease?: string;
}

export interface CameraTarget {
  pivot?: { set(x: number, y: number): void };
  position?: { set(x: number, y: number): void };
  scale?: { set(x: number, y: number): void };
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
  attach(target: CameraTarget | null): void;
  detach(): void;
}

export class CameraManager implements CameraController {
  private _target: CameraTarget | null = null;
  private _zoom: number = 1.0;
  private _x: number = 0;
  private _y: number = 0;
  private _isFocused: boolean = false;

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

  public attach(target: CameraTarget | null): void {
    this._target = target;
    this.applyTransform();
  }

  public detach(): void {
    this._target = null;
    this._isFocused = false;
    this._zoom = 1.0;
    this._x = stage.bounds.width / 2;
    this._y = stage.bounds.height / 2;
  }

  public async focus(
    _actors: (Actor | { x: number; y: number })[],
    options?: CameraFocusOptions
  ): Promise<void> {
    void _actors;
    // 4E-11: Khóa worldContainer scale = 1, pos = 0, 0
    if (this._target) {
      if (this._target.pivot && this._target.position && this._target.scale) {
        this._target.pivot.set(0, 0);
        this._target.position.set(0, 0);
        this._target.scale.set(1.0, 1.0);
      }
    }
    if (options?.force) {
      this._isFocused = true;
    }
    return Promise.resolve();
  }

  public async reset(_options?: CameraResetOptions | number): Promise<void> {
    void _options;
    this._isFocused = false;
    this._zoom = 1.0;
    this._x = stage.bounds.width / 2;
    this._y = stage.bounds.height / 2;
    if (this._target) {
      if (this._target.pivot && this._target.position && this._target.scale) {
        this._target.pivot.set(0, 0);
        this._target.position.set(0, 0);
        this._target.scale.set(1.0, 1.0);
      }
    }
    return Promise.resolve();
  }

  private applyTransform(): void {
    if (!this._target) return;
    if (this._target.pivot && this._target.position && this._target.scale) {
      this._target.pivot.set(0, 0);
      this._target.position.set(0, 0);
      this._target.scale.set(1.0, 1.0);
    }
  }
}

// Singleton duy nhất cho toàn bộ hệ thống
export const camera: CameraController = new CameraManager();
