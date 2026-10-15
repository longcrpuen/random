import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { StyleKit } from '../../world/style/stylekit';
import { stage } from '../../world/stage';

/**
 * Khung máy gắp thú Arcade (Enclosure) & Ống trả giải thưởng (Prize Chute)
 * Đem lại bầu không khí trung tâm trò chơi arcade vui tươi, ấm áp:
 * - Thanh ray kim loại chạy ngang trên đỉnh tuân thủ StyleKit viền mận #6B3A5B
 * - Bảng hiệu đèn LED Arcade "GẮP LÀ TRÚNG?"
 * - Vách kính phản quang mờ nhẹ ở hai bên mép màn hình
 * - Ống xả giải thưởng (Prize Chute) ở góc màn hình có phễu đón và khay lấy quà
 * - Căn cứ an toàn theo stage.bounds
 */
export class ArcadeEnclosure extends Container {
  public chuteX: number = 90; // Vị trí tâm miệng ống trả giải ở góc trái
  public chuteTopY: number = 240; // Độ cao miệng phễu đón
  public chuteBottomY: number = 460; // Đáy khay lấy quà

  private railG = new Graphics();
  private marqueeContainer = new Container();
  private marqueeG = new Graphics();
  private marqueeText: Text | null = null;
  private glassG = new Graphics();
  private chuteG = new Graphics();

  private ledPhase: number = 0;

  constructor() {
    super();

    // 1. Ray kim loại trên đỉnh
    this.addChild(this.railG);

    // 2. Ống xả quà ở góc màn hình
    this.addChild(this.chuteG);

    // 3. Khung viền kính máy arcade
    this.addChild(this.glassG);

    // 4. Bảng hiệu LED Arcade
    this.addChild(this.marqueeContainer);
    this.marqueeContainer.addChild(this.marqueeG);

    this.initMarqueeText();
  }

  private initMarqueeText(): void {
    try {
      this.marqueeText = new Text({
        text: '🕹️ GẮP LÀ TRÚNG! 🕹️',
        style: {
          fontFamily: 'Baloo 2, cursive, sans-serif',
          fontSize: 16,
          fontWeight: 'bold',
          fill: WORLD_COLORS.textBody,
          align: 'center',
        },
      });
      this.marqueeText.anchor.set(0.5, 0.5);
      this.marqueeContainer.addChild(this.marqueeText);
    } catch {
      // Fallback nếu Text init lỗi trong test
    }
  }

  /**
   * Cập nhật kích thước khung máy theo màn hình game và stage.bounds
   */
  public resize(screenWidth: number, _screenHeight: number, groundY: number): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(120);
    const strokeThin = StyleKit.getInnerStrokeOptions(120);

    // 1. THANH RAY KIM LOẠI TRÊN ĐỈNH
    this.railG.clear();
    const railY = 40;
    const startX = Math.min(0, stage.bounds?.xMin ?? 0);
    const endX = Math.max(screenWidth, stage.bounds?.xMax ?? screenWidth);
    const totalW = endX - startX;

