import type { PickResult } from '../core/types';
import { exportResultToCanvas } from './export-canvas';

export type ResultDisplayScale = 'medium' | 'large' | 'projector';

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
  public displayScale: ResultDisplayScale = 'large';

  constructor(container: HTMLElement, callbacks: ResultModalCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Khôi phục cài đặt cỡ hiển thị từ localStorage
    if (typeof localStorage !== 'undefined') {
      const savedScale = localStorage.getItem('ai_bi_hut_result_scale') as ResultDisplayScale;
      if (savedScale && ['medium', 'large', 'projector'].includes(savedScale)) {
        this.displayScale = savedScale;
      }
    }
  }

  public setDisplayScale(scale: ResultDisplayScale): void {
    this.displayScale = scale;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('ai_bi_hut_result_scale', scale);
    }
    if (this.isOpen) {
      this.render();
    }
  }

  public show(result: PickResult): void {
    this.currentResult = result;
    this.isOpen = true;
    this.isChipVisible = false;
    this.render();

    // Lắng nghe phím tắt Space & Escape khi modal mở
    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keydown', this.handleKeyDown, true);

    // Tự động thu gọn thành chip ở góc sau 8 giây nếu người dùng không bấm
    this.clearAutoCollapse();
    this.autoCollapseTimeout = setTimeout(() => {
      if (this.isOpen) {
        this.minimizeToChip();
      }
    }, 8000);
  }

  public minimizeToChip(): void {
    this.isOpen = false;
    this.isChipVisible = true;
    this.clearAutoCollapse();
    window.removeEventListener('keydown', this.handleKeyDown, true);
    this.render();
  }

  public expandFromChip(): void {
    this.isOpen = true;
    this.isChipVisible = false;
    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keydown', this.handleKeyDown, true);
    this.render();
  }

  public close(): void {
    this.isOpen = false;
    this.isChipVisible = false;
    this.clearAutoCollapse();
    window.removeEventListener('keydown', this.handleKeyDown, true);
    this.container.innerHTML = '';
  }

  private clearAutoCollapse(): void {
    if (this.autoCollapseTimeout) {
      clearTimeout(this.autoCollapseTimeout);
      this.autoCollapseTimeout = null;
    }
  }

  /**
   * Xử lý phím tắt:
   * - Space: Đóng popup VÀ bắt đầu lượt mới ngay lập tức trong 1 lần bấm (tôn trọng setting)
   * - Esc: Đóng popup
   */
  private handleKeyDown = (e: KeyboardEvent) => {
    if (!this.isOpen) return;

    const target = e.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();

      const spaceDirectNext =
        typeof localStorage !== 'undefined'
          ? localStorage.getItem('ai_bi_hut_space_direct_next') !== 'false'
          : true;

      this.close();
      if (spaceDirectNext) {
        this.callbacks.onPickNext();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
    }
  };

  private render(): void {
    if (!this.currentResult) {
      this.container.innerHTML = '';
      return;
    }

    const res = this.currentResult;

    // 1. KHI ĐANG THU GỌN THÀNH CHIP Ở GÓC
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

    // 2. KHI HIỆN POPUP KẾT QUẢ RÕ RÀNG (CÓ HỖ TRỢ CHẾ ĐỘ MÁY CHIẾU PROJECTOR)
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
          <div class="result-compact-card scale-${this.displayScale}" role="dialog" aria-modal="true" aria-label="Kết quả lượt bốc">
            <div class="result-compact-header">
              <span class="result-round-pill">${modeIcon} Vòng ${res.round} · ${res.chosen.length} ${modeActionText}</span>
              
              <!-- Nút chuyển đổi kích cỡ hiển thị nhanh (Vừa / Lớn / Máy chiếu) -->
              <div class="result-scale-selector" role="group" aria-label="Cỡ hiển thị kết quả">
                <button class="btn-scale-opt ${this.displayScale === 'medium' ? 'active' : ''}" data-scale="medium" title="Cỡ vừa">Vừa</button>
                <button class="btn-scale-opt ${this.displayScale === 'large' ? 'active' : ''}" data-scale="large" title="Cỡ lớn">Lớn</button>
                <button class="btn-scale-opt ${this.displayScale === 'projector' ? 'active' : ''}" data-scale="projector" title="Cỡ rất lớn cho máy chiếu">Máy chiếu 📽️</button>
              </div>

              <button class="result-compact-close" id="btn-minimize-result" title="Thu gọn thành chip ở góc (Esc)">✕</button>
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
        this.close();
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

    // Các nút chuyển đổi kích cỡ hiển thị nhanh
    this.container.querySelectorAll('.btn-scale-opt').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const scale = (btn as HTMLElement).getAttribute('data-scale') as ResultDisplayScale;
        if (scale) {
          this.setDisplayScale(scale);
        }
      });
    });
  }

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}
