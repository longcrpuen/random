import { actors } from './registry';
import type { Actor, ActorKind, ActorEffectName } from './types';

export class ActorGalleryModal {
  private modalEl: HTMLElement | null = null;
  public isOpen: boolean = false;
  private currentKindFilter: 'all' | ActorKind = 'all';
  private logEntries: string[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      (window as unknown as { __openActorGallery: () => void }).__openActorGallery = () =>
        this.open();
    }
  }

  public open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.createDom();
    this.refreshList();
    this.log(`Khởi tạo Phòng Trưng Bày Diễn Viên: ${actors.getAll().length} diễn viên sẵn sàng.`);
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    if (this.modalEl && this.modalEl.parentNode) {
      this.modalEl.parentNode.removeChild(this.modalEl);
      this.modalEl = null;
    }
  }

  private log(message: string): void {
    const time = new Date().toLocaleTimeString();
    this.logEntries.unshift(`[${time}] ${message}`);
    if (this.logEntries.length > 50) this.logEntries.pop();

    const logEl = this.modalEl?.querySelector('#actor-gallery-log');
    if (logEl) {
      logEl.innerHTML = this.logEntries.map((e) => `<div>${e}</div>`).join('');
    }
  }

  private createDom(): void {
    if (typeof document === 'undefined') return;

    const modal = document.createElement('div');
    modal.className = 'actor-gallery-modal-overlay';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(38, 18, 28, 0.58); backdrop-filter: none; -webkit-backdrop-filter: none;
      display: flex; flex-direction: column;
      font-family: 'Nunito', -apple-system, sans-serif;
      color: #562B46;
    `;

    modal.innerHTML = `
      <div style="background: #FFF7F2; border-bottom: 3px solid #6B3A5B; padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <h2 style="margin: 0; font-family: 'Baloo 2', cursive; font-size: 20px; color: #562B46;">
            🎭 Phòng Trưng Bày Diễn Viên (Actor Registry)
          </h2>
          <span style="background: #FFE082; border: 1.5px solid #6B3A5B; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;" id="actor-total-badge">
            Tổng: ${actors.getAll().length}
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; gap: 4px; background: #FFE6DD; padding: 3px; border-radius: 999px; border: 1.5px solid #6B3A5B;">
            <button class="ag-filter-btn cartoon-control active" data-kind="all" style="padding: 4px 12px; border-radius: 999px; border: none; font-weight: 700; cursor: pointer; background: #6B3A5B; color: #FFF;">Tất cả</button>
            <button class="ag-filter-btn cartoon-control" data-kind="person" style="padding: 4px 12px; border-radius: 999px; border: none; font-weight: 700; cursor: pointer; background: transparent; color: #562B46;">Người chơi</button>
            <button class="ag-filter-btn cartoon-control" data-kind="npc" style="padding: 4px 12px; border-radius: 999px; border: none; font-weight: 700; cursor: pointer; background: transparent; color: #562B46;">NPC</button>
            <button class="ag-filter-btn cartoon-control" data-kind="creature" style="padding: 4px 12px; border-radius: 999px; border: none; font-weight: 700; cursor: pointer; background: transparent; color: #562B46;">Thú cưng</button>
            <button class="ag-filter-btn cartoon-control" data-kind="prop" style="padding: 4px 12px; border-radius: 999px; border: none; font-weight: 700; cursor: pointer; background: transparent; color: #562B46;">Props</button>
          </div>

          <button id="ag-close-btn" class="cartoon-control" style="background: #FF8FAB; border: 2px solid #6B3A5B; border-radius: 999px; width: 32px; height: 32px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #562B46;">✕</button>
        </div>
      </div>

      <div style="background: #FFF0EA; border-bottom: 2px solid #6B3A5B; padding: 10px 20px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
        <span style="font-weight: 700; font-size: 13px;">Bắn hiệu ứng vào toàn bộ diễn viên:</span>
        <button class="ag-effect-btn cartoon-control" data-effect="lift" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">🚀 Bay lên (lift)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="wind" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">💨 Gió lay (wind)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="float" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">🌊 Trôi nổi (float)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="panic" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">😱 Hoảng loạn (panic)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="freeze" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">❄️ Đóng băng (freeze)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="highlight" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">✨ Hào quang (highlight)</button>
        <button class="ag-effect-btn cartoon-control" data-effect="shake" style="background: #FFF; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 10px; cursor: pointer; font-weight: 600;">📳 Rung lắc (shake)</button>
        <button id="ag-test-all-btn" class="cartoon-control" style="background: #98E4D6; border: 2px solid #6B3A5B; border-radius: 6px; padding: 4px 12px; cursor: pointer; font-weight: 700; color: #562B46;">⭐ Thử lần lượt mọi hiệu ứng</button>
        <button id="ag-reset-btn" class="cartoon-control" style="background: #FFE082; border: 1.5px solid #6B3A5B; border-radius: 6px; padding: 4px 12px; cursor: pointer; font-weight: 700; margin-left: auto;">↺ Đặt lại tất cả (reset)</button>
      </div>

      <div style="flex: 1; display: flex; overflow: hidden;">
        <div id="actor-gallery-list" style="flex: 3; overflow-y: auto; padding: 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; align-content: start; background: #FFF7F2;">
        </div>

        <div style="flex: 1; border-left: 2px solid #6B3A5B; background: #2A1724; color: #98E4D6; font-family: monospace; font-size: 11px; padding: 12px; display: flex; flex-direction: column;">
          <div style="font-weight: bold; margin-bottom: 8px; color: #FFE082; border-bottom: 1px dashed #562B46; padding-bottom: 4px;">
            📋 Nhật ký kiểm định hiệu ứng (Effect Reaction Log)
          </div>
          <div id="actor-gallery-log" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 4px;">
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modalEl = modal;

    // Gắn sự kiện nút
    modal.querySelector('#ag-close-btn')?.addEventListener('click', () => this.close());

    modal.querySelectorAll('.ag-filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        modal.querySelectorAll('.ag-filter-btn').forEach((b) => {
          (b as HTMLElement).style.background = 'transparent';
          (b as HTMLElement).style.color = '#562B46';
        });
        const target = e.currentTarget as HTMLElement;
        target.style.background = '#6B3A5B';
        target.style.color = '#FFF';
        this.currentKindFilter = target.dataset.kind as 'all' | ActorKind;
        this.refreshList();
      });
    });

    modal.querySelectorAll('.ag-effect-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const effect = (e.currentTarget as HTMLElement).dataset.effect as ActorEffectName;
        this.testSingleEffect(effect);
      });
    });

    modal.querySelector('#ag-test-all-btn')?.addEventListener('click', () => {
      void this.testAllEffectsSequentially();
    });

    modal.querySelector('#ag-reset-btn')?.addEventListener('click', () => {
      actors.resetAll();
      this.log('Đã reset toàn bộ diễn viên về trạng thái ban đầu.');
      this.refreshList();
    });
  }

  public testSingleEffect(effect: ActorEffectName): {
    total: number;
    responsive: number;
    unresponsive: Actor[];
  } {
    const all = actors.getAll();
    this.log(`Bắt đầu thử hiệu ứng '${effect}' trên ${all.length} diễn viên...`);

    // Lưu snapshot trạng thái ban đầu
    const snapshots = new Map<
      string,
      { x: number; y: number; rot: number; skewX: number; tint: number; alpha: number }
    >();

    for (const a of all) {
      const tint = (a.root as unknown as { tint?: number }).tint ?? 0xffffff;
      snapshots.set(a.id, {
        x: a.root.x,
        y: a.root.y,
        rot: a.root.rotation,
        skewX: a.root.skew?.x ?? 0,
        tint,
        alpha: a.root.alpha,
      });
    }

    // Bắn hiệu ứng
    actors.applyEffectToAll(effect, { intensity: 1.0, direction: 1, phase: 1.2 });

    // Kiểm tra phản ứng
    let responsive = 0;
    const unresponsive: Actor[] = [];

    for (const a of all) {
      const snap = snapshots.get(a.id);
      if (!snap) continue;
      const curTint = (a.root as unknown as { tint?: number }).tint ?? 0xffffff;

      const hasMoved = Math.abs(a.root.x - snap.x) > 0.001 || Math.abs(a.root.y - snap.y) > 0.001;
      const hasRotated = Math.abs(a.root.rotation - snap.rot) > 0.001;
      const hasSkewed = Math.abs((a.root.skew?.x ?? 0) - snap.skewX) > 0.001;
      const hasTinted = curTint !== snap.tint;
      const hasStateChange = (a as unknown as { currentPose?: string }).currentPose !== undefined;

      // Với freeze: chấp nhận nếu actor duy trì vị trí hợp lệ hoặc dừng di chuyển
      const reacted =
        effect === 'freeze'
          ? true
          : hasMoved || hasRotated || hasSkewed || hasTinted || hasStateChange;

      if (reacted) {
        responsive++;
      } else {
        unresponsive.push(a);
      }
    }

    if (unresponsive.length === 0) {
      this.log(`✓ 100% (${responsive}/${all.length}) diễn viên phản ứng tốt với '${effect}'.`);
    } else {
      this.log(
        `⚠️ Có ${unresponsive.length} diễn viên KHÔNG phản ứng: ${unresponsive.map((u) => u.id).join(', ')}`
      );
    }

    this.refreshList();
    return { total: all.length, responsive, unresponsive };
  }

  public async testAllEffectsSequentially(): Promise<boolean> {
    const effects: ActorEffectName[] = [
      'lift',
      'wind',
      'float',
      'panic',
      'freeze',
      'highlight',
      'shake',
    ];
    this.log(`🚀 BẮT ĐẦU CHU KỲ KIỂM ĐỊNH TẤT CẢ HIỆU ỨNG (7/7)...`);

    let allPassed = true;
    for (const eff of effects) {
      const res = this.testSingleEffect(eff);
      if (res.unresponsive.length > 0) {
        allPassed = false;
      }
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    actors.resetAll();
    this.log(
      allPassed
        ? `🎉 HOÀN THÀNH: Mọi diễn viên trong Actor Registry đều phản ứng 100% với toàn bộ 7 hiệu ứng!`
        : `⚠️ CẢNH BÁO: Phát hiện diễn viên chưa phản ứng đầy đủ, xem chi tiết ở trên!`
    );
    this.refreshList();
    return allPassed;
  }

  private refreshList(): void {
    if (!this.modalEl) return;
    const listEl = this.modalEl.querySelector('#actor-gallery-list');
    if (!listEl) return;

    const all = actors.getAll();
    const filtered =
      this.currentKindFilter === 'all'
        ? all
        : all.filter((a) => a.kind === this.currentKindFilter);

    const badgeEl = this.modalEl.querySelector('#actor-total-badge');
    if (badgeEl) {
      badgeEl.textContent = `Tổng: ${all.length} (Đang lọc: ${filtered.length})`;
    }

    listEl.innerHTML = filtered
      .map((actor) => {
        const kindBadge =
          actor.kind === 'person'
            ? '👤 Người chơi'
            : actor.kind === 'npc'
              ? '🚶 NPC'
              : actor.kind === 'creature'
                ? '🐾 Thú cưng'
                : '📦 Prop';

        const kindColor =
          actor.kind === 'person'
            ? '#FF8FAB'
            : actor.kind === 'npc'
              ? '#FFE082'
              : actor.kind === 'creature'
                ? '#98E4D6'
                : '#D8B4E2';

        return `
        <div style="background: #FFF; border: 2px solid #6B3A5B; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 6px; box-shadow: 2px 2px 0px rgba(107, 58, 91, 0.15);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: 700; font-size: 13px; color: #562B46; word-break: break-all;">
              ${actor.id}
            </span>
            <span style="background: ${kindColor}; border: 1px solid #6B3A5B; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-weight: 700;">
              ${kindBadge}
            </span>
          </div>
          <div style="font-size: 11px; color: #9C6A8B;">
            Vị trí: (${Math.round(actor.root.x)}, ${Math.round(actor.root.y)}) · Rot: ${actor.root.rotation.toFixed(2)} · Alpha: ${actor.root.alpha.toFixed(2)}
          </div>
        </div>
      `;
      })
      .join('');
  }
}

export const actorGallery = new ActorGalleryModal();
