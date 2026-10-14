import { Container } from 'pixi.js';
import type { Person } from '../core/types';
import { PersonSprite } from './person-sprite';
import type { GroundEntityContainer } from './types';

/**
 * Thuật toán lấy mẫu Poisson-disk thích ứng (Adaptive Poisson-disk Sampling)
 * Giúp rải đều nhân vật khắp quảng trường đi bộ, không bị dồn cục, đảm bảo khoảng cách tối thiểu
 */
export function generatePoissonCrowdPoints(
  count: number,
  width: number,
  yMin: number,
  yMax: number,
  seed: number = 42
): Array<{ x: number; y: number }> {
  if (count <= 0) return [];
  const points: Array<{ x: number; y: number }> = [];
  const area = width * Math.max(10, yMax - yMin);
  // Bán kính phân tán lý tưởng theo mật độ đám đông
  const idealRadius = Math.sqrt(area / (count * 1.35));
  let minDistance = Math.min(95, Math.max(40, idealRadius * 0.85));

  let s = seed;
  const nextRand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const marginX = 45;
  const marginY = 18;
  const effectiveWidth = Math.max(100, width - marginX * 2);
  const effectiveHeight = Math.max(50, yMax - yMin - marginY * 2);

  let attempts = 0;
  while (points.length < count && attempts < count * 35) {
    attempts++;
    const candX = marginX + nextRand() * effectiveWidth;
    const candY = yMin + marginY + nextRand() * effectiveHeight;

    let tooClose = false;
    for (const p of points) {
      const dx = candX - p.x;
      const dy = (candY - p.y) * 1.5; // Trọng số Y cao hơn để chống chồng lấn bong bóng tên
      if (dx * dx + dy * dy < minDistance * minDistance) {
        tooClose = true;
        break;
      }
    }

    if (!tooClose) {
      points.push({ x: candX, y: candY });
    }

    if (attempts > count * 15 && minDistance > 30) {
      minDistance *= 0.88;
    }
  }

  // Bù các điểm còn lại nếu mật độ quá dày
  while (points.length < count) {
    const idx = points.length;
    const fx = marginX + ((idx * 137.5) % effectiveWidth);
    const fy = yMin + marginY + ((idx * 83.3) % effectiveHeight);
    points.push({ x: fx, y: fy });
  }

  return points;
}

export class CrowdManager {
  public root: Container;
  public charactersContainer: Container;
  public bubblesContainer: Container;
  public sprites: PersonSprite[] = [];

  public sidewalkYMin: number = 320;
  public sidewalkYMax: number = 660;
  public screenWidth: number = 1200;

  constructor() {
    this.root = new Container();
    this.charactersContainer = new Container();
    this.bubblesContainer = new Container();

    this.root.addChild(this.charactersContainer);
    this.root.addChild(this.bubblesContainer);
  }

  /**
   * Khởi tạo hoặc cập nhật đám đông từ danh sách người chơi + người qua đường
   * Mở rộng khu đi bộ sâu chiếm 55-65% chiều cao màn hình với phân bổ Poisson-disk
   */
  public setupCrowd(
    namedPersons: readonly Person[],
    fillerCount: number = 15,
    screenWidth: number = 1200,
    groundY: number = 460,
    screenHeight?: number
  ): void {
    this.clear();
    this.screenWidth = screenWidth;

    // Chiều sâu khu đi bộ: 55-65% chiều cao màn hình
    if (screenHeight && screenHeight > 300) {
      this.sidewalkYMin = Math.max(180, Math.round(screenHeight * 0.42));
      this.sidewalkYMax = Math.round(screenHeight - 45);
    } else {
      this.sidewalkYMin = groundY - 110;
      this.sidewalkYMax = groundY + 160;
    }

    const totalCount = namedPersons.length + fillerCount;
    const spawnPoints = generatePoissonCrowdPoints(
      totalCount,
      this.screenWidth,
      this.sidewalkYMin,
      this.sidewalkYMax,
      totalCount * 17
    );

    let seed = 0;

    // 1. Tạo các nhân vật có tên (người chơi trong danh sách)
    for (const person of namedPersons) {
      const pt = spawnPoints[seed] || { x: (seed * 137) % this.screenWidth, y: this.sidewalkYMin + 40 };
      const sprite = new PersonSprite(person, false, seed, this.screenWidth);
      sprite.x = pt.x;
      sprite.y = pt.y;
      sprite.baseY = pt.y;

      this.updateSpriteDepth(sprite);
      this.sprites.push(sprite);
      this.charactersContainer.addChild(sprite.root);
      if (sprite.bubble) {
        this.bubblesContainer.addChild(sprite.bubble.root);
      }
      seed++;
    }

    // 2. Tạo người qua đường không tên (Fillers)
    for (let i = 0; i < fillerCount; i++) {
      const pt = spawnPoints[seed] || { x: (seed * 137) % this.screenWidth, y: this.sidewalkYMin + 40 };
      const sprite = new PersonSprite(null, true, seed, this.screenWidth);
      sprite.x = pt.x;
      sprite.y = pt.y;
      sprite.baseY = pt.y;

      this.updateSpriteDepth(sprite);
      this.sprites.push(sprite);
      this.charactersContainer.addChild(sprite.root);
      seed++;
    }

    this.sortDepth();
  }

  /**
   * Tính tỉ lệ phối cảnh xa gần theo trục Y:
   * - Người ở xa nhỏ hơn (0.74), nhạt nhẹ tạo độ sâu không khí
   * - Người ở gần to hơn (1.12), tương phản sắc nét
   */
  public updateSpriteDepth(sprite: PersonSprite): void {
    const depthSpan = Math.max(1, this.sidewalkYMax - this.sidewalkYMin);
    const depthT = Math.min(1, Math.max(0, (sprite.y - this.sidewalkYMin) / depthSpan));
    const scale = 0.74 + depthT * 0.38; // Tỉ lệ từ 0.74 đến 1.12
    sprite.baseScale = scale;
    sprite.root.alpha = 0.88 + depthT * 0.12;
  }

