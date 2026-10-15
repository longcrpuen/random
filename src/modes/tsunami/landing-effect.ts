import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { TSUNAMI_COLORS } from './wave-actor';
import { StyleKit } from '../../world/style/stylekit';

export interface SplashDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  alpha: number;
}

/**
 * Hiệu ứng Nước Bắn Tung Tóe Khi Chạm Đất (Water Splash Effect — Phase 3f)
 * - Xuất hiện tại vị trí chân nhân vật khi rơi từ bong bóng vỡ chạm đất
 * - Cung hạt nước bắn vòng cung sang hai bên theo gia tốc trọng trường
 * - Vòng sóng gợn bọt kem nở rộng và mờ dần trên mặt đường
 * - 100% tuân thủ StyleKit (viền mận #6B3A5B, bo tròn join: round, cap: round)
 */
export class TsunamiWaterSplash extends Container {
  private particlesG = new Graphics();
  private ripplesG = new Graphics();
  private droplets: SplashDroplet[] = [];
  private life: number = 0;
  private readonly maxLife: number = 32; // frames (~0.5s ở 60fps)
  public isFinished: boolean = false;
  private rippleProgress: number = 0;

  constructor(public groundX: number, public groundY: number, count: number = 16) {
    super();
    this.x = groundX;
    this.y = groundY;

    this.addChild(this.ripplesG);
    this.addChild(this.particlesG);

    const colors = [
      TSUNAMI_COLORS.mainAqua,
      TSUNAMI_COLORS.foamCream,
      TSUNAMI_COLORS.lightAqua,
      0xffffff,
      TSUNAMI_COLORS.foamWhite,
    ];

    // Tạo các hạt nước bắn vòng cung sang hai bên
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const angle = (Math.random() * 0.45 + 0.15) * Math.PI; // bắn xiên lên
      const speed = 3.5 + Math.random() * 4.5;
      this.droplets.push({
        x: (Math.random() - 0.5) * 12,
        y: 0,
        vx: Math.cos(angle) * speed * dir + (Math.random() - 0.5) * 1.5,
        vy: -Math.sin(angle) * speed - 1.5,
        radius: 2.2 + Math.random() * 3.5,
        color: colors[i % colors.length]!,
        alpha: 0.95,
      });
    }

    this.renderRipples(0);
  }

  public update(dt: number = 1.0): void {
    if (this.isFinished) return;

    this.life += dt;
    this.rippleProgress = Math.min(1.0, this.life / this.maxLife);

    this.particlesG.clear();
    const gGravity = 0.28 * dt;

    let aliveCount = 0;
    const plumStroke = StyleKit.getInnerStrokeOptions(60, {
      width: 1.2,
      alpha: Math.max(0, 1 - this.rippleProgress),
    });

    for (const p of this.droplets) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += gGravity; // trọng trường kéo giọt nước rơi lại mặt đất

      const lifeRatio = this.life / this.maxLife;
      p.alpha = Math.max(0, 1.0 - lifeRatio * 1.15);

      if (p.alpha > 0.05) {
        aliveCount++;
        this.particlesG
          .circle(p.x, p.y, Math.max(1, p.radius * (1 - lifeRatio * 0.35)))
          .fill({ color: p.color, alpha: p.alpha })
          .stroke(plumStroke);
      }
    }

    this.renderRipples(this.rippleProgress);

    if (this.life >= this.maxLife || (aliveCount === 0 && this.rippleProgress >= 1.0)) {
      this.isFinished = true;
      this.visible = false;
    }
  }

  private renderRipples(progress: number): void {
    this.ripplesG.clear();
    const p = Math.min(1.0, Math.max(0, progress));
    const alpha = Math.max(0, (1 - p) * 0.85);

    if (alpha <= 0.01) return;

    // Vòng sóng nước nở rộng trên mặt đất
    const rX1 = 14 + p * 42;
    const rY1 = 4 + p * 12;
    this.ripplesG
      .ellipse(0, 0, rX1, rY1)
      .fill({ color: TSUNAMI_COLORS.lightAqua, alpha: alpha * 0.35 })
      .stroke(
        StyleKit.getOuterStrokeOptions(80, {
          width: 1.8,
          color: TSUNAMI_COLORS.foamCream,
          alpha: alpha * 0.9,
        })
      );

    // Vòng bọt nhỏ bên ngoài
    if (p > 0.2) {
      const p2 = (p - 0.2) / 0.8;
      const rX2 = 8 + p2 * 34;
      const rY2 = 2.5 + p2 * 9;
      this.ripplesG
        .ellipse(0, 0, rX2, rY2)
        .stroke(
          StyleKit.getInnerStrokeOptions(60, {
            width: 1.2,
            color: TSUNAMI_COLORS.mainAqua,
            alpha: alpha * 0.6,
          })
        );
    }
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.particlesG.destroy();
    this.ripplesG.destroy();
    super.destroy(options);
  }
}

