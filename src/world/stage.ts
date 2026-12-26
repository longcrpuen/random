/**
 * SÂN KHẤU CỐ ĐỊNH & BIÊN THẾ GIỚI — STAGE & VIEWPORT SUBSYSTEM (Phase 3f)
 * 
 * Quản lý kích thước logic chuẩn 1920x1080, co giãn 'contain',
 * mở rộng nền tối đa tỷ lệ 21:9, viền hồng app (#FFF0F3 / #FCE7F3 - TUYỆT ĐỐI KHÔNG viền đen),
 * cung cấp stage.bounds, stage.clamp(point), hệ số cỡ nhân vật actorScale,
 * và điều khiển Chế độ Trình Chiếu (phím P / F11 / Fullscreen API).
 */

import { store } from '../core/store';
import { globalEventBus } from '../core/event-bus';
import { adaptiveQuality, QUALITY_PROFILES } from '../core/adaptive-quality';
import type { Config } from '../core/types';

// ============================================================================
// HẰNG SỐ CHUẨN SÂN KHẤU
// ============================================================================

export const LOGICAL_WIDTH = 1920;
export const LOGICAL_HEIGHT = 1080;
export const BASE_ASPECT_RATIO = 16 / 9; // ~1.7777778
export const MAX_ASPECT_RATIO = 21 / 9;  // ~2.3333333
export const MAX_EXTENDED_WIDTH = 2560;  // Chuẩn 21:9 cho chiều cao 1080 (2560x1080)
export const DEFAULT_STAGE_PADDING = 30; // Đệm an toàn chống rớt mép màn hình

// Gam màu thương hiệu App theo DESIGN.md (Tri ân phụ nữ cute hồng ấm)
export const STAGE_COLORS = {
  pinkLight: '#FFF0F3',      // Viền letterbox/pillarbox chuẩn
  pinkBorder: '#FCE7F3',     // Viền ngăn cách nhẹ
  strokePlum: '#6B3A5B',     // Viền mận đậm StyleKit
  bgCream: '#FFF8F0',        // Màu kem nắng sớm
} as const;

// Kích cỡ nhân vật theo CONTRACTS.md
export type ActorScaleSetting = 'vua' | 'lon' | 'rat_lon';

export const ACTOR_SCALE_VALUES: Record<ActorScaleSetting, number> = {
  vua: 1.0,
  lon: 1.35,      // Mặc định cho chế độ trình chiếu / máy chiếu
  rat_lon: 1.7,
};

// ============================================================================
// GIAO DIỆN & CẤU TRÚC DỮ LIỆU
// ============================================================================

