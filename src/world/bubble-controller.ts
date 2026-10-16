import type { CrowdManager } from './crowd';
import type { SpeechManager } from './speech/speech-manager';
import { globalEventBus } from '../core/event-bus';
import { store } from '../core/store';

/**
 * BubbleController — API tập trung bảng tên & quản lý hiển thị NameBubble trong toàn bộ hệ thống
 * Tuân thủ nghiêm ngặt đặc tả PHASE 3i (Mốc I3):
 * - Từ lúc đã khóa mục tiêu cho tới hết pha action:
 *   + Người được chọn GIỮ bảng tên trên đầu (phóng to khoảng 1.5 - 1.8 lần, viền sáng, bám theo người ở mọi tình huống: kéo, gắp, ngoạm, trong bong bóng)
 *   + Tất cả người còn lại ẨN bảng tên và thoại (mờ dần ra rồi hiện lại sau outro)
 * - Cung cấp API chung bubbles.focus(chosenIds) và bubbles.clearFocus()
 * - Tự động đồng bộ với Engine (qua pick:chosen và round:end) và cho phép các mode gọi chủ động
 */
export class BubbleController {
  private focusedIds: Set<string> | null = null;
  private crowdManagerRef: CrowdManager | null = null;
  private speechManagerRef: SpeechManager | null = null;
  private unregisterEvents: (() => void) | null = null;

  constructor() {
    this.setupEventListeners();
  }

  public setCrowdManager(cm: CrowdManager | null): void {
    this.crowdManagerRef = cm;
  }

  public setSpeechManager(sm: SpeechManager | null): void {
    this.speechManagerRef = sm;
  }

  private setupEventListeners(): void {
    // Giữ nguyên kịch tính lúc mới bấm "Bốc!": CẤM ẩn bong bóng tên khi round đang chạy (store.isRunning)
    const onPickChosen = (data?: { chosen?: Array<{ id: string }>; deferFocus?: boolean }) => {
      if (data?.deferFocus || store.getState().isRunning) {
        return;
      }
      if (data?.chosen && data.chosen.length > 0) {
        this.focus(data.chosen.map((p) => p.id));
      }
    };

    const onRoundEnd = () => {
      this.clearFocus();
    };

    const onResultClose = () => {
      this.clearFocus();
    };

    globalEventBus.on('pick:chosen', onPickChosen);
    globalEventBus.on('round:end', onRoundEnd);
    globalEventBus.on('modal:result:close', onResultClose);

    this.unregisterEvents = () => {
      globalEventBus.off('pick:chosen', onPickChosen);
      globalEventBus.off('round:end', onRoundEnd);
      globalEventBus.off('modal:result:close', onResultClose);
    };
  }

  /**
   * Khóa bảng tên tập trung vào danh sách chosenIds
   * - Chỉ hiển thị đúng N bảng tên của những người được chọn
   * - Phóng to 1.65x (trong khoảng 1.5 - 1.8x) và làm nổi bật viền sáng
   * - Ẩn toàn bộ bảng tên của người còn lại
   * - Dọn thoại của người không trúng trong SpeechManager
   */
  public focus(chosenIds: Iterable<string> | Set<string>): void {
    const ids = new Set(chosenIds);
    this.focusedIds = ids;

    if (this.crowdManagerRef) {
      this.crowdManagerRef.applyBubbleFocus(ids);
    }

    if (this.speechManagerRef) {
      this.speechManagerRef.clearNonChosen(ids);
    }
  }

  /**
   * Khôi phục trạng thái bảng tên bình thường sau khi outro / kết thúc lượt
   */
  public clearFocus(): void {
    if (this.focusedIds === null) return;
    this.focusedIds = null;

    if (this.crowdManagerRef) {
      this.crowdManagerRef.clearBubbleFocus();
    }
  }

  /**
   * Kiểm tra một nhân vật có đang thuộc diện được giữ bảng tên hay không
   */
  public isFocused(id: string): boolean {
    if (!this.focusedIds) return true;
    return this.focusedIds.has(id);
  }

  /**
   * Đang trong trạng thái tập trung bảng tên
   */
  public hasFocus(): boolean {
    return this.focusedIds !== null;
  }

  /**
   * Lấy tập ID đang được tập trung
   */
  public getFocusedIds(): Set<string> | null {
    return this.focusedIds ? new Set(this.focusedIds) : null;
  }

  /**
   * Đếm số lượng bảng tên đang thực sự hiển thị trong scene
   */
  public getActiveVisibleCount(): number {
    if (!this.crowdManagerRef) return 0;
    let count = 0;
    for (const sprite of this.crowdManagerRef.sprites) {
      if (sprite.bubble && sprite.bubble.root.visible && sprite.alive) {
        count++;
      }
    }
    return count;
  }

  public destroy(): void {
    if (this.unregisterEvents) {
      this.unregisterEvents();
      this.unregisterEvents = null;
    }
    this.focusedIds = null;
    this.crowdManagerRef = null;
    this.speechManagerRef = null;
  }
}

export const bubbles = new BubbleController();
