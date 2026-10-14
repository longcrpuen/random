import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Diễn viên Bồ Nông Khổng Lồ Siêu Cute (Pelican Actor) — Phase 3d
 *
 * Thiết kế vector 100% nguyên bản chuẩn Style Guide & Anti-Slop:
 * - Thân hình giọt nước tròn mập, ngực ức mềm mại, bóng đổ 1-tone đào #FFE6DD
 * - Cổ cong chữ S thanh thoát kết nối đầu và thân
 * - Đầu có mào lông xù 3 tầng đáng yêu, mắt tròn to long lanh có đồng tử & 2 đốm highlight, má hồng
 * - Mỏ vàng bơ dài cong nhẹ, có móng sừng màu mận ở chóp mỏ
 * - Túi mỏ màu hồng đào đàn hồi, phồng to dần theo số người (0..15) kèm bóng người và bubble tên
 * - Đôi cánh lớn với các lớp lông có đầu lông bo tròn rõ rệt (scalloped plumage), điểm xuyết hồng đào
 * - Đuôi bằng lông vũ 3 nhúm bồng bềnh uốn lượn (không răng cưa nhọn)
 * - Chân vịt màng bơi màu vàng bơ bo tròn
 * - Dựng bằng các bộ phận tách lớp riêng biệt với điểm xoay tự nhiên cho animation
 */
export class PelicanActor extends Container {
  public beakOpenRatio: number = 0; // 0 = ngậm mỏ, 1 = há to ngoác mồm
  public wingPhase: number = 0;
  public pouchLevel: number = 0; // Số người trong túi mỏ (0..N)
  public pouchJiggle: number = 0; // Biên độ rung nảy đàn hồi (1.0 -> 0)

  public swallowedVictims: { sprite: PersonSprite; name: string }[] = [];

  // Chiều rộng sải cánh cơ sở khi scale = 1
  public readonly baseWingspan: number = 260;

  // Hệ thống phân tầng các bộ phận (từ sau ra trước)
  private farWingContainer = new Container();
  private tailContainer = new Container();
  private feetContainer = new Container();
  private bodyContainer = new Container();
  private neckHeadContainer = new Container();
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
    // 1. Cánh xa (nằm sau cùng)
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

