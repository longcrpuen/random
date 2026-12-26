/// <reference types="vite/client" />
import { store } from '../core/store';
import { modeRegistry } from '../modes/registry';
import { globalEventBus } from '../core/event-bus';
import { ListModal } from './list-modal';
import { SettingsModal } from './settings-modal';
import { ResultModal } from './result-modal';
import type { CharacterMatrixModal } from './character-matrix-modal';
import type { StyleInspectorModal } from './style-inspector-modal';
import type { LayerAuditModal } from './layer-audit-modal';
import type { PickResult, PickConditionMode, Config } from '../core/types';
export type AppConfig = Config;
import { replaceSelectWithDropdown, CustomDropdown } from './custom-dropdown';
import { pickStatsModal } from './stats-modal';
import { icons } from './icons';
import { engine, PickEngine, NoEligibleError, NoModeEnabledError } from '../core/engine';
import { isModeDisabled } from '../core/config';
import { getChoreoTimeScale, resetChoreoTimeScale } from '../core/choreo';
import type { PerfHUD } from './perf-hud';
import { stage } from '../world/stage';
import { BUILD_INFO } from '../core/build-info';
import { seasonalHudOverlayManager } from './seasonal-hud-overlay';
import { escapeHtml, getFocusableElements } from './dom-utils';

