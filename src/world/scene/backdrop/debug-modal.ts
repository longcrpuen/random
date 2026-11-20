import { backdrop } from './backdrop-controller';
import type { BackdropEffectName } from './types';
import { store } from '../../../core/store';
import {
  toaA2LayerManager,
  TOA_A2_LAYER_MANIFEST,
  type ToaA2LayerId,
} from './a2-layers';
import {
  isTributeBannerActive,
  NHA_VAN_HOA_LAYER_MANIFEST,
  getCampusHierarchyState,
  setBgNeuMasterVisible,
  setBuildingGroupVisible,
  setBuildingDetailLayerVisible,
} from '../../neu-backdrop';

/**
 * PANEL THỬ NỀN (BACKDROP DEBUG PANEL) — PHASE 3f
 * 
 * - Thu gọn gọn gàng (rộng tối đa 240px), có thể thu nhỏ thành nút biểu tượng
 * - Ẩn mặc định, mở bằng tổ hợp phím Ctrl+Shift+B (hoặc F6, hoặc hàm dev)
 * - Không che khuất màn hình (không có lớp nền phủ toàn màn hình, pointer-events tự do)
 * - Tích hợp bộ kiểm tra 7 lớp Tòa A2 theo manifest từ dưới lên
 * - Tích hợp bật/tắt Băng rôn tri ân 20/10 và Trình kiểm tra phong cách (Style Inspector)
 */
export class BackdropDebugModal {
  private panelElement: HTMLElement | null = null;
  private miniPillElement: HTMLElement | null = null;
  private styleInspectorModal: HTMLElement | null = null;
  public isOpen: boolean = false;
  public isCollapsed: boolean = false;

  private handleKeyDown = (e: KeyboardEvent): void => {
    // Phím tắt chính: Ctrl + Shift + B (Backdrop)
    if (e.ctrlKey && e.shiftKey && (e.key === 'B' || e.key === 'b')) {
      e.preventDefault();
      this.toggle();
    }
    // Phím tắt phụ tương thích ngược: F6
    else if (e.key === 'F6') {
      e.preventDefault();
      this.toggle();
    }
  };

  constructor() {
    this.bindKeyboardShortcut();
    this.exposeDevHelpers();
  }

  private bindKeyboardShortcut(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', this.handleKeyDown);
  }

  private exposeDevHelpers(): void {
    if (typeof window === 'undefined') return;
    const w = window as unknown as Record<string, unknown>;
    w.openBackdropLab = () => this.show();
    w.closeBackdropLab = () => this.close();
    w.toggleBackdropDebug = () => this.toggle();
    w.openStyleInspector = () => this.openStyleInspector();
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
    if (!this.panelElement) {
      this.render();
    } else {
      this.panelElement.style.display = this.isCollapsed ? 'none' : 'flex';
      if (this.miniPillElement) {
        this.miniPillElement.style.display = this.isCollapsed ? 'flex' : 'none';
      }
    }
  }

  public close(): void {
    this.isOpen = false;
    if (this.panelElement) {
      this.panelElement.style.display = 'none';
    }
    if (this.miniPillElement) {
      this.miniPillElement.style.display = 'none';
    }
  }

  public setCollapsed(collapsed: boolean): void {
    this.isCollapsed = collapsed;
    if (this.panelElement) {
      this.panelElement.style.display = collapsed ? 'none' : 'flex';
    }
    if (this.miniPillElement) {
      this.miniPillElement.style.display = collapsed ? 'flex' : 'none';
    }
  }

