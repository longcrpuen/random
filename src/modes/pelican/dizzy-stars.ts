import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';

/**
 * Hiệu ứng Vòng Sao Choáng Váng (Dizzy Stars Effect)
 *
 * Hiển thị 3-4 ngôi sao hoạt hình màu vàng bơ (#FFE082) với viền mận (#6B3A5B),
 * quay tròn theo quỹ đạo elip nghiêng trên đầu nhân vật sau khi bị bồ nông phun ra.
 * Tôn trọng triệt để Style Guide & Anti-Slop (không dùng emoji, không hiệu ứng glow neon rẻ tiền).
 */
export class DizzyStarsEffect extends Container {
  private starGraphics: Graphics[] = [];
  private phase: number = 0;
  private readonly starCount: number = 3;
  private readonly radiusX: number = 22;
  private readonly radiusY: number = 7;

  constructor() {
    super();

    const strokeThin = {
      width: 1.5,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };

    for (let i = 0; i < this.starCount; i++) {
      const g = new Graphics();
      this.drawCartoonStar(g, strokeThin);
      this.starGraphics.push(g);
      this.addChild(g);
    }

    this.updatePositions();
  }

  /**
   * Vẽ ngôi sao 4 cánh mập mạp cute theo chuẩn Style Guide
   */
  private drawCartoonStar(
    g: Graphics,
    stroke: { width: number; color: number; cap: 'round'; join: 'round' }
  ): void {
    g.clear();
    // Ngôi sao 4 cánh bo tròn dễ thương
    g.moveTo(0, -6.5)
      .quadraticCurveTo(1.2, -1.2, 6.5, 0)
      .quadraticCurveTo(1.2, 1.2, 0, 6.5)
      .quadraticCurveTo(-1.2, 1.2, -6.5, 0)
      .quadraticCurveTo(-1.2, -1.2, 0, -6.5)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(stroke);

    // Chấm sáng nhỏ ở giữa
    g.circle(0, 0, 1.2).fill(0xffffff);
  }

  /**
   * Cập nhật chuyển động xoay tròn của các ngôi sao
   */
  public update(dt: number): void {
    this.phase += dt * 4.5;
    this.updatePositions();
  }

  private updatePositions(): void {
    for (let i = 0; i < this.starCount; i++) {
      const angle = this.phase + (i * Math.PI * 2) / this.starCount;
      const x = Math.cos(angle) * this.radiusX;
      const y = Math.sin(angle) * this.radiusY;

      const g = this.starGraphics[i];
      if (g) {
        g.position.set(x, y);

        // Hiệu ứng chiều sâu 3D giả lập: ngôi sao ở phía trước to hơn, ở phía sau nhỏ hơn
        const depth = (Math.sin(angle) + 1) / 2; // 0 (xa nhất) -> 1 (gần nhất)
        const scale = 0.75 + depth * 0.45;
        g.scale.set(scale, scale);
        g.alpha = 0.65 + depth * 0.35;
        g.rotation = angle * 0.5;
      }
    }
  }
}