export interface StageBounds {
  // Chuẩn CONTRACTS.md
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
  // Aliases hỗ trợ tương thích đa phong cách
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface VisibleRect {
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export interface StageLayout {
  viewportWidth: number;
  viewportHeight: number;
  logicalWidth: number;
  logicalHeight: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  aspectRatio: number;
  isUltraWide: boolean;
  hasPillarbox: boolean;
  hasLetterbox: boolean;
  pillarboxWidth: number;
  letterboxHeight: number;
  dpr: number;
  isPresentation: boolean;
  bounds: StageBounds;
  visibleRect: VisibleRect;
  crowdBounds: StageBounds;
}

export interface ActorScaleMetrics {
  setting: ActorScaleSetting;
  scale: number;
  personWidth: number;
  personHeight: number;
  collisionRadius: number;
  avoidanceDistance: number;
  bubbleOffsetY: number;
  recommendedMaxActors: number;
  nameFontSize: number;
}

import type { PersonSprite } from './person-sprite';

export interface StagePixiAppLike {
  renderer?: {
    resolution?: number;
    resize?: (width: number, height: number) => void;
  };
  screen?: { width: number; height: number };
}

export interface StageWorldSceneRef {
  showWinnerNamePill(sprite: PersonSprite): void;
  hideWinnerNamePill(personId: string): void;
  syncWinnerNamePillPosition(sprite: PersonSprite): void;
  clearAllWinnerNamePills(): void;
  resolveWinnerPillCollisions(): void;
}

export interface StageInitOptions {
  container?: HTMLElement;
  targetApp?: StagePixiAppLike;
  onResize?: (layout: StageLayout) => void;
  autoListenKeys?: boolean;
}

// ============================================================================
// HÀM TÍNH TOÁN BỐ CỤC KHUNG NHÌN THUẦN TÚY (PURE LAYOUT CALCULATION)
// ============================================================================

/**
 * Tính toán bố cục phủ kín 100% khung nhìn cho bất kỳ kích thước viewport nào (Phase 3h - Mốc A).
 * Sát mép, không viền, không dải trắng letterbox/pillarbox.
 * stage.bounds = đúng vùng nhìn thấy trừ lề an toàn 4-6% chiều rộng, 6-8% chiều cao.
 */
export function calculateStageLayout(
  viewportWidth: number,
  viewportHeight: number,
  options?: {
    isPresentation?: boolean;
    dpr?: number;
  }
): StageLayout {
  const safeVpW = Math.max(100, Number.isFinite(viewportWidth) ? viewportWidth : LOGICAL_WIDTH);
  const safeVpH = Math.max(100, Number.isFinite(viewportHeight) ? viewportHeight : LOGICAL_HEIGHT);
  const ar = safeVpW / safeVpH;
  const isPresentation = options?.isPresentation ?? false;
  const dpr = options?.dpr ?? (typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1);

  // Mốc A1: Canvas và nền phủ kín 100% khung nhìn, sát mép, 0 viền
  const logicalWidth = safeVpW;
  const logicalHeight = safeVpH;
  const scale = 1.0;
  const offsetX = 0;
  const offsetY = 0;
  const hasPillarbox = false;
  const hasLetterbox = false;
  const pillarboxWidth = 0;
  const letterboxHeight = 0;
  const isUltraWide = ar > 1.85;

  // Mốc A2: stage.bounds = ĐÚNG vùng nhìn thấy trừ lề an toàn nhỏ (5% W ~ 4-6%, 7% H ~ 6-8%)
  const padX = Math.round(safeVpW * 0.05);
  const padY = Math.round(safeVpH * 0.07);

  const bounds: StageBounds = {
    xMin: padX,
    xMax: safeVpW - padX,
    yMin: padY,
    yMax: safeVpH - padY,
    width: Math.max(1, safeVpW - 2 * padX),
    height: Math.max(1, safeVpH - 2 * padY),
    minX: padX,
    maxX: safeVpW - padX,
    minY: padY,
    maxY: safeVpH - padY,
  };

  const visibleRect: VisibleRect = {
    x: 0,
    y: 0,
    width: safeVpW,
    height: safeVpH,
    centerX: safeVpW / 2,
    centerY: safeVpH / 2,
  };

  // Vùng đi bộ của đám đông trên quảng trường (chiếm 50-60% phía dưới vùng nhìn thấy)
  const crowdYMin = Math.max(padY + 40, Math.round(safeVpH * 0.44));
  const crowdYMax = Math.round(safeVpH - Math.max(padY, 45));
  const crowdPadX = padX + 20;
  const crowdBounds: StageBounds = {
    xMin: crowdPadX,
    xMax: safeVpW - crowdPadX,
    yMin: crowdYMin,
    yMax: crowdYMax,
    width: Math.max(1, safeVpW - 2 * crowdPadX),
    height: Math.max(1, crowdYMax - crowdYMin),
    minX: crowdPadX,
    maxX: safeVpW - crowdPadX,
    minY: crowdYMin,
    maxY: crowdYMax,
  };

  return {
    viewportWidth: safeVpW,
    viewportHeight: safeVpH,
    logicalWidth,
    logicalHeight,
    scale,
    offsetX,
    offsetY,
    aspectRatio: ar,
    isUltraWide,
    hasPillarbox,
    hasLetterbox,
    pillarboxWidth,
    letterboxHeight,
    dpr,
    isPresentation,
    bounds,
    visibleRect,
    crowdBounds,
  };
}

// ============================================================================
// STAGE MANAGER — SINGLETON ĐIỀU HÀNH SÂN KHẤU
// ============================================================================

export class StageManager {
  private _layout: StageLayout;
  private _isPresentation: boolean = false;
  private _container: HTMLElement | null = null;
  private _pixiApp: StagePixiAppLike | null = null;
  private _resizeObserver: ResizeObserver | null = null;

  public get pixiApp(): StagePixiAppLike | null {
    return this._pixiApp;
  }
  private _resizeListeners: Set<(layout: StageLayout) => void> = new Set();
  private _keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private _fullscreenHandler: (() => void) | null = null;
  private _adaptiveQualityUnsub: (() => void) | null = null;
  private _debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private _styleElement: HTMLStyleElement | null = null;

  constructor() {
    // Khởi tạo bố cục mặc định 1920x1080
    this._layout = calculateStageLayout(LOGICAL_WIDTH, LOGICAL_HEIGHT, {
      isPresentation: false,
    });
  }

  /**
   * Biên an toàn thế giới hiện tại cho mọi diễn viên và mode bay lượn
   */
  public get bounds(): StageBounds {
    return this._layout.bounds;
  }

  /**
   * Biên đi bộ trên mặt đất cho đám đông
   */
  public get crowdBounds(): StageBounds {
    return this._layout.crowdBounds;
  }

  /**
   * Toàn bộ thông số bố cục hiện tại
   */
  public get layout(): StageLayout {
    return this._layout;
  }

  /**
   * Chiều rộng logic hiện tại
   */
  public get width(): number {
    return this._layout.logicalWidth;
  }

  /**
   * Chiều cao logic hiện tại (chuẩn 1080)
   */
  public get height(): number {
    return this._layout.logicalHeight;
  }

  /**
   * Trạng thái Chế độ Trình Chiếu (phím P / F11)
   */
  public get isPresentation(): boolean {
    return this._isPresentation;
  }

  public get isPresentationMode(): boolean {
    return this._isPresentation;
  }

  /**
   * Vùng nhìn thấy thực tế trên màn hình (Phase 3h - Mốc A)
   */
  public get visibleRect(): VisibleRect {
    return this._layout.visibleRect;
  }

  /**
   * Tọa độ tâm ngang X của vùng nhìn thấy
   */
  public get centerX(): number {
    return this._layout.visibleRect.centerX;
  }

  /**
   * Tọa độ tâm dọc Y của vùng nhìn thấy
   */
  public get centerY(): number {
    return this._layout.visibleRect.centerY;
  }

  /**
   * Hệ số cỡ nhân vật hiện tại lấy từ store (mặc định 1.35)
   */
  public get actorScale(): number {
    return this.getActorScale();
  }

  /**
   * Tên cài đặt cỡ nhân vật ('vua' | 'lon' | 'rat_lon')
   */
  public get actorScaleSetting(): ActorScaleSetting {
    const cfg = store.getState()?.config as (Config & { actorScale?: ActorScaleSetting }) | undefined;
    return cfg?.actorScale ?? 'lon';
  }

  /**
   * Kẹp tọa độ điểm bất kỳ vào trong stage.bounds an toàn.
   * Chống hoàn toàn việc nhân vật hoặc vật thể văng ra ngoài khung nhìn khi zoom out.
   */
  public clamp(
    point: { x: number; y: number },
    padding: number = DEFAULT_STAGE_PADDING
  ): { x: number; y: number } {
    const b = this._layout.bounds;
    const pad = Math.max(0, Number.isFinite(padding) ? padding : DEFAULT_STAGE_PADDING);
    
    // Bảo vệ chống tọa độ NaN / undefined / Infinity
    let rawX: number;
    if (point.x === Infinity) {
      rawX = b.xMax;
    } else if (point.x === -Infinity) {
      rawX = b.xMin;
    } else if (Number.isFinite(point.x)) {
      rawX = point.x;
    } else {
      rawX = (b.xMin + b.xMax) / 2;
    }

    let rawY: number;
    if (point.y === Infinity) {
      rawY = b.yMax;
    } else if (point.y === -Infinity) {
      rawY = b.yMin;
    } else if (Number.isFinite(point.y)) {
      rawY = point.y;
    } else {
      rawY = (b.yMin + b.yMax) / 2;
    }

    const minX = b.xMin + pad;
    const maxX = Math.max(minX, b.xMax - pad);
    const minY = b.yMin + pad;
    const maxY = Math.max(minY, b.yMax - pad);

    return {
      x: Math.max(minX, Math.min(maxX, rawX)),
      y: Math.max(minY, Math.min(maxY, rawY)),
    };
  }

  /**
   * Kẹp tọa độ điểm vào khu vực đi bộ của đám đông
   */
  public clampCrowd(
    point: { x: number; y: number },
    padding: number = 0
  ): { x: number; y: number } {
    const cb = this._layout.crowdBounds;
    const pad = Math.max(0, Number.isFinite(padding) ? padding : 0);

    let rawX: number;
    if (point.x === Infinity) {
      rawX = cb.xMax;
    } else if (point.x === -Infinity) {
      rawX = cb.xMin;
    } else if (Number.isFinite(point.x)) {
      rawX = point.x;
    } else {
      rawX = (cb.xMin + cb.xMax) / 2;
    }

    let rawY: number;
    if (point.y === Infinity) {
      rawY = cb.yMax;
    } else if (point.y === -Infinity) {
      rawY = cb.yMin;
    } else if (Number.isFinite(point.y)) {
      rawY = point.y;
    } else {
      rawY = (cb.yMin + cb.yMax) / 2;
    }

    const minX = cb.xMin + pad;
    const maxX = Math.max(minX, cb.xMax - pad);
    const minY = cb.yMin + pad;
    const maxY = Math.max(minY, cb.yMax - pad);

    return {
      x: Math.max(minX, Math.min(maxX, rawX)),
      y: Math.max(minY, Math.min(maxY, rawY)),
    };
  }

  /**
   * Kiểm tra tọa độ có nằm trong biên sân khấu hay không
   */
  public isInBounds(point: { x: number; y: number }, padding: number = 0): boolean {
    const b = this._layout.bounds;
    const pad = Math.max(0, padding);
    return (
      point.x >= b.xMin + pad &&
      point.x <= b.xMax - pad &&
      point.y >= b.yMin + pad &&
      point.y <= b.yMax - pad
    );
  }

  /**
   * Truy vấn hệ số cỡ nhân vật từ cài đặt cấu hình hoặc tham số
   */
  public getActorScale(
    settingOrConfig?: ActorScaleSetting | Partial<Config> | { actorScale?: ActorScaleSetting }
  ): number {
    let setting: ActorScaleSetting = 'lon';

    if (typeof settingOrConfig === 'string' && settingOrConfig in ACTOR_SCALE_VALUES) {
      setting = settingOrConfig as ActorScaleSetting;
    } else if (settingOrConfig && typeof settingOrConfig === 'object') {
      if (
        'actorScale' in settingOrConfig &&
        settingOrConfig.actorScale &&
        settingOrConfig.actorScale in ACTOR_SCALE_VALUES
      ) {
        setting = settingOrConfig.actorScale;
      }
    } else {
      const cfg = store.getState()?.config as (Config & { actorScale?: ActorScaleSetting }) | undefined;
      if (cfg?.actorScale && cfg.actorScale in ACTOR_SCALE_VALUES) {
        setting = cfg.actorScale;
      }
    }

    return ACTOR_SCALE_VALUES[setting] ?? 1.35;
  }

  /**
   * Cung cấp các thông số hiển thị đồng bộ cho char, world, ui theo actorScale
   */
  public getActorMetrics(
    settingOrConfig?: ActorScaleSetting | Partial<Config> | { actorScale?: ActorScaleSetting }
  ): ActorScaleMetrics {
    let setting: ActorScaleSetting = 'lon';

    if (typeof settingOrConfig === 'string' && settingOrConfig in ACTOR_SCALE_VALUES) {
      setting = settingOrConfig as ActorScaleSetting;
    } else if (settingOrConfig && typeof settingOrConfig === 'object' && 'actorScale' in settingOrConfig && settingOrConfig.actorScale) {
      setting = settingOrConfig.actorScale;
    } else {
      const cfg = store.getState()?.config as (Config & { actorScale?: ActorScaleSetting }) | undefined;
      setting = cfg?.actorScale ?? 'lon';
    }

    const scale = ACTOR_SCALE_VALUES[setting] ?? 1.35;

    return {
      setting,
      scale,
      personWidth: Math.round(64 * scale),
      personHeight: Math.round(112 * scale),
      collisionRadius: Math.round(36 * scale),
      avoidanceDistance: Math.round(72 * scale),
      bubbleOffsetY: Math.round(-88 * scale),
      recommendedMaxActors: setting === 'rat_lon' ? 30 : setting === 'lon' ? 45 : 70,
      nameFontSize: Math.round(13 * (scale > 1.2 ? 1.15 : 1.0)),
    };
  }

  /**
   * Bật Chế độ Trình Chiếu (Presentation Mode)
   */
  public async enterPresentation(): Promise<void> {
    if (this._isPresentation) return;
    this._isPresentation = true;

    this.applyPresentationStyles(true);

    if (typeof document !== 'undefined') {
      try {
        const elem = document.documentElement || document.body;
        if (!document.fullscreenElement && elem.requestFullscreen) {
          await elem.requestFullscreen().catch(() => {
            /* Bỏ qua nếu trình duyệt từ chối do thiếu user gesture */
          });
        }
      } catch {
        /* Bỏ qua lỗi fullscreen API */
      }
    }

    this.updateLayout(true);
  }

  /**
   * Thoát Chế độ Trình Chiếu
   */
  public async exitPresentation(): Promise<void> {
    if (!this._isPresentation) return;
    this._isPresentation = false;

    this.applyPresentationStyles(false);

    if (typeof document !== 'undefined') {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen().catch(() => {});
        }
      } catch {
        /* Bỏ qua lỗi */
      }
    }

    this.updateLayout(true);
  }

