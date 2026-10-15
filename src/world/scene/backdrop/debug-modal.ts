import { backdrop } from './backdrop-controller';
import type { BackdropEffectName } from './types';
import { store } from '../../../core/store';

export class BackdropDebugModal {
  private modalElement: HTMLElement | null = null;
  private toggleButton: HTMLElement | null = null;
  public isOpen: boolean = false;

  private state = {
    shakeIntensity: 0.8,
    shakeDuration: 2.5,
    dimIntensity: 0.75,
    blackoutIntensity: 0.85,
    flickerIntensity: 0.8,
    windIntensity: 0.85,
    tintIntensity: 0.7,
    tintColor: '#9c27b0',
    raysIntensity: 0.8,
    raysColor: '#fffae0',
    glowIntensity: 0.85,
    glowColor: '#ffe066',
    waterLevelIntensity: 0.65,
  };

  constructor() {
    this.createFloatingTrigger();
    this.bindKeyboardShortcut();
  }

  private createFloatingTrigger(): void {
    if (typeof document === 'undefined') return;

    const existingBtn = document.getElementById('btn-backdrop-lab-trigger');
    if (existingBtn) existingBtn.remove();

    const btn = document.createElement('button');
    btn.id = 'btn-backdrop-lab-trigger';
    btn.className = 'btn-backdrop-lab-trigger';
    btn.title = 'Mở Phòng Thử Hiệu Ứng Nền (Phím F6)';
    btn.innerHTML = `🎨 <span>Thử Nền (F6)</span>`;
    btn.style.cssText = `
      position: fixed;
      bottom: 74px;
      right: 18px;
      z-index: 9998;
      background: linear-gradient(135deg, #6B3A5B 0%, #4A233E 100%);
      color: #FFE8A3;
      border: 2px solid #FFE8A3;
      border-radius: 999px;
      padding: 7px 15px;
      font-family: 'Baloo 2', cursive, system-ui, sans-serif;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 4px 14px rgba(74, 35, 62, 0.4);
      transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;

    btn.addEventListener('mouseenter', () => {
      btn.style.transform = 'scale(1.06) translateY(-2px)';
      btn.style.boxShadow = '0 6px 18px rgba(74, 35, 62, 0.55)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'scale(1.0) translateY(0)';
      btn.style.boxShadow = '0 4px 14px rgba(74, 35, 62, 0.4)';
    });
    btn.addEventListener('click', () => {
      this.toggle();
    });

    document.body.appendChild(btn);
    this.toggleButton = btn;
  }

  private bindKeyboardShortcut(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'F6') {
        e.preventDefault();
        this.toggle();
      }
    });

    // Dev helper on window
    (window as unknown as Record<string, unknown>).openBackdropLab = () => this.show();
    (window as unknown as Record<string, unknown>).closeBackdropLab = () => this.close();
  }

  public toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.show();
    }
  }

  public show(): void {
    this.isOpen = true;
    if (!this.modalElement) {
      this.render();
    } else {
      this.modalElement.style.display = 'flex';
    }
  }

  public close(): void {
    this.isOpen = false;
    if (this.modalElement) {
      this.modalElement.style.display = 'none';
    }
  }

  private render(): void {
    if (typeof document === 'undefined') return;

    const modal = document.createElement('div');
    modal.id = 'backdrop-lab-modal';
    modal.className = 'backdrop-lab-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(40, 20, 35, 0.45);
      backdrop-filter: blur(5px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      box-sizing: border-box;
    `;

    const isReduced = Boolean(store.getState()?.config?.reducedEffects);

    modal.innerHTML = `
      <div class="backdrop-lab-card" style="
        background: #FFFDF9;
        border: 3px solid #6B3A5B;
        border-radius: 20px;
        width: 100%;
        max-width: 680px;
        max-height: 88vh;
        overflow-y: auto;
        box-shadow: 0 16px 36px rgba(107, 58, 91, 0.35);
        display: flex;
        flex-direction: column;
        color: #4A233E;
        font-family: 'Baloo 2', cursive, system-ui, sans-serif;
      ">
        <!-- HEADER -->
        <div style="
          padding: 14px 20px;
          background: #FFE8A3;
          border-bottom: 2px solid #6B3A5B;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 16px 16px 0 0;
        ">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 22px;">🎨</span>
            <h2 style="margin: 0; font-size: 18px; font-weight: 800; color: #4A233E;">
              PHÒNG THỬ HIỆU ỨNG NỀN (Backdrop Lab)
            </h2>
          </div>
          <button id="btn-lab-close" style="
            background: #FF7597;
            border: 2px solid #6B3A5B;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            font-size: 14px;
            font-weight: 800;
            color: #ffffff;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          ">✕</button>
        </div>

        <div style="padding: 18px; display: flex; flex-direction: column; gap: 16px;">
          <!-- 1. BỘ PHỐI HỢP NHIỀU HIỆU ỨNG (PRESETS) -->
          <div style="
            background: #F8F1EB;
            border: 2px solid #6B3A5B;
            border-radius: 14px;
            padding: 12px 14px;
          ">
            <div style="font-weight: 800; font-size: 14px; margin-bottom: 8px; color: #6B3A5B; display: flex; justify-content: space-between;">
              <span>⚡ PHỐI HỢP NHIỀU HIỆU ỨNG CÙNG LÚC (PRESETS)</span>
              <span style="font-size: 11px; opacity: 0.75;">Click để thử ngay</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(135px, 1fr)); gap: 8px;">
              <button class="btn-lab-preset" data-preset="ufo" style="${this.presetBtnStyle('#8A2BE2')}">
                🛸 UFO Đổ Bộ
              </button>
              <button class="btn-lab-preset" data-preset="tsunami" style="${this.presetBtnStyle('#0097A7')}">
                🌊 Sóng Thần Dâng
              </button>
              <button class="btn-lab-preset" data-preset="dog" style="${this.presetBtnStyle('#FF8F00')}">
                🐕 Aura Cụ Chó
              </button>
              <button class="btn-lab-preset" data-preset="claw" style="${this.presetBtnStyle('#E91E63')}">
                🕹️ Máy Gắp Arcade
              </button>
              <button class="btn-lab-preset" data-preset="storm" style="${this.presetBtnStyle('#455A64')}">
                ⛈️ Giông Bão NEU
              </button>
              <button id="btn-lab-reset-all" style="${this.presetBtnStyle('#D32F2F', true)}">
                ☀️ Reset Về Bình Thường
              </button>
            </div>
          </div>

          <!-- 2. THỬ TỪNG HIỆU ỨNG ĐỘC LẬP -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="font-weight: 800; font-size: 14px; color: #6B3A5B;">
              🎛️ ĐIỀU KHIỂN ĐỘC LẬP TỪNG HIỆU ỨNG
            </div>

            <!-- Shake -->
            ${this.renderEffectRow('shake', '📳 Rung lắc Parallax (Shake)', [
              { label: 'Cường độ', id: 'slider-shake-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.shakeIntensity },
              { label: 'Thời lượng (s)', id: 'slider-shake-duration', min: 0, max: 8, step: 0.5, val: this.state.shakeDuration },
            ])}

            <!-- Dim -->
            ${this.renderEffectRow('dim', '🌑 Tối sầm dần (Dim)', [
              { label: 'Độ tối', id: 'slider-dim-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.dimIntensity },
            ])}

            <!-- Blackout -->
            ${this.renderEffectRow('blackout', '💡 Mất điện chớp tắt (Blackout)', [
              { label: 'Cường độ', id: 'slider-blackout-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.blackoutIntensity },
            ])}

            <!-- Flicker -->
            ${this.renderEffectRow('flicker', '⚡ Ánh sáng chập chờn (Flicker)', [
              { label: 'Tốc độ', id: 'slider-flicker-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.flickerIntensity },
            ])}

            <!-- Wind -->
            ${this.renderEffectRow('wind', '🍃 Gió mạnh & lá bụi bay (Wind)', [
              { label: 'Sức gió', id: 'slider-wind-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.windIntensity },
            ])}

            <!-- Tint -->
            ${this.renderEffectRow('tint', '🎨 Đổi tông màu cảnh (Tint)', [
              { label: 'Độ đậm', id: 'slider-tint-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.tintIntensity },
            ], `
              <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
                <span>Màu:</span>
                <input type="color" id="input-tint-color" value="${this.state.tintColor}" style="border: 1px solid #6B3A5B; border-radius: 4px; cursor: pointer; width: 28px; height: 22px; padding: 0;">
                <button class="btn-color-quick" data-color="#9C27B0" style="${this.colorQuickStyle('#9C27B0')}" title="Tím UFO"></button>
                <button class="btn-color-quick" data-color="#00BCD4" style="${this.colorQuickStyle('#00BCD4')}" title="Aqua Sóng Thần"></button>
                <button class="btn-color-quick" data-color="#FFB300" style="${this.colorQuickStyle('#FFB300')}" title="Vàng Cụ Chó"></button>
                <button class="btn-color-quick" data-color="#FF4081" style="${this.colorQuickStyle('#FF4081')}" title="Hồng Claw"></button>
              </div>
            `)}

            <!-- Light Rays -->
            ${this.renderEffectRow('lightRays', '☀️ Tia sáng thiên triệu (Light Rays)', [
              { label: 'Cường độ', id: 'slider-rays-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.raysIntensity },
            ])}

            <!-- Glow -->
            ${this.renderEffectRow('glow', '✨ Viền sáng kiến trúc (Glow)', [
              { label: 'Cường độ', id: 'slider-glow-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.glowIntensity },
            ])}

            <!-- Water Level -->
            ${this.renderEffectRow('waterLevel', '🌊 Mực nước dâng ngập (Water Level)', [
              { label: 'Mực nước', id: 'slider-water-intensity', min: 0.1, max: 1.0, step: 0.05, val: this.state.waterLevelIntensity },
            ])}
          </div>

          <!-- FOOTER: REDUCED EFFECTS TOGGLE -->
          <div style="
            background: #FDF4E3;
            border-top: 1px dashed #6B3A5B;
            padding-top: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 13px;
          ">
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
              <input type="checkbox" id="check-lab-reduced" ${isReduced ? 'checked' : ''} style="accent-color: #6B3A5B; width: 16px; height: 16px;">
              <span>Kiểm thử chế độ <strong>Giảm hiệu ứng (Reduced Effects)</strong></span>
            </label>
            <span style="font-size: 11px; opacity: 0.8;">Hotkeys: F6 mở/đóng · F4 đổi cảnh NEU</span>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modalElement = modal;

    this.bindModalEvents();
  }

  private renderEffectRow(
    effectName: BackdropEffectName,
    title: string,
    sliders: { label: string; id: string; min: number; max: number; step: number; val: number }[],
    extraHtml: string = ''
  ): string {
    return `
      <div class="lab-effect-row" data-effect="${effectName}" style="
        background: #FFFFFF;
        border: 1.5px solid #E6D5C7;
        border-radius: 10px;
        padding: 8px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      ">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <span style="font-weight: 700; font-size: 13px; color: #4A233E;">${title}</span>
          <div style="display: flex; gap: 6px;">
            <button class="btn-lab-trigger" data-trigger="${effectName}" style="${this.actionBtnStyle('#70D6C3', '#1B4D43')}">
              Bật
            </button>
            <button class="btn-lab-stop" data-stop="${effectName}" style="${this.actionBtnStyle('#FFE8A3', '#6B3A5B')}">
              Tắt
            </button>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
          ${sliders
            .map(
              (s) => `
            <div style="display: flex; align-items: center; gap: 6px; font-size: 12px;">
              <span>${s.label}:</span>
              <input type="range" id="${s.id}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.val}" style="accent-color: #6B3A5B; width: 85px;">
              <span id="${s.id}-val" style="font-weight: 700; min-width: 28px;">${s.val}</span>
            </div>
          `
            )
            .join('')}
          ${extraHtml}
        </div>
      </div>
    `;
  }

  private bindModalEvents(): void {
    if (!this.modalElement) return;

    // Close button & outside click
    const closeBtn = this.modalElement.querySelector('#btn-lab-close');
    closeBtn?.addEventListener('click', () => this.close());

    this.modalElement.addEventListener('click', (e) => {
      if (e.target === this.modalElement) {
        this.close();
      }
    });

    // Sliders value listeners
    this.bindSlider('slider-shake-intensity', (val) => (this.state.shakeIntensity = val));
    this.bindSlider('slider-shake-duration', (val) => (this.state.shakeDuration = val));
    this.bindSlider('slider-dim-intensity', (val) => (this.state.dimIntensity = val));
    this.bindSlider('slider-blackout-intensity', (val) => (this.state.blackoutIntensity = val));
    this.bindSlider('slider-flicker-intensity', (val) => (this.state.flickerIntensity = val));
    this.bindSlider('slider-wind-intensity', (val) => (this.state.windIntensity = val));
    this.bindSlider('slider-tint-intensity', (val) => (this.state.tintIntensity = val));
    this.bindSlider('slider-rays-intensity', (val) => (this.state.raysIntensity = val));
    this.bindSlider('slider-glow-intensity', (val) => (this.state.glowIntensity = val));
    this.bindSlider('slider-water-intensity', (val) => (this.state.waterLevelIntensity = val));

    // Color inputs
    const tintColorInput = this.modalElement.querySelector('#input-tint-color') as HTMLInputElement | null;
    tintColorInput?.addEventListener('input', () => {
      this.state.tintColor = tintColorInput.value;
    });

    const quickColorBtns = this.modalElement.querySelectorAll('.btn-color-quick');
    quickColorBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-color');
        if (hex) {
          this.state.tintColor = hex;
          if (tintColorInput) tintColorInput.value = hex;
        }
      });
    });

    // Triggers
    const triggerBtns = this.modalElement.querySelectorAll('.btn-lab-trigger');
    triggerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const eff = btn.getAttribute('data-trigger') as BackdropEffectName;
        this.triggerIndividualEffect(eff);
      });
    });

    // Stops
    const stopBtns = this.modalElement.querySelectorAll('.btn-lab-stop');
    stopBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const eff = btn.getAttribute('data-stop') as BackdropEffectName;
        backdrop.resetEffect(eff);
      });
    });

    // Presets
    const presetBtns = this.modalElement.querySelectorAll('.btn-lab-preset');
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset');
        this.applyPreset(preset);
      });
    });

    // Reset All
    const resetAllBtn = this.modalElement.querySelector('#btn-lab-reset-all');
    resetAllBtn?.addEventListener('click', () => {
      backdrop.resetAllEffects();
    });

    // Reduced effects toggle
    const reducedCheck = this.modalElement.querySelector('#check-lab-reduced') as HTMLInputElement | null;
    reducedCheck?.addEventListener('change', () => {
      store.updateConfig({ reducedEffects: reducedCheck.checked });
    });
  }

  private bindSlider(id: string, onChange: (val: number) => void): void {
    if (!this.modalElement) return;
    const input = this.modalElement.querySelector(`#${id}`) as HTMLInputElement | null;
    const label = this.modalElement.querySelector(`#${id}-val`);
    if (input && label) {
      input.addEventListener('input', () => {
        const num = parseFloat(input.value);
        label.textContent = String(num);
        onChange(num);
      });
    }
  }

