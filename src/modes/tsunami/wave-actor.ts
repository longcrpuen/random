import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { StyleKit } from '../../world/style/stylekit';
import { getTsunamiCoverageBounds } from './coverage';

/**
 * Bảng màu sóng thần & nước dâng Pastel hài hòa với nền hồng phấn của app theo DESIGN.md
 */
export const TSUNAMI_COLORS = {
  deepOcean: 0x3d8b85,   // Nước biển sâu trầm ấm, tạo độ sâu không gian
  midTeal: 0x56b3a8,     // Tầng chuyển tiếp teal pastel
  mainAqua: 0x78d6ca,    // Thân nước chính xanh ngọc aqua trong trẻo
  lightAqua: 0xabeee5,   // Lõi sáng và viền ánh nước
  foamCream: 0xfffbf5,   // Mào bọt trắng kem mềm mại
  foamWhite: 0xffffff,   // Bọt nước tuyết trắng tinh
  sprayDrop: 0xe0f7f5,   // Hạt nước văng trong suốt
  causticYellow: 0xffe082, // Ánh nắng khúc xạ vàng bơ
};

interface SprayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
}

export type WaveStyle = 'woodblock' | 'rising';

export interface WaveStageBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
}

/**
 * Diễn viên Nước Trào Từ Dưới Lên (Rising Water Actor — Phase 3f)
 * - Tái hiện nước trào dâng ngoạn mục từ dưới đáy màn hình lên phủ ngập sân trường NEU
 * - 4 tầng mặt nước lượn (tổng sin) trong suốt chồng nhau:
 *   1. Lớp 1 (deepOcean): Tầng đáy sâu lệch pha, tạo độ sâu không gian biển
 *   2. Lớp 2 (midTeal): Tầng giữa teal pastel êm dịu
 *   3. Lớp 3 (mainAqua): Thân nước chính aqua pastel trong suốt
 *   4. Lớp 4 (lightAqua + foamCream): Mặt nước dập dềnh viền bọt kem mềm mại
 * - Toàn bộ bề rộng nước thích ứng theo stage.bounds ở mọi tỷ lệ (16:9, 21:9, 32:9)
 * - Nét vẽ 100% qua StyleKit (viền mận #6B3A5B, round join/cap)
 * - Hạt nước bắn tung tóe ở mặt nước (surface spray droplets)
 * - Ánh sáng caustics khúc xạ lấp lánh
 * - Hỗ trợ hiệu ứng báo hiệu: Vũng nước rỉ ra từ mép đường/cống, chim bay tán loạn
 * - Hỗ trợ chế độ giảm hiệu ứng (reducedEffects) để luôn bảo đảm >= 55-60 FPS
 */
export class RisingWaterActor extends Container {
  public waterLevel: number = 0; // 0.0 (dưới đáy) -> 1.0 (ngập kín màn hình)
  public currentHeight: number = 0; // Chiều cao nước tính bằng px
  public waveFrontX: number = 0; // Giữ tương thích ngược với interface cũ
  public waveStyle: WaveStyle = 'rising';
  public reducedEffects: boolean = false;
  public stageBounds: WaveStageBounds | null = null;
  public visibleRect: { x: number; y: number; width: number; height: number; centerX?: number; centerY?: number } | null = null;

  // Các tầng đồ họa
  private deepLayerG = new Graphics();
  private midLayerG = new Graphics();
  private mainLayerG = new Graphics();
  private foamLayerG = new Graphics();
  private causticsG = new Graphics();
  private sprayG = new Graphics();
  private warningG = new Graphics();

  // Hạt nước bắn ở mặt nước
  private sprayParticles: SprayParticle[] = [];
  private phase: number = 0;

  constructor(style: WaveStyle = 'rising') {
    super();
    this.waveStyle = style;

    // Sắp xếp thứ tự phân lớp từ sau ra trước
    this.addChild(this.warningG);
    this.addChild(this.deepLayerG);
    this.addChild(this.midLayerG);
    this.addChild(this.mainLayerG);
    this.addChild(this.causticsG);
    this.addChild(this.foamLayerG);
    this.addChild(this.sprayG);

    // Khởi tạo 32 hạt nước bắn sẵn sàng trong pool
    for (let i = 0; i < 32; i++) {
      this.sprayParticles.push({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 4,
        vy: -(1.5 + Math.random() * 4.5),
        radius: 2 + Math.random() * 4,
        life: 0,
        maxLife: 20 + Math.random() * 25,
      });
    }
  }

