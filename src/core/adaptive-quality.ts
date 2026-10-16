import { store } from './store';
import { globalEventBus } from './event-bus';
import type { QualityLevel } from './types';

export interface AdaptiveQualityConfig {
  fpsThreshold: number; // Ngưỡng FPS cảnh báo (mặc định 45)
  durationSeconds: number; // Thời gian duy trì dưới ngưỡng trước khi hạ chất lượng (mặc định 2s)
}

export interface QualityProfile {
  level: QualityLevel;
  maxDpr: number;
  antialias: boolean;
  sakuraPetalsCount: number;
  reducedEffects: boolean;
  title: string;
}

export const QUALITY_PROFILES: Record<'toi_da' | 'cao' | 'vua' | 'thap', QualityProfile> = {
  toi_da: {
    level: 'toi_da',
    maxDpr: 2.0,
    antialias: true,
    sakuraPetalsCount: 80,
    reducedEffects: false,
    title: 'Tối đa',
  },
  cao: {
    level: 'cao',
    maxDpr: 1.5,
    antialias: false,
    sakuraPetalsCount: 50,
    reducedEffects: false,
    title: 'Cao',
  },
  vua: {
    level: 'vua',
    maxDpr: 1.25,
    antialias: false,
    sakuraPetalsCount: 30,
    reducedEffects: false,
    title: 'Vừa',
  },
  thap: {
    level: 'thap',
    maxDpr: 1.0,
    antialias: false,
    sakuraPetalsCount: 12,
    reducedEffects: true,
    title: 'Thấp',
  },
};

export class AdaptiveQualityController {
  private lowFpsStartTime: number | null = null;
  private highFpsStartTime: number | null = null;
  private userManuallyToggled: boolean = false;
  private hasAutoDowngraded: boolean = false;
  private autoEffectiveLevel: 'toi_da' | 'cao' | 'vua' | 'thap' = 'toi_da'; // Mặc định tự động hướng lên Tối đa
  private readonly threshold: number;
  private readonly durationMs: number;

  constructor(opts?: Partial<AdaptiveQualityConfig>) {
    this.threshold = opts?.fpsThreshold ?? 45;
    this.durationMs = (opts?.durationSeconds ?? 2) * 1000;

    // Lắng nghe khi người dùng chủ động đổi cài đặt để không ép ghi đè
    globalEventBus.on('config:updated', (payload) => {
      const q = payload.config.qualityLevel;
      if (q === 'auto') {
        if (this.userManuallyToggled && !payload.config.reducedEffects) {
          this.userManuallyToggled = false;
          this.hasAutoDowngraded = false;
        }
      } else if (q === 'toi_da' || q === 'cao' || q === 'vua' || q === 'thap') {
        this.userManuallyToggled = true;
      }

      if (this.hasAutoDowngraded && !payload.config.reducedEffects && q !== 'thap') {
        this.userManuallyToggled = true;
      }
    });
  }

  public getAutoEffectiveLevel(): 'toi_da' | 'cao' | 'vua' | 'thap' {
    return this.autoEffectiveLevel;
  }

  public setAutoEffectiveLevelForTesting(level: 'toi_da' | 'cao' | 'vua' | 'thap'): void {
    this.autoEffectiveLevel = level;
  }

  /**
   * Cập nhật chỉ số FPS tức thời từ ticker
   * @param fps Giá trị FPS hiện tại
   * @param isTabVisible Tab trình duyệt có đang hoạt động không (document.hidden === false)
   */
  public reportFPS(fps: number, isTabVisible: boolean = true): { triggered: boolean; message?: string } {
    if (!isTabVisible || this.userManuallyToggled) {
      this.lowFpsStartTime = null;
      this.highFpsStartTime = null;
      return { triggered: false };
    }

    const currentConfig = store.getState().config;
    // Chỉ tự động điều chỉnh khi ở chế độ 'auto'
    if (currentConfig.qualityLevel && currentConfig.qualityLevel !== 'auto') {
      this.lowFpsStartTime = null;
      this.highFpsStartTime = null;
      return { triggered: false };
    }

    const now = performance.now();

    // 1. Hạ chất lượng khi FPS tụt liên tục dưới ngưỡng (< 45 FPS trong 2 giây)
    if (fps < this.threshold && fps > 5) {
      this.highFpsStartTime = null;
      if (this.lowFpsStartTime === null) {
        this.lowFpsStartTime = now;
      } else if (now - this.lowFpsStartTime >= this.durationMs) {
        this.lowFpsStartTime = null;
        this.hasAutoDowngraded = true;

        if (this.autoEffectiveLevel === 'toi_da') {
          this.autoEffectiveLevel = 'cao';
          globalEventBus.emit('quality:adaptive-changed', { level: 'cao' });
          return {
            triggered: true,
            message: '⚡ Đã tự động chuyển đồ họa sang mức "Cao" để giữ 60-120 FPS mượt mà.',
          };
        } else if (this.autoEffectiveLevel === 'cao') {
          this.autoEffectiveLevel = 'vua';
          globalEventBus.emit('quality:adaptive-changed', { level: 'vua' });
          return {
            triggered: true,
            message: '⚡ Đã tự động chuyển đồ họa sang mức "Vừa" để tối ưu hiệu năng ổn định.',
          };
        } else if (this.autoEffectiveLevel === 'vua') {
          this.autoEffectiveLevel = 'thap';
          store.updateConfig({ reducedEffects: true });
          globalEventBus.emit('quality:adaptive-changed', { level: 'thap' });
          return {
            triggered: true,
            message: '⚡ Đã tự động kích hoạt mức "Thấp" (Giảm hiệu ứng) để duy trì mượt mà (≥ 55 FPS).',
          };
        }
      }
    } else {
      this.lowFpsStartTime = null;
    }

    return { triggered: false };
  }

  public reset(): void {
    this.lowFpsStartTime = null;
    this.highFpsStartTime = null;
    this.userManuallyToggled = false;
    this.hasAutoDowngraded = false;
    this.autoEffectiveLevel = 'toi_da';
  }
}

export const adaptiveQuality = new AdaptiveQualityController();
