import { store } from '../core/store';
import { modeRegistry } from '../modes/registry';
import { DEFAULT_QUIPS } from '../core/quips';
import type { ActorScaleSetting, Config, DramaLevel, PickConditionMode } from '../core/types';
import { soundEffects } from '../audio/sound-effects';
import { bgmManager } from '../audio/bgm-manager';
import { sanitizeModeWeight } from '../core/config';
import { PickEngine } from '../core/engine';
import { icons } from './icons';
import { globalEventBus } from '../core/event-bus';
import { setTributeBanner, setBgNeuMasterVisible } from '../world/neu-backdrop';
import {
  SEASON_THEMES,
  type SeasonThemeId,
  SeasonThemeManager,
  SEASON_STORAGE_KEY_V2,
} from '../world/style/season-themes';
import {
  triggerBottomUpSeasonalSurge,
  getSeasonThumbTargetScreenCenter,
} from '../world/scene/seasonal-surge';
import { seasonalHudOverlayManager } from './seasonal-hud-overlay';
import { escapeHtml, escapeCssAttr, installFocusTrap } from './dom-utils';

const SEASON_ORDER: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
const getSeasonCenterPercent = (idx: number): number => ((Math.max(0, Math.min(3, idx)) + 0.5) / 4) * 100;
const SEASON_ICONS: Record<SeasonThemeId, string> = {
  spring: icons.flower,
  summer: icons.sun,
  autumn: icons.leaf,
  winter: icons.snowflake,
};
const SEASON_NAMES: Record<SeasonThemeId, string> = {
  spring: 'Xuân',
  summer: 'Hạ',
  autumn: 'Thu',
  winter: 'Đông',
};
const CONDITION_MODE_BADGE_HTML: Record<string, string> = {
  none: 'Tự do (Ngẫu nhiên)',
  pair_mf: `${icons.users} <span>Cân bằng 1 Nam - 1 Nữ</span>`,
  only_female: `${icons.female} <span>Chỉ Nữ</span>`,
  only_male: `${icons.male} <span>Chỉ Nam</span>`,
  custom_quota: `${icons.sliders} <span>Tùy chỉnh X Nam + Y Nữ</span>`,
};