  /**
   * Cập nhật hiệu ứng báo hiệu ban đầu:
   * - Nước rỉ ra từ cống và mép đường
   * - Chim trời bay tán loạn lên cao
   */
  public updateWarning(
    progress: number,
    screenWidth: number,
    screenHeight: number,
    groundY: number
  ): void {
    this.warningG.clear();
    if (progress <= 0 || progress > 1) return;
    const p = progress;

    const strokePlum = StyleKit.getOuterStrokeOptions(40, {
      width: 1.8,
      color: StyleKit.STROKE_COLOR,
    });
    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const width = cov.width;

    // 1. Nước rỉ ra từ mép đường và miệng cống
    const leakPositions = [
      minX + width * 0.15,
      minX + width * 0.38,
      minX + width * 0.62,
      minX + width * 0.85,
    ];

    for (let i = 0; i < leakPositions.length; i++) {
      const lx = leakPositions[i]!;
      const ly = groundY + 18 + (i % 2) * 14;
      const rX = Math.min(65, p * 55 + (i * 8));
      const rY = Math.min(22, p * 16 + (i * 3));

      // Vũng nước aqua nở ra trên mặt đường
      this.warningG
        .ellipse(lx, ly, rX, rY)
        .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.45 * p })
        .stroke(
          StyleKit.getInnerStrokeOptions(40, {
            width: 1.8,
            color: WORLD_COLORS.mint,
            alpha: 0.7 * p,
          })
        );

      // Gợn sóng lăn tăn đồng tâm trong vũng nước
      if (!this.reducedEffects && p > 0.3) {
        const ripplePhase = (p * 8 + i) % 1;
        this.warningG
          .ellipse(lx, ly, rX * ripplePhase, rY * ripplePhase)
          .stroke(
            StyleKit.getInnerStrokeOptions(40, {
              width: 1.4,
              color: TSUNAMI_COLORS.foamCream,
              alpha: (1 - ripplePhase) * 0.6,
            })
          );
      }

