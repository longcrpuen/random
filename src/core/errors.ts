export const NO_ELIGIBLE = 'NO_ELIGIBLE' as const;
export type NoEligibleCode = typeof NO_ELIGIBLE;

export const NO_MODE_ENABLED = 'NO_MODE_ENABLED' as const;
export type NoModeEnabledCode = typeof NO_MODE_ENABLED;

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

/**
 * Lỗi đặc thù khi không có chế độ bốc thăm nào đang bật
 * (tất cả các mode đều có modeWeights = 0 hoặc mode được chọn đang bị tắt).
 */
export class NoModeEnabledError extends Error {
  public readonly code: NoModeEnabledCode = NO_MODE_ENABLED;

  constructor(message: string = 'Không có chế độ bốc thăm nào đang bật') {
    super(message);
    this.name = 'NoModeEnabledError';
  }
}