  private triggerIndividualEffect(name: BackdropEffectName): void {
    switch (name) {
      case 'shake':
        backdrop.setEffect('shake', { intensity: this.state.shakeIntensity, duration: this.state.shakeDuration });
        break;
      case 'dim':
        backdrop.setEffect('dim', { intensity: this.state.dimIntensity });
        break;
      case 'blackout':
        backdrop.setEffect('blackout', { intensity: this.state.blackoutIntensity });
        break;
      case 'flicker':
        backdrop.setEffect('flicker', { intensity: this.state.flickerIntensity });
        break;
      case 'wind':
        backdrop.setEffect('wind', { intensity: this.state.windIntensity });
        break;
      case 'tint': {
        const hex = parseInt(this.state.tintColor.replace('#', ''), 16);
        backdrop.setEffect('tint', { intensity: this.state.tintIntensity, color: hex });
        break;
      }
      case 'lightRays': {
        const hex = parseInt(this.state.raysColor.replace('#', ''), 16);
        backdrop.setEffect('lightRays', { intensity: this.state.raysIntensity, color: hex });
        break;
      }
      case 'glow': {
        const hex = parseInt(this.state.glowColor.replace('#', ''), 16);
        backdrop.setEffect('glow', { intensity: this.state.glowIntensity, color: hex });
        break;
      }
      case 'waterLevel':
        backdrop.setEffect('waterLevel', { intensity: this.state.waterLevelIntensity });
        break;
    }
  }

