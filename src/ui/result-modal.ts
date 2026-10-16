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

function renderGarlandSvg(position: 'top' | 'bottom'): string {
  if (position === 'top') {
    return `<svg class="garland-svg top" viewBox="0 0 240 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M10 20 Q120 4 230 20" stroke="#f72585" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.45"/><circle cx="120" cy="10" r="5" fill="#ff8fab"/><circle cx="120" cy="10" r="2" fill="#ffe082"/><circle cx="70" cy="14" r="4.2" fill="#ff758f"/><circle cx="70" cy="14" r="1.8" fill="#ffe082"/><circle cx="170" cy="14" r="4.2" fill="#ff758f"/><circle cx="170" cy="14" r="1.8" fill="#ffe082"/><ellipse cx="95" cy="12" rx="3.5" ry="1.8" fill="#98e4d6" transform="rotate(-15 95 12)"/><ellipse cx="145" cy="12" rx="3.5" ry="1.8" fill="#98e4d6" transform="rotate(15 145 12)"/></svg>`;
  }
  return `<svg class="garland-svg bottom" viewBox="0 0 240 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M10 8 Q120 24 230 8" stroke="#f72585" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.45"/><circle cx="120" cy="18" r="5" fill="#ff8fab"/><circle cx="120" cy="18" r="2" fill="#ffe082"/><circle cx="70" cy="14" r="4.2" fill="#ff758f"/><circle cx="70" cy="14" r="1.8" fill="#ffe082"/><circle cx="170" cy="14" r="4.2" fill="#ff758f"/><circle cx="170" cy="14" r="1.8" fill="#ffe082"/><ellipse cx="95" cy="16" rx="3.5" ry="1.8" fill="#98e4d6" transform="rotate(15 95 16)"/><ellipse cx="145" cy="16" rx="3.5" ry="1.8" fill="#98e4d6" transform="rotate(-15 145 16)"/></svg>`;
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
    globalEventBus.emit('modal:result:show', { result });
    globalEventBus.emit('modal:result:visibility', { visible: true });

    // Lắng nghe phím tắt Space & Escape khi modal mở
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
      window.addEventListener('keydown', this.handleKeyDown, true);
    }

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
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
    }
    globalEventBus.emit('modal:result:visibility', { visible: false });
    this.render();
  }

  public expandFromChip(): void {
    this.isOpen = true;
    this.isChipVisible = false;
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
      window.addEventListener('keydown', this.handleKeyDown, true);
    }
    globalEventBus.emit('modal:result:visibility', { visible: true });
    this.render();
  }

  public close(): void {
    this.isOpen = false;
    this.isChipVisible = false;
    this.clearAutoCollapse();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    globalEventBus.emit('modal:result:visibility', { visible: false });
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
   * cho đến khi vừa khít khung chứa, hỗ trợ nhiều dòng nếu tên dài (1-40 ký tự),
   * cỡ tối thiểu >= 32px ở 1080p khi không gian cho phép.
   */
  /**
   * Thuật toán Fit-Text: Tự động đo bề rộng tên và giảm font-size từng bước
   * cho đến khi vừa khít khung chứa, hỗ trợ nhiều dòng nếu tên dài (1-40 ký tự),
   * cỡ tối thiểu >= 28px ở 1080p khi không gian cho phép (N=1 có thể lên đến 72px).
   */
  public applyFitText(): void {
    const cardEl = this.container.querySelector('.result-compact-card') as HTMLElement | null;
    if (!cardEl) return;

    const nameElements = cardEl.querySelectorAll<HTMLElement>('.victim-name-fit');
    const scale = this.displayScale;
    const count = this.currentResult?.chosen.length || 1;
    const is1080pOrProjector =
      scale === 'projector' ||
      (typeof window !== 'undefined' && window.innerWidth >= 1800);

    nameElements.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;

      // Font size khởi điểm dựa theo scale và số lượng người trúng
      let startSize = 28;
      let minSize = is1080pOrProjector ? 24 : 14;

      if (scale === 'projector') {
        startSize = count <= 2 ? 64 : count <= 4 ? 48 : count <= 8 ? 38 : 30;
        minSize = 26;
      } else if (count === 1) {
        if (is1080pOrProjector) {
          startSize = 68;
          minSize = 28;
        } else if (scale === 'large') {
          startSize = 52;
          minSize = 24;
        } else {
          startSize = 38;
          minSize = 24;
        }
      } else if (is1080pOrProjector) {
        startSize = count <= 2 ? 48 : count <= 4 ? 38 : count <= 8 ? 30 : 26;
        minSize = 24;
      } else if (scale === 'large') {
        startSize = count <= 2 ? 36 : count <= 4 ? 28 : count <= 8 ? 24 : 20;
        minSize = 18;
      } else {
        // scale === 'medium'
        startSize = count <= 2 ? 28 : count <= 4 ? 26 : 24;
        minSize = is1080pOrProjector ? 24 : 14;
      }

      if (el.style) {
        el.style.fontSize = `${startSize}px`;
        // Cho phép xuống tối đa 2 dòng tại khoảng trắng theo F1, không ngắt giữa từ
        el.style.whiteSpace = 'normal';
        el.style.wordBreak = 'normal';
        el.style.overflowWrap = 'break-word';
        el.style.lineHeight = '1.18';
        el.style.display = 'block';
        el.style.maxWidth = '100%';

        let currentSize = startSize;
        const availableWidth = parent.clientWidth - 4;
        const getMaxHeight = (size: number) => size * 1.18 * 2.3; // Tối đa 2 dòng chữ theo F1

        if (availableWidth > 20) {
          while (
            (el.scrollWidth > availableWidth || el.scrollHeight > getMaxHeight(currentSize)) &&
            currentSize > minSize
          ) {
            currentSize -= 1;
            el.style.fontSize = `${currentSize}px`;
          }
        }
      }
    });
  }

  /**
   * LAN CAN BẢO VỆ (3-TIER GUARDRAILS FALLBACK):
   * Tự động kiểm tra sau khi dựng:
   * 1. Toàn bộ tên người trúng có mặt 100% trong DOM.
   * 2. getBoundingClientRect nằm gọn trong viewport.
   * 3. scrollWidth <= clientWidth, không bị che khuất hay cắt chữ.
   * Nếu vi phạm:
   * - Tier 1: Tự động hạ cỡ chữ (step-down).
   * - Tier 2: Chuyển đổi sang bố cục danh sách gọn (layout-list).
   * - Tier 3: Bố cục chữ khẩn cấp (layout-emergency-text) đảm bảo 100% không bao giờ mất tên.
   */
  public applyGuardrails(): void {
    const cardEl = this.container.querySelector('.result-compact-card') as HTMLElement | null;
    const bodyEl = this.container.querySelector('.result-compact-body') as HTMLElement | null;
    if (!cardEl || !bodyEl || !this.currentResult) return;

    const res = this.currentResult;
    const viewportW = (typeof window !== 'undefined' ? window.innerWidth : 1920) || 1920;
    const viewportH = (typeof window !== 'undefined' ? window.innerHeight : 1080) || 1080;

    // 1. Kiểm tra toàn bộ tên người trúng có trong DOM
    const nameEls = Array.from(cardEl.querySelectorAll<HTMLElement>('.victim-name-fit'));
    const domNames = nameEls.map((el) => (el.textContent || '').trim());
    const missingPersons = res.chosen.filter(
      (p) => !domNames.some((n) => n === p.name || n.includes(p.name))
    );
    if (missingPersons.length > 0) {
      console.warn(`[LAN CAN BẢO VỆ] Phát hiện thiếu tên trong DOM (${missingPersons.length} người). Kích hoạt bố cục khẩn cấp!`);
      this.switchToEmergencyLayout();
      return;
    }

    // 2. Hàm kiểm tra tràn
    const checkOverflow = (): boolean => {
      const cardRect = cardEl.getBoundingClientRect();
      const isOutViewport =
        cardRect.left < 0 ||
        cardRect.right > viewportW + 2 ||
        cardRect.top < 0 ||
        cardRect.bottom > viewportH + 2;

      const isBodyOverflow =
        bodyEl.scrollWidth > bodyEl.clientWidth + 2 ||
        bodyEl.scrollHeight > bodyEl.clientHeight + 4;

      const nameElements = cardEl.querySelectorAll<HTMLElement>('.victim-name-fit');
      let hasNameOverflow = false;
      nameElements.forEach((el) => {
        const parent = el.parentElement;
        if (parent && (el.scrollWidth > parent.clientWidth + 2 || el.scrollHeight > parent.clientHeight + 4)) {
          hasNameOverflow = true;
        }
      });

      return isOutViewport || isBodyOverflow || hasNameOverflow;
    };

    if (!checkOverflow()) {
      return; // Không tràn, hoàn hảo
    }

    // TIER 1: Hạ cỡ chữ toàn bộ tên
    let step = 0;
    while (checkOverflow() && step < 6) {
      step++;
      nameEls.forEach((el) => {
        const cur = parseFloat(el.style.fontSize) || 24;
        if (cur > 14) {
          el.style.fontSize = `${cur - 2}px`;
        }
      });
    }

    if (!checkOverflow()) {
      return; // Đã đạt sau Tier 1
    }

    // TIER 2: Đổi sang bố cục danh sách (layout-list)
    if (!cardEl.classList.contains('layout-list')) {
      cardEl.classList.add('layout-list');
      bodyEl.className = 'result-compact-body layout-list-mode';
      this.applyFitText();
      if (!checkOverflow()) {
        return; // Đã đạt sau Tier 2
      }
    }

    // TIER 3: Bố cục chữ khẩn cấp (layout-emergency-text)
    this.switchToEmergencyLayout();
  }

  /**
   * Chuyển đổi sang Bố Cục Chữ Khẩn Cấp (Tier 3 Guardrail):
   * Tối ưu hiển thị 100% tất cả các tên dạng thẻ huân chương gọn nhẹ, zero overflow.
   */
  public switchToEmergencyLayout(): void {
    const cardEl = this.container.querySelector('.result-compact-card') as HTMLElement | null;
    const bodyEl = this.container.querySelector('.result-compact-body') as HTMLElement | null;
    if (!cardEl || !bodyEl || !this.currentResult) return;

    cardEl.classList.add('layout-emergency-text');
    bodyEl.className = 'result-compact-body layout-emergency-grid';

    const res = this.currentResult;
    bodyEl.innerHTML = res.chosen
      .map((p) => {
        const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';
        return `
          <div class="emergency-victim-pill">
            <span class="emergency-trophy">🏆</span>
            <strong class="emergency-name victim-name-fit">${this.escapeHtml(p.name)}</strong>
            <span class="emergency-gender">${genderLabel}</span>
          </div>
        `;
      })
      .join('');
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

      // Tính layout lưới tự chia ô theo số lượng người trúng (N = 1..20)
      let gridClass = 'grid-single grid-n-1';
      if (chosenCount === 2) gridClass = 'grid-double grid-n-2';
      else if (chosenCount === 3) gridClass = 'grid-triple grid-n-3';
      else if (chosenCount === 4) gridClass = 'grid-quad grid-n-4';
      else if (chosenCount >= 5 && chosenCount <= 6) gridClass = 'grid-octo grid-n-6';
      else if (chosenCount >= 7 && chosenCount <= 8) gridClass = 'grid-octo grid-n-8';
      else if (chosenCount >= 9 && chosenCount <= 10) gridClass = 'grid-many grid-n-10';
      else if (chosenCount >= 11 && chosenCount <= 12) gridClass = 'grid-many grid-n-12';
      else if (chosenCount >= 13 && chosenCount <= 16) gridClass = 'grid-many grid-n-16';
      else if (chosenCount >= 17) gridClass = 'grid-many grid-n-20';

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

          const quip = isCaptionsOn ? res.quips?.[p.id] || defaultQuip : null;
          const portraitUrl = renderPortraitDataUrl(p, 96);
          const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';

          if (this.displayScale === 'projector') {
            return `
              <div class="compact-victim-row projector-card vertical-card ${chosenCount <= 3 ? 'projector-hero-row' : ''}">
                <div class="projector-portrait-wrap">
                  <img src="${portraitUrl}" class="compact-victim-avatar hero-avatar projector-avatar" alt="${this.escapeHtml(p.name)}" />
                </div>
                <div class="projector-name-garland-wrap">
                  ${renderGarlandSvg('top')}
                  <div class="compact-victim-name projector-name-box">
                    <strong class="victim-name-fit hero-name projector-name">${this.escapeHtml(p.name)}</strong>
                  </div>
                  ${renderGarlandSvg('bottom')}
                </div>
                <span class="compact-victim-gender projector-gender">${genderLabel}</span>
                ${quip ? `<div class="compact-victim-quip hero-quip projector-quip">"${this.escapeHtml(quip)}"</div>` : ''}
              </div>
            `;
          }

          if (chosenCount === 1) {
            return `
              <div class="compact-victim-row single-mode vertical-card ${this.displayScale}">
                <div class="hero-portrait-wrapper">
                  <img src="${portraitUrl}" class="compact-victim-avatar hero-avatar" alt="${this.escapeHtml(p.name)}" />
                </div>
                <div class="compact-victim-info hero-info">
                  <div class="compact-victim-name hero-name-box">
                    <strong class="victim-name-fit hero-name">${this.escapeHtml(p.name)}</strong>
                  </div>
                  <span class="hero-gender-badge compact-victim-gender">${genderLabel}</span>
                  ${quip ? `<div class="compact-victim-quip hero-quip">"${this.escapeHtml(quip)}"</div>` : ''}
                </div>
              </div>
            `;
          }

          return `
            <div class="compact-victim-row multi-mode vertical-card ${this.displayScale}">
              <div class="multi-portrait-wrapper">
                <img src="${portraitUrl}" class="compact-victim-avatar" alt="${this.escapeHtml(p.name)}" />
              </div>
              <div class="compact-victim-info">
                <div class="compact-victim-name">
                  <strong class="victim-name-fit">${this.escapeHtml(p.name)}</strong>
                </div>
                <span class="compact-victim-gender">${genderLabel}</span>
                ${quip && chosenCount <= 6 ? `<div class="compact-victim-quip">"${this.escapeHtml(quip)}"</div>` : ''}
              </div>
            </div>
          `;
        })
        .join('');

      const namesListJoined = res.chosen.map((p) => this.escapeHtml(p.name)).join(', ');

      this.container.innerHTML = `
        <div class="result-floating-overlay" id="result-floating-overlay">
          <div class="result-compact-card scale-${this.displayScale} count-${chosenCount} ${chosenCount === 1 ? 'is-single' : 'is-multi'}" role="dialog" aria-modal="true" aria-label="Kết quả lượt bốc">
            <!-- Họa tiết cute tri ân phụ nữ 20/10 nhẹ nhàng -->
            <div class="result-cute-decorations" aria-hidden="true">
              <span class="cute-petal petal-top-left">🌸</span>
              <span class="cute-heart heart-top-right">💖</span>
              <span class="cute-petal petal-bottom-right">🌸</span>
              <span class="cute-confetti confetti-bottom-left">✨</span>
            </div>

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

            <!-- Dải băng thông báo dự phòng an toàn (ẩn theo F2 nhưng giữ trong DOM cho lan can) -->
            <div class="result-backup-ribbon visually-hidden" role="status" aria-label="Danh sách dự phòng người trúng">
              <span class="ribbon-sparkle">${icons.sparkle}</span>
              <span class="ribbon-label">Người trúng Vòng ${res.round}:</span>
              <strong class="ribbon-names-list">${namesListJoined}</strong>
            </div>

            <div class="result-compact-actions">
              <button id="btn-result-pick-next" class="btn-pick btn-compact-pick">
                <span>Bốc tiếp</span>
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
      // 1. Áp dụng thuật toán Fit-Text ngay sau khi render
      this.applyFitText();
      // 2. Kích hoạt Lan Can Bảo Vệ (Guardrails) kiểm soát tràn và khôi phục
      this.applyGuardrails();

      // Quan sát thay đổi kích cỡ để tự động fit lại chữ (debounce 120ms chống lag theo F3)
      if (typeof ResizeObserver !== 'undefined') {
        if (this.resizeObserver) {
          this.resizeObserver.disconnect();
          this.resizeObserver = null;
        }
        let resizeDebounce: ReturnType<typeof setTimeout> | null = null;
        const cardEl = this.container.querySelector('.result-compact-card');
        if (cardEl) {
          this.resizeObserver = new ResizeObserver(() => {
            if (resizeDebounce) clearTimeout(resizeDebounce);
            resizeDebounce = setTimeout(() => {
              this.applyFitText();
              this.applyGuardrails();
            }, 120);
          });
          this.resizeObserver.observe(cardEl);
        }
      }
    }
  }

  private bindEvents(): void {
    if (!this.container || typeof this.container.querySelector !== 'function') return;

    const minimizeBtn = this.container.querySelector<HTMLElement>('#btn-minimize-result');
    if (minimizeBtn) {
      minimizeBtn.onclick = () => this.minimizeToChip();
    }

    const nextBtn = this.container.querySelector<HTMLElement>('#btn-result-pick-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        this.close();
        this.callbacks.onPickNext();
      };
    }

    const exportBtn = this.container.querySelector<HTMLElement>('#btn-result-export');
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

    const rerollBtn = this.container.querySelector<HTMLElement>('#btn-result-reroll');
    if (rerollBtn) {
      rerollBtn.onclick = () => {
        this.close();
        this.callbacks.onReroll();
      };
    }

    // Các nút chuyển đổi kích cỡ hiển thị nhanh
    this.container.querySelectorAll?.('.btn-scale-opt')?.forEach((btn) => {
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
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
