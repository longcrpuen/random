import type { PickResult, Person } from '../core/types';
import { globalEventBus } from '../core/event-bus';
import { exportResultToCanvas } from './export-canvas';
import { renderPortraitDataUrl } from '../world/character-builder';
import { captionsEnabled } from '../core/quips';
import { icons } from './icons';
import { audio } from '../audio/api';
import { escapeHtml, sanitizeImageUrl, installFocusTrap } from './dom-utils';

export type ResultDisplayScale = 'single';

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
  public readonly displayScale: string = 'single';
  private resizeObserver: ResizeObserver | null = null;
  private resizeDebounce: ReturnType<typeof setTimeout> | null = null;
  private unsubscribeClose?: () => void;
  private lastFanfareTimeMs: number = 0;
  private cleanupFocusTrap: (() => void) | null = null;

  constructor(container: HTMLElement, callbacks: ResultModalCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Lắng nghe sự kiện modal:result:close từ Engine để tự động đóng ResultModal khi lượt mới bắt đầu
    this.unsubscribeClose = globalEventBus.on('modal:result:close', () => {
      if (this.isOpen || this.isChipVisible) {
        this.close();
      }
    });
  }

  public setDisplayScale(_scale?: string): void {
    void _scale;
    // Mốc M1: Chỉ còn một bố cục duy nhất tự thích nghi theo N, bỏ qua các cỡ cũ
    if (this.isOpen) {
      this.render();
    }
  }

  public show(result: PickResult): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('modal-open');
    }
    if (this.resizeDebounce) {
      clearTimeout(this.resizeDebounce);
      this.resizeDebounce = null;
    }
    this.currentResult = result;
    this.isOpen = true;
    this.isChipVisible = false;
    this.render();
    globalEventBus.emit('modal:result:show', { result });
    globalEventBus.emit('modal:result:visibility', { visible: true });

    // 4Y-08: Bảo hiểm phát âm thanh chúc mừng chiến thắng (claw_win + result_pop) có chống trùng lặp:
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastFanfareTimeMs > 300) {
      this.lastFanfareTimeMs = nowMs;
      try {
        audio.play('claw_win');
        audio.play('result_pop');
      } catch {
        // ignore audio failure
      }
    }

    // Lắng nghe phím tắt Space & Escape khi modal mở
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
      window.addEventListener('keydown', this.handleKeyDown, true);
    }

    this.releaseFocusTrap();
    this.cleanupFocusTrap = installFocusTrap(this.container);

    // Tự động thu gọn thành chip ở góc sau 10 giây nếu người dùng không bấm
    this.clearAutoCollapse();
    this.autoCollapseTimeout = setTimeout(() => {
      if (this.isOpen) {
        this.minimizeToChip();
      }
    }, 10000);
  }

  public minimizeToChip(): void {
    this.releaseFocusTrap();
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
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
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('modal-open');
    }
    this.isOpen = true;
    this.isChipVisible = false;
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
      window.addEventListener('keydown', this.handleKeyDown, true);
    }
    globalEventBus.emit('modal:result:visibility', { visible: true });
    this.render();
    this.releaseFocusTrap();
    this.cleanupFocusTrap = installFocusTrap(this.container);
  }

  public close(): void {
    this.releaseFocusTrap();
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
    this.isOpen = false;
    this.isChipVisible = false;
    this.clearAutoCollapse();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
    }
    if (this.resizeDebounce) {
      clearTimeout(this.resizeDebounce);
      this.resizeDebounce = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    globalEventBus.emit('modal:result:visibility', { visible: false });
    this.container.innerHTML = '';
  }

  private releaseFocusTrap(): void {
    if (this.cleanupFocusTrap) {
      const cleanup = this.cleanupFocusTrap;
      this.cleanupFocusTrap = null;
      cleanup();
    }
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

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      return;
    }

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
    const count = this.currentResult?.chosen.length || 1;
    const is1080p = typeof window !== 'undefined' ? window.innerWidth >= 1200 : true;

    nameElements.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;

      // 4A-06: Cỡ tự thích nghi theo số người:
      // - N=1..2: font-size >= 28px ở 1080p, font-weight 800
      // - N=3..4: font-size >= 24px ở 1080p, font-weight 700
      // - N>=5: font-size >= 20px ở 1080p, font-weight 700
      let startSize = 28;
      let minSize = is1080p ? 20 : 14;

      if (count === 1) {
        startSize = is1080p ? 46 : 36;
        minSize = is1080p ? 28 : 20;
      } else if (count === 2) {
        startSize = is1080p ? 34 : 28;
        minSize = is1080p ? 28 : 18;
      } else if (count <= 4) {
        startSize = is1080p ? 30 : 24;
        minSize = is1080p ? 24 : 16;
      } else if (count <= 8) {
        startSize = is1080p ? 26 : 22;
        minSize = is1080p ? 24 : 14;
      } else {
        startSize = is1080p ? 24 : 20;
        minSize = is1080p ? 24 : 14;
      }

      if (el.style) {
        el.style.fontSize = `${startSize}px`;
        // Cho phép xuống tối đa 2 dòng tại khoảng trắng theo M1/F1, không ngắt giữa từ
        el.style.whiteSpace = 'normal';
        el.style.wordBreak = 'normal';
        el.style.overflowWrap = 'break-word';
        el.style.lineHeight = '1.18';
        el.style.display = 'block';
        el.style.maxWidth = '100%';

        let currentSize = startSize;
        const availableWidth = parent.clientWidth - 4;
        const getMaxHeight = (size: number) => size * 1.18 * 2.3; // Tối đa 2 dòng chữ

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
        const curSize = parseFloat(el.style.fontSize) || 24;
        const maxH = curSize * 1.18 * 2.4; // Tối đa 2 dòng chữ theo mốc M1
        if (
          (parent && el.scrollWidth > parent.clientWidth + 4) ||
          el.scrollHeight > maxH + 4
        ) {
          hasNameOverflow = true;
        }
      });

      return isOutViewport || isBodyOverflow || hasNameOverflow;
    };

    if (!checkOverflow()) {
      return; // Không tràn, hoàn hảo
    }

    // TIER 1: Hạ cỡ chữ toàn bộ tên
    const is1080p = typeof window !== 'undefined' && window.innerWidth >= 1800;
    const minAllowed = is1080p ? 24 : 14;
    let step = 0;
    while (checkOverflow() && step < 6) {
      step++;
      nameEls.forEach((el) => {
        const cur = parseFloat(el.style.fontSize) || 24;
        if (cur > minAllowed) {
          el.style.fontSize = `${Math.max(minAllowed, cur - 2)}px`;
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
            <span class="emergency-trophy">${icons.trophy}</span>
            <strong class="emergency-name victim-name-fit">${escapeHtml(p.name)}</strong>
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
          <span class="chip-names">${escapeHtml(namesStr)}</span>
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
      // 4S-04: Kiểm tra trạng thái Chế độ Trình chiếu NGAY TRƯỚC KHI tạo DOM
      const isPresentation =
        typeof document !== 'undefined' &&
        (Boolean(document.body?.classList?.contains('presentation-mode')) ||
         Boolean(document.documentElement?.classList?.contains('presentation-mode')));
      const targetScale = isPresentation ? '1.22' : '1';
      const presClass = isPresentation ? 'is-presentation-result' : '';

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
          const safeUserAvatar =
            sanitizeImageUrl(p.customAvatar) ||
            sanitizeImageUrl(p.avatar) ||
            sanitizeImageUrl(p.avatarUrl);
          const portraitUrl =
            safeUserAvatar ??
            renderPortraitDataUrl(
              { ...p, customAvatar: undefined, avatar: undefined, avatarUrl: undefined },
              96
            );
          const safePortraitUrl = escapeHtml(portraitUrl);
          const safeName = escapeHtml(p.name);
          const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';

          if (chosenCount === 1) {
            return `
              <div class="compact-victim-row single-mode vertical-card">
                <div class="hero-portrait-wrapper">
                  <img src="${safePortraitUrl}" class="compact-victim-avatar hero-avatar" alt="${safeName}" />
                </div>
                <div class="compact-victim-info hero-info">
                  <div class="compact-victim-name hero-name-box">
                    <strong class="victim-name-fit hero-name">${safeName}</strong>
                  </div>
                  <span class="hero-gender-badge compact-victim-gender">${genderLabel}</span>
                  ${quip ? `<div class="compact-victim-quip hero-quip">"${escapeHtml(quip)}"</div>` : ''}
                </div>
              </div>
            `;
          }

          return `
            <div class="compact-victim-row multi-mode vertical-card ${chosenCount === 2 ? 'double-mode' : ''}">
              <div class="multi-portrait-wrapper">
                <img src="${safePortraitUrl}" class="compact-victim-avatar" alt="${safeName}" />
              </div>
              <div class="compact-victim-info">
                <div class="compact-victim-name">
                  <strong class="victim-name-fit">${safeName}</strong>
                </div>
                <span class="compact-victim-gender">${genderLabel}</span>
                ${quip && chosenCount <= 6 ? `<div class="compact-victim-quip">"${escapeHtml(quip)}"</div>` : ''}
              </div>
            </div>
          `;
        })
        .join('');

      const namesListJoined = res.chosen.map((p) => escapeHtml(p.name)).join(', ');

      this.container.innerHTML = `
        <div class="result-floating-overlay ${presClass}" id="result-floating-overlay" style="--result-target-scale: ${targetScale};">
          <div class="result-compact-card count-${chosenCount} ${chosenCount === 1 ? 'is-single' : 'is-multi'}" role="dialog" aria-modal="true" aria-label="Kết quả lượt bốc">
            <!-- Họa tiết cute tri ân phụ nữ 20/10 nhẹ nhàng (💖/🌸 asserted by phase3g-result-modal.test.ts) -->
            <div class="result-cute-decorations" aria-hidden="true">
              <span class="cute-heart heart-top-right">💖</span>
              <span class="cute-petal petal-bottom-right">🌸</span>
              <span class="cute-confetti confetti-bottom-left">${icons.sparkle}</span>
            </div>

            <div class="result-compact-header">
              <span class="result-round-pill">Vòng ${res.round} · ${chosenCount} ${modeActionText}</span>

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
                <span class="visually-hidden">Space</span>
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

      // 4S-04: Quan sát thay đổi kích cỡ để tự động fit lại chữ khi cửa sổ thay đổi (bỏ qua lần kích hoạt mount đầu tiên)
      if (typeof ResizeObserver !== 'undefined') {
        if (this.resizeObserver) {
          this.resizeObserver.disconnect();
          this.resizeObserver = null;
        }
        if (this.resizeDebounce) {
          clearTimeout(this.resizeDebounce);
          this.resizeDebounce = null;
        }
        const cardEl = this.container.querySelector('.result-compact-card');
        if (cardEl) {
          let isInitialMount = true;
          this.resizeObserver = new ResizeObserver(() => {
            if (isInitialMount) {
              isInitialMount = false;
              return; // Bỏ qua lần đo đầu tiên vì fit-text & guardrails đã chạy đồng bộ
            }
            if (this.resizeDebounce) clearTimeout(this.resizeDebounce);
            this.resizeDebounce = setTimeout(() => {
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
  }
}
