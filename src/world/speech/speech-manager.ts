import { captionsEnabled } from '../../core/quips';
import { globalEventBus } from '../../core/event-bus';
import { actors } from '../actors/registry';
import { NameBubble } from '../name-bubble';
import type { PersonSprite } from '../person-sprite';
import type { CrowdManager } from '../crowd';
import type { Container } from 'pixi.js';
import type { SpeechOptions, ActiveSpeechItem } from './types';
import { bubbles, BubbleController } from '../bubble-controller';

export { bubbles, BubbleController };

/**
 * 4P-05: Nhận diện người phát ngôn là Bò phi công lái UFO
 */
export function isUfoCowPilotSpeech(
  actorId: string,
  opts?: { owner?: string; isCowPilot?: boolean }
): boolean {
  const idLower = (actorId ?? '').toLowerCase();
  return (
    Boolean(opts?.isCowPilot) ||
    idLower === 'ufo_pilot' ||
    idLower === 'cow_pilot' ||
    idLower === 'ufo' ||
    idLower.includes('cow') ||
    idLower.includes('pilot') ||
    opts?.owner === 'ufo_pilot' ||
    opts?.owner === 'cow_pilot'
  );
}

export class SpeechManager {
  private activeSpeeches = new Map<string, ActiveSpeechItem>();
  private crowdManagerRef: CrowdManager | null = null;
  private speechLayerRef: Container | null = null;
  private unregisterEvents: (() => void) | null = null;

  constructor() {
    this.setupEventListeners();
  }

  public setCrowdManager(cm: CrowdManager | null): void {
    this.crowdManagerRef = cm;
  }

  public setSpeechLayer(layer: Container | null): void {
    this.speechLayerRef = layer;
  }

