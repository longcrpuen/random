import { Container, Graphics, type Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { TSUNAMI_COLORS } from './wave-actor';
import { StyleKit } from '../../world/style/stylekit';
import { getTsunamiCoverageBounds } from './coverage';
import { createSyncedMathPixiText } from '../../world/style/font-sync';

export interface BoidFish {
  x: number;
  y: number;
  baseY?: number;
  vx: number;
  vy: number;
  speed: number;
  size: number;
  color: number;
  finPhase: number;
}

export interface JellyfishActor {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  pulsePhase: number;
  size: number;
}

export interface SeaTurtleActor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  swimPhase: number;
  size: number;
}

export interface BabySharkActor {
  x: number;
  y: number;
  vx: number;
  tailPhase: number;
  size: number;
  dir: number;
}

export interface WaterBubble {
  x: number;
  y: number;
  speedY: number;
  r: number;
  wobblePhase: number;
}

export interface FloatingProp {
  type: 'duck' | 'sneaker' | 'can' | 'lifesaver' | 'boba';
  x: number;
  y: number;
  speedX: number;
  rotSpeed: number;
  rotation: number;
  scale: number;
  wobblePhase: number;
}

export interface UnderwaterStageBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
}

/**
 * Môi trường Dưới Nước Hoạt Hình (Underwater Environment — Phase 3f)
 * - Tái hiện toàn cảnh ngập tràn dưới biển sâu sân trường NEU
 * - NỀN TOÀN CÁ: Đàn cá nhỏ bơi theo thuật toán Boids rẻ tiền (cohesion, separation, alignment)
 * - Sinh vật biển cute phong cách Kawaii anime:
 *   + Bé Sứa Biển (Jellyfish): Co bóp nhấp nhô, má hồng, xúc tua dập dờn
 *   + Bé Rùa Biển (Sea Turtle): Chèo 4 vây khoan thai, mai xanh ngọc mint
 *   + Bé Cá Mập Con Hiền Lành (Baby Shark): Mũi tròn cute, má hồng, vẫy đuôi thân thiện
 * - Toàn bộ nét vẽ viền tuân thủ StyleKit viền mận #6B3A5B, bo tròn join: round, cap: round
 * - Thích ứng theo stage.bounds ở mọi tỷ lệ (16:9, 21:9, 32:9)
 * - Bong bóng khí li ti sủi bọt liên tục từ đáy lên
 * - Ánh sáng Caustics khúc xạ lấp lánh và tia sáng nước
 * - Đồ vật đường phố trôi dạt dí dỏm (vịt cao su, trà sữa, lon nước, phao)
 */
export class UnderwaterEnvironment extends Container {
  private waterTintG = new Graphics();
  private causticsG = new Graphics();
  private bubblesG = new Graphics();
  private propsG = new Graphics();
  private boidsFishG = new Graphics();
  private cuteCreaturesG = new Graphics();

  // Danh sách sinh vật & hạt
  public fishList: BoidFish[] = [];
  public jellyfish: JellyfishActor[] = [];
  public turtle: SeaTurtleActor;
  public babyShark: BabySharkActor;
  public bubbles: WaterBubble[] = [];
  public floatingProps: FloatingProp[] = [];
  public stageBounds: UnderwaterStageBounds | null = null;
  public visibleRect: { x: number; y: number; width: number; height: number; centerX?: number; centerY?: number } | null = null;

  // 4M-07: Ký hiệu toán học bơi cùng cá ở chế độ TOKT
  public swimmingMathSymbols: SwimmingMathItem[] = [];

  private causticsTime: number = 0;
  public reducedEffects: boolean = false;

