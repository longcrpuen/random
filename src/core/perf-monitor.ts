import { perfStats, PerfStatsTracker, type PerfStatsSnapshot } from './perf-stats';
import {
  AUTO_QUALITY_MIN_FPS,
  AutoQualityGovernor,
  qualityGovernor,
  type GraphicsQualityTier,
} from './adaptive-quality';

/**
 * 4S-03 & 4Y-01: PerfMonitor tương thích kiến trúc giám sát hiệu năng FPS cao (144Hz+) và QualityGovernor (>= 60 FPS)
 */
export class PerfMonitor {
  public static getInstance(): PerfStatsTracker {
    return perfStats;
  }
}

export {
  perfStats,
  PerfStatsTracker,
  AUTO_QUALITY_MIN_FPS,
  AutoQualityGovernor,
  qualityGovernor,
};
export type { PerfStatsSnapshot, GraphicsQualityTier };
export const perfMonitor = perfStats;
export const QualityGovernor = AutoQualityGovernor;