  private setupEventListeners(): void {
    bubbles.setSpeechManager(this);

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

  private extraBubbles = new Map<string, NameBubble>();
  /** AUDIT-26: bong bóng thoại tạm thời của NPC filler (không gắn vĩnh viễn vào sprite.bubble) */
  private tempFillerBubbles = new Set<string>();
  private externalSpeakers = new Map<string, { id: string; root: Container; name?: string; headOffset?: number; offsetX?: number }>();

  public registerExternalSpeaker(speaker: { id: string; root: Container; name?: string; headOffset?: number; offsetX?: number }): void {
    this.externalSpeakers.set(speaker.id, speaker);
  }

  public unregisterExternalSpeaker(id: string): void {
    this.externalSpeakers.delete(id);
    const bubble = this.extraBubbles.get(id);
    if (bubble) {
      bubble.root.removeFromParent();
      bubble.destroy();
      this.extraBubbles.delete(id);
    }
  }

  /**
   * Phát ngôn một câu thoại có vòng đời cho nhân vật hoặc bất kỳ diễn viên nào (người, NPC, thú cưng, props)
   * - BẮT BUỘC kiểm tra captionsEnabled()
   * - Hỗ trợ mọi actorId trong cảnh (kể cả thú cưng 'creature-dog' hay pilot)
   * - Tự xóa khi hết ttl (mặc định 3000ms)
   * - Tự phục hồi về tên chuẩn (hoặc ẩn nếu là người qua đường / thú cưng)
   */
  public say(personId: string, text: string, options: SpeechOptions): void {
    if (!personId || !text || text.trim() === '') return;

    // 1. Kiểm tra công tắc câu thoại
    if (!captionsEnabled()) {
      return;
    }

    // Khi đang trong pha action (bảng tên tập trung), người ngoài danh sách chosen không được phát ngôn (I3)
    if (bubbles.hasFocus() && !bubbles.isFocused(personId) && !this.externalSpeakers.has(personId)) {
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

    // 3. Tìm sprite nhân vật hoặc diễn viên trong Actor Registry / External Speakers
    const sprite = this.findPersonSprite(personId);
    let bubbleTarget: NameBubble | null = null;

    if (sprite) {
      // 4E-09: Khi nhân vật bị bắt, chặn hoàn toàn câu thoại quip/speech!
      if (sprite.isCaptured || (sprite as PersonSprite & { isSpeechBlocked?: boolean }).isSpeechBlocked) {
        return;
      }
      // 4a. Nhân vật người (có tên hoặc filler)
      if (!sprite.bubble && sprite.isFiller) {
        sprite.bubble = new NameBubble('');
        this.tempFillerBubbles.add(personId);
        if (this.crowdManagerRef) {
          this.crowdManagerRef.bubblesContainer.addChild(sprite.bubble.root);
        }
      }
      bubbleTarget = sprite.bubble;
    } else {
      // 4b. Diễn viên phi-người (thú cưng, props, creature, pilot v.v.)
      const actor = actors.get(personId);
      const extSpeaker = !actor ? this.externalSpeakers.get(personId) : null;
      if (actor || extSpeaker) {
        let b = this.extraBubbles.get(personId);
        if (!b) {
          const defaultLabel = extSpeaker ? (extSpeaker.name ?? '') : (actor?.kind === 'creature' ? '' : (actor as unknown as { name?: string }).name ?? '');
          b = new NameBubble(defaultLabel);
          this.extraBubbles.set(personId, b);
          if (this.speechLayerRef) {
            this.speechLayerRef.addChild(b.root);
          } else if (this.crowdManagerRef?.bubblesContainer) {
            this.crowdManagerRef.bubblesContainer.addChild(b.root);
          } else if (extSpeaker?.root.parent) {
            extSpeaker.root.parent.addChild(b.root);
          } else if (actor?.root.parent) {
            actor.root.parent.addChild(b.root);
          }
        }
        const targetRoot = extSpeaker ? extSpeaker.root : actor!.root;
        const headOffset = extSpeaker ? (extSpeaker.headOffset ?? -40) : (actor?.kind === 'creature' ? -38 : -52);
        const offsetX = extSpeaker?.offsetX ?? 0;
        const scale = extSpeaker ? 0.85 : (targetRoot.scale?.y ? Math.abs(targetRoot.scale.y) : 1) * 0.9;
        let pos = { x: targetRoot.x, y: targetRoot.y };
        try {
          const legacyRoot = targetRoot as typeof targetRoot & {
            getGlobalPosition?: () => { x: number; y: number };
          };
          if (targetRoot.toGlobal) {
            const globalPos = targetRoot.toGlobal({ x: 0, y: 0 });
            pos = this.speechLayerRef?.toLocal ? this.speechLayerRef.toLocal(globalPos) : globalPos;
          } else if (legacyRoot.getGlobalPosition) {
            const globalPos = legacyRoot.getGlobalPosition();
            pos = this.speechLayerRef?.toLocal ? this.speechLayerRef.toLocal(globalPos) : globalPos;
          }
        } catch {
          pos = { x: targetRoot.x, y: targetRoot.y };
        }
        b.root.scale.set(scale, scale);
        b.updatePosition(pos.x + offsetX, pos.y, -15, scale, headOffset);
        bubbleTarget = b;
      }
    }

    if (!bubbleTarget) {
      return;
    }

    if (bubbleTarget.isCaptureZooming) {
      return;
    }

    const isCowPilot = isUfoCowPilotSpeech(personId, options);
    if (isCowPilot) {
      bubbleTarget.setCowPilotSpeech(text);
      bubbleTarget.root.zIndex = 985000;
      if (this.speechLayerRef) {
        this.speechLayerRef.zIndex = Math.max(this.speechLayerRef.zIndex, 985000);
        this.speechLayerRef.sortableChildren = true;
      }
    } else {
      // 4D-5: Đối với người được chọn, bảng tên là ưu tiên số 1, tuyệt đối không che hay thay thế bảng tên!
      const isChosen = (bubbles.hasFocus() && bubbles.isFocused(personId)) || bubbleTarget.isCapturedWinner;
      if (isChosen) {
        bubbleTarget.showCaptionText(text, true);
      } else {
        bubbleTarget.setPanicText(text, true);
      }
    }
    bubbleTarget.setVisible(true);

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
   * Hoàn thành câu thoại của một nhân vật / diễn viên và phục hồi bong bóng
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
          if (this.tempFillerBubbles.has(personId)) {
            // AUDIT-26: gỡ bong bóng tạm khỏi NPC filler sau khi thoại tắt
            const tmp = sprite.bubble;
            sprite.bubble = null;
            tmp.root.removeFromParent();
            tmp.destroy();
          }
        }
        this.tempFillerBubbles.delete(personId);
      } else {
        if (sprite.bubble) {
          if (bubbles.hasFocus() && bubbles.isFocused(personId)) {
            sprite.bubble.hideCaptionText();
            if (!sprite.bubble.isCapturedWinner) {
              sprite.bubble.restoreName();
              sprite.bubble.setHighlighted(true);
              sprite.bubble.root.scale.set(1.65, 1.65);
            }
            sprite.bubble.setVisible(true);
          } else if (bubbles.hasFocus() && !bubbles.isFocused(personId)) {
            sprite.bubble.restoreName();
            sprite.bubble.setVisible(false);
            sprite.bubble.root.visible = false;
          } else {
            sprite.bubble.restoreName();
            sprite.bubble.setHighlighted(false);
            sprite.bubble.root.scale.set(1.0, 1.0);
            sprite.bubble.setVisible(sprite.alive);
          }
        }
      }
    }

