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

export interface FloatingGarmentItem {
  gfx: Graphics;
  isSkirt: boolean;
  color: number;
  startX: number;
  startY: number;
  targetHoverX: number; // Tọa độ rải rác trên không (tránh xa vị trí đứng của các nhân vật!)
  targetHoverY: number; // Cao độ rải rác từ y = 130px đến y = 285px
  phase: number;
}

/**
 * 4G-04: Hệ thống Quần & Váy bị hút bay LƠ LỬNG RẢI RÁC TRÊN KHÔNG (Không che người!)
 */
export function spawnScatteredFloatingGarments(
  layer: Container,
  sprites: PersonSprite[],
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): FloatingGarmentItem[] {
  const items: FloatingGarmentItem[] = [];
  const count = Math.min(sprites.length, 18); // Rải rác 12-18 chiếc quần & váy bay lơ lửng trên bầu trời

  for (let i = 0; i < count; i++) {
    const sp = sprites[i]!;
    const isSkirt = sp.person?.gender === 'nu';
    const color =
      (sp as PersonSprite & { bottomColor?: number }).bottomColor ??
      sp.built?.config?.bottomColor ??
      (isSkirt ? 0xFF8FAB : 0x98E4D6);

    const gfx = new Graphics();
    if (isSkirt) {
      // Vẽ chiếc Chân Váy Xếp Ly chữ A đang bay lơ lửng:
      gfx
        .moveTo(-8, -6)
        .lineTo(8, -6)
        .lineTo(14, 6)
        .bezierCurveTo(5, 8, -5, 8, -14, 6)
        .closePath()
        .fill({ color })
        .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });
      gfx.moveTo(-3.5, -3).lineTo(-5.5, 5).moveTo(3.5, -3).lineTo(5.5, 5)
        .stroke({ color: 0x6B3A5B, width: 1.6 });
    } else {
      // Vẽ chiếc Quần Dài 2 Ống của Nam đang bay lơ lửng:
      gfx
        .moveTo(-8.5, -7)
        .lineTo(8.5, -7)
        .lineTo(9.0, 7)
        .lineTo(1.8, 7)
        .lineTo(0, -1)
        .lineTo(-1.8, 7)
        .lineTo(-9.0, 7)
        .closePath()
        .fill({ color })
        .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });
    }

    // Tính vị trí lơ lửng RẢI RÁC trên vùng trời (y từ 135px đến 285px, x chia đều + lệch khỏi đầu người):
    const slotW = (stageBounds.xMax - stageBounds.xMin - 240) / Math.max(1, count);
    const targetHoverX = stageBounds.xMin + 120 + i * slotW + ((i % 2 === 0 ? 1 : -1) * 32);
    const targetHoverY = 135 + (i % 4) * 38; // 4 tầng độ cao rải rác trên bầu trời (cao hơn hẳn đám đông y >= 320!)

    gfx.position.set(sp.x, sp.y - 20);
    layer.addChild(gfx);

    items.push({
      gfx,
      isSkirt,
      color,
      startX: sp.x,
      startY: sp.y - 20,
      targetHoverX,
      targetHoverY,
      phase: i * 0.85,
    });
  }
  return items;
}

/**
 * Cập nhật mỗi frame trong Giai đoạn 2 của UFO
 */
export function updateScatteredFloatingGarments(
  items: FloatingGarmentItem[],
  suckElapsed: number // giây tính từ lúc UFO bắt đầu bật tia hút
): void {
  const liftT = Math.min(1, suckElapsed / 0.65); // Bay vọt từ người lên vị trí rải rác trên không trong 0.65s đầu
  const easeOut = 1 - Math.pow(1 - liftT, 3);

  for (const item of items) {
    const baseX = item.startX + (item.targetHoverX - item.startX) * easeOut;
    const baseY = item.startY + (item.targetHoverY - item.startY) * easeOut;

    // Lơ lửng bồng bềnh phản trọng lực trên bầu trời mà KHÔNG BAO GIỜ đè lên mặt nhân vật:
    item.gfx.x = baseX + Math.sin(suckElapsed * 3.2 + item.phase) * 14;
    item.gfx.y = baseY + Math.cos(suckElapsed * 4.0 + item.phase) * 10;
    item.gfx.rotation = Math.sin(suckElapsed * 3.8 + item.phase) * 0.45;
  }
}

