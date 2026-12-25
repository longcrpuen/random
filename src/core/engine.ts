import type { Person, Config, PickResult, PickModeContext, PickMode, EngineMetrics } from './types';
import { isEligible, pickRandomPersons } from './rng';
import { globalEventBus } from './event-bus';
import { store } from './store';
import { getQuip } from './quips';
import { DEFAULT_MODE_WEIGHTS, getModeWeight, isModeDisabled, isModeEnabled } from './config';
import { getActiveTimelineCount, getActiveTweensCount, stopAllTimelines } from './choreo';
import { modeRegistry } from '../modes/registry';
import { showSurpriseRoulette } from '../ui/surprise-roulette';
import { audio } from '../audio/api';
import { ModeShuffleBag } from './shuffle-bag';

export interface ModePickStat {
  id: string;
  name: string;
  weight: number;
  expectedPct: number;
  actualCount: number;
  actualPct: number;
  diffPct: number;
}

export interface SessionPickStats {
  totalPicks: number;
  stats: ModePickStat[];
}

export {
  NO_ELIGIBLE,
  type NoEligibleCode,
  NO_MODE_ENABLED,
  type NoModeEnabledCode,
  NoEligibleError,
  NoModeEnabledError,
} from './errors';
import {
  NO_ELIGIBLE,
  NO_MODE_ENABLED,
  NoEligibleError,
  NoModeEnabledError,
} from './errors';

export interface EnginePickSuccess {
  status: 'SUCCESS';
  chosen: readonly Person[];
}

export interface EnginePickNoEligible {
  status: typeof NO_ELIGIBLE;
  chosen: readonly [];
}

export type EnginePickResult = EnginePickSuccess | EnginePickNoEligible;

export interface RequestRoundOptions {
  container?: HTMLElement;
  customRunner?: (ctx: PickModeContext, chosen: Person[]) => Promise<void>;
  budgetMs?: number;
  skipSurpriseIntro?: boolean;
}

let preActionHook: ((chosen: readonly Person[]) => Promise<void>) | null = null;

/**
 * Đăng ký hook tiền xử lý trước khi mode bắt đầu hoạt cảnh (Mốc A3)
 */
export function registerPreActionHook(fn: ((chosen: readonly Person[]) => Promise<void>) | null): void {
  preActionHook = fn;
}

/**
 * Tính toán ngân sách thời gian tối đa (ms) cho lượt bốc tùy theo số người N:
 * 4R-05: Đồng bộ trần ngân sách <= 90.000ms (kẹp chuẩn 22.000ms cho calculateModeBudget theo CONTRACTS)
 */
export function calculateModeBudget(n: number): number {
  const count = typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
  const raw = 4500 + count * 850;
  return Math.min(22000, Math.max(4500, raw));
}

/**
 * Ngưỡng kiểm tra "không tiến triển" (Stall Timeout Threshold) — Phase 3g Mục 1.2 & Phase 4.P
 * Bộ đếm reset mỗi khi có nhãn choreo / sự kiện bus / reportProgress; ngưỡng 25 giây (25000ms).
 */
export const NO_PROGRESS_THRESHOLD_MS = 25000;

/**
 * Trần cứng thời gian tối đa (ms) = ước lượng x 3.
 * 4P-04: Đảm bảo tối thiểu 120.000ms (120s), KHÔNG BAO GIỜ kích hoạt trong lượt bình thường.
 */
export function calculateHardCeiling(n: number): number {
  const count = typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
  const estimated = 6500 + count * 1000;
  return Math.max(120000, estimated * 3);
}

export type CleanupHandler = (reason: string) => void;
let cleanupHandler: CleanupHandler | null = null;

export function registerCleanupHandler(handler: CleanupHandler | null): void {
  cleanupHandler = handler;
}

export interface DebugWarningEntry {
  timestamp: number;
  message: string;
  round?: number;
}
const debugWarnings: DebugWarningEntry[] = [];

