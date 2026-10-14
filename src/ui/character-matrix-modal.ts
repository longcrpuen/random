import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  buildCharacter,
  buildCustomStickerCharacter,
  PRESET_CHARACTERS,
} from '../world/character-builder';
import type { BuiltCharacter } from '../world/character-builder';
import type { CharacterVisualConfig, HairStyle, Gender, BottomType } from '../world/types';
import { WORLD_COLORS } from '../world/types';


export type MatrixState =
  | 'walk'
  | 'panicRun'
  | 'armsUp'
  | 'holdSkirt'
  | 'coverBoxers'
  | 'dangle'
  | 'flail'
  | 'boxers';

interface MatrixItem {
  config: CharacterVisualConfig;
  built: BuiltCharacter;
  state: MatrixState;
  time: number;
  label?: Container;
  isCustom?: boolean;
}

export class CharacterMatrixModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private app: Application | null = null;
  private items: MatrixItem[] = [];
  private currentGender: 'all' | Gender | 'custom' = 'all';
  private currentState: MatrixState = 'walk';
  private zoomLevel: number = 2; // Default 2x zoom để dễ soi cổ/đầu

  private readonly FEMALE_HAIRS: HairStyle[] = [
    'long_straight',
    'bob_bangs',
    'bun_high',
    'pigtails',
    'curly_soft',
  ];

  private readonly MALE_HAIRS: HairStyle[] = [
    'short_neat',
    'short_spiky',
    'undercut',
    'curly_soft',
  ];

  private readonly NEUTRAL_HAIRS: HairStyle[] = [
    'short_neat',
    'bob_bangs',
    'curly_soft',
    'short_spiky',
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
        <div class="modal-panel matrix-panel" style="max-width: 980px; max-height: 92vh; display: flex; flex-direction: column;">
          <div class="modal-header">
            <h2 class="modal-title">🔬 Bảng Debug Nhân Vật & Pose Matrix (Phase 3d)</h2>
            <button class="modal-close-btn" id="btn-close-matrix-modal">✕</button>
          </div>

          <div class="modal-body matrix-body" style="flex: 1; overflow-y: auto; padding: 16px;">
            <div style="background: var(--color-surface-elevated); border: 2px solid var(--color-stroke-plum); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; font-size: 13px;">
              <strong>Quy tắc cứng Phase 3d:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0; line-height: 1.5;">
                <li><strong>NỮ:</strong> 100% mặc váy, luôn có quần bí (bloomers) bên trong. Khi gió thổi váy tốc lên, hai tay ghì váy xuống (<code>holdSkirt</code>), KHÔNG BAO GIỜ bị mất váy để lộ quần đùi chấm bi.</li>
                <li><strong>NAM:</strong> Quần dài / shorts tách rời. Khi gặp gag quần bay mất, lộ quần đùi boxer chấm bi mỗi người một màu khác nhau, hai tay che trước (<code>coverBoxers</code>).</li>
                <li><strong>KHÁC:</strong> Trang bị mũ / khăn / hoodie đặc trưng, quần yếm hoặc dài.</li>
                <li><strong>CUSTOM:</strong> Mascot sticker (bò, mèo, thỏ...), viền die-cut trắng 3px, lắc lư rung chuyển.</li>
              </ul>
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px;">
              <!-- Hàng 1: Lọc giới tính & Zoom -->
              <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;">
                <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                  <span style="font-weight: 700; font-size: 13px;">Giới tính:</span>
                  <button class="matrix-btn ${this.currentGender === 'all' ? 'active' : ''}" data-gender="all">Tất cả</button>
                  <button class="matrix-btn ${this.currentGender === 'nu' ? 'active' : ''}" data-gender="nu">Nữ ♀</button>
                  <button class="matrix-btn ${this.currentGender === 'nam' ? 'active' : ''}" data-gender="nam">Nam ♂</button>
                  <button class="matrix-btn ${this.currentGender === 'khac' ? 'active' : ''}" data-gender="khac">Khác ⚧</button>
                  <button class="matrix-btn ${this.currentGender === 'custom' ? 'active' : ''}" data-gender="custom">Custom 🐮</button>
                </div>

                <div style="display: flex; gap: 6px; align-items: center;">
                  <span style="font-weight: 700; font-size: 13px;">Soi cận cảnh:</span>
                  <button class="matrix-btn ${this.zoomLevel === 1.5 ? 'active' : ''}" data-zoom="1.5">1.5x</button>
                  <button class="matrix-btn ${this.zoomLevel === 2 ? 'active' : ''}" data-zoom="2">2x</button>
                  <button class="matrix-btn ${this.zoomLevel === 2.5 ? 'active' : ''}" data-zoom="2.5">2.5x</button>
                </div>
              </div>

              <!-- Hàng 2: Lọc tư thế Pose API -->
              <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                <span style="font-weight: 700; font-size: 13px;">Tư thế Pose:</span>
                <button class="matrix-btn ${this.currentState === 'walk' ? 'active' : ''}" data-state="walk">Đi bộ (walk)</button>
                <button class="matrix-btn ${this.currentState === 'panicRun' ? 'active' : ''}" data-state="panicRun">Chạy hoảng (panicRun)</button>
                <button class="matrix-btn ${this.currentState === 'armsUp' ? 'active' : ''}" data-state="armsUp">Giơ tay (armsUp)</button>
                <button class="matrix-btn ${this.currentState === 'holdSkirt' ? 'active' : ''}" data-state="holdSkirt">Ghì váy (holdSkirt)</button>
                <button class="matrix-btn ${this.currentState === 'coverBoxers' ? 'active' : ''}" data-state="coverBoxers">Che quần đùi (coverBoxers)</button>
                <button class="matrix-btn ${this.currentState === 'dangle' ? 'active' : ''}" data-state="dangle">Túm cổ (dangle)</button>
                <button class="matrix-btn ${this.currentState === 'flail' ? 'active' : ''}" data-state="flail">Vùng vẫy (flail)</button>
                <button class="matrix-btn ${this.currentState === 'boxers' ? 'active' : ''}" data-state="boxers">Gag trang phục</button>
              </div>
            </div>

            <!-- Khung vẽ Canvas ma trận nhân vật PixiJS -->
            <div id="pixi-matrix-holder" style="width: 100%; min-height: 520px; border-radius: 12px; border: 2.5px solid var(--color-stroke-plum); background: #FFF7F2; overflow-x: auto; overflow-y: hidden; display: flex; justify-content: center;"></div>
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
        this.currentGender = (btn.getAttribute('data-gender') as 'all' | Gender | 'custom') || 'all';
        this.rebuildMatrix();
      });
    });

    // Lắng nghe nút lọc trạng thái Pose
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
      width: Math.min(940, holder.clientWidth || 920),
      height: 540,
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

    const shirtColors = [
      WORLD_COLORS.accentPink,
      WORLD_COLORS.mint,
      WORLD_COLORS.butter,
      WORLD_COLORS.lavender,
      WORLD_COLORS.coralHover,
    ];

    interface MatrixConfigItem {
      cfg: CharacterVisualConfig;
      presetAvatar?: string;
      labelTitle: string;
      labelColor: number;
      labelSubtitle: string;
    }

    const itemsToCreate: MatrixConfigItem[] = [];

    // 1. Tạo danh sách NỮ
    if (this.currentGender === 'all' || this.currentGender === 'nu') {
      this.FEMALE_HAIRS.forEach((hair, i) => {
        const hairNames: Record<string, string> = {
          long_straight: 'Suôn dài',
          bob_bangs: 'Bob mái bằng',
          bun_high: 'Búi củ tỏi',
          pigtails: 'Hai bím',
          curly_soft: 'Xoăn nhẹ',
        };
        itemsToCreate.push({
          cfg: {
            gender: 'nu',
            hairStyle: hair,
            hairColor: i % 2 === 0 ? WORLD_COLORS.hairBlackPlum : WORLD_COLORS.hairBrown,
            skinColor: WORLD_COLORS.skinWarm,
            shirtColor: shirtColors[i % shirtColors.length]!,
            bottomColor: WORLD_COLORS.strokePlum,
            bottomType: 'skirt', // NỮ 100% VÁY
            shoeColor: WORLD_COLORS.strokePlum,
            accessory: i % 3 === 0 ? 'glasses' : i % 4 === 0 ? 'headphone' : 'none',
            scale: 1,
          },
          labelTitle: 'NỮ ♀',
          labelColor: 0xff6b8b,
          labelSubtitle: `Váy xòe · ${hairNames[hair] || hair}`,
        });
      });
    }

    // 2. Tạo danh sách NAM
    if (this.currentGender === 'all' || this.currentGender === 'nam') {
      this.MALE_HAIRS.forEach((hair, i) => {
        const hairNames: Record<string, string> = {
          short_neat: 'Gọn gàng',
          short_spiky: 'Gai nhọn',
          undercut: 'Undercut',
          curly_soft: 'Xoăn lãng tử',
        };
        const bottomType: BottomType = i % 2 === 0 ? 'shorts' : 'pants';
        itemsToCreate.push({
          cfg: {
            gender: 'nam',
            hairStyle: hair,
            hairColor: i % 2 === 0 ? WORLD_COLORS.hairBlackPlum : WORLD_COLORS.hairCaramel,
            skinColor: WORLD_COLORS.skinWarm,
            shirtColor: shirtColors[(i + 1) % shirtColors.length]!,
            bottomColor: WORLD_COLORS.strokePlum,
            bottomType,
            shoeColor: WORLD_COLORS.strokePlum,
            accessory: i % 3 === 0 ? 'glasses' : i % 4 === 0 ? 'headphone' : 'none',
            scale: 1,
          },
          labelTitle: 'NAM ♂',
          labelColor: 0x3a86ff,
          labelSubtitle: `${bottomType === 'shorts' ? 'Shorts' : 'Quần dài'} · ${hairNames[hair] || hair}`,
        });
      });
    }

    // 3. Tạo danh sách KHÁC (mũ / khăn / hoodie)
    if (this.currentGender === 'all' || this.currentGender === 'khac') {
      this.NEUTRAL_HAIRS.forEach((hair, i) => {
        const accNames = ['Mũ len', 'Mũ lưỡi trai', 'Khăn quàng'];
        const bottomType: BottomType = i % 2 === 0 ? 'overall' : 'pants';
        itemsToCreate.push({
          cfg: {
            gender: 'khac',
            hairStyle: hair,
            hairColor: WORLD_COLORS.hairBlackPlum,
            skinColor: WORLD_COLORS.skinFair,
            shirtColor: shirtColors[(i + 2) % shirtColors.length]!,
            bottomColor: WORLD_COLORS.strokePlum,
            bottomType,
            shoeColor: WORLD_COLORS.strokePlum,
            accessory: 'cap',
            scale: 1,
          },
          labelTitle: 'KHÁC ⚧',
          labelColor: 0x9c27b0,
          labelSubtitle: `${accNames[i % 3]} · ${bottomType === 'overall' ? 'Yếm' : 'Quần dài'}`,
        });
      });
    }

    // 4. Tạo danh sách CUSTOM (Mascot presets)
    if (this.currentGender === 'all' || this.currentGender === 'custom') {
      PRESET_CHARACTERS.forEach((preset) => {
        itemsToCreate.push({
          cfg: {
            gender: 'khac',
            hairStyle: 'short_neat',
            hairColor: WORLD_COLORS.hairBlackPlum,
            skinColor: WORLD_COLORS.skinWarm,
            shirtColor: WORLD_COLORS.mint,
            bottomColor: WORLD_COLORS.strokePlum,
            bottomType: 'pants',
            shoeColor: WORLD_COLORS.strokePlum,
            scale: 1,
          },
          presetAvatar: preset.previewSvg,
          labelTitle: `CUSTOM ${preset.emoji}`,
          labelColor: 0xe67e22,
          labelSubtitle: preset.name,
        });
      });
    }

    // Bố trí theo hàng cột
    const cols = Math.max(2, Math.min(6, Math.floor(this.app.screen.width / (70 * this.zoomLevel))));
    const colSpacing = this.app.screen.width / Math.max(1, cols);
    const rowSpacing = 110 * (this.zoomLevel / 1.5);

    // Điều chỉnh kích thước canvas nếu số lượng phần tử vượt quá chiều cao
    const totalRows = Math.ceil(itemsToCreate.length / cols);
    const neededHeight = Math.max(540, totalRows * rowSpacing + 90);
    if (this.app.renderer.height !== neededHeight) {
      this.app.renderer.resize(this.app.screen.width, neededHeight);
    }

    itemsToCreate.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);

      const built = item.presetAvatar
        ? buildCustomStickerCharacter(item.presetAvatar, item.cfg)
        : buildCharacter(item.cfg);

      const root = new Container();
      root.addChild(built.root);

      root.x = colSpacing * 0.5 + col * colSpacing;
      root.y = 55 + row * rowSpacing;
      root.scale.set(this.zoomLevel, this.zoomLevel);

      // Nhãn giới tính và phụ kiện gắn ngay dưới chân nhân vật
      const label = new Container();
      label.y = 50;

      // Tag pill nền bo tròn
      const pillBg = new Graphics();
      pillBg
        .roundRect(-30, 0, 60, 16, 5)
        .fill(item.labelColor)
        .stroke({ width: 1, color: WORLD_COLORS.strokePlum });
      label.addChild(pillBg);

      const titleStyle = new TextStyle({
        fontFamily: 'sans-serif',
        fontSize: 9,
        fontWeight: 'bold',
        fill: 0xffffff,
        align: 'center',
      });
      const titleText = new Text({ text: item.labelTitle, style: titleStyle });
      titleText.anchor.set(0.5, 0.5);
      titleText.position.set(0, 8);
      label.addChild(titleText);

      // Subtitle
      const subStyle = new TextStyle({
        fontFamily: 'sans-serif',
        fontSize: 7.5,
        fill: WORLD_COLORS.strokePlum,
        align: 'center',
      });
      const subText = new Text({ text: item.labelSubtitle, style: subStyle });
      subText.anchor.set(0.5, 0);
      subText.position.set(0, 18);
      label.addChild(subText);

      root.addChild(label);
      stage.addChild(root);

      this.items.push({
        config: item.cfg,
        built,
        state: this.currentState,
        time: idx * 0.35,
        label,
        isCustom: Boolean(item.presetAvatar),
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
        if (item.config.gender === 'nam' && !item.isCustom) {
          // Nam bị mất quần ngoài, lộ quần đùi chấm bi
          item.built.bottomsContainer.visible = false;
        } else {
          // Nữ KHÔNG BAO GIỜ bị mất váy; Khác & Custom giữ nguyên
          item.built.bottomsContainer.visible = true;
        }
      } else {
        item.built.bottomsContainer.visible = true;
        item.built.bottomsContainer.scale.set(1, 1);
        item.built.bottomsContainer.rotation = 0;
        item.built.bottomsContainer.skew.set(0, 0);
        item.built.bottomsContainer.position.set(0, 14);
      }
    }
  }

  private updateAnimations(dt: number): void {
    for (const item of this.items) {
      item.time += 0.08 * dt;
      const t = item.time;
      const built = item.built;

      if (item.isCustom) {
        // Animation mascot sticker tùy chỉnh
        switch (item.state) {
          case 'panicRun':
          case 'flail':
            built.bodyContainer.y = -Math.abs(Math.sin(t * 3)) * 10;
            built.bodyContainer.rotation = Math.sin(t * 2) * 0.22;
            break;
          case 'armsUp':
            built.bodyContainer.y = -Math.abs(Math.sin(t * 1.5)) * 4;
            built.bodyContainer.scale.set(0.94, 1.08);
            break;
          case 'dangle':
            built.bodyContainer.y = 5;
            built.bodyContainer.rotation = Math.sin(t * 0.8) * 0.15;
            break;
          case 'walk':
          default:
            built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 4.5;
            built.bodyContainer.rotation = Math.sin(t) * 0.08;
            built.bodyContainer.scale.set(1, 1);
            break;
        }
        continue;
      }

      switch (item.state) {
        case 'walk':
          // Đi bộ tự nhiên
          built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 3;
          built.bodyContainer.rotation = Math.sin(t) * 0.04;
          built.headContainer.rotation = Math.sin(t * 2) * 0.06;
          built.leftLeg.rotation = Math.sin(t) * 0.45;
          built.rightLeg.rotation = -Math.sin(t) * 0.45;
          built.leftArm.rotation = -Math.sin(t) * 0.45;
          built.rightArm.rotation = Math.sin(t) * 0.45;
          break;

        case 'panicRun':
          // Chạy hoảng loạn: vung 2 tay qua đầu la hét, chân sải rộng
          built.bodyContainer.y = -Math.abs(Math.sin(t * 3.5)) * 6;
          built.bodyContainer.rotation = Math.sin(t * 2) * 0.12;
          built.headContainer.rotation = Math.sin(t * 3.5) * 0.22;
          built.leftLeg.rotation = Math.sin(t * 2.5) * 1.05;
          built.rightLeg.rotation = -Math.sin(t * 2.5) * 1.05;
          built.leftArm.rotation = -2.2 + Math.sin(t * 3) * 0.7;
          built.rightArm.rotation = -2.2 - Math.sin(t * 3) * 0.7;
          break;

        case 'armsUp':
          // 2 tay giơ thẳng lên trời đầu hàng / nhìn lên chùm tia
          built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2;
          built.headContainer.rotation = -0.38; // Ngẩng đầu nhìn lên trời
          built.leftArm.rotation = -2.4 + Math.sin(t * 2) * 0.25;
          built.rightArm.rotation = -2.4 - Math.sin(t * 2) * 0.25;
          built.leftLeg.rotation = Math.sin(t) * 0.3;
          built.rightLeg.rotation = -Math.sin(t) * 0.3;
          break;

        case 'holdSkirt':
          // Hai tay đè ghì giữ chặt mép váy tránh gió cuốn, váy phấp phới
          built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2.5;
          built.bodyContainer.rotation = 0.08;
          built.headContainer.rotation = 0.18; // E thẹn
          built.leftArm.rotation = 0.72 + Math.sin(t * 2) * 0.06;
          built.rightArm.rotation = -0.72 - Math.sin(t * 2) * 0.06;
          built.leftLeg.rotation = Math.sin(t) * 0.35;
          built.rightLeg.rotation = -Math.sin(t) * 0.35;
          // Váy phấp phới
          built.bottomsContainer.skew.x = Math.sin(t * 4) * 0.18;
          built.bottomsContainer.scale.y = 1 + Math.sin(t * 3) * 0.12;
          break;

        case 'coverBoxers':
          // Hai tay che phía trước quần đùi, khom người
          built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2;
          built.bodyContainer.rotation = 0.22; // Khom người
          built.headContainer.rotation = -0.12;
          built.leftArm.rotation = 0.85 + Math.sin(t) * 0.05;
          built.rightArm.rotation = -0.85 - Math.sin(t) * 0.05;
          built.leftLeg.rotation = Math.sin(t) * 0.3 + 0.1;
          built.rightLeg.rotation = -Math.sin(t) * 0.3 - 0.1;
          break;

        case 'dangle':
          // Bị túm cổ áo, chân tay đung đưa lơ lửng
          built.bodyContainer.y = 5;
          built.bodyContainer.rotation = Math.sin(t * 0.6) * 0.08;
          built.headContainer.rotation = 0.18;
          built.leftArm.rotation = 0.15 + Math.sin(t * 0.8) * 0.12;
          built.rightArm.rotation = -0.15 - Math.sin(t * 0.8) * 0.12;
          built.leftLeg.rotation = Math.sin(t * 0.8) * 0.28;
          built.rightLeg.rotation = -Math.sin(t * 0.8) * 0.28;
          break;

        case 'flail':
          // Vùng vẫy đạp chân quẫy tay dữ dội
          built.bodyContainer.y = Math.sin(t * 2) * 4;
          built.bodyContainer.rotation = Math.sin(t * 1.8) * 0.16;
          built.headContainer.rotation = Math.sin(t * 2.5) * 0.25;
          built.leftLeg.rotation = Math.sin(t * 2.8) * 0.92;
          built.rightLeg.rotation = -Math.sin(t * 2.8) * 0.92;
          built.leftArm.rotation = -1.7 + Math.sin(t * 2.2) * 0.75;
          built.rightArm.rotation = 1.7 + Math.sin(t * 2.2 + 1) * 0.75;
          break;

        case 'boxers':
        default: {
          // GAG PHẢN ỨNG CHUẨN XÁC THEO GIỚI TÍNH:
          if (item.config.gender === 'nu') {
            // NỮ: Váy tốc lên phấp phới lộ quần bí cute, 2 tay ghì chặt váy
            built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2.5;
            built.bodyContainer.rotation = 0.08;
            built.headContainer.rotation = 0.18;
            built.leftArm.rotation = 0.72 + Math.sin(t * 2) * 0.06;
            built.rightArm.rotation = -0.72 - Math.sin(t * 2) * 0.06;
            built.leftLeg.rotation = Math.sin(t) * 0.35;
            built.rightLeg.rotation = -Math.sin(t) * 0.35;
            // Váy phấp phới lật lên theo gió
            built.bottomsContainer.skew.x = Math.sin(t * 5) * 0.25;
            built.bottomsContainer.scale.y = 1.25 + Math.sin(t * 4) * 0.15;
          } else if (item.config.gender === 'nam') {
            // NAM: Mất quần dài, lộ quần đùi boxer chấm bi độc nhất, 2 tay che trước
            built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2;
            built.bodyContainer.rotation = 0.22;
            built.headContainer.rotation = -0.12;
            built.leftArm.rotation = 0.85;
            built.rightArm.rotation = -0.85;
            built.leftLeg.rotation = Math.sin(t) * 0.28 + 0.1;
            built.rightLeg.rotation = -Math.sin(t) * 0.28 - 0.1;
          } else {
            // KHÁC: Giơ tay giữ mũ / bắt khăn bay
            built.bodyContainer.y = -Math.abs(Math.sin(t * 2)) * 2;
            built.bodyContainer.rotation = 0.05;
            built.headContainer.rotation = -0.25;
            built.leftArm.rotation = -2.3 + Math.sin(t * 1.5) * 0.3;
            built.rightArm.rotation = -2.1 - Math.sin(t * 1.5) * 0.3;
            built.leftLeg.rotation = Math.sin(t) * 0.35;
            built.rightLeg.rotation = -Math.sin(t) * 0.35;
          }
          break;
        }
      }

      if (built.backHairContainer) {
        built.backHairContainer.rotation = built.headContainer.rotation * 0.4;
      }
    }
  }
}