    // Thanh rầm chính
    this.railG
      .rect(startX, railY - 14, totalW, 24)
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Rãnh trượt ròng rọc
    this.railG
      .rect(startX + 10, railY - 4, totalW - 20, 8)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThin);

    // Dãy đinh tán tròn cách đều nhau trên ray
    const rivetStep = 45;
    for (let rx = startX + 25; rx < endX - 20; rx += rivetStep) {
      this.railG.circle(rx, railY - 8, 2.5).fill(WORLD_COLORS.strokePlum);
      this.railG.circle(rx, railY + 8, 2.5).fill(WORLD_COLORS.strokePlum);
    }

    // 2. BẢNG HIỆU ARCADE MARQUEE TRÊN ĐỈNH (ở giữa màn hình)
    this.marqueeContainer.x = screenWidth * 0.5;
    this.marqueeContainer.y = railY - 16;
    this.marqueeG.clear();

    const mw = Math.min(260, screenWidth * 0.4);
    const mh = 34;

    this.marqueeG
      .roundRect(-mw / 2, -mh / 2, mw, mh, 10)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Các bóng đèn LED nhỏ viền bảng hiệu
    const numLeds = 14;
    for (let i = 0; i < numLeds; i++) {
      const lx = -mw / 2 + 14 + (i * (mw - 28)) / (numLeds - 1);
      const isLit = (i + Math.floor(this.ledPhase)) % 2 === 0;
      this.marqueeG
        .circle(lx, -mh / 2 + 4, 2.5)
        .fill(isLit ? WORLD_COLORS.butter : WORLD_COLORS.accentPink);
      this.marqueeG
        .circle(lx, mh / 2 - 4, 2.5)
        .fill(!isLit ? WORLD_COLORS.mint : WORLD_COLORS.accentLotus);
    }

    if (this.marqueeText) {
      this.marqueeText.x = 0;
      this.marqueeText.y = 0;
    }

    // 3. VÁCH KÍNH PHẢN QUANG Ở HAI MÉP MÀN HÌNH (Tạo cảm giác đang đứng trước tủ kính)
    this.glassG.clear();
    // Vệt phản chiếu ánh sáng nghiêng 45 độ ở góc trên phải
    this.glassG
      .moveTo(screenWidth - 120, 60)
      .lineTo(screenWidth - 40, 60)
      .lineTo(screenWidth - 90, 240)
      .lineTo(screenWidth - 170, 240)
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.12 });

    this.glassG
      .moveTo(screenWidth - 80, 60)
      .lineTo(screenWidth - 60, 60)
      .lineTo(screenWidth - 120, 180)
      .lineTo(screenWidth - 140, 180)
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.08 });

    // 4. ỐNG TRẢ GIẢI THƯỞNG (PRIZE CHUTE) Ở GÓC TRÁI
    this.chuteX = Math.max(90, screenWidth * 0.12);
    this.chuteTopY = groundY - 140;
    this.chuteBottomY = groundY + 35;

    this.chuteG.clear();

    const chuteW = 86;
    const funnelW = 120;

    // A. Thân ống mica đứng
    this.chuteG
      .roundRect(
        this.chuteX - chuteW / 2,
        this.chuteTopY + 20,
        chuteW,
        this.chuteBottomY - this.chuteTopY - 20,
        14
      )
      .fill({ color: WORLD_COLORS.mint, alpha: 0.35 })
      .stroke(strokeThick);

    // B. Miệng phễu đón quà mở rộng ở trên
    this.chuteG
      .moveTo(this.chuteX - funnelW / 2, this.chuteTopY)
      .lineTo(this.chuteX + funnelW / 2, this.chuteTopY)
      .lineTo(this.chuteX + chuteW / 2, this.chuteTopY + 26)
      .lineTo(this.chuteX - chuteW / 2, this.chuteTopY + 26)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Mép cao su bảo vệ miệng phễu
    this.chuteG
      .roundRect(this.chuteX - funnelW / 2 - 4, this.chuteTopY - 6, funnelW + 8, 10, 5)
      .fill(WORLD_COLORS.accentPink)
      .stroke(strokeThin);

    // C. Khay lấy quà bên dưới (Prize Dispenser Box)
    const boxW = 100;
    const boxH = 46;
    this.chuteG
      .roundRect(
        this.chuteX - boxW / 2,
        this.chuteBottomY - boxH + 16,
        boxW,
        boxH,
        12
      )
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Cánh cửa mica lật mở (Flap Door)
    this.chuteG
      .roundRect(
        this.chuteX - boxW / 2 + 8,
        this.chuteBottomY - boxH + 22,
        boxW - 16,
        boxH - 12,
        8
      )
      .fill({ color: WORLD_COLORS.mint, alpha: 0.55 })
      .stroke(strokeThin);

    // Nhãn "QUÀ" xinh xắn
    this.chuteG
      .circle(this.chuteX, this.chuteBottomY - 4, 9)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThin);
  }

  /**
   * Diễn hoạt đèn chớp LED trên bảng hiệu
   */
  public update(dt: number): void {
    this.ledPhase += dt * 0.15;
  }
}

