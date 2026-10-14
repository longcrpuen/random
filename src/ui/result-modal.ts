import type { PickResult } from '../core/types';
import { exportResultToCanvas } from './export-canvas';

export interface ResultModalCallbacks {
  onPickNext: () => void;
  onReroll: () => void;
  onUndo: () => void;
}

export class ResultModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  public isChipVisible: boolean = false;
  private currentResult: PickResult | null = null;
  private callbacks: ResultModalCallbacks;
  private autoCollapseTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(container: HTMLElement, callbacks: ResultModalCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
  }

  public show(result: PickResult): void {
    this.currentResult = result;
    this.isOpen = true;
    this.isChipVisible = false;
    this.render();

    // Tự động thu gọn thành chip ở góc sau 6 giây nếu người dùng không bấm
    this.clearAutoCollapse();
    this.autoCollapseTimeout = setTimeout(() => {
      if (this.isOpen) {
        this.minimizeToChip();
      }
    }, 6000);
  }

  public minimizeToChip(): void {
    this.isOpen = false;
    this.isChipVisible = true;
    this.clearAutoCollapse();
    this.render();
  }

  public expandFromChip(): void {
    this.isOpen = true;
    this.isChipVisible = false;
    this.render();
  }

  public close(): void {
    this.isOpen = false;
    this.isChipVisible = false;
    this.clearAutoCollapse();
    this.container.innerHTML = '';
  }

  private clearAutoCollapse(): void {
    if (this.autoCollapseTimeout) {
      clearTimeout(this.autoCollapseTimeout);
      this.autoCollapseTimeout = null;
    }
  }

  private render(): void {
    if (!this.currentResult) {
      this.container.innerHTML = '';
      return;
    }

    const res = this.currentResult;

    // 1. KHI ĐANG THU GỌN THÀNH CHIP Ở GÓC (D3)
    const modeIcon =
      res.modeId === 'claw'
        ? '🕹️'
        : res.modeId === 'tsunami'
        ? '🌊'
        : res.modeId === 'pelican'
        ? '🦤'
        : res.modeId === 'aura-dog'
        ? '🐕'
        : '🛸';
    const modeActionText =
      res.modeId === 'claw'
        ? 'người bị gắp'
        : res.modeId === 'tsunami'
        ? 'người trong bóng khí'
        : res.modeId === 'pelican'
        ? 'người bị bồ nông nuốt'
        : res.modeId === 'aura-dog'
        ? 'người được Cụ Chó điểm danh'
        : 'người bị hút';

    if (this.isChipVisible && !this.isOpen) {
      const namesStr = res.chosen.map((p) => p.name).join(', ');
      this.container.innerHTML = `
        <div class="result-corner-chip" id="btn-expand-result-chip" role="button" tabindex="0" title="Bấm để xem lại kết quả chi tiết">
          <span class="chip-badge">${modeIcon} Vòng ${res.round}</span>
          <span class="chip-names">${this.escapeHtml(namesStr)}</span>
          <button class="chip-close-btn" id="btn-dismiss-result-chip" title="Đóng chip">✕</button>
        </div>
      `;

      const expandBtn = document.getElementById('btn-expand-result-chip');
      if (expandBtn) {
        expandBtn.onclick = (e) => {
          if ((e.target as HTMLElement).classList.contains('chip-close-btn')) {
            return;
          }
          this.expandFromChip();
        };
      }

      const dismissBtn = document.getElementById('btn-dismiss-result-chip');
      if (dismissBtn) {
        dismissBtn.onclick = (e) => {
          e.stopPropagation();
          this.close();
        };
      }
      return;
    }

    // 2. KHI HIỆN THẺ/POPUP GỌN PHÍA TRÊN GẦN UFO (D3)
    if (this.isOpen) {
      const cardsHtml = res.chosen
        .map((p) => {
          const defaultQuip =
            res.modeId === 'claw'
              ? 'Bị gắp trúng thưởng rồi!'
              : res.modeId === 'tsunami'
              ? 'Bồng bềnh trong bong bóng nước!'
              : res.modeId === 'pelican'
              ? 'Nằm êm trong bọc mỏ bồ nông!'
              : res.modeId === 'aura-dog'
              ? 'Được Cụ Chó chỉ gậy ban phước!'
              : 'Bị hút mất tăm mất tích!';
          const quip = res.quips[p.id] || defaultQuip;
          const avatarHtml = p.avatar
            ? `<img src="${p.avatar}" class="compact-victim-avatar" alt="${this.escapeHtml(p.name)}" />`
            : `<div class="compact-victim-avatar placeholder">${p.gender === 'nu' ? '♀' : p.gender === 'nam' ? '♂' : '★'}</div>`;

          return `
            <div class="compact-victim-row">
              ${avatarHtml}
              <div class="compact-victim-info">
                <div class="compact-victim-name">
                  <strong>${this.escapeHtml(p.name)}</strong>
                  <span class="compact-victim-gender">${p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác'}</span>
                </div>
                <div class="compact-victim-quip">"${this.escapeHtml(quip)}"</div>
              </div>
            </div>
          `;
        })
        .join('');

      this.container.innerHTML = `
        <div class="result-floating-overlay" id="result-floating-overlay">
          <div class="result-compact-card" role="dialog" aria-modal="true" aria-label="Kết quả lượt bốc">
            <div class="result-compact-header">
              <span class="result-round-pill">${modeIcon} Vòng ${res.round} · ${res.chosen.length} ${modeActionText}</span>
              <button class="result-compact-close" id="btn-minimize-result" title="Thu gọn thành chip ở góc">✕</button>
            </div>

            <div class="result-compact-body">
              ${cardsHtml}
            </div>

            <div class="result-compact-actions">
              <button id="btn-result-pick-next" class="btn-pick btn-compact-pick">
                Tiếp tục
                <span class="btn-shortcut-hint">Space</span>
              </button>
              <button id="btn-result-export" class="btn-secondary btn-compact-sub" title="Xuất ảnh kết quả độ nét cao để chia sẻ">
                📸 Xuất ảnh
              </button>
              <button id="btn-result-reroll" class="btn-secondary btn-compact-sub">
                🔄 Bốc lại
              </button>
            </div>
          </div>
        </div>
      `;

      this.bindEvents();
    }
  }

  private bindEvents(): void {
    const minimizeBtn = document.getElementById('btn-minimize-result');
    if (minimizeBtn) {
      minimizeBtn.onclick = () => this.minimizeToChip();
    }

    const nextBtn = document.getElementById('btn-result-pick-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        this.minimizeToChip();
        this.callbacks.onPickNext();
      };
    }

    const exportBtn = document.getElementById('btn-result-export');
    if (exportBtn && this.currentResult) {
      exportBtn.onclick = async () => {
        exportBtn.setAttribute('disabled', 'true');
        exportBtn.textContent = '⏳ Đang tạo...';
        try {
          await exportResultToCanvas(this.currentResult!);
        } finally {
          exportBtn.removeAttribute('disabled');
          exportBtn.textContent = '📸 Xuất ảnh';
        }
      };
    }

    const rerollBtn = document.getElementById('btn-result-reroll');
    if (rerollBtn) {
      rerollBtn.onclick = () => {
        this.close();
        this.callbacks.onReroll();
      };
    }
  }

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}

