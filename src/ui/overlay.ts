import { store } from '../core/store';
import { modeRegistry } from '../modes/registry';
import { globalEventBus } from '../core/event-bus';
import { ListModal } from './list-modal';
import { SettingsModal } from './settings-modal';
import { ResultModal } from './result-modal';
import { CharacterMatrixModal } from './character-matrix-modal';
import { StyleInspectorModal } from './style-inspector-modal';
import { worldScene } from '../world/scene';
import type { PickResult } from '../core/types';
import { replaceSelectWithDropdown, CustomDropdown } from './custom-dropdown';
import { icons } from './icons';
import { engine, PickEngine, NoEligibleError, NoModeEnabledError } from '../core/engine';
import { isModeDisabled } from '../core/config';
import { getChoreoTimeScale, resetChoreoTimeScale } from '../core/choreo';
import { perfHUD } from './perf-hud';
import { stage } from '../world/stage';
import { BUILD_INFO } from '../core/build-info';
import './overflow-audit';

export class UIOverlay {
  private container: HTMLElement;
  private modalHost: HTMLElement;
  private lastResult: PickResult | null = null;
  private keydownListener: ((e: KeyboardEvent) => void) | null = null;

  // Thuộc tính UI
  public isBottomBarCollapsed: boolean = false;
  public isSideDrawerOpen: boolean = false;
  public sideDrawerTab: 'alive' | 'eliminated' = 'alive';
  public isPresentationMode: boolean = false;
  public isDebugMenuOpen: boolean = false;
  public isMoreMenuOpen: boolean = false;
  public isAnimatingRound: boolean = false;

  public getLastResult(): PickResult | null {
    return this.lastResult;
  }

  private listModal: ListModal;
  private settingsModal: SettingsModal;
  private resultModal: ResultModal;
  private matrixModal: CharacterMatrixModal;
  private styleInspectorModal: StyleInspectorModal;

  constructor(container: HTMLElement) {
    this.container = container;

    // Tạo host riêng cho modals bên ngoài overlay chính để không bị pointer-events chặn
    let host = document.getElementById('modal-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'modal-host';
      host.className = 'modal-host';
      host.setAttribute('data-ui', '');
      document.body.appendChild(host);
    }
    this.modalHost = host;

    this.styleInspectorModal = new StyleInspectorModal(this.modalHost);
    this.matrixModal = new CharacterMatrixModal(this.modalHost);
    this.listModal = new ListModal(this.modalHost);
    this.settingsModal = new SettingsModal(this.modalHost);
    this.resultModal = new ResultModal(this.modalHost, {
      onPickNext: () => this.handlePick(),
      onReroll: () => {
        store.undoLastRound();
        this.handlePick();
      },
      onUndo: () => {
        store.undoLastRound();
        this.lastResult = store.getState().history.slice(-1)[0] || null;
        this.render();
      },
    });
  }

  public init(): void {
    // Đăng ký container với Engine
    PickEngine.setContainer(this.container);

    this.render();

    // Cập nhật giao diện khi store thay đổi
    store.subscribe(() => {
      this.render();
    });

    // Lắng nghe sự kiện đóng result modal từ Engine
    globalEventBus.on('modal:result:close', () => {
      this.resultModal.close();
    });

    // Lắng nghe sự kiện lỗi từ Engine
    globalEventBus.on('round:error', ({ message }) => {
      this.showToast(message);
    });

    // Lắng nghe sự kiện hoạt cảnh: Ẩn UI khi diễn hoạt, Hiện lại khi xong
    globalEventBus.on('round:start', () => {
      this.hideUIForAnimation();
    });

    // Lắng nghe round:end từ Engine hoặc tự phát khi kết thúc hoạt cảnh
    globalEventBus.on('round:end', () => {
      this.restoreUIAfterAnimation();
    });

    // Lắng nghe phím tắt Space & Enter để bốc nhanh, P bật chế độ trình chiếu, F2/F3 debug
    this.keydownListener = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (this.isSideDrawerOpen) {
          this.isSideDrawerOpen = false;
          this.render();
          return;
        }
        if (this.isPresentationMode) {
          this.togglePresentationMode();
          return;
        }
      }