function isInteractiveKeyboardTarget(node: unknown): boolean {
  let cur = node as HTMLElement | null;
  while (cur && typeof cur.tagName === 'string') {
    const tag = cur.tagName.toLowerCase();
    if (
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select' ||
      tag === 'button' ||
      (tag === 'a' && typeof cur.hasAttribute === 'function' && cur.hasAttribute('href'))
    ) {
      return true;
    }
    const contentEditable =
      typeof cur.getAttribute === 'function' ? cur.getAttribute('contenteditable') : null;
    if (contentEditable === 'true' || cur.isContentEditable) {
      return true;
    }
    const role = typeof cur.getAttribute === 'function' ? cur.getAttribute('role') : null;
    if (
      role === 'combobox' ||
      role === 'option' ||
      role === 'listbox' ||
      role === 'button' ||
      role === 'tab' ||
      role === 'menuitem'
    ) {
      return true;
    }
    if (
      cur.classList &&
      typeof cur.classList.contains === 'function' &&
      cur.classList.contains('custom-dropdown-portal')
    ) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

/**
 * 4T-02: Định dạng nhãn hiển thị cho nút "Ghép: ..." duy nhất trên thanh điều khiển dưới
 */
export function formatBottomBarConditionLabel(mode: PickConditionMode, cfg?: Config): string {
  switch (mode) {
    case 'pair_mf':
      return 'Ghép: 👫 1 Nam - 1 Nữ';
    case 'only_female':
      return 'Ghép: 👩 Chỉ Nữ';
    case 'only_male':
      return 'Ghép: 👨 Chỉ Nam';
    case 'custom_quota':
      return `Ghép: ⚙️ ${cfg?.customMinMale ?? 1} Nam + ${cfg?.customMinFemale ?? 1} Nữ`;
    case 'none':
    default:
      return 'Ghép: Tự do';
  }
}

/**
 * 4O-06: Trả về tên hiển thị chuẩn thuần Việt, sạch bóng icon/emoji AI slop ('🎲', '🎰', '✨')
 */
export function getCleanModeDisplayName(modeId: string): string {
  switch (modeId) {
    case 'surprise':
    case 'random':
      return 'Ngẫu nhiên';
    case 'ufo':
      return 'Đĩa Bay UFO';
    case 'claw':
      return 'Máy Gắp Hư Không';
    case 'tsunami':
      return 'Sóng Thần Bong Bóng';
    case 'pelican':
      return 'Bồ Nông Pháo Cối';
    case 'aura-dog':
      return 'Cụ Chó Đắc Đạo';
    default:
      return modeRegistry.get(modeId)?.name || modeId;
  }
}

export class UIOverlay {
  private container: HTMLElement;
  private modalHost: HTMLElement;
  private lastResult: PickResult | null = null;
  private keydownListener: ((e: KeyboardEvent) => void) | null = null;
  private fullscreenListener: (() => void) | null = null;
  private unsubs: Array<() => void> = [];

  // Thuộc tính UI
  public isBottomBarCollapsed: boolean = false;
  public isSideDrawerOpen: boolean = false;
  public sideDrawerTab: 'alive' | 'eliminated' = 'alive';
  public isPresentationMode: boolean = false;
  public isDebugMenuOpen: boolean = false;
  public isMoreMenuOpen: boolean = false;
  public isAnimatingRound: boolean = false;

  // 4S-02: Tham chiếu các dropdown và DOM để cập nhật tại chỗ (Zero-DOM-Rebuild)
  private picksDropdown: CustomDropdown | null = null;
  private modeBottomDropdown: CustomDropdown | null = null;
  private conditionDropdown: CustomDropdown | null = null;
  private presentationModeDropdown: CustomDropdown | null = null;
  private lastRenderedListId: string | null = null;

  public getLastResult(): PickResult | null {
    return this.lastResult;
  }

  private listModal: ListModal;
  private settingsModal: SettingsModal;
  private resultModal: ResultModal;
  private matrixModal: CharacterMatrixModal | null = null;
  private styleInspectorModal: StyleInspectorModal | null = null;
  private layerAuditModal: LayerAuditModal | null = null;
  private perfHudRef: PerfHUD | null = null;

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
        this.syncUIWithStateInPlace();
      },
    });
  }

  public init(): void {
    // Đăng ký container với Engine
    PickEngine.setContainer(this.container);

    if (import.meta.env.DEV) {
      void import('./overflow-audit');
    }

    this.render();

    // Dọn dẹp subscription cũ nếu init() được gọi lại
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];

    // 4S-02: Cập nhật giao diện tại chỗ (Zero-DOM-Rebuild), KHÔNG gọi this.render() làm xóa trắng DOM!
    this.unsubs.push(
      store.subscribe(() => {
        this.syncUIWithStateInPlace();
      })
    );

    // Lắng nghe sự kiện đóng result modal từ Engine
    this.unsubs.push(
      globalEventBus.on('modal:result:close', () => {
        this.resultModal.close();
      })
    );

    // Lắng nghe sự kiện lỗi từ Engine
    this.unsubs.push(
      globalEventBus.on('round:error', ({ message }) => {
        this.showToast(message);
      })
    );

    // Lắng nghe sự kiện hoạt cảnh: Ẩn UI khi diễn hoạt, Hiện lại khi xong
    this.unsubs.push(
      globalEventBus.on('round:start', () => {
        this.hideUIForAnimation();
      })
    );

    // Lắng nghe round:end từ Engine hoặc tự phát khi kết thúc hoạt cảnh
    this.unsubs.push(
      globalEventBus.on('round:end', () => {
        this.restoreUIAfterAnimation();
      })
    );

    // Lắng nghe phím tắt Tab (HUD cycle), Space/Enter để bốc nhanh, P bật chế độ trình chiếu, F3/F4/F8 debug
    this.keydownListener = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && !this.hasOpenModal()) {
        const openPortal =
          typeof document !== 'undefined'
            ? (document.querySelector('.custom-dropdown-portal') as HTMLElement | null)
            : null;
        const portalVisible =
          openPortal &&
          openPortal.style?.display !== 'none' &&
          openPortal.style?.visibility !== 'hidden';
        const focusRoot = portalVisible
          ? openPortal
          : this.isSideDrawerOpen
          ? ((this.container.querySelector('.side-drawer-panel') as HTMLElement | null) || this.container)
          : this.container;
        const focusables = getFocusableElements(focusRoot);
        if (focusables.length > 0) {
          e.preventDefault();
          const active = (
            typeof document !== 'undefined' ? document.activeElement : null
          ) as HTMLElement | null;
          const idx = active ? focusables.indexOf(active) : -1;
          const nextIdx = e.shiftKey
            ? idx <= 0
              ? focusables.length - 1
              : idx - 1
            : idx === -1 || idx >= focusables.length - 1
            ? 0
            : idx + 1;
          const targetEl = focusables[nextIdx];
          if (targetEl && typeof targetEl.focus === 'function') {
            targetEl.focus();
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        if (store.getState().isRunning) {
          e.preventDefault();
          PickEngine.abortActiveRound('USER_SKIP');
          return;
        }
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

      if (import.meta.env.DEV) {
        if (e.key === 'F4') {
          e.preventDefault();
          void this.toggleStyleInspector();
          return;
        }

        if (e.key === 'F3') {
          e.preventDefault();
          void this.toggleCharacterMatrix();
          return;
        }

        if (e.key === 'F8') {
          e.preventDefault();
          void this.togglePerfHud();
          return;
        }
      }

      // Phím Space hoặc Enter để bốc nhanh
      if ((e.code === 'Space' || e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        if (this.hasOpenModal() || this.hasOpenPopover()) {
          return;
        }
        if (
          isInteractiveKeyboardTarget(document.activeElement) ||
          isInteractiveKeyboardTarget(e.target)
        ) {
          return;
        }
        e.preventDefault();
        this.closeAllPopoversAndBlur();
        this.handlePick();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.keydownListener);
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      this.fullscreenListener = () => {
        if (!document.fullscreenElement && this.isPresentationMode) {
          this.isPresentationMode = false;
          this.render();
        }
      };
      document.addEventListener('fullscreenchange', this.fullscreenListener);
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

  private hasOpenModal(): boolean {
    return (
      this.listModal.isOpen ||
      this.settingsModal.isOpen ||
      this.resultModal.isOpen ||
      pickStatsModal.isOpen ||
      Boolean(
        this.matrixModal?.isOpen ||
          this.styleInspectorModal?.isOpen ||
          this.layerAuditModal?.isOpen
      )
    );
  }

  private hasOpenPopover(): boolean {
    if (this.isSideDrawerOpen || this.isDebugMenuOpen || this.isMoreMenuOpen) {
      return true;
    }
    if (typeof document !== 'undefined') {
      const portals = document.querySelectorAll('.custom-dropdown-portal');
      for (const p of Array.from(portals)) {
        const el = p as HTMLElement;
        if (el.style?.display !== 'none' && el.style?.visibility !== 'hidden') {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * AUDIT-20: Đóng toàn bộ modal đang mở trên #modal-host trước khi mở modal mới để tránh kẹt modalA.isOpen = true
   */
  public closeAllModals(): void {
    if (this.listModal.isOpen) this.listModal.close();
    if (this.settingsModal.isOpen) this.settingsModal.close();
    if (this.resultModal.isOpen) this.resultModal.close();
    if (this.matrixModal?.isOpen) this.matrixModal.close();
    if (this.styleInspectorModal?.isOpen) this.styleInspectorModal.close();
    if (this.layerAuditModal?.isOpen) this.layerAuditModal.close();
    if (pickStatsModal.isOpen) pickStatsModal.close();
  }

  private destroyActiveDropdowns(): void {
    this.picksDropdown?.destroy();
    this.picksDropdown = null;
    this.modeBottomDropdown?.destroy();
    this.modeBottomDropdown = null;
    this.conditionDropdown?.destroy();
    this.conditionDropdown = null;
    this.presentationModeDropdown?.destroy();
    this.presentationModeDropdown = null;
  }

  private syncSkipRoundButton(isRunning: boolean): void {
    if (typeof document === 'undefined') return;
    const existing =
      (this.container.querySelector('#btn-skip-round') as HTMLButtonElement | null) ||
      (document.getElementById('btn-skip-round') as HTMLButtonElement | null);
    if (isRunning) {
      if (!existing) {
        const btn = document.createElement('button');
        btn.id = 'btn-skip-round';
        btn.type = 'button';
        btn.className = 'btn-skip-round';
        btn.textContent = 'Bỏ qua (Esc)';
        btn.title = 'Bỏ qua hoạt cảnh và xem kết quả ngay (Esc)';
        btn.setAttribute('aria-label', 'Bỏ qua hoạt cảnh (Esc)');
        btn.onclick = () => {
          PickEngine.abortActiveRound('USER_SKIP');
        };
        this.container.appendChild(btn);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  public destroy(): void {
    this.syncSkipRoundButton(false);
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];
    this.destroyActiveDropdowns();
    if (typeof document !== 'undefined') {
      document.body.classList.remove('presentation-mode');
    }
    if (this.keydownListener && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownListener);
      this.keydownListener = null;
    }
    if (this.fullscreenListener && typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', this.fullscreenListener);
      this.fullscreenListener = null;
    }
    this.listModal.close();
    this.settingsModal.close();
    this.resultModal.destroy();
    this.matrixModal?.close();
    this.styleInspectorModal?.close();
    this.layerAuditModal?.close();
    pickStatsModal.destroy();
    this.perfHudRef?.destroy();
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
    toast.innerHTML = `<span class="toast-sparkle">${icons.sparkle}</span> <span>${escapeHtml(msg)}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  }

  /**
   * 4V-11: Đóng toàn bộ dropdown, popover và menu trên thanh điều khiển,
   * đồng thời bỏ focus khỏi nút bấm để phím Space luôn roll mượt mà!
   */
  public closeAllPopoversAndBlur(): void {
    // 1. Đóng toàn bộ các dropdown ở thanh dưới, thanh trình chiếu:
    this.picksDropdown?.close();
    this.modeBottomDropdown?.close();
    this.conditionDropdown?.close();
    this.presentationModeDropdown?.close();

    // 2. Đóng side drawer, debug menu, more menu:
    this.isSideDrawerOpen = false;
    const drawerBackdrop = document.getElementById('side-drawer-backdrop');
    if (drawerBackdrop) {
      drawerBackdrop.style.display = 'none';
    }

    if (import.meta.env.DEV) {
      this.isDebugMenuOpen = false;
      const debugMenu = document.getElementById('debug-menu-dropdown');
      if (debugMenu) {
        debugMenu.classList.remove('show');
      }
    }

    this.isMoreMenuOpen = false;
    const moreMenu = document.getElementById('bottom-bar-more-dropdown');
    if (moreMenu) {
      moreMenu.classList.remove('show');
    }

    // 3. Đóng mọi custom dropdown portal còn sót trên document.body (gọi .close() để gỡ listener):
    if (typeof document !== 'undefined') {
      const openPortals = document.querySelectorAll('.custom-dropdown-portal');
      openPortals.forEach((p) => {
        const dd = (p as Element & { __customDropdown?: CustomDropdown }).__customDropdown;
        if (dd && typeof dd.close === 'function') {
          dd.close();
        } else if (p && 'style' in p) {
          (p as HTMLElement).style.display = 'none';
        }
      });
    }

    // 4. Bỏ focus khỏi nút bấm trên thanh công cụ để phím Space luôn kích hoạt Roll mượt mà:
    if (
      typeof document !== 'undefined' &&
      document.activeElement &&
      typeof (document.activeElement as HTMLElement).blur === 'function' &&
      (this.container.contains(document.activeElement) ||
        document.activeElement.closest?.('.slim-bottom-bar') ||
        document.activeElement.closest?.('.presentation-bar') ||
        document.activeElement.closest?.('.fab-container') ||
        document.activeElement.closest?.('.custom-dropdown-root') ||
        document.activeElement.closest?.('.header-bar'))
    ) {
      (document.activeElement as HTMLElement).blur();
    }
  }

  /**
   * 4V-12: Căn giữa chính xác popover của thanh công cụ phía dưới,
   * đo kích thước thực trước khi hiển thị để không bao giờ bị lệch sang trái ở lần nhấn đầu tiên!
   */
  public openAndCenterBottomBarPopover(
    popoverEl: HTMLElement,
    triggerBtn: HTMLElement
  ): void {
    // Bước 1: Đặt kiểu hiển thị tạm thời ẩn visibility để trình duyệt tính xong đầy đủ kích thước thật (offsetWidth)
    //         NGAY Ở LẦN CLICK ĐẦU TIÊN!
    popoverEl.classList.remove('hidden');
    popoverEl.style.position = 'fixed';
    popoverEl.style.width = 'max-content';
    popoverEl.style.maxWidth = 'min(92vw, 480px)';
    popoverEl.style.visibility = 'hidden';
    popoverEl.style.display = 'flex';
    popoverEl.style.left = '0px';
    popoverEl.style.top = '0px';
    popoverEl.style.transform = 'none';

    const applyExactCenterPosition = () => {
      const btnRect = triggerBtn.getBoundingClientRect();
      const popRect = popoverEl.getBoundingClientRect();
      const popW = popRect.width || popoverEl.offsetWidth || 340;
      const popH = popRect.height || popoverEl.offsetHeight || 56;

      const btnCenterX = btnRect.left + btnRect.width * 0.5;
      const clampedLeft = Math.max(
        16,
        Math.min(window.innerWidth - popW - 16, Math.round(btnCenterX - popW * 0.5))
      );
      const targetTop = Math.max(16, Math.round(btnRect.top - popH - 12));

      popoverEl.style.left = `${clampedLeft}px`;
      popoverEl.style.top = `${targetTop}px`;
      popoverEl.style.visibility = 'visible';
    };

    // Căn giữa đồng bộ ngay lập tức VÀ khóa lại ở frame kế tiếp để lần đầu tiên bấm vào 100% ở đúng giữa nút!
    applyExactCenterPosition();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(applyExactCenterPosition);
    }
  }

  /**
   * CỔNG DUY NHẤT BẮT ĐẦU LƯỢT BỐC:
   * Kết nối toàn bộ các nút bấm và phím tắt tới engine.requestRound()
   * Tự động đóng ResultModal, re-entrancy guard chống bấm đúp
   */
  public async handlePick(): Promise<void> {
    this.closeAllPopoversAndBlur();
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
        this.closeAllModals();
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
    this.destroyActiveDropdowns();
    const state = store.getState();
    const activeList = store.getActiveList();
    this.lastRenderedListId = activeList.id;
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
          { value: 'surprise', label: 'Bất ngờ' },
          ...allModes.map((m) => {
            const isOff = isModeDisabled(m.id, state.config.modeWeights);
            return {
              value: m.id,
              label: `${m.name}${isOff ? ' (tắt)' : ''}`,
              disabled: isOff,
            };
          }),
        ];
        this.presentationModeDropdown = new CustomDropdown({
          options: modeOptions,
          selectedValue: state.config.modeSelection,
          className: 'presentation-dropdown-pill',
          onChange: (val) => {
            store.updateConfig({ modeSelection: val });
            this.closeAllPopoversAndBlur();
          },
        });
        dropdownMount.appendChild(this.presentationModeDropdown.root);
      }

      const exitBtn = document.getElementById('btn-exit-presentation');
      if (exitBtn) {
        exitBtn.onclick = () => this.togglePresentationMode();
      }
      this.syncSkipRoundButton(isRunning);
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

    const devDebugMenuHtml = import.meta.env.DEV
      ? (() => {
          const choreoSpeed = getChoreoTimeScale();
          const metrics = engine.metrics;
          return `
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
              <span style="font-size: 11px; opacity: 0.85;">${icons.box} Build: <strong style="color: var(--color-stroke-plum);">${BUILD_INFO.commit}</strong> · ${BUILD_INFO.time}</span>
            </div>
            <button id="btn-open-style-inspector" class="debug-dropdown-item">
              ${icons.palette} Soi Phong Cách (F4)
            </button>
            <button id="btn-open-layer-audit" class="debug-dropdown-item">
              ${icons.layers} Kiểm Duyệt Layer (Layer Audit)
            </button>
            <button id="btn-open-backdrop-debug" class="debug-dropdown-item">
              ${icons.palette} Thử Nền (F6)
            </button>
            <button id="btn-open-matrix-modal" class="debug-dropdown-item">
              ${icons.debug} Soi Nhân Vật (F3)
            </button>
            <button id="btn-toggle-perf-hud" class="debug-dropdown-item">
              ${this.perfHudRef?.isVisible ? `${icons.check} ` : ''}HUD Hiệu Năng & FPS (F8)
            </button>
          </div>
        </div>
      `;
        })()
      : '';

    const headerHtml = `
      <header class="header-bar slim-header ${this.isAnimatingRound ? 'ui-animating-hidden' : ''}" id="top-bar">
        <div class="game-brand">
          <span class="brand-icon">${icons.ufo}</span>
          <h1 class="game-title">Ai Bị Hút?</h1>
        </div>
        <button id="btn-open-list-modal" class="btn-header-pill" title="Quản lý danh sách thành viên">
          ${icons.list} <span class="header-btn-text">${escapeHtml(cleanListName)}</span>
        </button>
        <button id="btn-open-settings-modal" class="btn-header-pill" title="Cài đặt trò chơi">
          ${icons.settings} <span class="header-btn-text">Cài đặt</span>
        </button>
        <button id="btn-open-pick-stats" class="btn-header-pill" title="Thống kê bốc thăm & kiểm định RNG">
          ${icons.chartBar} <span class="header-btn-text">Thống kê</span>
        </button>
        <button id="btn-toggle-presentation" class="btn-header-pill" title="Bật chế độ trình chiếu toàn màn hình (Phím P)">
          ${icons.presentation} <span class="header-btn-text">Trình chiếu</span>
        </button>
        ${devDebugMenuHtml}
        <span class="mode-badge" title="Chế độ hiện tại">${escapeHtml(currentModeName)}</span>
        <span id="fps-badge" class="fps-badge" title="${import.meta.env.DEV ? 'Tốc độ khung hình (Bấm để bật/tắt HUD Hiệu Năng F8)' : 'Tốc độ khung hình'}" style="${import.meta.env.DEV ? 'cursor: pointer;' : ''}">60 FPS</span>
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
          <div class="slim-bottom-bar" id="slim-bottom-bar" data-dock="bottom-dock">
            <!-- 1. Nút Bốc Hero Button -->
            <button id="btn-pick-action" class="btn-pick btn-pick-slim ${noEligible || allModesDisabled ? 'btn-disabled' : ''}" ${pickDisabledAttr} title="${pickTitle}">
              <span class="btn-pick-text">${isRunning ? 'Đang bốc...' : 'Bốc!'}</span>
              <span class="visually-hidden">Space</span>
            </button>

            <!-- 2. Mỗi lượt: N người ▾ (4L-05: Hỗ trợ từ 1 đến 20 người, đồng bộ 2 chiều tuyệt đối với Settings) -->
            <select id="select-picks-per-round" class="stepper-select">
              ${Array.from({ length: 20 }, (_, i) => i + 1)
                .map(
                  (n) =>
                    `<option value="${n}" ${
                      (state.config.picksPerRound === n || state.config.pickCount === n) ? 'selected' : ''
                    }>${n} người</option>`
                )
                .join('')}
            </select>

            <!-- 2. Chế độ: Bất ngờ ▾ (Một dropdown duy nhất, nhãn nằm TRỌN VẸN trong điều khiển, không gắn icon xúc xắc/emoji) -->
            <select id="select-mode-bottom-bar" class="stepper-select">
              <option value="surprise" ${state.config.modeSelection === 'surprise' ? 'selected' : ''}>Bất ngờ</option>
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
                  return `<option value="${escapeHtml(m.id)}" data-icon="${escapeHtml(modeIcon)}" ${
                    state.config.modeSelection === m.id ? 'selected' : ''
                  } ${isOff ? 'disabled' : ''}>${escapeHtml(m.name)}${isOff ? ' (đang tắt)' : ''}</option>`;
                })
                .join('')}
            </select>

            <!-- 3. Điều kiện kết hợp khi bốc >= 2 người (4T-02: Select gốc luôn ẩn display: none, chỉ hiển thị custom dropdown duy nhất) -->
            <select id="select-pick-condition" class="stepper-select cartoon-control" title="Điều kiện kết hợp giới tính" style="display: none !important;">
              <option value="none" ${state.config.pickConditionMode === 'none' || !state.config.pickConditionMode ? 'selected' : ''}>Tự do</option>
              <option value="pair_mf" ${state.config.pickConditionMode === 'pair_mf' ? 'selected' : ''}>👫 1 Nam - 1 Nữ</option>
              <option value="only_female" ${state.config.pickConditionMode === 'only_female' ? 'selected' : ''}>👩 Chỉ Nữ</option>
              <option value="only_male" ${state.config.pickConditionMode === 'only_male' ? 'selected' : ''}>👨 Chỉ Nam</option>
              <option value="custom_quota" ${state.config.pickConditionMode === 'custom_quota' ? 'selected' : ''}>⚙️ Tùy chỉnh</option>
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
          const avatarBadge = p.avatar ? `<span class="drawer-avatar-dot">${icons.star}</span>` : '';
          const isWeightZero = p.weight === 0;

          return `
            <div class="drawer-person-row alive ${isWeightZero ? 'weight-zero' : ''}">
              <span class="drawer-gender-icon ${genderClass}">${genderLabel}</span>
              ${avatarBadge}
              <span class="drawer-person-name">${escapeHtml(p.name)}</span>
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
              <span class="drawer-person-name strike">${escapeHtml(p.name)}</span>
              <button class="btn-drawer-revive-one" data-revive-id="${escapeHtml(p.id)}" title="Hồi sinh người này">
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
    this.syncSkipRoundButton(isRunning);
    seasonalHudOverlayManager.mount();
  }

  private bindEvents(): void {
    const state = store.getState();
    const allModesDisabled = !PickEngine.hasAnyModeEnabled(undefined, state.config.modeWeights);

    // 1. Header events
    const openListBtn = document.getElementById('btn-open-list-modal');
    if (openListBtn) {
      openListBtn.onclick = () => {
        this.closeAllModals();
        this.listModal.open();
      };
    }

    const openSettingsBtn = document.getElementById('btn-open-settings-modal');
    if (openSettingsBtn) {
      openSettingsBtn.onclick = () => {
        this.closeAllModals();
        this.settingsModal.open();
      };
    }

    const togglePresBtn = document.getElementById('btn-toggle-presentation');
    if (togglePresBtn) {
      togglePresBtn.onclick = () => {
        this.togglePresentationMode();
      };
    }

    const openPickStatsBtn = document.getElementById('btn-open-pick-stats');
    if (openPickStatsBtn) {
      openPickStatsBtn.onclick = () => {
        if (import.meta.env.DEV) {
          this.isDebugMenuOpen = false;
          const menu = document.getElementById('debug-menu-dropdown');
          if (menu) menu.classList.remove('show');
        }
        this.showPickStatsModal();
      };
    }

    if (import.meta.env.DEV) {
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

      const openStyleInspectorBtn = document.getElementById('btn-open-style-inspector');
      if (openStyleInspectorBtn) {
        openStyleInspectorBtn.onclick = () => {
          this.isDebugMenuOpen = false;
          void this.toggleStyleInspector(true);
        };
      }

      const openLayerAuditBtn = document.getElementById('btn-open-layer-audit');
      if (openLayerAuditBtn) {
        openLayerAuditBtn.onclick = () => {
          this.isDebugMenuOpen = false;
          void this.openLayerAudit();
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
          void this.toggleCharacterMatrix(true);
        };
      }

      const togglePerfHudBtn = document.getElementById('btn-toggle-perf-hud');
      if (togglePerfHudBtn) {
        togglePerfHudBtn.onclick = () => {
          this.isDebugMenuOpen = false;
          void this.togglePerfHud();
        };
      }

      const fpsBadgeEl = document.getElementById('fps-badge');
      if (fpsBadgeEl) {
        fpsBadgeEl.onclick = () => {
          void this.togglePerfHud();
        };
      }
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
      this.picksDropdown = replaceSelectWithDropdown(picksSelect, {
        formatTriggerLabel: (opt) => `Mỗi lượt: ${opt.value} người`,
        onChange: (val) => {
          const num = parseInt(val, 10);
          if (!isNaN(num)) {
            store.setPickCount(num);
          }
          this.closeAllPopoversAndBlur();
        },
      });
    }

    const modeBottomSelect = document.getElementById('select-mode-bottom-bar') as HTMLSelectElement | null;
    if (modeBottomSelect) {
      this.modeBottomDropdown = replaceSelectWithDropdown(modeBottomSelect, {
        formatTriggerLabel: (opt) => `Chế độ: ${opt.label.replace(' (đang tắt)', '')}`,
        onChange: (val) => {
          store.updateConfig({ modeSelection: val });
          this.closeAllPopoversAndBlur();
        },
      });
    }

    const conditionSelect = document.getElementById('select-pick-condition') as HTMLSelectElement | null;
    if (conditionSelect) {
      if (conditionSelect.style) {
        conditionSelect.style.display = 'none';
      } else if (typeof conditionSelect.setAttribute === 'function') {
        conditionSelect.setAttribute('style', 'display: none;');
      }
      this.conditionDropdown = replaceSelectWithDropdown(conditionSelect, {
        className: 'cartoon-control',
        formatTriggerLabel: (opt) => formatBottomBarConditionLabel(opt.value as PickConditionMode, store.getState().config),
        onChange: (val) => {
          store.updateConfig({ pickConditionMode: val as PickConditionMode });
          this.closeAllPopoversAndBlur();
        },
      });
      if (this.conditionDropdown?.root) {
        this.conditionDropdown.root.classList.add('cartoon-control');
        const count = state.config.picksPerRound ?? state.config.pickCount ?? 1;
        if (this.conditionDropdown.root.style) {
          this.conditionDropdown.root.style.display = count >= 2 ? '' : 'none';
        }
      }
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
        this.closeAllModals();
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

  /**
   * 4S-02: Cập nhật nội dung chữ và trạng thái nút ngay trên các phần tử DOM hiện có.
   * TUYỆT ĐỐI KHÔNG xóa innerHTML = '' hay tạo lại toàn bộ Bottom Bar / Top Bar / Presentation Bar
   * mỗi khi người dùng chọn số người bốc, đổi chế độ bốc hay chỉnh âm lượng!
   */
  public syncUIWithStateInPlace(): void {
    if (!this.container || this.container.children.length === 0) {
      this.render();
      return;
    }

    const state = store.getState();
    const cfg = state.config;
    const alivePersons = state.persons.filter((p) => p.alive);
    const eliminatedPersons = state.persons.filter((p) => !p.alive);
    const eligiblePersons = PickEngine.getEligiblePool(state.persons);
    const eligibleCount = eligiblePersons.length;
    const aliveCount = alivePersons.length;
    const totalCount = state.persons.length;
    const isRunning = state.isRunning;
    const allModes = modeRegistry.getAll();
    const noEligible = eligibleCount === 0;
    const allModesDisabled = !PickEngine.hasAnyModeEnabled(allModes, cfg.modeWeights);

    const activeList = store.getActiveList();
    if (this.lastRenderedListId && this.lastRenderedListId !== activeList.id) {
      this.lastRenderedListId = activeList.id;
      this.render();
      return;
    }
    this.lastRenderedListId = activeList.id;
    const cleanListName = activeList.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();

    // A. Nếu đang ở chế độ trình chiếu:
    if (this.isPresentationMode) {
      const presPickBtn = document.getElementById('btn-presentation-pick') as HTMLButtonElement | null;
      if (presPickBtn) {
        presPickBtn.disabled = isRunning || noEligible || allModesDisabled;
        presPickBtn.title = allModesDisabled
          ? 'Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.'
          : noEligible
          ? 'Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.'
          : 'Bốc người (Phím Space)';
      }

      const countChip = this.container.querySelector('.presentation-count-chip') as HTMLElement | null;
      if (countChip) {
        countChip.textContent = `Còn lại: ${eligibleCount}/${totalCount} người`;
      }

      if (this.presentationModeDropdown) {
        this.presentationModeDropdown.setValue(cfg.modeSelection, false);
      }
      this.syncSkipRoundButton(isRunning);
      return;
    }

    // B. Chế độ thường:
    // 1. Cập nhật nhãn Tên danh sách ở Header:
    const listNameEl = this.container.querySelector('#btn-open-list-modal .header-btn-text');
    if (listNameEl) {
      listNameEl.textContent = cleanListName;
    }

    // 2. Cập nhật nhãn Chế độ bốc ở Header badge:
    const cleanModeName = getCleanModeDisplayName(cfg.modeSelection);
    const modeBadgeEl = this.container.querySelector('.mode-badge');
    if (modeBadgeEl) {
      modeBadgeEl.textContent = cleanModeName;
    }

    // 3. Cập nhật nút Bốc chính:
    const pickBtn = document.getElementById('btn-pick-action') as HTMLButtonElement | null;
    if (pickBtn) {
      const pickDisabled = isRunning || noEligible || allModesDisabled;
      pickBtn.disabled = pickDisabled;
      if (pickDisabled) {
        pickBtn.setAttribute('disabled', '');
      } else {
        pickBtn.removeAttribute('disabled');
      }
      pickBtn.classList.toggle('btn-disabled', noEligible || allModesDisabled);
      const titleStr = allModesDisabled
        ? 'Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.'
        : noEligible
        ? 'Không còn ai hợp lệ để bốc! Hãy hồi sinh hoặc tăng hệ số > 0 nhé.'
        : 'Bốc ngay! (Phím Space)';
      pickBtn.title = titleStr;
      pickBtn.setAttribute('title', titleStr);
      const pickTextEl = pickBtn.querySelector('.btn-pick-text');
      if (pickTextEl) {
        pickTextEl.textContent = isRunning ? 'Đang bốc...' : 'Bốc!';
      }
    }

    // 4. Cập nhật dropdown Số người mỗi lượt:
    const currentPicks = cfg.picksPerRound || cfg.pickCount || 1;
    const picksSelect = document.getElementById('select-picks-per-round') as HTMLSelectElement | null;
    if (picksSelect && picksSelect.value !== String(currentPicks)) {
      picksSelect.value = String(currentPicks);
    }
    if (this.picksDropdown && this.picksDropdown.getValue() !== String(currentPicks)) {
      this.picksDropdown.setValue(String(currentPicks), false);
    }

    // 5. Cập nhật hiển thị và giá trị Ghép cặp (khi >= 2 người):
    // 4T-02: Select gốc luôn ẩn tuyệt đối, chỉ hiển thị duy nhất 1 nút Custom Dropdown "Ghép: ..."
    const conditionSelect = document.getElementById('select-pick-condition') as HTMLSelectElement | null;
    const currentCond = cfg.pickConditionMode || 'none';
    if (conditionSelect) {
      if (conditionSelect.value !== currentCond) {
        conditionSelect.value = currentCond;
      }
      if (conditionSelect.style) {
        conditionSelect.style.display = 'none';
      } else if (typeof conditionSelect.setAttribute === 'function') {
        conditionSelect.setAttribute('style', 'display: none;');
      }
    }
    if (this.conditionDropdown) {
      if (this.conditionDropdown.getValue() !== currentCond) {
        this.conditionDropdown.setValue(currentCond, false);
      }
      const triggerLabelEl = this.conditionDropdown.trigger?.querySelector('.custom-dropdown-label');
      if (triggerLabelEl) {
        triggerLabelEl.textContent = formatBottomBarConditionLabel(currentCond, cfg);
      }
      this.conditionDropdown.refreshLabel();
      if (this.conditionDropdown.root && this.conditionDropdown.root.style) {
        this.conditionDropdown.root.style.display = currentPicks >= 2 ? '' : 'none';
      }
    }

    // 6. Cập nhật dropdown Chế độ bốc ở thanh dưới:
    const modeBottomSelect = document.getElementById('select-mode-bottom-bar') as HTMLSelectElement | null;
    if (modeBottomSelect && modeBottomSelect.value !== cfg.modeSelection) {
      modeBottomSelect.value = cfg.modeSelection;
    }
    if (this.modeBottomDropdown && this.modeBottomDropdown.getValue() !== cfg.modeSelection) {
      this.modeBottomDropdown.setValue(cfg.modeSelection, false);
    }

    // 7. Cập nhật Nút Hồi sinh & Chip Trạng thái:
    const canRevive = aliveCount < totalCount;
    const reviveBtn = document.getElementById('btn-revive-action') as HTMLButtonElement | null;
    if (reviveBtn) {
      reviveBtn.disabled = !canRevive;
      const span = reviveBtn.querySelector('span');
      if (span) span.textContent = `Hồi sinh (${totalCount - aliveCount})`;
    }

    const moreReviveBtn = document.getElementById('btn-more-revive') as HTMLButtonElement | null;
    if (moreReviveBtn) {
      moreReviveBtn.disabled = !canRevive;
      const span = moreReviveBtn.querySelector('span');
      if (span) span.textContent = `Hồi sinh (${totalCount - aliveCount})`;
    }

    const statusChip = this.container.querySelector('.status-chip-compact');
    if (statusChip) {
      statusChip.innerHTML = `<span>Còn <strong>${eligibleCount}/${totalCount}</strong></span><span class="status-chip-divider">·</span><span>Vòng <strong>${state.currentRound}</strong></span>`;
    }

    const moreStatus = this.container.querySelector('.more-status-item');
    if (moreStatus) {
      moreStatus.innerHTML = `<span>Còn <strong>${eligibleCount}/${totalCount}</strong> · Vòng <strong>${state.currentRound}</strong></span>`;
    }

    // 8. Cập nhật Drawer nếu đang mở:
    if (this.isSideDrawerOpen) {
      this.syncDrawerContentInPlace(state, alivePersons, eliminatedPersons, aliveCount, totalCount);
    }

    this.syncSkipRoundButton(isRunning);
  }

  public patchUIValuesInPlace(state?: ReturnType<typeof store.getState>): void {
    void state;
    this.syncUIWithStateInPlace();
  }

  public buildDOMOnce(): void {
    this.render();
  }

  private syncDrawerContentInPlace(
    state: ReturnType<typeof store.getState>,
    alivePersons: ReturnType<typeof store.getState>['persons'],
    eliminatedPersons: ReturnType<typeof store.getState>['persons'],
    aliveCount: number,
    totalCount: number
  ): void {
    const tabAlive = document.getElementById('tab-btn-alive');
    if (tabAlive) {
      tabAlive.textContent = `Còn lại (${aliveCount})`;
    }
    const tabEliminated = document.getElementById('tab-btn-eliminated');
    if (tabEliminated) {
      tabEliminated.textContent = `Đã bị hút (${totalCount - aliveCount})`;
    }
    const titleSpan = this.container.querySelector('.drawer-title span');
    if (titleSpan) {
      titleSpan.textContent = `Thành Viên (${totalCount})`;
    }
    const reviveAllBtn = document.getElementById('btn-drawer-revive-all') as HTMLButtonElement | null;
    if (reviveAllBtn) {
      reviveAllBtn.disabled = aliveCount === totalCount;
    }

    const drawerContent = this.container.querySelector('.drawer-list-content');
    if (drawerContent) {
      if (this.sideDrawerTab === 'alive') {
        const aliveListHtml = alivePersons
          .map((p) => {
            const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';
            const genderClass = p.gender === 'nu' ? 'nu' : p.gender === 'nam' ? 'nam' : 'khac';
            const avatarBadge = p.avatar ? `<span class="drawer-avatar-dot">${icons.star}</span>` : '';
            const isWeightZero = p.weight === 0;

            return `
              <div class="drawer-person-row alive ${isWeightZero ? 'weight-zero' : ''}">
                <span class="drawer-gender-icon ${genderClass}">${genderLabel}</span>
                ${avatarBadge}
                <span class="drawer-person-name">${escapeHtml(p.name)}</span>
                ${isWeightZero ? `<span class="badge-weight-zero-sm">x0</span>` : p.weight > 1 ? `<span class="drawer-weight-badge">x${p.weight}</span>` : ''}
              </div>
            `;
          })
          .join('');
        drawerContent.innerHTML = aliveListHtml || '<div class="drawer-empty-state">Hết người rồi! Tất cả đã bị hút.</div>';
      } else {
        const eliminatedListHtml = eliminatedPersons
          .map((p) => {
            const elimRound = state.history.find((h) => h.chosen.some((c) => c.id === p.id))?.round;
            const roundText = elimRound !== undefined ? `Vòng ${elimRound}` : 'Đã hút';
            return `
              <div class="drawer-person-row dead">
                <span class="drawer-round-badge">${roundText}</span>
                <span class="drawer-person-name strike">${escapeHtml(p.name)}</span>
                <button class="btn-drawer-revive-one" data-revive-id="${escapeHtml(p.id)}" title="Hồi sinh người này">
                  ${icons.refresh}
                </button>
              </div>
            `;
          })
          .join('');
        drawerContent.innerHTML = eliminatedListHtml || '<div class="drawer-empty-state">Chưa có ai bị hút cả.</div>';

        drawerContent.querySelectorAll('[data-revive-id]').forEach((btn) => {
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
    }
  }

  private showPickStatsModal(): void {
    this.closeAllModals();
    pickStatsModal.open(this.modalHost);
  }

  private async toggleStyleInspector(forceOpen = false): Promise<void> {
    if (!import.meta.env.DEV) return;
    if (!this.styleInspectorModal) {
      const { StyleInspectorModal } = await import('./style-inspector-modal');
      this.styleInspectorModal = new StyleInspectorModal(this.modalHost);
    }
    if (!forceOpen && this.styleInspectorModal.isOpen) {
      this.styleInspectorModal.close();
    } else {
      this.closeAllModals();
      this.styleInspectorModal.show();
    }
  }

  private async toggleCharacterMatrix(forceOpen = false): Promise<void> {
    if (!import.meta.env.DEV) return;
    if (!this.matrixModal) {
      const { CharacterMatrixModal } = await import('./character-matrix-modal');
      this.matrixModal = new CharacterMatrixModal(this.modalHost);
    }
    if (!forceOpen && this.matrixModal.isOpen) {
      this.matrixModal.close();
    } else {
      this.closeAllModals();
      this.matrixModal.show();
    }
  }

  private async openLayerAudit(): Promise<void> {
    if (!import.meta.env.DEV) return;
    if (!this.layerAuditModal) {
      const { LayerAuditModal } = await import('./layer-audit-modal');
      this.layerAuditModal = new LayerAuditModal(this.modalHost);
    }
    this.closeAllModals();
    this.layerAuditModal.show();
  }

  private async togglePerfHud(): Promise<void> {
    if (!import.meta.env.DEV) return;
    if (!this.perfHudRef) {
      const { perfHUD } = await import('./perf-hud');
      this.perfHudRef = perfHUD;
    }
    this.perfHudRef.toggle();
    this.render();
  }
}
