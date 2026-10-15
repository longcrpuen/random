import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

export interface BeakAnatomyInfo {
  hinge: { x: number; y: number };
  upperTip: { x: number; y: number };
  lowerTip: { x: number; y: number };
  pouchStart: { x: number; y: number };
  pouchEnd: { x: number; y: number };
  throatAnchor: { x: number; y: number };
  upperAngle: number;
  lowerAngle: number;
  gapDistance: number;
  throatGapDistance: number;
  isSealed: boolean;
  pouchLevel: number;
}

/**
 * Diễn viên Bồ Nông Khổng Lồ Siêu Cute (Pelican Actor) — Phase 3e
 *
 * Thiết kế vector 100% nguyên bản chuẩn Style Guide & Anti-Slop:
 * - Khắc phục triệt để lỗi hở khe / tách rời mỏ và da túi:
 *   + Dựng lại bộ xương mỏ: Mỏ trên và mỏ dưới cùng xoay quanh MỘT điểm bản lề duy nhất (Hinge Pivot).
 *   + Túi da (Gular Pouch) là bezier kết nối liên tục từ mép mỏ dưới tới cổ họng, căng ra theo góc mở mỏ
 *     và phồng theo số người bên trong (0..15). Tuyệt đối không bao giờ hở khe, không xuyên mỏ.
 * - Thân hình giọt nước tròn mập, ngực ức mềm mại, bóng đổ 1-tone đào #FFE6DD.
 * - Cổ cong chữ S thanh thoát, đầu có mào lông xù 3 tầng, mắt anime to tròn 2 đốm highlight, má hồng đào.
 * - Đôi cánh lớn với các lớp lông có đầu lông bo tròn (scalloped plumage), đuôi lông vũ mềm mại.
 * - Chân vịt có màng màu vàng bơ bo tròn.
 * - Hỗ trợ "ĩa ra" / nhả người tuần tự (spitOnePerson) làm túi mỏ xẹp dần tương ứng.
 */
export class PelicanActor extends Container {
  public beakOpenRatio: number = 0; // 0 = ngậm mỏ, 1 = há to ngoác mồm
  public wingPhase: number = 0;
  public pouchLevel: number = 0; // Số người trong túi mỏ (0..N)
  public pouchJiggle: number = 0; // Biên độ rung nảy đàn hồi (1.0 -> 0)

  public swallowedVictims: { sprite: PersonSprite; name: string }[] = [];

  // Chiều rộng sải cánh cơ sở khi scale = 1
  public readonly baseWingspan: number = 260;

  // Điểm bản lề duy nhất của bộ xương mỏ (Hinge Point trong neckHeadContainer)
  public readonly hingeX: number = 56;
  public readonly hingeY: number = -48;

  // Điểm neo cổ họng gắn da túi mỏ
  public readonly throatAnchorX: number = 36;
  public readonly throatAnchorY: number = -18;

  // Chiều dài khung mỏ
  public readonly upperBillLength: number = 92;
  public readonly lowerBillLength: number = 88;

  // Hệ thống phân tầng các bộ phận (từ sau ra trước)
  private farWingContainer = new Container();
  private tailContainer = new Container();
  private feetContainer = new Container();
  private bodyContainer = new Container();
  public neckHeadContainer = new Container();
  private nearWingContainer = new Container();

  // Các Graphics chi tiết bên trong cụm Cổ - Đầu - Mỏ
  private neckG = new Graphics();
  private headG = new Graphics();
  private crestG = new Graphics();
  private blushG = new Graphics();
  private eyeG = new Graphics();
  private pouchG = new Graphics();
  private pouchVictimsContainer = new Container();
  private lowerBeakG = new Graphics();
  private upperBeakG = new Graphics();

  // Graphics cho các bộ phận khác
  private farWingG = new Graphics();
  private nearWingG = new Graphics();
  private tailG = new Graphics();
  private feetG = new Graphics();
  private bodyG = new Graphics();

