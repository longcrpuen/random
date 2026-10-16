import type { PickMode } from './types';
import { ModeShuffleBag } from '../core/shuffle-bag';

export class ModeRegistry {
  private modes: Map<string, PickMode> = new Map();
  private lastPickedModeId: string | null = null;
  private shuffleBag = new ModeShuffleBag();

  /**
   * Đăng ký một chế độ bốc thăm mới (plugin)
   */
  public register(mode: PickMode): void {
    if (this.modes.has(mode.id)) {
      console.warn(`Mode với ID "${mode.id}" đã được đăng ký, tiến hành ghi đè.`);
    }
    this.modes.set(mode.id, mode);
  }

  /**
   * Xóa toàn bộ các chế độ đã đăng ký (phục vụ test)
   */
  public clear(): void {
    this.modes.clear();
    this.lastPickedModeId = null;
    this.shuffleBag.reset();
  }

  /**
   * Lấy một chế độ theo ID
   */
  public get(id: string): PickMode | undefined {
    return this.modes.get(id);
  }

  /**
   * Lấy danh sách toàn bộ các chế độ đã đăng ký
   */
  public getAll(): PickMode[] {
    return Array.from(this.modes.values());
  }

  /**
   * Lấy ID của chế độ đã chọn trong lượt gần nhất
   */
  public getLastPickedModeId(): string | null {
    return this.lastPickedModeId;
  }

  /**
   * Đặt lại lịch sử chọn mode (phục vụ kiểm thử hoặc reset game)
   */
  public resetHistory(): void {
    this.lastPickedModeId = null;
    this.shuffleBag.reset();
  }

  /**
   * Chọn chế độ bốc thăm cho lượt hiện tại:
   * - Nếu `selectionId` là một ID cụ thể và tồn tại: chọn trực tiếp mode đó.
   * - Nếu là 'surprise' (Bất ngờ) hoặc không tìm thấy: chọn qua giỏ xáo (shuffle bag) có trọng số.
   *   Đặc biệt: Nếu có >= 2 mode đang bật, không bao giờ lặp lại 2 lần liên tiếp cùng một mode!
   */
  public selectMode(
    selectionId: string = 'surprise',
    customWeights: Record<string, number> = {}
  ): PickMode {
    const all = this.getAll();
    if (all.length === 0) {
      throw new Error('Chưa có chế độ bốc thăm nào được đăng ký trong hệ thống!');
    }

    if (selectionId !== 'surprise') {
      const specific = this.get(selectionId);
      if (specific) {
        this.lastPickedModeId = specific.id;
        return specific;
      }
    }

    // Chọn Bất ngờ (surprise) qua Giỏ xáo (Shuffle Bag)
    const selectedMode = this.shuffleBag.draw(all, customWeights, this.lastPickedModeId);
    this.lastPickedModeId = selectedMode.id;
    return selectedMode;
  }
}

export const modeRegistry = new ModeRegistry();
