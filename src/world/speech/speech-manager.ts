import { captionsEnabled } from '../../core/quips';
import { globalEventBus } from '../../core/event-bus';
import { actors } from '../actors/registry';
import { NameBubble } from '../name-bubble';
import type { PersonSprite } from '../person-sprite';
import type { CrowdManager } from '../crowd';
import type { SpeechOptions, ActiveSpeechItem } from './types';

export class SpeechManager {
  private activeSpeeches = new Map<string, ActiveSpeechItem>();
  private crowdManagerRef: CrowdManager | null = null;
  private unregisterEvents: (() => void) | null = null;

  constructor() {
    this.setupEventListeners();
  }

  public setCrowdManager(cm: CrowdManager | null): void {
    this.crowdManagerRef = cm;
  }

  private setupEventListeners(): void {
    const onRoundEnd = () => {
      this.clearAll();
    };
    const onPickCompleted = () => {
      this.clearAll();
    };

    globalEventBus.on('round:end', onRoundEnd);
    globalEventBus.on('pick:completed', onPickCompleted);

    this.unregisterEvents = () => {
      globalEventBus.off('round:end', onRoundEnd);
      globalEventBus.off('pick:completed', onPickCompleted);
    };
  }

  /**
   * Phát ngôn một câu thoại có vòng đời cho nhân vật
   * - BẮT BUỘC kiểm tra captionsEnabled()
   * - Tự xóa khi hết ttl (mặc định 3000ms)
   * - Tự phục hồi về tên chuẩn (hoặc ẩn nếu là người qua đường)
   */
  public say(personId: string, text: string, options: SpeechOptions): void {
    if (!personId || !text || text.trim() === '') return;

    // 1. Kiểm tra công tắc câu thoại
    if (!captionsEnabled()) {
      return;
    }

    const owner = options.owner || 'ambient';
    const ttl = typeof options.ttl === 'number' && options.ttl > 0 ? options.ttl : 3000;
    const priority = options.priority ?? 0;

    // 2. Kiểm tra độ ưu tiên nếu đang có câu thoại
    const current = this.activeSpeeches.get(personId);
    if (current && current.priority > priority && current.expiresAt > Date.now()) {
      return;
    }

    // Xóa timer cũ nếu có
    if (current?.timerId) {
      clearTimeout(current.timerId);
    }

    // 3. Tìm sprite diễn viên
    const sprite = this.findPersonSprite(personId);
    if (!sprite) {
      return;
    }

    // 4. Hiển thị thoại lên bubble
    if (!sprite.bubble) {
      if (sprite.isFiller) {
        sprite.bubble = new NameBubble('');
        if (this.crowdManagerRef) {
          this.crowdManagerRef.bubblesContainer.addChild(sprite.bubble.root);
        }
      }
    }

    if (sprite.bubble) {
      sprite.bubble.setPanicText(text, true);
      sprite.bubble.setVisible(true);
    }

    // Cấp token phát ngôn cho crowdManager để Scene Invariants không bắt nhầm
    if (this.crowdManagerRef) {
      this.crowdManagerRef.grantSpeakingToken(personId, owner);
    }

    // 5. Thiết lập bộ đếm thời gian tự hủy (TTL)
    const expiresAt = Date.now() + ttl;
    const timerId = setTimeout(() => {
      this.finishSpeech(personId);
    }, ttl);

    this.activeSpeeches.set(personId, {
      personId,
      text,
      owner,
      priority,
      expiresAt,
      timerId,
    });
  }

  /**
   * Hoàn thành câu thoại của một nhân vật và phục hồi bong bóng
   */
  private finishSpeech(personId: string): void {
    const item = this.activeSpeeches.get(personId);
    if (!item) return;

    if (item.timerId) {
      clearTimeout(item.timerId);
    }
    this.activeSpeeches.delete(personId);

    const sprite = this.findPersonSprite(personId);
    if (sprite) {
      if (sprite.isFiller) {
        if (sprite.bubble) {
          sprite.bubble.setVisible(false);
          sprite.bubble.root.visible = false;
        }
      } else {
        if (sprite.bubble) {
          sprite.bubble.restoreName();
          sprite.bubble.setHighlighted(false);
          sprite.bubble.setVisible(sprite.alive);
        }
      }
    }

    if (this.crowdManagerRef) {
      this.crowdManagerRef.revokeSpeakingToken(personId);
    }
  }

  /**
   * Xóa toàn bộ thoại của một owner cụ thể (khi mode kết thúc hoặc cleanup)
   */
  public clearByOwner(owner: string): void {
    if (!owner) return;
    const toClear: string[] = [];
    for (const [id, item] of this.activeSpeeches.entries()) {
      if (item.owner === owner) {
        toClear.push(id);
      }
    }
    for (const id of toClear) {
      this.finishSpeech(id);
    }
  }

  /**
   * Xóa toàn bộ thoại trong cảnh và khôi phục bong bóng về tên chuẩn
   */
  public clearAll(): void {
    const allIds = Array.from(this.activeSpeeches.keys());
    for (const id of allIds) {
      this.finishSpeech(id);
    }
    this.activeSpeeches.clear();
    if (this.crowdManagerRef) {
      this.crowdManagerRef.clearAllSpeakingTokens();
    }
  }

  /**
   * Kiểm tra xem nhân vật có đang trong lượt thoại không
   */
  public isSpeaking(personId: string): boolean {
    const item = this.activeSpeeches.get(personId);
    if (!item) return false;
    return item.expiresAt > Date.now();
  }

  /**
   * Lấy số lượng thoại đang hoạt động
   */
  public getActiveCount(): number {
    return this.activeSpeeches.size;
  }

  /**
   * Lấy danh sách các owner đang hoạt động
   */
  public getActiveOwners(): string[] {
    const owners = new Set<string>();
    for (const item of this.activeSpeeches.values()) {
      owners.add(item.owner);
    }
    return Array.from(owners);
  }

  private findPersonSprite(personId: string): PersonSprite | null {
    if (this.crowdManagerRef) {
      const sp = this.crowdManagerRef.sprites.find((s) => s.id === personId);
      if (sp) return sp;
    }
    const actor = actors.get(personId);
    if (actor && 'bubble' in actor) {
      return actor as unknown as PersonSprite;
    }
    return null;
  }

  public destroy(): void {
    this.clearAll();
    if (this.unregisterEvents) {
      this.unregisterEvents();
      this.unregisterEvents = null;
    }
    this.crowdManagerRef = null;
  }
}

export const speech = new SpeechManager();