  public enableToktMode(stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }): void {
    if (this.swimmingMathSymbols.length === 0) {
      this.swimmingMathSymbols = spawnSwimmingToktMathSymbols(this, stageBounds);
    }
  }

  constructor() {
    super();

    // Sắp xếp thứ tự hiển thị: Tint nền -> Caustics -> Cá boids -> Sinh vật -> Đồ trôi -> Bong bóng
    this.addChild(this.waterTintG);
    this.addChild(this.causticsG);
    this.addChild(this.boidsFishG);
    this.addChild(this.cuteCreaturesG);
    this.addChild(this.propsG);
    this.addChild(this.bubblesG);

    // 1. 4V-06: Khởi tạo đàn 24 chú cá theo lưới phân tầng ngẫu nhiên (6 cột x 4 tầng) rải đều màn hình
    const fishPalette = [
      0xFF9E7D, // Cá hề cam đào
      0xFFEAA7, // Cá nóc vàng bơ
      0xA8DADC, // Cá chuồn xanh bạc hà
      0xFF8FAB, // Mực hồng phấn
      0xD0BFFF, // Sao biển lavender
      0x95D5B2, // Rùa biển xanh lá pastel
    ];

    const fishCols = 6;
    const fishRows = 4;
    const fishColW = 1720 / fishCols;
    const fishRowH = 720 / fishRows;

    for (let i = 0; i < 24; i++) {
      const color = fishPalette[i % fishPalette.length]!;
      const speed = 1.8 + Math.random() * 2.2;
      const angle = (Math.random() - 0.5) * 0.8;
      const col = i % fishCols;
      const row = Math.floor(i / fishCols) % fishRows;
      const baseX = 100 + col * fishColW + (Math.random() * 0.75 + 0.1) * fishColW;
      const baseY = 200 + row * fishRowH + (Math.random() * 0.75 + 0.1) * fishRowH;

      this.fishList.push({
        x: baseX,
        y: baseY,
        baseY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        speed,
        size: 10 + Math.random() * 8,
        color,
        finPhase: Math.random() * Math.PI * 2,
      });
    }

    // 2. Khởi tạo 2 bé Sứa bồng bềnh
    this.jellyfish = [
      { x: 180, y: 320, baseY: 320, vx: 0.35, pulsePhase: 0, size: 28 },
      { x: 880, y: 240, baseY: 240, vx: -0.28, pulsePhase: 1.8, size: 22 },
    ];

    // 3. Khởi tạo bé Rùa biển
    this.turtle = {
      x: -120,
      y: 280,
      vx: 0.95,
      vy: -0.15,
      swimPhase: 0,
      size: 42,
    };

    // 4. Khởi tạo bé Cá Mập con hiền lành
    this.babyShark = {
      x: 1350,
      y: 380,
      vx: -1.6,
      tailPhase: 0,
      size: 54,
      dir: -1,
    };

    // 5. Khởi tạo 50 bọt khí dâng tăm tắp
    for (let i = 0; i < 50; i++) {
      this.bubbles.push({
        x: Math.random() * 1400,
        y: 50 + Math.random() * 850,
        speedY: 1.5 + Math.random() * 3.2,
        r: 2.5 + Math.random() * 6.5,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }

    // 6. Đồ vật đường phố trôi dạt dí dỏm
    this.floatingProps = [
      { type: 'duck', x: 1100, y: 190, speedX: -1.2, rotSpeed: 0.02, rotation: 0, scale: 1.1, wobblePhase: 0 },
      { type: 'boba', x: 1320, y: 310, speedX: -1.5, rotSpeed: 0.035, rotation: 0.3, scale: 1.0, wobblePhase: 1.2 },
      { type: 'can', x: 1540, y: 440, speedX: -1.8, rotSpeed: -0.04, rotation: -0.5, scale: 0.95, wobblePhase: 2.1 },
      { type: 'sneaker', x: 1720, y: 360, speedX: -1.4, rotSpeed: -0.025, rotation: -0.3, scale: 1.0, wobblePhase: 3.2 },
      { type: 'lifesaver', x: 1950, y: 220, speedX: -1.1, rotSpeed: 0.018, rotation: 0.2, scale: 1.15, wobblePhase: 4.5 },
    ];
  }

  /**
   * Cập nhật kích thước màn nước khi resize bao trọn stage.bounds
   */
  public resize(
    screenWidth: number,
    screenHeight: number,
    bounds?: UnderwaterStageBounds,
    visibleRect?: { x: number; y: number; width: number; height: number }
  ): void {
    if (bounds) {
      this.stageBounds = bounds;
    }
    if (visibleRect) {
      this.visibleRect = visibleRect;
    }

    this.waterTintG.clear();

    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const minY = cov.minY - 40;
    const width = cov.width;
    const height = cov.height + 80;

    // Màn nước chính xanh ngọc aqua pastel trong suốt
    this.waterTintG
      .rect(minX, minY, width, height)
      .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.38 });

    // Lớp gradient biển sâu ở đáy màn hình
    this.waterTintG
      .rect(minX, height * 0.45, width, height * 0.55 + 40)
      .fill({ color: TSUNAMI_COLORS.deepOcean, alpha: 0.22 });

    // Lớp ánh sáng mặt nước ở đỉnh
    this.waterTintG
      .rect(minX, minY, width, 120)
      .fill({ color: TSUNAMI_COLORS.lightAqua, alpha: 0.18 });
  }

  /**
   * Vòng lặp cập nhật chuyển động dưới nước
   */
  public update(dt: number, screenWidth: number, screenHeight: number): void {
    const clampedDt = Math.min(2.0, Math.max(0.1, dt));
    this.causticsTime += 0.04 * clampedDt;

    // 1. Cập nhật & Vẽ Ánh Sáng Caustics khúc xạ
    this.renderCaustics(screenWidth, screenHeight);

    // 2. Cập nhật & Vẽ Đàn Cá Boids
    this.updateAndRenderFishBoids(clampedDt, screenWidth, screenHeight);

    // 3. Cập nhật & Vẽ Sinh Vật Cute (Sứa, Rùa, Cá mập con)
    this.updateAndRenderCuteCreatures(clampedDt, screenWidth, screenHeight);

    // 4. Cập nhật & Vẽ Đồ Vật Trôi
    this.updateAndRenderFloatingProps(clampedDt, screenWidth, screenHeight);

    // 5. Cập nhật & Vẽ Bong Bóng Khí Dâng
    this.updateAndRenderBubbles(clampedDt, screenWidth, screenHeight);

    // 6. 4M-07: Cập nhật Ký Hiệu Toán Học Bơi Cùng Đàn Cá (ở Chế độ TOKT)
    if (this.swimmingMathSymbols.length > 0) {
      updateSwimmingToktMathSymbols(this.swimmingMathSymbols, clampedDt * 0.016, this.causticsTime, 0);
    }
  }

  /**
   * Vẽ mạng lưới khúc xạ ánh sáng (Caustics shimmer)
   */
  private renderCaustics(screenWidth: number, screenHeight: number): void {
    this.causticsG.clear();
    if (this.reducedEffects) return;

    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const maxX = cov.maxX;
    const width = cov.width;

    const t = this.causticsTime;
    const rayCount = 8;
    const rayWidth = width / rayCount;

    // Tia sáng nước chiếu xiên từ trên cao xuống
    for (let i = 0; i < rayCount; i++) {
      const rx = minX + i * rayWidth + Math.sin(t * 1.5 + i) * 35;
      const alpha = 0.08 + Math.sin(t * 2.2 + i * 1.4) * 0.04;

      this.causticsG
        .moveTo(rx, 0)
        .lineTo(rx + 60, screenHeight)
        .lineTo(rx + 60 + rayWidth * 0.7, screenHeight)
        .lineTo(rx + rayWidth * 0.4, 0)
        .closePath()
        .fill({ color: TSUNAMI_COLORS.causticYellow, alpha });
    }

    // Các đường gân sóng phản quang lung linh
    const ribbonCount = 5;
    for (let r = 0; r < ribbonCount; r++) {
      const ry = 90 + r * 110;
      if (ry > screenHeight) break;

      this.causticsG.moveTo(minX, ry + Math.sin(t * 2.5 + r) * 16);
      for (let x = minX + 60; x <= maxX + 60; x += 70) {
        const wy = ry + Math.sin(t * 2.8 + x * 0.015 + r) * 14;
        this.causticsG.lineTo(x, wy);
      }
      this.causticsG.stroke(
        StyleKit.getInnerStrokeOptions(screenHeight, {
          width: 2.2,
          color: TSUNAMI_COLORS.lightAqua,
          alpha: 0.24,
        })
      );
    }
  }

  /**
   * Thuật toán Boids rẻ tiền cho đàn cá (Cohesion, Separation, Alignment)
   */
  private updateAndRenderFishBoids(
    dt: number,
    screenWidth: number,
    screenHeight: number
  ): void {
    this.boidsFishG.clear();

    const fishCount = this.reducedEffects ? 10 : this.fishList.length;

    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const maxX = cov.maxX;

    // Boids parameters (4V-06: Tắt cohesion = 0, tăng minDistance = 115 và separation = 0.085 để đàn cá bơi rải đều)
    const visualRange = 140;
    const minDistance = 115;
    const cohesionFactor = 0;
    const separationFactor = 0.085;
    const alignmentFactor = 0.025;
    const margin = 80;
    const turnFactor = 0.35;

    for (let i = 0; i < fishCount; i++) {
      const boid = this.fishList[i]!;

      let centerX = 0;
      let centerY = 0;
      let closeDx = 0;
      let closeDy = 0;
      let avgVx = 0;
      let avgVy = 0;
      let neighbors = 0;

      // Tính toán tương tác với các boid lân cận
      for (let j = 0; j < fishCount; j++) {
        if (i === j) continue;
        const other = this.fishList[j]!;
        const dx = other.x - boid.x;
        const dy = other.y - boid.y;
        const dist = Math.hypot(dx, dy);

        if (dist < visualRange) {
          // Alignment (cohesion = 0)
          centerX += other.x;
          centerY += other.y;
          avgVx += other.vx;
          avgVy += other.vy;
          neighbors++;

          // Separation
          if (dist < minDistance && dist > 0.01) {
            closeDx -= (dx / dist) * (minDistance - dist);
            closeDy -= (dy / dist) * (minDistance - dist);
          }
        }
      }

      if (neighbors > 0) {
        centerX /= neighbors;
        centerY /= neighbors;
        avgVx /= neighbors;
        avgVy /= neighbors;

        boid.vx += (centerX - boid.x) * cohesionFactor + (avgVx - boid.vx) * alignmentFactor;
        boid.vy += (centerY - boid.y) * cohesionFactor + (avgVy - boid.vy) * alignmentFactor;
      }

      boid.vx += closeDx * separationFactor;
      boid.vy += closeDy * separationFactor;

      // 4V-06: Giữ tầng độ sâu riêng quanh baseY dao động hình sin
      if (typeof boid.baseY === 'number') {
        const targetY = boid.baseY + Math.sin(this.causticsTime * 2.5 + i) * 28;
        boid.vy += (targetY - boid.y) * 0.015;
      }

      // Giữ boids trong khung màn hình
      if (boid.x < minX + margin) boid.vx += turnFactor;
      if (boid.x > maxX - margin) boid.vx -= turnFactor;
      if (boid.y < 90) boid.vy += turnFactor;
      if (boid.y > screenHeight - 110) boid.vy -= turnFactor;

      // Giới hạn vận tốc
      const currentSpeed = Math.hypot(boid.vx, boid.vy);
      const maxSpeed = boid.speed * 1.5;
      const minSpeed = boid.speed * 0.7;
      if (currentSpeed > maxSpeed) {
        boid.vx = (boid.vx / currentSpeed) * maxSpeed;
        boid.vy = (boid.vy / currentSpeed) * maxSpeed;
      } else if (currentSpeed < minSpeed && currentSpeed > 0.01) {
        boid.vx = (boid.vx / currentSpeed) * minSpeed;
        boid.vy = (boid.vy / currentSpeed) * minSpeed;
      }

      // Cập nhật vị trí
      boid.x += boid.vx * dt;
      boid.y += boid.vy * dt;
      boid.finPhase += 0.25 * dt * (currentSpeed || 1);

      // Vẽ chú cá nhỏ chibi chuẩn StyleKit
      this.drawCuteFish(boid);
    }
  }

  /**
   * Vẽ một chú cá boid nhỏ tròn trịa đáng yêu theo chuẩn StyleKit
   */
  private drawCuteFish(fish: BoidFish): void {
    const angle = Math.atan2(fish.vy, fish.vx);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const s = fish.size;
    const tailWiggle = Math.sin(fish.finPhase) * (s * 0.35);

    const strokePlum = {
      width: 2.5,
      color: StyleKit.STROKE_COLOR,
      join: 'round' as const,
      cap: 'round' as const,
    };

    // Điểm đầu cá (front)
    const fx = fish.x + cos * (s * 0.8);
    const fy = fish.y + sin * (s * 0.8);

    // Điểm đuôi cá (back)
    const bx = fish.x - cos * (s * 0.8);
    const by = fish.y - sin * (s * 0.8);

    // Điểm vây đuôi uốn lượn
    const tx = bx - cos * (s * 0.5) - sin * tailWiggle;
    const ty = by - sin * (s * 0.5) + cos * tailWiggle;

    // 1. Vây đuôi tam giác viền mận đậm 2.5px
    this.boidsFishG
      .moveTo(bx, by)
      .lineTo(tx - sin * (s * 0.4), ty + cos * (s * 0.4))
      .lineTo(tx + sin * (s * 0.4), ty - cos * (s * 0.4))
      .closePath()
      .fill(fish.color)
      .stroke(strokePlum);

    // 2. Thân cá hình elip bo tròn viền mận đậm 2.5px
    const perpX = -sin * (s * 0.48);
    const perpY = cos * (s * 0.48);

    this.boidsFishG
      .moveTo(fx, fy)
      .quadraticCurveTo(fish.x + perpX, fish.y + perpY, bx, by)
      .quadraticCurveTo(fish.x - perpX, fish.y - perpY, fx, fy)
      .fill(fish.color)
      .stroke(strokePlum);

    // 3. Mắt tròn kiểu anime/chibi: viền mận, đồng tử mận + sparkle dot trắng lấp lánh
    const eyeX = fish.x + cos * (s * 0.4) + perpX * 0.4;
    const eyeY = fish.y + sin * (s * 0.4) + perpY * 0.4;
    const eyeR = Math.max(2.5, s * 0.2);

    this.boidsFishG
      .circle(eyeX, eyeY, eyeR)
      .fill(0xffffff)
      .stroke({ width: 1.5, color: StyleKit.STROKE_COLOR, join: 'round', cap: 'round' });

    // Đồng tử mận đậm
    this.boidsFishG
      .circle(eyeX + cos * 0.6, eyeY + sin * 0.6, Math.max(1.4, s * 0.12))
      .fill(StyleKit.STROKE_COLOR);

    // Sparkle dot lấp lánh
    this.boidsFishG
      .circle(eyeX + cos * 0.3 - 0.5, eyeY + sin * 0.3 - 0.5, Math.max(0.8, s * 0.05))
      .fill(0xffffff);

    // Má hồng nhẹ (blush dot) dưới mắt
    const blushX = eyeX - cos * 0.8;
    const blushY = eyeY + Math.abs(perpY) * 0.6;
    this.boidsFishG
      .circle(blushX, blushY, Math.max(1.5, s * 0.12))
      .fill({ color: 0xff8fab, alpha: 0.65 });
  }

  /**
   * Cập nhật & Vẽ các sinh vật cute: Sứa, Rùa biển, Cá mập con hiền lành chuẩn StyleKit
   */
  private updateAndRenderCuteCreatures(
    dt: number,
    screenWidth: number,
    screenHeight: number
  ): void {
    this.cuteCreaturesG.clear();

    const minX = this.stageBounds ? this.stageBounds.xMin : 0;
    const maxX = this.stageBounds ? this.stageBounds.xMax : screenWidth;

    const strokePlumThick = StyleKit.getOuterStrokeOptions(60, {
      width: 2.2,
      color: StyleKit.STROKE_COLOR,
    });
    const strokePlumThin = StyleKit.getInnerStrokeOptions(60, {
      width: 1.6,
      color: StyleKit.STROKE_COLOR,
    });

    // 1. BÉ SỨA BIỂN (JELLYFISH)
    for (const j of this.jellyfish) {
      j.pulsePhase += 0.05 * dt;
      j.x += j.vx * dt;
      if (j.x < minX - 60) j.x = maxX + 60;
      if (j.x > maxX + 60) j.x = minX - 60;

      // Dao động nhấp nhô theo nhịp thở (squash & stretch)
      const pulse = Math.sin(j.pulsePhase);
      j.y = j.baseY + pulse * 14;
      const sY = 1.0 + pulse * 0.15;
      const sX = 1.0 - pulse * 0.10;
      const r = j.size;

      // Ô sứa hình chuông nấm màu hồng pastel
      this.cuteCreaturesG
        .moveTo(j.x - r * sX, j.y)
        .bezierCurveTo(
          j.x - r * sX, j.y - r * 1.3 * sY,
          j.x + r * sX, j.y - r * 1.3 * sY,
          j.x + r * sX, j.y
        )
        .quadraticCurveTo(j.x, j.y + 4 * sY, j.x - r * sX, j.y)
        .fill({ color: WORLD_COLORS.accentPink, alpha: 0.72 })
        .stroke(strokePlumThick);

      // Má hồng e ấp
      this.cuteCreaturesG
        .circle(j.x - r * 0.45 * sX, j.y - r * 0.25 * sY, 3.5)
        .circle(j.x + r * 0.45 * sX, j.y - r * 0.25 * sY, 3.5)
        .fill({ color: WORLD_COLORS.accentLotus, alpha: 0.65 });

      // Mắt tròn chớp chớp
      this.cuteCreaturesG
        .circle(j.x - r * 0.25 * sX, j.y - r * 0.45 * sY, 2.5)
        .circle(j.x + r * 0.25 * sX, j.y - r * 0.45 * sY, 2.5)
        .fill(StyleKit.STROKE_COLOR);

      // 4 xúc tua uốn lượn dập dềnh
      for (let t = 0; t < 4; t++) {
        const tx = j.x + (t - 1.5) * (r * 0.45 * sX);
        const ty = j.y;
        const wave = Math.sin(j.pulsePhase * 1.5 + t * 1.1) * 8;

        this.cuteCreaturesG
          .moveTo(tx, ty)
          .quadraticCurveTo(tx + wave, ty + r * 0.8, tx - wave * 0.5, ty + r * 1.6)
          .stroke(strokePlumThin);
      }
    }

    // 2. BÉ RÙA BIỂN (SEA TURTLE)
    const turtle = this.turtle;
    turtle.swimPhase += 0.04 * dt;
    turtle.x += turtle.vx * dt;
    turtle.y += turtle.vy * dt;

    if (turtle.x > maxX + 120) {
      turtle.x = minX - 120;
      turtle.y = 160 + Math.random() * (screenHeight * 0.5);
    }

    const tX = turtle.x;
    const tY = turtle.y + Math.sin(turtle.swimPhase * 2) * 8;
    const s = turtle.size;
    const flipperAngle = Math.sin(turtle.swimPhase * 3) * 0.45;

    // Mai rùa bo tròn màu xanh mint
    this.cuteCreaturesG
      .ellipse(tX, tY, s * 0.55, s * 0.42)
      .fill(WORLD_COLORS.mint)
      .stroke(strokePlumThick);

    // Họa tiết mai rùa hình lục giác
    this.cuteCreaturesG
      .circle(tX, tY, s * 0.2)
      .stroke({ width: 1.5, color: TSUNAMI_COLORS.deepOcean, alpha: 0.6, cap: 'round', join: 'round' });

    // Đầu rùa tròn hướng về phía trước
    this.cuteCreaturesG
      .circle(tX + s * 0.62, tY - s * 0.08, s * 0.22)
      .fill(WORLD_COLORS.mint)
      .stroke(strokePlumThick);

    // Mắt rùa tròn hiền từ
    this.cuteCreaturesG
      .circle(tX + s * 0.68, tY - s * 0.12, 2.8)
      .fill(StyleKit.STROKE_COLOR);

    // 2 vây trước chèo nước
    this.cuteCreaturesG
      .ellipse(tX + s * 0.35, tY - s * 0.45 + flipperAngle * 10, s * 0.38, s * 0.15)
      .fill(WORLD_COLORS.mint)
      .stroke(strokePlumThick);

    this.cuteCreaturesG
      .ellipse(tX + s * 0.15, tY + s * 0.45 - flipperAngle * 10, s * 0.32, s * 0.14)
      .fill(WORLD_COLORS.mint)
      .stroke(strokePlumThick);

    // 3. BÉ CÁ MẬP CON HIỀN LÀNH (BABY SHARK)
    const shark = this.babyShark;
    shark.tailPhase += 0.06 * dt;
    shark.x += shark.vx * dt;

    if (shark.x < minX - 160) {
      shark.x = maxX + 160;
      shark.y = 200 + Math.random() * (screenHeight * 0.5);
    }

    const shX = shark.x;
    const shY = shark.y + Math.sin(shark.tailPhase) * 6;
    const shS = shark.size;
    const tailSwing = Math.sin(shark.tailPhase * 2.2) * 12;

    // Đuôi cá mập vẫy
    this.cuteCreaturesG
      .moveTo(shX + shS * 0.5, shY)
      .lineTo(shX + shS * 0.9, shY - shS * 0.4 + tailSwing)
      .lineTo(shX + shS * 0.72, shY + tailSwing * 0.5)
      .lineTo(shX + shS * 0.92, shY + shS * 0.4 + tailSwing)
      .closePath()
      .fill(TSUNAMI_COLORS.midTeal)
      .stroke(strokePlumThick);

    // Thân cá mập tròn trĩnh béo múp
    this.cuteCreaturesG
      .moveTo(shX - shS * 0.7, shY)
      .bezierCurveTo(
        shX - shS * 0.4, shY - shS * 0.55,
        shX + shS * 0.3, shY - shS * 0.5,
        shX + shS * 0.55, shY
      )
      .bezierCurveTo(
        shX + shS * 0.25, shY + shS * 0.45,
        shX - shS * 0.4, shY + shS * 0.45,
        shX - shS * 0.7, shY
      )
      .fill(TSUNAMI_COLORS.midTeal)
      .stroke(strokePlumThick);

    // Bụng trắng kem tròn xoe
    this.cuteCreaturesG
      .ellipse(shX - shS * 0.1, shY + shS * 0.15, shS * 0.42, shS * 0.22)
      .fill(TSUNAMI_COLORS.foamCream);

    // Vây lưng cá mập bo tròn cute (không nhọn hoắt hung dữ)
    this.cuteCreaturesG
      .moveTo(shX - shS * 0.1, shY - shS * 0.48)
      .quadraticCurveTo(shX - shS * 0.05, shY - shS * 0.85, shX + shS * 0.18, shY - shS * 0.42)
      .fill(TSUNAMI_COLORS.midTeal)
      .stroke(strokePlumThick);

    // Mắt tròn xoe ngây thơ có sao lấp lánh
    const shEyeX = shX - shS * 0.45;
    const shEyeY = shY - shS * 0.15;
    this.cuteCreaturesG
      .circle(shEyeX, shEyeY, 4.2)
      .fill(StyleKit.STROKE_COLOR);

    this.cuteCreaturesG
      .circle(shEyeX - 1.2, shEyeY - 1.2, 1.6)
      .fill(0xffffff);

    // Má hồng baby
    this.cuteCreaturesG
      .circle(shEyeX + 6, shEyeY + 7, 3.8)
      .fill({ color: WORLD_COLORS.accentPink, alpha: 0.7 });

    // Nụ cười toe toét với 1 răng thỏ con
    this.cuteCreaturesG
      .moveTo(shX - shS * 0.55, shY + 6)
      .quadraticCurveTo(shX - shS * 0.42, shY + 12, shX - shS * 0.32, shY + 6)
      .stroke(strokePlumThin);

    this.cuteCreaturesG
      .rect(shX - shS * 0.45, shY + 8, 3, 3)
      .fill(0xffffff)
      .stroke(
        StyleKit.getInnerStrokeOptions(10, {
          width: 0.8,
          color: StyleKit.STROKE_COLOR,
        })
      );
  }

  /**
   * Cập nhật & Vẽ các đồ vật đường phố trôi dạt chuẩn StyleKit
   */
  private updateAndRenderFloatingProps(
    dt: number,
    screenWidth: number,
    screenHeight: number
  ): void {
    void screenHeight;
    this.propsG.clear();

    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const maxX = cov.maxX;

    const strokePlum = StyleKit.getOuterStrokeOptions(40, {
      width: 1.8,
      color: StyleKit.STROKE_COLOR,
    });

    for (const prop of this.floatingProps) {
      prop.x += prop.speedX * dt;
      prop.rotation += prop.rotSpeed * dt;
      prop.wobblePhase += 0.04 * dt;

      if (prop.x < minX - 80) {
        prop.x = maxX + 80;
        prop.y = 150 + Math.random() * 400;
      }

      const py = prop.y + Math.sin(prop.wobblePhase) * 8;
      const s = prop.scale;

      switch (prop.type) {
        case 'duck':
          // Vịt cao su vàng bơ
          this.propsG
            .circle(prop.x, py, 14 * s)
            .fill(WORLD_COLORS.butter)
            .stroke(strokePlum);
          this.propsG
            .circle(prop.x + 10 * s, py - 10 * s, 9 * s)
            .fill(WORLD_COLORS.butter)
            .stroke(strokePlum);
          // Mỏ vịt cam
          this.propsG
            .poly([
              prop.x + 16 * s, py - 10 * s,
              prop.x + 24 * s, py - 8 * s,
              prop.x + 16 * s, py - 6 * s,
            ])
            .fill(WORLD_COLORS.coralHover)
            .stroke(strokePlum);
          break;

        case 'boba':
          // Cốc trà sữa trân châu
          this.propsG
            .roundRect(prop.x - 10 * s, py - 15 * s, 20 * s, 30 * s, 4)
            .fill(WORLD_COLORS.surfaceCard)
            .stroke(strokePlum);
          // Trân châu đen
          for (let b = 0; b < 4; b++) {
            this.propsG
              .circle(prop.x - 5 * s + (b % 2) * 10 * s, py + 5 * s + Math.floor(b / 2) * 6 * s, 2.5 * s)
              .fill(StyleKit.STROKE_COLOR);
          }
          break;

        case 'can':
          // Lon nước ngọt
          this.propsG
            .roundRect(prop.x - 8 * s, py - 14 * s, 16 * s, 28 * s, 5)
            .fill(WORLD_COLORS.dangerSoft)
            .stroke(strokePlum);
          break;

        case 'sneaker':
          // Chiếc giày thể thao
          this.propsG
            .roundRect(prop.x - 14 * s, py - 6 * s, 28 * s, 12 * s, 4)
            .fill(WORLD_COLORS.lavender)
            .stroke(strokePlum);
          break;

        case 'lifesaver':
          // Phao cứu sinh sọc trắng - hồng
          this.propsG
            .circle(prop.x, py, 16 * s)
            .fill(WORLD_COLORS.accentPink)
            .stroke(strokePlum);
          this.propsG
            .circle(prop.x, py, 7 * s)
            .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.6 })
            .stroke(strokePlum);
          break;
      }
    }
  }

  /**
   * Cập nhật & Vẽ bong bóng khí dâng lên liên tục từ đáy chuẩn StyleKit
   */
  private updateAndRenderBubbles(
    dt: number,
    screenWidth: number,
    screenHeight: number
  ): void {
    this.bubblesG.clear();
    const count = this.reducedEffects ? 20 : this.bubbles.length;

    const minX = this.stageBounds ? this.stageBounds.xMin : 0;
    const maxX = this.stageBounds ? this.stageBounds.xMax : screenWidth;
    const span = maxX - minX;

    for (let i = 0; i < count; i++) {
      const b = this.bubbles[i]!;
      b.y -= b.speedY * dt;
      b.wobblePhase += 0.05 * dt;
      const wobbleX = Math.sin(b.wobblePhase) * 6;

      // Khi nổi lên khỏi mặt nước thì hồi sinh dưới đáy
      if (b.y < -20) {
        b.y = screenHeight + 20 + Math.random() * 40;
        b.x = minX + Math.random() * span;
      }

      this.bubblesG
        .circle(b.x + wobbleX, b.y, b.r)
        .fill({ color: 0xffffff, alpha: 0.48 })
        .stroke(
          StyleKit.getOuterStrokeOptions(b.r * 2, {
            width: 1.2,
            color: StyleKit.STROKE_COLOR,
            alpha: 0.45,
          })
        );

      // Điểm phản quang tí hon trong bóng
      this.bubblesG
        .circle(b.x + wobbleX - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28)
        .fill({ color: 0xffffff, alpha: 0.85 });
    }
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.waterTintG.destroy();
    this.causticsG.destroy();
    this.boidsFishG.destroy();
    this.cuteCreaturesG.destroy();
    this.propsG.destroy();
    this.bubblesG.destroy();
    for (const item of this.swimmingMathSymbols) {
      item.node.destroy();
    }
    this.swimmingMathSymbols.length = 0;
    super.destroy(options);
  }
}