  /**
   * Cập nhật vị trí toàn bộ đám đông mỗi frame (60fps, culling ngoài màn hình)
   */
  public update(delta: number, screenWidth: number): void {
    this.screenWidth = screenWidth;

    // Thu thập các vật cản tĩnh trên đường để người đi bộ tự né
    const obstacles: Array<{ x: number; footY: number; radius: number }> = [];
    for (const child of this.charactersContainer.children) {
      const ent = child as unknown as GroundEntityContainer;
      if (ent.entityType === 'prop' && ent.getFootY) {
        obstacles.push({
          x: child.x,
          footY: ent.getFootY(),
          radius: 28,
        });
      }
    }

    for (const sprite of this.sprites) {
      // Culling ngoài màn hình: tiết kiệm CPU/GPU khi nhân vật ra khỏi tầm nhìn
      const isOffscreen = sprite.x < -110 || sprite.x > this.screenWidth + 110;
      sprite.root.visible = !isOffscreen;
      if (sprite.bubble) {
        sprite.bubble.root.visible = !isOffscreen && sprite.alive;
      }

      sprite.update(delta, this.screenWidth, -80, this.screenWidth + 80, obstacles);

      // Cập nhật scale chiều sâu theo làn đi hiện tại
      this.updateSpriteDepth(sprite);
    }

    // Sắp xếp thứ tự hiển thị theo trục Y (Y-sorting) theo đường chân
    this.sortDepth();

    // Cập nhật vị trí bong bóng tên kèm khử chồng lấn ưu tiên góc nhìn camera
    this.updateBubbles();
  }

  /**
   * Sắp xếp z-index / display list theo đường chân (foot point) của tất cả vật thể và người
   * - Người / vật thể có chân thấp hơn (gần camera hơn) sẽ vẽ ở phía trước.
   * - Thú nhỏ (chó, mèo): luôn vẽ DƯỚI người khi người đi qua cùng vị trí.
   */
  public sortDepth(): void {
    this.charactersContainer.children.sort((a, b) => {
      const entA = a as unknown as GroundEntityContainer;
      const entB = b as unknown as GroundEntityContainer;
      const footA = entA.getFootY ? entA.getFootY() : entA.footY ?? entA.y;
      const footB = entB.getFootY ? entB.getFootY() : entB.footY ?? entB.y;

      // Nếu đường chân gần bằng nhau (trong khoảng 8px): Thú nhỏ luôn nằm DƯỚI người
      if (Math.abs(footA - footB) < 8) {
        if (entA.isPet && !entB.isPet) return -1;
        if (!entA.isPet && entB.isPet) return 1;
      }

      return footA - footB;
    });
  }

  /**
   * Cập nhật vị trí bong bóng tên:
   * - Ưu tiên người ở gần camera hơn (Y lớn hơn)
   * - Tự so le độ cao (-20px, -38px) khi đứng sát nhau để luôn đọc được tên
   * - Sắp xếp z-index của bong bóng theo trục Y
   */
  private updateBubbles(): void {
    const withBubbles = this.sprites.filter((s) => s.bubble && s.alive && s.root.visible);

    // Sắp xếp theo chiều sâu Y giảm dần: người gần camera nhất được ưu tiên giữ vị trí chuẩn
    withBubbles.sort((a, b) => b.y - a.y);

    const staggerOffsets = new Map<PersonSprite, number>();

    for (let i = 0; i < withBubbles.length; i++) {
      const current = withBubbles[i]!;
      let offset = 0;

      for (let j = 0; j < i; j++) {
        const prior = withBubbles[j]!;
        const dx = Math.abs(current.x - prior.x);
        const dy = Math.abs(current.y - prior.y);

        if (dx < 74 && dy < 48) {
          const priorOffset = staggerOffsets.get(prior) || 0;
          offset = priorOffset === -20 ? -38 : -20;
          break;
        }
      }

      staggerOffsets.set(current, offset);
      current.bubble!.updatePosition(
        current.x,
        current.y,
        offset,
        current.baseScale,
        current.getHeadOffsetY()
      );
    }

    // Sắp xếp container bong bóng tên để bóng của người phía trước luôn hiển thị bên trên
    this.bubblesContainer.children.sort((a, b) => {
      return (a.y ?? 0) - (b.y ?? 0);
    });
  }

  /**
   * Đồng bộ trạng thái loại bỏ / hồi sinh với store
   */
  public syncEliminatedStatus(eliminatedIds: Set<string>): void {
    for (const sprite of this.sprites) {
      if (!sprite.isFiller) {
        const isDead = eliminatedIds.has(sprite.id);
        sprite.setEliminated(isDead);
      }
    }
  }

  public clear(): void {
    for (const sprite of this.sprites) {
      if (sprite.root.parent === this.charactersContainer) {
        this.charactersContainer.removeChild(sprite.root);
      }
      sprite.destroy();
    }
    this.sprites = [];
    this.bubblesContainer.removeChildren();
  }

  public resize(groundY: number, screenWidth: number, screenHeight?: number): void {
    this.screenWidth = screenWidth;
    if (screenHeight && screenHeight > 300) {
      this.sidewalkYMin = Math.max(180, Math.round(screenHeight * 0.42));
      this.sidewalkYMax = Math.round(screenHeight - 45);
    } else {
      this.sidewalkYMin = groundY - 110;
      this.sidewalkYMax = groundY + 160;
    }
  }
}
