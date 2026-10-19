import { store } from '../core/store';
import { modeRegistry } from '../modes/registry';
import { DEFAULT_QUIPS } from '../core/quips';
import type { DramaLevel } from '../core/types';
import { soundEffects } from '../audio/sound-effects';
import { bgmManager } from '../audio/bgm-manager';
import { sanitizeModeWeight } from '../core/config';
import { PickEngine } from '../core/engine';
import { icons } from './icons';
import { setTributeBanner } from '../world/neu-backdrop';

export class SettingsModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private isDraggingSlider: boolean = false;
  private isInternalUpdate: boolean = false;

  constructor(container: HTMLElement) {
    this.container = container;
    store.subscribe(() => {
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
      bgmVolumeSlider.value = String(Math.round((cfg.bgmVolume ?? 0.5) * 100));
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
        const modeLabels: Record<string, string> = {
          none: 'Tự do (Ngẫu nhiên)',
          pair_mf: '👫 Cân bằng 1 Nam - 1 Nữ',
          only_female: '👩 Chỉ Nữ',
          only_male: '👨 Chỉ Nam',
          custom_quota: '⚙️ Tùy chỉnh X Nam + Y Nữ',
        };
        badgeEl.textContent = modeLabels[currentMode] || currentMode;
      }
    }
  }

  private updateConfigSafely(partial: any): void {
    this.isInternalUpdate = true;
    try {
      store.updateConfig(partial);
    } finally {
      this.isInternalUpdate = false;
    }
  }

  public open(): void {
    this.isOpen = true;
    this.render();
  }

  public close(): void {
    this.isOpen = false;
    this.container.innerHTML = '';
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

    // Phase 3f: Cỡ nhân vật, Tốc độ máy gắp, Zoom camera, Băng rôn tri ân
    const currentActorScale =
      (config as any).actorScale ??
      (typeof localStorage !== 'undefined'
        ? (localStorage.getItem('ai_bi_hut_actor_scale') as any) ?? 'lon'
        : 'lon');

    const currentClawSpeed =
      (config as any).clawSpeed ??
      (typeof localStorage !== 'undefined'
        ? (localStorage.getItem('ai_bi_hut_claw_speed') as any) ?? 'cham'
        : 'cham');

    const currentTributeBanner =
      typeof (config as any).showTributeBanner === 'boolean'
        ? (config as any).showTributeBanner
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_tribute_banner') !== 'false'
        : true;

    const currentCameraFocus =
      typeof (config as any).cameraFocus === 'boolean'
        ? (config as any).cameraFocus
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_camera_focus') !== 'false'
        : true;

    // Kiểm tra xem có ít nhất 1 mode đang bật hay không
    const hasAnyActiveMode = PickEngine.hasAnyModeEnabled(allModes, config.modeWeights);

    // 1. Chế độ hoạt họa (Vertical Radio Cards)
    const modeSelectionHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.ufo}</span>
          <div class="group-title-box">
            <h3 class="group-title">Chế độ hoạt họa (Mode)</h3>
            <span class="group-desc">Chọn chế độ cụ thể hoặc để hệ thống chọn ngẫu nhiên bất ngờ</span>
          </div>
        </div>

        <div class="vertical-radio-group" id="group-mode-selection">
          <!-- Option Bất ngờ -->
          <div class="radio-card ${config.modeSelection === 'surprise' ? 'active' : ''}" data-mode-val="surprise" role="radio" aria-checked="${config.modeSelection === 'surprise'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">Bất ngờ (Ngẫu nhiên có trọng số)</span>
              <span class="radio-card-desc">Hệ thống tự chọn ngẫu nhiên dựa trên tỉ lệ trọng số bên dưới</span>
            </div>
          </div>

          <!-- Options từng mode -->
          ${allModes
            .map((m) => {
              const weight = config.modeWeights[m.id] ?? (m.id === 'placeholder' ? 0 : (m.weight ?? 1));
              const isOff = weight === 0;
              const isSelected = config.modeSelection === m.id;
              return `
                <div class="radio-card ${isSelected ? 'active' : ''} ${isOff ? 'disabled' : ''}" data-mode-val="${m.id}" role="radio" aria-checked="${isSelected}" ${isOff ? 'aria-disabled="true"' : ''}>
                  <span class="radio-indicator"></span>
                  <div class="radio-card-content">
                    <span class="radio-card-title">
                      ${this.escapeHtml(m.name)}
                      ${isOff ? `<span class="badge-mode-off-inline">(đang tắt)</span>` : ''}
                    </span>
                    <span class="radio-card-desc">${this.escapeHtml(m.description || '')}</span>
                  </div>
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
            ⚠️ Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.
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
                    <span class="mode-weight-name">${this.escapeHtml(m.name)}</span>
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

    // 2b. Cỡ nhân vật (Actor Scale — Phase 3f)
    const actorScaleHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.users}</span>
          <div class="group-title-box">
            <h3 class="group-title">Cỡ nhân vật (Actor Scale)</h3>
            <span class="group-desc">Phóng to nhân vật để người xem và máy chiếu dễ dàng quan sát chân dung chibi</span>
          </div>
        </div>

        <div class="vertical-radio-group" id="group-actor-scale">
          <div class="radio-card ${currentActorScale === 'lon' ? 'active' : ''}" data-actor-scale="lon" role="radio" aria-checked="${currentActorScale === 'lon'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🚶 Lớn (1.35x — Mặc định)</span>
              <span class="radio-card-desc">Cân đối hoàn hảo, chân đứng vững, tối ưu cho màn hình lớn và máy chiếu</span>
            </div>
          </div>
          <div class="radio-card ${currentActorScale === 'rat_lon' ? 'active' : ''}" data-actor-scale="rat_lon" role="radio" aria-checked="${currentActorScale === 'rat_lon'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🏃 Rất lớn (1.7x)</span>
              <span class="radio-card-desc">Siêu to nổi bật, dành cho hội trường lớn hoặc quan sát từ cự ly rất xa</span>
            </div>
          </div>
          <div class="radio-card ${currentActorScale === 'vua' ? 'active' : ''}" data-actor-scale="vua" role="radio" aria-checked="${currentActorScale === 'vua'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🧍 Vừa (1.0x)</span>
              <span class="radio-card-desc">Kích thước nhân vật gốc ban đầu, phù hợp màn hình nhỏ</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // 2c. Tốc độ máy gắp (Claw Speed — Phase 3f)
    const clawSpeedHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.claw}</span>
          <div class="group-title-box">
            <h3 class="group-title">Tốc độ máy gắp (Claw Speed)</h3>
            <span class="group-desc">Điều chỉnh tốc độ di chuyển và thả càng trong chế độ Máy Gắp</span>
          </div>
        </div>

        <div class="vertical-radio-group" id="group-claw-speed">
          <div class="radio-card ${currentClawSpeed === 'cham' ? 'active' : ''}" data-claw-speed="cham" role="radio" aria-checked="${currentClawSpeed === 'cham'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🐢 Chậm (0.6x — Mặc định)</span>
              <span class="radio-card-desc">Hồi hộp kịch tính, quan sát trọn vẹn từng nhịp hạ và co quắp của càng</span>
            </div>
          </div>
          <div class="radio-card ${currentClawSpeed === 'vua' ? 'active' : ''}" data-claw-speed="vua" role="radio" aria-checked="${currentClawSpeed === 'vua'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🐇 Vừa (0.85x)</span>
              <span class="radio-card-desc">Nhịp độ nhanh vừa phải, cân đối giữa thời gian và sự chú ý</span>
            </div>
          </div>
          <div class="radio-card ${currentClawSpeed === 'nhanh' ? 'active' : ''}" data-claw-speed="nhanh" role="radio" aria-checked="${currentClawSpeed === 'nhanh'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">⚡ Nhanh (1.1x)</span>
              <span class="radio-card-desc">Gắp dứt khoát thần tốc, tiết kiệm thời gian khi bốc nhiều lượt liên tiếp</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // 2d. 4N-04: Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT) (Phase 3f & 4N)
    const cameraAndTributeHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">🌸</span>
          <div class="group-title-box">
            <h3 class="group-title">🌸 Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT)</h3>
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
            <span class="setting-label">🎓 Chế độ TOKT (Toán Kinh Tế NEU)</span>
            <span class="setting-desc">Đài biểu tượng TOKT giữa phố, đồ thị Cung-Cầu, phân phối Gauss & hiệu ứng Toán học</span>
          </div>
          <label class="switch-toggle">
            <input type="checkbox" id="check-tokt-mode" ${config.toktMode ? 'checked' : ''} />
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

    // 4. Mức độ kịch tính (Vertical Radio Cards)
    const dramaHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.sparkle}</span>
          <div class="group-title-box">
            <h3 class="group-title">Mức độ kịch tính (Drama Level)</h3>
            <span class="group-desc">Nhịp điệu rung lắc camera, thời gian hồi hộp và hiệu ứng hạt</span>
          </div>
        </div>

        <div class="vertical-radio-group" id="group-drama-level">
          <div class="radio-card ${config.dramaLevel === 'thap' ? 'active' : ''}" data-drama-val="thap" role="radio" aria-checked="${config.dramaLevel === 'thap'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🌿 Thấp — Nhẹ nhàng, ít rung</span>
              <span class="radio-card-desc">Không rung lắc mạnh, phù hợp không gian trang nghiêm</span>
            </div>
          </div>
          <div class="radio-card ${config.dramaLevel === 'vua' ? 'active' : ''}" data-drama-val="vua" role="radio" aria-checked="${config.dramaLevel === 'vua'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">⚡ Vừa — Nhịp điệu cân bằng (Mặc định)</span>
              <span class="radio-card-desc">Rung lắc và hạt vừa phải, sống động và cuốn hút</span>
            </div>
          </div>
          <div class="radio-card ${config.dramaLevel === 'cao' ? 'active' : ''}" data-drama-val="cao" role="radio" aria-checked="${config.dramaLevel === 'cao'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🔥 Cao — Gay cấn, rung lắc dữ dội</span>
              <span class="radio-card-desc">Rung camera mạnh, hạt tung tóe, hiệu ứng kịch tính tối đa</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // 4b. Chất lượng đồ họa & Hiệu năng (Quality)
    const activeQuality = config.qualityLevel ?? (config.reducedEffects ? 'thap' : 'auto');
    const qualityHtml = `
      <div class="settings-group">
        <div class="settings-group-header">
          <span class="group-icon">${icons.sparkle}</span>
          <div class="group-title-box">
            <h3 class="group-title">Chất lượng đồ họa & Hiệu năng</h3>
            <span class="group-desc">Tự động giữ mượt mà FPS hoặc chọn cấu hình phù hợp với máy của bạn</span>
          </div>
        </div>

        <div class="vertical-radio-group" id="group-quality-selection">
          <div class="radio-card ${activeQuality === 'auto' ? 'active' : ''}" data-quality-val="auto" role="radio" aria-checked="${activeQuality === 'auto'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">⚡ Tự động (Khuyên dùng)</span>
              <span class="radio-card-desc">Tự động duy trì ≥ 55 FPS; tự hạ hiệu ứng khi FPS < 45 liên tục 2 giây (máy mạnh tự động hướng lên Tối đa)</span>
            </div>
          </div>
          <div class="radio-card ${activeQuality === 'toi_da' ? 'active' : ''}" data-quality-val="toi_da" role="radio" aria-checked="${activeQuality === 'toi_da'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">💎 Tối đa — 120 FPS & Đồ họa đỉnh cao</span>
              <span class="radio-card-desc">Tận dụng GPU card rời (DPR tới 2.0, antialias bật, hạt tối đa, đầy đủ hiệu ứng ánh sáng & caustic)</span>
            </div>
          </div>
          <div class="radio-card ${activeQuality === 'cao' ? 'active' : ''}" data-quality-val="cao" role="radio" aria-checked="${activeQuality === 'cao'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🌟 Cao — Đầy đủ hiệu ứng & Độ nét tối đa</span>
              <span class="radio-card-desc">Độ phân giải tối đa (DPR 1.5), đầy đủ hạt lá bay, bọt sóng và rung lắc sống động</span>
            </div>
          </div>
          <div class="radio-card ${activeQuality === 'vua' ? 'active' : ''}" data-quality-val="vua" role="radio" aria-checked="${activeQuality === 'vua'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">⚖️ Vừa — Cân bằng mượt mà</span>
              <span class="radio-card-desc">Độ phân giải chuẩn (DPR 1.25), hạt vừa phải, phù hợp mọi dòng máy tính & laptop</span>
            </div>
          </div>
          <div class="radio-card ${activeQuality === 'thap' ? 'active' : ''}" data-quality-val="thap" role="radio" aria-checked="${activeQuality === 'thap'}">
            <span class="radio-indicator"></span>
            <div class="radio-card-content">
              <span class="radio-card-title">🍃 Thấp — Tiết kiệm pin & Máy yếu</span>
              <span class="radio-card-desc">Độ phân giải 1.0x, tắt rung camera, tối thiểu hóa hạt cho máy yếu hoặc chạy pin</span>
            </div>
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
            <span class="setting-label">Nhạc nền BGM</span>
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
              <button type="button" class="btn-track-pill ${isActive ? 'active' : ''}" data-track-id="${t.id}" style="padding: 6px 12px; border-radius: 20px; border: 1.5px solid #6B3A5B; background: ${isActive ? '#F72585' : '#FFF7F2'}; color: ${isActive ? '#FFFFFF' : '#562B46'}; font-weight: 700; font-size: 12px; cursor: pointer; transition: all 0.15s ease;">
                ${t.title}
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="setting-row" id="row-bgm-volume">
          <div class="setting-info">
            <span class="setting-label">Âm lượng nhạc nền</span>
            <span class="setting-desc">Tùy chỉnh độ lớn nhạc nền (mặc định 35% êm dịu)</span>
          </div>
          <div class="setting-control slider-control">
            <input type="range" min="0" max="100" value="${Math.round((config.bgmVolume ?? 0.35) * 100)}" id="input-bgm-volume" class="styled-slider" />
            <span class="slider-display" id="display-bgm-volume">${Math.round((config.bgmVolume ?? 0.35) * 100)}%</span>
          </div>
        </div>

        <div class="setting-row" id="row-bgm-upload">
          <div class="setting-info">
            <span class="setting-label">Thêm nhạc từ máy</span>
            <span class="setting-desc">Tải file .mp3, .ogg hoặc .wav trực tiếp vào phiên chơi</span>
          </div>
          <div class="setting-control">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-upload-bgm" style="padding: 6px 12px; font-size: 13px; font-weight: 700; border-radius: 8px; background: #FFE082; color: #562B46; border: 1.5px solid #6B3A5B; cursor: pointer;">+ Thêm file nhạc (.mp3/.ogg)</button>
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
              config.pickConditionMode === 'pair_mf'
                ? '👫 Cân bằng 1 Nam - 1 Nữ'
                : config.pickConditionMode === 'only_female'
                ? '👩 Chỉ Nữ'
                : config.pickConditionMode === 'only_male'
                ? '👨 Chỉ Nam'
                : config.pickConditionMode === 'custom_quota'
                ? '⚙️ Tùy chỉnh X Nam + Y Nữ'
                : 'Tự do (Ngẫu nhiên)'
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
              <span class="condition-option-text">👫 Cân bằng 1 Nam - 1 Nữ</span>
            </label>

            <label class="condition-option-card radio-card ${config.pickConditionMode === 'only_female' ? 'is-selected active' : ''}" data-condition-option="only_female" data-condition-val="only_female" role="radio" aria-checked="${config.pickConditionMode === 'only_female'}">
              <input type="radio" name="pickConditionMode" value="only_female" ${config.pickConditionMode === 'only_female' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">👩 Chỉ Nữ</span>
            </label>

            <label class="condition-option-card radio-card ${config.pickConditionMode === 'only_male' ? 'is-selected active' : ''}" data-condition-option="only_male" data-condition-val="only_male" role="radio" aria-checked="${config.pickConditionMode === 'only_male'}">
              <input type="radio" name="pickConditionMode" value="only_male" ${config.pickConditionMode === 'only_male' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">👨 Chỉ Nam</span>
            </label>

            <label class="condition-option-card condition-option-card--full radio-card ${config.pickConditionMode === 'custom_quota' ? 'is-selected active' : ''}" data-condition-option="custom_quota" data-condition-val="custom_quota" role="radio" aria-checked="${config.pickConditionMode === 'custom_quota'}">
              <input type="radio" name="pickConditionMode" value="custom_quota" ${config.pickConditionMode === 'custom_quota' ? 'checked' : ''} class="condition-radio-input" />
              <span class="condition-radio-custom-dot radio-indicator"></span>
              <span class="condition-option-text">⚙️ Tùy chỉnh X Nam + Y Nữ</span>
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
            📥 Sao lưu danh sách (Xuất file JSON)
          </button>
          <label class="btn-pill-action primary-restore" style="cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
            📤 Khôi phục (Nhập file JSON)
            <input type="file" id="input-import-json" accept=".json,application/json" style="display: none;" />
          </label>
        </div>
      </div>
    `;

    // 8. Cài đặt nâng cao & Hệ số từng người (Accordion thu gọn mặc định)
    const advancedHtml = `
      <details class="settings-advanced-details" id="details-advanced-settings">
        <summary class="settings-advanced-summary">
          <span class="summary-title">⚙️ Cài đặt nâng cao & Hệ số từng người (${activeList.persons.length} người)</span>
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
                return `
                  <div class="person-weight-mini-row ${isZero ? 'weight-zero' : ''}" data-person-row="${p.id}">
                    <span class="person-mini-idx">#${idx + 1}</span>
                    <span class="person-mini-name">${this.escapeHtml(p.name)}</span>
                    <span class="person-mini-gender ${p.gender}">${p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác'}</span>
                    <div class="person-mini-controls">
                      <input type="range" min="0" max="10" step="0.5" value="${p.weight ?? 1}" class="person-weight-slider styled-slider" data-pid="${p.id}" />
                      <input type="number" min="0" max="10" step="0.5" value="${p.weight ?? 1}" class="person-weight-num-input" data-pid="${p.id}" />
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
            <textarea id="quips-textarea" class="import-textarea" rows="4">${quips.join('\n')}</textarea>
            <div class="paste-actions">
              <button id="btn-save-quips" class="btn-pill-action">Lưu câu thoại</button>
              <button id="btn-reset-quips" class="btn-pill-action danger">Khôi phục mặc định</button>
            </div>
          </div>

          <div class="advanced-section-header" style="margin-top: 24px;">
            <span class="advanced-section-title">🐮 Thoại Chú Bò Phi Công UFO (Cow Pilot Dialogue)</span>
            <span style="font-size: 12px; color: #7F5571; display: block; margin-top: 4px;">Tùy chỉnh lời thoại của chú bò khi lái đĩa bay qua 4 giai đoạn (mỗi câu 1 dòng):</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 8px;">
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">1. Khóa mục tiêu (Lock Target):</label>
              <textarea id="cow-lock-target-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${(cowDialogue?.lockTarget || []).join('\n')}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">2. Kéo cần gạt / Bật máy hút (Pull / Suction):</label>
              <textarea id="cow-pull-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${(cowDialogue?.pull || []).join('\n')}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">3. Bắt trúng nạn nhân (Catch Winner):</label>
              <textarea id="cow-catch-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${(cowDialogue?.catch || []).join('\n')}</textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 700; color: #562B46;">4. Tạm biệt / Bay đi (Farewell):</label>
              <textarea id="cow-farewell-textarea" class="import-textarea" rows="3" placeholder="Nhập mỗi câu thoại trên một dòng...">${(cowDialogue?.farewell || []).join('\n')}</textarea>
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
            ${modeSelectionHtml}
            ${modeWeightsHtml}
            ${actorScaleHtml}
            ${clawSpeedHtml}
            ${cameraAndTributeHtml}
            ${dramaHtml}
            ${qualityHtml}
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

    // Helper cập nhật trạng thái radio-card in-place mà không cần dựng lại cả panel
    const updateRadioGroup = (groupSelector: string, clickedCard: HTMLElement | null) => {
      if (!clickedCard) return;
      const group = this.container.querySelector(groupSelector);
      if (!group) return;
      group.querySelectorAll('.radio-card').forEach((card) => {
        card.classList.remove('active');
        card.setAttribute('aria-checked', 'false');
      });
      clickedCard.classList.add('active');
      clickedCard.setAttribute('aria-checked', 'true');
    };

    // 1. Mode Selection Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-mode-selection .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        if (target.classList.contains('disabled')) return;
        const modeVal = target.getAttribute('data-mode-val');
        if (modeVal) {
          updateRadioGroup('#group-mode-selection', target);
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
      }

      // Cập nhật cảnh báo nếu tất cả mode bị tắt
      const allModes = modeRegistry.getAll();
      const hasAny = PickEngine.hasAnyModeEnabled(allModes, currentWeights);
      let alertBox = document.getElementById('alert-no-modes-enabled');
      if (!hasAny && !alertBox) {
        alertBox = document.createElement('div');
        alertBox.className = 'settings-alert-warning';
        alertBox.id = 'alert-no-modes-enabled';
        alertBox.textContent = '⚠️ Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé.';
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
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ai_bi_hut_actor_scale', scaleVal);
          }
          this.updateConfigSafely({ actorScale: scaleVal } as any);
        }
      });
    });

    // 2c. Claw Speed Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-claw-speed .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        const speedVal = target.getAttribute('data-claw-speed');
        if (speedVal) {
          updateRadioGroup('#group-claw-speed', target);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ai_bi_hut_claw_speed', speedVal);
          }
          this.updateConfigSafely({ clawSpeed: speedVal } as any);
        }
      });
    });

    // 2d. 4N-04: Tribute Banner Switch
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
        } as any);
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
        this.updateConfigSafely({ cameraFocus: cameraFocusCheck.checked } as any);
      };
    }

    // 4K-02: TOKT Mode Switch
    const toktModeCheck = document.getElementById('check-tokt-mode') as HTMLInputElement | null;
    if (toktModeCheck) {
      toktModeCheck.onchange = () => {
        this.updateConfigSafely({ toktMode: toktModeCheck.checked });
      };
    }

    // 4. Drama Level Radio Cards (Cập nhật in-place)
    this.container.querySelectorAll('#group-drama-level .radio-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const target = (e.currentTarget as HTMLElement);
        const dramaVal = target.getAttribute('data-drama-val') as DramaLevel;
        if (dramaVal) {
          updateRadioGroup('#group-drama-level', target);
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
          const reducedEffects = qualityVal === 'thap';
          this.updateConfigSafely({ qualityLevel: qualityVal, reducedEffects });
        }
      });
    });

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
            (b as HTMLElement).style.background = '#FFF7F2';
            (b as HTMLElement).style.color = '#562B46';
          });
          btn.classList.add('active');
          (btn as HTMLElement).style.background = '#F72585';
          (btn as HTMLElement).style.color = '#FFFFFF';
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
    const modeLabels: Record<string, string> = {
      none: 'Tự do (Ngẫu nhiên)',
      pair_mf: '👫 Cân bằng 1 Nam - 1 Nữ',
      only_female: '👩 Chỉ Nữ',
      only_male: '👨 Chỉ Nam',
      custom_quota: '⚙️ Tùy chỉnh X Nam + Y Nữ',
    };

    conditionCards.forEach((card) => {
      (card as HTMLElement).onclick = (e) => {
        const target = e.target as HTMLElement;
        if (target && target.closest('.condition-custom-quota-inline')) {
          return;
        }
        const val = (card.getAttribute('data-condition-option') || card.getAttribute('data-condition-val')) as any;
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
            badgeEl.textContent = modeLabels[val] || val;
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
      const row = this.container.querySelector(`[data-person-row="${pid}"]`);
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
        const numInput = this.container.querySelector(`.person-weight-num-input[data-pid="${pid}"]`) as HTMLInputElement | null;
        if (numInput) numInput.value = target.value;
        if (pid) handlePersonWeightChange(pid, parseFloat(target.value));
      });
    });

    this.container.querySelectorAll('.person-weight-num-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const pid = target.getAttribute('data-pid');
        const slider = this.container.querySelector(`.person-weight-slider[data-pid="${pid}"]`) as HTMLInputElement | null;
        if (slider) slider.value = target.value;
        if (pid) handlePersonWeightChange(pid, parseFloat(target.value));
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
        saveCowBtn.textContent = 'Đã lưu ✓';
        setTimeout(() => {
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
        resetCowBtn.textContent = 'Đã khôi phục ✓';
        setTimeout(() => {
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
