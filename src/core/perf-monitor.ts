import { perfStats, PerfStatsTracker, type PerfStatsSnapshot } from './perf-stats';

/**
 * 4S-03: PerfMonitor tương thích kiến trúc giám sát hiệu năng FPS cao (144Hz+)
 */
export class PerfMonitor {
  public static getInstance(): PerfStatsTracker {
    return perfStats;
  }
}

export { perfStats, PerfStatsTracker };
export type { PerfStatsSnapshot };
export const perfMonitor = perfStats;
