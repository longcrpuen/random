import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { TSUNAMI_COLORS } from './wave-actor';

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

interface FloatingProp {
  type: 'duck' | 'sneaker' | 'can' | 'lifesaver';
  x: number;
  y: number;
  speedX: number;
  rotSpeed: number;
  rotation: number;
  scale: number;
  wobblePhase: number;
}

/**
 * Môi trường Dưới Nước (Underwater Environment)
 * - Màn nước xanh aqua pastel trong trẻo, hòa hợp hoàn hảo với nền kem hồng
 * - Ánh sáng khúc xạ Caustics vàng bơ gợn sóng lấp lánh
 * - Cột bọt khí nhỏ li ti sủi bọt từ đáy lên
 * - Đàn cá nhỏ chibi bơi lượn vẫy đuôi vui nhộn
 * - Các đồ vật đường phố (vịt cao su, lon nước, giày thể thao, phao cứu sinh) trôi dạt hài hước
 */
export class UnderwaterEnvironment extends Container {
  private waterTintG = new Graphics();
  private causticsG = new Graphics();
  private bubblesG = new Graphics();
  private propsG = new Graphics();
  private fishesG = new Graphics();

  private bubbles: WaterBubble[] = [];
  private fishes: SmallFish[] = [];
  private floatingProps: FloatingProp[] = [];
  private causticsTime: number = 0;
  public reducedEffects: boolean = false;

  constructor() {
    super();

    this.addChild(this.waterTintG);
    this.addChild(this.causticsG);
    this.addChild(this.bubblesG);
    this.addChild(this.propsG);
    this.addChild(this.fishesG);

    // Khởi tạo 45 bọt khí sủi tăm
    for (let i = 0; i < 45; i++) {
      this.bubbles.push({
        x: Math.random() * 1400,
        y: 50 + Math.random() * 800,
        speedY: 1.2 + Math.random() * 2.5,
        r: 2.5 + Math.random() * 6.0,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }

    // Khởi tạo 5 chú cá nhỏ dễ thương
    this.fishes = [
      { x: -60, y: 160, speed: 2.3, size: 15, color: WORLD_COLORS.accentPink, finPhase: 0, direction: 1 },
      { x: -160, y: 240, speed: 2.8, size: 12, color: WORLD_COLORS.butter, finPhase: 1.5, direction: 1 },
      { x: 1350, y: 320, speed: 2.0, size: 17, color: WORLD_COLORS.lavender, finPhase: 3, direction: -1 },
      { x: 1500, y: 200, speed: 2.6, size: 13, color: WORLD_COLORS.accentLotus, finPhase: 4.5, direction: -1 },
      { x: -220, y: 380, speed: 2.1, size: 11, color: TSUNAMI_COLORS.lightAqua, finPhase: 2.2, direction: 1 },
    ];

    // Khởi tạo đồ vật đường phố trôi dạt
    this.floatingProps = [
      { type: 'duck', x: 1250, y: 190, speedX: -1.8, rotSpeed: 0.02, rotation: 0, scale: 1.1, wobblePhase: 0 },
      { type: 'can', x: 1450, y: 340, speedX: -2.4, rotSpeed: 0.04, rotation: 0.5, scale: 0.9, wobblePhase: 1.2 },
      { type: 'sneaker', x: 1650, y: 460, speedX: -2.1, rotSpeed: -0.03, rotation: -0.4, scale: 1.0, wobblePhase: 2.5 },
      { type: 'lifesaver', x: 1850, y: 260, speedX: -1.6, rotSpeed: 0.015, rotation: 0.2, scale: 1.15, wobblePhase: 3.8 },
    ];
  }

  /**
   * Cập nhật kích thước màn nước
   */
  public resize(screenWidth: number, screenHeight: number): void {
    this.waterTintG.clear();

    // Lớp 1: Màn nước chính aqua pastel trong trẻo
    this.waterTintG
      .rect(0, 0, screenWidth, screenHeight)
      .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.38 });

    // Lớp 2: Dải ánh sáng bề mặt nước phía trên
    this.waterTintG
      .rect(0, 0, screenWidth, Math.min(180, screenHeight * 0.3))
      .fill({ color: TSUNAMI_COLORS.lightAqua, alpha: 0.15 });

    // Lớp 3: Tầng sâu sẫm hơn ở đáy màn hình
    const deepH = Math.max(120, screenHeight * 0.35);
    this.waterTintG
      .rect(0, screenHeight - deepH, screenWidth, deepH)
      .fill({ color: TSUNAMI_COLORS.deepOcean, alpha: 0.22 });
  }