  public applyPreset(presetName: string | null): void {
    backdrop.resetAllEffects();

    switch (presetName) {
      case 'ufo':
        backdrop.setEffect('dim', { intensity: 0.85 });
        backdrop.setEffect('tint', { intensity: 0.8, color: 0x9c27b0 });
        backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
        backdrop.setEffect('flicker', { intensity: 0.75 });
        backdrop.setEffect('shake', { intensity: 0.5, duration: 3.5 });
        break;

      case 'tsunami':
        backdrop.setEffect('waterLevel', { intensity: 0.85 });
        backdrop.setEffect('tint', { intensity: 0.7, color: 0x00bcd4 });
        backdrop.setEffect('wind', { intensity: 0.75 });
        backdrop.setEffect('lightRays', { intensity: 0.5, color: 0x80deea });
        break;

      case 'dog':
        backdrop.setEffect('dim', { intensity: 0.45 });
        backdrop.setEffect('tint', { intensity: 0.6, color: 0xffb300 });
        backdrop.setEffect('glow', { intensity: 1.0, color: 0xffe082 });
        backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xfff8e1 });
        break;

      case 'claw':
        backdrop.setEffect('flicker', { intensity: 0.9 });
        backdrop.setEffect('tint', { intensity: 0.65, color: 0xff4081 });
        backdrop.setEffect('shake', { intensity: 0.45, duration: 2.0 });
        break;