export function logDebugWarning(message: string, round?: number): void {
  const entry: DebugWarningEntry = { timestamp: Date.now(), message, round };
  debugWarnings.push(entry);
  if (debugWarnings.length > 50) {
    debugWarnings.shift();
  }
  globalEventBus.emit('debug:warning', entry);
}

export function getDebugWarnings(): DebugWarningEntry[] {
  return [...debugWarnings];
}

export function clearDebugWarnings(): void {
  debugWarnings.length = 0;
}

export type MetricsProvider = () => { registeredActors?: number; speechActiveCount?: number };
let metricsProvider: MetricsProvider | null = null;

export function registerMetricsProvider(provider: MetricsProvider): void {
  metricsProvider = provider;
}

/**
 * Lấy chỉ số metrics giám sát rò rỉ (leak tracking):
 * - activeTickers: timelines/tickers đang chạy
 * - activeTweens: tweens đang thực thi
 * - activeListeners: listeners đang đăng ký trên globalEventBus
 * - registeredActors: số lượng diễn viên
 * - speechActiveCount: số lượng thoại đang hoạt động
 */
export function getEngineMetrics(): EngineMetrics {
  const custom = metricsProvider ? metricsProvider() : {};
  return {
    activeTickers: getActiveTimelineCount(),
    activeTweens: getActiveTweensCount(),
    activeListeners: globalEventBus.getActiveListenerCount(),
    registeredActors: custom.registeredActors ?? 0,
    speechActiveCount: custom.speechActiveCount ?? 0,
  };
}

/**
 * Xác định trạng thái hiển thị của nhân vật trong khung cảnh:
 * - 'active': Người chơi hợp lệ (còn sống, weight > 0), có tên và có thể bị bốc.
 * - 'passerby': Người qua đường KHÔNG tên (dành cho người có hệ số weight = 0 khi bật showZeroWeightInScene).
 * - 'hidden': Bị ẩn hoàn toàn khỏi cảnh (người đã bị loại hoặc người hệ số 0 khi tắt showZeroWeightInScene).
 */
export function scenePresence(
  person: Person,
  config: Config
): 'active' | 'passerby' | 'hidden' {
  if (!person || !person.alive) {
    return 'hidden';
  }
  if (typeof person.weight === 'number' && person.weight > 0) {
    return 'active';
  }
  return config.showZeroWeightInScene ? 'passerby' : 'hidden';
}

/**
 * Kiểm tra xác nhận nhân vật mục tiêu có nằm trong danh sách chosen hay không.
 * CHỈ chạy ở môi trường phát triển (development / test) nhằm hỗ trợ phát hiện lỗi tác động sai người.
 * Trong môi trường production hàm sẽ tự động bỏ qua (no-op).
 */
export function assertTargetIsChosen(
  personId: string,
  chosen: readonly Person[] | readonly string[]
): void {
  const isDev =
    (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') ||
    (typeof import.meta !== 'undefined' && Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV));

  if (!isDev) return;

  const found = chosen.some((item) =>
    typeof item === 'string' ? item === personId : item.id === personId
  );

  if (!found) {
    const errorMsg = `[assertTargetIsChosen] Nhân vật ID "${personId}" không nằm trong danh sách người được chọn (chosen)!`;
    console.error(errorMsg, { personId, chosen });
    throw new Error(errorMsg);
  }
}

/**
 * Tạo context chuẩn cho PickMode, tự động kèm ctx.chosenIds bất biến
 */
export function createPickModeContext(
  config: Config,
  round: number,
  chosen: readonly Person[],
  container?: HTMLElement,
  reportProgress?: (phase: string, progress: number) => void
): PickModeContext {
  const chosenIds = Object.freeze(chosen.map((p) => p.id));
  return {
    container,
    config,
    round,
    chosenIds,
    reportProgress,
  };
}

/**
 * Engine điều phối luồng bốc thăm và quản lý vòng đời lượt bốc
 */
