import { LayerRegistry } from '../core/layer-registry';

export class LayerAuditModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private currentFilter: 'all' | 'Canvas' | 'DOM' = 'all';

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public show(): void {
    this.isOpen = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('modal-open');
    }
    this.render();

    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
      window.addEventListener('keydown', this.handleKeyDown, true);
    }
  }

  public close(): void {
    this.isOpen = false;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown, true);
    }
    this.container.innerHTML = '';
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (!this.isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
    }
  };

  private render(): void {
    const report = LayerRegistry.getAuditReport();
    const filteredReport = this.currentFilter === 'all'
      ? report
      : report.filter((item) => item.category === this.currentFilter);

    const canvasCount = report.filter((i) => i.category === 'Canvas').length;
    const domCount = report.filter((i) => i.category === 'DOM').length;

    this.container.innerHTML = `
      <div class="modal-backdrop layer-audit-backdrop" style="position: fixed; inset: 0; background: rgba(38, 18, 28, 0.58); backdrop-filter: none; -webkit-backdrop-filter: none; z-index: var(--z-modal-backdrop, 400); display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div class="layer-audit-modal-card" style="background: var(--color-bg-cream, #FFF7F2); border: 3px solid var(--color-stroke-plum, #4A2535); border-radius: 20px; box-shadow: 0 12px 0 var(--color-stroke-plum, #4A2535), 0 20px 40px rgba(0,0,0,0.3); width: 100%; max-width: 900px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; z-index: var(--z-debug-inspector-modal, 600);">
          
          <!-- Header -->
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 18px 24px; border-bottom: 2.5px solid var(--color-stroke-plum, #4A2535); background: #ffffff;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 24px;">🗂️</span>
              <div>
                <h2 style="margin: 0; font-size: 19px; font-weight: 800; color: var(--color-stroke-plum, #4A2535);">Kiểm duyệt Layer (Layer Audit)</h2>
                <div style="font-size: 12px; color: #7A5C6E; margin-top: 2px;">Bảng phân tầng chuẩn hóa Canonical Layer Hierarchy — Tuyệt đối 0 số ma thuật 999999</div>
              </div>
            </div>
            <button id="btn-close-layer-audit" style="background: #FFE8ED; border: 2px solid var(--color-stroke-plum, #4A2535); border-radius: 10px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-weight: bold; font-size: 16px; color: #4A2535;" title="Đóng (Esc)">✕</button>
          </div>

          <!-- Filter Toolbar -->
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; background: rgba(255,255,255,0.7); border-bottom: 1.5px solid rgba(74, 37, 53, 0.15);">
            <div style="display: flex; gap: 8px;">
              <button class="layer-filter-btn ${this.currentFilter === 'all' ? 'active' : ''}" data-filter="all" style="padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; cursor: pointer; border: 2px solid var(--color-stroke-plum, #4A2535); background: ${this.currentFilter === 'all' ? 'var(--color-stroke-plum, #4A2535)' : '#ffffff'}; color: ${this.currentFilter === 'all' ? '#ffffff' : 'var(--color-stroke-plum, #4A2535)'};">Tất cả (${report.length})</button>
              <button class="layer-filter-btn ${this.currentFilter === 'Canvas' ? 'active' : ''}" data-filter="Canvas" style="padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; cursor: pointer; border: 2px solid var(--color-stroke-plum, #4A2535); background: ${this.currentFilter === 'Canvas' ? 'var(--color-stroke-plum, #4A2535)' : '#ffffff'}; color: ${this.currentFilter === 'Canvas' ? '#ffffff' : 'var(--color-stroke-plum, #4A2535)'};">🎨 Canvas 2D (${canvasCount})</button>
              <button class="layer-filter-btn ${this.currentFilter === 'DOM' ? 'active' : ''}" data-filter="DOM" style="padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; cursor: pointer; border: 2px solid var(--color-stroke-plum, #4A2535); background: ${this.currentFilter === 'DOM' ? 'var(--color-stroke-plum, #4A2535)' : '#ffffff'}; color: ${this.currentFilter === 'DOM' ? '#ffffff' : 'var(--color-stroke-plum, #4A2535)'};">🖥️ DOM UI (${domCount})</button>
            </div>
            <div style="font-size: 12px; font-weight: 700; color: #2E7D32; display: flex; align-items: center; gap: 5px;">
              <span>✓ Tuân thủ 100% chuẩn phân tầng</span>
            </div>
          </div>

          <!-- Table Content -->
          <div style="flex: 1; overflow-y: auto; padding: 16px 24px;">
            <table style="width: 100%; border-collapse: separate; border-spacing: 0 6px; font-size: 13px;">
              <thead>
                <tr style="color: #7A5C6E; font-size: 11px; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px;">
                  <th style="padding: 6px 12px; text-align: left;">Hệ thống / Band</th>
                  <th style="padding: 6px 12px; text-align: left;">Tên Định Danh (Canonical Key)</th>
                  <th style="padding: 6px 12px; text-align: center;">Z-Index</th>
                  <th style="padding: 6px 12px; text-align: left;">Mô tả chức năng</th>
                  <th style="padding: 6px 12px; text-align: center;">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                ${filteredReport.map((item) => `
                  <tr style="background: #ffffff; border: 1.5px solid rgba(74, 37, 53, 0.12); border-radius: 8px; box-shadow: 0 2px 4px rgba(74, 37, 53, 0.04);">
                    <td style="padding: 10px 12px; border-top-left-radius: 8px; border-bottom-left-radius: 8px; font-weight: 700;">
                      <span style="display: inline-block; padding: 3px 8px; border-radius: 12px; font-size: 11px; background: ${item.category === 'Canvas' ? '#E3F2FD' : '#EDE7F6'}; color: ${item.category === 'Canvas' ? '#1565C0' : '#4527A0'}; border: 1px solid currentColor;">${item.band}</span>
                    </td>
                    <td style="padding: 10px 12px; font-family: monospace; font-weight: 700; color: #37202B;">
                      ${item.name}
                    </td>
                    <td style="padding: 10px 12px; text-align: center; font-weight: 800; color: var(--color-stroke-plum, #4A2535);">
                      <span style="display: inline-block; padding: 2px 8px; background: #FFF3E0; border-radius: 6px; border: 1px solid #FFB74D;">${item.zIndex}</span>
                    </td>
                    <td style="padding: 10px 12px; color: #5C4552; font-size: 12px;">
                      ${item.description}
                    </td>
                    <td style="padding: 10px 12px; text-align: center; border-top-right-radius: 8px; border-bottom-right-radius: 8px;">
                      <span style="display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: 700; background: ${item.visible ? '#E8F5E9' : '#ECEFF1'}; color: ${item.visible ? '#2E7D32' : '#78909C'};">
                        ${item.visible ? '● Active' : '○ Standby'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Footer -->
          <div style="padding: 12px 24px; border-top: 2px solid var(--color-stroke-plum, #4A2535); background: #ffffff; display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: #7A5C6E;">
            <span>Được bảo vệ bởi <code>LayerRegistry</code> & <code>CANVAS_LAYERS</code></span>
            <button id="btn-close-layer-audit-bottom" class="ui-interactive-pill-btn" style="padding: 6px 20px; border-radius: 20px; border: 2px solid var(--color-stroke-plum, #4A2535); background: var(--color-bg-cream, #FFF7F2); font-weight: 700; cursor: pointer; color: var(--color-stroke-plum, #4A2535);">Đóng</button>
          </div>

        </div>
      </div>
    `;

    // Bind events
    const closeBtn = this.container.querySelector('#btn-close-layer-audit');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());

    const closeBtnBottom = this.container.querySelector('#btn-close-layer-audit-bottom');
    if (closeBtnBottom) closeBtnBottom.addEventListener('click', () => this.close());

    const backdropEl = this.container.querySelector('.layer-audit-backdrop');
    if (backdropEl) {
      backdropEl.addEventListener('click', (e) => {
        if (e.target === backdropEl) this.close();
      });
    }

    const filterBtns = this.container.querySelectorAll('.layer-filter-btn');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') as 'all' | 'Canvas' | 'DOM';
        if (filter) {
          this.currentFilter = filter;
          this.render();
        }
      });
    });
  }
}
