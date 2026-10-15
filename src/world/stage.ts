/**
 * SÂN KHẤU CỐ ĐỊNH & BIÊN THẾ GIỚI — STAGE & VIEWPORT SUBSYSTEM (Phase 3f)
 * 
 * Quản lý kích thước logic chuẩn 1920x1080, co giãn 'contain',
 * mở rộng nền tối đa tỷ lệ 21:9, viền hồng app (#FFF0F3 / #FCE7F3 - TUYỆT ĐỐI KHÔNG viền đen),
 * cung cấp stage.bounds, stage.clamp(point), hệ số cỡ nhân vật actorScale,
 * và điều khiển Chế độ Trình Chiếu (phím P / F11 / Fullscreen API).
 */

import { store } from '../core/store';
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

export interface StageInitOptions {
  container?: HTMLElement;
  targetApp?: any;
  onResize?: (layout: StageLayout) => void;
  autoListenKeys?: boolean;
}

// ============================================================================
// HÀM TÍNH TOÁN BỐ CỤC KHUNG NHÌN THUẦN TÚY (PURE LAYOUT CALCULATION)
// ============================================================================

/**
 * Tính toán bố cục co giãn 'contain' cho bất kỳ kích thước viewport nào
 * Hỗ trợ mở rộng nền tối đa 21:9 (2560x1080), vượt quá thì pillarbox màu hồng #FFF0F3.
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

  let logicalWidth = LOGICAL_WIDTH;
  const logicalHeight = LOGICAL_HEIGHT;
  let scale: number;
  let offsetX = 0;
  let offsetY = 0;
  let hasPillarbox = false;
  let hasLetterbox = false;
  let pillarboxWidth = 0;
  let letterboxHeight = 0;
  let isUltraWide = false;

  // Trường hợp màn hình rộng hơn hoặc bằng 16:9
  if (ar >= BASE_ASPECT_RATIO) {
    // Tỷ lệ tối đa cho phép mở rộng nền: 21:9 (~2.3333 hoặc 2560/1080 = 2.37037)
    const maxAr = MAX_EXTENDED_WIDTH / LOGICAL_HEIGHT; // 2560 / 1080 ≈ 2.37037

    if (ar <= maxAr) {
      // Mở rộng nền ngang tự nhiên để phủ kín khung nhìn (0 viền thừa)
      logicalWidth = Math.round(LOGICAL_HEIGHT * ar);
      scale = safeVpH / LOGICAL_HEIGHT;
      offsetX = 0;
      offsetY = 0;
      isUltraWide = ar > 1.85;
    } else {
      // Vượt quá tỷ lệ 21:9 (như 32:9): cố định ở 2560x1080 và tạo viền pillarbox hồng app
      logicalWidth = MAX_EXTENDED_WIDTH;
      scale = safeVpH / LOGICAL_HEIGHT;
      const renderedWidth = logicalWidth * scale;
      offsetX = Math.max(0, (safeVpW - renderedWidth) / 2);
      offsetY = 0;
      hasPillarbox = true;
      pillarboxWidth = offsetX;
      isUltraWide = true;
    }
  } else {
    // Màn hình hẹp hơn 16:9 (như 16:10, 4:3, hoặc điện thoại dọc 390x844)
    // Co theo chiều ngang để luôn hiển thị trọn vẹn cảnh sân khấu 1920x1080
    logicalWidth = LOGICAL_WIDTH;
    scale = safeVpW / LOGICAL_WIDTH;
    const renderedHeight = LOGICAL_HEIGHT * scale;
    offsetX = 0;
    offsetY = Math.max(0, (safeVpH - renderedHeight) / 2);
    hasLetterbox = true;
    letterboxHeight = offsetY;
    isUltraWide = false;
  }

  const bounds: StageBounds = {
    xMin: 0,
    xMax: logicalWidth,
    yMin: 0,
    yMax: logicalHeight,
    width: logicalWidth,
    height: logicalHeight,
    minX: 0,
    maxX: logicalWidth,
    minY: 0,
    maxY: logicalHeight,
  };

  // Vùng đi bộ của đám đông trên quảng trường (chiếm 55-60% phía dưới)
  const crowdYMin = Math.max(180, Math.round(logicalHeight * 0.42));
  const crowdYMax = Math.round(logicalHeight - 45);
  const crowdBounds: StageBounds = {
    xMin: 40,
    xMax: logicalWidth - 40,
    yMin: crowdYMin,
    yMax: crowdYMax,
    width: Math.max(0, logicalWidth - 80),
    height: Math.max(0, crowdYMax - crowdYMin),
    minX: 40,
    maxX: logicalWidth - 40,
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
  private _pixiApp: any = null;
  private _resizeObserver: ResizeObserver | null = null;

  public get pixiApp(): any {
    return this._pixiApp;
  }
  private _resizeListeners: Set<(layout: StageLayout) => void> = new Set();
  private _keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private _fullscreenHandler: (() => void) | null = null;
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
  public getActorScale(settingOrConfig?: ActorScaleSetting | Config | any): number {
    let setting: ActorScaleSetting = 'lon';

    if (typeof settingOrConfig === 'string' && settingOrConfig in ACTOR_SCALE_VALUES) {
      setting = settingOrConfig as ActorScaleSetting;
    } else if (settingOrConfig && typeof settingOrConfig === 'object') {
      if ('actorScale' in settingOrConfig && settingOrConfig.actorScale in ACTOR_SCALE_VALUES) {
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
  public getActorMetrics(settingOrConfig?: ActorScaleSetting | Config | any): ActorScaleMetrics {
    let setting: ActorScaleSetting = 'lon';

    if (typeof settingOrConfig === 'string' && settingOrConfig in ACTOR_SCALE_VALUES) {
      setting = settingOrConfig as ActorScaleSetting;
    } else if (settingOrConfig && typeof settingOrConfig === 'object' && 'actorScale' in settingOrConfig) {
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
        const elem = this._container || document.documentElement;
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
  public attach(container: HTMLElement, pixiApp?: any): void {
    this._container = container;
    this._pixiApp = pixiApp;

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
        const isFs = Boolean(document.fullscreenElement);
        if (isFs !== this._isPresentation) {
          this._isPresentation = isFs;
          this.applyPresentationStyles(isFs);
          this.updateLayout(true);
        }
      };
      document.addEventListener('fullscreenchange', this._fullscreenHandler);

      // Lắng nghe phím P và F11
      this._keydownHandler = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        const isInput =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);

        if (isInput) return;

        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this.togglePresentation();
        }
      };
      window.addEventListener('keydown', this._keydownHandler);
    }

    // Cập nhật bố cục ngay lần đầu
    this.updateLayout(true);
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
        document.removeEventListener('fullscreenchange', this._fullscreenHandler);
        this._fullscreenHandler = null;
      }
    }
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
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
      vpW = this._container.clientWidth || this._container.offsetWidth || window.innerWidth;
      vpH = this._container.clientHeight || this._container.offsetHeight || window.innerHeight;
    } else if (typeof window !== 'undefined') {
      vpW = window.innerWidth;
      vpH = window.innerHeight;
    }

    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const newLayout = calculateStageLayout(vpW, vpH, {
      isPresentation: this._isPresentation,
      dpr,
    });

    this._layout = newLayout;

    // Áp dụng viền hồng app và định vị canvas nếu có container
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
        background-color: ${STAGE_COLORS.pinkLight} !important;
        box-sizing: border-box;
      }
      body.presentation-mode {
        overflow: hidden !important;
        background-color: ${STAGE_COLORS.pinkLight} !important;
      }
      body.presentation-mode .stage-container {
        width: 100vw !important;
        height: 100vh !important;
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

  private applyContainerLayout(layout: StageLayout): void {
    if (!this._container) return;

    // Thiết lập màu nền viền hồng cho container (TUYỆT ĐỐI KHÔNG viền đen)
    this._container.style.backgroundColor = STAGE_COLORS.pinkLight;
    this._container.classList.add('stage-pink-frame');

    const canvas = this._container.querySelector('canvas') as HTMLCanvasElement | null;
    if (canvas) {
      // Co giãn và định vị canvas căn giữa khung nhìn
      canvas.style.display = 'block';
      canvas.style.margin = '0 auto';

      if (layout.hasLetterbox) {
        canvas.style.marginTop = `${layout.offsetY}px`;
        canvas.style.marginBottom = `${layout.offsetY}px`;
      } else {
        canvas.style.marginTop = '0px';
        canvas.style.marginBottom = '0px';
      }

      if (layout.hasPillarbox) {
        canvas.style.marginLeft = `${layout.offsetX}px`;
        canvas.style.marginRight = `${layout.offsetX}px`;
      } else {
        canvas.style.marginLeft = 'auto';
        canvas.style.marginRight = 'auto';
      }
    }
  }
}

// Singleton duy nhất cho toàn bộ hệ thống
export const stage = new StageManager();
