import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import { StyleKit } from '../../world/style/stylekit';

/**
 * Trình quản lý trò đùa trang phục (Gag) hợp ngữ cảnh Chế độ Máy Gắp Thú:
 * - Nam: Càng móc vào cạp quần làm tuột quần dài, lộ quần đùi chấm bi ôm che thân hoảng hốt
 * - Nữ: Càng móc vào nơ áo/váy, nhân vật ghì chặt váy bảo vệ quần short an toàn bên trong
 * - Khác: Càng móc khăn/mũ, hai tay bám giữ
 * - Custom Avatar: Lắc lư bồng bềnh, không bị tuột đồ
 */
export class ClawGagManager {
  private parentContainer: Container;
  private flyingPantsList: {
    container: Container;
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    vRot: number;
  }[] = [];

  constructor(parent: Container) {
    this.parentContainer = parent;
  }

  /**
   * Kích hoạt trò đùa trang phục khi càng gắp kẹp trúng nhân vật
   */
  public triggerClawGag(sprite: PersonSprite, enabled: boolean): void {
    if (!enabled) return;

    const person = sprite.person;
    if (!person) return;

    // 1. NHÂN VẬT TÙY CHỈNH (CUSTOM AVATAR) hoặc THÚ PRESET -> Miễn trừ gag quần áo
    if (person.avatar || sprite.built.creature) {
      sprite.setBlushVisible(true);
      return;
    }

    // 2. NHÂN VẬT NAM: Càng móc cạp quần tuột quần dài
    if (person.gender === 'nam') {
      const poses = ['cover_front', 'hunch_cover', 'turn_sideways', 'run_and_cover'] as const;
      const chosenPose = poses[Math.floor(Math.random() * poses.length)]!;

      // Chọn màu chấm bi token
      const dotColors = [
        WORLD_COLORS.mint,
        WORLD_COLORS.butter,
        WORLD_COLORS.accentPink,
        WORLD_COLORS.lavender,
        WORLD_COLORS.coralHover,
        WORLD_COLORS.accentLotus,
      ];
      const dotColor = dotColors[Math.floor(Math.random() * dotColors.length)]!;

      const detachedContainer = sprite.detachPants(dotColor, chosenPose);
      if (detachedContainer) {
        this.spawnFallingPantsContainer(detachedContainer, sprite.x, sprite.y - 10);
      } else {
        this.spawnFallingPants(sprite.x, sprite.y - 10);
      }
      return;
    }

    // 3. NHÂN VẬT NỮ: Ghì hai tay giữ tà váy (Pose holdSkirt)
    if (person.gender === 'nu') {
      sprite.setPose('holdSkirt', { keepGag: true });
      sprite.femaleHoldingSkirt = true;
      sprite.setBlushVisible(true);
      return;
    }

    // 4. NHÂN VẬT KHÁC: Giơ tay chụp mũ / khăn quàng
    sprite.neutralCatchingItem = true;
    sprite.setBlushVisible(true);
  }

  /**
   * Tiếp nhận container quần dài tách rời từ PersonSprite
   */
  private spawnFallingPantsContainer(container: Container, startX: number, startY: number): void {
    container.x = startX;
    container.y = startY;
    this.parentContainer.addChild(container);

    this.flyingPantsList.push({
      container,
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 3,
      vy: -2 - Math.random() * 2,
      rot: 0,
      vRot: (Math.random() - 0.5) * 0.2,
    });
  }

  /**
   * Tạo chiếc quần dài rơi lơ lửng xoay tít khi bị càng móc tuột (dự phòng)
   */
  private spawnFallingPants(startX: number, startY: number): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(60);
    const g = new Graphics();

    // Vẽ chiếc quần dài mận sẫm / xanh navy
    g.roundRect(-12, -8, 24, 18, 4)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);
    g.moveTo(-1, 0).lineTo(-1, 10).stroke(strokeThick);

    g.x = startX;
    g.y = startY;
    this.parentContainer.addChild(g);

    this.flyingPantsList.push({
      container: g,
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 3,
      vy: -2 - Math.random() * 2,
      rot: 0,
      vRot: (Math.random() - 0.5) * 0.2,
    });
  }

  /**
   * Cập nhật vật lý cho những chiếc quần bị tuột rơi
   */
  public update(dt: number, groundY: number): void {
    for (let i = this.flyingPantsList.length - 1; i >= 0; i--) {
      const p = this.flyingPantsList[i]!;
      p.vy += 0.25 * dt; // Trọng lực
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;

      p.container.x = p.x;
      p.container.y = p.y;
      p.container.rotation = p.rot;

      // Chạm đất thì nằm im trên vỉa hè
      if (p.y >= groundY + 44) {
        p.y = groundY + 44;
        p.vy = 0;
        p.vx = 0;
        p.vRot = 0;
      }
    }
  }

  public destroy(): void {
    for (const p of this.flyingPantsList) {
      p.container.destroy({ children: true });
    }
    this.flyingPantsList = [];
  }
}
