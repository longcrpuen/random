import type { PickMode } from './types';
import { getModeWeight } from './config';
import { secureRandomFloat } from './rng';
import { NoModeEnabledError } from './errors';

/**
 * Giỏ xáo (Shuffle Bag) có trọng số:
 * - Đảm bảo vừa tránh chuỗi lặp 2 lần liên tiếp (khi >= 2 mode bật)
 * - Vừa giữ đúng tần suất dài hạn theo hệ số trọng số
 * - Mode có hệ số = 0 TUYỆT ĐỐI không bao giờ xuất hiện
 * - Thao tác O(1) qua swap-and-pop, mảng vé luôn có giới hạn kích thước an toàn
 */
export class ModeShuffleBag {
  private tickets: string[] = [];
  private lastConfigKey: string = '';

  /**
   * Đặt lại túi xáo (xóa toàn bộ vé và lịch sử cấu hình)
   */
  public reset(): void {
    this.tickets = [];
    this.lastConfigKey = '';
  }

  /**
   * Tạo khóa nhận diện cấu hình trọng số để biết khi nào cần nạp lại túi
   */
  private computeConfigKey(candidates: { id: string; weight: number }[]): string {
    return candidates
      .map((c) => `${c.id}:${c.weight.toFixed(2)}`)
      .sort()
      .join('|');
  }

  /**
   * Sinh một túi vé mới dựa trên trọng số của các mode bật
   * Hệ số bước 0.5 nên nhân 10 để ra số nguyên: weight 1.0 -> 10 vé, 0.5 -> 5 vé.
   */
  private generateTickets(candidates: { id: string; weight: number }[]): string[] {
    const fresh: string[] = [];
    for (const c of candidates) {
      const count = Math.max(1, Math.round(c.weight * 10));
      for (let i = 0; i < count; i++) {
        fresh.push(c.id);
      }
    }
    // Xáo trộn Fisher-Yates
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(secureRandomFloat() * (i + 1));
      const temp = fresh[i]!;
      fresh[i] = fresh[j]!;
      fresh[j] = temp;
    }
    return fresh;
  }

  /**
   * Rút một mode từ giỏ xáo:
   * @param modes Danh sách các mode có trong hệ thống
   * @param modeWeights Bảng trọng số cấu hình (mặc định lấy theo config)
   * @param avoidModeId ID của mode vừa bốc ở vòng trước (để tránh lặp liền khi >= 2 mode bật)
   */
  public draw(
    modes: PickMode[],
    modeWeights: Record<string, number> = {},
    avoidModeId?: string | null
  ): PickMode {
    if (modes.length === 0) {
      throw new NoModeEnabledError('Chưa có chế độ bốc thăm nào được đăng ký trong hệ thống!');
    }

    const officialModes = modes.filter((m) => m.id !== 'placeholder');
    const pool = officialModes.length > 0 ? officialModes : modes;

    // Lọc các mode có hệ số > 0. Mode có hệ số = 0 TUYỆT ĐỐI không bao giờ được chọn!
    const activeCandidates = pool
      .map((m) => ({
        mode: m,
        id: m.id,
        weight: getModeWeight(m.id, modeWeights),
      }))
      .filter((item) => item.weight > 0);

    if (activeCandidates.length === 0) {
      throw new NoModeEnabledError('Tất cả các chế độ bốc thăm đều đang bị tắt (hệ số = 0)!');
    }

    // Nếu chỉ có 1 mode bật duy nhất: luôn trả về mode đó mà không ném lỗi
    if (activeCandidates.length === 1) {
      return activeCandidates[0]!.mode;
    }

    // Kiểm tra cấu hình trọng số có thay đổi không
    const configKey = this.computeConfigKey(activeCandidates);
    if (configKey !== this.lastConfigKey) {
      this.lastConfigKey = configKey;
      this.tickets = this.generateTickets(activeCandidates);
    }

    // Nếu túi đã hết vé, nạp túi mới
    if (this.tickets.length === 0) {
      this.tickets = this.generateTickets(activeCandidates);
    }

    // Tìm index vé khác avoidModeId từ cuối mảng (để swap-and-pop O(1))
    let targetIdx = -1;
    if (!avoidModeId) {
      targetIdx = this.tickets.length - 1;
    } else {
      for (let i = this.tickets.length - 1; i >= 0; i--) {
        if (this.tickets[i] !== avoidModeId) {
          targetIdx = i;
          break;
        }
      }
    }

    let chosenId: string;
    if (targetIdx !== -1) {
      // Swap với phần tử cuối và pop -> O(1)
      const lastIdx = this.tickets.length - 1;
      const temp = this.tickets[targetIdx]!;
      this.tickets[targetIdx] = this.tickets[lastIdx]!;
      this.tickets.pop();
      chosenId = temp;
    } else {
      // Túi hiện tại chỉ còn vé trùng với avoidModeId -> nạp túi mới
      const freshTickets = this.generateTickets(activeCandidates);
      let freshTargetIdx = freshTickets.length - 1;
      for (let i = freshTickets.length - 1; i >= 0; i--) {
        if (freshTickets[i] !== avoidModeId) {
          freshTargetIdx = i;
          break;
        }
      }
      const lastFreshIdx = freshTickets.length - 1;
      const temp = freshTickets[freshTargetIdx]!;
      freshTickets[freshTargetIdx] = freshTickets[lastFreshIdx]!;
      freshTickets.pop();
      chosenId = temp;

      this.tickets = freshTickets;
    }

    const selected = activeCandidates.find((c) => c.id === chosenId)?.mode;
    return selected || activeCandidates[0]!.mode;
  }
}