/**
 * Hiệu ứng Vòng Sao Choáng Váng (Tsunami Dizzy Stars Effect — Phase 3f)
 * - 3-4 ngôi sao hoạt hình màu vàng bơ #FFE082 quay tròn trên đầu nhân vật sau khi rơi
 * - Thể hiện trạng thái choáng ngợp sau khi tiếp đất
 * - 100% tuân thủ StyleKit viền mận #6B3A5B, bo tròn cute
 */
export class TsunamiDizzyStars extends Container {
  private starGraphics: Graphics[] = [];
  private phase: number = 0;
  private readonly starCount: number = 3;
  private radiusX: number = 24;
  private radiusY: number = 8;

  constructor(scaleMultiplier: number = 1.0) {
    super();

    this.radiusX = 24 * Math.max(0.8, scaleMultiplier);
    this.radiusY = 8 * Math.max(0.8, scaleMultiplier);

    for (let i = 0; i < this.starCount; i++) {
      const g = new Graphics();
      this.drawCartoonStar(g, scaleMultiplier);
      this.starGraphics.push(g);
      this.addChild(g);
    }

    this.updatePositions();
  }

  /**
   * Vẽ ngôi sao 4 cánh mập mạp hoạt hình chuẩn StyleKit
   */
  private drawCartoonStar(g: Graphics, scaleMultiplier: number): void {
    g.clear();
    const s = 6.5 * Math.max(0.8, scaleMultiplier);
    const strokeOptions = StyleKit.getOuterStrokeOptions(s * 8, {
      width: 1.6,
      color: StyleKit.STROKE_COLOR,
    });

    g.moveTo(0, -s)
      .quadraticCurveTo(s * 0.2, -s * 0.2, s, 0)
      .quadraticCurveTo(s * 0.2, s * 0.2, 0, s)
      .quadraticCurveTo(-s * 0.2, s * 0.2, -s, 0)
      .quadraticCurveTo(-s * 0.2, -s * 0.2, 0, -s)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeOptions);

    // Chấm sáng nhỏ chính giữa tâm
    g.circle(0, 0, 1.2 * scaleMultiplier).fill(0xffffff);
  }

  /**
   * Cập nhật chuyển động xoay quanh đầu nhân vật
   */
  public update(dt: number = 1.0): void {
    this.phase += dt * 0.08;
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

        // Chiều sâu giả lập 3D: ngôi sao ở đằng trước to và rõ hơn
        const depth = (Math.sin(angle) + 1) / 2; // 0.0 (xa) -> 1.0 (gần)
        const scale = 0.75 + depth * 0.45;
        g.scale.set(scale, scale);
        g.alpha = 0.65 + depth * 0.35;
        g.rotation = angle * 0.4;
      }
    }
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    for (const g of this.starGraphics) {
      g.destroy();
    }
    this.starGraphics = [];
    super.destroy(options);
  }
}
