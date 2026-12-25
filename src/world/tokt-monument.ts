import { Container, Graphics, Text } from 'pixi.js';
import { isTributeBannerActive } from './neu-backdrop';
import { createSyncedPixiText, createSyncedMathPixiText } from './style/font-sync';
import { store } from '../core/store';

export interface FloatingMathSymbol {
  container: Container;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  symbol: string;
}

/**
 * 4N-04: Hiệu Ứng Mừng 20/10 Lơ Lửng Gần Phần TOKT
 * Dải ruy-băng lụa "✿ MỪNG NGÀY 20/10 ✿", 8 hoa hồng pastel, trái tim & hộp quà bồng bềnh
 */
export class FloatingOct20CelebrationFX {
  public readonly container = new Container();
  private readonly ribbonGfx = new Graphics();
  private readonly floatingItems: Array<{
    node: Container;
    baseX: number;
    baseY: number;
    phase: number;
    speed: number;
  }> = [];
  private titleText: Text | null = null;

  public get celebrationTitleText(): Text | null {
    return this.titleText;
  }

  constructor() {
    this.container.label = 'FloatingOct20CelebrationFX';
    this.container.sortableChildren = true;
    this.container.zIndex = 65;
    this.buildFloating2010Elements();
  }

  private buildFloating2010Elements(): void {
    this.container.removeChildren();
    this.floatingItems.length = 0;

    // A. Dải Ruy-Băng Lụa Hồng Lơ Lửng Phía Trên Khu Vực TOKT (y = -118):
    const bannerCluster = new Container();
    bannerCluster.position.set(0, -118);

    const g = this.ribbonGfx;
    g.clear();
    // Hai đuôi ruy-băng lụa hồng đào (#FF8FAB) hai bên:
    g.moveTo(-118, 4)
      .lineTo(-142, -6)
      .lineTo(-134, 8)
      .lineTo(-144, 18)
      .lineTo(-114, 14)
      .closePath()
      .fill({ color: 0xFF8FAB })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

    g.moveTo(118, 4)
      .lineTo(142, -6)
      .lineTo(134, 8)
      .lineTo(144, 18)
      .lineTo(114, 14)
      .closePath()
      .fill({ color: 0xFF8FAB })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

    // Thân biển lụa uốn vòm mềm mại màu Kem Hồng (#FFF0EA) viền Hồng Cánh Sen (#F72585) + Mận (#6B3A5B):
    g.roundRect(-122, -16, 244, 32, 16)
      .fill({ color: 0xFFF0EA })
      .stroke({ color: 0x6B3A5B, width: 2.8 });
    g.roundRect(-118, -12, 236, 24, 12)
      .stroke({ color: 0xF72585, width: 1.8, alpha: 0.85 });

    // Vẽ 2 Bông Hoa 5 Cánh bằng Vector Graphics tại (-104, 0) và (+104, 0) (Thay cho ký tự Unicode ✿ gây lỗi font!):
    for (const flowerX of [-104, 104]) {
      for (let p = 0; p < 5; p++) {
        const angle = (p * Math.PI * 2) / 5 - Math.PI * 0.5;
        g.circle(flowerX + Math.cos(angle) * 4.2, Math.sin(angle) * 4.2, 3.6)
          .fill({ color: 0xFF8FAB })
          .stroke({ color: 0x6B3A5B, width: 1.4 });
      }
      g.circle(flowerX, 0, 2.8).fill({ color: 0xFFE082 }).stroke({ color: 0x6B3A5B, width: 1.2 });
    }
    bannerCluster.addChild(g);

    try {
      this.titleText = createSyncedPixiText('MỪNG NGÀY 20/10', {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.4,
        fill: 0xF72585,
        stroke: { color: 0xFFF7F2, width: 3.6, join: 'round' },
      });
      this.titleText.anchor.set(0.5, 0.5);
      this.titleText.position.set(0, -0.5);
      bannerCluster.addChild(this.titleText);
    } catch {
      // headless fallback
    }

    this.container.addChild(bannerCluster);
    this.floatingItems.push({
      node: bannerCluster,
      baseX: 0,
      baseY: -118,
      phase: 0,
      speed: 2.2,
    });

    // B. 8 Biểu Tượng Hoa Hồng, Trái Tim & Hộp Quà 20/10 Lơ Lửng Xung Quanh Phần TOKT:
    const decoSpots: Array<{ x: number; y: number; kind: 'rose' | 'heart' | 'gift' }> = [
      { x: -168, y: -88, kind: 'rose' },
      { x: -135, y: -52, kind: 'heart' },
      { x: -158, y: -22, kind: 'gift' },
      { x: -62,  y: -96, kind: 'heart' },
      { x: 62,   y: -96, kind: 'heart' },
      { x: 135,  y: -52, kind: 'heart' },
      { x: 168,  y: -88, kind: 'rose' },
      { x: 158,  y: -22, kind: 'gift' },
    ];

    decoSpots.forEach((spot, idx) => {
      const itemC = new Container();
      const ig = new Graphics();

      if (spot.kind === 'heart') {
        ig.moveTo(0, 5)
          .bezierCurveTo(-8, -1, -9, -7, -4, -7)
          .bezierCurveTo(-1.5, -7, 0, -4.5, 0, -3)
          .bezierCurveTo(0, -4.5, 1.5, -7, 4, -7)
          .bezierCurveTo(9, -7, 8, -1, 0, 5)
          .closePath()
          .fill({ color: idx % 2 === 0 ? 0xF72585 : 0xFF8FAB })
          .stroke({ color: 0x6B3A5B, width: 1.8 });
      } else if (spot.kind === 'rose') {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ig.circle(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 4.5)
            .fill({ color: 0xFFB3C6 })
            .stroke({ color: 0x6B3A5B, width: 1.5 });
        }
        ig.circle(0, 0, 3.5).fill({ color: 0xFFE082 });
      } else {
        // Hộp quà nhỏ 20/10 xinh xắn:
        ig.roundRect(-7, -6, 14, 12, 2.5)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });
        ig.moveTo(0, -6).lineTo(0, 6).moveTo(-7, 0).lineTo(7, 0)
          .stroke({ color: 0xF72585, width: 2.2 });
      }