export class Engine {
  private static registeredModes: Map<string, PickMode> = new Map();
  private static lastPickedModeId: string | null = null;
  private static containerElement: HTMLElement | undefined = undefined;
  private static shuffleBag = new ModeShuffleBag();
  private static sessionModePicks: Record<string, number> = {};
  private static activeAbortTrigger: ((reason: string) => void) | null = null;

  public static abortActiveRound(reason: string = 'USER_SKIP'): boolean {
    if (!this.activeAbortTrigger) return false;
    const trigger = this.activeAbortTrigger;
    this.activeAbortTrigger = null;
    trigger(reason);
    return true;
  }

  public static recordModePick(modeId: string): void {
    this.sessionModePicks[modeId] = (this.sessionModePicks[modeId] || 0) + 1;
  }

  public static getSessionPickStats(modeWeights?: Record<string, number>): SessionPickStats {
    const weights = modeWeights || store.getState().config.modeWeights || {};
    const knownModeIds = new Set<string>([
      ...Object.keys(DEFAULT_MODE_WEIGHTS),
      ...Object.keys(weights),
      ...Object.keys(this.sessionModePicks),
      ...this.getAllModes().filter((m) => m.id !== 'placeholder').map((m) => m.id),
    ]);

    let totalPicks = 0;
    for (const count of Object.values(this.sessionModePicks)) {
      totalPicks += count;
    }

    const totalWeight = Array.from(knownModeIds).reduce((sum, id) => sum + getModeWeight(id, weights), 0);

    const stats: ModePickStat[] = Array.from(knownModeIds).map((id) => {
      const mode = this.getMode(id);
      const name = mode?.name || id;
      const w = getModeWeight(id, weights);
      const expectedPct = totalWeight > 0 ? (w / totalWeight) * 100 : 0;
      const actualCount = this.sessionModePicks[id] || 0;
      const actualPct = totalPicks > 0 ? (actualCount / totalPicks) * 100 : 0;
      const diffPct = actualPct - expectedPct;

      return {
        id,
        name,
        weight: w,
        expectedPct,
        actualCount,
        actualPct,
        diffPct,
      };
    });

    return { totalPicks, stats };
  }

  public static resetSessionPickStats(): void {
    this.sessionModePicks = {};
  }

  public static isEligible(person: Person): boolean {
    return isEligible(person);
  }

  public static scenePresence(person: Person, config: Config): 'active' | 'passerby' | 'hidden' {
    return scenePresence(person, config);
  }

  public static getEligiblePool(pool: readonly Person[]): Person[] {
    return pool.filter(isEligible);
  }

  public static setContainer(container?: HTMLElement): void {
    this.containerElement = container;
  }

  public static registerMode(mode: PickMode): void {
    this.registeredModes.set(mode.id, mode);
  }

  public static getMode(id: string): PickMode | undefined {
    return this.registeredModes.get(id) || modeRegistry.get(id);
  }

  public static getAllModes(): PickMode[] {
    const map = new Map<string, PickMode>();
    for (const m of modeRegistry.getAll()) {
      map.set(m.id, m);
    }
    for (const m of this.registeredModes.values()) {
      map.set(m.id, m);
    }
    return Array.from(map.values());
  }

  public static getLastPickedModeId(): string | null {
    return this.lastPickedModeId;
  }

  public static setLastPickedModeId(id: string | null): void {
    this.lastPickedModeId = id;
  }

  public static resetHistory(): void {
    this.lastPickedModeId = null;
    this.shuffleBag.reset();
  }

  public static isModeDisabled(modeId: string, modeWeights?: Record<string, number>): boolean {
    return isModeDisabled(modeId, modeWeights);
  }

  public static isModeEnabled(modeId: string, modeWeights?: Record<string, number>): boolean {
    return isModeEnabled(modeId, modeWeights);
  }

