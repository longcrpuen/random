import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Diễn viên Quả Bong Bóng Khí Khổng Lồ (Air Bubble Actor)
 * - Bao bọc nhân vật an toàn khô ráo giữa dòng nước sóng thần
 * - Điểm highlight phản quang cong bóng bẩy, viền mận đậm bo tròn
 * - Thẻ tên xinh xắn đính trên đỉnh bóng
 * - Chức năng bung vỡ "POP!" kèm chùm sao vàng lấp lánh
 */
export class AirBubbleActor extends Container {
  public bubbleRadius: number = 64;
  public attachedSprite: PersonSprite | null = null;
  public targetX: number = 0;
  public targetY: number = 0;

  private bubbleG = new Graphics();
  private highlightG = new Graphics();
  private namePlateContainer = new Container();
  private namePlateG = new Graphics();
  private namePlateText: Text | null = null;
  private sparkleG = new Graphics();

  private floatPhase: number = Math.random() * Math.PI * 2;
  public isPopped: boolean = false;

  constructor(public personName: string) {
    super();

    // Thứ tự hiển thị:
    // 1. Quả bong bóng nước
    this.addChild(this.bubbleG);
    // 2. Điểm highlight phản quang
    this.addChild(this.highlightG);
    // 3. Thẻ tên trên đỉnh
    this.addChild(this.namePlateContainer);
    this.namePlateContainer.addChild(this.namePlateG);
    // 4. Hạt lấp lánh khi nổ
    this.addChild(this.sparkleG);

    this.renderBubble();
    this.initNamePlate();
  }

  /**
   * Vẽ quả bong bóng trong veo với viền mận đậm và highlight phản quang
   */
  private renderBubble(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const r = this.bubbleRadius;

    this.bubbleG.clear();
    this.highlightG.clear();

    // Thân bóng tròn trong veo ánh mint nhẹ
    this.bubbleG
      .circle(0, 0, r)
      .fill({ color: 0xffffff, alpha: 0.32 })
      .stroke(strokeThick);

    // Vành màu pastel đối lập mềm mại bên trong
    this.bubbleG
      .circle(0, 0, r - 3)
      .stroke({ width: 2, color: WORLD_COLORS.mint, alpha: 0.65 });

    // Điểm phản quang cong hình lưỡi liềm ở góc trên trái
    this.highlightG
      .moveTo(-r * 0.55, -r * 0.45)
      .bezierCurveTo(-r * 0.75, -r * 0.2, -r * 0.75, r * 0.2, -r * 0.55, r * 0.45)
      .bezierCurveTo(-r * 0.65, r * 0.25, -r * 0.65, -r * 0.1, -r * 0.45, -r * 0.35)
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.85 });

    // Chấm sáng tròn nhỏ ở góc dưới phải
    this.highlightG
      .ellipse(r * 0.52, r * 0.42, 6, 3.5)
      .fill({ color: 0xffffff, alpha: 0.75 });
  }

  /**
   * Khởi tạo nhãn tên đính trên đỉnh quả bóng
   */
  private initNamePlate(): void {
    const strokeThick = { width: 2.2, color: WORLD_COLORS.strokePlum };
    const r = this.bubbleRadius;

    this.namePlateContainer.y = -r - 12;

    try {
      this.namePlateText = new Text({
        text: this.personName,
        style: {
          fontFamily: 'Baloo 2, cursive, sans-serif',
          fontSize: 13,
          fontWeight: 'bold',
          fill: WORLD_COLORS.textBody,
          align: 'center',
        },
      });
      this.namePlateText.anchor.set(0.5, 0.5);

      const tw = Math.max(54, this.namePlateText.width + 18);
      const th = 24;

      this.namePlateG.clear();
      this.namePlateG
        .roundRect(-tw / 2, -th / 2, tw, th, 8)
        .fill(WORLD_COLORS.surfaceCard)
        .stroke(strokeThick);

      this.namePlateContainer.addChild(this.namePlateText);
    } catch {
      // Fallback nếu Text init lỗi trong test
    }
  }

  /**
   * Đặt nhân vật vào bên trong quả bóng khí
   */
  public attachPerson(sprite: PersonSprite): void {
    this.attachedSprite = sprite;
    // Ẩn bubble tên thông thường vì đã có nhãn trên đỉnh bóng
    if (sprite.bubble) {
      sprite.bubble.setVisible(false);
    }
    // Gắn sprite vào bên trong quả bóng
    this.addChildAt(sprite.root, 1);
    sprite.root.position.set(0, 16);
    sprite.root.scale.set(0.9, 0.9);
    sprite.root.visible = true;
    sprite.root.alpha = 1;
  }

  /**
   * Cập nhật đung đưa bồng bềnh dập dềnh giữa dòng nước
   */
  public updatePhysics(dt: number): void {
    if (this.isPopped) return;

    this.floatPhase += dt * 0.05;

    // Đung đưa nhẹ nhàng theo dòng nước
    const bobY = Math.sin(this.floatPhase) * 7;
    const wobbleRot = Math.sin(this.floatPhase * 0.8) * 0.06;

    this.y = this.targetY + bobY;
    this.rotation = wobbleRot;

    // Co giãn phập phồng nhẹ như quả bóng cao su nước
    const breathe = Math.sin(this.floatPhase * 1.5) * 0.025;
    this.scale.set(1 + breathe, 1 - breathe);
  }

  /**
   * Kích hoạt hiệu ứng bong bóng nổ "POP!" kèm chùm sao lấp lánh
   */
  public pop(onComplete?: () => void): void {
    if (this.isPopped) return;
    this.isPopped = true;

    // Ẩn lớp vỏ bóng và nhãn tên
    this.bubbleG.visible = false;
    this.highlightG.visible = false;
    this.namePlateContainer.visible = false;

    // Tạo các hạt sao lấp lánh bắn ra
    const particles: { x: number; y: number; vx: number; vy: number; color: number }[] = [];
    const colors = [WORLD_COLORS.butter, WORLD_COLORS.accentPink, WORLD_COLORS.mint, 0xffffff];

    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const speed = 2.5 + Math.random() * 2.5;
      particles.push({
        x: Math.cos(angle) * 15,
        y: Math.sin(angle) * 15,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[i % colors.length]!,
      });
    }

    const duration = 380;
    const startTime = performance.now();

    const animatePop = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);

      this.sparkleG.clear();
      const alpha = 1 - t;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        this.sparkleG
          .circle(p.x, p.y, (1 - t * 0.6) * 4)
          .fill({ color: p.color, alpha });
      }

      if (t < 1) {
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(animatePop);
        } else {
          this.sparkleG.clear();
          onComplete?.();
        }
      } else {
        this.sparkleG.clear();
        onComplete?.();
      }
    };

    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(animatePop);
    } else {
      this.sparkleG.clear();
      onComplete?.();
    }
  }
}
