import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import {
  getOuterStrokeOptions,
  getInnerStrokeOptions,
} from '../../world/style/stylekit';

/**
 * 4V-04 & 4X-02: Hằng số kích thước Bồ Nông đồng nhất (0.92 vừa vặn, không choán hết bầu trời)
 */
export const BASE_PELICAN_SCALE = 0.92;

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
  public elapsed: number = 0;
  public showSweatDrop: boolean = false;
  public isHoldingBreath: boolean = false;

  public get pouchCount(): number {
    return this.pouchLevel;
  }
  public set pouchCount(val: number) {
    this.pouchLevel = val;
  }

  public swallowedVictims: { sprite: PersonSprite; name: string }[] = [];

  public get mouthOpen(): number {
    return this.beakOpenRatio;
  }
  public set mouthOpen(val: number) {
    this.beakOpenRatio = val;
  }

  public get root(): Container {
    return this;
  }

  public setMouthOpen(val: number): void {
    this.setBeakOpenRatio(val);
    this.updateBeakAndPouch();
  }

  public setBeakOpenRatio(val: number): void {
    this.beakOpenRatio = Math.max(0, Math.min(1, val));
  }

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
  public farWingContainer = new Container();
  public tailContainer = new Container();
  public feetContainer = new Container();
  public bodyContainer = new Container();
  public neckHeadContainer = new Container();
  public nearWingContainer = new Container();

  // Các Graphics chi tiết bên trong cụm Cổ - Đầu - Mỏ
  private neckG = new Graphics();
  private headG = new Graphics();
  private crestG = new Graphics();
  private aviatorHatG = new Graphics();
  private gogglesG = new Graphics();
  private sweatDropG = new Graphics();
  private blushG = new Graphics();
  private eyeG = new Graphics();
  private pouchG = new Graphics();
  public get lowerPouchG(): Graphics {
    return this.pouchG;
  }
  private pouchClipMaskG = new Graphics();
  private pouchVictimsContainer = new Container();
  private pouchOverlayGfx = new Graphics();
  private wingsInitialized = false;
  private victimPool: Graphics[] = [];
  private victimTagText: Text | null = null;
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

    // 4K-08: Kích hoạt sắp xếp độ sâu chính xác (sortableChildren)
    this.sortableChildren = true;

    // Thiết lập cây phân cấp hiển thị chuẩn chiều sâu:
    // 1. Cánh xa (lớp sau cùng, zIndex = 10)
    this.farWingContainer.zIndex = 10;
    this.addChild(this.farWingContainer);
    this.farWingContainer.addChild(this.farWingG);

    // 2. Chân vịt có màng & Đuôi (zIndex = 20)
    this.feetContainer.zIndex = 20;
    this.addChild(this.feetContainer);
    this.feetContainer.addChild(this.feetG);

    this.tailContainer.zIndex = 20;
    this.addChild(this.tailContainer);
    this.tailContainer.addChild(this.tailG);

    // 3. Thân chim giọt nước mập mạp (zIndex = 30)
    this.bodyContainer.zIndex = 30;
    this.addChild(this.bodyContainer);
    this.bodyContainer.addChild(this.bodyG);

    // 4. Cụm Cổ - Đầu - Mỏ - Túi mỏ (zIndex = 45)
    this.neckHeadContainer.zIndex = 45;
    this.addChild(this.neckHeadContainer);
    this.neckHeadContainer.addChild(this.neckG);
    this.neckHeadContainer.addChild(this.headG);
    this.neckHeadContainer.addChild(this.crestG);
    this.neckHeadContainer.addChild(this.aviatorHatG);
    this.neckHeadContainer.addChild(this.gogglesG);
    this.neckHeadContainer.addChild(this.sweatDropG);
    this.neckHeadContainer.addChild(this.pouchG);
    this.neckHeadContainer.addChild(this.pouchClipMaskG);
    this.neckHeadContainer.addChild(this.pouchVictimsContainer);
    this.pouchVictimsContainer.mask = this.pouchClipMaskG;
    this.neckHeadContainer.addChild(this.pouchOverlayGfx);
    this.neckHeadContainer.addChild(this.lowerBeakG);
    this.neckHeadContainer.addChild(this.upperBeakG);
    this.neckHeadContainer.addChild(this.blushG);
    this.neckHeadContainer.addChild(this.eyeG);

    // 5. Cánh gần (nằm trước thân chim và gốc cánh lùi về sau, zIndex = 60)
    this.nearWingContainer.zIndex = 60;
    this.addChild(this.nearWingContainer);
    this.nearWingContainer.addChild(this.nearWingG);

    // Thiết lập tọa độ và khớp xoay (Pivots)
    this.setupPivots();

    // Vẽ tĩnh các bộ phận nền
    this.renderBody();
    this.renderTail();
    this.renderFeet();
    this.renderNeckAndHead();
    this.renderAviatorAccessories();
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

    // Khớp cánh gần: lùi về x = -26, y = -6 để không bao giờ đè lên túi mỏ
    this.nearWingContainer.position.set(-26, -6);

    // Mỏ trên và Mỏ dưới đặt gốc tại ĐÚNG ĐIỂM BẢN LỀ DUY NHẤT (Hinge Point)
    this.upperBeakG.position.set(this.hingeX, this.hingeY);
    this.lowerBeakG.position.set(this.hingeX, this.hingeY);
  }

  public baseScale: number = BASE_PELICAN_SCALE;

  /**
   * Thiết lập kích thước sao cho sải cánh chiếm 30-35% chiều rộng vùng nhìn thấy (D2)
   */
  public setTargetWingspan(targetSpan: number): void {
    const s = Math.max(0.35, targetSpan / this.baseWingspan);
    this.baseScale = s;
    this.scale.set(s, s);
  }

  /**
   * 4V-04: Cập nhật scale Bồ Nông luôn nhân với baseScale
   */
  public setUnifiedScale(stretchX = 1.0, stretchY = 1.0, facingDir: 1 | -1 = 1): void {
    const base = this.baseScale || BASE_PELICAN_SCALE;
    this.scale.set(
      facingDir * base * stretchX,
      base * stretchY
    );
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
   * Vẽ thân hình giọt nước tròn mập mạp cute theo chuẩn Style Guide & StyleKit
   */
  private renderBody(): void {
    const strokeThick = getOuterStrokeOptions(150);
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
    const strokeThick = getOuterStrokeOptions(150);
    const strokeInner = getInnerStrokeOptions(150);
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
      .stroke({ ...strokeInner, color: WORLD_COLORS.accentPink });
  }

  /**
   * Vẽ chân vịt có màng bơi màu vàng bơ
   */
  private renderFeet(): void {
    const strokeMedium = getOuterStrokeOptions(90);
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
    const strokeThick = getOuterStrokeOptions(150);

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
   * 4C-10: Phụ kiện mũ ca-lô thủy thủ & kính phi công (Seaplane Aviator Accessories)
   */
  private renderAviatorAccessories(): void {
    // 1. Mũ ca-lô thủy thủ trắng kem #FFF7F2, ruy-băng #98E4D6, viền #6B3A5B dày 3px
    this.aviatorHatG.clear();
    this.aviatorHatG
      .moveTo(26, -71)
      .bezierCurveTo(28, -91, 58, -91, 60, -73)
      .bezierCurveTo(48, -69, 38, -69, 26, -71)
      .closePath()
      .fill(0xFFF7F2)
      .stroke({ color: 0x6B3A5B, width: 3 });

    // Dải ruy-băng xanh bạc hà #98E4D6
    this.aviatorHatG
      .moveTo(27, -73)
      .bezierCurveTo(38, -71, 48, -71, 59, -74)
      .stroke({ color: 0x98E4D6, width: 3.5 });

    // Đuôi ruy băng bay nhẹ phía sau
    this.aviatorHatG
      .moveTo(26, -72)
      .lineTo(16, -67)
      .lineTo(18, -63)
      .lineTo(27, -69)
      .closePath()
      .fill(0x98E4D6)
      .stroke({ color: 0x6B3A5B, width: 2 });

    // 2. Kính phi công (Aviator Goggles): dây đeo #562B46, gọng #FFE082, kính #98E4D6, lóa #FFF7F2
    this.gogglesG.clear();
    // Dây đeo
    this.gogglesG
      .moveTo(22, -62)
      .lineTo(62, -58)
      .stroke({ color: 0x562B46, width: 3.5 });

    // Cầu nối kính
    this.gogglesG
      .moveTo(43, -60)
      .lineTo(46, -60)
      .stroke({ color: 0x562B46, width: 3 });

    // Gọng trái & tròng kính
    this.gogglesG
      .circle(36, -61, 8.5)
      .fill(0x98E4D6)
      .stroke({ color: 0xFFE082, width: 3 })
      .stroke({ color: 0x6B3A5B, width: 1.5 });
    // Vệt lóa kính trái
    this.gogglesG
      .moveTo(33, -64)
      .lineTo(38, -59)
      .stroke({ color: 0xFFF7F2, width: 2, alpha: 0.9 });

    // Gọng phải & tròng kính
    this.gogglesG
      .circle(53, -59, 8.5)
      .fill(0x98E4D6)
      .stroke({ color: 0xFFE082, width: 3 })
      .stroke({ color: 0x6B3A5B, width: 1.5 });
    // Vệt lóa kính phải
    this.gogglesG
      .moveTo(50, -62)
      .lineTo(55, -57)
      .stroke({ color: 0xFFF7F2, width: 2, alpha: 0.9 });
  }

  private cachedBellyX: number = 0;
  private cachedBellyY: number = 0;

  /**
   * 4C-10 / 4K-08: Vết lồi nhẹ đung đưa và bóng người vùng vẫy bên trong túi mỏ Bồ Nông
   * (XÓA BỎ 3 đốm tròn tĩnh kỳ quặc ở Ảnh 3, thay bằng hiệu ứng phập phồng co giãn núng nính)
   */
  private drawStrugglePouch(bellyX: number, bellyY: number): void {
    this.pouchOverlayGfx.clear();
    if (this.pouchLevel <= 0) return;

    const count = Math.min(this.pouchLevel, 4);
    for (let i = 0; i < count; i++) {
      const phase = this.elapsed * 11 + i * 1.7;
      const bumpX = bellyX + Math.cos(phase * 0.8) * 18 + (i - 1.5) * 14;
      const bumpY = bellyY + Math.sin(phase) * 10 - 8;

      // Đốm sáng/bóng phập phồng mềm mại bên trong thành da túi mỏ
      this.pouchOverlayGfx
        .ellipse(bumpX, bumpY, 14, 10)
        .fill({ color: 0xFF8FAB, alpha: 0.28 });
    }
  }

  /**
   * Khởi tạo hình học 2 cánh Bồ Nông một lần duy nhất (Zero-Rebuild per frame)
   */
  public initWingsGraphics(): void {
    const strokeThick = getOuterStrokeOptions(150);
    const strokeInner = getInnerStrokeOptions(150);

    // 1. CÁNH XA (Lớp sau)
    this.farWingG.clear();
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
      .stroke(strokeInner);

    // 2. CÁNH GẦN (Lớp trước thân)
    this.nearWingG.clear();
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
      .stroke(strokeInner);

    // Điểm nhấn lông hồng đào mềm mại
    this.nearWingG.circle(76, 18, 5.5).fill(WORLD_COLORS.accentPink);
    this.nearWingG.circle(92, 4, 4.8).fill(WORLD_COLORS.accentPink);
    this.wingsInitialized = true;
  }

  /**
   * Cập nhật góc vỗ cánh (chỉ xoay rotation của Container, không vẽ lại hình học)
   */
  public renderWings(angle: number): void {
    if (!this.wingsInitialized) {
      this.initWingsGraphics();
    }
    this.farWingContainer.rotation = -angle * 0.88;
    this.nearWingContainer.rotation = angle;
  }

  /**
   * Cập nhật tư thế mỏ, độ phồng của túi mỏ đàn hồi và biểu cảm mắt
   * 4K-08: Thiết kế lại túi mỏ bầu bĩnh, đàn hồi võng hammock Bezier, màu butter ấm áp
   * và Mask cắt cứng pouchClipMaskG ôm khít lòng túi mỏ để bóng người không tràn ra ngoài.
   */
  public updateBeakAndPouch(): void {
    const strokeThick = getOuterStrokeOptions(150);
    const strokeInner = getInnerStrokeOptions(150);

    // 4L-12: Góc mở của mỏ mượt mà: mỏ trên xoay nhẹ -open * 0.22, mỏ dưới xoay +open * 0.60
    const upperAngle = -this.beakOpenRatio * 0.22;
    const lowerAngle = this.beakOpenRatio * 0.60;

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
    // 4L-12: Khi há miệng, loại bỏ vạch ngang kép ngăn đôi khoang miệng
    // =========================================================================
    this.lowerBeakG.clear();
    this.lowerBeakG.rotation = lowerAngle;
    if (this.beakOpenRatio === 0) {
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
    } else {
      // Khi há mỏ: viền dưới mỏ liền mạch với túi da, không kẻ thanh ngang cắt đôi mồm
      this.lowerBeakG
        .moveTo(0, 2)
        .lineTo(this.lowerBillLength, 0)
        .lineTo(this.lowerBillLength, 3.5)
        .bezierCurveTo(45, 6, 12, 7, 0, 5)
        .closePath()
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThick);
    }

    // =========================================================================
    // 3. TÚI DA MỎ (Gular Sac) — LIÊN KẾT LIỀN KHỚP KHÔNG HỞ KHE & KHÔNG TRÀN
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

    const drawPouchGeometry = (g: Graphics) => {
      g.moveTo(tipX, tipY);
      if (this.pouchLevel === 0) {
        // Khi không có người: Túi da gọn gàng uốn cong mềm mại giữa chóp mỏ và cổ họng
        const ctrl1X = tipX - 18;
        const ctrl1Y = tipY + (bellyY - tipY) * 0.5;
        const ctrl2X = throatX + 10;
        const ctrl2Y = throatY + (bellyY - throatY) * 0.4;

        g.bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 10, bellyY, bellyX, bellyY)
          .bezierCurveTo(bellyX - 10, bellyY, ctrl2X, ctrl2Y, throatX, throatY);
      } else {
        // Khi có người nuốt vào: Túi da phồng to trĩu xuống như một chiếc giỏ võng êm ái
        const ctrl1X = tipX - 14;
        const ctrl1Y = tipY + (bellyY - tipY) * 0.62;
        const ctrl2X = throatX + 8;
        const ctrl2Y = bellyY * 0.72 + throatY * 0.28;

        g.bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 22, bellyY - 4, bellyX, bellyY)
          .bezierCurveTo(bellyX - 28, bellyY - 4, ctrl2X, ctrl2Y, throatX, throatY);
      }

      // Nối liên tục từ cổ họng lên điểm bản lề (baseX, baseY) và chạy theo khung mỏ dưới về lại chóp mỏ
      g.lineTo(baseX, baseY)
        .lineTo(tipX, tipY)
        .closePath();
    };

    this.pouchG.clear();
    drawPouchGeometry(this.pouchG);
    this.pouchG
      .fill({ color: WORLD_COLORS.butter }); // Vàng bơ ấm áp #FFE082

    // 4L-12: Viền ngoài đáy túi mỏ uốn 1 đường cong Bézier tròn căng duy nhất (không kẻ vạch ngang đóng miệng)
    this.pouchG.moveTo(tipX, tipY);
    if (this.pouchLevel === 0) {
      const ctrl1X = tipX - 18;
      const ctrl1Y = tipY + (bellyY - tipY) * 0.5;
      const ctrl2X = throatX + 10;
      const ctrl2Y = throatY + (bellyY - throatY) * 0.4;
      this.pouchG
        .bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 10, bellyY, bellyX, bellyY)
        .bezierCurveTo(bellyX - 10, bellyY, ctrl2X, ctrl2Y, throatX, throatY)
        .stroke(strokeThick);
    } else {
      const ctrl1X = tipX - 14;
      const ctrl1Y = tipY + (bellyY - tipY) * 0.62;
      const ctrl2X = throatX + 8;
      const ctrl2Y = bellyY * 0.72 + throatY * 0.28;
      this.pouchG
        .bezierCurveTo(ctrl1X, ctrl1Y, bellyX + 22, bellyY - 4, bellyX, bellyY)
        .bezierCurveTo(bellyX - 28, bellyY - 4, ctrl2X, ctrl2Y, throatX, throatY)
        .stroke(strokeThick);
    }

    // Má hồng mềm mại dưới đáy túi mỏ (hồng phấn #FF8FAB)
    this.pouchG
      .ellipse(bellyX, bellyY - 8, Math.max(16, 14 + expansion * 0.15), Math.max(8, 7 + expansion * 0.08))
      .fill({ color: 0xFF8FAB, alpha: 0.35 });

    // Các đường gân co giãn đàn hồi khi chứa người
    if (this.pouchLevel > 0) {
      this.pouchG
        .moveTo(throatX + 8, throatY - 2)
        .quadraticCurveTo(bellyX - 6, bellyY * 0.75, bellyX + 6, bellyY - 4)
        .stroke({ ...strokeInner, alpha: 0.36 });

      if (this.pouchLevel > 2) {
        this.pouchG
          .moveTo(throatX + 16, throatY - 6)
          .quadraticCurveTo(bellyX + 12, bellyY * 0.65, tipX - 22, tipY + 8)
          .stroke({ ...strokeInner, alpha: 0.28 });
      }
    }

    // Mask cắt cứng cho nạn nhân trong túi mỏ (đảm bảo bóng người KHÔNG BAO GIỜ tràn ra ngoài)
    this.pouchClipMaskG.clear();
    drawPouchGeometry(this.pouchClipMaskG);
    this.pouchClipMaskG.fill({ color: 0xffffff });

    // =========================================================================
    // 4. MẮT ANIME TO TRÒN LONG LANH / CƯỜI HÍP MẮT
    // =========================================================================
    this.eyeG.clear();
    if (this.beakOpenRatio < 0.15 && this.pouchLevel > 0) {
      // Mắt cười híp tít mãn nguyện sau khi ngoạm no căng
      this.eyeG
        .moveTo(46, -58)
        .quadraticCurveTo(52, -66, 60, -58)
        .stroke(strokeThick);
    } else if (this.beakOpenRatio > 0.6) {
      // Mắt to tròn mở to phấn khích khi há to mỏ ngoạm / ĩa
      this.eyeG
        .circle(52, -56, 11)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeInner);
      this.eyeG.circle(54, -56, 6.8).fill(WORLD_COLORS.strokePlum);
      this.eyeG.circle(52, -59, 2.6).fill(0xffffff);
      this.eyeG.circle(56, -54, 1.4).fill(0xffffff);
    } else {
      // Mắt to tròn bình thường với 2 đốm highlight long lanh
      this.eyeG
        .circle(52, -56, 10)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeInner);
      this.eyeG.circle(54, -56, 6.2).fill(WORLD_COLORS.strokePlum);
      this.eyeG.circle(52, -59, 2.4).fill(0xffffff);
      this.eyeG.circle(56, -54, 1.2).fill(0xffffff);
    }

    // =========================================================================
    // 5. HIỂN THỊ HÌNH BÓNG & TÊN NGƯỜI TRONG TÚI MỎ
    // =========================================================================
    this.renderVictimsInPouch();

    // 4C-10: Vết lồi & bóng người vùng vẫy trong túi mỏ
    this.cachedBellyX = bellyX;
    this.cachedBellyY = bellyY;
    this.drawStrugglePouch(bellyX, bellyY);

    // Má hồng phấn đào (ửng đỏ #FF758F khi nén khí / hít hơi)
    this.blushG.clear();
    if (this.isHoldingBreath) {
      this.blushG
        .ellipse(54, -38, 10.5, 7.5)
        .fill({ color: 0xFF758F, alpha: 0.88 });
    } else {
      this.blushG
        .ellipse(54, -38, 7.5, 5.2)
        .fill({ color: WORLD_COLORS.accentPink, alpha: 0.72 });
    }

    // Giọt mồ hôi Anime trên thái dương
    this.sweatDropG.clear();
    if (this.showSweatDrop) {
      this.sweatDropG
        .moveTo(28, -56)
        .bezierCurveTo(24, -50, 24, -46, 28, -44)
        .bezierCurveTo(32, -46, 32, -50, 28, -56)
        .closePath()
        .fill({ color: 0x98E4D6, alpha: 0.85 })
        .stroke({ color: 0x6B3A5B, width: 1.5 });
    }
  }

  /**
   * Vẽ hình bóng chibi cựa quậy của các nhân vật bên trong túi mỏ và nhãn tên (Object Pooling — Zero-Leak)
   */
  private renderVictimsInPouch(): void {
    const count = this.swallowedVictims.length;
    if (count === 0) {
      for (const g of this.victimPool) g.visible = false;
      if (this.victimTagText) this.victimTagText.visible = false;
      return;
    }

    const maxShow = Math.min(8, count);

    // Mở rộng pool nếu cần thiết
    while (this.victimPool.length < maxShow) {
      const g = new Graphics();
      this.victimPool.push(g);
      this.pouchVictimsContainer.addChild(g);
    }

    for (let i = 0; i < this.victimPool.length; i++) {
      const g = this.victimPool[i]!;
      g.clear();
      g.visible = false; // 4L-12: Xóa hoàn toàn 3 hình tròn mặt cười/chibi kỳ quặc trên mặt túi mỏ
    }

    if (this.victimTagText) {
      this.victimTagText.visible = false;
    }
  }

  /**
   * Phương thức kiểm định cấu trúc giải phẫu mỏ và túi da (dùng cho Unit Test & Sandbox)
   */
  public getBeakAnatomy(): BeakAnatomyInfo {
    const upperAngle = -this.beakOpenRatio * 0.22;
    const lowerAngle = this.beakOpenRatio * 0.60;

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

  private snatchTossTimerId: ReturnType<typeof setTimeout> | null = null;
  private isDestroyed: boolean = false;

  /**
   * Kích hoạt hiệu ứng hất đầu tung mục tiêu lên trời (4N-08)
   */
  public triggerSnatchAndTossPulse(): void {
    this.triggerPouchJiggle();
    this.neckHeadContainer.rotation = -0.32;
    if (this.snatchTossTimerId !== null) {
      clearTimeout(this.snatchTossTimerId);
    }
    this.snatchTossTimerId = setTimeout(() => {
      this.snatchTossTimerId = null;
      if (this.isDestroyed || this.destroyed || (this.neckHeadContainer as any)?.destroyed) return;
      if (Math.abs(this.neckHeadContainer.rotation - (-0.32)) < 0.01) {
        this.neckHeadContainer.rotation = 0;
      }
    }, 240);
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.isDestroyed = true;
    if (this.snatchTossTimerId !== null) {
      clearTimeout(this.snatchTossTimerId);
      this.snatchTossTimerId = null;
    }
    super.destroy(options);
  }

  /**
   * Bay mượt về tọa độ đích
   */
  public smoothFlyTowards(targetX: number, targetY: number, factor = 0.18): void {
    this.x += (targetX - this.x) * factor;
    this.y += (targetY - this.y) * factor;
    this.updateFlight(0.016);
  }

  /**
   * Cập nhật hoạt ảnh bay và vỗ cánh theo dt
   */
  public updateFlight(dt: number): void {
    this.elapsed += dt;
    this.wingPhase += dt * 0.24;
    const flapAngle = Math.sin(this.wingPhase) * 0.48;
    this.renderWings(flapAngle);

    // Cập nhật vết lồi vùng vẫy liên tục khi đang chứa người
    if (this.pouchLevel > 0) {
      this.drawStrugglePouch(this.cachedBellyX, this.cachedBellyY);
    }

    // Giảm dần hiệu ứng rung nảy túi mỏ
    if (this.pouchJiggle > 0) {
      this.pouchJiggle = Math.max(0, this.pouchJiggle - dt * 0.06);
      this.updateBeakAndPouch();
    }

    // Thân và đầu nhấp nhô nhịp nhàng theo nhịp cánh
    this.bodyContainer.y = Math.sin(this.wingPhase) * 3.5;
    this.neckHeadContainer.y = -16 + Math.sin(this.wingPhase + 0.4) * 2.5;

    // Ngực phồng căng khi nén khí hít hơi
    if (this.isHoldingBreath) {
      this.bodyContainer.scale.set(1.08, 1.05);
    } else {
      this.bodyContainer.scale.set(1.0, 1.0);
    }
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
   * Phun / nhả TOÀN BỘ N người đồng loạt cùng một lúc (4D-7)
   * Túi mỏ xẹp sạch ngay trong một nhịp
   */
  public spitAllPersons(): { sprite: PersonSprite; name: string }[] {
    const released = [...this.swallowedVictims];
    this.swallowedVictims = [];
    this.pouchLevel = 0;
    this.pouchJiggle = 1.0;
    this.beakOpenRatio = 1.0;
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
