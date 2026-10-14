import { store } from '../core/store';
import { pickRandomPersons, isEligible } from '../core/rng';
import { modeRegistry } from '../modes/registry';
import { globalEventBus } from '../core/event-bus';
import { getQuip, getPanicLine } from '../core/quips';
import { ListModal } from './list-modal';
import { SettingsModal } from './settings-modal';
import { ResultModal } from './result-modal';
import { CharacterMatrixModal } from './character-matrix-modal';
import { worldScene } from '../world/scene';
import type { PickResult } from '../core/types';
import type { PickMode } from '../modes/types';
import { soundEffects } from '../audio/sound-effects';
import { replaceSelectWithDropdown } from './custom-dropdown';
import { icons } from './icons';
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
  public isAnimatingRound: boolean = false;

  public getLastResult(): PickResult | null {
    return this.lastResult;
  }

  private listModal: ListModal;
  private settingsModal: SettingsModal;
  private resultModal: ResultModal;
  private matrixModal: CharacterMatrixModal;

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
    this.render();

    // Cập nhật giao diện khi store thay đổi
    store.subscribe(() => {
      this.render();
    });

    // Lắng nghe sự kiện hoạt cảnh: Ẩn UI khi diễn hoạt, Hiện lại khi xong
    globalEventBus.on('round:start', () => {
      this.hideUIForAnimation();
    });

    // Lắng nghe round:end từ Engine hoặc tự phát khi kết thúc hoạt cảnh
    globalEventBus.on('round:end', () => {
      this.restoreUIAfterAnimation();
    });

    // Lắng nghe phím tắt Space để bốc nhanh, P bật chế độ trình chiếu, F2/F3 debug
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

      if (e.code === 'Space' && !e.repeat) {
        if (
          this.listModal.isOpen ||
          this.settingsModal.isOpen ||
          this.matrixModal.isOpen ||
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
    if (this.isPresentationMode) {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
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
    if (this.keydownListener && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownListener);
      this.keydownListener = null;
    }
    this.listModal.close();
    this.settingsModal.close();
    this.resultModal.close();
    this.matrixModal.close();
  }

  /**
   * Hiển thị thông báo toast dễ thương
   */
  private showToast(msg: string): void {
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
   * Thực hiện luồng bốc thăm 1 lượt chuẩn theo kiến trúc PROJECT_BRIEF.md
   */
  public async handlePick(): Promise<void> {
    const state = store.getState();
    if (state.isRunning) return;

    // Lọc những người thực sự hợp lệ (alive === true && weight > 0)
    const eligiblePool = state.persons.filter((p) => isEligible(p));
    if (eligiblePool.length === 0) {
      this.showToast('Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.');
      return;
    }

    try {
      store.setRunning(true);
      const round = state.currentRound;

      globalEventBus.emit('round:start', {
        round,
        picksRequested: state.config.picksPerRound,
      });

      // 1. Chốt danh sách người trúng bằng RNG mật mã học (tôn trọng trọng số)
      const chosen = pickRandomPersons(eligiblePool, state.config.picksPerRound);

      // 2. Chọn chế độ diễn hoạt
      const isSurprise = state.config.modeSelection === 'surprise';
      const mode = modeRegistry.selectMode(
        state.config.modeSelection,
        state.config.modeWeights
      );

      // Nếu là chế độ Bất Ngờ: có màn dạo đầu ngắn gây tò mò/hồi hộp trước khi mode lộ diện
      if (isSurprise) {
        await this.playSurpriseIntro(mode, state.config.reducedEffects);
      }

      globalEventBus.emit('mode:selected', {
        modeId: mode.id,
        modeName: mode.name,
      });

      globalEventBus.emit('pick:chosen', {
        chosen,
        round,
        modeId: mode.id,
      });

      // 3. Cho Mode plugin diễn hoạt
      await mode.run(
        {
          container: this.container,
          config: state.config,
          round,
        },
        chosen
      );

      // 4. Tạo câu quip ngẫu nhiên cho từng người trúng (gọi API chuẩn getQuip)
      const quipsMap: Record<string, string> = {};
      for (const p of chosen) {
        quipsMap[p.id] = getQuip(state.quips) ?? '';
      }

      // 5. Lưu kết quả và hiển thị
      const result: PickResult = {
        round,
        modeId: mode.id,
        modeName: mode.name,
        chosen,
        quips: quipsMap,
        timestamp: Date.now(),
      };
      this.lastResult = result;
      store.addHistory(result);

      // 6. Loại người trúng nếu bật removeAfterPick
      if (state.config.removeAfterPick) {
        store.eliminatePersons(chosen.map((p) => p.id));
      }

      globalEventBus.emit('pick:completed', { result });

      // Phát sự kiện round:end để UI và các hệ thống khác biết lượt bốc kết thúc
      (globalEventBus as unknown as { emit(event: string, payload?: unknown): void }).emit('round:end', {
        round,
        result,
      });

      // Sẵn sàng lượt tiếp theo
      store.advanceRound();

      // Hiển thị popup kết quả
      this.resultModal.show(result);
    } catch (err) {
      console.error('Lỗi trong lượt bốc:', err);
    } finally {
      store.setRunning(false);
      this.restoreUIAfterAnimation();
    }
  }

  /**
   * Màn dạo đầu ngắn gây tò mò/hồi hộp cho chế độ "Bất Ngờ"
   */
  private async playSurpriseIntro(chosenMode: PickMode, reducedEffects: boolean): Promise<void> {
    if (reducedEffects) {
      const toast = document.createElement('div');
      toast.className = 'surprise-intro-banner';
      toast.innerHTML = `<span class="surprise-icon">${icons.dice}</span> <span>Bất ngờ chọn: <strong>${chosenMode.name}</strong></span>`;
      this.container.appendChild(toast);
      await new Promise((r) => setTimeout(r, 450));
      toast.remove();
      return;
    }

    soundEffects.playSuspenseTension();

    // Đám đông bàn tán tò mò trên đường (gọi API chuẩn getPanicLine)
    const crowd = worldScene.crowdManager?.sprites || [];
    crowd.forEach((sprite, idx) => {
      if (idx % 2 === 0) {
        const line = getPanicLine('general');
        if (line) {
          sprite.bubble?.setPanicText(line, false);
          sprite.bubble?.setVisible(true);
        }
      }
    });

    const banner = document.createElement('div');
    banner.className = 'surprise-intro-banner animate-pop';
    banner.id = 'surprise-suspense-banner';
    banner.innerHTML = `
      <div class="surprise-banner-content">
        <span class="surprise-badge">${icons.dice} CHẾ ĐỘ BẤT NGỜ</span>
        <div class="surprise-slot-display">
          <span class="surprise-cycling-icon" id="surprise-cycle-icon">${icons.sparkle}</span>
          <span class="surprise-mode-title" id="surprise-cycle-title">Đang quay số...</span>
        </div>
      </div>
    `;
    this.container.appendChild(banner);

    const cycleTitleEl = document.getElementById('surprise-cycle-title');
    const titles = ['Đang tính toán...', 'Ai sẽ tới đây?!', 'Đĩa bay hay Sóng thần?!', 'Bồ nông hay Cụ Chó?!'];

    let spinIdx = 0;
    const interval = setInterval(() => {
      spinIdx = (spinIdx + 1) % titles.length;
      if (cycleTitleEl) cycleTitleEl.textContent = titles[spinIdx] || 'Đang quay số...';
    }, 180);

    await new Promise((r) => setTimeout(r, 1200));
    clearInterval(interval);

    if (cycleTitleEl) cycleTitleEl.innerHTML = `<span class="surprise-revealed">${chosenMode.name} XUẤT HIỆN!</span>`;
    banner.classList.add('surprise-banner-locked');

    soundEffects.playFanfare();

    await new Promise((r) => setTimeout(r, 650));

    crowd.forEach((s) => s.bubble?.setVisible(false));
    banner.classList.add('fade-out');
    await new Promise((r) => setTimeout(r, 250));
    banner.remove();
  }

  private render(): void {
    const state = store.getState();
    const activeList = store.getActiveList();
    const cleanListName = activeList.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();

    const alivePersons = state.persons.filter((p) => p.alive);
    const eliminatedPersons = state.persons.filter((p) => !p.alive);
    const eligiblePersons = state.persons.filter((p) => isEligible(p));
    const eligibleCount = eligiblePersons.length;
    const aliveCount = alivePersons.length;
    const totalCount = state.persons.length;
    const isRunning = state.isRunning;
    const history = state.history;

    const noEligible = eligibleCount === 0;

    // A. CHẾ ĐỘ TRÌNH CHIẾU TOÀN MÀN HÌNH
    if (this.isPresentationMode) {
      this.container.innerHTML = `
        <div class="presentation-dock">
          <button id="btn-presentation-pick" class="btn-pick btn-presentation-pick" ${isRunning || noEligible ? 'disabled' : ''} title="${noEligible ? 'Không còn ai hợp lệ để bốc!' : 'Bốc người (Phím Space)'}">
            <span>BỐC!</span>
            <span class="btn-shortcut-hint">Space</span>
          </button>
          <button id="btn-exit-presentation" class="btn-presentation-exit" title="Thoát chế độ trình chiếu (Phím P hoặc Esc)">
            ${icons.close} <span>Thoát</span>
          </button>
        </div>
      `;
      const presPickBtn = document.getElementById('btn-presentation-pick');
      if (presPickBtn) {
        presPickBtn.onclick = () => this.handlePick();
      }
      const exitBtn = document.getElementById('btn-exit-presentation');
      if (exitBtn) {
        exitBtn.onclick = () => this.togglePresentationMode();
      }
      return;
    }

    // B. THANH TIÊU ĐỀ TRÊN CÙNG THU MỎNG
    const currentModeName =
      state.config.modeSelection === 'surprise'
        ? 'Bất ngờ'
        : modeRegistry.get(state.config.modeSelection)?.name || 'UFO';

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
            <button id="btn-open-matrix-modal" class="debug-dropdown-item">
              ${icons.debug} Soi Nhân Vật (F3)
            </button>
            <button id="btn-toggle-zorder-debug" class="debug-dropdown-item">
              ${worldScene.showDebugZOrder ? '✓ ' : ''}Z-Order Đường Chân (F2)
            </button>
          </div>
        </div>
        <span class="mode-badge" title="Chế độ hiện tại">${currentModeName}</span>
        <span id="fps-badge" class="fps-badge" title="Tốc độ khung hình">60 FPS</span>
      </header>
    `;

    // C. THANH ĐIỀU KHIỂN DƯỚI CÙNG THU GỌN MỎNG (56-64px)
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
      const pickDisabledAttr = isRunning || noEligible ? 'disabled' : '';
      const pickTitle = noEligible
        ? 'Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.'
        : 'Bốc ngay! (Phím Space)';

      bottomBarHtml = `
        <div class="slim-bottom-bar-wrapper ${this.isAnimatingRound ? 'ui-animating-hidden' : ''}">
          <div class="slim-bottom-bar">
            <!-- Nút Bốc Hero Button -->
            <button id="btn-pick-action" class="btn-pick btn-pick-slim ${noEligible ? 'btn-disabled' : ''}" ${pickDisabledAttr} title="${pickTitle}">
              <span class="btn-pick-text">${isRunning ? 'Đang bốc...' : 'Bốc!'}</span>
              <span class="btn-shortcut-hint">Space</span>
            </button>

            <!-- Ô Mỗi lượt: X Dropdown -->
            <div class="picks-stepper-compact">
              <span class="stepper-label">Mỗi lượt:</span>
              <select id="select-picks-per-round" class="stepper-select">
                ${[1, 2, 3, 4, 5, 10, 15, 20]
                  .map(
                    (n) =>
                      `<option value="${n}" ${
                        state.config.picksPerRound === n ? 'selected' : ''
                      }>${n}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <!-- Nút Hồi sinh -->
            <button id="btn-revive-action" class="btn-secondary btn-secondary-slim" ${aliveCount === totalCount ? 'disabled' : ''} title="Hồi sinh những người đã bị hút">
              ${icons.refresh} <span>Hồi sinh (${totalCount - aliveCount})</span>
            </button>

            <!-- Chip trạng thái Còn X/Y · Vòng Z -->
            <div class="status-chip-compact" title="${eligibleCount} người hợp lệ bốc thăm">
              <span>Còn <strong>${eligibleCount}/${totalCount}</strong></span>
              <span class="status-chip-divider">·</span>
              <span>Vòng <strong>${state.currentRound}</strong></span>
            </div>

            <!-- Nút mở Drawer danh sách -->
            <button id="btn-open-drawer" class="btn-drawer-pill" title="Xem danh sách người chơi & lịch sử bị hút">
              ${icons.users} <span>Danh sách</span>
            </button>

            <!-- Nút thu gọn thanh điều khiển -->
            <button id="btn-collapse-bar" class="btn-collapse-icon" title="Thu gọn thanh điều khiển thành nút tròn">
              ${icons.chevronDown}
            </button>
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

    // 1. Header events
    const openListBtn = document.getElementById('btn-open-list-modal');
    if (openListBtn) openListBtn.onclick = () => this.listModal.open();

    const openSettingsBtn = document.getElementById('btn-open-settings-modal');
    if (openSettingsBtn) openSettingsBtn.onclick = () => this.settingsModal.open();

    const togglePresBtn = document.getElementById('btn-toggle-presentation');
    if (togglePresBtn) {
      togglePresBtn.onclick = () => {
        this.isPresentationMode = true;
        this.render();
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

    // 2. Bottom bar events
    const pickBtn = document.getElementById('btn-pick-action');
    if (pickBtn) {
      pickBtn.onclick = () => {
        const eligibleCount = state.persons.filter((p) => isEligible(p)).length;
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
      replaceSelectWithDropdown(picksSelect, (val) => {
        const num = parseInt(val, 10);
        if (!isNaN(num)) {
          store.updateConfig({ picksPerRound: num });
        }
      });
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
    document.querySelectorAll('[data-revive-id]').forEach((btn) => {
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

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}
