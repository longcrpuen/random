import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Diễn viên Bồ Nông Khổng Lồ Cute (Pelican Actor)
 * - Thiết kế vector 100% nguyên bản theo style guide "Ai Bị Hút?"
 * - Mập mạp, tròn trịa, nét viền mận #6B3A5B dày 3px, mắt to biểu cảm hài
 * - Mỏ vàng bơ to tướng và túi mỏ da đàn hồi phồng to rõ rệt theo số người
 * - Hỗ trợ sải cánh phóng to 50-60% chiều rộng màn hình
 * - Đồng bộ hóa tuyệt đối: mỏ đóng - người biến mất - bọc phồng cùng nhãn
 */
export class PelicanActor extends Container {
  public beakOpenRatio: number = 0; // 0 = ngậm mỏ, 1 = há hốc mồm
  public wingPhase: number = 0;
  public pouchLevel: number = 0; // Số lượng người đang nằm trong túi mỏ (0..N)
  public pouchJiggle: number = 0; // Hiệu ứng nảy đàn hồi khi nuốt người

  public swallowedVictims: { sprite: PersonSprite; name: string }[] = [];

  // Chiều rộng sải cánh cơ sở khi scale = 1
  public readonly baseWingspan: number = 260;

  // Các lớp đồ họa (Thứ tự phân lớp chuẩn từ sau ra trước)
  private leftWingG = new Graphics();
  private feetG = new Graphics();
  private bodyG = new Graphics();
  private headContainer = new Container();
  private upperBeakG = new Graphics();
  private lowerBeakG = new Graphics();
  private pouchG = new Graphics();
  private pouchVictimsContainer = new Container();
  private eyeG = new Graphics();
  private blushG = new Graphics();
  private rightWingG = new Graphics();

  constructor() {
    super();

    // Thứ tự phân lớp:
    // 1. Cánh trái (phía sau thân chim)
    this.addChild(this.leftWingG);
    // 2. Chân màng vàng bơ
    this.addChild(this.feetG);
    // 3. Thân chim tròn mập quả lê
    this.addChild(this.bodyG);
    // 4. Cụm đầu, mỏ và bọc mỏ
    this.addChild(this.headContainer);
    // 5. Cánh phải (phía trước thân chim)
    this.addChild(this.rightWingG);

    // Trong cụm đầu:
    this.headContainer.addChild(this.pouchG);
    this.headContainer.addChild(this.pouchVictimsContainer);
    this.headContainer.addChild(this.lowerBeakG);
    this.headContainer.addChild(this.upperBeakG);
    this.headContainer.addChild(this.eyeG);
    this.headContainer.addChild(this.blushG);

    this.headContainer.position.set(40, -25);

    this.renderBody();
    this.renderFeet();
    this.renderWings(0);
    this.renderBlush();
    this.updateBeakAndPouch();
  }

  /**
   * Thiết lập kích thước bồ nông sao cho sải cánh chiếm 50-60% chiều rộng màn hình
   */
  public setTargetWingspan(targetSpan: number): void {
    const s = Math.max(0.6, targetSpan / this.baseWingspan);
    this.scale.set(s, s);
  }

  /**
   * Lấy chiều rộng sải cánh thực tế hiển thị
   */
  public getWingspan(): number {
    return this.baseWingspan * Math.abs(this.scale.x);
  }

  /**
   * Vẽ thân bồ nông béo tròn mập mạp cute theo phong cách Anti-Slop
   */
  private renderBody(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    this.bodyG.clear();

    // Thân hình quả lê nằm nghiêng màu kem nắng sớm
    this.bodyG
      .ellipse(0, 0, 56, 42)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Mảng ức mềm mại phớt hồng phấn (1 tone bóng đổ mềm)
    this.bodyG
      .ellipse(15, 10, 30, 24)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke({ width: 1.6, color: WORLD_COLORS.strokePlum });

    // Đuôi lông vũ 3 nhúm bụ bẫm phía sau màu hồng đào
    this.bodyG
      .moveTo(-48, -6)
      .lineTo(-70, -16)
      .lineTo(-56, -2)
      .lineTo(-72, 6)
      .lineTo(-50, 14)
      .closePath()
      .fill(WORLD_COLORS.accentPink)
      .stroke(strokeThick);
  }