  public static hasAnyModeEnabled(modes?: PickMode[], modeWeights?: Record<string, number>): boolean {
    const list = modes && modes.length > 0 ? modes : this.getAllModes();
    return list.some((m) => isModeEnabled(m.id, modeWeights));
  }

  public static modeBudget(n: number): number {
    return calculateModeBudget(n);
  }

  public modeBudget(n: number): number {
    return Engine.modeBudget(n);
  }

  public static registerCleanupHandler(handler: CleanupHandler | null): void {
    registerCleanupHandler(handler);
  }

  public static get cleanupHandler(): CleanupHandler | null {
    return cleanupHandler;
  }

  public static logDebugWarning(message: string, round?: number): void {
    logDebugWarning(message, round);
  }

  public static getDebugWarnings(): DebugWarningEntry[] {
    return getDebugWarnings();
  }

  public static clearDebugWarnings(): void {
    clearDebugWarnings();
  }

  public static get metrics(): EngineMetrics {
    return getEngineMetrics();
  }

  public static getMetrics(): EngineMetrics {
    return getEngineMetrics();
  }

  public get metrics(): EngineMetrics {
    return getEngineMetrics();
  }

  public getMetrics(): EngineMetrics {
    return getEngineMetrics();
  }

  /**
   * Chọn chế độ bốc thăm cho lượt hiện tại:
   * - Nếu selectionId là một ID cụ thể: kiểm tra nếu đang bị tắt (weight = 0) -> ném NoModeEnabledError; nếu bật -> trả về mode đó.
   * - Nếu là 'surprise': chọn ngẫu nhiên theo modeWeights.
   *   + Mode có hệ số = 0 TUYỆT ĐỐI không bao giờ được chọn!
   *   + Quy tắc "không lặp liền mode" được duy trì NHƯNG chỉ khi còn >= 2 mode có hệ số > 0.
   *   + Nếu tất cả mode có hệ số = 0 -> ném NoModeEnabledError (NO_MODE_ENABLED).
   */
  public static selectMode(
    modes: PickMode[],
    selectionId: string = 'surprise',
    modeWeights: Record<string, number> = {},
    lastModeId?: string | null
  ): PickMode {
    if (modes.length === 0) {
      throw new NoModeEnabledError('Chưa có chế độ bốc thăm nào được đăng ký trong hệ thống!');
    }

    const officialModes = modes.filter((m) => m.id !== 'placeholder');
    const pool = officialModes.length > 0 ? officialModes : modes;

    if (selectionId !== 'surprise') {
      const specific = pool.find((m) => m.id === selectionId) || modes.find((m) => m.id === selectionId);
      if (!specific) {
        throw new Error(`Không tìm thấy chế độ với ID "${selectionId}"`);
      }
      if (isModeDisabled(specific.id, modeWeights)) {
        throw new NoModeEnabledError(`Chế độ "${specific.name}" đang bị tắt (hệ số = 0)!`);
      }
      this.lastPickedModeId = specific.id;
      return specific;
    }

    // Chọn Bất ngờ (surprise) qua Giỏ xáo (Shuffle Bag)
    // Đảm bảo vừa không lặp liền khi >= 2 mode bật, vừa duy trì 100% tỉ lệ kỳ vọng theo hệ số
    const effectiveLastModeId = lastModeId !== undefined ? lastModeId : this.lastPickedModeId;
    const chosenMode = this.shuffleBag.draw(pool, modeWeights, effectiveLastModeId);

    this.lastPickedModeId = chosenMode.id;
    return chosenMode;
  }

