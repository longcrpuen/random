import { Application, Container } from 'pixi.js';
import { buildCharacter } from '../world/character-builder';
import type { BuiltCharacter } from '../world/character-builder';
import type { CharacterVisualConfig, HairStyle, Gender, BottomType } from '../world/types';
import { WORLD_COLORS } from '../world/types';

export type MatrixState = 'walk' | 'panic' | 'ufo_float' | 'boxers';

interface MatrixItem {
  config: CharacterVisualConfig;
  built: BuiltCharacter;
  state: MatrixState;
  time: number;
}

export class CharacterMatrixModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private app: Application | null = null;
  private items: MatrixItem[] = [];
  private currentGender: 'all' | Gender = 'all';
  private currentState: MatrixState = 'walk';
  private zoomLevel: number = 2; // Default 2x zoom để dễ soi cổ/đầu

  private readonly ALL_HAIRS: HairStyle[] = [
    'short_neat',
    'short_spiky',
    'undercut',
    'curly_soft',
    'long_straight',
    'bob_bangs',
    'bun_high',
    'pigtails',
  ];

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public show(): void {
    this.isOpen = true;
    this.render();
    this.initPixiMatrix();
  }

  public close(): void {
    this.isOpen = false;
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
    this.items = [];
    this.container.innerHTML = '';
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="modal-backdrop" id="matrix-modal-backdrop">
        <div class="modal-panel matrix-panel" style="max-width: 960px; max-height: 90vh; display: flex; flex-direction: column;">
          <div class="modal-header">
            <h2 class="modal-title">🔬 Bảng Tổng Hợp Nhân Vật (Debug Đồ Họa A1)</h2>
            <button class="modal-close-btn" id="btn-close-matrix-modal">✕</button>
          </div>

          <div class="modal-body matrix-body" style="flex: 1; overflow-y: auto; padding: 16px;">
            <div style="background: var(--color-surface-elevated); border: 2px solid var(--color-stroke-plum); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; font-size: 13px;">
              <strong>Tiêu chuẩn A1:</strong> Đầu chồng lên thân <strong>19.2%</strong> (5px overlap), cổ ngắn bảo hiểm, tóc & phụ kiện bám chuẩn điểm neo. Không còn khe hở ở bất kỳ tổ hợp nào khi đang chuyển động.
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <!-- Lọc giới tính -->
              <div style="display: flex; gap: 6px; align-items: center;">
                <span style="font-weight: 700; font-size: 13px;">Giới tính:</span>
                <button class="matrix-btn ${this.currentGender === 'all' ? 'active' : ''}" data-gender="all">Tất cả</button>
                <button class="matrix-btn ${this.currentGender === 'nu' ? 'active' : ''}" data-gender="nu">Nữ</button>
                <button class="matrix-btn ${this.currentGender === 'nam' ? 'active' : ''}" data-gender="nam">Nam</button>
                <button class="matrix-btn ${this.currentGender === 'khac' ? 'active' : ''}" data-gender="khac">Khác</button>
              </div>

              <!-- Lọc trạng thái hoạt ảnh -->
              <div style="display: flex; gap: 6px; align-items: center;">
                <span style="font-weight: 700; font-size: 13px;">Trạng thái:</span>
                <button class="matrix-btn ${this.currentState === 'walk' ? 'active' : ''}" data-state="walk">Đi bộ</button>
                <button class="matrix-btn ${this.currentState === 'panic' ? 'active' : ''}" data-state="panic">Chạy hoảng</button>
                <button class="matrix-btn ${this.currentState === 'ufo_float' ? 'active' : ''}" data-state="ufo_float">Đang bị hút</button>
                <button class="matrix-btn ${this.currentState === 'boxers' ? 'active' : ''}" data-state="boxers">Quần đùi/bí</button>
              </div>

              <!-- Zoom level -->
              <div style="display: flex; gap: 6px; align-items: center;">
                <span style="font-weight: 700; font-size: 13px;">Soi cận cảnh:</span>
                <button class="matrix-btn ${this.zoomLevel === 1.5 ? 'active' : ''}" data-zoom="1.5">1.5x</button>
                <button class="matrix-btn ${this.zoomLevel === 2 ? 'active' : ''}" data-zoom="2">2x</button>
                <button class="matrix-btn ${this.zoomLevel === 3 ? 'active' : ''}" data-zoom="3">3x</button>
              </div>
            </div>

            <!-- Khung vẽ Canvas ma trận nhân vật PixiJS -->
            <div id="pixi-matrix-holder" style="width: 100%; min-height: 480px; border-radius: 12px; border: 2.5px solid var(--color-stroke-plum); background: #FFF7F2; overflow: hidden; display: flex; justify-content: center;"></div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    const backdrop = document.getElementById('matrix-modal-backdrop');
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) this.close();
    });

    document.getElementById('btn-close-matrix-modal')?.addEventListener('click', () => {
      this.close();
    });

    // Lắng nghe nút lọc giới tính
    this.container.querySelectorAll('[data-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.currentGender = (btn.getAttribute('data-gender') as 'all' | Gender) || 'all';
        this.rebuildMatrix();
      });
    });

    // Lắng nghe nút lọc trạng thái
    this.container.querySelectorAll('[data-state]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.currentState = btn.getAttribute('data-state') as MatrixState;
        this.updateStateForAll();
      });
    });

    // Lắng nghe zoom
    this.container.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.zoomLevel = parseFloat(btn.getAttribute('data-zoom') || '2');
        this.rebuildMatrix();
      });
    });
  }

  private async initPixiMatrix(): Promise<void> {
    const holder = document.getElementById('pixi-matrix-holder');
    if (!holder) return;

    const app = new Application();
    await app.init({
      width: Math.min(900, holder.clientWidth || 880),
      height: 520,
      backgroundColor: WORLD_COLORS.bgCream,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    this.app = app;
    holder.appendChild(app.canvas);

    this.rebuildMatrix();

    // Vòng lặp cập nhật animation
    app.ticker.add((ticker) => {
      const dt = ticker.deltaTime;
      this.updateAnimations(dt);
    });
  }

  private rebuildMatrix(): void {
    if (!this.app) return;
    const stage = this.app.stage;
    stage.removeChildren();
    this.items = [];

    // Cập nhật lại class active cho các nút bấm
    this.container.querySelectorAll('[data-gender]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-gender') === this.currentGender);
    });
    this.container.querySelectorAll('[data-state]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-state') === this.currentState);
    });
    this.container.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.classList.toggle('active', parseFloat(btn.getAttribute('data-zoom') || '') === this.zoomLevel);
    });

    // Tạo danh sách tổ hợp
    const configs: CharacterVisualConfig[] = [];
    const genders: Gender[] =
      this.currentGender === 'all' ? ['nu', 'nam', 'khac'] : [this.currentGender];

    const shirtColors = [
      WORLD_COLORS.accentPink,
      WORLD_COLORS.mint,
      WORLD_COLORS.butter,
      WORLD_COLORS.lavender,
      WORLD_COLORS.coralHover,
    ];

    let count = 0;
    for (const g of genders) {
      for (const hair of this.ALL_HAIRS) {
        let bottomType: BottomType = 'pants';
        if (g === 'nu') bottomType = count % 2 === 0 ? 'skirt' : 'pants';
        else if (g === 'nam') bottomType = count % 2 === 0 ? 'shorts' : 'pants';
        else bottomType = count % 2 === 0 ? 'overall' : 'pants';

        configs.push({
          gender: g,
          hairStyle: hair,
          hairColor: count % 2 === 0 ? WORLD_COLORS.hairBlackPlum : WORLD_COLORS.hairBrown,
          skinColor: WORLD_COLORS.skinWarm,
          shirtColor: shirtColors[count % shirtColors.length]!,
          bottomColor: WORLD_COLORS.strokePlum,
          bottomType,
          shoeColor: WORLD_COLORS.strokePlum,
          accessory: count % 3 === 0 ? 'glasses' : count % 4 === 0 ? 'headphone' : 'none',
          scale: 1,
        });
        count++;
      }
    }

    // Bố trí theo hàng cột
    const cols = Math.min(8, Math.floor(this.app.screen.width / (48 * this.zoomLevel)));
    const colSpacing = this.app.screen.width / Math.max(1, cols);
    const rowSpacing = 95 * (this.zoomLevel / 1.5);

    configs.forEach((cfg, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);

      const built = buildCharacter(cfg);
      const root = new Container();
      root.addChild(built.root);

      root.x = colSpacing * 0.5 + col * colSpacing;
      root.y = 65 + row * rowSpacing;
      root.scale.set(this.zoomLevel, this.zoomLevel);

      stage.addChild(root);

      this.items.push({
        config: cfg,
        built,
        state: this.currentState,
        time: idx * 0.4,
      });
    });

    this.updateStateForAll();
  }

  private updateStateForAll(): void {
    this.container.querySelectorAll('[data-state]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-state') === this.currentState);
    });

    for (const item of this.items) {
      item.state = this.currentState;
      if (item.state === 'boxers') {
        // Ẩn quần/váy ngoài, chỉ hiện quần đùi / quần bí
        item.built.bottomsContainer.visible = false;
      } else {
        item.built.bottomsContainer.visible = true;
      }
    }
  }

  private updateAnimations(dt: number): void {
    for (const item of this.items) {
      item.time += 0.08 * dt;
      const t = item.time;
      const built = item.built;

      switch (item.state) {
        case 'walk':
          // Đi bộ tự nhiên: nhún người, vung tay, nghiêng đầu nhẹ
          built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 3;
          built.headContainer.rotation = Math.sin(t * 2) * 0.08;
          built.leftLeg.rotation = Math.sin(t) * 0.45;
          built.rightLeg.rotation = -Math.sin(t) * 0.45;
          built.leftArm.rotation = -Math.sin(t) * 0.45;
          built.rightArm.rotation = Math.sin(t) * 0.45;
          break;

        case 'panic':
          // Chạy hoảng loạn: nhún nảy cao, vung tay giơ cao qua đầu la hét
          built.bodyContainer.y = -Math.abs(Math.sin(t * 3.5)) * 6;
          built.headContainer.rotation = Math.sin(t * 3.5) * 0.22;
          built.leftLeg.rotation = Math.sin(t * 2.5) * 1.05;
          built.rightLeg.rotation = -Math.sin(t * 2.5) * 1.05;
          built.leftArm.rotation = -2.1 + Math.sin(t * 3) * 0.7;
          built.rightArm.rotation = -2.1 - Math.sin(t * 3) * 0.7;
          break;

        case 'ufo_float':
          // Đang bị hút: ngẩng đầu nhìn lên trời, chân đạp và tay quờ quạng liên tục
          built.bodyContainer.y = Math.sin(t * 2) * 6;
          built.headContainer.rotation = -0.38; // Ngẩng đầu nhìn lên
          built.leftArm.rotation = -1.5 + Math.sin(t * 2.5) * 0.6;
          built.rightArm.rotation = 1.5 + Math.sin(t * 2.5 + 1) * 0.6;
          built.leftLeg.rotation = Math.sin(t * 3) * 0.85;
          built.rightLeg.rotation = -Math.sin(t * 3) * 0.85;
          break;

        case 'boxers':
        default: {
          // C2: Hiển thị 4 biến thể động tác che cuống cuồng
          const poseIndex = (built.config.hairColor + Math.floor(t * 0.05)) % 4;
          if (poseIndex === 0) {
            // 1. cover_front: hai tay chụm che phía trước
            built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2;
            built.bodyContainer.rotation = 0;
            built.headContainer.rotation = 0.12;
            built.leftArm.rotation = 0.85;
            built.rightArm.rotation = -0.85;
            built.leftLeg.rotation = Math.sin(t) * 0.25;
            built.rightLeg.rotation = -Math.sin(t) * 0.25;
          } else if (poseIndex === 1) {
            // 2. hunch_cover: khom người cúi gập
            built.bodyContainer.rotation = 0.32;
            built.headContainer.rotation = -0.15;
            built.leftArm.rotation = 1.1;
            built.rightArm.rotation = -1.1;
            built.leftLeg.rotation = 0;
            built.rightLeg.rotation = 0;
          } else if (poseIndex === 2) {
            // 3. turn_sideways: xoay nghiêng người một tay trước một tay sau
            built.bodyContainer.rotation = 0;
            built.headContainer.rotation = Math.sin(t) * 0.18;
            built.leftArm.rotation = 0.8;
            built.rightArm.rotation = 1.85;
            built.leftLeg.rotation = 0.1;
            built.rightLeg.rotation = -0.1;
          } else {
            // 4. run_and_cover: vừa chạy vừa túm cạp quần
            built.bodyContainer.rotation = 0;
            built.bodyContainer.y = -Math.abs(Math.sin(t * 3)) * 4;
            built.headContainer.rotation = Math.sin(t * 2) * 0.2;
            built.leftArm.rotation = 0.75;
            built.rightArm.rotation = -2.1 + Math.sin(t * 3) * 0.6;
            built.leftLeg.rotation = Math.sin(t * 2.5) * 0.7;
            built.rightLeg.rotation = -Math.sin(t * 2.5) * 0.7;
          }
          break;
        }
      }
    }
  }
}