  /**
   * Vẽ chân màng bơi lội cute
   */
  private renderFeet(): void {
    const strokeThick = { width: 2.2, color: WORLD_COLORS.strokePlum };
    this.feetG.clear();

    // Chân màng vàng bơ giấu sau thân khi bay
    this.feetG
      .roundRect(-14, 32, 14, 20, 5)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    this.feetG
      .roundRect(8, 30, 14, 20, 5)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
  }

  /**
   * Vẽ má hồng e thẹn cho biểu cảm vui nhộn
   */
  private renderBlush(): void {
    this.blushG.clear();
    this.blushG
      .circle(4, -6, 5)
      .fill({ color: WORLD_COLORS.accentPink, alpha: 0.65 });
  }

  /**
   * Vẽ đôi cánh với sải cánh rộng và góc vỗ dập dờn
   */
  public renderWings(angle: number): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };

    // Cánh trái (lớp sau)
    this.leftWingG.clear();
    this.leftWingG.rotation = -angle * 0.85;
    this.leftWingG.position.set(-18, -16);
    this.leftWingG
      .moveTo(0, 0)
      .bezierCurveTo(-35, -55, 18, -75, 45, -50)
      .bezierCurveTo(55, -25, 38, -5, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Cánh phải (lớp trước)
    this.rightWingG.clear();
    this.rightWingG.rotation = angle;
    this.rightWingG.position.set(12, -6);
    this.rightWingG
      .moveTo(0, 0)
      .bezierCurveTo(-20, -68, 45, -80, 72, -42)
      .bezierCurveTo(78, -18, 45, 6, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Lớp lông viền cánh phớt hồng đào
    this.rightWingG
      .circle(55, -46, 8)
      .fill(WORLD_COLORS.accentPink);
    this.rightWingG
      .circle(38, -58, 6.5)
      .fill(WORLD_COLORS.accentPink);
  }

  /**
   * Cập nhật tư thế mỏ và kích thước túi mỏ đàn hồi phồng to
   */
  public updateBeakAndPouch(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };

    // Góc mở của mỏ trên và mỏ dưới
    const openAngle = this.beakOpenRatio * 0.72; // Lên đến ~41 độ

    // 1. MỎ TRÊN (Upper Beak)
    this.upperBeakG.clear();
    this.upperBeakG.rotation = -openAngle;
    this.upperBeakG
      .moveTo(0, -6)
      .lineTo(82, 3)
      .bezierCurveTo(92, 8, 90, 16, 78, 14)
      .lineTo(0, 7)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Đốm móng sừng nhỏ màu mận đậm ở chóp mỏ
    this.upperBeakG
      .circle(84, 9, 3.8)
      .fill(WORLD_COLORS.strokePlum);

    // 2. MỎ DƯỚI (Lower Beak Frame)
    this.lowerBeakG.clear();
    this.lowerBeakG.rotation = openAngle * 0.95;
    this.lowerBeakG
      .moveTo(0, 7)
      .lineTo(76, 16)
      .lineTo(0, 16)
      .closePath()
      .stroke(strokeThick);

    // 3. TÚI MỎ ĐÀN HỒI (GULAR SAC / POUCH)
    // Phồng to theo số người nuốt vào (pouchLevel) kết hợp nhún nảy (pouchJiggle)
    const expansion = Math.min(130, this.pouchLevel * 16);
    const jiggleOffset = Math.sin(this.pouchJiggle * Math.PI * 3) * (this.pouchJiggle * 10);
    const pouchDropY = 24 + expansion + jiggleOffset;
    const pouchWidth = 62 + expansion * 0.44;

    this.pouchG.clear();
    this.pouchG
      .moveTo(4, 7)
      .bezierCurveTo(15, pouchDropY * 0.7, 32, pouchDropY, pouchWidth, pouchDropY * 0.9)
      .bezierCurveTo(pouchWidth * 0.82, 28, 72, 16, 66, 16)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Các đường gân co giãn trên túi da khi có người
    if (this.pouchLevel > 0) {
      this.pouchG
        .moveTo(22, 18)
        .quadraticCurveTo(32, pouchDropY * 0.78, 44, 26)
        .stroke({ width: 2, color: WORLD_COLORS.strokePlum, alpha: 0.45 });

      if (this.pouchLevel > 2) {
        this.pouchG
          .moveTo(35, 20)
          .quadraticCurveTo(46, pouchDropY * 0.85, 58, 28)
          .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum, alpha: 0.35 });
      }
    }

    // 4. MẮT ANIME TO TRÒN CHỚP CHỚP HÀI HƯỚC
    this.eyeG.clear();
    if (this.beakOpenRatio < 0.15 && this.pouchLevel > 0) {
      // Mắt cười híp tít mãn nguyện sau khi ngoạm được mồi
      this.eyeG
        .moveTo(-13, -13)
        .quadraticCurveTo(-7, -20, -1, -13)
        .stroke({ width: 3, color: WORLD_COLORS.strokePlum });
    } else {
      // Mắt tròn xoe biểu cảm hài hước
      this.eyeG
        .circle(-6, -14, 9.5)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeThick);
      // Đồng tử mắt màu mận
      this.eyeG
        .circle(-4, -14, 5.8)
        .fill(WORLD_COLORS.strokePlum);
      // Điểm sáng phản quang
      this.eyeG
        .circle(-6, -16.5, 2.4)
        .fill(0xffffff);
    }

    // 5. HIỂN THỊ HÌNH BÓNG CÁC NHÂN VẬT BÊN TRONG BỌC MỎ
    this.renderVictimsInPouch();
  }

  /**
   * Vẽ hình bóng chibi cựa quậy của các nhân vật đang nằm trong túi mỏ
   */
  private renderVictimsInPouch(): void {
    this.pouchVictimsContainer.removeChildren();

    const count = this.swallowedVictims.length;
    if (count === 0) return;

    const strokeThin = { width: 1.4, color: WORLD_COLORS.strokePlum };
    const maxShow = Math.min(8, count);

    for (let i = 0; i < maxShow; i++) {
      const g = new Graphics();
      const px = 18 + (i * 36) / Math.max(1, maxShow);
      const py = 24 + (i % 2) * 14 + (i % 3) * 6;

      // Đầu tròn nhỏ xíu cựa quậy trong bọc mỏ
      g.circle(px, py, 7.5)
        .fill(i % 2 === 0 ? WORLD_COLORS.butter : WORLD_COLORS.mint)
        .stroke(strokeThin);

      // Mắt tò mò
      g.circle(px + 2, py - 1, 1.4).fill(WORLD_COLORS.strokePlum);

      this.pouchVictimsContainer.addChild(g);
    }

    // Nhãn tên người mới nhất nhấp nhô vui nhộn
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
        tagText.position.set(40, 52 + Math.min(45, this.pouchLevel * 3.5));
        this.pouchVictimsContainer.addChild(tagText);
      } catch {
        /* ignore text add error in headless env */
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng phồng nảy rung nhẹ của túi mỏ
   */
  public triggerPouchJiggle(): void {
    this.pouchJiggle = 1.0;
  }

  /**
   * Cập nhật chuyển động bay và vỗ cánh theo dt
   */
  public updateFlight(dt: number): void {
    this.wingPhase += dt * 0.24;
    const flapAngle = Math.sin(this.wingPhase) * 0.48;
    this.renderWings(flapAngle);

    // Giảm dần hiệu ứng nhún túi mỏ
    if (this.pouchJiggle > 0) {
      this.pouchJiggle = Math.max(0, this.pouchJiggle - dt * 0.06);
      this.updateBeakAndPouch();
    }

    // Thân hơi nhấp nhô theo nhịp vỗ cánh
    this.bodyG.y = Math.sin(this.wingPhase) * 3.5;
    this.headContainer.y = -25 + Math.sin(this.wingPhase + 0.4) * 2.5;
  }

  /**
   * Ngoạm một nhân vật vào bọc mỏ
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
