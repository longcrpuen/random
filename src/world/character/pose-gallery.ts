import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  buildCharacter,
  generateRandomVisualConfig,
  type BuiltCharacter,
} from '../character-builder';
import { buildCreature, type CreatureKind, type CreatureActor } from './creature';
import { WORLD_COLORS, type Gender, type HairStyle, type BottomType } from '../types';
import type { PoseType } from '../person-sprite';
import { StyleKit } from '../style/stylekit';
import { solvePoseAngles } from './rig';

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  genderBadge: string;
  genderColor: number;
  built?: BuiltCharacter;
  creature?: CreatureActor;
  root: Container;
  pose: PoseType;
  armPhase: number;
  legPhase: number;
}

export class PoseGalleryModal {
  private modalEl: HTMLElement | null = null;
  private canvasHost: HTMLElement | null = null;
  private app: Application | null = null;
  public isOpen: boolean = false;
  private items: GalleryItem[] = [];
  private currentGenderFilter: 'all' | Gender | 'creature' = 'all';
  private currentPoseFilter: 'all' | PoseType = 'all';
  private isPlaying: boolean = true;
  private zoomLevel: number = 1.8;
  private animTimer: number = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      (window as unknown as { __openPoseGallery: () => void }).__openPoseGallery = () => this.open();
    }
  }

  public open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.createDom();
    void this.initPixi();
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    if (this.app) {
      this.app.destroy(true, { children: true });
      this.app = null;
    }
    if (this.modalEl && this.modalEl.parentNode) {
      this.modalEl.parentNode.removeChild(this.modalEl);
      this.modalEl = null;
    }
    this.items = [];
  }

  private createDom(): void {
    const modal = document.createElement('div');
    modal.className = 'pose-gallery-modal-overlay';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(38, 18, 28, 0.58); backdrop-filter: none; -webkit-backdrop-filter: none;
      display: flex; flex-direction: column;
      font-family: 'Nunito', -apple-system, sans-serif;
      color: #562B46;
    `;

    modal.innerHTML = `
      <div style="background: #FFF7F2; border-bottom: 3px solid #6B3A5B; padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <h2 style="margin: 0; font-family: 'Baloo 2', cursive; font-size: 20px; color: #562B46;">
            🎨 Phòng Trưng Bày Tư Thế & Phân Lớp (Phase 3e Debug Gallery)
          </h2>
          <span style="background: #FFE082; border: 1.5px solid #6B3A5B; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;">
            Tay Trước/Sau · 2 Ống Quần · Sịp Chấm Bi · Thú Preset
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; gap: 4px; background: #FFE6DD; padding: 3px; border-radius: 999px; border: 1.5px solid #6B3A5B;">
            <button class="pg-filter-btn cartoon-control active" data-gender="all">Tất cả</button>
            <button class="pg-filter-btn cartoon-control" data-gender="nam">Nam ♂</button>
            <button class="pg-filter-btn cartoon-control" data-gender="nu">Nữ ♀</button>
            <button class="pg-filter-btn cartoon-control" data-gender="khac">Khác ⚧</button>
            <button class="pg-filter-btn cartoon-control" data-gender="creature">Thú 7 Loài</button>
          </div>

          <select class="pg-pose-select cartoon-control" style="background: #FFF7F2; border: 2px solid #6B3A5B; border-radius: 999px; padding: 4px 10px; font-weight: 700; font-size: 13px; color: #562B46; cursor: pointer;">
            <option value="all">Tất cả tư thế (All Poses)</option>
            <option value="walk">walk (Đi bộ 2 chân lệch nhau)</option>
            <option value="holdSkirt">holdSkirt (Nữ ghì váy trước/sau)</option>
            <option value="coverBoxers">coverBoxers (Nam che sịp chấm bi)</option>
            <option value="swim">swim (Bơi lội / Sóng thần)</option>
            <option value="dangle">dangle (Túm cổ áo/gáy lơ lửng)</option>
            <option value="armsUp">armsUp (Giơ 2 tay đầu hàng)</option>
            <option value="panicRun">panicRun (Chạy hoảng loạn)</option>
            <option value="flail">flail (Vùng vẫy trên không)</option>
          </select>

          <button class="pg-play-btn cartoon-control" style="background: #FF8FAB; border: 2px solid #6B3A5B; border-radius: 999px; padding: 4px 14px; font-weight: 700; font-size: 13px; color: #562B46; cursor: pointer;">
            ⏸ Tạm dừng
          </button>

          <button class="pg-close-btn cartoon-control" style="background: #E63946; color: #fff; border: 2px solid #6B3A5B; border-radius: 999px; padding: 4px 12px; font-weight: 800; cursor: pointer;">
            ✕ Đóng
          </button>
        </div>
      </div>

      <div class="pg-canvas-host" style="flex: 1; overflow-y: auto; overflow-x: hidden; background: #FFF0EA; position: relative;"></div>
    `;

    this.modalEl = modal;
    this.canvasHost = modal.querySelector('.pg-canvas-host');
    document.body.appendChild(modal);

    // Bắt sự kiện UI
    modal.querySelectorAll('.pg-filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        modal.querySelectorAll('.pg-filter-btn').forEach((b) => b.classList.remove('active'));
        const target = e.currentTarget as HTMLElement;
        target.classList.add('active');
        this.currentGenderFilter = target.getAttribute('data-gender') as 'all' | Gender | 'creature';
        this.rebuildScene();
      });
    });

    const poseSelect = modal.querySelector('.pg-pose-select') as HTMLSelectElement;
    poseSelect.addEventListener('change', () => {
      this.currentPoseFilter = poseSelect.value as 'all' | PoseType;
      this.rebuildScene();
    });

    const playBtn = modal.querySelector('.pg-play-btn') as HTMLButtonElement;
    playBtn.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      playBtn.innerText = this.isPlaying ? '⏸ Tạm dừng' : '▶ Tiếp tục';
    });

    const closeBtn = modal.querySelector('.pg-close-btn') as HTMLButtonElement;
    closeBtn.addEventListener('click', () => this.close());
  }

  private async initPixi(): Promise<void> {
    if (!this.canvasHost) return;
    const width = this.canvasHost.clientWidth || window.innerWidth;
    const height = Math.max(700, this.canvasHost.clientHeight || window.innerHeight);

    const app = new Application();
    await app.init({
      width,
      height,
      backgroundColor: 0xfff0ea,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    this.canvasHost.appendChild(app.canvas);
    this.app = app;

    this.rebuildScene();

    app.ticker.add((ticker) => {
      if (this.isPlaying) {
        this.animTimer += ticker.deltaTime * 0.04;
        this.updatePoses(ticker.deltaTime);
      }
    });
  }

  private rebuildScene(): void {
    if (!this.app) return;
    for (const child of this.app.stage.removeChildren()) {
      child.destroy({ children: true });
    }
    this.items = [];

    const posesToDisplay: PoseType[] =
      this.currentPoseFilter === 'all'
        ? ['walk', 'holdSkirt', 'coverBoxers', 'dangle', 'armsUp', 'panicRun', 'flail']
        : [this.currentPoseFilter];

    const specs: Array<{
      gender: Gender | 'creature';
      creatureKind?: CreatureKind;
      hairStyle?: HairStyle;
      bottomType?: BottomType;
      title: string;
      subtitle: string;
      badge: string;
      badgeColor: number;
    }> = [];

    // Danh sách Người
    if (this.currentGenderFilter === 'all' || this.currentGenderFilter === 'nam') {
      specs.push({
        gender: 'nam',
        hairStyle: 'short_neat',
        bottomType: 'pants',
        title: 'Nam (Quần dài 2 ống)',
        subtitle: '2 ống quần tách biệt · sịp chấm bi',
        badge: 'NAM ♂',
        badgeColor: 0x3b82f6,
      });
      specs.push({
        gender: 'nam',
        hairStyle: 'short_spiky',
        bottomType: 'shorts',
        title: 'Nam (Quần short)',
        subtitle: 'Đường đũng cạp rõ ràng',
        badge: 'NAM ♂',
        badgeColor: 0x3b82f6,
      });
    }

    if (this.currentGenderFilter === 'all' || this.currentGenderFilter === 'nu') {
      specs.push({
        gender: 'nu',
        hairStyle: 'long_straight',
        bottomType: 'skirt',
        title: 'Nữ (Tóc dài suôn mượt)',
        subtitle: 'Tóc gọn không bờm · ghì váy',
        badge: 'NỮ ♀',
        badgeColor: 0xec4899,
      });
      specs.push({
        gender: 'nu',
        hairStyle: 'pigtails',
        bottomType: 'skirt',
        title: 'Nữ (Tóc bím 2 bên)',
        subtitle: 'Váy xếp ly A-line · bloomers',
        badge: 'NỮ ♀',
        badgeColor: 0xec4899,
      });
    }

    if (this.currentGenderFilter === 'all' || this.currentGenderFilter === 'khac') {
      specs.push({
        gender: 'khac',
        hairStyle: 'bob_bangs',
        bottomType: 'overall',
        title: 'Khác (Quần yếm kim loại)',
        subtitle: 'Cổ áo khít thân không hở',
        badge: 'KHÁC ⚧',
        badgeColor: 0x9c27b0,
      });
    }

    // Danh sách Thú 7 loài
    if (this.currentGenderFilter === 'all' || this.currentGenderFilter === 'creature') {
      const creatures: CreatureKind[] = ['cow', 'chicken', 'duck', 'cat', 'rabbit', 'bear', 'dog'];
      const names: Record<CreatureKind, string> = {
        cow: 'Bò sữa (đốm, sừng vàng, mũi hồng)',
        chicken: 'Gà mào đỏ (mỏ vàng, cánh)',
        duck: 'Vịt ngố (mỏ bẹt, chân màng)',
        cat: 'Mèo mướp (tai nhọn, ria mép)',
        rabbit: 'Thỏ trắng (tai dài, má hồng)',
        bear: 'Gấu nâu (mõm kem, tròn xoe)',
        dog: 'Cún con (tai cụp, đuôi vẫy)',
      };

      creatures.forEach((k) => {
        specs.push({
          gender: 'creature',
          creatureKind: k,
          title: names[k],
          subtitle: 'Vector code 100% · viền mận tím',
          badge: `THÚ 🐾 ${k.toUpperCase()}`,
          badgeColor: 0xe67e22,
        });
      });
    }

    // Tạo các card nhân vật x pose
    const cardWidth = 140;
    const cardHeight = 160;
    const screenWidth = this.app.screen.width;
    const cols = Math.max(2, Math.floor(screenWidth / cardWidth));
    const paddingX = 20;
    const paddingY = 20;

    let index = 0;

    posesToDisplay.forEach((pose) => {
      specs.forEach((spec) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const posX = paddingX + col * cardWidth + cardWidth / 2;
        const posY = paddingY + row * cardHeight + 85;

        const card = new Container();
        card.position.set(posX, posY);

        // Khung card nền
        const cardBg = new Graphics();
        cardBg
          .roundRect(-cardWidth / 2 + 5, -80, cardWidth - 10, cardHeight - 10, 12)
          .fill(0xfff7f2)
          .stroke(StyleKit.getOuterStrokeOptions(120));
        card.addChild(cardBg);

        // Header: Badge tư thế & Giới tính
        const textStyle = new TextStyle({
          fontFamily: 'Nunito',
          fontSize: 10,
          fontWeight: '700',
          fill: WORLD_COLORS.strokePlum,
        });
        const poseLabel = new Text({ text: `[${pose}]`, style: textStyle });
        poseLabel.anchor.set(0.5, 0);
        poseLabel.position.set(0, -75);
        card.addChild(poseLabel);

        const subStyle = new TextStyle({
          fontFamily: 'Nunito',
          fontSize: 9,
          fill: WORLD_COLORS.textSubtle,
          wordWrap: true,
          wordWrapWidth: cardWidth - 14,
          align: 'center',
        });
        const titleLabel = new Text({ text: spec.title, style: subStyle });
        titleLabel.anchor.set(0.5, 1);
        titleLabel.position.set(0, 70);
        card.addChild(titleLabel);

        if (spec.gender === 'creature' && spec.creatureKind) {
          const creature = buildCreature(spec.creatureKind, index);
          creature.root.scale.set(this.zoomLevel * 0.9);
          card.addChild(creature.root);
          this.items.push({
            id: `item-${index}`,
            title: spec.title,
            subtitle: spec.subtitle,
            genderBadge: spec.badge,
            genderColor: spec.badgeColor,
            creature,
            root: card,
            pose,
            armPhase: Math.random() * 5,
            legPhase: Math.random() * 5,
          });
        } else {
          const cfg = generateRandomVisualConfig(spec.gender as Gender, index);
          if (spec.hairStyle) cfg.hairStyle = spec.hairStyle;
          if (spec.bottomType) cfg.bottomType = spec.bottomType;

          const built = buildCharacter(cfg);
          built.root.scale.set(this.zoomLevel);
          card.addChild(built.root);

          // Nếu pose là coverBoxers trên nam: ẩn quần để lộ sịp chấm bi
          if (pose === 'coverBoxers' && spec.gender === 'nam') {
            built.bottomsContainer.visible = false;
            if (built.leftPantLeg) built.leftPantLeg.visible = false;
            if (built.rightPantLeg) built.rightPantLeg.visible = false;
            if (built.leftPantSleeve) built.leftPantSleeve.visible = false;
            if (built.rightPantSleeve) built.rightPantSleeve.visible = false;
            built.underwearContainer.visible = true;
          }

          this.items.push({
            id: `item-${index}`,
            title: spec.title,
            subtitle: spec.subtitle,
            genderBadge: spec.badge,
            genderColor: spec.badgeColor,
            built,
            root: card,
            pose,
            armPhase: Math.random() * 5,
            legPhase: Math.random() * 5,
          });
        }

        this.app!.stage.addChild(card);
        index++;
      });
    });

    const totalRows = Math.ceil(index / cols);
    const neededHeight = Math.max(700, totalRows * cardHeight + 80);
    if (this.app.renderer.height !== neededHeight) {
      this.app.renderer.resize(this.app.screen.width, neededHeight);
    }
  }

  private updatePoses(delta: number): void {
    const t = this.animTimer;

    this.items.forEach((item) => {
      const p = item.pose;

      if (item.creature) {
        if (p === 'flail' || p === 'dangle' || p === 'panicRun') {
          item.creature.playFlail(delta);
        } else {
          item.creature.playWalk(delta);
        }
        return;
      }

      if (!item.built) return;
      const b = item.built;

      const angles = solvePoseAngles(p, {
        phase: t * 2.8,
        armPhase: t * 2.8,
        legPhase: t * 2.8,
      });

      b.setArmLayers?.(angles.armLayerLeft, angles.armLayerRight);
      b.leftLeg.rotation = angles.leftLegRot;
      b.rightLeg.rotation = angles.rightLegRot;
      if (b.leftPantLeg) {
        b.leftPantLeg.rotation = angles.leftPantLegRot;
        b.leftPantLeg.scale.y = angles.pantLegStretch;
      }
      if (b.rightPantLeg) {
        b.rightPantLeg.rotation = angles.rightPantLegRot;
        b.rightPantLeg.scale.y = angles.pantLegStretch;
      }
      if (b.bottomsContainer.visible) {
        b.bottomsContainer.rotation = angles.skirtSway;
        b.bottomsContainer.skew.x = angles.skirtSkew;
        b.bottomsContainer.scale.y = angles.skirtScaleY;
      }
      b.leftArm.rotation = angles.leftArmRot;
      b.rightArm.rotation = angles.rightArmRot;
      b.headContainer.rotation = angles.headRot;
      b.bodyContainer.rotation = angles.bodyRot;
      b.bodyContainer.y = angles.bodyY;
    });
  }
}

export const poseGallery = new PoseGalleryModal();