  /**
   * Bốc thăm có trọng số:
   * - Nếu không còn ai hợp lệ (alive và weight > 0), trả về status: 'NO_ELIGIBLE'
   * - Ngược lại, trả về status: 'SUCCESS' kèm danh sách chosen bất biến (frozen)
   */
  public static pick(
    pool: readonly Person[],
    requestedCount: number
  ): EnginePickResult {
    const eligible = this.getEligiblePool(pool);
    if (eligible.length === 0 || requestedCount <= 0) {
      return { status: NO_ELIGIBLE, chosen: Object.freeze([]) as unknown as [] };
    }

    const countToPick = Math.min(Math.floor(requestedCount), eligible.length);
    const state = store.getState();
    const conditionOptions = {
      conditionMode: state?.config?.pickConditionMode,
      customMinMale: state?.config?.customMinMale,
      customMinFemale: state?.config?.customMinFemale,
    };
    const chosen = pickRandomPersons(eligible, countToPick, conditionOptions);

    if (chosen.length === 0) {
      return { status: NO_ELIGIBLE, chosen: Object.freeze([]) as unknown as [] };
    }

    return {
      status: 'SUCCESS',
      chosen: Object.freeze(chosen),
    };
  }

  /**
   * Bốc thăm hoặc ném NoEligibleError nếu không có ai hợp lệ
   */
  public static pickOrThrow(
    pool: readonly Person[],
    requestedCount: number
  ): readonly Person[] {
    const res = this.pick(pool, requestedCount);
    if (res.status === NO_ELIGIBLE) {
      throw new NoEligibleError();
    }
    return res.chosen;
  }