/**
 * 4M-07: Khi config.toktMode === true, thêm 12 Ký Hiệu Toán Học Bơi Cùng Đàn Cá dưới làn nước Sóng Thần
 */
export interface SwimmingMathItem {
  node: Text;
  x: number;
  baseY: number;
  vx: number;
  phase: number;
}

/**
 * 4V-06: 28 Ký Hiệu Toán Học Cỡ Lớn (28px - 36px) Bơi Rải Rác Cùng Đàn Cá trong chế độ TOKT
 */
export function spawnSwimmingToktMathSymbols(
  underwaterContainer: Container,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): SwimmingMathItem[] {
  const symbols = [
    '∫', '∑', 'π', '∞', 'f(x)', 'Δ', '√', '∂', 'λ', 'σ', 'eˣ', 'μ', '∇', 'lim',
    '±', '≈', 'α', 'β', 'θ', 'Ω', 'dx', 'dy', '∏', '∈', '∀', '∃', 'ℝ', 'ℚ',
  ];
  const colors = [0xFFE082, 0xFFF7F2, 0xFFB3C6, 0x98E4D6, 0xFF8FAB, 0xD8B4E2];
  const items: SwimmingMathItem[] = [];

  // Chia lưới 7 cột x 4 tầng nước để 28 ký hiệu toán học RẢI RÁC ĐỀU KHẮP MÀN HÌNH (không gom 1 chỗ!):
  const gridCols = 7;
  const gridRows = 4;
  const usableW = (stageBounds.xMax - stageBounds.xMin) - 180; // 1740px
  const usableH = 740; // từ y = 200 đến y = 940
  const cellW = usableW / gridCols;
  const cellH = usableH / gridRows;

  for (let i = 0; i < symbols.length; i++) {
    const cIdx = i % gridCols;
    const rIdx = Math.floor(i / gridCols) % gridRows;
    const dir = (i + rIdx) % 2 === 0 ? 1 : -1;

    // Jitter bán ngẫu nhiên bên trong từng ô lưới để rải rác tự nhiên:
    const jitterX = (((i * 73) % 100) / 100) * 0.7 + 0.15;
    const jitterY = (((i * 41) % 100) / 100) * 0.7 + 0.15;
    const startX = stageBounds.xMin + 90 + cIdx * cellW + jitterX * cellW;
    const baseY = 200 + rIdx * cellH + jitterY * cellH;
    const vx = dir * (95 + (i % 5) * 28);

    try {
      const fontSize = 28 + (i % 3) * 4; // Cỡ chữ lớn 28px - 36px cực rõ nét!
      const txt = createSyncedMathPixiText(
        symbols[i]!,
        fontSize,
        colors[i % colors.length]!
      );
      txt.position.set(startX, baseY);
      underwaterContainer.addChild(txt);
      items.push({
        node: txt,
        x: startX,
        baseY,
        vx,
        phase: i * 0.85,
      });
    } catch {
      // ignore headless
    }
  }
  return items;
}

export function updateSwimmingToktMathSymbols(
  items: SwimmingMathItem[],
  dtSec: number,
  elapsedSec: number,
  waterSurfaceY: number
): void {
  for (const item of items) {
    item.x += item.vx * dtSec;
    if (item.x > 2020) item.x = -100;
    if (item.x < -100) item.x = 2020;

    const swimY = item.baseY + Math.sin(elapsedSec * 4.2 + item.phase) * 18;
    item.node.x = item.x;
    item.node.y = Math.max(waterSurfaceY + 36, swimY);
    // Quẫy đuôi lượn sóng như cá bơi trong nước:
    item.node.rotation = Math.sin(elapsedSec * 6.0 + item.phase) * 0.24;
    item.node.scale.set(
      1 + Math.sin(elapsedSec * 5 + item.phase) * 0.08,
      1 - Math.sin(elapsedSec * 5 + item.phase) * 0.08
    );
    // Chỉ hiển thị khi đang nằm dưới mặt nước:
    item.node.visible = item.node.y > waterSurfaceY + 20 && waterSurfaceY < 980;
  }
}

