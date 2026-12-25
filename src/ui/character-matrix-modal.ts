import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { PRESET_CHARACTERS } from '../world/character-builder';
import type { HairStyle, Gender } from '../world/types';
import { WORLD_COLORS } from '../world/types';
import { PersonSprite } from '../world/person-sprite';
import type { Person } from '../core/types';

export type MatrixState =
  | 'walk'
  | 'walkLeft'
  | 'panicRun'
  | 'armsUp'
  | 'holdSkirt'
  | 'coverBoxers'
  | 'swim'
  | 'dangle'
  | 'flail'
  | 'boxers';

interface MatrixItem {
  person: Person;
  sprite: PersonSprite;
  state: MatrixState;
  time: number;
  label?: Container;
  isCustom?: boolean;
}

export class CharacterMatrixModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private app: Application | null = null;
  private initToken: number = 0;
  private items: MatrixItem[] = [];
  private currentGender: 'all' | Gender | 'custom' = 'all';
  private currentState: MatrixState = 'walk';
  private zoomLevel: number = 1.0; // 4Z-10: Mặc định 1.0x vừa vặn trong khung card, không tràn viền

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
    this.initToken++;
    this.render();
    this.initPixiMatrix();
  }

  public close(): void {
    this.isOpen = false;
    this.initToken++;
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
            <h2 class="modal-title">🔬 Bảng Debug Nhân Vật & Pose Matrix (Phase 4.Z Single Source of Truth)</h2>
            <button class="modal-close-btn cartoon-control" id="btn-close-matrix-modal">✕</button>
          </div>

          <div class="modal-body matrix-body" style="flex: 1; overflow-y: auto; padding: 16px;">
            <div style="background: var(--color-surface-elevated); border: 2px solid var(--color-stroke-plum); border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; font-size: 13px;">
              <strong>Quy tắc Single Source of Truth Phase 4.Z:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0; line-height: 1.5;">
                <li><strong>RENDER THỰC TẾ:</strong> 100% nhân vật được khởi tạo từ chính class <code>PersonSprite</code> chuẩn đang chạy trên phố và trong 5 mode bốc thăm.</li>
                <li><strong>NỮ:</strong> 100% mặc váy xếp ly A-line, bloomers bảo hộ bên trong, 2 tay ghì váy (<code>holdSkirt</code>).</li>
                <li><strong>NAM:</strong> Ống quần dài/shorts 2 ống riêng biệt, sịp chấm bi nằm trên chân khi tuột quần (<code>coverBoxers</code> / <code>Gag trang phục</code>).</li>
                <li><strong>CUSTOM:</strong> Toàn bộ 7 linh vật (Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó) hiển thị đầy đủ thân thể + chân tay + diễn hoạt pose sống động.</li>
              </ul>
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px;">
              <!-- Hàng 1: Lọc giới tính & Zoom -->
              <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;">
                <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                  <span style="font-weight: 700; font-size: 13px;">Giới tính:</span>
                  <button class="matrix-btn cartoon-control ${this.currentGender === 'all' ? 'active' : ''}" data-gender="all">Tất cả</button>
                  <button class="matrix-btn cartoon-control ${this.currentGender === 'nu' ? 'active' : ''}" data-gender="nu">Nữ ♀</button>
                  <button class="matrix-btn cartoon-control ${this.currentGender === 'nam' ? 'active' : ''}" data-gender="nam">Nam ♂</button>
                  <button class="matrix-btn cartoon-control ${this.currentGender === 'khac' ? 'active' : ''}" data-gender="khac">Khác ⚧</button>
                  <button class="matrix-btn cartoon-control ${this.currentGender === 'custom' ? 'active' : ''}" data-gender="custom">Custom 🐮</button>
                </div>

                <!-- 4Z-10: Zoom gọn gàng 0.8x | 1.0x (Mặc định) | 1.25x | 1.5x không bao giờ tràn viền -->
                <div style="display: flex; gap: 6px; align-items: center;">
                  <span style="font-weight: 700; font-size: 13px;">Soi cận cảnh:</span>
                  <button class="matrix-btn cartoon-control ${this.zoomLevel === 0.8 ? 'active' : ''}" data-zoom="0.8">0.8x</button>
                  <button class="matrix-btn cartoon-control ${this.zoomLevel === 1.0 ? 'active' : ''}" data-zoom="1.0">1.0x (Mặc định)</button>
                  <button class="matrix-btn cartoon-control ${this.zoomLevel === 1.25 ? 'active' : ''}" data-zoom="1.25">1.25x</button>
                  <button class="matrix-btn cartoon-control ${this.zoomLevel === 1.5 ? 'active' : ''}" data-zoom="1.5">1.5x</button>
                </div>
              </div>

              <!-- Hàng 2: Lọc tư thế Pose API -->
              <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                <span style="font-weight: 700; font-size: 13px;">Tư thế Pose:</span>
                <button class="matrix-btn cartoon-control ${this.currentState === 'walk' ? 'active' : ''}" data-state="walk">Đi sang phải (walkRight)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'walkLeft' ? 'active' : ''}" data-state="walkLeft">Đi sang trái (walkLeft)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'panicRun' ? 'active' : ''}" data-state="panicRun">Chạy hoảng (panic)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'armsUp' ? 'active' : ''}" data-state="armsUp">Giơ tay (armsUp)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'holdSkirt' ? 'active' : ''}" data-state="holdSkirt">Ghì váy (holdSkirt)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'coverBoxers' ? 'active' : ''}" data-state="coverBoxers">Che quần đùi (coverBoxers)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'swim' ? 'active' : ''}" data-state="swim">Bơi lội (swim)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'dangle' ? 'active' : ''}" data-state="dangle">Túm cổ (dangle)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'flail' ? 'active' : ''}" data-state="flail">Vùng vẫy (flail)</button>
                <button class="matrix-btn cartoon-control ${this.currentState === 'boxers' ? 'active' : ''}" data-state="boxers">Gag trang phục</button>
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
        this.setZoomLevel(parseFloat(btn.getAttribute('data-zoom') || '1.0'));
      });
    });
  }

  public setZoomLevel(zoom: number): void {
    this.zoomLevel = zoom;
    if (this.app) {
      this.rebuildMatrix();
    }
  }

  private async initPixiMatrix(): Promise<void> {
    const holder = document.getElementById('pixi-matrix-holder');
    if (!holder) return;

    const myToken = this.initToken;
    const app = new Application();
    await app.init({
      width: Math.min(940, holder.clientWidth || 920),
      height: 540,
      backgroundColor: WORLD_COLORS.bgCream,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    if (!this.isOpen || myToken !== this.initToken) {
      app.destroy(true, { children: true });
      return;
    }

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
    for (const c of stage.removeChildren()) {
      c.destroy({ children: true });
    }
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

    interface MatrixConfigItem {
      person: Person;
      labelTitle: string;
      labelColor: number;
      labelSubtitle: string;
      isCustom?: boolean;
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
          person: {
            id: `matrix-female-${hair}-${i}`,
            name: `Nữ · ${hairNames[hair] || hair}`,
            gender: 'nu',
            weight: 1,
            alive: true,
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
        const bottomDesc = i % 2 === 0 ? 'Shorts' : 'Quần dài';
        itemsToCreate.push({
          person: {
            id: `matrix-male-${hair}-${i}`,
            name: `Nam · ${hairNames[hair] || hair}`,
            gender: 'nam',
            weight: 1,
            alive: true,
          },
          labelTitle: 'NAM ♂',
          labelColor: 0x3a86ff,
          labelSubtitle: `${bottomDesc} · ${hairNames[hair] || hair}`,
        });
      });
    }

    // 3. Tạo danh sách KHÁC (mũ / khăn / hoodie)
    if (this.currentGender === 'all' || this.currentGender === 'khac') {
      this.NEUTRAL_HAIRS.forEach((hair, i) => {
        const accNames = ['Mũ len', 'Mũ lưỡi trai', 'Khăn quàng'];
        const bottomDesc = i % 2 === 0 ? 'Yếm' : 'Quần dài';
        itemsToCreate.push({
          person: {
            id: `matrix-other-${hair}-${i}`,
            name: `Khác · ${accNames[i % 3]}`,
            gender: 'khac',
            weight: 1,
            alive: true,
          },
          labelTitle: 'KHÁC ⚧',
          labelColor: 0x9c27b0,
          labelSubtitle: `${accNames[i % 3]} · ${bottomDesc}`,
        });
      });
    }

    // 4. Tạo danh sách CUSTOM (Toàn bộ 7 linh vật vector có cử động đầy đủ)
    if (this.currentGender === 'all' || this.currentGender === 'custom') {
      PRESET_CHARACTERS.forEach((preset) => {
        itemsToCreate.push({
          person: {
            id: `matrix-custom-${preset.id}`,
            name: preset.name,
            gender: 'khac',
            avatar: preset.id, // Nhận diện qua getCreatureKind -> buildCreature(preset.id)
            weight: 1,
            alive: true,
          },
          labelTitle: `CUSTOM ${preset.emoji}`,
          labelColor: 0xe67e22,
          labelSubtitle: preset.name,
          isCustom: true,
        });
      });
    }

    // Bố trí theo hàng cột căn vừa vặn, không tràn viền thẻ
    const cols = Math.max(2, Math.min(6, Math.floor(this.app.screen.width / (105 * this.zoomLevel))));
    const colSpacing = this.app.screen.width / Math.max(1, cols);
    const rowSpacing = 135 * this.zoomLevel;

    // Điều chỉnh kích thước canvas nếu số lượng phần tử vượt quá chiều cao
    const totalRows = Math.ceil(itemsToCreate.length / cols);
    const neededHeight = Math.max(540, totalRows * rowSpacing + 90);
    if (this.app.renderer.height !== neededHeight) {
      this.app.renderer.resize(this.app.screen.width, neededHeight);
    }

    itemsToCreate.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);

      // KHỞI TẠO ĐỐI TƯỢNG PersonSprite THẬT (SINGLE SOURCE OF TRUTH)
      const sprite = new PersonSprite(item.person, true, 800, 1.0);
      sprite.isControlled = true;
      sprite.isControlledByMode = true;
      sprite.speed = 0;
      sprite.x = 0;
      sprite.y = 0;

      const cell = new Container();
      cell.x = colSpacing * 0.5 + col * colSpacing;
      cell.y = 58 + row * rowSpacing;

      const charRoot = new Container();
      charRoot.scale.set(this.zoomLevel, this.zoomLevel);
      charRoot.addChild(sprite.root);
      cell.addChild(charRoot);

      // Nhãn giới tính và phụ kiện gắn ngay dưới chân nhân vật
      const label = new Container();
      label.y = 52 * this.zoomLevel;

      // Tag pill nền bo tròn
      const pillBg = new Graphics();
      pillBg
        .roundRect(-36, 0, 72, 16, 5)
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

      cell.addChild(label);
      stage.addChild(cell);

      const matrixItem: MatrixItem = {
        person: item.person,
        sprite,
        state: this.currentState,
        time: idx * 0.35,
        label,
        isCustom: item.isCustom,
      };

      this.applyStateToSprite(matrixItem);
      this.items.push(matrixItem);
    });
  }

  private applyStateToSprite(item: MatrixItem): void {
    const sprite = item.sprite;
    const state = this.currentState;
    item.state = state;

    if (state === 'boxers' || state === 'coverBoxers') {
      if ((item.person.gender === 'nam' || item.person.gender === 'khac') && !item.isCustom) {
        sprite.setPose('coverBoxers', { keepGag: true });
        sprite.detachPants();
      } else if (item.person.gender === 'nu') {
        sprite.setPose('holdSkirt');
      } else {
        sprite.setPose('coverBoxers', { keepGag: true });
      }
    } else if (state === 'holdSkirt') {
      sprite.setPose('holdSkirt');
    } else if (state === 'walkLeft') {
      sprite.setPose('walk', { direction: -1 });
      sprite.direction = -1;
    } else if (state === 'walk') {
      sprite.setPose('walk', { direction: 1 });
      sprite.direction = 1;
    } else {
      sprite.setPose(state, { direction: 1 });
    }
  }

  private updateStateForAll(): void {
    this.container.querySelectorAll('[data-state]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-state') === this.currentState);
    });

    for (const item of this.items) {
      this.applyStateToSprite(item);
    }
  }

  private updateAnimations(dt: number): void {
    for (const item of this.items) {
      item.time += 0.08 * dt;
      item.sprite.updateDynamicPoseAnimation(dt);
    }
  }
}
