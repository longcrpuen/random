import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';

interface SmallFish {
  x: number;
  y: number;
  speed: number;
  size: number;
  color: number;
  finPhase: number;
  direction: number; // 1 = bơi sang phải, -1 = bơi sang trái
}

interface WaterBubble {
  x: number;
  y: number;
  speedY: number;
  r: number;
  wobblePhase: number;
}

/**
 * Môi trường Dưới Nước (Underwater Environment)
 * - Màn nước xanh mint pastel trong trẻo
 * - Ánh sáng khúc xạ Caustics vàng bơ lấp lánh
 * - Cột bọt khí nhỏ li ti sủi bọt từ đáy lên
 * - Đàn cá nhỏ chibi dễ thương bơi lượn vẫy đuôi
 */
export class UnderwaterEnvironment extends Container {
  private waterTintG = new Graphics();
  private causticsG = new Graphics();
  private bubblesG = new Graphics();
  private fishesG = new Graphics();

  private bubbles: WaterBubble[] = [];
  private fishes: SmallFish[] = [];
  private causticsTime: number = 0;

  constructor() {
    super();

    this.addChild(this.waterTintG);
    this.addChild(this.causticsG);
    this.addChild(this.bubblesG);
    this.addChild(this.fishesG);

    // Khởi tạo 35 bọt khí sủi tăm
    for (let i = 0; i < 35; i++) {
      this.bubbles.push({
        x: Math.random() * 1200,
        y: 100 + Math.random() * 600,
        speedY: 1.2 + Math.random() * 2.2,
        r: 3 + Math.random() * 6,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }

    // Khởi tạo 4 chú cá nhỏ xinh xắn
    this.fishes = [
      { x: -50, y: 180, speed: 2.2, size: 14, color: WORLD_COLORS.accentPink, finPhase: 0, direction: 1 },
      { x: -140, y: 260, speed: 2.6, size: 11, color: WORLD_COLORS.butter, finPhase: 1.5, direction: 1 },
      { x: 1300, y: 340, speed: 1.9, size: 16, color: WORLD_COLORS.lavender, finPhase: 3, direction: -1 },
      { x: 1450, y: 220, speed: 2.4, size: 12, color: WORLD_COLORS.accentLotus, finPhase: 4.5, direction: -1 },
    ];
  }

  /**
   * Cập nhật kích thước màn nước
   */
  public resize(screenWidth: number, screenHeight: number): void {
    this.waterTintG.clear();
    // Màn nước mint pastel trong trẻo, không làm tối cảnh
    this.waterTintG
      .rect(0, 0, screenWidth, screenHeight)
      .fill({ color: WORLD_COLORS.mint, alpha: 0.38 });
  }

  /**
   * Cập nhật chuyển động caustics, cá và bọt nước
   */
  public update(dt: number, screenWidth: number, screenHeight: number): void {
    this.causticsTime += dt * 0.05;

    // 1. VẼ ÁNH SÁNG KHÚC XẠ CAUSTICS VÀNG BƠ LUNG LINH
    this.causticsG.clear();
    const numRays = 7;
    const raySpacing = screenWidth / (numRays + 1);

    for (let i = 1; i <= numRays; i++) {
      const baseX = i * raySpacing;
      const waveShift = Math.sin(this.causticsTime * 2 + i * 1.2) * 28;
      const rayAlpha = 0.12 + Math.sin(this.causticsTime * 1.5 + i) * 0.06;

      this.causticsG
        .moveTo(baseX + waveShift * 0.4, 0)
        .lineTo(baseX + 35 + waveShift * 0.4, 0)
        .lineTo(baseX + 70 + waveShift, screenHeight)
        .lineTo(baseX + 15 + waveShift, screenHeight)
        .closePath()
        .fill({ color: WORLD_COLORS.butter, alpha: Math.max(0.04, rayAlpha) });
    }

    // 2. VẼ VÀ CẬP NHẬT CÁC BỌT KHÍ SỦI TĂM
    const strokeThin = { width: 1.2, color: WORLD_COLORS.strokePlum };
    this.bubblesG.clear();

    for (const b of this.bubbles) {
      b.y -= b.speedY * dt;
      b.wobblePhase += dt * 0.08;
      const wobbleX = Math.sin(b.wobblePhase) * 1.8;

      // Nếu bọt bay lên đỉnh màn hình, tái sinh ở đáy
      if (b.y < -20) {
        b.y = screenHeight + 20;
        b.x = Math.random() * screenWidth;
      }

      this.bubblesG
        .circle(b.x + wobbleX, b.y, b.r)
        .fill({ color: WORLD_COLORS.bgCream, alpha: 0.75 })
        .stroke(strokeThin);

      // Điểm phản quang trên bong bóng
      this.bubblesG
        .circle(b.x + wobbleX - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28)
        .fill(0xffffff);
    }

    // 3. VẼ ĐÀN CÁ CHIBI BƠI LƯỢN
    const strokeThick = { width: 2, color: WORLD_COLORS.strokePlum };
    this.fishesG.clear();

    for (const fish of this.fishes) {
      fish.x += fish.speed * fish.direction * dt;
      fish.finPhase += dt * 0.25;

      // Xoay đầu khi bơi ra ngoài màn hình
      if (fish.direction > 0 && fish.x > screenWidth + 120) {
        fish.x = -80;
        fish.y = 120 + Math.random() * (screenHeight - 240);
      } else if (fish.direction < 0 && fish.x < -120) {
        fish.x = screenWidth + 80;
        fish.y = 120 + Math.random() * (screenHeight - 240);
      }

      const fx = fish.x;
      const fy = fish.y + Math.sin(fish.finPhase * 0.5) * 5;
      const s = fish.size;
      const dir = fish.direction;

      // Đuôi cá vẫy
      const tailAngle = Math.sin(fish.finPhase) * 0.4;
      const tailX = fx - dir * s * 0.8;
      this.fishesG
        .moveTo(tailX, fy)
        .lineTo(tailX - dir * s * 0.7, fy - s * 0.5 + tailAngle * 5)
        .lineTo(tailX - dir * s * 0.7, fy + s * 0.5 + tailAngle * 5)
        .closePath()
        .fill(fish.color)
        .stroke(strokeThick);

      // Thân cá hình bầu dục tròn
      this.fishesG
        .ellipse(fx, fy, s, s * 0.65)
        .fill(fish.color)
        .stroke(strokeThick);

      // Mắt cá anime tròn xoe
      this.fishesG
        .circle(fx + dir * s * 0.4, fy - s * 0.15, s * 0.22)
        .fill(WORLD_COLORS.bgCream)
        .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });
      this.fishesG
        .circle(fx + dir * s * 0.45, fy - s * 0.15, s * 0.12)
        .fill(WORLD_COLORS.strokePlum);
    }
  }
}
