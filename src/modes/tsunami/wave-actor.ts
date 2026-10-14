import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';

/**
 * Diễn viên Sóng Thần Vector Đa Tầng (Tsunami Wave Actor)
 * - Lớp 1: Sóng nền tím oải hương lavender mang chiều sâu
 * - Lớp 2: Thân sóng chính xanh bạc hà pastel mint cuộn trào
 * - Lớp 3: Ngọn sóng và dải bọt trắng kem bgCream với bọt tròn bo viền mận đậm
 */
export class TsunamiWaveActor extends Container {
  public waveFrontX: number = 0; // Tọa độ mép sóng quét ngang màn hình
  public currentHeight: number = 0; // Độ cao nước ngập
  public isReversed: boolean = false; // Hướng sóng quét (mặc định từ phải sang trái)

  private backWaveG = new Graphics();
  private midWaveG = new Graphics();
  private foamG = new Graphics();
  private foamBubblesG = new Graphics();
  private foamBubbles: { x: number; y: number; r: number; phase: number }[] = [];

  constructor() {
    super();

    this.addChild(this.backWaveG);
    this.addChild(this.midWaveG);
    this.addChild(this.foamG);
    this.addChild(this.foamBubblesG);

    // Khởi tạo trước 25 bọt tròn ngẫu nhiên bám theo ngọn sóng
    for (let i = 0; i < 25; i++) {
      this.foamBubbles.push({
        x: (Math.random() - 0.5) * 80,
        y: (Math.random() - 0.5) * 45,
        r: 4 + Math.random() * 8,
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
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

    // Sóng ập từ phải sang trái: progress = 0 (bắt đầu ở screenWidth + 100) -> 1 (quét qua -150)
    const startX = screenWidth + 120;
    const endX = -180;
    this.waveFrontX = startX + (endX - startX) * progress;

    // Chiều cao sóng cuộn dâng cao
    const maxWaveHeight = screenHeight * 0.85;
    this.currentHeight = maxWaveHeight * Math.sin(Math.min(1, progress * 1.3) * Math.PI * 0.5);

    this.backWaveG.clear();
    this.midWaveG.clear();
    this.foamG.clear();
    this.foamBubblesG.clear();

    const crestY = Math.max(60, groundY + 50 - this.currentHeight);

    // 1. LỚP SÓNG NỀN TÍM LAVENDER (Sâu hơn và lệch pha)
    this.backWaveG
      .moveTo(screenWidth, screenHeight)
      .lineTo(this.waveFrontX + 90, screenHeight)
      .bezierCurveTo(
        this.waveFrontX + 50,
        crestY + 60,
        this.waveFrontX - 30,
        crestY - 30,
        this.waveFrontX - 60,
        crestY - 10
      )
      .bezierCurveTo(
        this.waveFrontX - 10,
        crestY + 30,
        this.waveFrontX + 110,
        crestY - 15,
        screenWidth,
        crestY + 20
      )
      .closePath()
      .fill(WORLD_COLORS.lavender)
      .stroke(strokeThick);

    // 2. LỚP THÂN SÓNG CHÍNH XANH MINT PASTEL (Cuộn cong vút kiêu hãnh)
    this.midWaveG
      .moveTo(screenWidth, screenHeight)
      .lineTo(this.waveFrontX + 40, screenHeight)
      .bezierCurveTo(
        this.waveFrontX,
        groundY,
        this.waveFrontX - 60,
        crestY + 40,
        this.waveFrontX - 100,
        crestY
      )
      // Mũi sóng quặp lại hình móc câu hoạt hình (curl wave)
      .bezierCurveTo(
        this.waveFrontX - 130,
        crestY - 25,
        this.waveFrontX - 70,
        crestY - 45,
        this.waveFrontX - 40,
        crestY - 20
      )
      .bezierCurveTo(
        this.waveFrontX + 20,
        crestY + 40,
        this.waveFrontX + 140,
        crestY + 10,
        screenWidth,
        crestY + 30
      )
      .closePath()
      .fill(WORLD_COLORS.mint)
      .stroke(strokeThick);

    // 3. NGỌN SÓNG BỌT BIỂN TRẮNG KEM (Crest Foam)
    // Vẽ vòm bọt sóng xối xả phủ trên đỉnh mũi sóng
    const fx = this.waveFrontX - 85;
    const fy = crestY - 15;

    this.foamG
      .moveTo(fx - 40, fy + 20)
      .bezierCurveTo(fx - 60, fy - 10, fx - 20, fy - 35, fx + 10, fy - 25)
      .bezierCurveTo(fx + 40, fy - 30, fx + 60, fy - 5, fx + 50, fy + 25)
      .bezierCurveTo(fx + 20, fy + 15, fx - 10, fy + 35, fx - 40, fy + 20)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // 4. CÁC HẠT BỌT TRÒN LĂN TĂN NẢY NỞ
    for (const b of this.foamBubbles) {
      const bx = fx + b.x;
      const by = fy + b.y + Math.sin(progress * 15 + b.phase) * 6;
      this.foamBubblesG
        .circle(bx, by, b.r)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeThin);
    }
  }

  /**
   * Cập nhật hoạt cảnh nước rút dần xuống đáy màn hình
   */
  public updateWithdraw(progress: number, screenWidth: number, screenHeight: number): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    this.backWaveG.clear();
    this.midWaveG.clear();
    this.foamG.clear();
    this.foamBubblesG.clear();

    const waterLevel = screenHeight * (0.35 + progress * 0.7);

    // Dòng nước rút phẳng dần có gợn sóng nhỏ
    this.midWaveG
      .rect(0, waterLevel, screenWidth, screenHeight - waterLevel)
      .fill({ color: WORLD_COLORS.mint, alpha: 1 - progress * 0.8 })
      .stroke(strokeThick);
  }
}
