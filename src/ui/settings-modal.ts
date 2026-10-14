import { store } from '../core/store';
import { modeRegistry } from '../modes/registry';
import { DEFAULT_QUIPS } from '../core/quips';
import type { DramaLevel } from '../core/types';
import { soundEffects } from '../audio/sound-effects';
import { replaceSelectWithDropdown } from './custom-dropdown';
import { icons } from './icons';

export class SettingsModal {
  private container: HTMLElement;
  public isOpen: boolean = false;

  constructor(container: HTMLElement) {
    this.container = container;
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

    const config = store.getState().config;
    const quips = store.getState().quips;
    const allModes = modeRegistry.getAll();

    const savedScale =
      typeof localStorage !== 'undefined'
        ? (localStorage.getItem('ai_bi_hut_result_scale') ?? 'large')
        : 'large';
    const spaceDirectNext =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_space_direct_next') !== 'false'
        : true;

    const modeOptionsHtml = [
      `<option value="surprise" ${config.modeSelection === 'surprise' ? 'selected' : ''}>Bất ngờ (Ngẫu nhiên có trọng số)</option>`,
      ...allModes.map(
        (m) =>
          `<option value="${m.id}" ${config.modeSelection === m.id ? 'selected' : ''}>${m.name}</option>`
      ),
    ].join('');

    const modeWeightsHtml = allModes
      .map((m) => {
        const weight = config.modeWeights[m.id] ?? m.weight ?? 1;
        return `
          <div class="mode-weight-item">
            <span class="mode-weight-name">${m.name}</span>
            <input type="range" min="1" max="10" value="${weight}" class="styled-slider mode-weight-slider" data-mode="${m.id}" />
            <span class="mode-weight-val" id="val-mode-${m.id}">${weight}</span>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="modal-backdrop" id="settings-modal-backdrop">
        <div class="modal-panel settings-panel" role="dialog" aria-modal="true" aria-label="Cài đặt cấu hình trò chơi">
          <div class="modal-header">
            <h2 class="modal-title">${icons.settings} <span>Cài Đặt Trò Chơi</span></h2>
            <button class="modal-close-btn" id="btn-close-settings-modal">${icons.close}</button>
          </div>

          <div class="modal-body settings-body">
            <!-- 1. SỐ NGƯỜI MỖI LƯỢT -->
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

            <!-- 2. LOẠI NGƯỜI TRÚNG -->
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

            <!-- 3. CHẾ ĐỘ HOẠT HỌA -->
            <div class="setting-row vertical">
              <div class="setting-info">
                <span class="setting-label">Chế độ hoạt họa (Mode)</span>
                <span class="setting-desc">Chọn mode cụ thể hoặc để hệ thống chọn ngẫu nhiên bất ngờ</span>
              </div>
              <select id="select-mode-selection" class="styled-select full-width">
                ${modeOptionsHtml}
              </select>

              ${
                config.modeSelection === 'surprise'
                  ? `<div class="mode-weights-container">
                      <span class="sub-label">Trọng số xuất hiện khi bốc Bất ngờ:</span>
                      ${modeWeightsHtml}
                    </div>`
                  : ''
              }
            </div>

            <!-- CỠ HIỂN THỊ KẾT QUẢ CHO MÁY CHIẾU -->
            <div class="setting-row vertical">
              <div class="setting-info">
                <span class="setting-label">Cỡ hiển thị popup kết quả</span>
                <span class="setting-desc">Tối ưu cho máy chiếu hoặc màn hình hội trường từ xa</span>
              </div>
              <select id="select-result-scale" class="styled-select full-width">
                <option value="projector" ${savedScale === 'projector' ? 'selected' : ''}>Rất lớn (Máy chiếu / Hội trường)</option>
                <option value="large" ${savedScale === 'large' ? 'selected' : ''}>Lớn (Màn hình lớn / TV)</option>
                <option value="medium" ${savedScale === 'medium' ? 'selected' : ''}>Vừa (Laptop / Mặc định gọn)</option>
              </select>
            </div>

            <!-- PHÍM TẮT SPACE KHI HIỆN KẾT QUẢ -->
            <div class="setting-row">
              <div class="setting-info">
                <span class="setting-label">Phím Space: Đóng & Bốc tiếp ngay</span>
                <span class="setting-desc">Bấm Space trên popup kết quả để bắt đầu lượt mới trong 1 thao tác (tắt: chỉ đóng popup)</span>
              </div>
              <label class="switch-toggle">
                <input type="checkbox" id="check-space-direct-next" ${spaceDirectNext ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>

            <!-- 4. NGƯỜI HỆ SỐ 0 TRONG CẢNH -->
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

            <!-- 5. NGƯỜI QUA ĐƯỜNG (FILLERS) -->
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

            <!-- 6. MỨC ĐỘ KỊCH TÍNH -->
            <div class="setting-row">
              <div class="setting-info">
                <span class="setting-label">Mức độ kịch tính</span>
                <span class="setting-desc">Nhịp điệu rung lắc và hạt tung tóe</span>
              </div>
              <div class="drama-btn-group">
                <button class="drama-btn ${config.dramaLevel === 'thap' ? 'active' : ''}" data-drama="thap">Thấp</button>
                <button class="drama-btn ${config.dramaLevel === 'vua' ? 'active' : ''}" data-drama="vua">Vừa</button>
                <button class="drama-btn ${config.dramaLevel === 'cao' ? 'active' : ''}" data-drama="cao">Cao</button>
              </div>
            </div>

            <!-- 7. ÂM THANH & ÂM LƯỢNG -->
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

            <!-- 8. GAG QUẦN ÁO AN TOÀN -->
            <div class="setting-row">
              <div class="setting-info">
                <span class="setting-label">Trò đùa trang phục (Gag quần/váy)</span>
                <span class="setting-desc">Luôn có lớp quần đùi bảo hộ chấm bi bên trong, không hở hang</span>
              </div>
              <label class="switch-toggle">
                <input type="checkbox" id="check-clothing-gag" ${config.clothingGagAllowed ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>

            <!-- 9. CÂU THOẠI HÀI HƯỚC -->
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

            <!-- 10. TÙY CHỈNH KHO CÂU THOẠI -->
            <details class="paste-import-box">
              <summary class="paste-summary">Chỉnh sửa kho câu thoại hài hước (${quips.length} câu)</summary>
              <div class="paste-content">
                <textarea id="quips-textarea" class="import-textarea" rows="4">${quips.join('\n')}</textarea>
                <div class="paste-actions">
                  <button id="btn-save-quips" class="btn-pill-action">Lưu câu thoại</button>
                  <button id="btn-reset-quips" class="btn-pill-action danger">Khôi phục mặc định</button>
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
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

    // Picks slider
    const picksSlider = document.getElementById('input-picks-per-round') as HTMLInputElement | null;
    const picksDisplay = document.getElementById('display-picks-per-round');
    if (picksSlider && picksDisplay) {
      picksSlider.oninput = () => {
        const val = parseInt(picksSlider.value, 10);
        picksDisplay.textContent = `${val} người`;
        store.updateConfig({ picksPerRound: val });
      };
    }

    // Remove after pick
    const removeCheck = document.getElementById('check-remove-after-pick') as HTMLInputElement | null;
    if (removeCheck) {
      removeCheck.onchange = () => store.updateConfig({ removeAfterPick: removeCheck.checked });
    }

    // Mode selection (custom cartoon dropdown)
    const modeSelect = document.getElementById('select-mode-selection') as HTMLSelectElement | null;
    if (modeSelect) {
      replaceSelectWithDropdown(modeSelect, (val) => {
        store.updateConfig({ modeSelection: val });
        this.render();
      });
    }

    // Result scale selection (custom cartoon dropdown)
    const scaleSelect = document.getElementById('select-result-scale') as HTMLSelectElement | null;
    if (scaleSelect) {
      replaceSelectWithDropdown(scaleSelect, (val) => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('ai_bi_hut_result_scale', val);
        }
      });
    }

    // Space direct next toggle
    const spaceCheck = document.getElementById('check-space-direct-next') as HTMLInputElement | null;
    if (spaceCheck) {
      spaceCheck.onchange = () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('ai_bi_hut_space_direct_next', spaceCheck.checked ? 'true' : 'false');
        }
      };
    }

    // Show zero weight in scene toggle
    const zeroWeightCheck = document.getElementById('check-show-zero-weight') as HTMLInputElement | null;
    if (zeroWeightCheck) {
      zeroWeightCheck.onchange = () => {
        store.updateConfig({ showZeroWeightInScene: zeroWeightCheck.checked });
      };
    }

    // Mode weights sliders
    this.container.querySelectorAll('.mode-weight-slider').forEach((slider) => {
      slider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        const modeId = target.getAttribute('data-mode');
        const val = parseInt(target.value, 10);
        if (modeId) {
          const displayEl = document.getElementById(`val-mode-${modeId}`);
          if (displayEl) displayEl.textContent = String(val);
          const currentWeights = { ...store.getState().config.modeWeights, [modeId]: val };
          store.updateConfig({ modeWeights: currentWeights });
        }
      });
    });

    // Fillers slider
    const fillerSlider = document.getElementById('input-filler-count') as HTMLInputElement | null;
    const fillerDisplay = document.getElementById('display-filler-count');
    if (fillerSlider && fillerDisplay) {
      fillerSlider.oninput = () => {
        const val = parseInt(fillerSlider.value, 10);
        fillerDisplay.textContent = `${val} người`;
        store.updateConfig({ fillerCount: val });
      };
    }

    // Drama level buttons
    this.container.querySelectorAll('.drama-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLButtonElement;
        const level = target.getAttribute('data-drama') as DramaLevel;
        if (level) {
          store.updateConfig({ dramaLevel: level });
          this.render();
        }
      });
    });

    // Checkboxes
    const soundCheck = document.getElementById('check-sound-on') as HTMLInputElement | null;
    if (soundCheck) soundCheck.onchange = () => store.updateConfig({ soundOn: soundCheck.checked });

    const volumeSlider = document.getElementById('input-sound-volume') as HTMLInputElement | null;
    const volumeDisplay = document.getElementById('display-sound-volume');
    if (volumeSlider && volumeDisplay) {
      volumeSlider.oninput = () => {
        const val = parseInt(volumeSlider.value, 10);
        volumeDisplay.textContent = `${val}%`;
        const volFloat = Math.max(0, Math.min(1, val / 100));
        store.updateConfig({ soundVolume: volFloat });
        soundEffects.setVolume(volFloat);
      };
    }

    const reducedEffectsCheck = document.getElementById('check-reduced-effects') as HTMLInputElement | null;
    if (reducedEffectsCheck) {
      reducedEffectsCheck.onchange = () => store.updateConfig({ reducedEffects: reducedEffectsCheck.checked });
    }

    const clothingGagCheck = document.getElementById('check-clothing-gag') as HTMLInputElement | null;
    if (clothingGagCheck) {
      clothingGagCheck.onchange = () => store.updateConfig({ clothingGagAllowed: clothingGagCheck.checked });
    }

    const showQuipsCheck = document.getElementById('check-show-quips') as HTMLInputElement | null;
    if (showQuipsCheck) {
      showQuipsCheck.onchange = () => store.updateConfig({ showFunnyCaptions: showQuipsCheck.checked });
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
  }
}
