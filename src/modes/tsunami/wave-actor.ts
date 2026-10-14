import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';

/**
 * Bảng màu sóng thần Pastel hài hòa với nền hồng phấn của app theo DESIGN.md
 */
export const TSUNAMI_COLORS = {
  deepOcean: 0x3d8b85,   // Nước biển sâu trầm ấm, tạo độ sâu không gian
  midTeal: 0x56b3a8,     // Tầng chuyển tiếp teal pastel
  mainAqua: 0x78d6ca,    // Thân sóng chính xanh ngọc aqua trong trẻo
  lightAqua: 0xabeee5,   // Lõi sáng bên trong lòng vòm sóng
  foamCream: 0xfffbf5,   // Mào bọt trắng kem mềm mại
  foamWhite: 0xffffff,   // Bọt nước tuyết trắng tinh
  sprayDrop: 0xe0f7f5,   // Hạt nước văng trong suốt
};

interface SprayParticle {
  relX: number;     // Tọa độ tương đối so với mũi sóng
  relY: number;
  vx: number;       // Vận tốc văng ngang
  vy: number;       // Vận tốc văng dọc
  radius: number;   // Bán kính giọt nước
  phase: number;
}

export type WaveStyle = 'woodblock' | 'rising';

/**
 * Diễn viên Sóng Thần Vector Đa Tầng (Tsunami Wave Actor)
 * - Tái hiện sống động hình ảnh sóng thần cuộn cong kinh điển phong cách mộc bản Nhật Bản cute (The Great Wave Woodblock)
 * - Tối thiểu 6 tầng vector mượt mà bằng đường cong Bezier, không răng cưa, không gấp khúc, không đa giác cạnh thẳng:
 *   1. Lớp sóng nền xa mờ (deep ocean / lavender) lệch pha tạo chiều sâu thị giác
 *   2. Tầng sóng giữa teal pastel chuyển sắc
 *   3. Thân sóng chính aqua pastel dâng cao phủ kín màn hình
 *   4. Đầu sóng cuộn cong bezier hình vòm barrel ngoạn mục có lòng hốc 3D
 *   5. Mào bọt trắng kem với các ngón bọt mềm mại như móng vuốt vuốt cong (claw tendrils)
 *   6. Chùm giọt nước và bọt khí li ti văng xối xả về phía trước
 * - Hỗ trợ cả 2 phong cách:
 *   + 'woodblock': Sóng cuộn khắc gỗ cute (mặc định)
 *   + 'rising': Nước dâng đa tầng sóng sin (tùy chọn)
 */
export class TsunamiWaveActor extends Container {
  public waveFrontX: number = 0; // Tọa độ mép sóng quét ngang màn hình
  public currentHeight: number = 0; // Độ cao nước ngập
  public waveStyle: WaveStyle = 'woodblock'; // Phong cách sóng
  public reducedEffects: boolean = false; // Chế độ giảm hiệu ứng

  // Các tầng đồ họa sóng riêng biệt
  private backWaveG = new Graphics();
  private midWaveG = new Graphics();
  private mainWaveG = new Graphics();
  private curlWaveG = new Graphics();
  private crestFoamG = new Graphics();
  private sprayG = new Graphics();

  // Danh sách giọt nước và bọt văng
  private sprayParticles: SprayParticle[] = [];