      case 'storm':
        backdrop.setEffect('dim', { intensity: 0.85 });
        backdrop.setEffect('wind', { intensity: 1.0 });
        backdrop.setEffect('shake', { intensity: 0.75 });
        backdrop.setEffect('blackout', { intensity: 0.8, duration: 3.0 });
        break;
    }
  }

  private presetBtnStyle(color: string, isDanger: boolean = false): string {
    return `
      background: ${isDanger ? '#FFCDD2' : '#FFFFFF'};
      color: ${isDanger ? '#B71C1C' : color};
      border: 2px solid ${isDanger ? '#D32F2F' : '#6B3A5B'};
      border-radius: 8px;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.06);
      transition: transform 0.15s ease;
    `;
  }

  private actionBtnStyle(bg: string, fg: string): string {
    return `
      background: ${bg};
      color: ${fg};
      border: 1.5px solid #6B3A5B;
      border-radius: 6px;
      padding: 3px 10px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    `;
  }

  private colorQuickStyle(color: string): string {
    return `
      background: ${color};
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1.5px solid #6B3A5B;
      cursor: pointer;
      padding: 0;
    `;
  }

  public destroy(): void {
    if (this.modalElement && this.modalElement.parentNode) {
      this.modalElement.parentNode.removeChild(this.modalElement);
      this.modalElement = null;
    }
    if (this.toggleButton && this.toggleButton.parentNode) {
      this.toggleButton.parentNode.removeChild(this.toggleButton);
      this.toggleButton = null;
    }
  }
}
