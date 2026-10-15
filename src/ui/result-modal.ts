import type { PickResult, Person } from '../core/types';
import { globalEventBus } from '../core/event-bus';
import { exportResultToCanvas } from './export-canvas';
import { renderPortraitDataUrl } from '../world/character-builder';
import { captionsEnabled } from '../core/quips';
import { icons } from './icons';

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
  private resizeObserver: ResizeObserver | null = null;
  private unsubscribeClose?: () => void;

  constructor(container: HTMLElement, callbacks: ResultModalCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Lắng nghe sự kiện modal:result:close từ Engine để tự động đóng ResultModal khi lượt mới bắt đầu
    this.unsubscribeClose = globalEventBus.on('modal:result:close', () => {
      if (this.isOpen || this.isChipVisible) {
        this.close();
      }
    });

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

    // Tự động thu gọn thành chip ở góc sau 10 giây nếu người dùng không bấm
    this.clearAutoCollapse();
    this.autoCollapseTimeout = setTimeout(() => {
      if (this.isOpen) {
        this.minimizeToChip();
      }
    }, 10000);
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
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.container.innerHTML = '';
  }

  public destroy(): void {
    this.close();
    if (this.unsubscribeClose) {
      this.unsubscribeClose();
      this.unsubscribeClose = undefined;
    }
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

  /**
   * Thuật toán Fit-Text: Tự động đo bề rộng tên và giảm font-size từng bước
   * cho đến khi vừa khít khung chứa, TUYỆT ĐỐI không bị tràn dòng hay cắt chữ.
   */
  private applyFitText(): void {
    const cardEl = this.container.querySelector('.result-compact-card') as HTMLElement | null;
    if (!cardEl) return;

    const nameElements = cardEl.querySelectorAll<HTMLElement>('.victim-name-fit');
    nameElements.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;

      const scale = this.displayScale;
      const count = this.currentResult?.chosen.length || 1;

      // Font size khởi điểm dựa theo scale và số lượng người trúng
      let startSize = 22;
      if (scale === 'projector') {
        startSize = count <= 2 ? 46 : count <= 4 ? 36 : count <= 8 ? 28 : 22;
      } else if (scale === 'large') {
        startSize = count <= 2 ? 30 : count <= 4 ? 24 : count <= 8 ? 20 : 16;
      } else {
        startSize = count <= 2 ? 20 : count <= 4 ? 17 : 14;
      }

      if (el.style) {
        el.style.fontSize = `${startSize}px`;
        el.style.whiteSpace = 'nowrap';
        el.style.display = 'inline-block';
        el.style.maxWidth = '100%';

        let currentSize = startSize;
        const availableWidth = parent.clientWidth - 10;
        if (availableWidth > 20) {
          while (el.scrollWidth > availableWidth && currentSize > 11) {
            currentSize -= 1;
            el.style.fontSize = `${currentSize}px`;
          }
        }
      }
    });
  }

  private render(): void {
    if (!this.currentResult) {
      this.container.innerHTML = '';
      return;
    }

    const res = this.currentResult;
    const modeActionText =
      res.modeId === 'claw'
        ? 'người bị gắp'
        : res.modeId === 'tsunami'
        ? 'người trong bóng nước'
        : res.modeId === 'pelican'
        ? 'người trong bọc mỏ'
        : res.modeId === 'aura-dog'
        ? 'người được Cụ Chó điểm'
        : 'người bị hút';

    // 1. KHI ĐANG THU GỌN THÀNH CHIP Ở GÓC
    if (this.isChipVisible && !this.isOpen) {
      const namesStr = res.chosen.map((p) => p.name).join(', ');
      this.container.innerHTML = `
        <div class="result-corner-chip" id="btn-expand-result-chip" role="button" tabindex="0" title="Bấm để xem lại kết quả chi tiết">
          <span class="chip-badge">Vòng ${res.round}</span>
          <span class="chip-names">${this.escapeHtml(namesStr)}</span>
          <button class="chip-close-btn" id="btn-dismiss-result-chip" title="Đóng chip">${icons.close}</button>
        </div>
      `;

      const expandBtn = document.getElementById('btn-expand-result-chip');
      if (expandBtn) {
        expandBtn.onclick = (e) => {
          if ((e.target as HTMLElement).closest('.chip-close-btn')) {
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

    // 2. KHI HIỆN POPUP KẾT QUẢ ĐẦY ĐỦ
    if (this.isOpen) {
      const isCaptionsOn = captionsEnabled();
      const chosenCount = res.chosen.length;

      // Tính layout lưới tự chia ô theo số lượng người trúng
      let gridClass = 'grid-single';
      if (chosenCount === 2) gridClass = 'grid-double';
      else if (chosenCount >= 3 && chosenCount <= 4) gridClass = 'grid-quad';
      else if (chosenCount >= 5 && chosenCount <= 8) gridClass = 'grid-octo';
      else if (chosenCount > 8) gridClass = 'grid-many';

      const cardsHtml = res.chosen
        .map((p: Person) => {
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

          const quip = isCaptionsOn ? res.quips[p.id] || defaultQuip : null;
          const portraitUrl = renderPortraitDataUrl(p, 96);
          const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';

          return `
            <div class="compact-victim-row ${this.displayScale}">
              <img src="${portraitUrl}" class="compact-victim-avatar" alt="${this.escapeHtml(p.name)}" />
              <div class="compact-victim-info">
                <div class="compact-victim-name">
                  <strong class="victim-name-fit">${this.escapeHtml(p.name)}</strong>
                  <span class="compact-victim-gender">${genderLabel}</span>
                </div>
                ${quip ? `<div class="compact-victim-quip">"${this.escapeHtml(quip)}"</div>` : ''}
              </div>
            </div>
          `;
        })
        .join('');

      this.container.innerHTML = `
        <div class="result-floating-overlay" id="result-floating-overlay">
          <div class="result-compact-card scale-${this.displayScale} count-${chosenCount}" role="dialog" aria-modal="true" aria-label="Kết quả lượt bốc">
            <div class="result-compact-header">
              <span class="result-round-pill">Vòng ${res.round} · ${chosenCount} ${modeActionText}</span>
              
              <!-- Nút chuyển đổi kích cỡ hiển thị nhanh (Vừa / Lớn / Máy chiếu) -->
              <div class="result-scale-selector" role="group" aria-label="Cỡ hiển thị kết quả">
                <button class="btn-scale-opt ${this.displayScale === 'medium' ? 'active' : ''}" data-scale="medium" title="Cỡ vừa">Vừa</button>
                <button class="btn-scale-opt ${this.displayScale === 'large' ? 'active' : ''}" data-scale="large" title="Cỡ lớn">Lớn</button>
                <button class="btn-scale-opt ${this.displayScale === 'projector' ? 'active' : ''}" data-scale="projector" title="Cỡ rất lớn cho máy chiếu">Máy chiếu</button>
              </div>

              <button class="result-compact-close" id="btn-minimize-result" title="Thu gọn thành chip ở góc (Esc)">
                ${icons.close}
              </button>
            </div>

            <div class="result-compact-body ${gridClass}">
              ${cardsHtml}
            </div>

            <div class="result-compact-actions">
              <button id="btn-result-pick-next" class="btn-pick btn-compact-pick">
                <span>Tiếp tục</span>
                <span class="btn-shortcut-hint">Space</span>
              </button>
              <button id="btn-result-export" class="btn-secondary btn-compact-sub" title="Xuất ảnh kết quả độ nét cao để chia sẻ">
                ${icons.camera} <span>Xuất ảnh</span>
              </button>
              <button id="btn-result-reroll" class="btn-secondary btn-compact-sub">
                ${icons.refresh} <span>Bốc lại</span>
              </button>
            </div>
          </div>
        </div>
      `;

      this.bindEvents();
      // Áp dụng thuật toán Fit-Text ngay sau khi render
      this.applyFitText();

      // Quan sát thay đổi kích cỡ để tự động fit lại chữ
      if (typeof ResizeObserver !== 'undefined') {
        if (this.resizeObserver) {
          this.resizeObserver.disconnect();
          this.resizeObserver = null;
        }
        const cardEl = this.container.querySelector('.result-compact-card');
        if (cardEl) {
          this.resizeObserver = new ResizeObserver(() => {
            this.applyFitText();
          });
          this.resizeObserver.observe(cardEl);
        }
      }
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
        exportBtn.innerHTML = `<span>Đang tạo...</span>`;
        try {
          await exportResultToCanvas(this.currentResult!);
        } finally {
          exportBtn.removeAttribute('disabled');
          exportBtn.innerHTML = `${icons.camera} <span>Xuất ảnh</span>`;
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