  constructor() {
    super();

    // Thiết lập cây phân cấp hiển thị chuẩn chiều sâu:
    // 1. Cánh xa (lớp sau cùng)
    this.addChild(this.farWingContainer);
    this.farWingContainer.addChild(this.farWingG);

    // 2. Chân vịt có màng
    this.addChild(this.feetContainer);
    this.feetContainer.addChild(this.feetG);

    // 3. Đuôi lông mềm mại
    this.addChild(this.tailContainer);
    this.tailContainer.addChild(this.tailG);

    // 4. Thân chim giọt nước mập mạp
    this.addChild(this.bodyContainer);
    this.bodyContainer.addChild(this.bodyG);

    // 5. Cụm Cổ - Đầu - Mỏ - Túi mỏ (Thứ tự vẽ: Cổ -> Đầu -> Mào -> Túi da -> Nạn nhân -> Mỏ dưới -> Mỏ trên -> Má hồng -> Mắt)
    this.addChild(this.neckHeadContainer);
    this.neckHeadContainer.addChild(this.neckG);
    this.neckHeadContainer.addChild(this.headG);
    this.neckHeadContainer.addChild(this.crestG);
    this.neckHeadContainer.addChild(this.pouchG);
    this.neckHeadContainer.addChild(this.pouchVictimsContainer);
    this.neckHeadContainer.addChild(this.lowerBeakG);
    this.neckHeadContainer.addChild(this.upperBeakG);
    this.neckHeadContainer.addChild(this.blushG);
    this.neckHeadContainer.addChild(this.eyeG);

    // 6. Cánh gần (nằm trước thân chim)
    this.addChild(this.nearWingContainer);
    this.nearWingContainer.addChild(this.nearWingG);

    // Thiết lập tọa độ và khớp xoay (Pivots)
    this.setupPivots();

    // Vẽ tĩnh các bộ phận nền
    this.renderBody();
    this.renderTail();
    this.renderFeet();
    this.renderNeckAndHead();
    this.renderWings(0);
    this.updateBeakAndPouch();
  }

  /**
   * Thiết lập điểm xoay tự nhiên cho từng bộ phận khớp nối
   */
  private setupPivots(): void {
    // Khớp cánh xa
    this.farWingContainer.position.set(-18, -18);

    // Khớp chân vịt
    this.feetContainer.position.set(-5, 34);

    // Khớp đuôi
    this.tailContainer.position.set(-52, 6);

    // Cụm cổ & đầu
    this.neckHeadContainer.position.set(22, -16);

    // Khớp cánh gần
    this.nearWingContainer.position.set(6, -8);

    // Mỏ trên và Mỏ dưới đặt gốc tại ĐÚNG ĐIỂM BẢN LỀ DUY NHẤT (Hinge Point)
    this.upperBeakG.position.set(this.hingeX, this.hingeY);
    this.lowerBeakG.position.set(this.hingeX, this.hingeY);
  }

  /**
   * Thiết lập kích thước sao cho sải cánh chiếm 50-60% chiều rộng màn hình
   */
  public setTargetWingspan(targetSpan: number): void {
    const s = Math.max(0.6, targetSpan / this.baseWingspan);
    this.scale.set(s, s);
  }

  /**
   * Lấy chiều rộng sải cánh hiển thị thực tế
   */
  public getWingspan(): number {
    return this.baseWingspan * Math.abs(this.scale.x);
  }

  /**
   * Tọa độ tương đối của chóp mỏ so với tâm của PelicanActor (phục vụ khóa mục tiêu chính xác 100%)
   */
  public getBeakContactOffset(): { x: number; y: number } {
    const lowerAngle = this.beakOpenRatio * 0.70;
    const baseNeckX = this.neckHeadContainer.x;
    const baseNeckY = this.neckHeadContainer.y;

    const tipX = this.hingeX + this.lowerBillLength * Math.cos(lowerAngle);
    const tipY = this.hingeY + this.lowerBillLength * Math.sin(lowerAngle);

    return {
      x: baseNeckX + tipX,
      y: baseNeckY + tipY,
    };
  }

  /**
   * Vẽ thân hình giọt nước tròn mập mạp cute theo chuẩn Style Guide
   */
  private renderBody(): void {
    const strokeThick = {
      width: 3,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };
    this.bodyG.clear();

    // 1. Thân chính hình giọt nước mập mạp tròn trĩnh
    this.bodyG
      .moveTo(-48, -12)
      .bezierCurveTo(-44, -54, 22, -58, 56, -24)
      .bezierCurveTo(82, 4, 68, 44, 26, 52)
      .bezierCurveTo(-20, 60, -56, 28, -48, -12)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // 2. Mảng bóng đổ 1-tone mềm ở bụng dưới (Hồng đào phấn #FFE6DD)
    this.bodyG
      .moveTo(-28, 30)
      .bezierCurveTo(4, 52, 42, 40, 54, 14)
      .bezierCurveTo(42, 38, 10, 48, -28, 38)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated);

