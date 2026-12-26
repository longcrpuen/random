import { store } from './store';
import { globalEventBus } from './event-bus';
import { getDetectedRefreshRate, observeMeasuredFps } from './display-refresh-rate';
import type { Config, QualityLevel } from './types';

/**
 * 4Y-01: Ngưỡng FPS Tự Động Chọn Đồ Họa (Auto Quality Threshold >= 60 FPS)
 * AUDIT-39: AdaptiveQualityController sử dụng getEffectiveDowngradeFpsThreshold(targetHz) kèm hysteresis
 * để màn hình 60Hz mượt (58.5-60 FPS) không bị tụt nhầm xuống 'thap' sau 4.5s.
 */
export const AUTO_QUALITY_MIN_FPS = 60;

export function getEffectiveDowngradeFpsThreshold(targetHz: number = getDetectedRefreshRate()): number {
  const safeHz = Number.isFinite(targetHz) && targetHz > 0 ? targetHz : 60;
  if (safeHz <= 60) {
    return Math.min(54, safeHz * 0.85);
  }
  return Math.round(Math.min(safeHz * 0.85, 115));
}

export type GraphicsQualityTier = 'high' | 'medium' | 'low';

export class AutoQualityGovernor {
  private currentTier: GraphicsQualityTier = 'high';
  private below60StreakCount = 0;
  private lastStepDownTimeMs = 0;

  public evaluateFpsWindow(
    smoothedFps: number,
    isAutoMode: boolean,
    nowMs = performance.now(),
    onStepDown?: (nextTier: GraphicsQualityTier) => void
  ): GraphicsQualityTier {
    if (!isAutoMode) return this.currentTier;
    if (typeof document !== 'undefined' && document.hidden) return this.currentTier;

    // [4Y-01 FIX]: Nếu FPS trung bình nhỏ hơn 60 FPS (ngưỡng an toàn 59.5 FPS):
    if (smoothedFps < 59.5) {
      this.below60StreakCount += 1;
      // Nếu tụt dưới 60 FPS liên tiếp trong 2 cửa sổ đo (~1.5s) và cách lần hạ trước >= 2s:
      if (this.below60StreakCount >= 2 && nowMs - this.lastStepDownTimeMs >= 2000) {
        this.below60StreakCount = 0;
        this.lastStepDownTimeMs = nowMs;
        if (this.currentTier === 'high') {
          this.currentTier = 'medium';
          onStepDown?.('medium');
        } else if (this.currentTier === 'medium') {
          this.currentTier = 'low';
          onStepDown?.('low');
        }
      }
    } else {
      // Đạt >= 60 FPS -> Phù hợp với mức đồ họa hiện tại, reset bộ đếm cảnh báo:
      this.below60StreakCount = 0;
    }

    return this.currentTier;
  }

  public reset(): void {
    this.currentTier = 'high';
    this.below60StreakCount = 0;
    this.lastStepDownTimeMs = 0;
  }

  public getCurrentTier(): GraphicsQualityTier {
    return this.currentTier;
  }

  public setCurrentTier(tier: GraphicsQualityTier): void {
    this.currentTier = tier;
  }
}

export const qualityGovernor = new AutoQualityGovernor();

export interface AdaptiveQualityConfig {
  fpsThreshold: number; // Ngưỡng FPS cảnh báo (mặc định 60 theo 4Y-01)
  durationSeconds: number; // Thời gian duy trì dưới ngưỡng trước khi hạ chất lượng (mặc định 1.5s - 2s)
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
  private userManuallyToggled: boolean = false;
  private hasAutoDowngraded: boolean = false;
  private autoEffectiveLevel: 'toi_da' | 'cao' | 'vua' | 'thap' = 'toi_da'; // Mặc định tự động hướng lên Tối đa
  private lastQualityLevel: string | undefined;
  private lastReducedEffects: boolean | undefined;
  private readonly customThreshold?: number;
  private readonly durationMs: number;

  public get userLockedQuality(): boolean {
    return this.userManuallyToggled;
  }

  public set userLockedQuality(val: boolean) {
    this.userManuallyToggled = val;
  }

  constructor(opts?: Partial<AdaptiveQualityConfig>) {
    this.customThreshold = opts?.fpsThreshold;
    this.durationMs = (opts?.durationSeconds ?? 1.5) * 1000;
    const initCfg = store.getState()?.config as (Config & { quality?: string }) | undefined;
    this.lastQualityLevel = initCfg?.qualityLevel ?? initCfg?.quality;
    this.lastReducedEffects = initCfg?.reducedEffects;

    // Lắng nghe khi người dùng chủ động đổi cài đặt chất lượng để không ép ghi đè (AUDIT-30: bỏ qua khi chỉ đổi âm lượng/mùa)
    globalEventBus.on('config:updated', (payload) => {
      const cfg = payload.config as Config & { quality?: string };
      const q = cfg.qualityLevel ?? cfg.quality;
      const red = payload.config.reducedEffects;
      const qualityChanged = q !== this.lastQualityLevel;
      const reducedChanged = red !== this.lastReducedEffects;
      this.lastQualityLevel = q;
      this.lastReducedEffects = red;

      if (!qualityChanged && !reducedChanged) {
        return;
      }

      if (qualityChanged) {
        if (q === 'auto') {
          if (this.userManuallyToggled && !red) {
            this.userManuallyToggled = false;
            this.hasAutoDowngraded = false;
          }
        } else if (q === 'toi_da' || q === 'cao' || q === 'vua' || q === 'thap') {
          this.userManuallyToggled = true;
        }
      }

      if (reducedChanged && this.hasAutoDowngraded && !red && q !== 'thap') {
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
      return { triggered: false };
    }

    const currentConfig = store.getState().config;
    // Chỉ tự động điều chỉnh khi ở chế độ 'auto'
    if (currentConfig.qualityLevel && currentConfig.qualityLevel !== 'auto') {
      this.lowFpsStartTime = null;
      return { triggered: false };
    }

    const now = performance.now();
    if (fps > 5) {
      observeMeasuredFps(fps);
    }
    const effectiveThreshold = this.customThreshold ?? getEffectiveDowngradeFpsThreshold();
    const recoveryThreshold = effectiveThreshold + 2.5; // Hysteresis band (+2.5 FPS)

    // 1. Hạ chất lượng khi FPS tụt liên tục dưới ngưỡng kèm hysteresis
    if (fps < effectiveThreshold && fps > 5) {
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
    } else if (fps >= recoveryThreshold || fps <= 5) {
      this.lowFpsStartTime = null;
    }

    return { triggered: false };
  }

  public reset(): void {
    this.lowFpsStartTime = null;
    this.userManuallyToggled = false;
    this.hasAutoDowngraded = false;
    this.autoEffectiveLevel = 'toi_da';
  }
}

export const adaptiveQuality = new AdaptiveQualityController();