/**
 * Quả cầu Capsule (Gashapon Ball) thưởng mở quà
 * Rơi từ ống xả quà ra khay lấy giải, bung nắp mở ra tên người trúng
 */
export class PrizeCapsuleActor extends Container {
  public ballRadius: number = 24;
  public topShell = new Graphics();
  public bottomShell = new Graphics();
  public sparkleG = new Graphics();
  public ticketG = new Graphics();
  public openProgress: number = 0; // 0 = đóng kín, 1 = bung mở hoàn toàn

  constructor(public primaryColor: number = WORLD_COLORS.accentPink) {
    super();

    this.addChild(this.bottomShell);
    this.addChild(this.ticketG);
    this.addChild(this.topShell);
    this.addChild(this.sparkleG);

    this.renderBall();
  }

  public setOpen(progress: number): void {
    this.openProgress = Math.max(0, Math.min(1, progress));
    this.renderBall();
  }

  private renderBall(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(90);
    const r = this.ballRadius;

    // Khoảng cách tách 2 nửa khi bung mở
    const separation = this.openProgress * 22;

    // NỬA DƯỚI: Màu kem trong suốt
    this.bottomShell.clear();
    this.bottomShell.y = separation * 0.6;
    this.bottomShell
      .arc(0, 0, r, 0, Math.PI)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Vành nối
    this.bottomShell
      .roundRect(-r - 2, -2, (r + 2) * 2, 6, 2)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // THẺ PHẦN THƯỞNG BẬT LÊN KHI MỞ
    this.ticketG.clear();
    if (this.openProgress > 0.05) {
      const ticketW = 32;
      const ticketH = 16 * this.openProgress;
      const ticketY = -separation * 0.45;
      this.ticketG
        .roundRect(-ticketW / 2, ticketY - ticketH, ticketW, ticketH, 3)
        .fill(WORLD_COLORS.bgCream)
        .stroke(StyleKit.getInnerStrokeOptions(60));
      // Ngôi sao vàng trên vé
      this.ticketG.circle(0, ticketY - ticketH * 0.5, 3).fill(WORLD_COLORS.butter);
    }

    // NỬA TRÊN: Màu pastel nổi bật (hồng đào / mint / tím lavender)
    this.topShell.clear();
    this.topShell.y = -separation;
    this.topShell.rotation = -this.openProgress * 0.45; // Hơi nghiêng nắp khi bật mở

    this.topShell
      .arc(0, 0, r, Math.PI, Math.PI * 2)
      .fill(this.primaryColor)
      .stroke(strokeThick);

    // Điểm bóng sáng phản chiếu
    this.topShell
      .circle(-r * 0.4, -r * 0.45, 4.5)
      .fill({ color: 0xffffff, alpha: 0.65 });

    // HẠT SAO Confetti khi bung mở
    this.sparkleG.clear();
    if (this.openProgress > 0.2) {
      const alpha = Math.sin(this.openProgress * Math.PI);
      const dist = 14 + this.openProgress * 28;

      const angles = [0, 0.78, 1.57, 2.35, 3.14, 3.92, 4.71, 5.49];
      angles.forEach((ang) => {
        const sx = Math.cos(ang) * dist;
        const sy = Math.sin(ang) * dist;
        this.sparkleG
          .circle(sx, sy, 3.5)
          .fill({ color: WORLD_COLORS.butter, alpha })
          .stroke(StyleKit.getInnerStrokeOptions(40, { alpha }));
      });
    }
  }
}
