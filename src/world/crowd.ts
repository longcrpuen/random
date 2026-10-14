import { Container } from 'pixi.js';
import type { Person } from '../core/types';
import { PersonSprite } from './person-sprite';
import type { GroundEntityContainer } from './types';

export class CrowdManager {
  public root: Container;
  public charactersContainer: Container;
  public bubblesContainer: Container;
  public sprites: PersonSprite[] = [];

  private sidewalkYMin: number = 380;
  private sidewalkYMax: number = 520;
  private screenWidth: number = 1200;

  constructor() {
    this.root = new Container();
    this.charactersContainer = new Container();
    this.bubblesContainer = new Container();

    this.root.addChild(this.charactersContainer);
    this.root.addChild(this.bubblesContainer);
  }

  /**
   * Khởi tạo hoặc cập nhật đám đông từ danh sách người chơi + người qua đường
   */
  public setupCrowd(
    namedPersons: readonly Person[],
    fillerCount: number = 15,
    screenWidth: number = 1200,
    groundY: number = 460
  ): void {
    this.clear();
    this.screenWidth = screenWidth;
    this.sidewalkYMin = groundY - 60;
    this.sidewalkYMax = groundY + 70;

    let seed = 0;

    // 1. Tạo các nhân vật có tên (người chơi trong danh sách)
    for (const person of namedPersons) {
      const sprite = new PersonSprite(person, false, seed, this.screenWidth);
      this.initSpriteDepth(sprite, seed);
      this.sprites.push(sprite);
      this.charactersContainer.addChild(sprite.root);
      if (sprite.bubble) {
        this.bubblesContainer.addChild(sprite.bubble.root);
      }
      seed++;
    }

    // 2. Tạo người qua đường không tên (Fillers)
    for (let i = 0; i < fillerCount; i++) {
      const sprite = new PersonSprite(null, true, seed, this.screenWidth);
      this.initSpriteDepth(sprite, seed);
      this.sprites.push(sprite);
      this.charactersContainer.addChild(sprite.root);
      seed++;
    }

    this.sortDepth();
  }

  private initSpriteDepth(sprite: PersonSprite, seed: number): void {
    // Phân bổ ngẫu nhiên có trật tự trên vỉa hè
    const t = ((seed * 37) % 100) / 100;
    sprite.y = this.sidewalkYMin + t * (this.sidewalkYMax - this.sidewalkYMin);

    // Tính tỉ lệ xa gần theo trục Y (người đứng xa nhỏ hơn, người gần to hơn)
    const depthT = (sprite.y - this.sidewalkYMin) / (this.sidewalkYMax - this.sidewalkYMin || 1);
    const scale = 0.82 + depthT * 0.28; // Tỉ lệ từ 0.82 đến 1.10
    sprite.baseScale = scale;

    // Nhân vật xa hơn mờ nhẹ tạo chiều sâu không khí
    sprite.root.alpha = 0.9 + depthT * 0.1;
  }

  /**
   * Cập nhật vị trí toàn bộ đám đông mỗi frame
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
      sprite.update(delta, this.screenWidth, -80, this.screenWidth + 80, obstacles);
    }

    // Sắp xếp thứ tự hiển thị theo trục Y (Y-sorting) để người trước đè lên người sau
    this.sortDepth();

    // Cập nhật vị trí bong bóng tên kèm khử chồng lấn
    this.updateBubbles();
  }

  /**
   * Sắp xếp z-index / display list theo đường chân (foot point) của tất cả vật thể và người
   * - Người / vật thể có chân thấp hơn (gần camera hơn) sẽ vẽ ở phía trước.
   * - Thú nhỏ (chó, mèo): luôn vẽ DƯỚI người khi người đi qua cùng vị trí (người bước qua phía trên chúng).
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
   * Cập nhật vị trí bong bóng tên và xử lý chống chồng lấn đa nhân vật
   */
  private updateBubbles(): void {
    const withBubbles = this.sprites.filter((s) => s.bubble && s.alive);

    // Sắp xếp tạm theo tọa độ X để so sánh khoảng cách các bóng cạnh nhau
    withBubbles.sort((a, b) => a.x - b.x);

    const staggerOffsets: number[] = new Array(withBubbles.length).fill(0);

    for (let i = 0; i < withBubbles.length; i++) {
      const current = withBubbles[i]!;

      // Kiểm tra người đứng liền kề bên trái
      if (i > 0) {
        const prev = withBubbles[i - 1]!;
        const distDistX = Math.abs(current.x - prev.x);
        const distDistY = Math.abs(current.y - prev.y);

        // Nếu 2 người ở quá gần nhau theo cả 2 trục, so le độ cao bong bóng
        if (distDistX < 70 && distDistY < 45) {
          staggerOffsets[i] = staggerOffsets[i - 1] === -18 ? 0 : -18;
        }
      }

      current.bubble!.updatePosition(
        current.x,
        current.y,
        staggerOffsets[i],
        current.baseScale,
        current.getHeadOffsetY()
      );
    }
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

  public resize(groundY: number, screenWidth: number): void {
    this.screenWidth = screenWidth;
    this.sidewalkYMin = groundY - 60;
    this.sidewalkYMax = groundY + 70;
  }
}
