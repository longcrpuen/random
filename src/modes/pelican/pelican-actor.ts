import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Diễn viên Bồ Nông Khổng Lồ Cute (Pelican Actor)
 * - Thiết kế vector 100% nguyên bản theo style guide "Ai Bị Hút?"
 * - Mỏ vàng bơ to tướng và túi mỏ da co giãn đàn hồi phồng to theo số người
 * - Hiệu ứng vỗ cánh lượn sà, ngoạm mồi chomp và há to mỏ nhả người ra
 */
export class PelicanActor extends Container {
  public beakOpenRatio: number = 0; // 0 = ngậm mỏ, 1 = há hốc mồm
  public wingPhase: number = 0;
  public pouchLevel: number = 0; // Số lượng người đang nằm trong túi mỏ (0..N)

  public swallowedVictims: { sprite: PersonSprite; name: string }[] = [];

  // Các lớp đồ họa
  private bodyG = new Graphics();
  private leftWingG = new Graphics();
  private rightWingG = new Graphics();
  private headContainer = new Container();
  private upperBeakG = new Graphics();
  private lowerBeakG = new Graphics();
  private pouchG = new Graphics();
  private pouchVictimsContainer = new Container();
  private eyeG = new Graphics();
  private feetG = new Graphics();

  constructor() {
    super();

    // Thứ tự phân lớp:
    // 1. Cánh trái (phía sau)
    this.addChild(this.leftWingG);
    // 2. Chân màng cam
    this.addChild(this.feetG);
    // 3. Thân chim mập mạp
    this.addChild(this.bodyG);
    // 4. Cụm đầu & mỏ
    this.addChild(this.headContainer);
    // 5. Cánh phải (phía trước)
    this.addChild(this.rightWingG);

    // Trong cụm đầu:
    this.headContainer.addChild(this.pouchG);
    this.headContainer.addChild(this.pouchVictimsContainer);
    this.headContainer.addChild(this.lowerBeakG);
    this.headContainer.addChild(this.upperBeakG);
    this.headContainer.addChild(this.eyeG);

    this.headContainer.position.set(38, -25);

    this.renderBody();
    this.renderFeet();
    this.renderWings(0);
    this.updateBeakAndPouch();
  }