      if (e.key === 'p' || e.key === 'P' || e.key === 'F11') {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          this.togglePresentationMode();
          return;
        }
      }

      if (e.key === 'F4') {
        e.preventDefault();
        if (this.styleInspectorModal.isOpen) {
          this.styleInspectorModal.close();
        } else {
          this.styleInspectorModal.show();
        }
        return;
      }

      if (e.key === 'F3') {
        e.preventDefault();
        if (this.matrixModal.isOpen) {
          this.matrixModal.close();
        } else {
          this.matrixModal.show();
        }
        return;
      }

      if (e.key === 'F2') {
        e.preventDefault();
        worldScene.showDebugZOrder = !worldScene.showDebugZOrder;
        this.render();
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        perfHUD.toggle();
        this.render();
        return;
      }

      // Phím Space hoặc Enter để bốc nhanh
      if ((e.code === 'Space' || e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        if (
          this.listModal.isOpen ||
          this.settingsModal.isOpen ||
          this.matrixModal.isOpen ||
          this.styleInspectorModal.isOpen ||
          this.resultModal.isOpen
        ) {
          return;
        }
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          this.handlePick();
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.keydownListener);
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && this.isPresentationMode) {
          this.isPresentationMode = false;
          this.render();
        }
      });
    }
  }

  /**
   * Ẩn thanh tiêu đề và thanh điều khiển khi bắt đầu lượt bốc
   */
  private hideUIForAnimation(): void {
    this.isAnimatingRound = true;
    const header = this.container.querySelector('.header-bar');
    const bottomBar = this.container.querySelector('.slim-bottom-bar-wrapper');
    const fab = this.container.querySelector('.fab-container');

    if (header) header.classList.add('ui-animating-hidden');
    if (bottomBar) bottomBar.classList.add('ui-animating-hidden');
    if (fab) fab.classList.add('ui-animating-hidden');
  }

  /**
   * Khôi phục thanh tiêu đề và thanh điều khiển khi lượt bốc kết thúc
   */
  private restoreUIAfterAnimation(): void {
    this.isAnimatingRound = false;
    const header = this.container.querySelector('.header-bar');
    const bottomBar = this.container.querySelector('.slim-bottom-bar-wrapper');
    const fab = this.container.querySelector('.fab-container');

    if (header) header.classList.remove('ui-animating-hidden');
    if (bottomBar) bottomBar.classList.remove('ui-animating-hidden');
    if (fab) fab.classList.remove('ui-animating-hidden');
  }

  /**
   * Bật/tắt chế độ trình chiếu toàn màn hình
   */
  public togglePresentationMode(): void {
    this.isPresentationMode = !this.isPresentationMode;
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('presentation-mode', this.isPresentationMode);
    }
    if (this.isPresentationMode) {
      stage.enterPresentation().catch(() => {});
    } else {
      stage.exitPresentation().catch(() => {});
    }
    this.render();
  }

  public updateFPS(fps: number): void {
    const el = document.getElementById('fps-badge');
    if (el) {
      el.textContent = `${Math.round(fps)} FPS`;
    }
  }

  public destroy(): void {
    if (typeof document !== 'undefined') {
      document.body.classList.remove('presentation-mode');
    }
    if (this.keydownListener && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownListener);
      this.keydownListener = null;
    }
    this.listModal.close();
    this.settingsModal.close();
    this.resultModal.destroy();
    this.matrixModal.close();
    this.styleInspectorModal.close();
    perfHUD.destroy();
  }

  /**
   * Hiển thị thông báo toast dễ thương
   */
  public showToast(msg: string): void {
    const existing = document.getElementById('ui-cute-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'ui-cute-toast';
    toast.className = 'cute-toast-banner animate-pop';
    toast.innerHTML = `<span class="toast-sparkle">${icons.sparkle}</span> <span>${this.escapeHtml(msg)}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  }

  /**
   * CỔNG DUY NHẤT BẮT ĐẦU LƯỢT BỐC:
   * Kết nối toàn bộ các nút bấm và phím tắt tới engine.requestRound()
   * Tự động đóng ResultModal, re-entrancy guard chống bấm đúp
   */
  public async handlePick(): Promise<void> {
    const state = store.getState();
    if (state.isRunning) return;

    // Kiểm tra xem tất cả các chế độ có đang bị tắt không
    const allModesDisabled = !PickEngine.hasAnyModeEnabled(undefined, state.config.modeWeights);
    if (allModesDisabled) {
      this.showToast('Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.');
      return;
    }

    // Lọc những người thực sự hợp lệ (alive === true && weight > 0)
    const eligiblePool = PickEngine.getEligiblePool(state.persons);
    if (eligiblePool.length === 0) {
      this.showToast('Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.');
      return;
    }

    try {
      const result = await engine.requestRound({ container: this.container });
      if (result) {
        this.lastResult = result;
        this.resultModal.show(result);
      }
    } catch (err) {
      if (err instanceof NoModeEnabledError) {
        this.showToast('Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.');
      } else if (err instanceof NoEligibleError) {
        this.showToast('Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.');
      } else {
        console.error('Lỗi trong lượt bốc:', err);
      }
    } finally {
      this.restoreUIAfterAnimation();
    }
  }

  private render(): void {
    const state = store.getState();
    const activeList = store.getActiveList();
    const cleanListName = activeList.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();

    const alivePersons = state.persons.filter((p) => p.alive);
    const eliminatedPersons = state.persons.filter((p) => !p.alive);
    const eligiblePersons = PickEngine.getEligiblePool(state.persons);
    const eligibleCount = eligiblePersons.length;
    const aliveCount = alivePersons.length;
    const totalCount = state.persons.length;
    const isRunning = state.isRunning;
    const history = state.history;
    const allModes = modeRegistry.getAll();

    const noEligible = eligibleCount === 0;
    const allModesDisabled = !PickEngine.hasAnyModeEnabled(allModes, state.config.modeWeights);

    // A. CHẾ ĐỘ TRÌNH CHIẾU TOÀN MÀN HÌNH (LỖI 7)
    if (this.isPresentationMode) {
      if (typeof document !== 'undefined') {
        document.body.classList.add('presentation-mode');
      }
      const presDisabled = isRunning || noEligible || allModesDisabled;
      const presTitle = allModesDisabled
        ? 'Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.'
        : noEligible
        ? 'Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.'
        : 'Bốc người (Phím Space)';

      // 4C-01: Nút "Bốc!" LUÔN giữ nguyên chữ "BỐC!", tuyệt đối không đổi sang "Đang bốc: ..."
      const pickBtnLabel = 'BỐC!';

      this.container.innerHTML = `
        <div class="presentation-dock presentation-pick-bar presentation-bar" data-ui>
          <button id="btn-presentation-pick" class="cartoon-control btn-pick btn-presentation-pick presentation-pick-btn" ${presDisabled ? 'disabled' : ''} title="${presTitle}">
            <span>${pickBtnLabel}</span>
          </button>
          <div id="presentation-mode-dropdown-mount" class="presentation-dropdown-anchor"></div>
          <span class="cartoon-control presentation-count-chip presentation-status-chip">Còn lại: ${eligibleCount}/${totalCount} người</span>
          <button id="btn-exit-presentation" class="cartoon-control btn-presentation-exit" title="Thoát chế độ trình chiếu (Phím P hoặc Esc)">
            ${icons.close} <span>Thoát (P)</span>
          </button>
        </div>
      `;
      const presPickBtn = document.getElementById('btn-presentation-pick');
      if (presPickBtn) {
        presPickBtn.onclick = () => this.handlePick();
      }

      const dropdownMount = document.getElementById('presentation-mode-dropdown-mount');
      if (dropdownMount) {
        const modeOptions = [
          { value: 'surprise', label: '🎲 Bất ngờ' },
          ...allModes.map((m) => {
            const isOff = isModeDisabled(m.id, state.config.modeWeights);
            return {
              value: m.id,
              label: `${m.name}${isOff ? ' (tắt)' : ''}`,
              disabled: isOff,
            };
          }),
        ];
        const modeDropdown = new CustomDropdown({
          options: modeOptions,
          selectedValue: state.config.modeSelection,
          className: 'presentation-dropdown-pill',
          onChange: (val) => {
            store.updateConfig({ modeSelection: val as any });
          },
        });
        dropdownMount.appendChild(modeDropdown.root);
      }

      const exitBtn = document.getElementById('btn-exit-presentation');
      if (exitBtn) {
        exitBtn.onclick = () => this.togglePresentationMode();
      }
      return;
    } else {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('presentation-mode');
      }
    }

    // B. THANH TIÊU ĐỀ TRÊN CÙNG THU MỎNG
    const currentModeName =
      state.config.modeSelection === 'surprise'
        ? 'Bất ngờ'
        : modeRegistry.get(state.config.modeSelection)?.name || 'UFO';

    const choreoSpeed = getChoreoTimeScale();
    const metrics = engine.metrics;

    const headerHtml = `
      <header class="header-bar slim-header ${this.isAnimatingRound ? 'ui-animating-hidden' : ''}">
        <div class="game-brand">
          <span class="brand-icon">${icons.ufo}</span>
          <h1 class="game-title">Ai Bị Hút?</h1>
        </div>
        <button id="btn-open-list-modal" class="btn-header-pill" title="Quản lý danh sách thành viên">
          ${icons.list} <span class="header-btn-text">${this.escapeHtml(cleanListName)}</span>
        </button>
        <button id="btn-open-settings-modal" class="btn-header-pill" title="Cài đặt trò chơi">
          ${icons.settings} <span class="header-btn-text">Cài đặt</span>
        </button>
        <button id="btn-toggle-presentation" class="btn-header-pill" title="Bật chế độ trình chiếu toàn màn hình (Phím P)">
          ${icons.presentation} <span class="header-btn-text">Trình chiếu</span>
        </button>
        <div class="debug-menu-container">
          <button id="btn-toggle-debug-menu" class="btn-header-pill" title="Công cụ kiểm tra & gỡ lỗi">
            ${icons.debug} <span class="header-btn-text">Debug</span> ${icons.chevronDown}
          </button>
          <div id="debug-menu-dropdown" class="debug-dropdown ${this.isDebugMenuOpen ? 'show' : ''}">
            <!-- Chỉ báo tốc độ và nút đặt lại 1x -->
            <div class="debug-dropdown-item debug-speed-indicator" id="debug-speed-indicator">
              <span>Tốc độ: <strong>${choreoSpeed}x</strong></span>
              <button id="btn-reset-choreo-speed" class="btn-debug-reset" title="Đặt lại tốc độ hoạt cảnh về 1.0x">Đặt lại 1x</button>
            </div>
            <!-- Chỉ báo tài nguyên Engine Metrics -->
            <div class="debug-dropdown-item debug-metrics-info" id="debug-metrics-info" title="Giám sát rò rỉ ticker, tweens, listeners">
              <span>Timelines: <strong>${metrics.activeTickers}</strong> · Tweens: <strong>${metrics.activeTweens}</strong> · Bus: <strong>${metrics.activeListeners}</strong></span>
            </div>
            <!-- Dấu phiên bản Build (O0: Giờ build + mã commit ngắn) -->
            <div class="debug-dropdown-item debug-build-badge" id="debug-build-badge" title="Dấu phiên bản build">
              <span style="font-size: 11px; opacity: 0.85;">📦 Build: <strong style="color: var(--color-stroke-plum);">${BUILD_INFO.commit}</strong> · ${BUILD_INFO.time}</span>
            </div>
            <button id="btn-open-pick-stats" class="debug-dropdown-item">
              📊 Thống Kê Bốc
            </button>
            <button id="btn-open-style-inspector" class="debug-dropdown-item">
              ${icons.palette} Soi Phong Cách (F4)
            </button>
            <button id="btn-open-backdrop-debug" class="debug-dropdown-item">
              🎨 Thử Nền (F6)
            </button>
            <button id="btn-open-matrix-modal" class="debug-dropdown-item">
              ${icons.debug} Soi Nhân Vật (F3)
            </button>
            <button id="btn-toggle-zorder-debug" class="debug-dropdown-item">
              ${worldScene.showDebugZOrder ? '✓ ' : ''}Z-Order Đường Chân (F2)
            </button>
            <button id="btn-toggle-perf-hud" class="debug-dropdown-item">
              ${perfHUD.isVisible ? '✓ ' : ''}HUD Hiệu Năng & FPS (F8)
            </button>
          </div>
        </div>
        <span class="mode-badge" title="Chế độ hiện tại">${currentModeName}</span>
        <span id="fps-badge" class="fps-badge" title="Tốc độ khung hình (Bấm để bật/tắt HUD Hiệu Năng F8)" style="cursor: pointer;">60 FPS</span>
      </header>
    `;

    // C. THANH ĐIỀU KHIỂN DƯỚI CÙNG THU GỌN MỎNG (56-64px) — KHỐI DUY NHẤT
    let bottomBarHtml = '';

    if (this.isBottomBarCollapsed) {
      bottomBarHtml = `
        <div class="fab-container ${this.isAnimatingRound ? 'ui-animating-hidden' : ''}">
          <button id="btn-restore-bar" class="btn-floating-fab" title="Mở thanh điều khiển">
            <span class="fab-icon">${icons.sparkle}</span>
            <span class="fab-text">Bốc</span>
          </button>
        </div>
      `;
    } else {
      const pickDisabledAttr = isRunning || noEligible || allModesDisabled ? 'disabled' : '';
      const pickTitle = allModesDisabled
        ? 'Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.'
        : noEligible
        ? 'Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.'
        : 'Bốc ngay! (Phím Space)';

      bottomBarHtml = `
        <div class="slim-bottom-bar-wrapper ${this.isAnimatingRound ? 'ui-animating-hidden' : ''}">
          <div class="slim-bottom-bar" id="slim-bottom-bar">
            <!-- 1. Nút Bốc Hero Button -->
            <button id="btn-pick-action" class="btn-pick btn-pick-slim ${noEligible || allModesDisabled ? 'btn-disabled' : ''}" ${pickDisabledAttr} title="${pickTitle}">
              <span class="btn-pick-text">${isRunning ? 'Đang bốc...' : 'Bốc!'}</span>
              <span class="visually-hidden">Space</span>
            </button>

            <!-- 2. Mỗi lượt: N người ▾ (Một dropdown duy nhất, nhãn nằm TRỌN VẸN trong điều khiển) -->
            <select id="select-picks-per-round" class="stepper-select">
              ${[1, 2, 3, 4, 5, 10, 15, 20]
                .map(
                  (n) =>
                    `<option value="${n}" ${
                      state.config.picksPerRound === n ? 'selected' : ''
                    }>${n} người</option>`
                )
                .join('')}
            </select>

            <!-- 2b. Điều kiện kết hợp khi bốc >= 2 người (4B-09) -->
            ${
              state.config.picksPerRound >= 2
                ? `
            <select id="select-pick-condition" class="stepper-select cartoon-control" title="Điều kiện kết hợp giới tính">
              <option value="none" ${state.config.pickConditionMode === 'none' || !state.config.pickConditionMode ? 'selected' : ''}>🎲 Tự do</option>
              <option value="pair_mf" ${state.config.pickConditionMode === 'pair_mf' ? 'selected' : ''}>👫 1 Nam - 1 Nữ</option>
              <option value="only_female" ${state.config.pickConditionMode === 'only_female' ? 'selected' : ''}>👩 Chỉ Nữ</option>
              <option value="only_male" ${state.config.pickConditionMode === 'only_male' ? 'selected' : ''}>👨 Chỉ Nam</option>
              <option value="custom_quota" ${state.config.pickConditionMode === 'custom_quota' ? 'selected' : ''}>⚙️ Tùy chỉnh</option>
            </select>
            `
                : ''
            }

            <!-- 3. Chế độ: Bất ngờ ▾ (Một dropdown duy nhất, nhãn nằm TRỌN VẸN trong điều khiển) -->
            <select id="select-mode-bottom-bar" class="stepper-select">
              <option value="surprise" data-icon="${this.escapeHtml(icons.dice)}" ${state.config.modeSelection === 'surprise' ? 'selected' : ''}>Bất ngờ</option>
              ${allModes
                .map((m) => {
                  const isOff = isModeDisabled(m.id, state.config.modeWeights);
                  const modeIcon =
                    m.id === 'ufo'
                      ? icons.ufo
                      : m.id === 'tsunami'
                      ? icons.wave
                      : m.id === 'claw'
                      ? icons.claw
                      : m.id === 'pelican'
                      ? icons.pelican
                      : m.id === 'aura-dog'
                      ? icons.dog
                      : icons.sparkle;
                  return `<option value="${m.id}" data-icon="${this.escapeHtml(modeIcon)}" ${
                    state.config.modeSelection === m.id ? 'selected' : ''
                  } ${isOff ? 'disabled' : ''}>${m.name}${isOff ? ' (đang tắt)' : ''}</option>`;
                })
                .join('')}
            </select>

            <!-- 4. Nút Hồi sinh (Mục phụ) -->
            <button id="btn-revive-action" class="btn-secondary btn-secondary-slim bottom-bar-secondary-item" ${aliveCount === totalCount ? 'disabled' : ''} title="Hồi sinh những người đã bị hút">
              ${icons.refresh} <span>Hồi sinh (${totalCount - aliveCount})</span>
            </button>

            <!-- 5. Chip trạng thái Còn X/Y · Vòng Z (Mục phụ) -->
            <div class="status-chip-compact bottom-bar-secondary-item" title="${eligibleCount} người hợp lệ bốc thăm">
              <span>Còn <strong>${eligibleCount}/${totalCount}</strong></span>
              <span class="status-chip-divider">·</span>
              <span>Vòng <strong>${state.currentRound}</strong></span>
            </div>

            <!-- 6. Nút mở Drawer danh sách (Mục phụ) -->
            <button id="btn-open-drawer" class="btn-drawer-pill bottom-bar-secondary-item" title="Xem danh sách người chơi & lịch sử bị hút">
              ${icons.users} <span>Danh sách</span>
            </button>

            <!-- 7. Nút thu gọn thanh điều khiển (Mục phụ) -->
            <button id="btn-collapse-bar" class="btn-collapse-icon bottom-bar-secondary-item" title="Thu gọn thanh điều khiển thành nút tròn">
              ${icons.chevronDown}
            </button>

            <!-- 8. Menu "⋯" Gom các mục phụ khi màn hình hẹp (< 900px) -->
            <div class="bottom-bar-more-container" id="bottom-bar-more-container">
              <button id="btn-bottom-bar-more" class="btn-bottom-bar-more" title="Thao tác khác">
                ${icons.moreHorizontal}
              </button>
              <div id="bottom-bar-more-dropdown" class="bottom-bar-more-dropdown ${this.isMoreMenuOpen ? 'show' : ''}">
                <button id="btn-more-revive" class="more-dropdown-item" ${aliveCount === totalCount ? 'disabled' : ''}>
                  ${icons.refresh} <span>Hồi sinh (${totalCount - aliveCount})</span>
                </button>
                <div class="more-dropdown-item more-status-item">
                  <span>Còn <strong>${eligibleCount}/${totalCount}</strong> · Vòng <strong>${state.currentRound}</strong></span>
                </div>
                <button id="btn-more-open-drawer" class="more-dropdown-item">
                  ${icons.users} <span>Danh sách</span>
                </button>
                <button id="btn-more-collapse" class="more-dropdown-item">
                  ${icons.chevronDown} <span>Thu gọn thanh</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // D. DRAWER / PANEL BÊN CẠNH (2 TABS: CÒN LẠI & ĐÃ BỊ HÚT)
    let drawerHtml = '';
    if (this.isSideDrawerOpen) {
      // Tab 1: Còn lại
      const aliveListHtml = alivePersons
        .map((p) => {
          const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';
          const genderClass = p.gender === 'nu' ? 'nu' : p.gender === 'nam' ? 'nam' : 'khac';
          const avatarBadge = p.avatar ? `<span class="drawer-avatar-dot">★</span>` : '';
          const isWeightZero = p.weight === 0;

          return `
            <div class="drawer-person-row alive ${isWeightZero ? 'weight-zero' : ''}">
              <span class="drawer-gender-icon ${genderClass}">${genderLabel}</span>
              ${avatarBadge}
              <span class="drawer-person-name">${this.escapeHtml(p.name)}</span>
              ${isWeightZero ? `<span class="badge-weight-zero-sm">x0</span>` : p.weight > 1 ? `<span class="drawer-weight-badge">x${p.weight}</span>` : ''}
            </div>
          `;
        })
        .join('');

      // Tab 2: Đã bị hút
      const eliminatedListHtml = eliminatedPersons
        .map((p) => {
          const elimRound = history.find((h) => h.chosen.some((c) => c.id === p.id))?.round;
          const roundText = elimRound !== undefined ? `Vòng ${elimRound}` : 'Đã hút';
          return `
            <div class="drawer-person-row dead">
              <span class="drawer-round-badge">${roundText}</span>
              <span class="drawer-person-name strike">${this.escapeHtml(p.name)}</span>
              <button class="btn-drawer-revive-one" data-revive-id="${p.id}" title="Hồi sinh người này">
                ${icons.refresh}
              </button>
            </div>
          `;
        })
        .join('');

      drawerHtml = `
        <div class="drawer-backdrop" id="side-drawer-backdrop">
          <aside class="side-drawer-panel" role="complementary" aria-label="Danh sách thành viên">
            <div class="drawer-header">
              <h2 class="drawer-title">${icons.users} <span>Thành Viên (${totalCount})</span></h2>
              <button class="drawer-close-btn" id="btn-close-drawer" title="Đóng danh sách">${icons.close}</button>
            </div>

            <div class="drawer-tabs">
              <button class="drawer-tab ${this.sideDrawerTab === 'alive' ? 'active' : ''}" id="tab-btn-alive">
                Còn lại (${aliveCount})
              </button>
              <button class="drawer-tab ${this.sideDrawerTab === 'eliminated' ? 'active' : ''}" id="tab-btn-eliminated">
                Đã bị hút (${totalCount - aliveCount})
              </button>
            </div>

            <div class="drawer-list-content">
              ${
                this.sideDrawerTab === 'alive'
                  ? aliveListHtml || '<div class="drawer-empty-state">Hết người rồi! Tất cả đã bị hút.</div>'
                  : eliminatedListHtml || '<div class="drawer-empty-state">Chưa có ai bị hút cả.</div>'
              }
            </div>

            <div class="drawer-footer">
              <button id="btn-drawer-open-manage" class="btn-secondary" style="font-size: 13px; padding: 6px 12px;">
                ${icons.edit} <span>Sửa danh sách</span>
              </button>
              <button id="btn-drawer-revive-all" class="btn-pick" style="font-size: 13px; padding: 6px 14px;" ${aliveCount === totalCount ? 'disabled' : ''}>
                ${icons.refresh} <span>Hồi sinh tất cả</span>
              </button>
            </div>
          </aside>
        </div>
      `;
    }

    this.container.innerHTML = `
      ${headerHtml}
      ${bottomBarHtml}
      ${drawerHtml}
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    const state = store.getState();
    const allModesDisabled = !PickEngine.hasAnyModeEnabled(undefined, state.config.modeWeights);

    // 1. Header events
    const openListBtn = document.getElementById('btn-open-list-modal');
    if (openListBtn) openListBtn.onclick = () => this.listModal.open();

    const openSettingsBtn = document.getElementById('btn-open-settings-modal');
    if (openSettingsBtn) openSettingsBtn.onclick = () => this.settingsModal.open();

    const togglePresBtn = document.getElementById('btn-toggle-presentation');
    if (togglePresBtn) {
      togglePresBtn.onclick = () => {
        this.togglePresentationMode();
      };
    }

    const toggleDebugBtn = document.getElementById('btn-toggle-debug-menu');
    if (toggleDebugBtn) {
      toggleDebugBtn.onclick = (e) => {
        e.stopPropagation();
        this.isDebugMenuOpen = !this.isDebugMenuOpen;
        const menu = document.getElementById('debug-menu-dropdown');
        if (menu) menu.classList.toggle('show', this.isDebugMenuOpen);
      };
    }

    // Nút đặt lại tốc độ hoạt cảnh về 1x trong Debug menu
    const resetSpeedBtn = document.getElementById('btn-reset-choreo-speed');
    if (resetSpeedBtn) {
      resetSpeedBtn.onclick = (e) => {
        e.stopPropagation();
        resetChoreoTimeScale();
        this.showToast('Đã đặt lại tốc độ hoạt cảnh về 1.0x');
        this.render();
      };
    }

    const openPickStatsBtn = document.getElementById('btn-open-pick-stats');
    if (openPickStatsBtn) {
      openPickStatsBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        const menu = document.getElementById('debug-menu-dropdown');
        if (menu) menu.classList.remove('show');
        this.showPickStatsModal();
      };
    }

    const openStyleInspectorBtn = document.getElementById('btn-open-style-inspector');
    if (openStyleInspectorBtn) {
      openStyleInspectorBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        this.styleInspectorModal.show();
      };
    }

    const openBackdropBtn = document.getElementById('btn-open-backdrop-debug');
    if (openBackdropBtn) {
      openBackdropBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        const labBtn = document.getElementById('btn-backdrop-lab-trigger');
        if (labBtn) {
          labBtn.click();
        } else if (typeof window !== 'undefined') {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F6' }));
        }
      };
    }

    const openMatrixBtn = document.getElementById('btn-open-matrix-modal');
    if (openMatrixBtn) {
      openMatrixBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        this.matrixModal.show();
      };
    }

    const toggleZOrderBtn = document.getElementById('btn-toggle-zorder-debug');
    if (toggleZOrderBtn) {
      toggleZOrderBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        worldScene.showDebugZOrder = !worldScene.showDebugZOrder;
        this.render();
      };
    }

    const togglePerfHudBtn = document.getElementById('btn-toggle-perf-hud');
    if (togglePerfHudBtn) {
      togglePerfHudBtn.onclick = () => {
        this.isDebugMenuOpen = false;
        perfHUD.toggle();
        this.render();
      };
    }

    const fpsBadgeEl = document.getElementById('fps-badge');
    if (fpsBadgeEl) {
      fpsBadgeEl.onclick = () => {
        perfHUD.toggle();
        this.render();
      };
    }

    // 2. Bottom bar events
    const pickBtn = document.getElementById('btn-pick-action');
    if (pickBtn) {
      pickBtn.onclick = () => {
        if (allModesDisabled) {
          this.showToast('Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.');
          return;
        }
        const eligibleCount = PickEngine.getEligiblePool(state.persons).length;
        if (eligibleCount === 0) {
          this.showToast('Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.');
          return;
        }
        this.handlePick();
      };
    }

    const restoreBtn = document.getElementById('btn-restore-bar');
    if (restoreBtn) {
      restoreBtn.onclick = () => {
        this.isBottomBarCollapsed = false;
        this.render();
      };
    }

    const collapseBtn = document.getElementById('btn-collapse-bar');
    if (collapseBtn) {
      collapseBtn.onclick = () => {
        this.isBottomBarCollapsed = true;
        this.render();
      };
    }

    const reviveBtn = document.getElementById('btn-revive-action');
    if (reviveBtn) {
      reviveBtn.onclick = () => {
        store.reviveAll();
        this.lastResult = null;
        this.render();
      };
    }

    const openDrawerBtn = document.getElementById('btn-open-drawer');
    if (openDrawerBtn) {
      openDrawerBtn.onclick = () => {
        this.isSideDrawerOpen = true;
        this.render();
      };
    }

    const picksSelect = document.getElementById('select-picks-per-round') as HTMLSelectElement | null;
    if (picksSelect) {
      replaceSelectWithDropdown(picksSelect, {
        formatTriggerLabel: (opt) => `Mỗi lượt: ${opt.value} người`,
        onChange: (val) => {
          const num = parseInt(val, 10);
          if (!isNaN(num)) {
            store.updateConfig({ picksPerRound: num });
          }
        },
      });
    }

    const conditionSelect = document.getElementById('select-pick-condition') as HTMLSelectElement | null;
    if (conditionSelect) {
      replaceSelectWithDropdown(conditionSelect, {
        formatTriggerLabel: (opt) => `Ghép: ${opt.label}`,
        onChange: (val) => {
          store.updateConfig({ pickConditionMode: val as any });
        },
      });
    }

    const modeBottomSelect = document.getElementById('select-mode-bottom-bar') as HTMLSelectElement | null;
    if (modeBottomSelect) {
      replaceSelectWithDropdown(modeBottomSelect, {
        formatTriggerLabel: (opt) => `Chế độ: ${opt.label.replace(' (đang tắt)', '')}`,
        onChange: (val) => {
          store.updateConfig({ modeSelection: val });
        },
      });
    }

    // 2b. More menu "⋯" events (khi màn hình hẹp < 900px)
    const moreBtn = document.getElementById('btn-bottom-bar-more');
    if (moreBtn) {
      moreBtn.onclick = (e) => {
        e.stopPropagation();
        this.isMoreMenuOpen = !this.isMoreMenuOpen;
        const dropdown = document.getElementById('bottom-bar-more-dropdown');
        if (dropdown) dropdown.classList.toggle('show', this.isMoreMenuOpen);
      };
    }

    const moreReviveBtn = document.getElementById('btn-more-revive');
    if (moreReviveBtn) {
      moreReviveBtn.onclick = () => {
        this.isMoreMenuOpen = false;
        store.reviveAll();
        this.lastResult = null;
        this.render();
      };
    }

    const moreDrawerBtn = document.getElementById('btn-more-open-drawer');
    if (moreDrawerBtn) {
      moreDrawerBtn.onclick = () => {
        this.isMoreMenuOpen = false;
        this.isSideDrawerOpen = true;
        this.render();
      };
    }

    const moreCollapseBtn = document.getElementById('btn-more-collapse');
    if (moreCollapseBtn) {
      moreCollapseBtn.onclick = () => {
        this.isMoreMenuOpen = false;
        this.isBottomBarCollapsed = true;
        this.render();
      };
    }

    // 3. Side Drawer events
    const closeDrawerBtn = document.getElementById('btn-close-drawer');
    if (closeDrawerBtn) {
      closeDrawerBtn.onclick = () => {
        this.isSideDrawerOpen = false;
        this.render();
      };
    }

    const drawerBackdrop = document.getElementById('side-drawer-backdrop');
    if (drawerBackdrop) {
      drawerBackdrop.onclick = (e) => {
        if (e.target === drawerBackdrop) {
          this.isSideDrawerOpen = false;
          this.render();
        }
      };
    }

    const tabAlive = document.getElementById('tab-btn-alive');
    if (tabAlive) {
      tabAlive.onclick = () => {
        this.sideDrawerTab = 'alive';
        this.render();
      };
    }

    const tabEliminated = document.getElementById('tab-btn-eliminated');
    if (tabEliminated) {
      tabEliminated.onclick = () => {
        this.sideDrawerTab = 'eliminated';
        this.render();
      };
    }

    const drawerManageBtn = document.getElementById('btn-drawer-open-manage');
    if (drawerManageBtn) {
      drawerManageBtn.onclick = () => {
        this.isSideDrawerOpen = false;
        this.listModal.open();
      };
    }

    const drawerReviveAllBtn = document.getElementById('btn-drawer-revive-all');
    if (drawerReviveAllBtn) {
      drawerReviveAllBtn.onclick = () => {
        store.reviveAll();
        this.lastResult = null;
        this.render();
      };
    }

    // Hồi sinh từng người từ drawer
    this.container.querySelectorAll('[data-revive-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-revive-id');
        if (id) {
          const person = state.persons.find((p) => p.id === id);
          if (person) {
            store.updatePerson(id, { alive: true });
          }
        }
      });
    });
  }

  private showPickStatsModal(): void {
    const data = PickEngine.getSessionPickStats();
    const existing = document.getElementById('pick-stats-modal');
    if (existing) {
      existing.remove();
    }

    const backdrop = document.createElement('div');
    backdrop.id = 'pick-stats-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.style.zIndex = '99999';

    const rowsHtml = data.stats
      .map((s) => {
        const diffColor = Math.abs(s.diffPct) <= 2 ? '#2b9348' : '#e63946';
        const diffSign = s.diffPct > 0 ? `+${s.diffPct.toFixed(1)}%` : `${s.diffPct.toFixed(1)}%`;
        return `
        <tr style="border-bottom: 1px solid rgba(107, 58, 91, 0.15);">
          <td style="padding: 10px; font-weight: bold; color: #4a154b;">${this.escapeHtml(s.name)}</td>
          <td style="padding: 10px; text-align: center;">${s.weight}</td>
          <td style="padding: 10px; text-align: center;">${s.expectedPct.toFixed(1)}%</td>
          <td style="padding: 10px; text-align: center;"><strong>${s.actualCount}</strong> (${s.actualPct.toFixed(1)}%)</td>
          <td style="padding: 10px; text-align: center; color: ${diffColor}; font-weight: bold;">${diffSign}</td>
        </tr>
      `;
      })
      .join('');

    backdrop.innerHTML = `
      <div class="modal" style="max-width: 600px; width: 92vw; padding: 20px; background: #FFF7F2; border: 3px solid #6B3A5B; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h2 style="margin: 0; font-size: 20px; color: #4a154b; display: flex; align-items: center; gap: 8px;">
            📊 <span>Thống Kê Bốc Thăm (Phiên này)</span>
          </h2>
          <button id="btn-close-pick-stats" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6B3A5B;">✕</button>
        </div>
        <div style="margin-bottom: 12px; font-size: 14px; color: #666;">
          Tổng số lượt đã bốc: <strong>${data.totalPicks}</strong> lượt
        </div>
        <div style="overflow-x: auto; margin-bottom: 16px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
              <tr style="background: rgba(107, 58, 91, 0.08); border-bottom: 2px solid #6B3A5B;">
                <th style="padding: 8px 10px; text-align: left;">Chế độ</th>
                <th style="padding: 8px 10px; text-align: center;">Hệ số</th>
                <th style="padding: 8px 10px; text-align: center;">Kỳ vọng</th>
                <th style="padding: 8px 10px; text-align: center;">Thực tế</th>
                <th style="padding: 8px 10px; text-align: center;">Lệch</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button id="btn-reset-pick-stats" style="padding: 8px 16px; border: 2px solid #6B3A5B; border-radius: 10px; background: #fff; color: #6B3A5B; font-weight: bold; cursor: pointer;">
            Đặt lại thống kê
          </button>
          <button id="btn-close-pick-stats-ok" style="padding: 8px 20px; border: 2px solid #6B3A5B; border-radius: 10px; background: #FFB7B2; color: #4a154b; font-weight: bold; cursor: pointer;">
            Đóng
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const close = () => {
      if (backdrop.parentElement) backdrop.parentElement.removeChild(backdrop);
    };

    backdrop.onclick = (e) => {
      if (e.target === backdrop) close();
    };
    const closeBtn = backdrop.querySelector('#btn-close-pick-stats') as HTMLElement | null;
    if (closeBtn) closeBtn.onclick = close;
    const closeOkBtn = backdrop.querySelector('#btn-close-pick-stats-ok') as HTMLElement | null;
    if (closeOkBtn) closeOkBtn.onclick = close;

    const resetBtn = backdrop.querySelector('#btn-reset-pick-stats') as HTMLElement | null;
    if (resetBtn) {
      resetBtn.onclick = () => {
        PickEngine.resetSessionPickStats();
        close();
        this.showPickStatsModal();
      };
    }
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