  /**
   * Chuyển đổi bật/tắt Chế độ Trình Chiếu
   */
  public async togglePresentation(): Promise<void> {
    if (this._isPresentation) {
      await this.exitPresentation();
    } else {
      await this.enterPresentation();
    }
  }

  /**
   * Đăng ký lắng nghe sự kiện thay đổi bố cục / kích thước sân khấu
   */
  public onResize(listener: (layout: StageLayout) => void): () => void {
    this._resizeListeners.add(listener);
    return () => {
      this._resizeListeners.delete(listener);
    };
  }

  /**
   * Gắn StageManager vào DOM Container và Pixi Application
   */
  public attach(container: HTMLElement, pixiApp?: StagePixiAppLike): void {
    this._container = container;
    this._pixiApp = pixiApp ?? null;

    this.injectPinkThemeStyles();

    // Lắng nghe ResizeObserver với debounce ~50ms theo đúng tiêu chí Phase 3f
    if (typeof ResizeObserver !== 'undefined' && container) {
      this._resizeObserver = new ResizeObserver(() => {
        this.scheduleDebouncedLayout();
      });
      this._resizeObserver.observe(container);
    }

    // Lắng nghe resize window và zoom trình duyệt
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.handleWindowResize);

      // Lắng nghe sự kiện fullscreenchange
      this._fullscreenHandler = () => {
        const isFs = typeof document !== 'undefined' && Boolean(document.fullscreenElement);
        if (isFs !== this._isPresentation) {
          this._isPresentation = isFs;
          this.applyPresentationStyles(isFs);
          this.updateLayout(true);
        }
      };
      if (typeof document !== 'undefined') {
        document.addEventListener('fullscreenchange', this._fullscreenHandler);
      }
    }

    // AUDIT-39: Lắng nghe 'quality:adaptive-changed' để hạ renderer.resolution/DPR thực tế
    if (this._adaptiveQualityUnsub) {
      this._adaptiveQualityUnsub();
    }
    this._adaptiveQualityUnsub = globalEventBus.on('quality:adaptive-changed', (payload) => {
      this.applyAdaptiveQualityResolution(payload.level);
    });

    // Cập nhật bố cục ngay lần đầu
    this.updateLayout(true);
  }

  public applyAdaptiveQualityResolution(level?: string): void {
    if (!this._pixiApp?.renderer) return;
    const effLevel = level || adaptiveQuality.getAutoEffectiveLevel();
    const profile = QUALITY_PROFILES[effLevel as keyof typeof QUALITY_PROFILES] || QUALITY_PROFILES.cao;
    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const nextRes = Math.min(dpr, profile.maxDpr);
    if (this._pixiApp.renderer.resolution !== nextRes) {
      this._pixiApp.renderer.resolution = nextRes;
      if (typeof this._pixiApp.renderer.resize === 'function') {
        const w = this._pixiApp.screen?.width ?? this._layout.viewportWidth;
        const h = this._pixiApp.screen?.height ?? this._layout.viewportHeight;
        this._pixiApp.renderer.resize(w, h);
      }
    }
  }

  /**
   * Hủy kết nối và dọn dẹp bộ nhớ
   */
  public detach(): void {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleWindowResize);
      if (this._keydownHandler) {
        window.removeEventListener('keydown', this._keydownHandler);
        this._keydownHandler = null;
      }
      if (this._fullscreenHandler) {
        if (typeof document !== 'undefined') {
          document.removeEventListener('fullscreenchange', this._fullscreenHandler);
        }
        this._fullscreenHandler = null;
      }
    }
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    if (this._adaptiveQualityUnsub) {
      this._adaptiveQualityUnsub();
      this._adaptiveQualityUnsub = null;
    }
    if (this._styleElement && this._styleElement.parentNode) {
      this._styleElement.parentNode.removeChild(this._styleElement);
      this._styleElement = null;
    }
    this._resizeListeners.clear();
    this._container = null;
    this._pixiApp = null;
  }

  /**
   * Tính toán và áp dụng bố cục lại sân khấu
   * @param immediate Nếu true, thực hiện ngay lập tức không debounce
   */
  public updateLayout(immediate: boolean = true): StageLayout {
    if (!immediate) {
      this.scheduleDebouncedLayout();
      return this._layout;
    }

    let vpW = LOGICAL_WIDTH;
    let vpH = LOGICAL_HEIGHT;

    if (this._container) {
      const winW = typeof window !== 'undefined' ? window.innerWidth : LOGICAL_WIDTH;
      const winH = typeof window !== 'undefined' ? window.innerHeight : LOGICAL_HEIGHT;
      vpW = this._container.clientWidth || this._container.offsetWidth || winW || LOGICAL_WIDTH;
      vpH = this._container.clientHeight || this._container.offsetHeight || winH || LOGICAL_HEIGHT;
    } else if (typeof window !== 'undefined') {
      vpW = window.innerWidth || LOGICAL_WIDTH;
      vpH = window.innerHeight || LOGICAL_HEIGHT;
    }

    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const newLayout = calculateStageLayout(vpW, vpH, {
      isPresentation: this._isPresentation,
      dpr,
    });

    this._layout = newLayout;

    // Cập nhật Pixi Renderer nếu có
    if (this._pixiApp?.renderer?.resize) {
      this._pixiApp.renderer.resize(newLayout.viewportWidth, newLayout.viewportHeight);
    }

    // Áp dụng định vị canvas nếu có container
    if (this._container) {
      this.applyContainerLayout(newLayout);
    }

    // Thông báo cho mọi listener
    for (const listener of this._resizeListeners) {
      try {
        listener(newLayout);
      } catch (err) {
        console.error('[StageManager] Lỗi listener resize:', err);
      }
    }

    return newLayout;
  }

  /**
   * Đặt lại trạng thái (hữu ích cho unit test)
   */
  public reset(): void {
    this._isPresentation = false;
    this._layout = calculateStageLayout(LOGICAL_WIDTH, LOGICAL_HEIGHT, {
      isPresentation: false,
    });
  }

  // ============================================================================
  // CÁC HÀM NỘI BỘ
  // ============================================================================

  private handleWindowResize = () => {
    this.scheduleDebouncedLayout();
  };

  private scheduleDebouncedLayout(): void {
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
    }
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      this.updateLayout(true);
    }, 50); // Debounce ~50ms
  }

  private injectPinkThemeStyles(): void {
    if (typeof document === 'undefined' || this._styleElement) return;

    const style = document.createElement('style');
    style.id = 'stage-pink-theme-styles';
    style.textContent = `
      .stage-pink-frame {
        background-color: var(--color-bg-cream, ${STAGE_COLORS.pinkLight});
        box-sizing: border-box;
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      body.presentation-mode {
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
        background-color: var(--color-bg-cream, ${STAGE_COLORS.pinkLight});
      }
      body.presentation-mode .stage-container,
      body.presentation-mode #game-root,
      body.presentation-mode #canvas-container {
        width: 100vw !important;
        height: 100vh !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
      }
    `;
    document.head.appendChild(style);
    this._styleElement = style;
  }

  private applyPresentationStyles(active: boolean): void {
    if (typeof document === 'undefined') return;
    const target = document.body;
    if (active) {
      target.classList.add('presentation-mode');
    } else {
      target.classList.remove('presentation-mode');
    }
  }

  private applyContainerLayout(_layout: StageLayout): void {
    void _layout;
    if (!this._container) return;

    // Thiết lập màu nền cho container theo biến mùa (--color-bg-cream), loại bỏ hoàn toàn viền thừa
    this._container.style.backgroundColor = `var(--color-bg-cream, ${STAGE_COLORS.pinkLight})`;
    this._container.style.border = 'none';
    this._container.style.margin = '0';
    this._container.style.padding = '0';
    this._container.style.overflow = 'hidden';
    this._container.classList.add('stage-pink-frame');

    const canvas = this._container.querySelector('canvas') as HTMLCanvasElement | null;
    if (canvas) {
      // Canvas phủ kín 100% khung nhìn, sát mép, 0 margin
      canvas.style.display = 'block';
      canvas.style.margin = '0';
      canvas.style.padding = '0';
      canvas.style.border = 'none';
      canvas.style.outline = 'none';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
    }
  }

  /**
   * 4E-07: Hiển thị Bảng Tên Ưu Tiên Tuyệt Đối trên topmostWinnerNameHUD
   */
  public showWinnerNamePill(sprite: PersonSprite): void {
    _worldSceneRef?.showWinnerNamePill(sprite);
  }

  /**
   * 4E-07: Ẩn bảng tên của 1 nhân vật (UFO khi chui vào cửa hoặc Tsunami khi rơi khỏi màn hình)
   */
  public hideWinnerNamePill(personId: string): void {
    _worldSceneRef?.hideWinnerNamePill(personId);
  }

  /**
   * 4E-07: Đồng bộ vị trí bảng tên theo đỉnh đầu nhân vật
   */
  public syncWinnerNamePillPosition(sprite: PersonSprite): void {
    _worldSceneRef?.syncWinnerNamePillPosition(sprite);
  }

  /**
   * 4E-07: Dọn toàn bộ bảng tên khi kết thúc lượt bốc
   */
  public clearAllWinnerNamePills(): void {
    _worldSceneRef?.clearAllWinnerNamePills();
  }

  /**
   * 4G-09 & 4G-10: Giải va chạm bảng tên người thắng trên topmostWinnerNameHUD
   */
  public resolveWinnerPillCollisions(): void {
    _worldSceneRef?.resolveWinnerPillCollisions();
  }
}

let _worldSceneRef: StageWorldSceneRef | null = null;
export function setStageWorldSceneRef(ws: StageWorldSceneRef | null): void {
  _worldSceneRef = ws;
}

// Singleton duy nhất cho toàn bộ hệ thống
export const stage = new StageManager();
