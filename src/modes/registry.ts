import type { PickMode } from './types';
import { secureRandomFloat } from '../core/rng';

export class ModeRegistry {
  private modes: Map<string, PickMode> = new Map();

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

  private lastPickedModeId: string | null = null;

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
  }

  /**
   * Chọn chế độ bốc thăm cho lượt hiện tại:
   * - Nếu `selectionId` là một ID cụ thể và tồn tại: chọn trực tiếp mode đó.
   * - Nếu là 'surprise' (Bất ngờ) hoặc không tìm thấy: chọn ngẫu nhiên có trọng số.
   *   Đặc biệt: Nếu có > 2 mode đang bật, không bao giờ lặp lại 2 lần liên tiếp cùng một mode!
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

    // Lọc danh sách ứng viên có trọng số hợp lệ (> 0)
    // Nếu có các mode chính thức (ufo, claw, tsunami, pelican, aura-dog), ưu tiên loại trừ placeholder
    const realModes = all.filter((m) => m.id !== 'placeholder');
    const pool = realModes.length > 0 ? realModes : all;

    const activeList = pool
      .map((m) => {
        const customW = customWeights[m.id];
        const weight = typeof customW === 'number' ? Math.max(0, customW) : Math.max(1, m.weight);
        return { mode: m, weight };
      })
      .filter((item) => item.weight > 0);

    const candidates = activeList.length > 0 ? activeList : pool.map((m) => ({ mode: m, weight: 1 }));

    // Quy tắc: Nếu có > 2 mode bật, loại bỏ mode vừa bốc ở vòng trước để không lặp 2 lần liền
    let eligibleList = candidates;
    if (candidates.length > 2 && this.lastPickedModeId) {
      const filtered = candidates.filter((c) => c.mode.id !== this.lastPickedModeId);
      if (filtered.length > 0) {
        eligibleList = filtered;
      }
    }

    const totalWeight = eligibleList.reduce((sum, item) => sum + item.weight, 0);
    const target = secureRandomFloat() * totalWeight;

    let accumulated = 0;
    let selectedMode = eligibleList[0]!.mode;

    for (const item of eligibleList) {
      accumulated += item.weight;
      if (accumulated >= target) {
        selectedMode = item.mode;
        break;
      }
    }

    this.lastPickedModeId = selectedMode.id;
    return selectedMode;
  }
}

export const modeRegistry = new ModeRegistry();