      itemC.addChild(ig);
      itemC.position.set(spot.x, spot.y);
      this.container.addChild(itemC);
      this.floatingItems.push({
        node: itemC,
        baseX: spot.x,
        baseY: spot.y,
        phase: idx * 0.85,
        speed: 2.6 + (idx % 3) * 0.4,
      });
    });
  }

  public update(elapsedSec: number): void {
    if (!this.container.visible) return;
    for (let i = 0; i < this.floatingItems.length; i++) {
      const it = this.floatingItems[i]!;
      it.node.x = it.baseX + Math.sin(elapsedSec * 1.6 + it.phase) * (i === 0 ? 3.5 : 5.0);
      it.node.y = it.baseY + Math.cos(elapsedSec * it.speed + it.phase) * (i === 0 ? 4.5 : 6.0);
      it.node.rotation = Math.sin(elapsedSec * 2.0 + it.phase) * (i === 0 ? 0.03 : 0.14);
    }
  }

  public destroy(): void {
    this.container.destroy({ children: true });
  }
}

/**
 * 4L-01: Đài Biểu Tượng TOKT Kỷ Niệm Ngành Toán Kinh Tế NEU
 * - Màu sắc Pastel dịu mắt (Kem hồng #FFF0EA, Xanh mint #98E4D6, Hồng đào #FFB3C6, Lavender #D8B4E2)
 * - Xóa sạch banner chữ "TOÁN KINH TẾ • NEU" bên dưới
 * - Biểu tượng Hàm số từ Logo Khoa Toán Kinh Tế: 6 cột biểu đồ + Ký hiệu Tổng Sigma lớn (Σ) + Đường cong hàm số mũ vút lên
 * - Dàn đều 12 ký hiệu toán học đối xứng từ x = -195 đến +195 (không bị dồn cục về bên phải)
 */
export class TOKTMonumentController {
  public root: Container;
  public pedestalGfx: Graphics;
  public mathCurvesGfx: Graphics;
  public lettersContainer: Container;
  public letterOContainer: Container;
  public cracksGfx: Graphics;
  public dustGfx: Graphics;
  public floatingSymbolsContainer: Container;
  public symbols: FloatingMathSymbol[] = [];
  public oct20CelebrationFX: FloatingOct20CelebrationFX;

  public letterOBaseX: number = 0;
  public letterOBaseY: number = 0;
  public isLetterOAbducted: boolean = false;
  private animPhase: number = 0;
  private crackFadeTimer: number = 0;
  private impactTimerId: ReturnType<typeof setTimeout> | null = null;