  /**
   * CỔNG BẮT ĐẦU LƯỢT DUY NHẤT: engine.requestRound()
   * Trình tự bắt buộc:
   * 1. Đóng popup kết quả cũ nếu có (phát sự kiện 'modal:result:close').
   * 2. Re-entrancy Guard: Nếu isRunning === true -> lập tức bỏ qua (return null).
   * 3. Kiểm tra ứng viên hợp lệ -> Nếu không còn ai hợp lệ -> phát cảnh báo NO_ELIGIBLE & ném NoEligibleError.
   * 4. Kiểm tra chế độ hợp lệ -> Nếu tất cả mode có trọng số 0 -> phát cảnh báo NO_MODE_ENABLED & ném NoModeEnabledError.
   * 5. Chốt danh sách chosen theo thuật toán Crypto RNG.
   * 6. Chọn mode theo modeWeights (nếu mode là 'surprise').
   * 7. Kích hoạt mode hoạt cảnh và cập nhật store.setIsRunning(true).
   */
  public static async requestRound(options?: RequestRoundOptions): Promise<PickResult | null> {
    // 1. Re-entrancy guard: Chặn bấm trùng / lượt đang diễn ra TRƯỚC khi phát modal:result:close
    if (store.getState().isRunning) {
      return null;
    }

    // 2. Đóng popup kết quả hiện tại nếu có
    globalEventBus.emit('modal:result:close', undefined);

    const state = store.getState();

    // 3. Kiểm tra ứng viên hợp lệ
    const eligiblePool = this.getEligiblePool(state.persons);
    if (eligiblePool.length === 0) {
      globalEventBus.emit('round:error', {
        code: NO_ELIGIBLE,
        message: 'Không còn ai hợp lệ để bốc thăm!',
      });
      throw new NoEligibleError('Không còn ai hợp lệ để bốc thăm!');
    }

    // 4. Kiểm tra chế độ hợp lệ & chọn mode
    let selectedMode: PickMode;
    try {
      selectedMode = this.selectMode(
        this.getAllModes(),
        state.config.modeSelection,
        state.config.modeWeights,
        this.lastPickedModeId
      );
    } catch (err) {
      if (err instanceof NoModeEnabledError) {
        globalEventBus.emit('round:error', {
          code: NO_MODE_ENABLED,
          message: err.message,
        });
      }
      throw err;
    }

    // 5. Chốt danh sách chosen
    const countToPick = Math.min(Math.floor(state.config.picksPerRound), eligiblePool.length);
    const conditionOptions = {
      conditionMode: state.config.pickConditionMode,
      customMinMale: state.config.customMinMale,
      customMinFemale: state.config.customMinFemale,
    };
    const chosen = pickRandomPersons(eligiblePool, countToPick, conditionOptions);
    if (chosen.length === 0) {
      globalEventBus.emit('round:error', {
        code: NO_ELIGIBLE,
        message: 'Không thể chọn người hợp lệ!',
      });
      throw new NoEligibleError();
    }

    // 6. Kích hoạt mode hoạt cảnh với chốt chặn thời gian modeBudget(N)
    store.setIsRunning(true);
    const round = state.currentRound;

    globalEventBus.emit('round:start', {
      round,
      picksRequested: state.config.picksPerRound,
    });
    globalEventBus.emit('mode:selected', {
      modeId: selectedMode.id,
      modeName: selectedMode.name,
    });
    globalEventBus.emit('pick:chosen', {
      chosen,
      round,
      modeId: selectedMode.id,
      deferFocus: true,
    });

    const roundStartTime = Date.now();
    let lastProgressTime = roundStartTime;
    const isCustomBudget = typeof options?.budgetMs === 'number' && options.budgetMs > 0;
    const rawExpectedMs = typeof (selectedMode as any).expectedDurationMs === 'function'
      ? (selectedMode as any).expectedDurationMs(chosen.length, state.config)
      : 25000;
    // 4P-04: Nâng trần timeout lên tối thiểu 90.000ms (90 giây) để không bao giờ cắt ngang Bồ Nông hay Gắp Thú
    const modeBudgetMs = Math.max(90000, rawExpectedMs + 30000);
    const hardCeiling = isCustomBudget ? options.budgetMs! : Math.max(90000, calculateHardCeiling(chosen.length), modeBudgetMs);

    // Bắt đầu theo dõi tiến triển toàn cục
    // AUDIT-24: ufo:beam-pulse bắn 60Hz không được tính là tiến triển (vô hiệu hóa stall watchdog)
    const unsubWildcard = globalEventBus.onAny((event) => {
      if ((event as string) === 'ufo:beam-pulse') return;
      lastProgressTime = Date.now();
    });
    let timedOut = false;
    let userSkipped = false;
    let skipReason = 'USER_SKIP';
    const userAbortController = new AbortController();
    const safeStopAudio = () => {
      try {
        audio.stopAll();
      } catch (e) {
        console.warn('[Engine] audio.stopAll lỗi:', e);
      }
    };

    let watchdogTimer: ReturnType<typeof setInterval> | null = null;
    let abortReason: string | null = null;

    try {
      const container = options?.container || this.containerElement;
      const ctx = createPickModeContext(
        state.config,
        round,
        chosen,
        container,
        (phase: string, progress: number) => {
          lastProgressTime = Date.now();
          globalEventBus.emit('mode:progress', { phase, progress });
        }
      );

      const runnerPromise = (async () => {
        try {
          if (preActionHook) {
            try {
              await preActionHook(chosen);
            } catch (err) {
              console.warn('[PickEngine] Lỗi preActionHook:', err);
            }
            if (timedOut || userSkipped) return;
          }

          if (options?.customRunner) {
            await options.customRunner(ctx, chosen);
          } else {
            // MỤC 3.1: VÒNG QUAY CHỌN KIỂU BỐC CHO CHẾ ĐỘ "BẤT NGỜ"
            if (state.config.modeSelection === 'surprise' && !options?.skipSurpriseIntro) {
              const eligibleModes = this.getAllModes().filter((m) => {
                if (m.id === 'placeholder') return false;
                const weight = state.config.modeWeights?.[m.id];
                return weight === undefined || weight > 0;
              });
              await showSurpriseRoulette({
                selectedMode,
                eligibleModes,
                container,
                signal: userAbortController.signal,
              });
              if (timedOut || userSkipped) return;
            }
            if (timedOut || userSkipped) return;
            await selectedMode.run(ctx, chosen);
          }
        } catch (modeErr) {
          if (userSkipped) return;
          // Lớp bảo vệ mục 1.4: lỗi ngoại lệ trong setup/run thì abort sạch, khôi phục cảnh, vẫn hiện kết quả
          console.error(`[Engine] Ngoại lệ trong mode.run("${selectedMode.id}"):`, modeErr);
          const errReason = `ERROR: Lỗi trong mode "${selectedMode.name}": ${(modeErr as Error)?.message || String(modeErr)}`;
          try {
            if (typeof selectedMode.abort === 'function') {
              selectedMode.abort(errReason);
            }
          } catch (abortErr) {
            console.error('[Engine] Lỗi trong mode.abort sau ngoại lệ:', abortErr);
          }
          stopAllTimelines();
          safeStopAudio();
          if (cleanupHandler) {
            try {
              cleanupHandler(errReason);
            } catch (cleanErr) {
              console.error('[Engine] Lỗi trong cleanupHandler sau ngoại lệ:', cleanErr);
            }
          }
          this.logDebugWarning(errReason, round);
          globalEventBus.emit('round:error', {
            code: 'MODE_EXCEPTION',
            message: errReason,
          });
        }
      })();

      const watchdogPromise = new Promise<'TIMEOUT'>((resolve) => {
        watchdogTimer = setInterval(() => {
          const now = Date.now();
          const stallDuration = now - lastProgressTime;
          const totalElapsed = now - roundStartTime;

          if (isCustomBudget) {
            if (totalElapsed >= hardCeiling) {
              timedOut = true;
              abortReason = `TIMEOUT: Hoạt cảnh "${selectedMode.name}" (${selectedMode.id}) vượt quá ngân sách ${hardCeiling}ms cho ${chosen.length} người.`;
              resolve('TIMEOUT');
            }
          } else {
            // 1. Kiểm tra stall: không có tiến triển trong NO_PROGRESS_THRESHOLD_MS (8s)
            if (stallDuration >= NO_PROGRESS_THRESHOLD_MS) {
              timedOut = true;
              abortReason = `TIMEOUT (STALL): Hoạt cảnh "${selectedMode.name}" (${selectedMode.id}) không có tiến triển trong ${stallDuration}ms (ngưỡng ${NO_PROGRESS_THRESHOLD_MS}ms).`;
              resolve('TIMEOUT');
            }
            // 2. Kiểm tra trần cứng: totalElapsed >= hardCeiling (ước lượng x 3)
            else if (totalElapsed >= hardCeiling) {
              timedOut = true;
              abortReason = `TIMEOUT (HARD_CEILING): Hoạt cảnh "${selectedMode.name}" (${selectedMode.id}) vượt quá trần cứng thời gian ${hardCeiling}ms (ước lượng x3) cho ${chosen.length} người.`;
              resolve('TIMEOUT');
            }
          }
        }, 100);
      });

      const skipPromise = new Promise<'USER_SKIP'>((resolve) => {
        Engine.activeAbortTrigger = (reason: string) => {
          userSkipped = true;
          skipReason = reason || 'USER_SKIP';
          userAbortController.abort();
          resolve('USER_SKIP');
        };
      });

      const outcome = await Promise.race([
        runnerPromise.then(() => 'COMPLETED' as const),
        watchdogPromise,
        skipPromise,
      ]);

      Engine.activeAbortTrigger = null;

      if (watchdogTimer !== null) {
        clearInterval(watchdogTimer);
        watchdogTimer = null;
      }
      unsubWildcard();

      if (outcome === 'USER_SKIP') {
        const reason = skipReason || 'USER_SKIP';
        try {
          if (typeof selectedMode.abort === 'function') {
            selectedMode.abort(reason);
          }
          const runnerWithAbort = options?.customRunner as unknown as { abort?: (r: string) => void };
          if (runnerWithAbort && typeof runnerWithAbort.abort === 'function') {
            runnerWithAbort.abort(reason);
          }
        } catch (abortErr) {
          console.error('[Engine] Lỗi trong mode.abort khi bỏ qua:', abortErr);
        }

        stopAllTimelines();
        safeStopAudio();

        if (cleanupHandler) {
          try {
            cleanupHandler(reason);
          } catch (cleanErr) {
            console.error('[Engine] Lỗi trong cleanupHandler khi bỏ qua:', cleanErr);
          }
        }
      } else if (outcome === 'TIMEOUT') {
        const reason = abortReason || `TIMEOUT: Hoạt cảnh "${selectedMode.name}" kết thúc sớm do quá hạn thời gian.`;
        console.warn(`[Engine] ${reason}`);

        // 1. Gọi mode.abort(reason) nếu có
        try {
          if (typeof selectedMode.abort === 'function') {
            selectedMode.abort(reason);
          }
          const runnerWithAbort = options?.customRunner as unknown as { abort?: (r: string) => void };
          if (runnerWithAbort && typeof runnerWithAbort.abort === 'function') {
            runnerWithAbort.abort(reason);
          }
        } catch (abortErr) {
          console.error('[Engine] Lỗi trong mode.abort:', abortErr);
        }

        // 2. Dừng khẩn cấp toàn bộ các timelines hoạt ảnh đang chạy để chống rò rỉ tickers/tweens
        stopAllTimelines();
        safeStopAudio();

        // 3. Ép kết thúc: gọi cleanupHandler nếu đã đăng ký (đưa diễn viên về trạng thái cuối, dọn hiệu ứng nền)
        if (cleanupHandler) {
          try {
            cleanupHandler(reason);
          } catch (cleanErr) {
            console.error('[Engine] Lỗi trong cleanupHandler:', cleanErr);
          }
        }

        // 4. Ghi log cảnh báo vào overlay debug và phát sự kiện
        this.logDebugWarning(reason, round);
        globalEventBus.emit('round:timeout', {
          round,
          modeId: selectedMode.id,
          modeName: selectedMode.name,
          budgetMs: hardCeiling,
          reason,
        });
      }

      // 7. Tạo quips cho từng người trúng
      const quipsMap: Record<string, string> = {};
      for (const p of chosen) {
        quipsMap[p.id] = getQuip(state.quips) ?? '';
      }

      // 8. Lưu kết quả và hoàn tất vòng bốc cho danh sách chosen đã chốt
      const result: PickResult = {
        round,
        modeId: selectedMode.id,
        modeName: selectedMode.name,
        chosen,
        quips: quipsMap,
        timestamp: Date.now(),
      };

      store.addHistory(result);
      this.recordModePick(selectedMode.id);

      if (state.config.removeAfterPick) {
        store.eliminatePersons(chosen.map((p) => p.id));
      }

      // AUDIT-24: tắt cờ isRunning TRƯỚC khi phát sự kiện kết thúc để UI/bubble-focus không bị chặn
      safeStopAudio();
      store.setIsRunning(false);
      globalEventBus.emit('pick:completed', { result });
      globalEventBus.emit('round:end', { round, result });

      store.advanceRound();
      return result;
    } finally {
      Engine.activeAbortTrigger = null;
      if (watchdogTimer !== null) {
        clearInterval(watchdogTimer);
        watchdogTimer = null;
      }
      unsubWildcard();
      safeStopAudio();
      store.setIsRunning(false);
    }
  }

  public requestRound(options?: RequestRoundOptions): Promise<PickResult | null> {
    return Engine.requestRound(options);
  }

  /**
   * Phát sự kiện kết thúc vòng bốc round:end
   */
  public static emitRoundEnd(round: number, result?: PickResult): void {
    globalEventBus.emit('round:end', { round, result });
  }
}

export const engine = new Engine();
export const PickEngine = Engine;
export { runSafeAnimationPhase } from './choreo';
export { isEligible, pickRandomPersons, pickWithGenderConditionSafe } from './rng';