      // Bong bóng khí nhỏ sủi tăm từ miệng cống
      const bubbleCount = this.reducedEffects ? 1 : 3;
      for (let b = 0; b < bubbleCount; b++) {
        const bx = lx + Math.sin(p * 15 + b * 2) * (rX * 0.5);
        const by = ly - ((p * 40 + b * 12) % 35);
        this.warningG
          .circle(bx, by, 3 + (b % 2) * 2)
          .fill({ color: 0xffffff, alpha: 0.65 })
          .stroke(
            StyleKit.getOuterStrokeOptions(20, {
              width: 1.2,
              color: StyleKit.STROKE_COLOR,
            })
          );
      }
    }

    // 2. Đàn chim bay tán loạn lên bầu trời
    const birdCount = this.reducedEffects ? 4 : 8;
    for (let b = 0; b < birdCount; b++) {
      const angle = -Math.PI * 0.5 + (b - birdCount / 2) * 0.28;
      const speed = 180 + b * 45;
      const startX = minX + width * 0.5 + (b - birdCount / 2) * 60;
      const startY = screenHeight * 0.35;

      const bx = startX + Math.cos(angle) * speed * p;
      const by = startY + Math.sin(angle) * speed * p;
      const wingFlap = Math.sin(p * 28 + b * 3) * 6;

      // Nét vẽ chim V-wing phong cách anime
      this.warningG
        .moveTo(bx - 10, by + wingFlap)
        .quadraticCurveTo(bx - 5, by - 5, bx, by)
        .quadraticCurveTo(bx + 5, by - 5, bx + 10, by + wingFlap)
        .stroke(strokePlum);
    }
  }

  /**
   * Cập nhật mực nước dâng từ dưới đáy màn hình lên (level: 0.0 -> 1.0)
   * Phủ ngập toàn bộ bề ngang stage.bounds
   */
  public updateWaterLevel(
    level: number,
    screenWidth: number,
    screenHeight: number,
    dt: number = 1.0
  ): void {
    this.waterLevel = Math.max(0, Math.min(1.0, level));
    this.phase += 0.045 * dt;

    this.warningG.clear(); // Xóa báo hiệu khi nước đã dâng
    this.deepLayerG.clear();
    this.midLayerG.clear();
    this.mainLayerG.clear();
    this.foamLayerG.clear();
    this.causticsG.clear();
    this.sprayG.clear();

    if (this.waterLevel <= 0.005) {
      this.currentHeight = 0;
      return;
    }

    // Mực nước tính từ đáy: level = 1.0 ngập tới đỉnh màn hình
    const maxWaterH = screenHeight + 40;
    this.currentHeight = this.waterLevel * maxWaterH;
    const surfaceY = screenHeight - this.currentHeight;

    // Giữ tương thích ngược với waveFrontX
    this.waveFrontX = screenWidth * (1 - this.waterLevel);

    const cov = getTsunamiCoverageBounds(
      screenWidth,
      screenHeight,
      this.visibleRect ?? undefined,
      this.stageBounds ?? undefined
    );
    const minX = cov.minX;
    const maxX = cov.maxX;

    const step = this.reducedEffects ? 36 : 18;
    const pointsDeep: { x: number; y: number }[] = [];
    const pointsMid: { x: number; y: number }[] = [];
    const pointsMain: { x: number; y: number }[] = [];

    // Tính toán tọa độ tổng các hàm sin cho từng lớp nước từ minX đến maxX
    for (let x = minX; x <= maxX + step; x += step) {
      // Lớp 1 (Deep): sóng sin biên độ dài, tốc độ chậm
      const yDeep = surfaceY + Math.sin(this.phase * 1.4 + x * 0.012) * 14 + 12;
      pointsDeep.push({ x, y: yDeep });

      // Lớp 2 (Mid): tổng 2 hàm sin ngược pha
      const yMid =
        surfaceY +
        Math.sin(this.phase * 2.1 + x * 0.018) * 11 +
        Math.cos(this.phase * 1.1 + x * 0.008) * 6 +
        6;
      pointsMid.push({ x, y: yMid });

      // Lớp 3 (Main): tổng 3 hàm sin gợn sóng biển tự nhiên
      const yMain =
        surfaceY +
        Math.sin(this.phase * 2.8 + x * 0.024) * 8 +
        Math.sin(this.phase * 1.6 + x * 0.014) * 5;
      pointsMain.push({ x, y: yMain });
    }

    // 1. Vẽ Lớp Nước Sâu (Deep Ocean Teal)
    this.drawWaterPolygon(this.deepLayerG, pointsDeep, minX, maxX, screenHeight, {
      color: TSUNAMI_COLORS.deepOcean,
      alpha: 0.38,
    });

    // 2. Vẽ Lớp Chuyển Tiếp (Mid Teal)
    this.drawWaterPolygon(this.midLayerG, pointsMid, minX, maxX, screenHeight, {
      color: TSUNAMI_COLORS.midTeal,
      alpha: 0.52,
    });

    // 3. Vẽ Thân Nước Chính (Aqua Pastel hợp tông hồng app)
    this.drawWaterPolygon(this.mainLayerG, pointsMain, minX, maxX, screenHeight, {
      color: TSUNAMI_COLORS.mainAqua,
      alpha: 0.68,
    });

    // 4. Vẽ Viền Bọt Kem & Gợn Sóng Mặt Nước (Foam Crest)
    this.foamLayerG.moveTo(pointsMain[0]!.x, pointsMain[0]!.y);
    for (let i = 1; i < pointsMain.length; i++) {
      this.foamLayerG.lineTo(pointsMain[i]!.x, pointsMain[i]!.y);
    }
    // Viền bọt dày 4.5px màu trắng kem
    this.foamLayerG.stroke({
      width: 4.5,
      color: TSUNAMI_COLORS.foamCream,
      alpha: 0.95,
      cap: 'round',
      join: 'round',
    });

    // Đường viền nét mận đậm hoạt hình StyleKit ở rìa ngoài
    this.foamLayerG.stroke(
      StyleKit.getOuterStrokeOptions(screenHeight, {
        width: 1.8,
        color: StyleKit.STROKE_COLOR,
        alpha: 0.45,
      })
    );

    // Chấm bọt kem li ti dọc mào sóng
    if (!this.reducedEffects) {
      for (let i = 0; i < pointsMain.length; i += 2) {
        const pt = pointsMain[i]!;
        const foamRadius = 2.5 + Math.sin(this.phase * 4 + i) * 1.5;
        this.foamLayerG
          .circle(pt.x, pt.y - 2, foamRadius)
          .fill({ color: TSUNAMI_COLORS.foamWhite, alpha: 0.85 });
      }
    }

    // 5. Ánh sáng Caustics khúc xạ lấp lánh (vàng bơ & light aqua)
    if (!this.reducedEffects && this.waterLevel > 0.15) {
      const causticLines = 6;
      for (let c = 0; c < causticLines; c++) {
        const cy = surfaceY + 30 + c * 40;
        if (cy > screenHeight) break;
        const cPhase = this.phase * 1.8 + c * 1.2;

        this.causticsG.moveTo(minX, cy + Math.sin(cPhase) * 10);
        for (let x = minX + 60; x <= maxX; x += 80) {
          const waveY = cy + Math.sin(cPhase + x * 0.02) * 12;
          this.causticsG.lineTo(x, waveY);
        }
        this.causticsG.stroke(
          StyleKit.getInnerStrokeOptions(screenHeight, {
            width: 2.2,
            color: TSUNAMI_COLORS.causticYellow,
            alpha: 0.22,
          })
        );
      }
    }

    // 6. Cập nhật và vẽ hạt nước bắn ở mặt (Surface Spray)
    this.updateSurfaceSpray(minX, maxX, surfaceY, dt);
  }

  /**
   * Vẽ khối nước polygon từ đường sóng xuống mép đáy màn hình bao trọn stage.bounds
   */
  private drawWaterPolygon(
    g: Graphics,
    points: { x: number; y: number }[],
    minX: number,
    maxX: number,
    screenHeight: number,
    opts: { color: number; alpha: number }
  ): void {
    if (points.length === 0) return;

    g.moveTo(points[0]!.x, points[0]!.y);
    for (let i = 1; i < points.length; i++) {
      g.lineTo(points[i]!.x, points[i]!.y);
    }
    g.lineTo(maxX, screenHeight + 100);
    g.lineTo(minX, screenHeight + 100);
    g.closePath();
    g.fill({ color: opts.color, alpha: opts.alpha });
  }

  /**
   * Cập nhật hạt nước bắn tung tóe ở mặt nước
   */
  private updateSurfaceSpray(
    minX: number,
    maxX: number,
    surfaceY: number,
    dt: number
  ): void {
    if (this.reducedEffects) return;

    const span = maxX - minX;

    for (const p of this.sprayParticles) {
      p.life += dt;
      if (p.life >= p.maxLife || p.y > surfaceY + 20) {
        // Hồi sinh hạt nước tại một đỉnh sóng ngẫu nhiên
        p.life = 0;
        p.x = minX + Math.random() * span;
        p.y = surfaceY + (Math.random() - 0.5) * 8;
        p.vx = (Math.random() - 0.5) * 3.5;
        p.vy = -(2.5 + Math.random() * 4.0);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.18 * dt; // Trọng lực kéo giọt nước rơi lại

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        this.sprayG
          .circle(p.x, p.y, p.radius)
          .fill({ color: TSUNAMI_COLORS.sprayDrop, alpha: alpha * 0.8 })
          .stroke(
            StyleKit.getOuterStrokeOptions(20, {
              width: 1.0,
              color: StyleKit.STROKE_COLOR,
              alpha: alpha * 0.35,
            })
          );
      }
    }
  }

  /**
   * Hỗ trợ tương thích ngược cho wave update theo interface cũ
   */
  public updateWave(
    progress: number,
    screenWidth: number,
    screenHeight: number,
    groundY: number
  ): void {
    void groundY;
    this.updateWaterLevel(progress, screenWidth, screenHeight);
  }

  /**
   * Nước rút dần từ trên xuống đáy màn hình (progress: 0.0 -> 1.0)
   */
  public updateWithdraw(progress: number, screenWidth: number, screenHeight: number): void {
    const drainLevel = Math.max(0, 1.0 - progress);
    this.updateWaterLevel(drainLevel, screenWidth, screenHeight);
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.deepLayerG.destroy();
    this.midLayerG.destroy();
    this.mainLayerG.destroy();
    this.foamLayerG.destroy();
    this.causticsG.destroy();
    this.sprayG.destroy();
    this.warningG.destroy();
    super.destroy(options);
  }
}

// Bí danh tương thích ngược cho các file / tests hiện có
export { RisingWaterActor as TsunamiWaveActor };