  constructor(scale: number = 1) {
    this.root = new Container();
    this.root.label = 'TOKTSignatureMonument';
    this.root.sortableChildren = true;

    // 1. Vết nứt mặt đất & Khói bụi khi rơi (Nằm ở dưới cùng)
    this.cracksGfx = new Graphics();
    this.cracksGfx.label = 'toktCracksGfx';
    this.cracksGfx.zIndex = 5;

    this.dustGfx = new Graphics();
    this.dustGfx.label = 'toktDustGfx';
    this.dustGfx.zIndex = 6;
    this.root.addChild(this.cracksGfx, this.dustGfx);

    // 2. Bệ đá granite kem mảnh & Biểu tượng Hàm số Logo Khoa Toán Kinh Tế
    this.pedestalGfx = new Graphics();
    this.pedestalGfx.label = 'toktPedestalGfx';
    this.pedestalGfx.zIndex = 10;

    this.mathCurvesGfx = new Graphics();
    this.mathCurvesGfx.label = 'toktMathCurvesGfx';
    this.mathCurvesGfx.zIndex = 15;
    this.root.addChild(this.pedestalGfx, this.mathCurvesGfx);

    // 3. Khối chữ T O K T
    this.lettersContainer = new Container();
    this.lettersContainer.label = 'toktLettersContainer';
    this.lettersContainer.zIndex = 30;

    this.letterOContainer = new Container();
    this.letterOContainer.label = 'toktLetterOContainer';
    this.letterOContainer.zIndex = 32;

    this.root.addChild(this.lettersContainer);

    // 4. 12 Ký hiệu Toán học bay lơ lửng dàn đều hai bên
    this.floatingSymbolsContainer = new Container();
    this.floatingSymbolsContainer.label = 'toktFloatingSymbols';
    this.floatingSymbolsContainer.zIndex = 40;
    this.root.addChild(this.floatingSymbolsContainer);

    // 5. 4N-04: Hiệu ứng Mừng 20/10 lơ lửng quanh phần TOKT
    this.oct20CelebrationFX = new FloatingOct20CelebrationFX();
    this.oct20CelebrationFX.container.zIndex = 65;
    this.root.addChild(this.oct20CelebrationFX.container);

    this.buildMonument(scale);
  }

