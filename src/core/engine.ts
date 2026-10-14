import type { Person, Config, PickResult, PickModeContext } from './types';
import { isEligible, pickRandomPersons } from './rng';
import { globalEventBus } from './event-bus';

export const NO_ELIGIBLE = 'NO_ELIGIBLE' as const;
export type NoEligibleCode = typeof NO_ELIGIBLE;

/**
 * Lỗi đặc thù khi không còn ai đủ điều kiện để bốc thăm
 * (pool rỗng, tất cả đã bị loại, hoặc tất cả đều có hệ số weight = 0).
 */
export class NoEligibleError extends Error {
  public readonly code: NoEligibleCode = NO_ELIGIBLE;

  constructor(message: string = 'Không còn ai hợp lệ để bốc thăm') {
    super(message);
    this.name = 'NoEligibleError';
  }
}

export interface EnginePickSuccess {
  status: 'SUCCESS';
  chosen: readonly Person[];
}

export interface EnginePickNoEligible {
  status: typeof NO_ELIGIBLE;
  chosen: readonly [];
}

export type EnginePickResult = EnginePickSuccess | EnginePickNoEligible;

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
  public static isEligible(person: Person): boolean {
    return isEligible(person);
  }

  public static scenePresence(person: Person, config: Config): 'active' | 'passerby' | 'hidden' {
    return scenePresence(person, config);
  }

  public static getEligiblePool(pool: readonly Person[]): Person[] {
    return pool.filter(isEligible);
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
    const chosen = pickRandomPersons(eligible, countToPick);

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
   * Phát sự kiện kết thúc vòng bốc round:end
   */
  public static emitRoundEnd(round: number, result?: PickResult): void {
    globalEventBus.emit('round:end', { round, result });
  }
}

export const PickEngine = Engine;
