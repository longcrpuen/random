import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

export interface FlyingProp {
  container: Container;
  vx: number;
  vy: number;
  rotSpeed: number;
  snagged?: boolean;
  targetSprite?: PersonSprite;
  index?: number;
}

export class UFOGagManager {
  private flyingPropsContainer: Container;
  public flyingProps: FlyingProp[] = [];
  private lastSkirtVariant: string = '';

  private readonly DOT_COLORS = [
    WORLD_COLORS.mint,
    WORLD_COLORS.accentPink,
    WORLD_COLORS.butter,
    WORLD_COLORS.lavender,
    WORLD_COLORS.accentLotus,
    WORLD_COLORS.coralHover,
  ];

  private readonly SKIRT_VARIANTS = [
    'umbrella',
    'fan_spin',
    'flag_flutter',
    'flip_up',
    'wave',
    'balloon',
  ];

  constructor(parentContainer: Container) {
    this.flyingPropsContainer = new Container();
    parentContainer.addChild(this.flyingPropsContainer);
  }

  /**
   * Kích hoạt gag theo giới tính cho danh sách nhân vật
   */
  public triggerGagsForSprites(
    sprites: PersonSprite[],
    clothingGagAllowed: boolean
  ): void {
    if (!clothingGagAllowed) return;

    let maleCount = 0;

    for (const sprite of sprites) {
      if (!sprite) {
        continue;
      }
      if (sprite.root && ((sprite.root as any).destroyed || !sprite.root.position)) {
        continue;
      }
      if (sprite.built?.isCustomAvatar) {
        // Nhân vật custom: KHÔNG áp dụng gag trang phục, chỉ nhún nhảy lộn nhào
        continue;
      }

      const gender = sprite.person?.gender || sprite.built.config.gender;

      if (gender === 'nam') {
        // --- GAG NAM: Tuột quần dài bay mất, lộ quần đùi chấm bi ---
        // Mỗi người nam trong cùng lượt có một màu chấm bi KHÁC NHAU từ bảng token
        const colorToken = this.DOT_COLORS[maleCount % this.DOT_COLORS.length]!;
        maleCount++;

        sprite.stripOuterBottomsForRound?.();
        const detachedPants = sprite.detachPants(colorToken);
        if (detachedPants) {
          sprite.setPose?.('ufoMaleFlail', { keepGag: true, lock: true, force: true });
          detachedPants.zIndex = 9000;
          this.flyingPropsContainer.sortableChildren = true;
          this.flyingPropsContainer.addChild(detachedPants);
          this.flyingProps.push({
            container: detachedPants,
            vx: 0,
            vy: 0,
            rotSpeed: 0.15,
            snagged: false,
            targetSprite: sprite,
            index: maleCount,
          });
        }
      } else if (gender === 'nu') {
        // --- GAG NỮ: Váy bị gió hất với 6 biến thể, không lặp liên tiếp ---
        // C3: Nhân vật phản ứng bằng động tác ghì váy/che váy cuống cuồng, KHÔNG BAO GIỜ mất quần
        let available = this.SKIRT_VARIANTS.filter((v) => v !== this.lastSkirtVariant);
        if (available.length === 0) available = this.SKIRT_VARIANTS;
        const variant = available[Math.floor(Math.random() * available.length)]!;
        this.lastSkirtVariant = variant;

        sprite.setPose?.('ufoFemaleCover', { keepGag: true, lock: true, force: true });
        sprite.applySkirtGag?.(variant, 0);
        sprite.setSkirtHoldingReaction?.(true);
      } else {
        // --- GAG TRUNG TÍNH (KHÁC): Mũ bay / Khăn quàng bay thẳng vào không trung ---
        // C3: Nhân vật setPose 'flail' với mũ/khăn bay
        sprite.setPose?.('flail', { lock: true, force: true });
        sprite.setNeutralCatchingReaction?.(true);
        const flyingHat = new Container();
        const g = new Graphics();
        g.roundRect(-8, -4, 16, 8, 3)
          .fill(WORLD_COLORS.butter)
          .stroke({ width: 2, color: WORLD_COLORS.strokePlum, join: 'round', cap: 'round' });
        g.ellipse(0, 4, 14, 4)
          .fill(WORLD_COLORS.butter)
          .stroke({ width: 2, color: WORLD_COLORS.strokePlum, join: 'round', cap: 'round' });
        flyingHat.addChild(g);
        flyingHat.position.set(sprite.root.x, sprite.root.y - 45);

        this.flyingPropsContainer.addChild(flyingHat);
        this.flyingProps.push({
          container: flyingHat,
          vx: (Math.random() - 0.5) * 4,
          vy: -5 - Math.random() * 2,
          rotSpeed: 0.15,
        });
      }
    }
  }

  /**
   * Cập nhật chuyển động của các vật phẩm bay (quần, mũ)
   */
  public update(
    delta: number,
    time: number,
    sprites: PersonSprite[],
    hatchPoint?: { x: number; y: number }
  ): void {
    // 1. Cập nhật hiệu ứng động cho váy nữ
    for (const sprite of sprites) {
      const gender = sprite.person?.gender || sprite.built.config.gender;
      if (gender === 'nu' && !sprite.built.isCustomAvatar) {
        sprite.applySkirtGag(this.lastSkirtVariant || 'umbrella', time);
      }
    }

    // 2. Cập nhật đồ bay (4F-05: bay cao hẳn lên 140px-220px phía trên đỉnh đầu nạn nhân, thu nhỏ dần)
    for (let i = this.flyingProps.length - 1; i >= 0; i--) {
      const prop = this.flyingProps[i]!;
      if (prop.targetSprite && prop.targetSprite.root && !(prop.targetSprite.root as any).destroyed) {
        const victim = prop.targetSprite;
        const idx = prop.index || 0;
        const hatchX = hatchPoint ? hatchPoint.x : victim.root.x;
        const highLiftY = 140 + Math.min(80, time * 12) + Math.sin(time * 5 + idx) * 18;
        const targetX = victim.root.x + (hatchX - victim.root.x) * 0.35 + Math.sin(time * 7 + idx) * 16;
        const targetY = Math.min(victim.root.y - 140, victim.root.y - highLiftY);
        prop.container.x += (targetX - prop.container.x) * Math.min(1, 0.25 * delta * 60);
        prop.container.y += (targetY - prop.container.y) * Math.min(1, 0.25 * delta * 60);
        prop.container.rotation = Math.sin(time * 8 + idx) * 0.55;
        prop.container.scale.set(Math.max(0.45, 0.85 - Math.min(0.35, time * 0.05)));
        prop.container.zIndex = 9000;
        if (!victim.root.visible || victim.isCaptured === false) {
          prop.targetSprite = undefined;
        }
      } else if (!prop.snagged) {
        prop.container.x += prop.vx * delta;
        prop.container.y += prop.vy * delta;
        prop.container.rotation += prop.rotSpeed * delta;
        prop.vy += 0.08 * delta; // Trọng lực nhẹ cuốn theo gió

        // Nếu bay lên quá cao hoặc ra khỏi màn hình
        if (prop.container.y < -120) {
          this.flyingPropsContainer.removeChild(prop.container);
          prop.container.destroy();
          this.flyingProps.splice(i, 1);
        }
      }
    }
  }

  public clear(): void {
    for (const prop of this.flyingProps) {
      prop.container.destroy();
    }
    this.flyingProps = [];
    this.flyingPropsContainer.removeChildren();
    this.lastSkirtVariant = '';
  }

  public destroy(): void {
    this.clear();
    this.flyingPropsContainer.destroy({ children: true });
  }
}