  private buildMonument(scale: number): void {
    const stroke3D = { color: 0x6B3A5B, width: 2.6 * scale, join: 'round' as const, cap: 'round' as const };
    const strokeThin = { color: 0x6B3A5B, width: 1.6 * scale, join: 'round' as const, cap: 'round' as const };

    const w = 240 * scale;

    // --- 1. BỆ ĐÁ MỎNG THANH THOÁT (XÓA BỎ HOÀN TOÀN BANNER VÀNG & CHỮ PHỤ) ---
    this.pedestalGfx.clear();
    // Bậc đế mỏng thanh nhã màu kem sương mai
    this.pedestalGfx
      .roundRect(-w * 0.52, 0, w * 1.04, 10 * scale, 3 * scale)
      .fill({ color: 0xEBE2D8 })
      .stroke(stroke3D);

    this.pedestalGfx
      .roundRect(-w * 0.46, -10 * scale, w * 0.92, 10 * scale, 4 * scale)
      .fill({ color: 0xFFF0EA })
      .stroke(stroke3D);

    // Điểm nhấn trái tim hồng phấn dịu ở 2 bên bệ đá
    const drawHeart = (x: number, y: number, s: number) => {
      this.pedestalGfx
        .circle(x - 2.5 * s, y - 2 * s, 2.5 * s)
        .circle(x + 2.5 * s, y - 2 * s, 2.5 * s)
        .poly([
          x - 5 * s, y - 1 * s,
          x, y + 5.5 * s,
          x + 5 * s, y - 1 * s,
        ])
        .fill({ color: 0xFF8FAB });
    };
    drawHeart(-w * 0.40, -5 * scale, 0.9 * scale);
    drawHeart(w * 0.40, -5 * scale, 0.9 * scale);

    // --- 2. BIỂU TƯỢNG HÀM SỐ & LOGO KHOA TOÁN KINH TẾ (Ảnh 1: 6 Cột Bar Chart + Sigma Σ + Hàm Mũ) ---
    this.mathCurvesGfx.clear();

    // A. 6 Cột Biểu Đồ Tăng Trưởng (Bar Chart) màu xanh bạc hà dịu (#98E4D6)
    const barHeights = [14, 22, 32, 46, 64, 86].map((v) => v * scale);
    const barWidth = 14 * scale;
    const barGap = 4 * scale;
    const startBarX = -54 * scale;

    barHeights.forEach((bh, idx) => {
      const bx = startBarX + idx * (barWidth + barGap);
      const by = -10 * scale - bh;
      this.mathCurvesGfx
        .roundRect(bx, by, barWidth, bh, 2.5 * scale)
        .fill({ color: 0x98E4D6, alpha: 0.46 })
        .stroke(strokeThin);
    });

    // B. Ký hiệu Tổng Sigma lớn (Σ) cách điệu màu xanh pastel dịu ở trung tâm phía sau
    this.mathCurvesGfx
      .moveTo(22 * scale, -88 * scale)
      .lineTo(-42 * scale, -88 * scale)
      .lineTo(-10 * scale, -52 * scale)
      .lineTo(-42 * scale, -16 * scale)
      .lineTo(24 * scale, -16 * scale)
      .stroke({ color: 0x6B3A5B, width: 7.0 * scale, cap: 'round', join: 'round', alpha: 0.35 });

    this.mathCurvesGfx
      .moveTo(20 * scale, -88 * scale)
      .lineTo(-44 * scale, -88 * scale)
      .lineTo(-12 * scale, -52 * scale)
      .lineTo(-44 * scale, -16 * scale)
      .lineTo(22 * scale, -16 * scale)
      .stroke({ color: 0x72C3DC, width: 4.5 * scale, cap: 'round', join: 'round', alpha: 0.85 });

    // C. Đường Cong Hàm Số Tăng Trưởng Mũ f(x) = a*e^(kx) màu hồng san hô dịu (#FF758F) vút lên đỉnh cột thứ 6
    this.mathCurvesGfx
      .moveTo(-62 * scale, -18 * scale)
      .bezierCurveTo(-18 * scale, -22 * scale, 16 * scale, -42 * scale, 48 * scale, -96 * scale)
      .stroke({ color: 0xFF758F, width: 3.8 * scale, cap: 'round' });

    // Mũi tên nhỏ ở đỉnh đường cong hàm số
    this.mathCurvesGfx
      .moveTo(42 * scale, -91 * scale)
      .lineTo(48 * scale, -97 * scale)
      .lineTo(52 * scale, -89 * scale)
      .stroke({ color: 0xFF758F, width: 2.8 * scale, cap: 'round', join: 'round' });

    // --- 3. KHỐI CHỮ 3D "T O K T" TÔNG MÀU PASTEL DỊU MẮT (0 DÙNG MÀU VÀNG!) ---
    this.lettersContainer.removeChildren();
    this.letterOContainer.removeChildren();

    const drawExtrudedRect = (
      g: Graphics,
      x: number,
      y: number,
      widthR: number,
      heightR: number,
      frontColor: number,
      sideColor: number
    ) => {
      // Khối 3D đổ bóng phía sau
      g.roundRect(x + 3.5 * scale, y + 3.5 * scale, widthR, heightR, 3.5 * scale)
        .fill({ color: sideColor })
        .stroke(stroke3D);
      // Mặt chữ chính phía trước
      g.roundRect(x, y, widthR, heightR, 3.5 * scale)
        .fill({ color: frontColor })
        .stroke(stroke3D);
    };

    // 1. Chữ T đầu tiên (dịch nhẹ sang trái để nhường không gian cho chữ O to hơn):
    const letterT1 = new Graphics();
    drawExtrudedRect(letterT1, -96 * scale, -62 * scale, 32 * scale, 10 * scale, 0xFFF0EA, 0xFFB3C6);
    drawExtrudedRect(letterT1, -85 * scale, -54 * scale, 10 * scale, 38 * scale, 0xFFF0EA, 0xFFB3C6);

    // 2. Chữ O ở giữa — PHÓNG TO BÁN KÍNH NGOÀI LÊN 24.5px (Đường kính 49px, có optical overshoot chuẩn Typography!):
    this.letterOBaseX = -23 * scale;
    this.letterOBaseY = -39 * scale;
    this.letterOContainer.position.set(this.letterOBaseX, this.letterOBaseY);

    const letterOGfx = new Graphics();
    const outerR = 24.5 * scale; // To hơn rõ rệt so với 20px cũ
    const innerR = 10.5 * scale;

    // Khối 3D bóng đổ chữ O màu Tím Lavender dịu (#D8B4E2)
    letterOGfx
      .circle(4 * scale, 4 * scale, outerR)
      .fill({ color: 0xD8B4E2 })
      .stroke(stroke3D);
    // Vành ngoài chữ O màu Xanh Mint kem dịu (#E8F8F5)
    letterOGfx
      .circle(0, 0, outerR)
      .fill({ color: 0xE8F8F5 })
      .stroke(stroke3D);
    // Lòng trong chữ O màu Kem hồng (#FFE5EC)
    letterOGfx
      .circle(0, 0, innerR)
      .fill({ color: 0xFFE5EC })
      .stroke(stroke3D);
    // Trái tim nhỏ hồng phấn dịu ở tâm chữ O (phóng to 1.25x tương ứng)
    letterOGfx
      .moveTo(0, 4.5 * scale)
      .bezierCurveTo(-6.2 * scale, -0.6 * scale, -6.8 * scale, -5.6 * scale, -3.1 * scale, -5.6 * scale)
      .bezierCurveTo(-1.2 * scale, -5.6 * scale, 0, -3.8 * scale, 0, -2.5 * scale)
      .bezierCurveTo(0, -3.8 * scale, 1.2 * scale, -5.6 * scale, 3.1 * scale, -5.6 * scale)
      .bezierCurveTo(6.8 * scale, -5.6 * scale, 6.2 * scale, -0.6 * scale, 0, 4.5 * scale)
      .fill({ color: 0xFF8FAB });

    this.letterOContainer.addChild(letterOGfx);

    // 3. Chữ K chuẩn Hình Học Khối 3D Varsity Block (dịch từ +15px):
    const letterK = new Graphics();

    const drawLetterKShape = (
      g: Graphics,
      ox: number,
      oy: number,
      fillColor: number
    ) => {
      // 1. Cột đứng của chữ K (bo góc 3.5px):
      g.roundRect(15 * scale + ox, -62 * scale + oy, 10.5 * scale, 46 * scale, 3.5 * scale)
        .fill({ color: fillColor })
        .stroke(stroke3D);

      // 2. Nhánh chéo trên + Nhánh chéo dưới hợp thành hình cánh chữ K cân đối tuyệt đối:
      g.moveTo(23.5 * scale + ox, -42 * scale + oy)
        // Cạnh trên của nhánh chéo trên vươn lên (39.5, -62):
        .lineTo(39.5 * scale + ox, -62 * scale + oy)
        .lineTo(48.5 * scale + ox, -62 * scale + oy)
        .lineTo(48.5 * scale + ox, -57 * scale + oy)
        // Cạnh dưới của nhánh chéo trên thu về điểm thắt eo (32.5, -39):
        .lineTo(32.5 * scale + ox, -39 * scale + oy)
        // Cạnh trên của nhánh chéo dưới phóng xuống chân phải (49, -16):
        .lineTo(49.0 * scale + ox, -19 * scale + oy)
        .lineTo(49.0 * scale + ox, -16 * scale + oy)
        .lineTo(39.5 * scale + ox, -16 * scale + oy)
        // Cạnh dưới của nhánh chéo dưới nối êm về cột đứng tại (23.5, -34):
        .lineTo(23.5 * scale + ox, -34 * scale + oy)
        .closePath()
        .fill({ color: fillColor })
        .stroke(stroke3D);

      // 3. Phủ nhẹ lòng cột đứng để xóa đường kẻ ngăn cách giữa cột đứng và 2 nhánh chéo:
      g.roundRect(16.2 * scale + ox, -60.5 * scale + oy, 8.8 * scale, 43 * scale, 2.5 * scale)
        .fill({ color: fillColor });
    };

    // Bước 1: Vẽ khối 3D đổ bóng phía sau (dịch +4, +4) màu Tím Lavender dịu (0xD8B4E2):
    drawLetterKShape(letterK, 4 * scale, 4 * scale, 0xD8B4E2);

    // Bước 2: Vẽ mặt chữ chính phía trước (ox = 0, oy = 0) màu Kem Hồng Sương Mai (0xFFF0EA):
    drawLetterKShape(letterK, 0, 0, 0xFFF0EA);

    // 4. Chữ T cuối (dịch sang phải từ x = +64):
    const letterT2 = new Graphics();
    drawExtrudedRect(letterT2, 64 * scale, -62 * scale, 32 * scale, 10 * scale, 0xFFF0EA, 0x98E4D6);
    drawExtrudedRect(letterT2, 75 * scale, -54 * scale, 10 * scale, 38 * scale, 0xFFF0EA, 0x98E4D6);

    this.lettersContainer.addChild(letterT1, letterK, letterT2);
    this.root.addChild(this.letterOContainer);

    // --- 4. DÀN ĐỀU 12 KÝ HIỆU TOÁN HỌC & HÀM SỐ XUNG QUANH (x = -195 .. +195) ---
    this.floatingSymbolsContainer.removeChildren();
    this.symbols = [];

    const symbols = ['∑', '∫', 'f(x)', 'π', '∞', '∂', 'Δ', '√', 'eˣ', 'λ', 'μ', 'σ'];
    const colors = [0x98E4D6, 0xFFB3C6, 0xD8B4E2, 0xFF8FAB, 0x72C3DC, 0xFFC2D1];

    const total = symbols.length;
    const spanX = 390 * scale; // Trải rộng 390px từ -195 đến +195

    for (let i = 0; i < total; i++) {
      const ratio = i / (total - 1); // 0.0 -> 1.0 dàn đều đối xứng
      const baseX = Math.round(-spanX * 0.5 + ratio * spanX);
      const archY = Math.round(-76 * scale - Math.sin(ratio * Math.PI) * 28 * scale + (i % 2 === 0 ? -8 : 8) * scale);

      const symContainer = new Container();
      try {
        const txt = createSyncedMathPixiText(
          symbols[i]!,
          Math.round(15 * scale),
          colors[i % colors.length]!,
          0x6B3A5B
        );
        txt.anchor.set(0.5, 0.5);
        symContainer.addChild(txt);
      } catch {
        // Fallback headless
      }

      symContainer.position.set(baseX, archY);
      this.floatingSymbolsContainer.addChild(symContainer);

      this.symbols.push({
        container: symContainer,
        baseX,
        baseY: archY,
        phase: i * 0.65,
        speed: 1.2 + (i % 3) * 0.35,
        symbol: symbols[i]!,
      });
    }
  }

