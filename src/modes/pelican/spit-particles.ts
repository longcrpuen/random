import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { getOuterStrokeOptions } from '../../world/style/stylekit';

interface SpitParticleItem {
  g: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  alpha: number;
  decay: number;
  isBubble: boolean;
}

/**
 * Hiệu ứng Giọt Nước Bọt & Bong Bóng Hoạt Hình khi Bồ Nông Ĩa/Phun Người
 *
 * Sinh ra chùm 6-10 giọt nước bọt và bong bóng cute hình giọt nước / hình tròn,
 * bung ra từ chóp mỏ bồ nông theo hướng bay của nhân vật, có trọng lực rơi nhẹ.
 * Nét vẽ tuân thủ StyleKit viền mận chuẩn.
 */
export class SpitParticlesEffect extends Container {
  private particles: SpitParticleItem[] = [];
  public isFinished: boolean = false;

  constructor(startX: number, startY: number, dirX: number = 1) {
    super();

    // Chuẩn hóa độ dày nét theo StyleKit cho hạt nước bọt/bong bóng ~15px
    const strokeThin = getOuterStrokeOptions(15);

    const count = 8;
    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      const isBubble = i % 2 === 0;

      // Góc bắn hình nón hướng về phía trước
      const spreadAngle = (Math.random() - 0.4) * 0.9;
      const speed = 70 + Math.random() * 110;
      const vx = (Math.cos(spreadAngle) * speed * dirX) / 60;
      const vy = (Math.sin(spreadAngle) * speed - 25) / 60;

      if (isBubble) {
        // Bong bóng tròn phớt xanh bạc hà / kem
        const r = 3 + Math.random() * 3.5;
        g.circle(0, 0, r)
          .fill({ color: i % 4 === 0 ? WORLD_COLORS.mint : 0xffffff, alpha: 0.85 })
          .stroke(strokeThin);
        // Highlight đốm sáng
        g.circle(-r * 0.35, -r * 0.35, r * 0.28).fill(0xffffff);
      } else {
        // Giọt nước bọt hình giọt nước
        g.moveTo(0, -5)
          .bezierCurveTo(3, -2, 3.5, 3, 0, 4)
          .bezierCurveTo(-3.5, 3, -3, -2, 0, -5)
          .closePath()
          .fill({ color: WORLD_COLORS.surfaceElevated, alpha: 0.9 })
          .stroke(strokeThin);
      }

      g.position.set(startX, startY);
      this.addChild(g);

      this.particles.push({
        g,
        x: startX,
        y: startY,
        vx,
        vy,
        scale: 0.8 + Math.random() * 0.5,
        alpha: 1.0,
        decay: 0.025 + Math.random() * 0.03,
        isBubble,
      });
    }
  }

  /**
   * Cập nhật vị trí các hạt theo delta-time
   */
  public update(dt: number): void {
    let aliveCount = 0;

    for (const p of this.particles) {
      if (p.alpha <= 0) continue;

      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.vy += 0.12 * dt * 60; // Trọng lực rơi nhẹ

      p.alpha = Math.max(0, p.alpha - p.decay * dt * 60);
      p.scale = Math.max(0.2, p.scale - 0.01 * dt * 60);

      p.g.position.set(p.x, p.y);
      p.g.scale.set(p.scale, p.scale);
      p.g.alpha = p.alpha;

      if (p.alpha > 0) aliveCount++;
    }

    if (aliveCount === 0) {
      this.isFinished = true;
    }
  }
}