  /**
   * Cập nhật chuyển động caustics, cá, bọt nước và đồ vật trôi
   */
  public update(dt: number, screenWidth: number, screenHeight: number): void {
    this.causticsTime += dt * 0.05;

    // 1. ÁNH SÁNG KHÚC XẠ CAUSTICS VÀNG BƠ LUNG LINH
    this.causticsG.clear();
    const numBands = this.reducedEffects ? 4 : 8;
    const bandSpacing = screenWidth / (numBands + 1);

    for (let i = 1; i <= numBands; i++) {
      const baseX = i * bandSpacing;
      const waveShift1 = Math.sin(this.causticsTime * 2.2 + i * 1.1) * 32;
      const waveShift2 = Math.cos(this.causticsTime * 1.8 + i * 0.9) * 40;
      const alphaVal = 0.09 + Math.sin(this.causticsTime * 1.6 + i * 1.4) * 0.04;

      this.causticsG
        .moveTo(baseX + waveShift1 * 0.3, 0)
        .bezierCurveTo(
          baseX + 30 + waveShift1,
          screenHeight * 0.35,
          baseX - 20 + waveShift2,
          screenHeight * 0.65,
          baseX + 45 + waveShift2,
          screenHeight
        )
        .lineTo(baseX + 85 + waveShift2, screenHeight)
        .bezierCurveTo(
          baseX + 25 + waveShift2,
          screenHeight * 0.65,
          baseX + 70 + waveShift1,
          screenHeight * 0.35,
          baseX + 40 + waveShift1 * 0.3,
          0
        )
        .closePath()
        .fill({ color: WORLD_COLORS.butter, alpha: Math.max(0.04, alphaVal) });
    }

    // 2. BỌT KHÍ SỦI TĂM LI TI
    const strokePlumThin = { width: 1.3, color: WORLD_COLORS.strokePlum };
    this.bubblesG.clear();
    const activeBubbles = this.reducedEffects ? this.bubbles.slice(0, 16) : this.bubbles;

    for (const b of activeBubbles) {
      b.y -= b.speedY * dt;
      b.wobblePhase += dt * 0.07;
      const wobbleX = Math.sin(b.wobblePhase) * 2.2;

      // Nếu bọt bay lên khỏi đỉnh màn hình, tái sinh ở đáy
      if (b.y < -25) {
        b.y = screenHeight + 25;
        b.x = Math.random() * screenWidth;
      }

      const bx = b.x + wobbleX;
      const by = b.y;

      this.bubblesG
        .circle(bx, by, b.r)
        .fill({ color: TSUNAMI_COLORS.foamCream, alpha: 0.72 })
        .stroke(strokePlumThin);

      // Điểm phản quang trên quả bọt nhỏ
      if (b.r >= 3.5) {
        this.bubblesG
          .circle(bx - b.r * 0.35, by - b.r * 0.35, b.r * 0.28)
          .fill(0xffffff);
      }
    }

    // 3. ĐỒ VẬT ĐƯỜNG PHỐ TRÔI DẠT HÀI HƯỚC
    const strokePlumMid = { width: 2.2, color: WORLD_COLORS.strokePlum };
    this.propsG.clear();

    for (const p of this.floatingProps) {
      p.x += p.speedX * dt;
      p.rotation += p.rotSpeed * dt;
      p.wobblePhase += dt * 0.06;

      // Nếu trôi ra khỏi mép trái màn hình, quay vòng lại bên phải
      if (p.x < -120) {
        p.x = screenWidth + 120 + Math.random() * 200;
        p.y = 140 + Math.random() * (screenHeight - 280);
      }

      const py = p.y + Math.sin(p.wobblePhase) * 12;

      // Vẽ từng loại đồ vật hoạt hình
      if (p.type === 'duck') {
        // Vịt cao su vàng bơ
        const s = p.scale;
        this.propsG
          // Thân vịt
          .ellipse(p.x, py, 18 * s, 13 * s)
          .fill(WORLD_COLORS.butter)
          .stroke(strokePlumMid)
          // Đầu vịt
          .circle(p.x - 12 * s, py - 10 * s, 10 * s)
          .fill(WORLD_COLORS.butter)
          .stroke(strokePlumMid)
          // Mỏ cam
          .poly([
            { x: p.x - 21 * s, y: py - 12 * s },
            { x: p.x - 29 * s, y: py - 9 * s },
            { x: p.x - 21 * s, y: py - 6 * s },
          ])
          .fill(WORLD_COLORS.accentPink)
          .stroke({ width: 1.5, color: WORLD_COLORS.strokePlum })
          // Mắt
          .circle(p.x - 15 * s, py - 12 * s, 2 * s)
          .fill(WORLD_COLORS.strokePlum);
      } else if (p.type === 'can') {
        // Lon nước ngọt soda trôi nghiêng
        const s = p.scale;
        const cx = p.x;
        const cy = py;
        this.propsG
          .roundRect(cx - 9 * s, cy - 14 * s, 18 * s, 28 * s, 4 * s)
          .fill(WORLD_COLORS.accentPink)
          .stroke(strokePlumMid)
          .roundRect(cx - 7 * s, cy - 6 * s, 14 * s, 12 * s, 2 * s)
          .fill(TSUNAMI_COLORS.foamCream);
      } else if (p.type === 'sneaker') {
        // Chiếc giày thể thao lộn ngược
        const s = p.scale;
        this.propsG
          .roundRect(p.x - 16 * s, py - 8 * s, 32 * s, 14 * s, 6 * s)
          .fill(WORLD_COLORS.lavender)
          .stroke(strokePlumMid)
          .roundRect(p.x - 18 * s, py + 4 * s, 36 * s, 6 * s, 2 * s)
          .fill(TSUNAMI_COLORS.foamCream)
          .stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
      } else if (p.type === 'lifesaver') {
        // Phao cứu sinh sọc hồng - trắng
        const s = p.scale;
        this.propsG
          .circle(p.x, py, 20 * s)
          .fill(WORLD_COLORS.accentLotus)
          .stroke(strokePlumMid)
          .circle(p.x, py, 10 * s)
          .fill(TSUNAMI_COLORS.mainAqua)
          .stroke(strokePlumMid);
      }
    }

    // 4. ĐÀN CÁ CHIBI BƠI LƯỢN VẪY ĐUÔI
    this.fishesG.clear();

    for (const fish of this.fishes) {
      fish.x += fish.speed * fish.direction * dt;
      fish.finPhase += dt * 0.24;

      // Xoay đầu khi bơi ra ngoài màn hình
      if (fish.direction > 0 && fish.x > screenWidth + 140) {
        fish.x = -100;
        fish.y = 120 + Math.random() * (screenHeight - 260);
      } else if (fish.direction < 0 && fish.x < -140) {
        fish.x = screenWidth + 100;
        fish.y = 120 + Math.random() * (screenHeight - 260);
      }

      const fx = fish.x;
      const fy = fish.y + Math.sin(fish.finPhase * 0.5) * 6;
      const s = fish.size;
      const dir = fish.direction;

      // Đuôi cá vẫy hình quạt
      const tailAngle = Math.sin(fish.finPhase) * 0.42;
      const tailX = fx - dir * s * 0.85;
      this.fishesG
        .moveTo(tailX, fy)
        .lineTo(tailX - dir * s * 0.75, fy - s * 0.55 + tailAngle * 5)
        .lineTo(tailX - dir * s * 0.75, fy + s * 0.55 + tailAngle * 5)
        .closePath()
        .fill(fish.color)
        .stroke(strokePlumMid);

      // Thân cá tròn bầu dục
      this.fishesG
        .ellipse(fx, fy, s, s * 0.65)
        .fill(fish.color)
        .stroke(strokePlumMid);

      // Vây lưng nhỏ
      this.fishesG
        .ellipse(fx - dir * s * 0.15, fy - s * 0.6, s * 0.35, s * 0.18)
        .fill(fish.color)
        .stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });

      // Mắt cá anime to tròn long lanh
      this.fishesG
        .circle(fx + dir * s * 0.42, fy - s * 0.15, s * 0.24)
        .fill(TSUNAMI_COLORS.foamCream)
        .stroke({ width: 1.3, color: WORLD_COLORS.strokePlum });
      this.fishesG
        .circle(fx + dir * s * 0.46, fy - s * 0.15, s * 0.13)
        .fill(WORLD_COLORS.strokePlum);
      this.fishesG
        .circle(fx + dir * s * 0.48, fy - s * 0.18, s * 0.05)
        .fill(0xffffff);
    }
  }
}