  /**
   * Vẽ thân bồ nông béo tròn mập mạp cute
   */
  private renderBody(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    this.bodyG.clear();

    // Thân hình quả lê nằm nghiêng màu kem nắng sớm
    this.bodyG
      .ellipse(0, 0, 52, 40)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Mảng ức mềm mại phớt hồng phấn
    this.bodyG
      .ellipse(14, 8, 28, 22)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });

    // Đuôi lông vũ 3 nhúm phía sau
    this.bodyG
      .moveTo(-45, -5)
      .lineTo(-65, -15)
      .lineTo(-52, -2)
      .lineTo(-68, 5)
      .lineTo(-46, 12)
      .closePath()
      .fill(WORLD_COLORS.accentPink)
      .stroke(strokeThick);
  }

  /**
   * Vẽ chân màng bơi lội
   */
  private renderFeet(): void {
    const strokeThick = { width: 2.2, color: WORLD_COLORS.strokePlum };
    this.feetG.clear();

    // Hai chân màng cam giấu sau thân khi bay
    this.feetG
      .roundRect(-12, 32, 12, 18, 4)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    this.feetG
      .roundRect(8, 30, 12, 18, 4)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
  }

  /**
   * Vẽ đôi cánh với góc vỗ dập dờn
   */
  public renderWings(angle: number): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };

    // Cánh trái (sau)
    this.leftWingG.clear();
    this.leftWingG.rotation = -angle * 0.8;
    this.leftWingG.position.set(-15, -15);
    this.leftWingG
      .moveTo(0, 0)
      .bezierCurveTo(-25, -45, 15, -60, 35, -40)
      .bezierCurveTo(45, -20, 30, -5, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Cánh phải (trước)
    this.rightWingG.clear();
    this.rightWingG.rotation = angle;
    this.rightWingG.position.set(10, -5);
    this.rightWingG
      .moveTo(0, 0)
      .bezierCurveTo(-15, -55, 35, -65, 55, -35)
      .bezierCurveTo(60, -15, 35, 5, 0, 0)
      .closePath()
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);

    // Viền lông cánh phớt hồng đào
    this.rightWingG
      .circle(42, -38, 7)
      .fill(WORLD_COLORS.accentPink);
  }

  /**
   * Cập nhật tư thế mỏ và kích thước túi mỏ đàn hồi
   */
  public updateBeakAndPouch(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };

    // Góc mở của mỏ trên và mỏ dưới
    const openAngle = this.beakOpenRatio * 0.65; // Lên đến ~37 độ

    // 1. MỎ TRÊN (Upper Beak)
    this.upperBeakG.clear();
    this.upperBeakG.rotation = -openAngle;
    this.upperBeakG
      .moveTo(0, -6)
      .lineTo(75, 2)
      .bezierCurveTo(84, 6, 82, 14, 72, 12)
      .lineTo(0, 6)
      .closePath()
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Đốm móng sừng nhỏ màu mận ở chóp mỏ
    this.upperBeakG
      .circle(76, 8, 3.5)
      .fill(WORLD_COLORS.strokePlum);

    // 2. MỎ DƯỚI (Lower Beak Frame)
    this.lowerBeakG.clear();
    this.lowerBeakG.rotation = openAngle * 0.9;
    this.lowerBeakG
      .moveTo(0, 6)
      .lineTo(68, 14)
      .lineTo(0, 14)
      .closePath()
      .stroke(strokeThick);

    // 3. TÚI MỎ ĐÀN HỒI (GULAR SAC / POUCH)
    // Phồng to theo pouchLevel (mỗi người phồng thêm 1 nấc)
    const expansion = Math.min(85, this.pouchLevel * 14);
    const pouchDropY = 22 + expansion;
    const pouchWidth = 55 + expansion * 0.45;

    this.pouchG.clear();
    this.pouchG
      .moveTo(4, 6)
      .bezierCurveTo(15, pouchDropY * 0.7, 30, pouchDropY, pouchWidth, pouchDropY * 0.9)
      .bezierCurveTo(pouchWidth * 0.8, 25, 65, 14, 60, 14)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Các đường gân co giãn trên túi da
    if (this.pouchLevel > 0) {
      this.pouchG
        .moveTo(22, 16)
        .quadraticCurveTo(30, pouchDropY * 0.8, 38, 24)
        .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum, alpha: 0.4 });
    }

    // 4. MẮT ANIME TO TRÒN CHỚP CHỚP
    this.eyeG.clear();
    // Vòng mắt tròn
    this.eyeG
      .circle(-6, -14, 9)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Đồng tử mắt màu mận
    this.eyeG
      .circle(-4, -14, 5.5)
      .fill(WORLD_COLORS.strokePlum);
    // Điểm sáng phản quang
    this.eyeG
      .circle(-6, -16, 2.2)
      .fill(0xffffff);

    // 5. HIỂN THỊ CÁC BÓNG NGƯỜI BÊN TRONG TÚI MỎ
    this.renderVictimsInPouch();
  }

  /**
   * Vẽ hình bóng chibi cựa quậy của các nhân vật đang nằm trong túi mỏ
   */
  private renderVictimsInPouch(): void {
    this.pouchVictimsContainer.removeChildren();

    const count = this.swallowedVictims.length;
    if (count === 0) return;

    const strokeThin = { width: 1.2, color: WORLD_COLORS.strokePlum };

    // Sắp xếp các đầu người nhỏ nhấp nhô trong bọc mỏ
    const maxShow = Math.min(6, count);
    for (let i = 0; i < maxShow; i++) {
      const g = new Graphics();
      const px = 18 + (i * 32) / Math.max(1, maxShow);
      const py = 22 + (i % 2) * 12;

      // Đầu tròn nhỏ xíu cựa quậy
      g.circle(px, py, 6.5)
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThin);

      // Mắt chấm tròn tò mò
      g.circle(px + 2, py - 1, 1.2).fill(WORLD_COLORS.strokePlum);

      this.pouchVictimsContainer.addChild(g);
    }

    // Nhãn tên người mới nhất nhấp nhô
    const latest = this.swallowedVictims[count - 1];
    if (latest) {
      try {
        const tagText = new Text({
          text: `"${latest.name}"`,
          style: {
            fontFamily: 'Baloo 2, cursive, sans-serif',
            fontSize: 10,
            fill: WORLD_COLORS.textBody,
            fontWeight: 'bold',
          },
        });
        tagText.anchor.set(0.5, 0.5);
        tagText.position.set(38, 48 + this.pouchLevel * 4);
        this.pouchVictimsContainer.addChild(tagText);
      } catch {
        /* ignore text add error in headless env */
      }
    }
  }

  /**
   * Cập nhật chuyển động bay và vỗ cánh
   */
  public updateFlight(dt: number): void {
    this.wingPhase += dt * 0.22;
    const flapAngle = Math.sin(this.wingPhase) * 0.45;
    this.renderWings(flapAngle);

    // Thân hơi nhấp nhô theo nhịp vỗ cánh
    this.bodyG.y = Math.sin(this.wingPhase) * 3;
    this.headContainer.y = -25 + Math.sin(this.wingPhase + 0.5) * 2;
  }

  /**
   * Ngoạm một nhân vật vào bọc mỏ
   */
  public swallowPerson(sprite: PersonSprite): void {
    const personName = sprite.person?.name || sprite.name || 'Bạn';
    this.swallowedVictims.push({ sprite, name: personName });
    this.pouchLevel++;
    this.updateBeakAndPouch();
  }

  /**
   * Nhả toàn bộ nhân vật ra ngoài cho màn kết quả
   */
  public regurgitate(): { sprite: PersonSprite; name: string }[] {
    const released = [...this.swallowedVictims];
    this.swallowedVictims = [];
    this.pouchLevel = 0;
    this.beakOpenRatio = 1.0; // Há hốc mồm to nhất
    this.updateBeakAndPouch();
    return released;
  }
}