  constructor(style: WaveStyle = 'woodblock') {
    super();
    this.waveStyle = style;

    // Sắp xếp thứ tự các tầng từ xa tới gần:
    this.addChild(this.backWaveG);
    this.addChild(this.midWaveG);
    this.addChild(this.mainWaveG);
    this.addChild(this.curlWaveG);
    this.addChild(this.crestFoamG);
    this.addChild(this.sprayG);

    // Khởi tạo 36 hạt bọt & giọt nước văng theo quán tính con sóng
    for (let i = 0; i < 36; i++) {
      this.sprayParticles.push({
        relX: -40 - Math.random() * 140,
        relY: -20 + (Math.random() - 0.5) * 110,
        vx: -(2.5 + Math.random() * 5.0),
        vy: -1.5 + Math.random() * 3.5,
        radius: 2.5 + Math.random() * 5.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  /**
   * Cập nhật hình dáng con sóng theo tiến trình dâng (0.0 -> 1.0)
   */
  public updateWave(
    progress: number,
    screenWidth: number,
    screenHeight: number,
    groundY: number
  ): void {
    if (this.waveStyle === 'rising') {
      this.updateRisingWave(progress, screenWidth, screenHeight, groundY);
    } else {
      this.updateWoodblockWave(progress, screenWidth, screenHeight, groundY);
    }
  }

  /**
   * HƯỚNG A: SÓNG CUỘN KHẮC GỖ CUTE (Woodblock Wave Style)
   * Sóng khổng lồ dựng cao ~75-85% màn hình từ bên phải, đầu sóng cuộn cong vòm barrel,
   * có các ngón bọt móng vuốt (claw tendrils) uốn lượn sắc sảo phong cách mộc bản chibi.
   */
  private updateWoodblockWave(
    progress: number,
    screenWidth: number,
    screenHeight: number,
    groundY: number
  ): void {
    const strokePlumThick = { width: 3.2, color: WORLD_COLORS.strokePlum };
    const strokePlumMid = { width: 2.2, color: WORLD_COLORS.strokePlum };
    const strokePlumThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

    // Sóng ập từ phải sang trái: progress = 0 (bắt đầu ở ngoài mép phải) -> 1 (quét qua mép trái)
    const startX = screenWidth + 180;
    const endX = -260;
    // Ease có trọng lượng: lấy đà dâng lên rồi đổ ụp với gia tốc tự nhiên
    const waveT = progress < 0.6
      ? Math.pow(progress / 0.6, 1.4) * 0.5
      : 0.5 + Math.pow((progress - 0.6) / 0.4, 0.85) * 0.5;

    this.waveFrontX = startX + (endX - startX) * waveT;

    // Chiều cao sóng cuộn: dâng cao cực đại tới 88% chiều cao màn hình
    const maxWaveHeight = Math.max(screenHeight * 0.82, screenHeight - 80);
    this.currentHeight = maxWaveHeight * Math.sin(Math.min(1, progress * 1.25) * Math.PI * 0.5);

    // Điểm cao nhất của con sóng (crest Y)
    const crestY = Math.max(45, groundY + 80 - this.currentHeight);

    // Xóa sạch các tầng để vẽ lại
    this.backWaveG.clear();
    this.midWaveG.clear();
    this.mainWaveG.clear();
    this.curlWaveG.clear();
    this.crestFoamG.clear();
    this.sprayG.clear();

    const fx = this.waveFrontX;

    // =========================================================================
    // TẦNG 1: SÓNG NỀN XA MỜ (Deep Wave Swell)
    // Tông xanh đại dương pha tím oải hương mờ, lệch pha 90px tạo chiều sâu thị giác
    // =========================================================================
    const backFx = fx + 90;
    const backCrestY = crestY + 35;
    this.backWaveG
      .moveTo(screenWidth + 40, screenHeight + 40)
      .lineTo(backFx + 60, screenHeight + 40)
      .bezierCurveTo(
        backFx + 30,
        groundY + 40,
        backFx - 30,
        backCrestY + 60,
        backFx - 80,
        backCrestY + 20
      )
      .bezierCurveTo(
        backFx - 120,
        backCrestY - 15,
        backFx - 20,
        backCrestY - 35,
        backFx + 60,
        backCrestY + 15
      )
      .bezierCurveTo(
        backFx + 160,
        backCrestY + 70,
        screenWidth * 0.75,
        backCrestY + 40,
        screenWidth + 40,
        backCrestY + 60
      )
      .closePath()
      .fill({ color: TSUNAMI_COLORS.deepOcean, alpha: 0.65 })
      .stroke(strokePlumMid);

    // =========================================================================
    // TẦNG 2: THÂN SÓNG GIỮA (Mid Wave Body)
    // Tông teal pastel đậm hơn, tạo lớp chuyển tiếp màu nước phong phú
    // =========================================================================
    const midFx = fx + 40;
    const midCrestY = crestY + 18;
    this.midWaveG
      .moveTo(screenWidth + 40, screenHeight + 40)
      .lineTo(midFx + 30, screenHeight + 40)
      .bezierCurveTo(
        midFx - 10,
        groundY + 30,
        midFx - 60,
        midCrestY + 70,
        midFx - 110,
        midCrestY + 20
      )
      .bezierCurveTo(
        midFx - 145,
        midCrestY - 20,
        midFx - 65,
        midCrestY - 30,
        midFx + 20,
        midCrestY + 10
      )
      .bezierCurveTo(
        midFx + 120,
        midCrestY + 50,
        screenWidth * 0.7,
        midCrestY + 25,
        screenWidth + 40,
        midCrestY + 45
      )
      .closePath()
      .fill(TSUNAMI_COLORS.midTeal)
      .stroke(strokePlumMid);

    // =========================================================================
    // TẦNG 3: THÂN SÓNG CHÍNH CUỘN TRÀO (Main Wave Body)
    // Tông aqua pastel tươi sáng, sườn sóng dựng đứng mạnh mẽ uy dũng
    // =========================================================================
    this.mainWaveG
      .moveTo(screenWidth + 40, screenHeight + 40)
      .lineTo(fx + 20, screenHeight + 40)
      .bezierCurveTo(
        fx - 30,
        groundY + 20,
        fx - 80,
        crestY + 80,
        fx - 130,
        crestY + 30
      )
      .bezierCurveTo(
        fx - 165,
        crestY - 10,
        fx - 100,
        crestY - 30,
        fx - 20,
        crestY - 10
      )
      .bezierCurveTo(
        fx + 80,
        crestY + 20,
        screenWidth * 0.65,
        crestY + 15,
        screenWidth + 40,
        crestY + 35
      )
      .closePath()
      .fill(TSUNAMI_COLORS.mainAqua)
      .stroke(strokePlumThick);

    // =========================================================================
    // TẦNG 4: ĐẦU SÓNG CUỘN TRÒN HÌNH MÓC CÂU / VÒM BARREL (Curling Wave Lip)
    // Ngọn sóng vươn dài về phía trước, cuộn tròn úp xuống tạo hốc rỗng chân thực
    // =========================================================================
    const tipX = fx - 170;
    const tipY = crestY + 50;

    // Lòng hốc vòm sóng (Barrel tunnel shadow)
    this.curlWaveG
      .moveTo(fx - 100, crestY + 20)
      .bezierCurveTo(
        fx - 145,
        crestY - 25,
        fx - 190,
        crestY + 10,
        tipX,
        tipY
      )
      .bezierCurveTo(
        tipX + 25,
        tipY + 30,
        tipX + 65,
        tipY + 10,
        fx - 95,
        crestY + 45
      )
      .closePath()
      .fill(TSUNAMI_COLORS.lightAqua)
      .stroke(strokePlumMid);

    // Thân ngọn móc câu phủ lên
    this.curlWaveG
      .moveTo(fx - 60, crestY - 15)
      .bezierCurveTo(
        fx - 120,
        crestY - 35,
        fx - 175,
        crestY - 15,
        tipX - 10,
        tipY - 15
      )
      .bezierCurveTo(
        tipX - 25,
        tipY + 10,
        tipX - 5,
        tipY + 40,
        tipX + 20,
        tipY + 25
      )
      .bezierCurveTo(
        tipX + 10,
        tipY + 5,
        tipX - 5,
        tipY - 5,
        fx - 130,
        crestY + 5
      )
      .bezierCurveTo(
        fx - 90,
        crestY + 15,
        fx - 30,
        crestY + 5,
        fx - 60,
        crestY - 15
      )
      .closePath()
      .fill(TSUNAMI_COLORS.mainAqua)
      .stroke(strokePlumThick);

    // =========================================================================
    // TẦNG 5: MÀO BỌT TRẮNG KEM VÀ CÁC NGÓN BỌT (Foam Crest & Tendril Claws)
    // Phong cách tranh khắc gỗ sóng thần hoạt hình: các búp bọt múp míp, bo tròn
    // =========================================================================
    const foamX = tipX;
    const foamY = tipY;

    // Dải bọt lớn bọc đỉnh mũi sóng cuộn
    this.crestFoamG
      .moveTo(foamX + 60, foamY - 80)
      .bezierCurveTo(
        foamX + 20,
        foamY - 95,
        foamX - 30,
        foamY - 85,
        foamX - 45,
        foamY - 50
      )
      .bezierCurveTo(
        foamX - 60,
        foamY - 20,
        foamX - 45,
        foamY + 15,
        foamX - 20,
        foamY + 35
      )
      .bezierCurveTo(
        foamX + 5,
        foamY + 45,
        foamX + 35,
        foamY + 25,
        foamX + 45,
        foamY - 10
      )
      .bezierCurveTo(
        foamX + 55,
        foamY - 40,
        foamX + 85,
        foamY - 60,
        foamX + 60,
        foamY - 80
      )
      .closePath()
      .fill(TSUNAMI_COLORS.foamCream)
      .stroke(strokePlumThick);

    // Các móng bọt nhọn hoạt hình vươn ra đón đầu (Foam fingers)
    const fingers = [
      { ox: -30, oy: -60, angle: -0.4, len: 28, width: 10 },
      { ox: -45, oy: -25, angle: -0.1, len: 34, width: 12 },
      { ox: -35, oy: 15, angle: 0.3, len: 30, width: 11 },
      { ox: -10, oy: 42, angle: 0.7, len: 24, width: 9 },
    ];

    for (const f of fingers) {
      const bx = foamX + f.ox;
      const by = foamY + f.oy;
      const tipFx = bx + Math.cos(f.angle) * f.len;
      const tipFy = by + Math.sin(f.angle) * f.len;
      const perpX = -Math.sin(f.angle) * (f.width * 0.5);
      const perpY = Math.cos(f.angle) * (f.width * 0.5);

      this.crestFoamG
        .moveTo(bx - perpX, by - perpY)
        .bezierCurveTo(
          bx - perpX * 0.7 + Math.cos(f.angle) * (f.len * 0.5),
          by - perpY * 0.7 + Math.sin(f.angle) * (f.len * 0.5),
          tipFx - perpX * 0.3,
          tipFy - perpY * 0.3,
          tipFx,
          tipFy
        )
        .bezierCurveTo(
          tipFx + perpX * 0.3,
          tipFy + perpY * 0.3,
          bx + perpX * 0.7 + Math.cos(f.angle) * (f.len * 0.5),
          by + perpY * 0.7 + Math.sin(f.angle) * (f.len * 0.5),
          bx + perpX,
          by + perpY
        )
        .closePath()
        .fill(TSUNAMI_COLORS.foamCream)
        .stroke(strokePlumMid);
    }

    // Các dải hoa văn bọt trắng lăn tăn men theo sườn sóng
    for (let i = 0; i < 4; i++) {
      const ribX = fx - 60 + i * 45;
      const ribY = crestY + 15 + i * 28;
      this.crestFoamG
        .moveTo(ribX, ribY)
        .bezierCurveTo(ribX - 25, ribY + 18, ribX - 50, ribY + 45, ribX - 70, ribY + 80)
        .bezierCurveTo(ribX - 55, ribY + 50, ribX - 30, ribY + 25, ribX + 15, ribY + 8)
        .closePath()
        .fill({ color: TSUNAMI_COLORS.foamWhite, alpha: 0.85 })
        .stroke(strokePlumThin);
    }

    // =========================================================================
    // TẦNG 6: BỌT BAY VÀ GIỌT NƯỚC VĂNG (Spray & Mist Particles)
    // Các giọt nước bắn tung tóe theo quán tính về phía trước sóng
    // =========================================================================
    const maxParticles = this.reducedEffects
      ? Math.min(12, this.sprayParticles.length)
      : this.sprayParticles.length;

    for (let i = 0; i < maxParticles; i++) {
      const p = this.sprayParticles[i]!;
      // Vị trí giọt nước dao động theo tiến trình
      const driftX = p.vx * (progress * 18) + Math.sin(progress * 12 + p.phase) * 8;
      const driftY = p.vy * (progress * 15) + Math.cos(progress * 10 + p.phase) * 6;
      const px = foamX + p.relX + driftX;
      const py = foamY + p.relY + driftY;

      // Chỉ vẽ nếu giọt nước nằm trong khung hình
      if (px > -40 && px < screenWidth + 40 && py > -40 && py < screenHeight + 40) {
        this.sprayG
          .circle(px, py, p.radius)
          .fill(p.radius > 4.5 ? TSUNAMI_COLORS.foamCream : TSUNAMI_COLORS.foamWhite)
          .stroke(strokePlumThin);

        // Chấm sáng lấp lánh trên giọt nước lớn
        if (p.radius > 4.5) {
          this.sprayG
            .circle(px - p.radius * 0.35, py - p.radius * 0.35, p.radius * 0.28)
            .fill(0xffffff);
        }
      }
    }
  }

  /**
   * HƯỚNG B: NƯỚC DÂNG ĐA TẦNG (Rising Water Swell Style)
   * Mặt nước dâng từ dưới lên với 4 lớp sóng lượn sin có viền bọt, hạt nước bắn lên ở đỉnh.
   */
  private updateRisingWave(
    progress: number,
    screenWidth: number,
    screenHeight: number,
    groundY: number
  ): void {
    const strokePlumThick = { width: 3.2, color: WORLD_COLORS.strokePlum };
    const strokePlumMid = { width: 2.2, color: WORLD_COLORS.strokePlum };
    const strokePlumThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

    // Sóng dâng từ đáy lên ngập dần quảng trường
    const maxRise = Math.max(screenHeight * 0.72, groundY + 40);
    this.currentHeight = maxRise * Math.sin(Math.min(1, progress * 1.3) * Math.PI * 0.5);
    const waterBaseY = screenHeight - this.currentHeight;

    // waveFrontX đóng vai trò mép quét ngang kết thúc
    this.waveFrontX = screenWidth * (1.1 - progress * 1.3);

    this.backWaveG.clear();
    this.midWaveG.clear();
    this.mainWaveG.clear();
    this.curlWaveG.clear();
    this.crestFoamG.clear();
    this.sprayG.clear();

    // 4 lớp sóng sin đa tần số dập dềnh
    const layers = [
      { color: TSUNAMI_COLORS.deepOcean, alpha: 0.65, offset: 55, amp1: 22, freq1: 0.007, speed: 4.0 },
      { color: TSUNAMI_COLORS.midTeal, alpha: 0.85, offset: 35, amp1: 17, freq1: 0.009, speed: -4.5 },
      { color: TSUNAMI_COLORS.mainAqua, alpha: 0.95, offset: 18, amp1: 14, freq1: 0.011, speed: 5.2 },
      { color: TSUNAMI_COLORS.lightAqua, alpha: 1.0, offset: 0, amp1: 10, freq1: 0.013, speed: -3.8 },
    ];

    layers.forEach((l, idx) => {
      const g = idx === 0 ? this.backWaveG : idx === 1 ? this.midWaveG : idx === 2 ? this.mainWaveG : this.curlWaveG;
      const layerY = waterBaseY + l.offset;

      g.moveTo(0, screenHeight + 40)
        .lineTo(0, layerY);

      const step = 30;
      for (let x = 0; x <= screenWidth + step; x += step) {
        const y = layerY + Math.sin(x * l.freq1 + progress * l.speed) * l.amp1;
        g.lineTo(x, y);
      }

      g.lineTo(screenWidth + 40, screenHeight + 40)
        .closePath()
        .fill({ color: l.color, alpha: l.alpha })
        .stroke(idx === 3 ? strokePlumThick : strokePlumMid);
    });

    // Mép bọt kem trên đỉnh tầng sóng trên cùng
    const topLayerY = waterBaseY;
    this.crestFoamG.moveTo(0, topLayerY);
    for (let x = 0; x <= screenWidth; x += 35) {
      const y = topLayerY + Math.sin(x * 0.013 - progress * 3.8) * 10;
      this.crestFoamG.lineTo(x, y);
    }
    this.crestFoamG.stroke({ width: 4.5, color: TSUNAMI_COLORS.foamCream });

    // Hạt nước bắn lên ở các đỉnh sóng
    for (let i = 0; i < 18; i++) {
      const sx = (i * 71) % screenWidth;
      const sy = topLayerY - 12 - Math.abs(Math.sin(progress * 14 + i)) * 32;
      this.sprayG
        .circle(sx, sy, 3 + (i % 3) * 1.5)
        .fill(TSUNAMI_COLORS.foamCream)
        .stroke(strokePlumThin);
    }
  }

  /**
   * Cập nhật hoạt cảnh nước rút dần xuống đáy màn hình
   * Mặt nước êm dịu phẳng dần, rút từ từ để lộ vỉa hè
   */
  public updateWithdraw(progress: number, screenWidth: number, screenHeight: number): void {
    const strokePlumThick = { width: 3.2, color: WORLD_COLORS.strokePlum };
    const strokePlumThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

    this.backWaveG.clear();
    this.midWaveG.clear();
    this.mainWaveG.clear();
    this.curlWaveG.clear();
    this.crestFoamG.clear();
    this.sprayG.clear();

    const waterLevel = screenHeight * (0.15 + progress * 0.85);
    const alphaFade = Math.max(0, 1 - progress * 0.9);

    // 1. Tầng nước sâu bên dưới
    this.midWaveG
      .rect(0, waterLevel, screenWidth, screenHeight - waterLevel)
      .fill({ color: TSUNAMI_COLORS.midTeal, alpha: alphaFade * 0.85 })
      .stroke(strokePlumThick);

    // 2. Gờ nước rút có dập dềnh nhẹ nhàng
    this.mainWaveG
      .moveTo(0, waterLevel)
      .bezierCurveTo(
        screenWidth * 0.25,
        waterLevel + Math.sin(progress * 14) * 8,
        screenWidth * 0.75,
        waterLevel - Math.sin(progress * 14) * 8,
        screenWidth,
        waterLevel
      )
      .lineTo(screenWidth, waterLevel + 25)
      .lineTo(0, waterLevel + 25)
      .closePath()
      .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: alphaFade })
      .stroke(strokePlumThick);

    // 3. Vệt bọt mép nước rút xốp mềm
    this.crestFoamG
      .moveTo(0, waterLevel)
      .bezierCurveTo(
        screenWidth * 0.3,
        waterLevel - 6 + Math.sin(progress * 10) * 4,
        screenWidth * 0.7,
        waterLevel + 6 - Math.sin(progress * 10) * 4,
        screenWidth,
        waterLevel
      )
      .stroke({ width: 4, color: TSUNAMI_COLORS.foamCream, alpha: alphaFade });

    // 4. Các chấm bọt trắng nổi lăn tăn trên mặt nước
    const count = this.reducedEffects ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const bx = ((i * 79 + progress * 150) % (screenWidth - 40)) + 20;
      const by = waterLevel + 12 + ((i * 37) % Math.max(10, screenHeight - waterLevel - 15));
      if (by < screenHeight) {
        this.sprayG
          .circle(bx, by, 3 + (i % 4) * 1.5)
          .fill({ color: TSUNAMI_COLORS.foamCream, alpha: alphaFade * 0.8 })
          .stroke(strokePlumThin);
      }
    }
  }
}