  /**
   * Kéo chữ "O" bay lên trời khi UFO chiếu tia hút
   */
  public liftLetterO(targetY: number, progress: number): void {
    this.isLetterOAbducted = true;
    const p = Math.max(0, Math.min(1, progress));
    const wobble = Math.sin(p * 25) * 4;
    this.letterOContainer.x = this.letterOBaseX + wobble;
    this.letterOContainer.y = this.letterOBaseY + (targetY - this.letterOBaseY) * p;
    this.letterOContainer.rotation = wobble * 0.05;
  }

  /**
   * Đặt lại chữ "O" về vị trí cũ
   */
  public resetLetterO(): void {
    this.isLetterOAbducted = false;
    this.letterOContainer.position.set(this.letterOBaseX, this.letterOBaseY);
    this.letterOContainer.rotation = 0;
  }

  /**
   * AUDIT-29: Khôi phục đầy đủ chữ "O" và xóa vết nứt/bụi khi kết thúc hoặc abort lượt bốc
   */
  public reset(): void {
    if (this.impactTimerId !== null) {
      clearTimeout(this.impactTimerId);
      this.impactTimerId = null;
    }
    this.resetLetterO();
    this.crackFadeTimer = 0;
    this.cracksGfx.clear();
    this.dustGfx.clear();
  }