export class SettingsModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private isDraggingSlider: boolean = false;
  private isInternalUpdate: boolean = false;
  private storeUnsub: (() => void) | null = null;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private sliderReleaseHandler: (() => void) | null = null;
  private saveCowTimerId: ReturnType<typeof setTimeout> | null = null;
  private resetCowTimerId: ReturnType<typeof setTimeout> | null = null;
  private cleanupFocusTrap: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.storeUnsub = store.subscribe(() => {
      // 4L-13 & 4S-02: Khi modal đang mở, TUYỆT ĐỐI không gọi this.render() xóa trắng DOM!
      // Cập nhật giá trị hiển thị tại chỗ qua syncInPlace()
      if (this.isOpen && !this.isDraggingSlider && !this.isInternalUpdate) {
        this.syncInPlace();
      }
    });
  }

  public syncInPlace(): void {
    if (!this.isOpen || this.isDraggingSlider || this.isInternalUpdate) return;
    const cfg = store.getState().config;

    const soundCheck = document.getElementById('check-sound-on') as HTMLInputElement | null;
    if (soundCheck && soundCheck.checked !== Boolean(cfg.soundOn)) {
      soundCheck.checked = Boolean(cfg.soundOn);
    }
    const bgmCheck = document.getElementById('check-bgm-on') as HTMLInputElement | null;
    if (bgmCheck && bgmCheck.checked !== Boolean(cfg.bgmOn)) {
      bgmCheck.checked = Boolean(cfg.bgmOn);
    }
    const soundVolumeSlider = document.getElementById('input-sound-volume') as HTMLInputElement | null;
    if (soundVolumeSlider && document.activeElement !== soundVolumeSlider) {
      soundVolumeSlider.value = String(Math.round((cfg.soundVolume ?? 0.5) * 100));
      const display = document.getElementById('display-sound-volume');
      if (display) display.textContent = `${soundVolumeSlider.value}%`;
    }
    const bgmVolumeSlider = document.getElementById('input-bgm-volume') as HTMLInputElement | null;
    if (bgmVolumeSlider && document.activeElement !== bgmVolumeSlider) {
      bgmVolumeSlider.value = String(Math.round((cfg.bgmVolume ?? 0.15) * 100));
      const display = document.getElementById('display-bgm-volume');
      if (display) display.textContent = `${bgmVolumeSlider.value}%`;
    }

    const conditionCards = this.container.querySelectorAll('.condition-option-card, .condition-list .radio-card');
    if (conditionCards.length > 0) {
      const currentMode = cfg.pickConditionMode || 'none';
      conditionCards.forEach((c) => {
        const val = c.getAttribute('data-condition-option') || c.getAttribute('data-condition-val');
        const isMatch = val === currentMode;
        c.classList.toggle('is-selected', isMatch);
        c.classList.toggle('active', isMatch);
        c.setAttribute('aria-checked', String(isMatch));
        const r = c.querySelector<HTMLInputElement>('input[type="radio"]');
        if (r) r.checked = isMatch;
        const quota = c.querySelector<HTMLElement>('.condition-custom-quota-inline');
        if (quota) {
          quota.style.display = isMatch ? 'inline-flex' : 'none';
          const maleInput = quota.querySelector<HTMLInputElement>('[data-quota-male]');
          if (maleInput && document.activeElement !== maleInput) {
            maleInput.value = String(cfg.customMinMale ?? 1);
          }
          const femaleInput = quota.querySelector<HTMLInputElement>('[data-quota-female]');
          if (femaleInput && document.activeElement !== femaleInput) {
            femaleInput.value = String(cfg.customMinFemale ?? 1);
          }
        }
      });
      const badgeEl = this.container.querySelector<HTMLElement>('[data-condition-badge]');
      if (badgeEl) {
        badgeEl.innerHTML = CONDITION_MODE_BADGE_HTML[currentMode] || escapeHtml(currentMode);
      }
    }

    const rangeEl = document.getElementById('season-morph-range') as HTMLInputElement | null;
    if (rangeEl) {
      const curSeason = (cfg.seasonTheme || 'spring') as SeasonThemeId;
      const sIdx = Math.max(0, SEASON_ORDER.indexOf(curSeason));
      if (document.activeElement !== rangeEl) {
        rangeEl.value = String(sIdx);
      }
      const fill = document.getElementById('season-morph-fill');
      if (fill) fill.style.width = `${getSeasonCenterPercent(sIdx)}%`;
      const thumb = document.getElementById('season-morph-thumb-badge');
      if (thumb) thumb.style.left = `${getSeasonCenterPercent(sIdx)}%`;
      const icon = document.getElementById('season-thumb-icon');
      if (icon) icon.innerHTML = SEASON_ICONS[curSeason] || icons.flower;
      const stopBtns = this.container.querySelectorAll('.season-stop-btn');
      stopBtns.forEach((btn) => {
        const val = btn.getAttribute('data-season-val');
        btn.classList.toggle('active', val === curSeason);
      });
      const titleEl = document.getElementById('season-info-title');
      if (titleEl) titleEl.textContent = SEASON_THEMES[curSeason]?.label || '';
      const descEl = document.getElementById('season-info-desc');
      if (descEl) descEl.textContent = SEASON_THEMES[curSeason]?.description || '';
    }
  }

  private updateConfigSafely(
    partial: Partial<Config> & { oct20BannerOn?: boolean; neuBgOn?: boolean }
  ): void {
    this.isInternalUpdate = true;
    try {
      store.updateConfig(partial);
    } finally {
      this.isInternalUpdate = false;
    }
  }

  public open(): void {
    this.teardownKeyboardGuards();
    this.isDraggingSlider = false;
    this.isOpen = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('modal-open');
    }
    this.render();

    if (typeof window !== 'undefined') {
      this.keydownHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        }
      };
      window.addEventListener('keydown', this.keydownHandler, true);

      this.sliderReleaseHandler = () => {
        this.isDraggingSlider = false;
      };
      window.addEventListener('pointerup', this.sliderReleaseHandler);
      window.addEventListener('pointercancel', this.sliderReleaseHandler);
      window.addEventListener('mouseup', this.sliderReleaseHandler);
      window.addEventListener('blur', this.sliderReleaseHandler);
    }

    this.cleanupFocusTrap = installFocusTrap(this.container);
  }

  public close(): void {
    this.teardownKeyboardGuards();
    if (this.saveCowTimerId !== null) {
      clearTimeout(this.saveCowTimerId);
      this.saveCowTimerId = null;
    }
    if (this.resetCowTimerId !== null) {
      clearTimeout(this.resetCowTimerId);
      this.resetCowTimerId = null;
    }
    this.isDraggingSlider = false;
    this.isOpen = false;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
    this.container.innerHTML = '';
  }

  public destroy(): void {
    if (this.storeUnsub) {
      this.storeUnsub();
      this.storeUnsub = null;
    }
    this.close();
  }

  private teardownKeyboardGuards(): void {
    if (this.keydownHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
    if (this.sliderReleaseHandler && typeof window !== 'undefined') {
      window.removeEventListener('pointerup', this.sliderReleaseHandler);
      window.removeEventListener('pointercancel', this.sliderReleaseHandler);
      window.removeEventListener('mouseup', this.sliderReleaseHandler);
      window.removeEventListener('blur', this.sliderReleaseHandler);
      this.sliderReleaseHandler = null;
    }
    if (this.cleanupFocusTrap) {
      const cleanup = this.cleanupFocusTrap;
      this.cleanupFocusTrap = null;
      cleanup();
    }
  }

  private render(): void {
    if (!this.isOpen) return;

    const previousScroll = this.container.querySelector('.settings-body');
    const savedScrollTop = previousScroll ? previousScroll.scrollTop : 0;

    const config = store.getState().config;
    const quips = store.getState().quips;
    const cowDialogue = store.getState().cowDialogue;
    const activeList = store.getActiveList();
    const allModes = modeRegistry.getAll();

    const spaceDirectNext =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_space_direct_next') !== 'false'
        : true;

    // Phase 3f: Cỡ nhân vật, Zoom camera, Băng rôn tri ân
    const currentActorScale =
      config.actorScale ??
      (typeof localStorage !== 'undefined'
        ? (localStorage.getItem('ai_bi_hut_actor_scale') as ActorScaleSetting | null) ?? 'lon'
        : 'lon');

    const currentTributeBanner =
      typeof config.tributeBanner === 'boolean'
        ? config.tributeBanner
        : typeof config.showTributeBanner === 'boolean'
        ? config.showTributeBanner
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_tribute_banner') === 'true'
        : false;

    const currentCameraFocus =
      typeof config.cameraFocus === 'boolean'
        ? config.cameraFocus
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_camera_focus') !== 'false'
        : true;

    // Kiểm tra xem có ít nhất 1 mode đang bật hay không
    const hasAnyActiveMode = PickEngine.hasAnyModeEnabled(allModes, config.modeWeights);

    // Helper lấy icon vector cho từng mode (AUDIT-45: hỗ trợ cả 'aura-dog' và 'tsunami')
    const getModeIcon = (id: string): string => {
      switch (id) {
        case 'surprise': return icons.shuffle;
        case 'ufo': return icons.ufo;
        case 'aura-dog':
        case 'dog': return icons.dog;
        case 'claw': return icons.claw;
        case 'tsunami': return icons.wave;
        case 'pelican': return icons.pelican;
        case 'tokt': return icons.graduationCap;
        case 'tornado':
        case 'vortex': return icons.wind;
        default: return icons.sparkle;
      }
    };

    // Helper lấy nhãn ngắn và mô tả cho 4 dropdown cài đặt (4Z-06 & 5D-03)
    const getModeLabelInfo = (modeId: string) => {
      if (modeId === 'surprise') {
        return { icon: icons.shuffle, title: 'Bất ngờ', desc: 'Ngẫu nhiên có trọng số' };
      }
      const found = allModes.find((m) => m.id === modeId);
      if (found) {
        return { icon: getModeIcon(found.id), title: found.name, desc: found.description || '' };
      }
      return { icon: icons.sparkle, title: modeId, desc: '' };
    };

    const getScaleLabelInfo = (scale: string) => {
      switch (scale) {
        case 'rat_lon':
          return { icon: '🏃', title: '🏃 Rất lớn (1.7x)', desc: 'Siêu to nổi bật cho hội trường' };
        case 'vua':
          return { icon: '🧍', title: '🧍 Vừa (1.0x)', desc: 'Kích thước gốc ban đầu' };
        case 'lon':
        default:
          return { icon: '🚶', title: '🚶 Lớn (1.35x — Mặc định)', desc: 'Cân đối hoàn hảo, chân đứng vững' };
      }
    };

    const activeModeInfo = getModeLabelInfo(config.modeSelection || 'surprise');
    const activeScaleInfo = getScaleLabelInfo(currentActorScale);

    // 1. Chế độ hoạt họa (Dropdown phong cách thẻ 4Z-06 & 5D-03 Concentric)
    const modeSelectionHtml = `
      <div class="settings-group settings-dropdown-group" id="group-mode-selection-wrapper">
        <div class="settings-dropdown-header">
          <span class="group-icon">${icons.ufo}</span>
          <h3 class="group-title">Chế độ hoạt họa (Mode)</h3>
        </div>

        <button type="button" class="settings-dropdown-trigger" id="trigger-mode-selection" aria-expanded="false" title="Bấm để chọn chế độ hoạt họa">
          <span class="trigger-icon-badge" id="display-mode-icon">${activeModeInfo.icon || icons.shuffle}</span>
          <div class="trigger-content">
            <span class="trigger-title" id="display-mode-title">${escapeHtml(activeModeInfo.title)}</span>
            <span class="trigger-desc" id="display-mode-desc">${escapeHtml(activeModeInfo.desc)}</span>
          </div>
          <span class="trigger-arrow">${icons.chevronDown}</span>
        </button>

        <div class="settings-dropdown-menu custom-dropdown-menu" id="group-mode-selection">
          <!-- Option Bất ngờ -->
          <div class="radio-card settings-dropdown-option ${config.modeSelection === 'surprise' ? 'active' : ''}" data-mode-val="surprise" role="radio" aria-checked="${config.modeSelection === 'surprise'}">
            <span class="dropdown-option-icon-badge">${icons.shuffle}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Bất ngờ (Ngẫu nhiên có trọng số)</span>
              <span class="radio-card-desc dropdown-option-desc">Hệ thống tự chọn ngẫu nhiên dựa trên tỉ lệ trọng số bên dưới</span>
            </div>
            <span class="dropdown-option-check">${config.modeSelection === 'surprise' ? '✓' : ''}</span>
          </div>

          <!-- Options từng mode -->
          ${allModes
            .map((m) => {
              const weight = config.modeWeights[m.id] ?? (m.id === 'placeholder' ? 0 : (m.weight ?? 1));
              const isOff = weight === 0;
              const isSelected = config.modeSelection === m.id;
              const modeIcon = getModeIcon(m.id);
              return `
                <div class="radio-card settings-dropdown-option ${isSelected ? 'active' : ''} ${isOff ? 'disabled' : ''}" data-mode-val="${m.id}" role="radio" aria-checked="${isSelected}" ${isOff ? 'aria-disabled="true"' : ''}>
                  <span class="dropdown-option-icon-badge">${modeIcon}</span>
                  <div class="radio-card-content dropdown-option-content">
                    <span class="radio-card-title dropdown-option-title">
                      ${escapeHtml(m.name)}
                      ${isOff ? `<span class="badge-mode-off-inline">(đang tắt)</span>` : ''}
                    </span>
                    <span class="radio-card-desc dropdown-option-desc">${escapeHtml(m.description || '')}</span>
                  </div>
                  <span class="dropdown-option-check">${isSelected ? '✓' : ''}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    // 2. Hệ số trọng số các mode (0 - 10, bước 0.5)
    const modeWeightsHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.sparkle}</span>
          <div class="group-title-box">
            <h3 class="group-title">Tỉ lệ xuất hiện chế độ (Trọng số 0 - 10)</h3>
            <span class="group-desc">Hệ số = 0 là tắt hoàn toàn. Chỉ áp dụng khi bốc ở chế độ "Bất ngờ".</span>
          </div>
        </div>

        ${
          !hasAnyActiveMode
            ? `
          <div class="settings-alert-warning" id="alert-no-modes-enabled">
            ${icons.alert} <span>Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.</span>
          </div>
        `
            : ''
        }

        <div class="mode-weights-quick-actions">
          <button type="button" id="btn-modes-enable-all" class="btn-pill-action">Bật tất cả = 1</button>
          <button type="button" id="btn-modes-disable-all" class="btn-pill-action danger">Tắt tất cả (về 0)</button>
        </div>

        <div class="mode-weights-list">
          ${allModes
            .map((m) => {
              const weight = config.modeWeights[m.id] ?? (m.id === 'placeholder' ? 0 : (m.weight ?? 1));
              const isOff = weight === 0;
              return `
                <div class="mode-weight-row ${isOff ? 'mode-disabled' : ''}" data-mode-row="${m.id}">
                  <div class="mode-weight-info">
                    <span class="mode-weight-name">${escapeHtml(m.name)}</span>
                    ${isOff ? `<span class="badge-mode-off">Tắt</span>` : ''}
                  </div>
                  <div class="mode-weight-controls">
                    <input type="range" min="0" max="10" step="0.5" value="${weight}" class="styled-slider mode-weight-slider" data-mode="${m.id}" />
                    <input type="number" min="0" max="10" step="0.5" value="${weight}" class="mode-weight-num-input" data-mode="${m.id}" />
                    <span class="mode-weight-val" id="val-mode-${m.id}" style="display:none;">${weight}</span>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    // 2b. Cỡ nhân vật (Dropdown phong cách thẻ 4Z-06 & 5D-03 Concentric)
    const actorScaleHtml = `
      <div class="settings-group settings-dropdown-group" id="group-actor-scale-wrapper">
        <div class="settings-dropdown-header">
          <span class="group-icon">${icons.users}</span>
          <h3 class="group-title">Cỡ nhân vật (Actor Scale)</h3>
        </div>

        <button type="button" class="settings-dropdown-trigger" id="trigger-actor-scale" aria-expanded="false" title="Bấm để chọn cỡ nhân vật">
          <span class="trigger-icon-badge" id="display-scale-icon">${activeScaleInfo.icon || '🚶'}</span>
          <div class="trigger-content">
            <span class="trigger-title" id="display-scale-title">${escapeHtml(activeScaleInfo.title)}</span>
            <span class="trigger-desc" id="display-scale-desc">${escapeHtml(activeScaleInfo.desc)}</span>
          </div>
          <span class="trigger-arrow">${icons.chevronDown}</span>
        </button>

        <div class="settings-dropdown-menu custom-dropdown-menu" id="group-actor-scale">
          <div class="radio-card settings-dropdown-option ${currentActorScale === 'lon' ? 'active' : ''}" data-actor-scale="lon" role="radio" aria-checked="${currentActorScale === 'lon'}">
            <span class="dropdown-option-icon-badge">🚶</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">🚶 Lớn (1.35x — Mặc định)</span>
              <span class="radio-card-desc dropdown-option-desc">Cân đối hoàn hảo, chân đứng vững, tối ưu màn hình lớn</span>
            </div>
            <span class="dropdown-option-check">${currentActorScale === 'lon' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${currentActorScale === 'rat_lon' ? 'active' : ''}" data-actor-scale="rat_lon" role="radio" aria-checked="${currentActorScale === 'rat_lon'}">
            <span class="dropdown-option-icon-badge">🏃</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">🏃 Rất lớn (1.7x)</span>
              <span class="radio-card-desc dropdown-option-desc">Siêu to nổi bật, dành cho hội trường lớn</span>
            </div>
            <span class="dropdown-option-check">${currentActorScale === 'rat_lon' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${currentActorScale === 'vua' ? 'active' : ''}" data-actor-scale="vua" role="radio" aria-checked="${currentActorScale === 'vua'}">
            <span class="dropdown-option-icon-badge">🧍</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">🧍 Vừa (1.0x)</span>
              <span class="radio-card-desc dropdown-option-desc">Kích thước nhân vật gốc ban đầu</span>
            </div>
            <span class="dropdown-option-check">${currentActorScale === 'vua' ? '✓' : ''}</span>
          </div>
        </div>
      </div>
    `;

    // 4Z-02 & 5A-01: Chủ đề 4 Mùa Biến Hình (4-Stop Season Morphing Slider) ở đầu Settings
    const currentSeasonTheme: SeasonThemeId = (config.seasonTheme || 'spring') as SeasonThemeId;
    const seasonIdx = Math.max(0, SEASON_ORDER.indexOf(currentSeasonTheme));
    const activeThemeData = SEASON_THEMES[currentSeasonTheme] || SEASON_THEMES.spring;

    const seasonThemeHtml = `
      <div class="settings-group season-morph-group season-theme-card" id="group-season-theme">
        <div class="settings-group-header">
          <span class="group-icon">${icons.palette}</span>
          <div class="group-title-box">
            <h3 class="group-title">Chủ đề 4 Mùa (Season Theme)</h3>
            <span class="group-desc">Kéo thanh trượt hoặc bấm chọn để biến hình giao diện, cảnh quan phố và hiệu ứng lá/hoa/tuyết bay</span>
          </div>
        </div>

        <div class="season-morph-container">
          <div class="season-morph-slider-wrapper">
            <div class="season-morph-track" id="season-morph-track">
              <div class="season-morph-fill" id="season-morph-fill" style="width: ${getSeasonCenterPercent(seasonIdx)}%;"></div>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="1"
              value="${seasonIdx}"
              id="season-morph-range"
              class="season-morph-range-input"
              aria-label="Chọn chủ đề 4 mùa"
            />
            <div
              class="season-morph-thumb-badge"
              id="season-morph-thumb-badge"
              style="left: ${getSeasonCenterPercent(seasonIdx)}%;"
              title="Mùa hiện tại: ${activeThemeData.label}"
            >
              <span class="season-thumb-icon" id="season-thumb-icon">${SEASON_ICONS[currentSeasonTheme]}</span>
            </div>
          </div>

          <div class="season-stops-row">
            ${SEASON_ORDER.map((sId, idx) => {
              const st = SEASON_THEMES[sId];
              const isActive = sId === currentSeasonTheme;
              return `
                <button
                  type="button"
                  class="season-stop-btn ${isActive ? 'active' : ''}"
                  data-season-idx="${idx}"
                  data-season-val="${sId}"
                  title="${st.label}"
                >
                  <span class="season-stop-icon">${SEASON_ICONS[sId]}</span>
                  <span class="season-stop-name">${SEASON_NAMES[sId]}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="season-morph-active-info" id="season-morph-active-info">
            <div class="season-active-badge-tag">
              <span class="season-active-dot"></span>
              <span class="season-info-title" id="season-info-title">${activeThemeData.label}</span>
            </div>
            <span class="season-info-desc" id="season-info-desc">${activeThemeData.description}</span>
          </div>
        </div>
      </div>
    `;

    // 2c. 4N-04: Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT) (Phase 3f & 4N)
    const cameraAndTributeHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.flower}</span>
          <div class="group-title-box">
            <h3 class="group-title">Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT)</h3>
            <span class="group-desc">Hiển thị băng rôn, hiệu ứng hoa lơ lửng mừng 20/10 và Đài biểu tượng TOKT</span>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Băng rôn & Hiệu ứng tri ân 20/10 (Tribute Banner)</span>
            <span class="setting-desc">Hiển thị dải băng rôn chúc mừng 20/10 tại Hội trường A và hoa lơ lửng mừng 20/10 trên Đài TOKT</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-tribute-banner" ${currentTributeBanner ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">${icons.graduationCap} Chế độ TOKT (Toán Kinh Tế NEU)</span>
            <span class="setting-desc">Đài biểu tượng TOKT giữa phố, đồ thị Cung-Cầu, phân phối Gauss & hiệu ứng Toán học</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-tokt-mode" ${config.toktMode ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">${icons.building} Nền Trường NEU (BG NEU — Tòa A2 & Nhà Văn Hóa)</span>
            <span class="setting-desc">Bật / tắt toàn bộ cụm kiến trúc Đại học NEU (Tòa A2 Thế kỷ & Nhà Văn Hóa Hội trường A)</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-neu-bg" ${(config as Config & { neuBgOn?: boolean }).neuBgOn !== false ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row" style="display: none;">
          <div class="setting-info">
            <span class="setting-label">Zoom vào cảnh quan trọng (Camera Focus)</span>
            <span class="setting-desc">Tự động lia camera và zoom cận cảnh khi bốc người (Mặc định bật)</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-camera-focus" ${currentCameraFocus ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>
    `;

    // 4. Mức độ kịch tính (Dropdown phong cách thẻ 4Z-06 & 5D-03 Concentric)
    const getDramaLabelInfo = (level: string) => {
      switch (level) {
        case 'thap':
          return { icon: icons.leaf, title: 'Thấp', desc: 'Nhẹ nhàng, ít rung lắc' };
        case 'cao':
          return { icon: icons.flame, title: 'Cao', desc: 'Kịch tính cao, rung lắc dữ dội' };
        case 'vua':
        default:
          return { icon: icons.bolt, title: 'Vừa (Mặc định)', desc: 'Cân bằng, nhịp điệu sinh động' };
      }
    };
    const activeDramaInfo = getDramaLabelInfo(config.dramaLevel || 'vua');

    const dramaHtml = `
      <div class="settings-group settings-dropdown-group" id="group-drama-level-wrapper">
        <div class="settings-dropdown-header">
          <span class="group-icon">${icons.bolt}</span>
          <h3 class="group-title">Mức độ kịch tính (Drama Level)</h3>
        </div>

        <button type="button" class="settings-dropdown-trigger" id="trigger-drama-level" aria-expanded="false" title="Bấm để chọn mức độ kịch tính">
          <span class="trigger-icon-badge" id="display-drama-icon">${activeDramaInfo.icon || icons.bolt}</span>
          <div class="trigger-content">
            <span class="trigger-title" id="display-drama-title">${escapeHtml(activeDramaInfo.title)}</span>
            <span class="trigger-desc" id="display-drama-desc">${escapeHtml(activeDramaInfo.desc)}</span>
          </div>
          <span class="trigger-arrow">${icons.chevronDown}</span>
        </button>

        <div class="settings-dropdown-menu custom-dropdown-menu" id="group-drama-level">
          <div class="radio-card settings-dropdown-option ${config.dramaLevel === 'thap' ? 'active' : ''}" data-drama-val="thap" role="radio" aria-checked="${config.dramaLevel === 'thap'}">
            <span class="dropdown-option-icon-badge">${icons.leaf}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Thấp — Nhẹ nhàng, ít rung</span>
              <span class="radio-card-desc dropdown-option-desc">Không rung lắc mạnh, phù hợp không gian trang nghiêm</span>
            </div>
            <span class="dropdown-option-check">${config.dramaLevel === 'thap' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${config.dramaLevel === 'vua' ? 'active' : ''}" data-drama-val="vua" role="radio" aria-checked="${config.dramaLevel === 'vua'}">
            <span class="dropdown-option-icon-badge">${icons.bolt}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Vừa — Nhịp điệu cân bằng (Mặc định)</span>
              <span class="radio-card-desc dropdown-option-desc">Rung lắc và hạt vừa phải, sống động và cuốn hút</span>
            </div>
            <span class="dropdown-option-check">${config.dramaLevel === 'vua' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${config.dramaLevel === 'cao' ? 'active' : ''}" data-drama-val="cao" role="radio" aria-checked="${config.dramaLevel === 'cao'}">
            <span class="dropdown-option-icon-badge">${icons.flame}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Cao — Gay cấn, rung lắc dữ dội</span>
              <span class="radio-card-desc dropdown-option-desc">Rung camera mạnh, hạt tung tóe, hiệu ứng kịch tính tối đa</span>
            </div>
            <span class="dropdown-option-check">${config.dramaLevel === 'cao' ? '✓' : ''}</span>
          </div>
        </div>
      </div>
    `;

    // 4b. Chất lượng đồ họa & Hiệu năng (Dropdown phong cách thẻ 4Z-06 & 5D-03 Concentric)
    const activeQuality = config.qualityLevel ?? (config.reducedEffects ? 'thap' : 'auto');
    const getQualityLabelInfo = (q: string) => {
      switch (q) {
        case 'toi_da':
          return { icon: icons.gem, title: 'Tối đa (Ultra)', desc: 'Đồ họa đỉnh cao DPR 2.0' };
        case 'cao':
          return { icon: icons.star, title: 'Cao (High)', desc: 'Đầy đủ hiệu ứng & sắc nét DPR 1.5' };
        case 'vua':
          return { icon: icons.scale, title: 'Vừa (Medium)', desc: 'Cân bằng mượt mà DPR 1.25' };
        case 'thap':
          return { icon: icons.leaf, title: 'Thấp (Low)', desc: 'Tiết kiệm pin & máy yếu DPR 1.0' };
        case 'auto':
        default:
          return { icon: icons.bolt, title: 'Tự động (Auto)', desc: 'Duy trì ≥ 60 FPS mượt mà' };
      }
    };
    const activeQualityInfo = getQualityLabelInfo(activeQuality);

    const qualityHtml = `
      <div class="settings-group settings-dropdown-group" id="group-quality-selection-wrapper">
        <div class="settings-dropdown-header">
          <span class="group-icon">${icons.sliders}</span>
          <h3 class="group-title">Chất lượng đồ họa</h3>
        </div>

        <button type="button" class="settings-dropdown-trigger" id="trigger-quality-selection" aria-expanded="false" title="Bấm để chọn chất lượng đồ họa">
          <span class="trigger-icon-badge" id="display-quality-icon">${activeQualityInfo.icon || icons.bolt}</span>
          <div class="trigger-content">
            <span class="trigger-title" id="display-quality-title">${escapeHtml(activeQualityInfo.title)}</span>
            <span class="trigger-desc" id="display-quality-desc">${escapeHtml(activeQualityInfo.desc)}</span>
          </div>
          <span class="trigger-arrow">${icons.chevronDown}</span>
        </button>

        <div class="settings-dropdown-menu custom-dropdown-menu" id="group-quality-selection">
          <div class="radio-card settings-dropdown-option ${activeQuality === 'auto' ? 'active' : ''}" data-quality-val="auto" role="radio" aria-checked="${activeQuality === 'auto'}">
            <span class="dropdown-option-icon-badge">${icons.bolt}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Tự động (Khuyên dùng)</span>
              <span class="radio-card-desc dropdown-option-desc">Tự động duy trì ≥ 60 FPS; tự hạ hiệu ứng khi FPS < 60</span>
            </div>
            <span class="dropdown-option-check">${activeQuality === 'auto' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${activeQuality === 'toi_da' ? 'active' : ''}" data-quality-val="toi_da" role="radio" aria-checked="${activeQuality === 'toi_da'}">
            <span class="dropdown-option-icon-badge">${icons.gem}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Tối đa — 120 FPS & Đồ họa đỉnh cao</span>
              <span class="radio-card-desc dropdown-option-desc">DPR tới 2.0, antialias bật, hạt tối đa, đầy đủ hiệu ứng</span>
            </div>
            <span class="dropdown-option-check">${activeQuality === 'toi_da' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${activeQuality === 'cao' ? 'active' : ''}" data-quality-val="cao" role="radio" aria-checked="${activeQuality === 'cao'}">
            <span class="dropdown-option-icon-badge">${icons.star}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Cao — Đầy đủ hiệu ứng & Độ nét tối đa</span>
              <span class="radio-card-desc dropdown-option-desc">Độ phân giải tối đa (DPR 1.5), đầy đủ hạt lá bay, bọt sóng</span>
            </div>
            <span class="dropdown-option-check">${activeQuality === 'cao' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${activeQuality === 'vua' ? 'active' : ''}" data-quality-val="vua" role="radio" aria-checked="${activeQuality === 'vua'}">
            <span class="dropdown-option-icon-badge">${icons.scale}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Vừa — Cân bằng mượt mà</span>
              <span class="radio-card-desc dropdown-option-desc">Độ phân giải chuẩn (DPR 1.25), hạt vừa phải</span>
            </div>
            <span class="dropdown-option-check">${activeQuality === 'vua' ? '✓' : ''}</span>
          </div>
          <div class="radio-card settings-dropdown-option ${activeQuality === 'thap' ? 'active' : ''}" data-quality-val="thap" role="radio" aria-checked="${activeQuality === 'thap'}">
            <span class="dropdown-option-icon-badge">${icons.leaf}</span>
            <div class="radio-card-content dropdown-option-content">
              <span class="radio-card-title dropdown-option-title">Thấp — Tiết kiệm pin & Máy yếu</span>
              <span class="radio-card-desc dropdown-option-desc">Độ phân giải 1.0x, tắt rung camera, tối thiểu hóa hạt cho máy yếu</span>
            </div>
            <span class="dropdown-option-check">${activeQuality === 'thap' ? '✓' : ''}</span>
          </div>
        </div>
      </div>
    `;

    // 5. Cài đặt âm thanh & Trợ năng
    const soundHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.sound}</span>
          <div class="group-title-box">
            <h3 class="group-title">Âm thanh & Trợ năng</h3>
            <span class="group-desc">Hiệu ứng WebAudio arcade và tùy chọn giảm hiệu ứng</span>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Âm thanh hiệu ứng</span>
            <span class="setting-desc">Bật/tắt toàn bộ âm thanh WebAudio arcade</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-sound-on" ${config.soundOn ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row" id="row-sound-volume">
          <div class="setting-info">
            <span class="setting-label">Âm lượng hiệu ứng</span>
            <span class="setting-desc">Tùy chỉnh độ lớn âm thanh theo sở thích</span>
          </div>
          <div class="setting-control slider-control">
            <input type="range" min="0" max="100" value="${Math.round((config.soundVolume ?? 0.8) * 100)}" id="input-sound-volume" class="styled-slider" />
            <span class="slider-display" id="display-sound-volume">${Math.round((config.soundVolume ?? 0.8) * 100)}%</span>
          </div>
        </div>

        <!-- 4K-01: Nhạc nền BGM -->
        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">${icons.music} Nhạc nền BGM</span>
            <span class="setting-desc">Bật/tắt nhạc nền êm dịu, thư giãn khi vào web (độc lập với SFX)</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-bgm-on" ${config.bgmOn ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row" id="row-bgm-track" style="flex-direction: column; align-items: flex-start; gap: 8px;">
          <div class="setting-info">
            <span class="setting-label">Chọn bài nhạc nền</span>
            <span class="setting-desc">Đổi bài Lo-Fi, giai điệu Toán Kinh Tế, hoặc nhạc chuông hoa đào</span>
          </div>
          <div class="setting-control bgm-track-pills" id="group-bgm-tracks" style="display: flex; flex-wrap: wrap; gap: 6px; width: 100%;">
            ${bgmManager.getTracks().map((t) => {
              const isActive = t.id === (config.bgmTrackId || bgmManager.getCurrentTrackId());
              return `
              <button type="button" class="btn-track-pill ${isActive ? 'active' : ''}" data-track-id="${t.id}">
                ${escapeHtml(t.title)}
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="setting-row" id="row-bgm-volume">
          <div class="setting-info">
            <span class="setting-label">Âm lượng nhạc nền</span>
            <span class="setting-desc">Tùy chỉnh độ lớn nhạc nền (mặc định 15% êm dịu)</span>
          </div>
          <div class="setting-control slider-control">
            <input type="range" min="0" max="100" value="${Math.round((config.bgmVolume ?? 0.15) * 100)}" id="input-bgm-volume" class="styled-slider" />
            <span class="slider-display" id="display-bgm-volume">${Math.round((config.bgmVolume ?? 0.15) * 100)}%</span>
          </div>
        </div>

        <div class="setting-row" id="row-bgm-upload">
          <div class="setting-info">
            <span class="setting-label">Thêm nhạc từ máy</span>
            <span class="setting-desc">Tải file .mp3, .ogg hoặc .wav trực tiếp vào phiên chơi</span>
          </div>
          <div class="setting-control">
            <button type="button" class="btn btn-secondary btn-sm btn-upload-bgm" id="btn-upload-bgm">+ Thêm file nhạc (.mp3/.ogg)</button>
            <input type="file" id="input-upload-bgm" accept="audio/*" style="display: none;" />
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Giảm hiệu ứng (Trợ năng / Máy yếu)</span>
            <span class="setting-desc">Tắt rung camera, thay chuyển động nhanh bằng zoom êm</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-reduced-effects" ${config.reducedEffects ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>
    `;

    // 6. Quy tắc bốc & Luật chơi
    const rulesHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.users}</span>
          <div class="group-title-box">
            <h3 class="group-title">Quy tắc bốc & Luật chơi</h3>
            <span class="group-desc">Cấu hình số người mỗi lượt và cơ chế loại</span>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Số người bốc mỗi lượt</span>
            <span class="setting-desc">Tự động giới hạn nếu số người còn lại ít hơn</span>
          </div>
          <div class="setting-control slider-control">
            <input type="range" min="1" max="20" value="${config.picksPerRound}" id="input-picks-per-round" class="styled-slider" />
            <span class="slider-display" id="display-picks-per-round">${config.picksPerRound} người</span>
          </div>
        </div>

        <!-- 4T-01: Lưới 2 Cột Cân Đối cho mục Điều kiện kết hợp (khi bốc >= 2 người) -->
        <div class="setting-row setting-row--condition-balanced">
          <div class="condition-section-header">
            <div class="condition-section-title-group">
              <span class="setting-label">Điều kiện kết hợp (khi bốc ≥ 2 người)</span>
              <span class="setting-desc">Ghép cặp cân bằng Nam - Nữ, chỉ Nữ, chỉ Nam hoặc tùy chỉnh</span>
            </div>
            <span class="condition-active-badge" data-condition-badge id="condition-active-badge">${
              CONDITION_MODE_BADGE_HTML[config.pickConditionMode || 'none'] || CONDITION_MODE_BADGE_HTML.none
            }</span>
          </div>

          <div class="condition-options-grid condition-list" role="radiogroup" aria-label="Điều kiện kết hợp khi bốc từ 2 người trở lên">
            <label class="condition-option-card radio-card ${config.pickConditionMode === 'none' || !config.pickConditionMode ? 'is-selected active' : ''}" data-condition-option="none" data-condition-val="none" role="radio" aria-checked="${config.pickConditionMode === 'none' || !config.pickConditionMode}">
              <input type="radio" name="pickConditionMode" value="none" ${config.pickConditionMode === 'none' || !config.pickConditionMode ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">Tự do (Ngẫu nhiên)</span>
            </label>

            <label class="condition-option-card radio-card ${config.pickConditionMode === 'pair_mf' ? 'is-selected active' : ''}" data-condition-option="pair_mf" data-condition-val="pair_mf" role="radio" aria-checked="${config.pickConditionMode === 'pair_mf'}">
              <input type="radio" name="pickConditionMode" value="pair_mf" ${config.pickConditionMode === 'pair_mf' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">${icons.users} Cân bằng 1 Nam - 1 Nữ</span>
            </label>

            <label class="condition-option-card radio-card ${config.pickConditionMode === 'only_female' ? 'is-selected active' : ''}" data-condition-option="only_female" data-condition-val="only_female" role="radio" aria-checked="${config.pickConditionMode === 'only_female'}">
              <input type="radio" name="pickConditionMode" value="only_female" ${config.pickConditionMode === 'only_female' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">${icons.female} Chỉ Nữ</span>
            </label>

            <label class="condition-option-card radio-card ${config.pickConditionMode === 'only_male' ? 'is-selected active' : ''}" data-condition-option="only_male" data-condition-val="only_male" role="radio" aria-checked="${config.pickConditionMode === 'only_male'}">
              <input type="radio" name="pickConditionMode" value="only_male" ${config.pickConditionMode === 'only_male' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">${icons.male} Chỉ Nam</span>
            </label>

            <label class="condition-option-card condition-option-card--full radio-card ${config.pickConditionMode === 'custom_quota' ? 'is-selected active' : ''}" data-condition-option="custom_quota" data-condition-val="custom_quota" role="radio" aria-checked="${config.pickConditionMode === 'custom_quota'}">
              <input type="radio" name="pickConditionMode" value="custom_quota" ${config.pickConditionMode === 'custom_quota' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">${icons.sliders} Tùy chỉnh X Nam + Y Nữ</span>
              <div class="condition-custom-quota-inline" style="display: ${config.pickConditionMode === 'custom_quota' ? 'inline-flex' : 'none'};">
                <label class="quota-mini-field">
                  <input type="number" min="0" max="20" value="${config.customMinMale ?? 1}" class="quota-mini-input" data-quota-male />
                  <span>Nam</span>
                </label>
                <span class="quota-plus">+</span>
                <label class="quota-mini-field">
                  <input type="number" min="0" max="20" value="${config.customMinFemale ?? 1}" class="quota-mini-input" data-quota-female />
                  <span>Nữ</span>
                </label>
              </div>
            </label>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Loại người trúng sau lượt</span>
            <span class="setting-desc">Đánh dấu gạch tên và không bốc lại ở vòng sau</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-remove-after-pick" ${config.removeAfterPick ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Phím Space: Đóng & Bốc tiếp ngay</span>
            <span class="setting-desc">Bấm Space trên popup kết quả để bắt đầu lượt mới trong 1 thao tác</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-space-direct-next" ${spaceDirectNext ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Người hệ số 0 vẫn hiện trong cảnh</span>
            <span class="setting-desc">Đi dạo như người qua đường (không tên), không bao giờ bị bốc</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-show-zero-weight" ${config.showZeroWeightInScene ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Người qua đường (Không tên)</span>
            <span class="setting-desc">Tạo không khí phố xá đông vui nhộn nhịp</span>
          </div>
          <div class="setting-control slider-control">
            <input type="range" min="0" max="40" value="${config.fillerCount}" id="input-filler-count" class="styled-slider" />
            <span class="slider-display" id="display-filler-count">${config.fillerCount} người</span>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Trò đùa trang phục (Gag quần/váy)</span>
            <span class="setting-desc">Luôn có lớp quần đùi bảo hộ chấm bi bên trong, an toàn</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-clothing-gag" ${config.clothingGagAllowed ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-label">Hiện câu thoại hài hước</span>
            <span class="setting-desc">Hiển thị lời bình dí dỏm trên thẻ kết quả và đám đông</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-show-quips" ${config.showFunnyCaptions ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>
    `;

    // 7. Sao lưu & Khôi phục dữ liệu (JSON Export / Import)
    const backupRestoreHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.paste}</span>
          <div class="group-title-box">
            <h3 class="group-title">Sao lưu & Khôi phục dữ liệu</h3>
            <span class="group-desc">Xuất toàn bộ danh sách, cài đặt và ảnh đại diện ra tệp JSON hoặc khôi phục lại</span>
          </div>
        </div>

        <div class="backup-restore-actions">
          <button type="button" id="btn-export-json" class="btn-pill-action primary-backup">
            ${icons.download} <span>Sao lưu danh sách (Xuất file JSON)</span>
          </button>
          <label class="btn-pill-action primary-restore" style="cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
            ${icons.upload} <span>Khôi phục (Nhập file JSON)</span>
            <input type="file" id="input-import-json" accept=".json,application/json" style="display: none;" />
          </label>
        </div>
      </div>
    `;

    // 8. Cài đặt nâng cao & Hệ số từng người (Accordion thu gọn mặc định)
    const advancedHtml = `
      <details class="settings-advanced-details" id="details-advanced-settings">
        <summary class="settings-advanced-summary">
          <span class="summary-title">${icons.sliders} Cài đặt nâng cao & Hệ số từng người (${activeList.persons.length} người)</span>
          <span class="summary-arrow">${icons.chevronDown}</span>
        </summary>
        <div class="settings-advanced-content">
          <div class="advanced-section-header">
            <span class="advanced-section-title">Hệ số bốc thăm từng người chơi</span>
            <span class="advanced-section-desc">Hệ số = 0: Loại người này khỏi vòng bốc. Hệ số = 1: Bình thường. Hệ số > 1: Tăng xác suất.</span>
          </div>

          <div class="person-weights-quick-actions">
            <button type="button" id="btn-reset-persons-weight-one" class="btn-pill-action">Đặt tất cả = 1</button>
            <button type="button" id="btn-reset-persons-weight-zero" class="btn-pill-action danger">Đặt tất cả = 0</button>
          </div>

          <div class="person-weights-list">
            ${activeList.persons
              .map((p, idx) => {
                const isZero = p.weight === 0;
                const safeId = escapeHtml(p.id);
                return `
                  <div class="person-weight-mini-row ${isZero ? 'weight-zero' : ''}" data-person-row="${safeId}">
                    <span class="person-mini-idx">#${idx + 1}</span>
                    <span class="person-mini-name">${escapeHtml(p.name)}</span>
                    <span class="person-mini-gender ${p.gender}">${p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác'}</span>
                    <div class="person-mini-controls">
                      <input type="range" min="0" max="10" step="0.5" value="${p.weight ?? 1}" class="person-weight-slider styled-slider" data-pid="${safeId}" />
                      <input type="number" min="0" max="10" step="0.5" value="${p.weight ?? 1}" class="person-weight-num-input" data-pid="${safeId}" />
                      ${isZero ? `<span class="badge-weight-zero-sm">x0</span>` : ''}
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="advanced-section-header" style="margin-top: 20px;">
            <span class="advanced-section-title">Chỉnh sửa kho câu thoại hài hước (${quips.length} câu)</span>
          </div>
          <div class="paste-content">
            <textarea id="quips-textarea" class="import-textarea" rows="4">${escapeHtml(quips.join('\n'))}</textarea>
            <div class="paste-actions">
              <button id="btn-save-quips" class="btn-pill-action">Lưu câu thoại</button>
              <button id="btn-reset-quips" class="btn-pill-action danger">Khôi phục mặc định</button>
            </div>
          </div>

          <div class="advanced-section-header" style="margin-top: 24px;">
            <span class="advanced-section-title">${icons.ufo} Thoại Chú Bò Phi Công UFO (Cow Pilot Dialogue)</span>
            <span style="font-size: 12px; color: #7F5571; display: block; margin-top: 4px;">Tùy chỉnh lời thoại của chú bò khi lái đĩa bay qua 4 giai đoạn (mỗi câu 1 dòng):</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 8px;">
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">1. Khóa mục tiêu (Lock Target):</label>
              <textarea id="cow-lock-target-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${escapeHtml((cowDialogue?.lockTarget || []).join('\n'))}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">2. Kéo cần gạt / Bật máy hút (Pull / Suction):</label>
              <textarea id="cow-pull-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${escapeHtml((cowDialogue?.pull || []).join('\n'))}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">3. Bắt trúng nạn nhân (Catch Winner):</label>
              <textarea id="cow-catch-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${escapeHtml((cowDialogue?.catch || []).join('\n'))}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">4. Tạm biệt / Bay đi (Farewell):</label>
              <textarea id="cow-farewell-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${escapeHtml((cowDialogue?.farewell || []).join('\n'))}</textarea>
            </div>
            <div class="paste-actions" style="margin-top: 4px;">
              <button id="btn-save-cow-dialogue" class="btn-pill-action">Lưu thoại Bò</button>
              <button id="btn-reset-cow-dialogue" class="btn-pill-action danger">Khôi phục mặc định</button>
            </div>
          </div>
        </div>
      </details>
    `;

    this.container.innerHTML = `
      <div class="modal-backdrop" id="settings-modal-backdrop">
        <div class="modal-panel settings-panel settings-panel-vertical" role="dialog" aria-modal="true" aria-label="Cài đặt cấu hình trò chơi">
          <div class="modal-header">
            <h2 class="modal-title">${icons.settings} <span>Cài Đặt Trò Chơi</span></h2>
            <button class="modal-close-btn" id="btn-close-settings-modal" title="Đóng cài đặt">${icons.close}</button>
          </div>

          <div class="modal-body settings-body settings-body-vertical">
            ${seasonThemeHtml}
            <div class="settings-quick-grid" id="settings-quick-grid">
              ${modeSelectionHtml}
              ${actorScaleHtml}
              ${dramaHtml}
              ${qualityHtml}
            </div>
            ${modeWeightsHtml}
            ${cameraAndTributeHtml}
            ${soundHtml}
            ${rulesHtml}
            ${backupRestoreHtml}
            ${advancedHtml}
          </div>
        </div>
      </div>
    `;

    this.bindEvents();

    const restoredScroll = this.container.querySelector('.settings-body');
    if (restoredScroll && savedScrollTop > 0) {
      restoredScroll.scrollTop = savedScrollTop;
    }
  }

  private triggerSeasonMorphWaveFX(targetSeason: SeasonThemeId): void {
    const thumbBadge = document.getElementById('season-morph-thumb-badge');
    if (thumbBadge) {
      thumbBadge.classList.remove('is-morphing');
      void thumbBadge.offsetWidth;
      thumbBadge.classList.add('is-morphing');
      setTimeout(() => {
        thumbBadge?.classList.remove('is-morphing');
      }, 500);
    }

    // [5D-02]: Căn đúng tâm nút tròn thanh trượt tại mốc mùa đích
    const sIdx = Math.max(0, SEASON_ORDER.indexOf(targetSeason));
    const sliderTrack =
      document.getElementById('season-morph-track') ||
      (this.container.querySelector('.season-morph-slider-wrapper') as HTMLElement | null);
    let origin: { x: number; y: number } | undefined;
    if (sliderTrack) {
      origin = getSeasonThumbTargetScreenCenter(sliderTrack, sIdx);
    }

    // [5B-02, 5D-01 & 5D-02]: Kích hoạt hiệu ứng dâng từ dưới lên kèm 3 vòng sóng tròn & hoa lá nở bung từ đúng tâm nút trượt
    try {
      triggerBottomUpSeasonalSurge(targetSeason, origin?.x, origin?.y);
    } catch {
      // ignore
    }
  }

  private bindEvents(): void {
    const closeBtn = document.getElementById('btn-close-settings-modal');
    if (closeBtn) closeBtn.onclick = () => this.close();

    const backdrop = document.getElementById('settings-modal-backdrop');
    if (backdrop) {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) this.close();
      };
    }

    // Ngăn chặn sự kiện click bên trong thẻ modal lan ra ngoài backdrop gây đóng nhầm
    const modalCard = this.container.querySelector('.modal-panel') || this.container.querySelector('.modal');
    if (modalCard) {
      modalCard.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    // Helper cập nhật trạng thái radio-card in-place mà không cần dựng lại cả panel (5D-03)
    const updateRadioGroup = (groupSelector: string, clickedCard: HTMLElement | null) => {
      if (!clickedCard) return;
      const group = this.container.querySelector(groupSelector);
      if (!group) return;
      group.querySelectorAll('.radio-card').forEach((card) => {
        card.classList.remove('active');
        card.setAttribute('aria-checked', 'false');
        const check = card.querySelector('.dropdown-option-check');
        if (check) check.textContent = '';
      });
      clickedCard.classList.add('active');
      clickedCard.setAttribute('aria-checked', 'true');
      const check = clickedCard.querySelector('.dropdown-option-check');
      if (check) check.textContent = '✓';
    };

    // 1. Mode Selection Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-mode-selection .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        if (target.classList.contains('disabled')) return;
        const modeVal = target.getAttribute('data-mode-val');
        if (modeVal) {
          updateRadioGroup('#group-mode-selection', target);
          const iconBadgeHtml = target.querySelector('.dropdown-option-icon-badge')?.innerHTML?.trim();
          const title = target.querySelector('.radio-card-title')?.childNodes[0]?.textContent?.trim() || modeVal;
          const desc = target.querySelector('.radio-card-desc')?.textContent?.trim() || '';
          const displayIcon = document.getElementById('display-mode-icon');
          const displayTitle = document.getElementById('display-mode-title');
          const displayDesc = document.getElementById('display-mode-desc');
          if (displayIcon && iconBadgeHtml) displayIcon.innerHTML = iconBadgeHtml;
          if (displayTitle) displayTitle.textContent = title;
          if (displayDesc) displayDesc.textContent = desc;
          target.closest('.settings-dropdown-group')?.classList.remove('is-open');
          this.updateConfigSafely({ modeSelection: modeVal });
        }
      });
    });

    // 2. Mode Weights Sliders & Number inputs (Cập nhật in-place mượt mà)
    const handleModeWeightChange = (modeId: string, rawVal: number) => {
      const sanitized = sanitizeModeWeight(rawVal);
      const currentWeights = { ...store.getState().config.modeWeights, [modeId]: sanitized };
      this.updateConfigSafely({ modeWeights: currentWeights });

      // Cập nhật giá trị hiển thị trên slider & input số
      const slider = this.container.querySelector(`.mode-weight-slider[data-mode="${modeId}"]`) as HTMLInputElement | null;
      if (slider && parseFloat(slider.value) !== sanitized) {
        slider.value = String(sanitized);
      }
      const numInput = this.container.querySelector(`.mode-weight-num-input[data-mode="${modeId}"]`) as HTMLInputElement | null;
      if (numInput && parseFloat(numInput.value) !== sanitized) {
        numInput.value = String(sanitized);
      }

      // Cập nhật giao diện hàng (badge Tắt & class mode-disabled)
      const row = this.container.querySelector(`[data-mode-row="${modeId}"]`);
      if (row) {
        const info = row.querySelector('.mode-weight-info');
        if (sanitized === 0) {
          row.classList.add('mode-disabled');
          if (!info?.querySelector('.badge-mode-off')) {
            const badge = document.createElement('span');
            badge.className = 'badge-mode-off';
            badge.textContent = 'Tắt';
            info?.appendChild(badge);
          }
        } else {
          row.classList.remove('mode-disabled');
          info?.querySelector('.badge-mode-off')?.remove();
        }
      }

      // Cập nhật thẻ radio tương ứng trong nhóm chọn chế độ
      const modeCard = this.container.querySelector(`#group-mode-selection [data-mode-val="${modeId}"]`);
      if (modeCard) {
        if (sanitized === 0) {
          modeCard.classList.add('disabled');
          modeCard.setAttribute('aria-disabled', 'true');
          const title = modeCard.querySelector('.radio-card-title');
          if (title && !title.querySelector('.badge-mode-off-inline')) {
            const badge = document.createElement('span');
            badge.className = 'badge-mode-off-inline';
            badge.textContent = '(đang tắt)';
            title.appendChild(badge);
          }
        } else {
          modeCard.classList.remove('disabled');
          modeCard.removeAttribute('aria-disabled');
          modeCard.querySelector('.badge-mode-off-inline')?.remove();
        }
      }

      // Nếu mode đang chọn vừa bị tắt (weight = 0), tự động chuyển về surprise
      if (sanitized === 0 && store.getState().config.modeSelection === modeId) {
        this.updateConfigSafely({ modeSelection: 'surprise' });
        updateRadioGroup('#group-mode-selection', this.container.querySelector('#group-mode-selection [data-mode-val="surprise"]') as HTMLElement);
        const displayIcon = document.getElementById('display-mode-icon');
        const displayTitle = document.getElementById('display-mode-title');
        const displayDesc = document.getElementById('display-mode-desc');
        if (displayIcon) displayIcon.innerHTML = icons.shuffle;
        if (displayTitle) displayTitle.textContent = 'Bất ngờ';
        if (displayDesc) displayDesc.textContent = 'Ngẫu nhiên có trọng số';
      }

      // Cập nhật cảnh báo nếu tất cả mode bị tắt
      const allModes = modeRegistry.getAll();
      const hasAny = PickEngine.hasAnyModeEnabled(allModes, currentWeights);
      let alertBox = document.getElementById('alert-no-modes-enabled');
      if (!hasAny && !alertBox) {
        alertBox = document.createElement('div');
        alertBox.className = 'settings-alert-warning';
        alertBox.id = 'alert-no-modes-enabled';
        alertBox.innerHTML = `${icons.alert} <span>Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.</span>`;
        const groupHeader = this.container.querySelector('.settings-group-header');
        groupHeader?.parentElement?.insertBefore(alertBox, groupHeader.nextSibling);
      } else if (hasAny && alertBox) {
        alertBox.remove();
      }
    };

    this.container.querySelectorAll('.mode-weight-slider').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        const modeId = target.getAttribute('data-mode');
        const val = parseFloat(target.value);
        if (modeId) {
          handleModeWeightChange(modeId, val);
        }
      });
    });

    this.container.querySelectorAll('.mode-weight-num-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const modeId = target.getAttribute('data-mode');
        const val = parseFloat(target.value);
        if (modeId && !isNaN(val)) {
          handleModeWeightChange(modeId, val);
        }
      });
    });

    // Quick buttons for mode weights
    const btnModesEnableAll = document.getElementById('btn-modes-enable-all');
    if (btnModesEnableAll) {
      btnModesEnableAll.onclick = () => {
        const newWeights: Record<string, number> = {};
        modeRegistry.getAll().forEach((m) => {
          newWeights[m.id] = m.id === 'placeholder' ? 0 : 1.0;
        });
        store.updateConfig({ modeWeights: newWeights });
        this.render();
      };
    }

    const btnModesDisableAll = document.getElementById('btn-modes-disable-all');
    if (btnModesDisableAll) {
      btnModesDisableAll.onclick = () => {
        const newWeights: Record<string, number> = {};
        modeRegistry.getAll().forEach((m) => {
          newWeights[m.id] = 0;
        });
        store.updateConfig({ modeWeights: newWeights, modeSelection: 'surprise' });
        this.render();
      };
    }

    // 2b. Actor Scale Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-actor-scale .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        const scaleVal = target.getAttribute('data-actor-scale');
        if (scaleVal) {
          updateRadioGroup('#group-actor-scale', target);
          const iconBadge = target.querySelector('.dropdown-option-icon-badge')?.textContent?.trim();
          const title = target.querySelector('.radio-card-title')?.textContent?.trim() || scaleVal;
          const desc = target.querySelector('.radio-card-desc')?.textContent?.trim() || '';
          const displayIcon = document.getElementById('display-scale-icon');
          const displayTitle = document.getElementById('display-scale-title');
          const displayDesc = document.getElementById('display-scale-desc');
          if (displayIcon && iconBadge) displayIcon.textContent = iconBadge;
          if (displayTitle) displayTitle.textContent = title;
          if (displayDesc) displayDesc.textContent = desc;
          target.closest('.settings-dropdown-group')?.classList.remove('is-open');
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('ai_bi_hut_actor_scale', scaleVal);
            } catch {
              // Ignore
            }
          }
          this.updateConfigSafely({ actorScale: scaleVal as ActorScaleSetting });
        }
      });
    });

    // 4Z-02 & 5C-02: 4-Stop Season Morphing Slider Events with Dedup & 3-Frame Staggered Pipeline
    const seasonRange = document.getElementById('season-morph-range') as HTMLInputElement | null;
    const currentSeason = SeasonThemeManager.getSeason();
    let lastAppliedSeasonIndex = Math.max(0, SEASON_ORDER.indexOf(currentSeason));
    let staggeredFrameTimer: ReturnType<typeof setTimeout> | null = null;
    let idleFrameTimer: ReturnType<typeof setTimeout> | null = null;

    const onSeasonChange = (nextSeason: SeasonThemeId) => {
      const sIdx = Math.max(0, SEASON_ORDER.indexOf(nextSeason));
      lastAppliedSeasonIndex = sIdx;

      // FRAME 1 (t = 0ms - Tức thời 144 FPS):
      // Cập nhật UI thanh kéo + kích hoạt ngay sóng chuyển cảnh & SFX
      if (seasonRange && seasonRange.value !== String(sIdx)) {
        seasonRange.value = String(sIdx);
      }
      const fill = document.getElementById('season-morph-fill');
      if (fill) fill.style.width = `${getSeasonCenterPercent(sIdx)}%`;
      const thumb = document.getElementById('season-morph-thumb-badge');
      if (thumb) thumb.style.left = `${getSeasonCenterPercent(sIdx)}%`;
      const icon = document.getElementById('season-thumb-icon');
      if (icon) icon.innerHTML = SEASON_ICONS[nextSeason] || icons.flower;

      const stopBtns = this.container.querySelectorAll('.season-stop-btn');
      stopBtns.forEach((btn) => {
        const val = btn.getAttribute('data-season-val');
        btn.classList.toggle('active', val === nextSeason);
      });

      const titleEl = document.getElementById('season-info-title');
      if (titleEl) titleEl.textContent = SEASON_THEMES[nextSeason]?.label || '';
      const descEl = document.getElementById('season-info-desc');
      if (descEl) descEl.textContent = SEASON_THEMES[nextSeason]?.description || '';

      // Kích hoạt ngay làn sóng chuyển mùa + SFX (Không tính toán DOM hay vẽ lại canvas nền ở frame này)
      this.triggerSeasonMorphWaveFX(nextSeason);

      // Xóa các frame hoãn cũ nếu người dùng kéo liên tục
      if (staggeredFrameTimer) clearTimeout(staggeredFrameTimer);
      if (idleFrameTimer) clearTimeout(idleFrameTimer);

      // FRAME 2 (t = 100-120ms - Khi màn sóng dâng che màn hình):
      // Cập nhật biến CSS & phát sự kiện làm mới cache nền
      staggeredFrameTimer = setTimeout(() => {
        SeasonThemeManager.applySeason(nextSeason, { skipHud: true, skipStorage: true });
      }, 100);

      // FRAME 3 (t = 220ms - Nhàn rỗi):
      // Cập nhật HUD overlay, ghi localStorage & store config
      idleFrameTimer = setTimeout(() => {
        try {
          seasonalHudOverlayManager.applySeason(nextSeason);
        } catch {
          // ignore
        }
        try {
          localStorage.setItem(SEASON_STORAGE_KEY_V2, nextSeason);
        } catch {
          // ignore
        }
        this.updateConfigSafely({ seasonTheme: nextSeason });
        globalEventBus.emit('config:updated', {
          config: store.getState().config,
          changedKeys: ['seasonTheme'],
        });
      }, 220);
    };

    if (seasonRange) {
      const resolveSeasonIndexFromClientX = (clientX: number, el: HTMLElement): number => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0) return lastAppliedSeasonIndex;
        const ratio = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
        return Math.min(3, Math.floor(ratio * 4));
      };

      let isDraggingSeason = false;
      const applyPointerSeason = (clientX: number) => {
        const idx = resolveSeasonIndexFromClientX(clientX, seasonRange);
        seasonRange.value = String(idx);
        if (idx !== lastAppliedSeasonIndex) {
          onSeasonChange(SEASON_ORDER[idx] || 'spring');
        }
      };

      seasonRange.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        isDraggingSeason = true;
        if (typeof seasonRange.setPointerCapture === 'function') {
          try {
            seasonRange.setPointerCapture(e.pointerId);
          } catch {
            // ignore synthetic events without active pointer
          }
        }
        applyPointerSeason(e.clientX);
      });

      seasonRange.addEventListener('pointermove', (e) => {
        if (!isDraggingSeason) return;
        applyPointerSeason(e.clientX);
      });

      const stopSeasonDrag = () => {
        isDraggingSeason = false;
      };
      seasonRange.addEventListener('pointerup', stopSeasonDrag);
      seasonRange.addEventListener('pointercancel', stopSeasonDrag);

      seasonRange.addEventListener('input', () => {
        const idx = Number(seasonRange.value);
        if (idx === lastAppliedSeasonIndex) return;
        const sId = SEASON_ORDER[idx] || 'spring';
        onSeasonChange(sId);
      });
    }

    this.container.querySelectorAll('.season-stop-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sVal = btn.getAttribute('data-season-val') as SeasonThemeId;
        if (sVal && SEASON_ORDER.includes(sVal)) {
          const sIdx = SEASON_ORDER.indexOf(sVal);
          if (sIdx === lastAppliedSeasonIndex) return;
          onSeasonChange(sVal);
        }
      });
    });

    // 2c. 4N-04: Tribute Banner Switch
    const tributeBannerCheck = document.getElementById('check-tribute-banner') as HTMLInputElement | null;
    if (tributeBannerCheck) {
      tributeBannerCheck.onchange = () => {
        const enabled = tributeBannerCheck.checked;
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem('ai_bi_hut_tribute_banner', String(enabled));
          } catch {
            // Ignore
          }
        }
        this.updateConfigSafely({
          showTributeBanner: enabled,
          tributeBanner: enabled,
          oct20BannerOn: enabled,
        });
        setTributeBanner(enabled);
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
          try {
            window.dispatchEvent(new CustomEvent('app:toggle-tribute-2010', { detail: { enabled } }));
          } catch {
            // Ignore
          }
        }
      };
    }

    // Camera Focus Switch (Phase 3f)
    const cameraFocusCheck = document.getElementById('check-camera-focus') as HTMLInputElement | null;
    if (cameraFocusCheck) {
      cameraFocusCheck.onchange = () => {
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem('ai_bi_hut_camera_focus', String(cameraFocusCheck.checked));
          } catch {
            // Ignore
          }
        }
        this.updateConfigSafely({ cameraFocus: cameraFocusCheck.checked });
      };
    }

    // 4K-02: TOKT Mode Switch
    const toktModeCheck = document.getElementById('check-tokt-mode') as HTMLInputElement | null;
    if (toktModeCheck) {
      toktModeCheck.onchange = () => {
        this.updateConfigSafely({ toktMode: toktModeCheck.checked });
      };
    }

    // 4V-10: NEU BG Switch
    const neuBgCheck = document.getElementById('check-neu-bg') as HTMLInputElement | null;
    if (neuBgCheck) {
      neuBgCheck.onchange = () => {
        const enabled = neuBgCheck.checked;
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem('ai_bi_hut_neu_bg', String(enabled));
          } catch {
            // Ignore
          }
        }
        this.updateConfigSafely({ neuBgOn: enabled });
        setBgNeuMasterVisible(enabled);
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
          try {
            window.dispatchEvent(new CustomEvent('app:toggle-bg-neu', { detail: { enabled } }));
          } catch {
            // Ignore
          }
        }
      };
    }

    // 4. Drama Level Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-drama-level .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        const dramaVal = target.getAttribute('data-drama-val') as DramaLevel;
        if (dramaVal) {
          updateRadioGroup('#group-drama-level', target);
          const iconBadgeHtml = target.querySelector('.dropdown-option-icon-badge')?.innerHTML?.trim();
          const title = target.querySelector('.radio-card-title')?.textContent?.trim() || dramaVal;
          const desc = target.querySelector('.radio-card-desc')?.textContent?.trim() || '';
          const displayIcon = document.getElementById('display-drama-icon');
          const displayTitle = document.getElementById('display-drama-title');
          const displayDesc = document.getElementById('display-drama-desc');
          if (displayIcon && iconBadgeHtml) displayIcon.innerHTML = iconBadgeHtml;
          if (displayTitle) displayTitle.textContent = title;
          if (displayDesc) displayDesc.textContent = desc;
          target.closest('.settings-dropdown-group')?.classList.remove('is-open');
          this.updateConfigSafely({ dramaLevel: dramaVal });
        }
      });
    });

    // 4b. Quality Level Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-quality-selection .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        const qualityVal = target.getAttribute('data-quality-val') as 'auto' | 'toi_da' | 'cao' | 'vua' | 'thap';
        if (qualityVal) {
          updateRadioGroup('#group-quality-selection', target);
          const iconBadgeHtml = target.querySelector('.dropdown-option-icon-badge')?.innerHTML?.trim();
          const title = target.querySelector('.radio-card-title')?.textContent?.trim() || qualityVal;
          const desc = target.querySelector('.radio-card-desc')?.textContent?.trim() || '';
          const displayIcon = document.getElementById('display-quality-icon');
          const displayTitle = document.getElementById('display-quality-title');
          const displayDesc = document.getElementById('display-quality-desc');
          if (displayIcon && iconBadgeHtml) displayIcon.innerHTML = iconBadgeHtml;
          if (displayTitle) displayTitle.textContent = title;
          if (displayDesc) displayDesc.textContent = desc;
          target.closest('.settings-dropdown-group')?.classList.remove('is-open');
          const reducedEffects = qualityVal === 'thap';
          this.updateConfigSafely({ qualityLevel: qualityVal, reducedEffects });
        }
      });
    });

    // Setup Dropdown toggle buttons (4Z-06)
    const dropdownWrappers = this.container.querySelectorAll('.settings-dropdown-group');
    dropdownWrappers.forEach((wrapper) => {
      const trigger = wrapper.querySelector('.settings-dropdown-trigger');
      if (trigger) {
        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = wrapper.classList.contains('is-open');
          dropdownWrappers.forEach((w) => {
            w.classList.remove('is-open');
            w.querySelector('.settings-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
          });
          if (!isOpen) {
            wrapper.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      }
    });

    if (modalCard) {
      modalCard.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('.settings-dropdown-group')) {
          dropdownWrappers.forEach((w) => {
            w.classList.remove('is-open');
            w.querySelector('.settings-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
          });
        }
      });
    }

    // 5. Sound & Controls
    const soundCheck = document.getElementById('check-sound-on') as HTMLInputElement | null;
    if (soundCheck) {
      soundCheck.onchange = () => this.updateConfigSafely({ soundOn: soundCheck.checked });
    }

    const volumeSlider = document.getElementById('input-sound-volume') as HTMLInputElement | null;
    const volumeDisplay = document.getElementById('display-sound-volume');
    if (volumeSlider && volumeDisplay) {
      volumeSlider.oninput = () => {
        const val = parseInt(volumeSlider.value, 10);
        volumeDisplay.textContent = `${val}%`;
        const volFloat = Math.max(0, Math.min(1, val / 100));
        this.updateConfigSafely({ soundVolume: volFloat });
        soundEffects.setVolume(volFloat);
      };
    }

    // 4K-01: BGM Controls
    const bgmCheck = document.getElementById('check-bgm-on') as HTMLInputElement | null;
    if (bgmCheck) {
      bgmCheck.onchange = () => {
        this.updateConfigSafely({ bgmOn: bgmCheck.checked });
        bgmManager.setEnabled(bgmCheck.checked);
      };
    }

    const bgmTrackButtons = this.container.querySelectorAll('#group-bgm-tracks .btn-track-pill');
    bgmTrackButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const trackId = btn.getAttribute('data-track-id');
        if (trackId) {
          this.updateConfigSafely({ bgmTrackId: trackId });
          bgmManager.setTrack(trackId);
          bgmTrackButtons.forEach((b) => {
            b.classList.remove('active');
            (b as HTMLElement).style.background = '';
            (b as HTMLElement).style.color = '';
            (b as HTMLElement).style.removeProperty?.('background');
            (b as HTMLElement).style.removeProperty?.('color');
          });
          btn.classList.add('active');
          (btn as HTMLElement).style.background = '';
          (btn as HTMLElement).style.color = '';
          (btn as HTMLElement).style.removeProperty?.('background');
          (btn as HTMLElement).style.removeProperty?.('color');
        }
      });
    });

    const bgmVolumeSlider = document.getElementById('input-bgm-volume') as HTMLInputElement | null;
    const bgmVolumeDisplay = document.getElementById('display-bgm-volume');
    if (bgmVolumeSlider && bgmVolumeDisplay) {
      bgmVolumeSlider.oninput = () => {
        const val = parseInt(bgmVolumeSlider.value, 10);
        bgmVolumeDisplay.textContent = `${val}%`;
        const volFloat = Math.max(0, Math.min(1, val / 100));
        this.updateConfigSafely({ bgmVolume: volFloat });
        bgmManager.setVolume(volFloat);
      };
    }

    const btnUploadBgm = document.getElementById('btn-upload-bgm') as HTMLButtonElement | null;
    const inputUploadBgm = document.getElementById('input-upload-bgm') as HTMLInputElement | null;
    if (btnUploadBgm && inputUploadBgm) {
      btnUploadBgm.onclick = () => inputUploadBgm.click();
      inputUploadBgm.onchange = async () => {
        const file = inputUploadBgm.files?.[0];
        if (file) {
          const track = await bgmManager.addCustomTrack(file);
          this.updateConfigSafely({ bgmTrackId: track.id });
          this.render();
        }
      };
    }

    const reducedEffectsCheck = document.getElementById('check-reduced-effects') as HTMLInputElement | null;
    if (reducedEffectsCheck) {
      reducedEffectsCheck.onchange = () => this.updateConfigSafely({ reducedEffects: reducedEffectsCheck.checked });
    }

    // 6. Rules checkboxes & sliders
    const picksSlider = document.getElementById('input-picks-per-round') as HTMLInputElement | null;
    const picksDisplay = document.getElementById('display-picks-per-round');
    if (picksSlider && picksDisplay) {
      picksSlider.oninput = () => {
        this.isDraggingSlider = true;
        const val = parseInt(picksSlider.value, 10);
        picksDisplay.textContent = `${val} người`;
        store.setPickCount(val);
      };
      picksSlider.onchange = () => {
        this.isDraggingSlider = false;
      };
    }

    const conditionCards = this.container.querySelectorAll('.condition-option-card, .condition-list .radio-card');
    const badgeEl = this.container.querySelector<HTMLElement>('[data-condition-badge]');

    conditionCards.forEach((card) => {
      (card as HTMLElement).onclick = (e) => {
        const target = e.target as HTMLElement;
        if (target && target.closest('.condition-custom-quota-inline')) {
          return;
        }
        const val = (card.getAttribute('data-condition-option') || card.getAttribute('data-condition-val')) as PickConditionMode | null;
        if (val) {
          conditionCards.forEach((c) => {
            const isMatch = c === card;
            c.classList.toggle('is-selected', isMatch);
            c.classList.toggle('active', isMatch);
            c.setAttribute('aria-checked', String(isMatch));
            const r = c.querySelector<HTMLInputElement>('input[type="radio"]');
            if (r) r.checked = isMatch;
            const quota = c.querySelector<HTMLElement>('.condition-custom-quota-inline');
            if (quota) {
              quota.style.display = isMatch ? 'inline-flex' : 'none';
            }
          });
          if (badgeEl) {
            badgeEl.innerHTML = CONDITION_MODE_BADGE_HTML[val] || escapeHtml(val);
          }
          this.updateConfigSafely({ pickConditionMode: val });
        }
      };
    });

    const maleQuotaInput = this.container.querySelector<HTMLInputElement>('[data-quota-male]');
    const femaleQuotaInput = this.container.querySelector<HTMLInputElement>('[data-quota-female]');
    const handleQuotaChange = () => {
      const m = Math.max(0, Math.min(20, Number(maleQuotaInput?.value ?? 1)));
      const f = Math.max(0, Math.min(20, Number(femaleQuotaInput?.value ?? 1)));
      this.updateConfigSafely({
        pickConditionMode: 'custom_quota',
        customMinMale: m,
        customMinFemale: f,
      });
    };
    maleQuotaInput?.addEventListener('change', handleQuotaChange);
    femaleQuotaInput?.addEventListener('change', handleQuotaChange);

    const removeCheck = document.getElementById('check-remove-after-pick') as HTMLInputElement | null;
    if (removeCheck) {
      removeCheck.onchange = () => this.updateConfigSafely({ removeAfterPick: removeCheck.checked });
    }

    const spaceCheck = document.getElementById('check-space-direct-next') as HTMLInputElement | null;
    if (spaceCheck) {
      spaceCheck.onchange = () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('ai_bi_hut_space_direct_next', spaceCheck.checked ? 'true' : 'false');
        }
      };
    }

    const zeroWeightCheck = document.getElementById('check-show-zero-weight') as HTMLInputElement | null;
    if (zeroWeightCheck) {
      zeroWeightCheck.onchange = () => {
        this.updateConfigSafely({ showZeroWeightInScene: zeroWeightCheck.checked });
      };
    }

    const fillerSlider = document.getElementById('input-filler-count') as HTMLInputElement | null;
    const fillerDisplay = document.getElementById('display-filler-count');
    if (fillerSlider && fillerDisplay) {
      fillerSlider.oninput = () => {
        const val = parseInt(fillerSlider.value, 10);
        fillerDisplay.textContent = `${val} người`;
        this.updateConfigSafely({ fillerCount: val });
      };
    }

    const clothingGagCheck = document.getElementById('check-clothing-gag') as HTMLInputElement | null;
    if (clothingGagCheck) {
      clothingGagCheck.onchange = () => this.updateConfigSafely({ clothingGagAllowed: clothingGagCheck.checked });
    }

    const showQuipsCheck = document.getElementById('check-show-quips') as HTMLInputElement | null;
    if (showQuipsCheck) {
      showQuipsCheck.onchange = () => this.updateConfigSafely({ showFunnyCaptions: showQuipsCheck.checked });
    }

    // 7. Backup & Restore (JSON Export / Import)
    const exportBtn = document.getElementById('btn-export-json');
    if (exportBtn) {
      exportBtn.onclick = async () => {
        try {
          await store.downloadExportFile('ai-bi-hut-sao-luu.json');
        } catch (err) {
          console.error('Lỗi khi xuất file sao lưu:', err);
          alert('Không thể xuất file sao lưu.');
        }
      };
    }

    const importInput = document.getElementById('input-import-json') as HTMLInputElement | null;
    if (importInput) {
      importInput.onchange = async () => {
        const file = importInput.files?.[0];
        if (!file) return;

        try {
          const text = await file.text();
          const shouldOverwrite = window.confirm(
            'Bạn có muốn GHI ĐÈ toàn bộ danh sách hiện tại bằng tệp sao lưu này không?\n\n' +
              '• Nhấn OK: GHI ĐÈ toàn bộ dữ liệu (Khuyên dùng khi khôi phục bản sao lưu).\n' +
              '• Nhấn Hủy (Cancel): HỢP NHẤT thêm vào danh sách hiện có mà không xóa.'
          );

          const mode = shouldOverwrite ? 'overwrite' : 'merge';
          const res = await store.importFromJSON(text, { mode });

          if (res.success) {
            alert(res.message + ` (Đã nhập ${res.importedPersonsCount} người)`);
            this.render();
          } else {
            alert('Lỗi nhập dữ liệu: ' + res.message);
          }
        } catch (err) {
          console.error('Lỗi khi đọc file JSON:', err);
          alert('Không thể đọc tệp sao lưu. Vui lòng kiểm tra lại định dạng tệp.');
        } finally {
          importInput.value = '';
        }
      };
    }

    // 8. Advanced Settings: Person Weights & Quips
    const handlePersonWeightChange = (pid: string, rawVal: number) => {
      const val = Math.max(0, Math.min(10, Math.round(rawVal * 2) / 2));
      store.updatePerson(pid, { weight: val });
      const row = this.container.querySelector(`[data-person-row="${escapeCssAttr(pid)}"]`);
      if (row) {
        row.classList.toggle('weight-zero', val === 0);
        const badge = row.querySelector('.badge-weight-zero-sm');
        if (val === 0 && !badge) {
          const controls = row.querySelector('.person-mini-controls');
          controls?.insertAdjacentHTML('beforeend', '<span class="badge-weight-zero-sm">x0</span>');
        } else if (val > 0 && badge) {
          badge.remove();
        }
      }
    };

    this.container.querySelectorAll('.person-weight-slider').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        const pid = target.getAttribute('data-pid');
        if (!pid) return;
        const numInput = this.container.querySelector(
          `.person-weight-num-input[data-pid="${escapeCssAttr(pid)}"]`
        ) as HTMLInputElement | null;
        if (numInput) numInput.value = target.value;
        handlePersonWeightChange(pid, parseFloat(target.value));
      });
    });

    this.container.querySelectorAll('.person-weight-num-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const pid = target.getAttribute('data-pid');
        if (!pid) return;
        const slider = this.container.querySelector(
          `.person-weight-slider[data-pid="${escapeCssAttr(pid)}"]`
        ) as HTMLInputElement | null;
        if (slider) slider.value = target.value;
        handlePersonWeightChange(pid, parseFloat(target.value));
      });
    });

    const btnResetPersonsOne = document.getElementById('btn-reset-persons-weight-one');
    if (btnResetPersonsOne) {
      btnResetPersonsOne.onclick = () => {
        const activePersons = store.getActiveList().persons;
        activePersons.forEach((p) => {
          store.updatePerson(p.id, { weight: 1.0 });
        });
        this.render();
      };
    }

    const btnResetPersonsZero = document.getElementById('btn-reset-persons-weight-zero');
    if (btnResetPersonsZero) {
      btnResetPersonsZero.onclick = () => {
        const activePersons = store.getActiveList().persons;
        activePersons.forEach((p) => {
          store.updatePerson(p.id, { weight: 0 });
        });
        this.render();
      };
    }

    // Quips editing
    const saveQuipsBtn = document.getElementById('btn-save-quips');
    const resetQuipsBtn = document.getElementById('btn-reset-quips');
    const quipsTextarea = document.getElementById('quips-textarea') as HTMLTextAreaElement | null;

    if (quipsTextarea) {
      if (saveQuipsBtn) {
        saveQuipsBtn.onclick = () => {
          const lines = quipsTextarea.value.split('\n').map((l) => l.trim()).filter(Boolean);
          store.updateQuips(lines);
          alert('Đã cập nhật danh sách câu thoại!');
        };
      }
      if (resetQuipsBtn) {
        resetQuipsBtn.onclick = () => {
          store.updateQuips(DEFAULT_QUIPS);
          quipsTextarea.value = DEFAULT_QUIPS.join('\n');
          alert('Đã khôi phục câu thoại mặc định!');
        };
      }
    }

    // Cow Pilot Dialogue editing
    const saveCowBtn = document.getElementById('btn-save-cow-dialogue');
    const resetCowBtn = document.getElementById('btn-reset-cow-dialogue');
    const cowLockTextarea = document.getElementById('cow-lock-target-textarea') as HTMLTextAreaElement | null;
    const cowPullTextarea = document.getElementById('cow-pull-textarea') as HTMLTextAreaElement | null;
    const cowCatchTextarea = document.getElementById('cow-catch-textarea') as HTMLTextAreaElement | null;
    const cowFarewellTextarea = document.getElementById('cow-farewell-textarea') as HTMLTextAreaElement | null;

    if (saveCowBtn) {
      saveCowBtn.onclick = () => {
        const lockTarget = cowLockTextarea?.value.split('\n').map((l) => l.trim()).filter(Boolean) || [];
        const pull = cowPullTextarea?.value.split('\n').map((l) => l.trim()).filter(Boolean) || [];
        const cat = cowCatchTextarea?.value.split('\n').map((l) => l.trim()).filter(Boolean) || [];
        const farewell = cowFarewellTextarea?.value.split('\n').map((l) => l.trim()).filter(Boolean) || [];

        store.updateCowDialogue({ lockTarget, pull, catch: cat, farewell });
        saveCowBtn.innerHTML = `${icons.check} <span>Đã lưu</span>`;
        if (this.saveCowTimerId !== null) {
          clearTimeout(this.saveCowTimerId);
        }
        this.saveCowTimerId = setTimeout(() => {
          this.saveCowTimerId = null;
          if (!this.isOpen) return;
          saveCowBtn.textContent = 'Lưu thoại Bò';
        }, 1500);
      };
    }

    if (resetCowBtn) {
      resetCowBtn.onclick = () => {
        store.resetCowDialogue();
        const def = store.getState().cowDialogue;
        if (cowLockTextarea) cowLockTextarea.value = def.lockTarget.join('\n');
        if (cowPullTextarea) cowPullTextarea.value = def.pull.join('\n');
        if (cowCatchTextarea) cowCatchTextarea.value = def.catch.join('\n');
        if (cowFarewellTextarea) cowFarewellTextarea.value = def.farewell.join('\n');
        resetCowBtn.innerHTML = `${icons.check} <span>Đã khôi phục</span>`;
        if (this.resetCowTimerId !== null) {
          clearTimeout(this.resetCowTimerId);
        }
        this.resetCowTimerId = setTimeout(() => {
          this.resetCowTimerId = null;
          if (!this.isOpen) return;
          resetCowBtn.textContent = 'Khôi phục mặc định';
        }, 1500);
      };
    }

    // 4L-13: Lắng nghe sự kiện kéo chuột trên mọi thanh range slider để ngăn store.subscribe re-render gây giật thanh trượt
    this.container.querySelectorAll('input[type="range"]').forEach((slider) => {
      slider.addEventListener('pointerdown', () => { this.isDraggingSlider = true; });
      slider.addEventListener('mousedown', () => { this.isDraggingSlider = true; });
      slider.addEventListener('pointerup', () => { this.isDraggingSlider = false; });
      slider.addEventListener('mouseup', () => { this.isDraggingSlider = false; });
      slider.addEventListener('change', () => { this.isDraggingSlider = false; });
    });
  }
}