  private render(): void {
    if (typeof document === 'undefined') return;

    // 1. MINI PILL KHI THU GỌN
    const pill = document.createElement('div');
    pill.id = 'backdrop-debug-mini-pill';
    pill.style.cssText = `
      position: fixed;
      top: 14px;
      right: 14px;
      z-index: 99999;
      background: #6B3A5B;
      color: #FFE8A3;
      border: 2px solid #FFE8A3;
      border-radius: 999px;
      padding: 6px 12px;
      font-family: 'Baloo 2', cursive, system-ui, sans-serif;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: none;
      align-items: center;
      gap: 5px;
      box-shadow: 0 4px 14px rgba(74, 35, 62, 0.4);
      user-select: none;
    `;
    pill.innerHTML = `🎨 <span>Thử Nền</span>`;
    pill.addEventListener('click', () => this.setCollapsed(false));
    document.body.appendChild(pill);
    this.miniPillElement = pill;

    // 2. PANEL CHÍNH (RỘNG TỐI ĐA 240PX, KHÔNG CHE KHUẤT MÀN HÌNH)
    const panel = document.createElement('div');
    panel.id = 'backdrop-debug-panel';
    panel.style.cssText = `
      position: fixed;
      top: 14px;
      right: 14px;
      width: 236px;
      max-width: 240px;
      max-height: calc(100vh - 28px);
      background: rgba(255, 253, 249, 0.98);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border: 2px solid #6B3A5B;
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(107, 58, 91, 0.3);
      z-index: 99999;
      display: flex;
      flex-direction: column;
      font-family: 'Baloo 2', cursive, system-ui, sans-serif;
      color: #4A233E;
      box-sizing: border-box;
      overflow-y: auto;
      overflow-x: hidden;
      user-select: none;
    `;

    const isReduced = Boolean(store.getState()?.config?.reducedEffects);
    const tributeChecked = isTributeBannerActive();
    const hierarchy = getCampusHierarchyState();

    panel.innerHTML = `
      <!-- HEADER -->
      <div style="
        padding: 8px 12px;
        background: #FFE8A3;
        border-bottom: 2px solid #6B3A5B;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-radius: 12px 12px 0 0;
        position: sticky;
        top: 0;
        z-index: 2;
      ">
        <div style="display: flex; align-items: center; gap: 5px;">
          <span style="font-size: 15px;">🎨</span>
          <span style="font-weight: 800; font-size: 13px; color: #4A233E;">
            THỬ CẢNH QUAN
          </span>
        </div>
        <div style="display: flex; gap: 4px;">
          <button id="btn-lab-collapse" title="Thu nhỏ" style="
            background: #FFE8A3;
            border: 1.5px solid #6B3A5B;
            border-radius: 4px;
            width: 20px;
            height: 20px;
            font-size: 11px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          ">–</button>
          <button id="btn-lab-close" title="Đóng (Ctrl+Shift+B)" style="
            background: #FF7597;
            border: 1.5px solid #6B3A5B;
            border-radius: 4px;
            width: 20px;
            height: 20px;
            font-size: 11px;
            font-weight: 800;
            color: #ffffff;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          ">✕</button>
        </div>
      </div>

      <div style="padding: 10px; display: flex; flex-direction: column; gap: 10px; font-size: 12px;">
        <!-- PRESETS 1 CHẠM -->
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <div style="font-weight: 800; font-size: 11px; color: #6B3A5B; text-transform: uppercase;">
            ⚡ Presets Một Chạm
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
            <button class="btn-lab-preset" data-preset="ufo" style="${this.btnStyle('#8A2BE2')}">🛸 UFO</button>
            <button class="btn-lab-preset" data-preset="tsunami" style="${this.btnStyle('#0097A7')}">🌊 Sóng Thần</button>
            <button class="btn-lab-preset" data-preset="dog" style="${this.btnStyle('#FF8F00')}">🐕 Cụ Chó</button>
            <button class="btn-lab-preset" data-preset="claw" style="${this.btnStyle('#E91E63')}">🕹️ Máy Gắp</button>
            <button class="btn-lab-preset" data-preset="storm" style="${this.btnStyle('#455A64')}">⛈️ Giông Bão</button>
            <button id="btn-lab-reset-all" style="${this.btnStyle('#D32F2F', true)}">☀️ Reset Hết</button>
          </div>
        </div>

        <!-- 9 HIỆU ỨNG ĐỘC LẬP -->
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <div style="font-weight: 800; font-size: 11px; color: #6B3A5B; text-transform: uppercase;">
            🎛️ 9 Hiệu Ứng Nền
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
            <button class="btn-quick-effect" data-eff="shake" style="${this.effBtnStyle()}">📳 Rung (Shake)</button>
            <button class="btn-quick-effect" data-eff="dim" style="${this.effBtnStyle()}">🌑 Tối (Dim)</button>
            <button class="btn-quick-effect" data-eff="blackout" style="${this.effBtnStyle()}">💡 Mất điện</button>
            <button class="btn-quick-effect" data-eff="flicker" style="${this.effBtnStyle()}">⚡ Chớp nháy</button>
            <button class="btn-quick-effect" data-eff="wind" style="${this.effBtnStyle()}">🍃 Gió bão</button>
            <button class="btn-quick-effect" data-eff="tint" style="${this.effBtnStyle()}">🎨 Tint màu</button>
            <button class="btn-quick-effect" data-eff="lightRays" style="${this.effBtnStyle()}">☀️ Tia sáng</button>
            <button class="btn-quick-effect" data-eff="glow" style="${this.effBtnStyle()}">✨ Viền sáng</button>
            <button class="btn-quick-effect" data-eff="waterLevel" style="${this.effBtnStyle(), 'grid-column: span 2'}">🌊 Mực nước ngập</button>
          </div>
        </div>

        <!-- CÂY PHÂN CẤP CHA - CON 3 CẤP (BG NEU) - 4V-10 -->
        <div style="
          background: #F8F1EB;
          border: 1.5px solid #6B3A5B;
          border-radius: 8px;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        ">
          <!-- CẤP 1: MASTER ROOT -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #6B3A5B; padding-bottom: 4px;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-weight: 800; font-size: 11px; color: #6B3A5B;">
              <input type="checkbox" id="check-campus-master" ${hierarchy.bgNeuEnabled ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
              <span>🏫 Quần thể Kiến trúc NEU (BG NEU)</span>
            </label>
          </div>

          <!-- CẤP 2: TÒA NHÀ A2 -->
          <div style="margin-left: 8px; display: flex; flex-direction: column; gap: 3px;">
            <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: 700; font-size: 10.5px; color: #4A233E;">
              <input type="checkbox" id="check-group-toa-a2" ${hierarchy.toaA2Enabled ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
              <span>🏢 Tòa nhà A2 NEU</span>
            </label>

            <!-- CẤP 3: CÁC CHI TIẾT TÒA A2 -->
            <div style="margin-left: 14px; display: flex; flex-direction: column; gap: 2px;">
              ${TOA_A2_LAYER_MANIFEST.map((item) => `
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <label style="display: flex; align-items: center; gap: 4px; cursor: pointer; font-size: 10px; color: #562B46; flex: 1;">
                    <input type="checkbox" class="check-a2-detail check-a2-layer" data-key="${item.id}" data-layer="${item.id}" ${hierarchy.a2Details[item.id] !== false ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
                    <span title="${item.description}">${item.order}. ${item.name}</span>
                  </label>
                  <button class="btn-a2-solo" data-layer="${item.id}" title="Xem riêng lớp này" style="
                    background: #FFE8A3;
                    border: 1px solid #6B3A5B;
                    border-radius: 3px;
                    font-size: 8px;
                    font-weight: 700;
                    padding: 0 3px;
                    cursor: pointer;
                  ">Xem</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- CẤP 2: NHÀ VĂN HÓA / HỘI TRƯỜNG A -->
          <div style="margin-left: 8px; display: flex; flex-direction: column; gap: 3px; border-top: 1px dashed #E6D5C7; padding-top: 4px;">
            <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: 700; font-size: 10.5px; color: #4A233E;">
              <input type="checkbox" id="check-group-nha-van-hoa" ${hierarchy.nhaVanHoaEnabled ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
              <span>🏛️ Nhà Văn Hóa / Hội trường A</span>
            </label>

            <!-- CẤP 3: CÁC CHI TIẾT NHÀ VĂN HÓA -->
            <div style="margin-left: 14px; display: flex; flex-direction: column; gap: 2px;">
              ${NHA_VAN_HOA_LAYER_MANIFEST.map((item) => `
                <label style="display: flex; align-items: center; gap: 4px; cursor: pointer; font-size: 10px; color: #562B46;">
                  <input type="checkbox" class="check-nvh-detail" data-key="${item.id}" ${hierarchy.nvhDetails[item.id] !== false ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
                  <span title="${item.description}">${item.order}. ${item.name}</span>
                </label>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- TRI ÂN PHỤ NỮ 20/10 -->
        <div style="
          background: #FFF0F4;
          border: 1.5px solid #FF7597;
          border-radius: 8px;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        ">
          <div style="font-weight: 800; font-size: 11px; color: #D81B60; text-transform: uppercase;">
            🌸 Tri Ân Phụ Nữ 20/10
          </div>
          <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 11.5px;">
            <input type="checkbox" id="debug-check-tribute-banner" ${tributeChecked ? 'checked' : ''} style="accent-color: #D81B60; cursor: pointer;">
            <span>Băng rôn "Chúc mừng 20/10"</span>
          </label>
        </div>

        <!-- NÚT TRÌNH KIỂM TRA PHONG CÁCH (STYLE INSPECTOR) -->
        <button id="btn-open-style-inspector" style="
          background: #FFE8A3;
          border: 2px solid #6B3A5B;
          border-radius: 8px;
          padding: 6px;
          font-family: inherit;
          font-weight: 800;
          font-size: 11.5px;
          color: #4A233E;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          box-shadow: 0 2px 6px rgba(107, 58, 91, 0.15);
        ">
          🔍 Kiểm Tra Phong Cách (Props)
        </button>

        <!-- FOOTER: GIẢM HIỆU ỨNG & PHÍM TẮT -->
        <div style="
          border-top: 1px dashed #6B3A5B;
          padding-top: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 11px;
          opacity: 0.85;
        ">
          <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
            <input type="checkbox" id="check-lab-reduced" ${isReduced ? 'checked' : ''} style="accent-color: #6B3A5B; cursor: pointer;">
            <span>Giảm hiệu ứng (Reduced)</span>
          </label>
          <div style="font-size: 10px; color: #6B3A5B;">
            Phím tắt: <strong>Ctrl+Shift+B</strong> hoặc <strong>F6</strong>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(panel);
    this.panelElement = panel;

    this.bindEvents();
  }

  private btnStyle(bgColor: string, isLight: boolean = false): string {
    return `
      background: ${bgColor};
      color: ${isLight ? '#FFFFFF' : '#FFFFFF'};
      border: 1.5px solid #6B3A5B;
      border-radius: 6px;
      padding: 5px 4px;
      font-family: inherit;
      font-weight: 700;
      font-size: 11px;
      cursor: pointer;
      text-align: center;
      transition: transform 0.1s ease;
    `;
  }

  private effBtnStyle(): string {
    return `
      background: #FFFFFF;
      color: #4A233E;
      border: 1.5px solid #6B3A5B;
      border-radius: 6px;
      padding: 5px 4px;
      font-family: inherit;
      font-weight: 700;
      font-size: 10.5px;
      cursor: pointer;
      text-align: center;
    `;
  }

  private bindEvents(): void {
    if (!this.panelElement) return;

    // Đóng / Thu nhỏ
    this.panelElement.querySelector('#btn-lab-close')?.addEventListener('click', () => this.close());
    this.panelElement.querySelector('#btn-lab-collapse')?.addEventListener('click', () => this.setCollapsed(true));

    // Presets
    const presets = this.panelElement.querySelectorAll('.btn-lab-preset');
    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-preset');
        if (p) this.applyPreset(p);
      });
    });

    // Reset All
    this.panelElement.querySelector('#btn-lab-reset-all')?.addEventListener('click', () => {
      backdrop.resetAllEffects();
    });

    // Quick Effects
    const effBtns = this.panelElement.querySelectorAll('.btn-quick-effect');
    effBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const eff = btn.getAttribute('data-eff') as BackdropEffectName;
        if (!eff) return;
        const active = backdrop.getActiveEffects?.().has(eff);
        if (active) {
          backdrop.resetEffect(eff);
          (btn as HTMLElement).style.background = '#FFFFFF';
        } else {
          backdrop.setEffect(eff, { intensity: 0.8, duration: 4 });
          (btn as HTMLElement).style.background = '#FFE8A3';
        }
      });
    });

    // 4V-10: Cây Phân Cấp Cha - Con 3 Cấp
    const checkMaster = this.panelElement.querySelector('#check-campus-master') as HTMLInputElement | null;
    const checkToaA2 = this.panelElement.querySelector('#check-group-toa-a2') as HTMLInputElement | null;
    const checkNVH = this.panelElement.querySelector('#check-group-nha-van-hoa') as HTMLInputElement | null;
    const a2Checks = this.panelElement.querySelectorAll('.check-a2-detail');
    const nvhChecks = this.panelElement.querySelectorAll('.check-nvh-detail');

    checkMaster?.addEventListener('change', (e) => {
      const visible = (e.target as HTMLInputElement).checked;
      setBgNeuMasterVisible(visible);
      if (checkToaA2) checkToaA2.checked = visible;
      if (checkNVH) checkNVH.checked = visible;
      a2Checks.forEach((chk) => { (chk as HTMLInputElement).checked = visible; });
      nvhChecks.forEach((chk) => { (chk as HTMLInputElement).checked = visible; });
    });

    checkToaA2?.addEventListener('change', (e) => {
      const visible = (e.target as HTMLInputElement).checked;
      setBuildingGroupVisible('toaA2', visible);
      a2Checks.forEach((chk) => { (chk as HTMLInputElement).checked = visible; });
      const currentH = getCampusHierarchyState();
      if (checkMaster) checkMaster.checked = currentH.bgNeuEnabled;
    });

    checkNVH?.addEventListener('change', (e) => {
      const visible = (e.target as HTMLInputElement).checked;
      setBuildingGroupVisible('nhaVanHoa', visible);
      nvhChecks.forEach((chk) => { (chk as HTMLInputElement).checked = visible; });
      const currentH = getCampusHierarchyState();
      if (checkMaster) checkMaster.checked = currentH.bgNeuEnabled;
    });

    a2Checks.forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const key = chk.getAttribute('data-key') || '';
        const visible = (e.target as HTMLInputElement).checked;
        setBuildingDetailLayerVisible('toaA2', key, visible);
        const currentH = getCampusHierarchyState();
        if (checkToaA2) checkToaA2.checked = currentH.toaA2Enabled;
        if (checkMaster) checkMaster.checked = currentH.bgNeuEnabled;
      });
    });

    nvhChecks.forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const key = chk.getAttribute('data-key') || '';
        const visible = (e.target as HTMLInputElement).checked;
        setBuildingDetailLayerVisible('nhaVanHoa', key, visible);
        const currentH = getCampusHierarchyState();
        if (checkNVH) checkNVH.checked = currentH.nhaVanHoaEnabled;
        if (checkMaster) checkMaster.checked = currentH.bgNeuEnabled;
      });
    });

    // Nút Solo xem riêng từng layer
    const soloBtns = this.panelElement.querySelectorAll('.btn-a2-solo');
    soloBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const layerId = btn.getAttribute('data-layer') as ToaA2LayerId;
        toaA2LayerManager.isolateLayer(layerId);
        a2Checks.forEach((chk) => {
          const id = chk.getAttribute('data-layer');
          (chk as HTMLInputElement).checked = id === layerId;
        });
        if (checkToaA2) checkToaA2.checked = true;
        if (checkMaster) checkMaster.checked = true;
      });
    });

    // Nút Hiện Đủ 7 lớp
    this.panelElement.querySelector('#btn-a2-show-all')?.addEventListener('click', () => {
      toaA2LayerManager.showAllLayers();
      a2Checks.forEach((chk) => {
        (chk as HTMLInputElement).checked = true;
      });
      if (checkToaA2) checkToaA2.checked = true;
      if (checkMaster) checkMaster.checked = true;
    });

    // Toggle Băng rôn 20/10
    const tributeCheck = this.panelElement.querySelector('#debug-check-tribute-banner') as HTMLInputElement | null;
    tributeCheck?.addEventListener('change', (e) => {
      const checked = (e.target as HTMLInputElement).checked;
      store.updateConfig({ tributeBanner: checked });
    });

    // Toggle Reduced Effects
    const reducedCheck = this.panelElement.querySelector('#check-lab-reduced') as HTMLInputElement | null;
    reducedCheck?.addEventListener('change', (e) => {
      const checked = (e.target as HTMLInputElement).checked;
      store.updateConfig({ reducedEffects: checked });
    });

    // Nút mở Style Inspector
    this.panelElement.querySelector('#btn-open-style-inspector')?.addEventListener('click', () => {
      this.openStyleInspector();
    });
  }

  private applyPreset(presetName: string): void {
    backdrop.resetAllEffects();

    switch (presetName) {
      case 'ufo':
        backdrop.setEffect('dim', { intensity: 0.85 });
        backdrop.setEffect('tint', { intensity: 0.8, color: 0x9c27b0 });
        backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
        backdrop.setEffect('flicker', { intensity: 0.7 });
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
        backdrop.setEffect('dim', { intensity: 0.9 });
        backdrop.setEffect('wind', { intensity: 1.0 });
        backdrop.setEffect('shake', { intensity: 0.8, duration: 4.0 });
        backdrop.setEffect('blackout', { intensity: 0.7 });
        break;
    }
  }

  /**
   * MỞ CỬA SỔ KIỂM TRA PHONG CÁCH (STYLE INSPECTOR)
   * Trưng bày các tài sản cạnh nhau cùng tỷ lệ cute chuẩn StyleKit viền #6B3A5B
   */
  public openStyleInspector(): void {
    if (typeof document === 'undefined') return;

    if (this.styleInspectorModal) {
      this.styleInspectorModal.style.display = 'flex';
      return;
    }

    const modal = document.createElement('div');
    modal.id = 'style-inspector-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(38, 18, 28, 0.58);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      z-index: 100000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      box-sizing: border-box;
      font-family: 'Baloo 2', cursive, system-ui, sans-serif;
    `;

    modal.innerHTML = `
      <div style="
        background: #FFFDF9;
        border: 3px solid #6B3A5B;
        border-radius: 16px;
        width: 100%;
        max-width: 640px;
        max-height: 85vh;
        overflow-y: auto;
        padding: 16px;
        box-shadow: 0 12px 32px rgba(107, 58, 91, 0.4);
        display: flex;
        flex-direction: column;
        gap: 12px;
        color: #4A233E;
      ">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #FFE8A3; padding-bottom: 8px;">
          <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #6B3A5B;">
            🔍 KIỂM TRA PHONG CÁCH STYLEKIT (STYLE INSPECTOR)
          </h3>
          <button id="btn-close-style-inspector" style="
            background: #FF7597;
            border: 2px solid #6B3A5B;
            border-radius: 50%;
            width: 28px;
            height: 28px;
            color: #fff;
            font-weight: 800;
            cursor: pointer;
          ">✕</button>
        </div>

        <div style="font-size: 13px; line-height: 1.5;">
          Toàn bộ tài sản cảnh quan được đồng bộ qua <strong>StyleKit</strong>:
          <ul style="margin: 6px 0; padding-left: 20px;">
            <li>Màu viền duy nhất: Mận chín <code>#6B3A5B</code> (0x6B3A5B)</li>
            <li>Đầu nét và mối nối: <code>join: 'round', cap: 'round'</code></li>
            <li>Nét ngoài: <code>displayedHeight * 0.03</code> (clamped 2..5px)</li>
            <li>Nét chi tiết trong: 60% nét ngoài (clamped >= 1px)</li>
            <li>Tất cả chữ (Ghế đá, Bánh mì que, Xe buýt 207, Stanford Phố Vọng) dùng <strong>Text Auto-Fit</strong></li>
          </ul>
        </div>

        <div style="
          background: #F8F1EB;
          border: 1.5px solid #6B3A5B;
          border-radius: 10px;
          padding: 12px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 10px;
          text-align: center;
          font-size: 12px;
          font-weight: 700;
        ">
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">🥖</div>
            <div>Xe Bánh Mì Que</div>
            <div style="font-size: 10px; color: #D81B60;">+ Bó hoa hồng 20/10</div>
          </div>
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">🪑</div>
            <div>Ghế Đá NEU</div>
            <div style="font-size: 10px; color: #6B3A5B;">Text Auto-fit</div>
          </div>
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">🚌</div>
            <div>Xe Buýt Cute 207</div>
            <div style="font-size: 10px; color: #6B3A5B;">Tỷ lệ bánh mì</div>
          </div>
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">🌸</div>
            <div>Cây Hoa Giấy</div>
            <div style="font-size: 10px; color: #D81B60;">Hồng phấn tiền cảnh</div>
          </div>
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">💡</div>
            <div>Cột Đèn Đường</div>
            <div style="font-size: 10px; color: #6B3A5B;">Nơ hồng tri ân</div>
          </div>
          <div style="background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #E6D5C7;">
            <div style="font-size: 24px;">🏺</div>
            <div>Chậu Hoa Sứ</div>
            <div style="font-size: 10px; color: #D81B60;">Hoa nở tươi thắm</div>
          </div>
        </div>

        <button id="btn-close-style-inspector-bottom" style="
          align-self: center;
          background: #70D6C3;
          border: 2px solid #6B3A5B;
          border-radius: 8px;
          padding: 8px 24px;
          font-family: inherit;
          font-weight: 800;
          font-size: 13px;
          color: #1B4D43;
          cursor: pointer;
        ">Hoàn tất kiểm tra</button>
      </div>
    `;

    document.body.appendChild(modal);
    this.styleInspectorModal = modal;

    const closeModal = () => {
      modal.style.display = 'none';
    };
    modal.querySelector('#btn-close-style-inspector')?.addEventListener('click', closeModal);
    modal.querySelector('#btn-close-style-inspector-bottom')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  public destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown);
    }
    this.close();
    if (this.panelElement) {
      this.panelElement.remove();
      this.panelElement = null;
    }
    if (this.miniPillElement) {
      this.miniPillElement.remove();
      this.miniPillElement = null;
    }
    if (this.styleInspectorModal) {
      this.styleInspectorModal.remove();
      this.styleInspectorModal = null;
    }
  }
}