    // Dọn dẹp bong bóng phụ của diễn viên phi-người (thú cưng, props)
    const extraBubble = this.extraBubbles.get(personId);
    if (extraBubble) {
      extraBubble.setVisible(false);
      extraBubble.root.visible = false;
      extraBubble.restoreName();
      if (extraBubble.root.parent) {
        extraBubble.root.parent.removeChild(extraBubble.root);
      }
      extraBubble.destroy();
      this.extraBubbles.delete(personId);
    }

    if (this.crowdManagerRef) {
      this.crowdManagerRef.revokeSpeakingToken(personId);
    }
  }

  /**
   * 4O-03: Xóa ngay lập tức thoại đang hiển thị của một diễn viên cụ thể
   */
  public clearForActor(actorId: string): void {
    if (!actorId) return;
    this.finishSpeech(actorId);
  }

  /**
   * Xóa toàn bộ thoại của những người không thuộc danh sách chosen (I3)
   */
  public clearNonChosen(chosenIds: Set<string>): void {
    const toClear: string[] = [];
    for (const id of this.activeSpeeches.keys()) {
      if (!chosenIds.has(id) && !this.externalSpeakers.has(id)) {
        toClear.push(id);
      }
    }
    for (const id of toClear) {
      this.finishSpeech(id);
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

  /**
   * Cập nhật vị trí bóng thoại của các diễn viên phi-người đang di chuyển
   */
  public update(_delta?: number): void {
    void _delta;
    if (this.extraBubbles.size === 0) return;
    for (const [id, bubble] of this.extraBubbles.entries()) {
      const actor = actors.get(id);
      const ext = !actor ? this.externalSpeakers.get(id) : null;
      const targetRoot = ext ? ext.root : actor?.root;
      if (targetRoot) {
        const headOffset = ext ? (ext.headOffset ?? -40) : (actor?.kind === 'creature' ? -38 : -52);
        const offsetX = ext?.offsetX ?? 0;
        const scale = ext ? 0.85 : (targetRoot.scale?.y ? Math.abs(targetRoot.scale.y) : 1) * 0.9;
        let pos = { x: targetRoot.x, y: targetRoot.y };
        try {
          const legacyRoot = targetRoot as typeof targetRoot & {
            getGlobalPosition?: () => { x: number; y: number };
          };
          if (targetRoot.toGlobal) {
            const globalPos = targetRoot.toGlobal({ x: 0, y: 0 });
            pos = this.speechLayerRef?.toLocal ? this.speechLayerRef.toLocal(globalPos) : globalPos;
          } else if (legacyRoot.getGlobalPosition) {
            const globalPos = legacyRoot.getGlobalPosition();
            pos = this.speechLayerRef?.toLocal ? this.speechLayerRef.toLocal(globalPos) : globalPos;
          }
        } catch {
          pos = { x: targetRoot.x, y: targetRoot.y };
        }
        bubble.updatePosition(pos.x + offsetX, pos.y, -15, scale, headOffset);
      }
    }
  }

  public destroy(): void {
    this.clearAll();
    for (const bubble of this.extraBubbles.values()) {
      bubble.destroy();
    }
    this.extraBubbles.clear();
    if (this.unregisterEvents) {
      this.unregisterEvents();
      this.unregisterEvents = null;
    }
    this.crowdManagerRef = null;
  }
}

export const speech = new SpeechManager();