  /**
   * Chữ "O" rơi thẳng xuống mặt đất nứt toác & bụi mù
   */
  public triggerGroundImpactCracks(onDone?: () => void): void {
    this.resetLetterO();
    this.crackFadeTimer = 1.0;

    this.cracksGfx.clear();
    const bx = this.letterOBaseX;
    const by = 0; // Mặt đất

    // Vết nứt zíc-zắc đâm tỏa ra từ tâm điểm rơi
    this.cracksGfx
      .moveTo(bx, by)
      .lineTo(bx - 12, by + 4)
      .lineTo(bx - 26, by + 2)
      .lineTo(bx - 44, by + 8)
      .moveTo(bx, by)
      .lineTo(bx + 16, by + 5)
      .lineTo(bx + 32, by + 3)
      .lineTo(bx + 52, by + 7)
      .moveTo(bx, by)
      .lineTo(bx - 6, by + 12)
      .lineTo(bx - 18, by + 18)
      .moveTo(bx, by)
      .lineTo(bx + 8, by + 14)
      .lineTo(bx + 24, by + 20)
      .stroke({ color: 0x562B46, width: 2.5, join: 'round' });

    // Khói bụi bung tỏa hình tròn
    this.dustGfx.clear();
    const dustCircles = [
      { x: bx - 32, y: by + 6, r: 12 },
      { x: bx - 16, y: by + 2, r: 16 },
      { x: bx + 18, y: by + 3, r: 15 },
      { x: bx + 36, y: by + 7, r: 11 },
    ];
    for (const d of dustCircles) {
      this.dustGfx
        .circle(d.x, d.y, d.r)
        .fill({ color: 0xEBE2D8, alpha: 0.75 });
    }

    if (this.impactTimerId !== null) {
      clearTimeout(this.impactTimerId);
      this.impactTimerId = null;
    }
    if (onDone) {
      this.impactTimerId = setTimeout(() => {
        this.impactTimerId = null;
        onDone();
      }, 1200);
    }
  }