export class UFOGagManager {
  private flyingPropsContainer: Container;
  public flyingProps: FlyingProp[] = [];
  public scatteredGarments: FloatingGarmentItem[] = [];
  private suckElapsed: number = 0;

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
  private lastSkirtVariant: string = '';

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

    if (this.scatteredGarments.length === 0) {
      this.scatteredGarments = spawnScatteredFloatingGarments(this.flyingPropsContainer, sprites);
    }

    let maleCount = 0;

    for (const sprite of sprites) {
      if (!sprite) {
        continue;
      }
      if (sprite.root && (sprite.root.destroyed || !sprite.root.position)) {
        continue;
      }
      if (sprite.built?.isCustomAvatar) {
        // Nhân vật custom: KHÔNG áp dụng gag trang phục, chỉ nhún nhảy lộn nhào
        continue;
      }

      const gender = sprite.person?.gender || sprite.built.config.gender;

      if (gender === 'nam') {
        // --- GAG NAM: Tuột quần dài bay mất, lộ quần đùi chấm bi ---
        const colorToken = this.DOT_COLORS[maleCount % this.DOT_COLORS.length]!;
        maleCount++;

        // AUDIT-27: detachPants() PHẢI chạy trước stripOuterBottomsForRound() (nếu không luôn trả null)
        const detachedPants = sprite.detachPants(colorToken);
        sprite.stripOuterBottomsForRound?.();
        if (detachedPants) {
          sprite.setPose?.('ufoMaleFlail', { keepGag: true, lock: true, force: true });
          detachedPants.zIndex = 10;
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
        // --- GAG NỮ: 4G-04 Váy bay lên trời (skirt.visible = false), lộ quần đùi mặc trong váy ---
        let variant: string;
        do {
          variant = this.SKIRT_VARIANTS[Math.floor(Math.random() * this.SKIRT_VARIANTS.length)]!;
        } while (variant === this.lastSkirtVariant && this.SKIRT_VARIANTS.length > 1);
        this.lastSkirtVariant = variant;

        sprite.applySkirtGag?.(variant, 0);
        sprite.stripOuterBottomsForRound?.();
        sprite.setPose?.('ufoFemaleCover', { keepGag: true, lock: true, force: true });
        sprite.setSkirtHoldingReaction?.(true);
      } else {
        // --- GAG TRUNG TÍNH (KHÁC): Mũ bay / Khăn quàng bay thẳng vào không trung ---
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
   * Cập nhật chuyển động của các vật phẩm bay (quần, mũ, váy bay rải rác)
   */
  public update(
    delta: number,
    time: number,
    _sprites: PersonSprite[],
    hatchPoint?: { x: number; y: number }
  ): void {
    // 1. Cập nhật quần & váy bay lơ lửng rải rác trên không (4G-04)
    if (this.scatteredGarments.length > 0) {
      this.suckElapsed += delta;
      updateScatteredFloatingGarments(this.scatteredGarments, this.suckElapsed);
    }

    // 2. Cập nhật đồ bay (4F-05: bay cao hẳn lên 140px-220px phía trên đỉnh đầu nạn nhân, thu nhỏ dần)
    for (let i = this.flyingProps.length - 1; i >= 0; i--) {
      const prop = this.flyingProps[i]!;
      if (prop.targetSprite && prop.targetSprite.root && !prop.targetSprite.root.destroyed) {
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
        prop.container.zIndex = 10;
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
    for (const item of this.scatteredGarments) {
      item.gfx.destroy();
    }
    this.scatteredGarments = [];
    this.suckElapsed = 0;
    this.flyingPropsContainer.removeChildren();
    this.lastSkirtVariant = '';
  }

  public destroy(): void {
    this.clear();
    this.flyingPropsContainer.destroy({ children: true });
  }
}
