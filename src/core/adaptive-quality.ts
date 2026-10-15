import { store } from './store';
import { globalEventBus } from './event-bus';

export interface AdaptiveQualityConfig {
  fpsThreshold: number; // Ngưỡng FPS cảnh báo (mặc định 45)
  durationSeconds: number; // Thời gian duy trì dưới ngưỡng trước khi hạ chất lượng (mặc định 2s)
}

export class AdaptiveQualityController {
  private lowFpsStartTime: number | null = null;
  private userManuallyToggled: boolean = false;
  private hasAutoDowngraded: boolean = false;
  private readonly threshold: number;
  private readonly durationMs: number;

  constructor(opts?: Partial<AdaptiveQualityConfig>) {
    this.threshold = opts?.fpsThreshold ?? 45;
    this.durationMs = (opts?.durationSeconds ?? 2) * 1000;

    // Lắng nghe khi người dùng chủ động đổi cài đặt để không ép ghi đè
    globalEventBus.on('config:updated', (payload) => {
      const q = payload.config.qualityLevel;
      if (q === 'auto') {
        // Reset cờ người dùng nếu họ chủ động bật lại chế độ Tự động
        if (this.userManuallyToggled && !payload.config.reducedEffects) {
          this.userManuallyToggled = false;
          this.hasAutoDowngraded = false;
        }
      } else if (q === 'cao' || q === 'vua') {
        this.userManuallyToggled = true;
      } else if (q === 'thap') {
        this.userManuallyToggled = true;
      }

      if (this.hasAutoDowngraded && !payload.config.reducedEffects) {
        this.userManuallyToggled = true;
      }
    });
  }

  /**
   * Cập nhật chỉ số FPS tức thời từ ticker
   * @param fps Giá trị FPS hiện tại
   * @param isTabVisible Tab trình duyệt có đang hoạt động không (document.hidden === false)
   */
  public reportFPS(fps: number, isTabVisible: boolean = true): { triggered: boolean; message?: string } {
    // Không đo khi tab bị ẩn hoặc người dùng đã cố ý chọn chế độ cố định
    if (!isTabVisible || this.userManuallyToggled) {
      this.lowFpsStartTime = null;
      return { triggered: false };
    }

    const currentConfig = store.getState().config;
    // Chỉ tự động hạ khi ở chế độ 'auto' (hoặc chưa bật reducedEffects)
    if (currentConfig.qualityLevel && currentConfig.qualityLevel !== 'auto') {
      this.lowFpsStartTime = null;
      return { triggered: false };
    }
    if (currentConfig.reducedEffects) {
      this.lowFpsStartTime = null;
      return { triggered: false };
    }

    const now = performance.now();

    if (fps < this.threshold && fps > 5) {
      if (this.lowFpsStartTime === null) {
        this.lowFpsStartTime = now;
      } else if (now - this.lowFpsStartTime >= this.durationMs) {
        // Đã dưới ngưỡng 45 FPS liên tục trong 2 giây
        this.hasAutoDowngraded = true;
        this.lowFpsStartTime = null;

        store.updateConfig({ reducedEffects: true });

        const message = '⚡ Đã tự động kích hoạt chế độ "Giảm hiệu ứng" để duy trì mượt mà (≥ 55 FPS). Bạn có thể bật lại trong Cài đặt.';
        return { triggered: true, message };
      }
    } else {
      this.lowFpsStartTime = null;
    }

    return { triggered: false };
  }

  public reset(): void {
    this.lowFpsStartTime = null;
    this.userManuallyToggled = false;
    this.hasAutoDowngraded = false;
  }
}

export const adaptiveQuality = new AdaptiveQualityController();