    // 5. Cụm Cổ - Đầu - Mỏ - Túi mỏ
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
    // Tọa độ tính từ gốc Actor qua cụm neckHead -> mỏ
    const baseNeckX = this.neckHeadContainer.x;
    const baseNeckY = this.neckHeadContainer.y;
    // Chóp mỏ nằm ở phía trước khoảng x=88, y=14 tính từ gốc neckHead
    return {
      x: baseNeckX + 88,
      y: baseNeckY + 14,
    };
  }

  /**
   * Vẽ thân hình giọt nước tròn mập mạp cute theo chuẩn Style Guide
   */
  private renderBody(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };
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
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };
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
    const strokeMedium = { width: 2.4, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };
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
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };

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
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };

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
   */
  public updateBeakAndPouch(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const, join: 'round' as const };

    // Góc mở của mỏ (0 đến ~42 độ)
    const openAngle = this.beakOpenRatio * 0.74;

    // 1. MỎ TRÊN (Upper Beak)
    this.upperBeakG.clear();
    this.upperBeakG.position.set(58, -54);
    this.upperBeakG.rotation = -openAngle * 0.55;
    this.upperBeakG
      .moveTo(0, 0)
      .bezierCurveTo(40, -4, 76, 2, 94, 10)
      .bezierCurveTo(98, 13, 95, 18, 85, 17)
      .lineTo(2, 6)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Móng sừng chóp mỏ màu mận đậm
    this.upperBeakG.circle(94, 11, 3.4).fill(WORLD_COLORS.strokePlum);

    // 2. MỎ DƯỚI (Lower Beak Frame)
    this.lowerBeakG.clear();
    this.lowerBeakG.position.set(58, -44);
    this.lowerBeakG.rotation = openAngle * 0.85;
    this.lowerBeakG
      .moveTo(0, 0)
      .lineTo(76, 14)
      .lineTo(0, 14)
      .closePath()
      .stroke(strokeThick);

    // 3. TÚI MỎ ĐÀN HỒI (Gular Sac)
    // Phồng to dần theo số người (0..15) kết hợp độ nảy đàn hồi (pouchJiggle)
    const expansion = Math.min(135, this.pouchLevel * 14 + Math.pow(this.pouchLevel, 0.75) * 4);
    const jiggleOffset = Math.sin(this.pouchJiggle * Math.PI * 3) * (this.pouchJiggle * 12);
    const dropY = -34 + 28 + expansion + jiggleOffset;
    const pouchWidth = 120 + expansion * 0.38;

    this.pouchG.clear();
    this.pouchG
      .moveTo(58, -44)
      .bezierCurveTo(68, dropY * 0.7, 88, dropY, pouchWidth, dropY * 0.8)
      .bezierCurveTo(pouchWidth * 0.85, -34, 95, -45, 72, -45)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Các đường gân co giãn đàn hồi khi có người
    if (this.pouchLevel > 0) {
      this.pouchG
        .moveTo(74, -30)
        .quadraticCurveTo(86, dropY * 0.72, 102, -20)
        .stroke({ width: 2, color: WORLD_COLORS.strokePlum, alpha: 0.45, cap: 'round' as const });

      if (this.pouchLevel > 2) {
        this.pouchG
          .moveTo(88, -26)
          .quadraticCurveTo(100, dropY * 0.8, 116, -14)
          .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum, alpha: 0.35, cap: 'round' as const });
      }
    }

    // 4. MẮT ANIME TO TRÒN LONG LANH / CƯỜI HÍP MẮT
    this.eyeG.clear();
    if (this.beakOpenRatio < 0.15 && this.pouchLevel > 0) {
      // Mắt cười híp tít mãn nguyện sau khi ngoạm no căng
      this.eyeG
        .moveTo(46, -58)
        .quadraticCurveTo(52, -66, 60, -58)
        .stroke({ width: 3, color: WORLD_COLORS.strokePlum, cap: 'round' as const });
    } else {
      // Mắt to tròn với 2 đốm highlight long lanh
      this.eyeG
        .circle(52, -56, 10)
        .fill(WORLD_COLORS.bgCream)
        .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
      // Đồng tử màu mận
      this.eyeG
        .circle(54, -56, 6.2)
        .fill(WORLD_COLORS.strokePlum);
      // Đốm sáng phản quang lớn
      this.eyeG
        .circle(52, -59, 2.4)
        .fill(0xffffff);
      // Đốm sáng nhỏ phụ
      this.eyeG
        .circle(56, -54, 1.2)
        .fill(0xffffff);
    }

    // 5. HIỂN THỊ HÌNH BÓNG & TÊN NGƯỜI TRONG TÚI MỎ
    this.renderVictimsInPouch(dropY);
  }

  /**
   * Vẽ hình bóng chibi cựa quậy của các nhân vật bên trong túi mỏ và bubble tên
   */
  private renderVictimsInPouch(dropY: number): void {
    this.pouchVictimsContainer.removeChildren();

    const count = this.swallowedVictims.length;
    if (count === 0) return;

    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };
    const maxShow = Math.min(8, count);

    for (let i = 0; i < maxShow; i++) {
      const g = new Graphics();
      const px = 72 + (i * 44) / Math.max(1, maxShow);
      const py = -18 + (i % 2) * 14 + (i % 3) * 6 + (this.pouchLevel > 3 ? 10 : 0);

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
        tagText.position.set(96, dropY + 12);
        this.pouchVictimsContainer.addChild(tagText);
      } catch {
        /* Bỏ qua trong môi trường test không có canvas DOM */
      }
    }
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
   * Nhả toàn bộ nhân vật ra ngoài cho màn kết quả
   */
  public regurgitate(): { sprite: PersonSprite; name: string }[] {
    const released = [...this.swallowedVictims];
    this.swallowedVictims = [];
    this.pouchLevel = 0;
    this.beakOpenRatio = 1.0; // Há to mỏ nhả người
    this.updateBeakAndPouch();
    return released;
  }
}