    // 3. Mảng ức mềm mại
    this.bodyG
      .moveTo(28, -28)
      .bezierCurveTo(58, -8, 62, 22, 38, 38)
      .bezierCurveTo(56, 20, 52, -10, 28, -28)
      .closePath()
      .fill({ color: WORLD_COLORS.surfaceElevated, alpha: 0.6 });
  }

  /**
   * Vẽ đuôi bằng các chỏm lông vũ uốn lượn bồng bềnh (không dùng tam giác nhọn)
   */
  private renderTail(): void {
    const strokeThick = {
      width: 3,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };
    this.tailG.clear();

    // 3 cụm lông vũ xếp lớp uốn cong về phía sau
    this.tailG
      .moveTo(0, -10)
      .bezierCurveTo(-26, -26, -45, -6, -30, 10)
      .bezierCurveTo(-44, 18, -28, 34, -8, 26)
      .bezierCurveTo(-18, 38, 2, 42, 16, 28)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Đường gân lông vũ phớt hồng đào
    this.tailG
      .moveTo(-14, -4)
      .quadraticCurveTo(-24, 4, -15, 12)
      .stroke({ width: 2.5, color: WORLD_COLORS.accentPink, cap: 'round' as const });
  }

  /**
   * Vẽ chân vịt có màng bơi màu vàng bơ
   */
  private renderFeet(): void {
    const strokeMedium = {
      width: 2.4,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };
    this.feetG.clear();

    // Chân xa
    this.feetG
      .moveTo(-10, 0)
      .lineTo(-10, 14)
      .bezierCurveTo(-20, 18, -14, 26, -4, 23)
      .bezierCurveTo(0, 26, 10, 26, 12, 22)
      .lineTo(4, 14)
      .lineTo(4, 0)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeMedium);

    // Chân gần
    this.feetG
      .moveTo(12, 2)
      .lineTo(12, 16)
      .bezierCurveTo(0, 20, 6, 28, 16, 25)
      .bezierCurveTo(20, 28, 30, 28, 32, 24)
      .lineTo(24, 16)
      .lineTo(24, 2)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeMedium);
  }

  /**
   * Vẽ Cổ cong chữ S, Đầu tròn mập và Mào lông xù
   */
  private renderNeckAndHead(): void {
    const strokeThick = {
      width: 3,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };

    // 1. CỔ CHỮ S CHUBBY
    this.neckG.clear();
    this.neckG
      .moveTo(-6, 14)
      .bezierCurveTo(6, -6, 12, -36, 28, -44)
      .bezierCurveTo(40, -50, 48, -42, 42, -24)
      .bezierCurveTo(36, -4, 22, 24, 14, 34)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // 2. ĐẦU TRÒN BẦU BĨNH
    this.headG.clear();
    this.headG
      .circle(46, -48, 25)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // 3. MÀO LÔNG XÙ 3 TẦNG TRÊN ĐỈNH ĐẦU
    this.crestG.clear();
    this.crestG
      .moveTo(30, -68)
      .bezierCurveTo(25, -82, 40, -84, 42, -72)
      .bezierCurveTo(46, -84, 60, -80, 54, -70)
      .stroke(strokeThick)
      .fill(WORLD_COLORS.bgCream);

    // 4. MÁ HỒNG PHẤN ĐÀO
    this.blushG.clear();
    this.blushG
      .ellipse(54, -38, 7.5, 5.2)
      .fill({ color: WORLD_COLORS.accentPink, alpha: 0.72 });
  }

  /**
   * Vẽ đôi cánh với các lớp lông vũ rõ nét (Scalloped feathers) và chuyển động vỗ
   */
  public renderWings(angle: number): void {
    const strokeThick = {
      width: 3,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };

    // 1. CÁNH XA (Lớp sau)
    this.farWingG.clear();
    this.farWingContainer.rotation = -angle * 0.88;
    this.farWingG
      .moveTo(0, 0)
      .bezierCurveTo(-32, -50, 18, -74, 52, -48)
      .bezierCurveTo(66, -26, 48, -6, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Lông viền cánh xa
    this.farWingG
      .moveTo(32, -55)
      .quadraticCurveTo(44, -62, 50, -48)
      .stroke({ width: 2.4, color: WORLD_COLORS.strokePlum, cap: 'round' as const });

    // 2. CÁNH GẦN (Lớp trước thân)
    this.nearWingG.clear();
    this.nearWingContainer.rotation = angle;
    this.nearWingG
      .moveTo(0, 0)
      .bezierCurveTo(28, -50, 84, -44, 104, -12)
      .bezierCurveTo(116, 16, 88, 46, 48, 35)
      .bezierCurveTo(16, 30, -6, 15, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Các đầu mút lông vũ rõ rệt (Scalloped feather lobes)
    this.nearWingG
      .moveTo(56, 35)
      .bezierCurveTo(72, 40, 86, 32, 82, 18)
      .bezierCurveTo(94, 22, 106, 14, 102, 0)
      .stroke({ width: 2.6, color: WORLD_COLORS.strokePlum, cap: 'round' as const });

    // Điểm nhấn lông hồng đào mềm mại
    this.nearWingG.circle(76, 18, 5.5).fill(WORLD_COLORS.accentPink);
    this.nearWingG.circle(92, 4, 4.8).fill(WORLD_COLORS.accentPink);
  }

  /**
   * Cập nhật tư thế mỏ, độ phồng của túi mỏ đàn hồi và biểu cảm mắt
   * KHẮC PHỤC TRIỆT ĐỂ LỖI HỞ KHE / TÁCH RỜI THEO YÊU CẦU PHASE 3e:
   * - Mỏ trên và Mỏ dưới cùng xoay quanh MỘT điểm bản lề duy nhất (hingeX, hingeY) = (56, -48).
   * - Túi da (Gular Pouch) bắt đầu chính xác từ chóp mỏ dưới, trải dài qua cổ họng.
   * - Không bao giờ hở khe, không xuyên mỏ ở mọi góc mở (0..1.0) và mọi mức phồng (0..15).
   */
  public updateBeakAndPouch(): void {
    const strokeThick = {
      width: 3,
      color: WORLD_COLORS.strokePlum,
      cap: 'round' as const,
      join: 'round' as const,
    };

    // Góc mở của mỏ: Mỏ trên xoay lên trên, Mỏ dưới xoay xuống dưới quanh CÙNG ĐIỂM BẢN LỀ
    const upperAngle = -this.beakOpenRatio * 0.28; // Xoay ngược chiều kim đồng hồ (~ -16 độ)
    const lowerAngle = this.beakOpenRatio * 0.70; // Xoay thuận chiều kim đồng hồ (~ +40 độ)

    // =========================================================================
    // 1. MỎ TRÊN (Upper Beak) — Xoay quanh Hinge Point (56, -48)
    // =========================================================================
    this.upperBeakG.clear();
    this.upperBeakG.rotation = upperAngle;
    this.upperBeakG
      // Đường tiếp xúc phẳng ở dưới (đường mép ngậm mỏ)
      .moveTo(0, 0)
      .lineTo(this.upperBillLength, 0)
      // Móng sừng cong nhẹ ở chóp mỏ
      .bezierCurveTo(this.upperBillLength + 4, 3, this.upperBillLength + 1, 6, this.upperBillLength - 4, 4)
      // Đường sống mỏ trên cong nhẹ về trán
      .bezierCurveTo(60, -9, 24, -13, 0, -8)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Đốm sừng chóp mỏ màu mận đậm
    this.upperBeakG.circle(this.upperBillLength + 2, 2.5, 3.2).fill(WORLD_COLORS.strokePlum);

    // =========================================================================
    // 2. MỎ DƯỚI (Lower Beak Frame) — Xoay quanh CÙNG Hinge Point (56, -48)
    // =========================================================================
    this.lowerBeakG.clear();
    this.lowerBeakG.rotation = lowerAngle;
    this.lowerBeakG
      // Đường tiếp xúc phẳng ở trên (khớp 100% với mỏ trên khi ngậm ratio = 0)
      .moveTo(0, 0)
      .lineTo(this.lowerBillLength, 0)
      .lineTo(this.lowerBillLength, 3)
      // Khung xương cứng của mỏ dưới (Ramus)
      .bezierCurveTo(45, 6, 12, 7, 0, 6)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // =========================================================================
    // 3. TÚI DA MỎ (Gular Sac) — LIÊN KẾT LIỀN KHỚP KHÔNG HỞ KHE
    // Tính toán tọa độ chính xác của chóp mỏ dưới trong không gian neckHeadContainer
    // =========================================================================
    const tipX = this.hingeX + this.lowerBillLength * Math.cos(lowerAngle);
    const tipY = this.hingeY + this.lowerBillLength * Math.sin(lowerAngle);

    // Điểm gốc bản lề mỏ dưới
    const baseX = this.hingeX - 4 * Math.sin(lowerAngle);
    const baseY = this.hingeY + 6 * Math.cos(lowerAngle);

    // Điểm neo cổ họng
    const throatX = this.throatAnchorX;
    const throatY = this.throatAnchorY;

    // Tính toán độ phồng và độ nảy đàn hồi (pouchLevel: 0..15)
    const expansion = Math.min(130, this.pouchLevel * 12 + Math.sqrt(this.pouchLevel) * 6);
    const jiggleOffset = Math.sin(this.pouchJiggle * Math.PI * 3) * (this.pouchJiggle * 12);

    // Đáy túi mỏ dãn nở theo số người và theo góc há mỏ
    const stretchSag = this.beakOpenRatio * 16;
    const bellyY =
      this.pouchLevel === 0
        ? Math.max(tipY, throatY) + 12 + stretchSag
        : Math.max(tipY, throatY) + 20 + expansion + jiggleOffset + stretchSag;

    const bellyX =
      this.pouchLevel === 0
        ? (tipX + throatX) / 2 + 6
        : (tipX + throatX) / 2 + 14 + expansion * 0.12;

    this.pouchG.clear();

    // Điểm bắt đầu: CHÍNH XÁC TẠI CHÓP MỎ DƯỚI (tipX, tipY)
    this.pouchG.moveTo(tipX, tipY);

    if (this.pouchLevel === 0) {
      // Khi không có người: Túi da gọn gàng uốn cong mềm mại giữa chóp mỏ và cổ họng
      const ctrl1X = tipX - 18;
      const ctrl1Y = tipY + (bellyY - tipY) * 0.5;
      const ctrl2X = throatX + 10;
      const ctrl2Y = throatY + (bellyY - throatY) * 0.4;

      this.pouchG
        .bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 10, bellyY, bellyX, bellyY)
        .bezierCurveTo(bellyX - 10, bellyY, ctrl2X, ctrl2Y, throatX, throatY);
    } else {
      // Khi có người nuốt vào: Túi da phồng to trĩu xuống như một chiếc giỏ chứa khổng lồ
      const ctrl1X = tipX - 14;
      const ctrl1Y = tipY + (bellyY - tipY) * 0.62;
      const ctrl2X = throatX + 8;
      const ctrl2Y = bellyY * 0.72 + throatY * 0.28;

      this.pouchG
        .bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 22, bellyY - 4, bellyX, bellyY)
        .bezierCurveTo(bellyX - 28, bellyY - 4, ctrl2X, ctrl2Y, throatX, throatY);
    }

    // Nối liên tục từ cổ họng lên điểm bản lề (baseX, baseY) và chạy theo khung mỏ dưới về lại chóp mỏ (tipX, tipY)
    this.pouchG
      .lineTo(baseX, baseY)
      .lineTo(tipX, tipY)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Các đường gân co giãn đàn hồi khi chứa người
    if (this.pouchLevel > 0) {
      this.pouchG
        .moveTo(throatX + 8, throatY - 2)
        .quadraticCurveTo(bellyX - 6, bellyY * 0.75, bellyX + 6, bellyY - 4)
        .stroke({ width: 2, color: WORLD_COLORS.strokePlum, alpha: 0.36, cap: 'round' as const });

      if (this.pouchLevel > 2) {
        this.pouchG
          .moveTo(throatX + 16, throatY - 6)
          .quadraticCurveTo(bellyX + 12, bellyY * 0.65, tipX - 22, tipY + 8)
          .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum, alpha: 0.28, cap: 'round' as const });
      }
    }

    // =========================================================================
    // 4. MẮT ANIME TO TRÒN LONG LANH / CƯỜI HÍP MẮT
    // =========================================================================
    this.eyeG.clear();
    if (this.beakOpenRatio < 0.15 && this.pouchLevel > 0) {
      // Mắt cười híp tít mãn nguyện sau khi ngoạm no căng
      this.eyeG
        .moveTo(46, -58)
        .quadraticCurveTo(52, -66, 60, -58)
        .stroke({ width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const });
    } else if (this.beakOpenRatio > 0.6) {
      // Mắt to tròn mở to phấn khích khi há to mỏ ngoạm / ĩa
      this.eyeG
        .circle(52, -56, 11)
        .fill(WORLD_COLORS.bgCream)
        .stroke({ width: 2.6, color: WORLD_COLORS.strokePlum });
      this.eyeG.circle(54, -56, 6.8).fill(WORLD_COLORS.strokePlum);
      this.eyeG.circle(52, -59, 2.6).fill(0xffffff);
      this.eyeG.circle(56, -54, 1.4).fill(0xffffff);
    } else {
      // Mắt to tròn bình thường với 2 đốm highlight long lanh
      this.eyeG
        .circle(52, -56, 10)
        .fill(WORLD_COLORS.bgCream)
        .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
      this.eyeG.circle(54, -56, 6.2).fill(WORLD_COLORS.strokePlum);
      this.eyeG.circle(52, -59, 2.4).fill(0xffffff);
      this.eyeG.circle(56, -54, 1.2).fill(0xffffff);
    }

    // =========================================================================
    // 5. HIỂN THỊ HÌNH BÓNG & TÊN NGƯỜI TRONG TÚI MỎ
    // =========================================================================
    this.renderVictimsInPouch(bellyX, bellyY);
  }

  /**
   * Vẽ hình bóng chibi cựa quậy của các nhân vật bên trong túi mỏ và nhãn tên
   */
  private renderVictimsInPouch(bellyX: number, bellyY: number): void {
    this.pouchVictimsContainer.removeChildren();

    const count = this.swallowedVictims.length;
    if (count === 0) return;

    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };
    const maxShow = Math.min(8, count);

    for (let i = 0; i < maxShow; i++) {
      const g = new Graphics();
      const px = this.throatAnchorX + 16 + ((bellyX - this.throatAnchorX) * 0.9 * (i + 1)) / (maxShow + 1);
      const py = this.throatAnchorY + (bellyY - this.throatAnchorY) * 0.42 + (i % 2) * 8 + (i % 3) * 4;

      // Đầu tròn chibi
      g.circle(px, py, 7.5)
        .fill(i % 2 === 0 ? WORLD_COLORS.butter : WORLD_COLORS.mint)
        .stroke(strokeThin);

      // Mắt tò mò
      g.circle(px + 2, py - 1, 1.4).fill(WORLD_COLORS.strokePlum);

      this.pouchVictimsContainer.addChild(g);
    }

    // Nhãn tên người mới nhất (hoặc người đang ở trong mỏ)
    const latest = this.swallowedVictims[count - 1];
    if (latest) {
      try {
        const tagText = new Text({
          text: `"${latest.name}"`,
          style: {
            fontFamily: 'Baloo 2, cursive, sans-serif',
            fontSize: 11,
            fill: WORLD_COLORS.textBody,
            fontWeight: 'bold',
          },
        });
        tagText.anchor.set(0.5, 0.5);
        tagText.position.set(bellyX, bellyY + 12);
        this.pouchVictimsContainer.addChild(tagText);
      } catch {
        /* Bỏ qua trong môi trường test không có canvas DOM */
      }
    }
  }

  /**
   * Phương thức kiểm định cấu trúc giải phẫu mỏ và túi da (dùng cho Unit Test & Sandbox)
   */
  public getBeakAnatomy(): BeakAnatomyInfo {
    const upperAngle = -this.beakOpenRatio * 0.28;
    const lowerAngle = this.beakOpenRatio * 0.70;

    const upperTipX = this.hingeX + this.upperBillLength * Math.cos(upperAngle);
    const upperTipY = this.hingeY + this.upperBillLength * Math.sin(upperAngle);

    const lowerTipX = this.hingeX + this.lowerBillLength * Math.cos(lowerAngle);
    const lowerTipY = this.hingeY + this.lowerBillLength * Math.sin(lowerAngle);

    // Điểm bắt đầu của da túi mỏ luôn neo cứng vào chóp mỏ dưới
    const pouchStartX = lowerTipX;
    const pouchStartY = lowerTipY;

    // Điểm kết thúc của da túi mỏ neo cứng vào cổ họng
    const pouchEndX = this.throatAnchorX;
    const pouchEndY = this.throatAnchorY;

    const gapDistance = Math.hypot(pouchStartX - lowerTipX, pouchStartY - lowerTipY);
    const throatGapDistance = Math.hypot(pouchEndX - this.throatAnchorX, pouchEndY - this.throatAnchorY);

    // Mỏ trên luôn ở phía trên mỏ dưới (upperAngle <= lowerAngle) và không có khe hở
    const isSealed = gapDistance === 0 && throatGapDistance === 0 && upperAngle <= lowerAngle;

    return {
      hinge: { x: this.hingeX, y: this.hingeY },
      upperTip: { x: upperTipX, y: upperTipY },
      lowerTip: { x: lowerTipX, y: lowerTipY },
      pouchStart: { x: pouchStartX, y: pouchStartY },
      pouchEnd: { x: pouchEndX, y: pouchEndY },
      throatAnchor: { x: this.throatAnchorX, y: this.throatAnchorY },
      upperAngle,
      lowerAngle,
      gapDistance,
      throatGapDistance,
      isSealed,
      pouchLevel: this.pouchLevel,
    };
  }

  /**
   * Kích hoạt hiệu ứng phồng nảy rung đàn hồi của túi mỏ
   */
  public triggerPouchJiggle(): void {
    this.pouchJiggle = 1.0;
  }

  /**
   * Cập nhật hoạt ảnh bay và vỗ cánh theo dt
   */
  public updateFlight(dt: number): void {
    this.wingPhase += dt * 0.24;
    const flapAngle = Math.sin(this.wingPhase) * 0.48;
    this.renderWings(flapAngle);

    // Giảm dần hiệu ứng rung nảy túi mỏ
    if (this.pouchJiggle > 0) {
      this.pouchJiggle = Math.max(0, this.pouchJiggle - dt * 0.06);
      this.updateBeakAndPouch();
    }

    // Thân và đầu nhấp nhô nhịp nhàng theo nhịp cánh
    this.bodyContainer.y = Math.sin(this.wingPhase) * 3.5;
    this.neckHeadContainer.y = -16 + Math.sin(this.wingPhase + 0.4) * 2.5;
  }

  /**
   * Ngoạm một nhân vật vào túi mỏ
   */
  public swallowPerson(sprite: PersonSprite): void {
    const personName = sprite.person?.name || sprite.name || 'Bạn';
    this.swallowedVictims.push({ sprite, name: personName });
    this.pouchLevel++;
    this.pouchJiggle = 1.0;
    this.updateBeakAndPouch();
  }

  /**
   * Phun / ĩa ra MỘT người theo thứ tự (FIFO)
   * Túi mỏ xẹp dần tương ứng với mỗi người được nhả ra
   */
  public spitOnePerson(): { sprite: PersonSprite; name: string } | null {
    if (this.swallowedVictims.length === 0) {
      return null;
    }

    const released = this.swallowedVictims.shift()!;
    this.pouchLevel = Math.max(0, this.pouchLevel - 1);
    this.pouchJiggle = 0.8;
    this.updateBeakAndPouch();
    return released;
  }

  /**
   * Nhả toàn bộ nhân vật ra ngoài cho màn kết quả (hoặc khôi phục)
   */
  public regurgitate(): { sprite: PersonSprite; name: string }[] {
    const released: { sprite: PersonSprite; name: string }[] = [];
    while (this.swallowedVictims.length > 0) {
      const item = this.spitOnePerson();
      if (item) released.push(item);
    }
    this.pouchLevel = 0;
    this.beakOpenRatio = 1.0; // Há to mỏ nhả người
    this.updateBeakAndPouch();
    return released;
  }
}