  public update(delta: number): void {
    // 4R-06: Không tốn CPU tính toán sin/cos cho 12 Text khi Đài TOKT đang ẩn (!config.toktMode)
    if (!this.root.visible) return;

    const dt = delta * 0.05;
    this.animPhase += dt;

    // 4Y-04: Cụm ruy-băng và hoa/trái tim/hộp quà mừng 20/10 CHỈ hiển thị khi cả toktMode === true VÀ tributeBanner === true
    if (this.oct20CelebrationFX) {
      const isTokt = typeof store !== 'undefined' ? Boolean(store.getState()?.config?.toktMode) : true;
      const is2010 = isTributeBannerActive();
      const shouldShow2010 = Boolean(isTokt && is2010);
      this.oct20CelebrationFX.container.visible = shouldShow2010;
      if (shouldShow2010) {
        this.oct20CelebrationFX.update(this.animPhase);
      }
    }

    // Hiệu ứng bồng bềnh của các ký hiệu Toán học
    for (const sym of this.symbols) {
      sym.phase += dt * sym.speed;
      const bobY = Math.sin(sym.phase) * 5;
      const swayX = Math.cos(sym.phase * 0.8) * 3.5;
      sym.container.position.set(sym.baseX + swayX, sym.baseY + bobY);
      sym.container.rotation = Math.sin(sym.phase * 0.7) * 0.1;
    }

    // Nhún nhảy nhẹ chữ O khi ở trạng thái idle
    if (!this.isLetterOAbducted) {
      this.letterOContainer.x = this.letterOBaseX;
      this.letterOContainer.y = this.letterOBaseY + Math.sin(this.animPhase * 2.2) * 2.0;
    }

    // Làm mờ dần vết nứt đất và bụi
    if (this.crackFadeTimer > 0) {
      this.crackFadeTimer -= dt * 0.4;
      if (this.crackFadeTimer <= 0) {
        this.crackFadeTimer = 0;
        this.cracksGfx.clear();
        this.dustGfx.clear();
      } else {
        this.cracksGfx.alpha = this.crackFadeTimer;
        this.dustGfx.alpha = this.crackFadeTimer * 0.8;
      }
    }
  }

  /**
   * 4R-06: Alias cập nhật idle với kiểm tra hiển thị để tối ưu hóa hiệu năng
   */
  public updateIdle(elapsedSec: number): void {
    if (!this.root.visible) return;
    this.update(elapsedSec);
  }

  /**
   * 4R-06: Thu hồi sạch sẽ toàn bộ đối tượng đồ họa và text của Đài Biểu Tượng TOKT
   */
  public destroy(): void {
    if (this.impactTimerId !== null) {
      clearTimeout(this.impactTimerId);
      this.impactTimerId = null;
    }
    if (this.oct20CelebrationFX) {
      this.oct20CelebrationFX.destroy();
    }
    this.symbols = [];
    this.root.destroy({ children: true });
  }
}

export function createTOKTSignatureMonument(scale: number = 1): TOKTMonumentController {
  return new TOKTMonumentController(scale);
}
export const createTOKTMonument = createTOKTSignatureMonument;
export type TOKTMonument = TOKTMonumentController;
export const TOKTSignatureMonument = TOKTMonumentController;
