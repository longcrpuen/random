import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Hằng số cấu hình loại nón của Cụ Chó.
 * Dễ dàng chuyển đổi hoặc mở rộng sang các kiểu nón khác (vd. nón lá, mũ cối, nón rơm...).
 */
export type DogHeadwearType = 'non_la' | 'farmer_hat' | 'bucket_hat' | 'none';
export const DEFAULT_HEADWEAR_TYPE: DogHeadwearType = 'non_la';

/**
 * Diễn viên Cụ Chó Tiên Tri (Aura Dog Actor)
 * - Nhân vật gốc: Chú chó già hiền từ, râu bạc, chống gậy trúc, đội nón lá Việt Nam
 * - Xuất hiện lơ lửng giữa không trung (chân không chạm đất), chuyển động slow-motion thiền định
 * - Hào quang tỏa sáng xoay tròn (rotating sunburst aura), hạt lấp lánh (sparkles)
 * - Động tác gõ gậy tạo sóng năng lượng, hút người vào bao tải thần kỳ
 */
export class AuraDogActor extends Container {
  public headwearType: DogHeadwearType = DEFAULT_HEADWEAR_TYPE;

  // Lớp hào quang phía sau (Aura background)
  private auraContainer = new Container();
  private sunburstG = new Graphics();
  private haloRingsG = new Graphics();
  private sparklesG = new Graphics();

  // Bóng đổ lơ lửng dưới đất
  private groundShadowG = new Graphics();

  // Cụm thân nhân vật (Dog character)
  public dogBodyContainer = new Container();
  private tailG = new Graphics();
  private bodyG = new Graphics();
  private sackG = new Graphics();
  private feetG = new Graphics();
  private headContainer = new Container();
  private headG = new Graphics();
  private beardG = new Graphics();
  private hatG = new Graphics();
  private staffArmContainer = new Container();
  private staffG = new Graphics();
  private staffAuraG = new Graphics();

  // Hiệu ứng sóng gõ gậy (Staff ripple shockwave)
  public staffRippleG = new Graphics();

  // Biến trạng thái diễn hoạt
  public auraRotation: number = 0;
  public hoverOffset: number = 0;
  public nodAngle: number = 0;
  public staffAngle: number = 0;
  public sackBulge: number = 0;
  public absorbedCount: number = 0;

  // Hạt bụi tiên (sparkle particles)
  private sparkleParticles: Array<{
    x: number;
    y: number;
    size: number;
    alpha: number;
    speed: number;
    angle: number;
  }> = [];

  constructor(headwear: DogHeadwearType = DEFAULT_HEADWEAR_TYPE) {
    super();
    this.headwearType = headwear;

    // Thứ tự phân lớp:
    // 1. Bóng đổ dưới mặt đất (tách biệt để không bị bay theo thân)
    this.addChild(this.groundShadowG);

    // 2. Cụm hào quang rực rỡ phía sau
    this.addChild(this.auraContainer);
    this.auraContainer.addChild(this.sunburstG);
    this.auraContainer.addChild(this.haloRingsG);
    this.auraContainer.addChild(this.sparklesG);

    // 3. Sóng chấn động khi gõ gậy
    this.addChild(this.staffRippleG);

    // 4. Cụm thân Cụ Chó
    this.addChild(this.dogBodyContainer);

    // Trong cụm thân:
    // Đuôi sau thân
    this.dogBodyContainer.addChild(this.tailG);
    // Chân lơ lửng
    this.dogBodyContainer.addChild(this.feetG);
    // Áo thân
    this.dogBodyContainer.addChild(this.bodyG);
    // Bao tải đeo chéo vai
    this.dogBodyContainer.addChild(this.sackG);
    // Đầu và nón
    this.dogBodyContainer.addChild(this.headContainer);
    this.headContainer.addChild(this.headG);
    this.headContainer.addChild(this.beardG);
    this.headContainer.addChild(this.hatG);
    // Tay cầm gậy
    this.dogBodyContainer.addChild(this.staffArmContainer);
    this.staffArmContainer.addChild(this.staffG);
    this.staffArmContainer.addChild(this.staffAuraG);

    // Đặt vị trí các khớp
    this.headContainer.position.set(0, -32);
    this.staffArmContainer.position.set(22, -12);

    // Khởi tạo các hạt tiên lấp lánh
    for (let i = 0; i < 20; i++) {
      this.sparkleParticles.push({
        x: (Math.random() - 0.5) * 160,
        y: (Math.random() - 0.5) * 160 - 20,
        size: 1.5 + Math.random() * 3.5,
        alpha: 0.3 + Math.random() * 0.7,
        speed: 0.5 + Math.random() * 1.5,
        angle: Math.random() * Math.PI * 2,
      });
    }

    this.renderBaseGraphics();
    this.updateAura(0);
    this.updateHover(0);
  }

  /**
   * Vẽ tĩnh các bộ phận cơ bản
   */
  private renderBaseGraphics(): void {
    const strokeThick = { width: 2.8, color: WORLD_COLORS.strokePlum };
    const dogFurColor = 0xe09f5a; // Lông vàng nâu ấm áp của Cụ Chó
    const dogMuzzleColor = 0xffeedb; // Mõm và ức màu kem trắng

    // 1. Đuôi vẫy nhẹ phía sau
    this.tailG.clear();
    this.tailG
      .moveTo(-20, 10)
      .bezierCurveTo(-45, 5, -50, -18, -35, -22)
      .bezierCurveTo(-26, -24, -28, -5, -16, 5)
      .closePath()
      .fill(dogFurColor)
      .stroke(strokeThick);
    // Chóp đuôi trắng
    this.tailG.circle(-38, -18, 7).fill(0xffffff);

    // 2. Chân lơ lửng không chạm đất (tư thế khoanh/thả lỏng thiền)
    this.feetG.clear();
    // Chân trái
    this.feetG
      .roundRect(-16, 24, 14, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(-9, 40, 5).fill(dogMuzzleColor);

    // Chân phải
    this.feetG
      .roundRect(4, 24, 14, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(11, 40, 5).fill(dogMuzzleColor);

    // 3. Áo thiền / áo chẽn lãng khách
    this.bodyG.clear();
    // Thân áo màu ngọc bích nhạt (mintFresh) thanh tịnh
    this.bodyG
      .moveTo(-22, -10)
      .lineTo(22, -10)
      .lineTo(26, 26)
      .bezierCurveTo(0, 32, -15, 30, -26, 26)
      .closePath()
      .fill(WORLD_COLORS.mintFresh)
      .stroke(strokeThick);

    // Thắt lưng vải đỏ mận
    this.bodyG
      .roundRect(-24, 6, 48, 8, 3)
      .fill(WORLD_COLORS.accentPink)
      .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum });

    // Cổ áo chữ V tao nhã
    this.bodyG
      .moveTo(-12, -10)
      .lineTo(0, 4)
      .lineTo(12, -10)
      .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    // 4. Bao tải thần kỳ (vẽ ban đầu)
    this.renderSack();

    // 5. Đầu Cụ Chó
    this.headG.clear();
    // Khuôn mặt tròn phúc hậu
    this.headG
      .circle(0, 0, 26)
      .fill(dogFurColor)
      .stroke(strokeThick);

    // Hai tai cụp hiền lành
    this.headG
      .ellipse(-22, -18, 9, 14)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.headG
      .ellipse(22, -18, 9, 14)
      .fill(dogFurColor)
      .stroke(strokeThick);

    // Mõm tròn màu kem sáng
    this.headG
      .ellipse(0, 8, 16, 12)
      .fill(dogMuzzleColor)
      .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    // Mũi đen nhỏ
    this.headG
      .ellipse(0, 3, 5.5, 3.8)
      .fill(WORLD_COLORS.strokePlum);

    // Mắt cười híp tít (mắt hiền giả kiểu anime)
    this.headG
      .moveTo(-13, -2)
      .quadraticCurveTo(-9, -8, -5, -2)
      .stroke({ width: 2.8, color: WORLD_COLORS.strokePlum });
    this.headG
      .moveTo(5, -2)
      .quadraticCurveTo(9, -8, 13, -2)
      .stroke({ width: 2.8, color: WORLD_COLORS.strokePlum });

    // Má hồng đào
    this.headG.circle(-16, 7, 5).fill(WORLD_COLORS.accentPink);
    this.headG.circle(16, 7, 5).fill(WORLD_COLORS.accentPink);

    // 6. Râu ria tiên ông bạc trắng
    this.beardG.clear();
    // Lông mày dài bay bổng
    this.beardG
      .moveTo(-16, -11)
      .quadraticCurveTo(-24, -18, -28, -12)
      .stroke({ width: 2.6, color: 0xffffff });
    this.beardG
      .moveTo(16, -11)
      .quadraticCurveTo(24, -18, 28, -12)
      .stroke({ width: 2.6, color: 0xffffff });

    // Chòm râu cằm dài trắng muốt mềm mại
    this.beardG
      .moveTo(-10, 14)
      .bezierCurveTo(-14, 32, -4, 40, 0, 44)
      .bezierCurveTo(4, 40, 14, 32, 10, 14)
      .closePath()
      .fill(0xffffff)
      .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    // 7. Nón lá / Nón truyền thống
    this.renderHeadwear();

    // 8. Cánh tay cầm gậy trúc
    this.renderStaff();
  }

  /**
   * Vẽ NÓN LÁ chuẩn xác hoặc nón tùy chỉnh theo hằng số
   */
  public renderHeadwear(): void {
    const strokeThick = { width: 2.6, color: WORLD_COLORS.strokePlum };
    this.hatG.clear();

    if (this.headwearType === 'non_la') {
      // NÓN LÁ VIỆT NAM HÌNH CHÓP NÓN TINH TẾ
      const hatBaseWidth = 74;
      const hatPeakY = -34;
      const hatBaseY = 2;

      // Thân nón vàng rơm sáng mộc mạc
      this.hatG
        .moveTo(0, hatPeakY)
        .lineTo(hatBaseWidth / 2, hatBaseY)
        .quadraticCurveTo(0, hatBaseY + 6, -hatBaseWidth / 2, hatBaseY)
        .closePath()
        .fill(WORLD_COLORS.sunButter)
        .stroke(strokeThick);

      // Các vành nan nón lá thanh mảnh
      const ribs = [0.3, 0.55, 0.8];
      ribs.forEach((ratio) => {
        const y = hatPeakY + (hatBaseY - hatPeakY) * ratio;
        const w = (hatBaseWidth * ratio) / 2;
        this.hatG
          .moveTo(-w, y)
          .quadraticCurveTo(0, y + 4 * ratio, w, y)
          .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum, alpha: 0.45 });
      });

      // Chóp nón
      this.hatG.circle(0, hatPeakY, 3.5).fill(WORLD_COLORS.strokePlum);

      // Quai nón hồng điều mềm mại dưới cằm
      this.hatG
        .moveTo(-18, hatBaseY - 2)
        .quadraticCurveTo(0, hatBaseY + 16, 18, hatBaseY - 2)
        .stroke({ width: 2, color: WORLD_COLORS.accentPink });
    } else if (this.headwearType === 'farmer_hat') {
      // Kiểu nón tròn rộng vành
      this.hatG
        .ellipse(0, -18, 42, 10)
        .fill(WORLD_COLORS.sunButter)
        .stroke(strokeThick);
      this.hatG
        .ellipse(0, -24, 20, 10)
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThick);
    }
  }

  /**
   * Vẽ bao tải phép thuật đeo chéo vai
   */
  public renderSack(): void {
    const strokeThick = { width: 2.4, color: WORLD_COLORS.strokePlum };
    this.sackG.clear();

    // Bao tải phồng to dần theo số người đã hút (sackBulge)
    const expansion = Math.min(28, this.absorbedCount * 5 + this.sackBulge * 10);
    const sackRadiusX = 20 + expansion * 0.7;
    const sackRadiusY = 24 + expansion;

    // Vị trí đeo chéo bên hông trái
    const sx = -24;
    const sy = 16;

    // Dây đeo chéo vai màu da cam
    this.sackG
      .moveTo(18, -6)
      .lineTo(sx + 6, sy - 10)
      .stroke({ width: 4.5, color: WORLD_COLORS.butter });

    // Bầu bao tải tròn mập
    this.sackG
      .ellipse(sx, sy, sackRadiusX, sackRadiusY)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Túi vá ngộ nghĩnh
    this.sackG
      .roundRect(sx - 10, sy, 14, 12, 3)
      .fill(WORLD_COLORS.accentPink)
      .stroke({ width: 1.4, color: WORLD_COLORS.strokePlum });

    // Dây rút cổ bao tải
    this.sackG
      .circle(sx + 6, sy - sackRadiusY + 6, 4)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
  }

  /**
   * Vẽ gậy trúc tiên ông và quả hồ lô ngọc phát sáng
   */
  private renderStaff(): void {
    const strokeThick = { width: 2, color: WORLD_COLORS.strokePlum };
    this.staffG.clear();

    // Thân gậy trúc uốn lượn phong trần
    this.staffG
      .moveTo(0, -25)
      .lineTo(4, 55)
      .stroke({ width: 4.8, color: WORLD_COLORS.butter });

    // Các đốt trúc
    [-10, 10, 30].forEach((y) => {
      this.staffG
        .roundRect(-1, y, 7, 3, 1)
        .fill(WORLD_COLORS.strokePlum);
    });

    // Đầu gậy gắn hồ lô tiên phong (Double Gourd)
    // Bầu dưới
    this.staffG
      .circle(0, -32, 8)
      .fill(WORLD_COLORS.sunButter)
      .stroke(strokeThick);
    // Bầu trên
    this.staffG
      .circle(0, -44, 5.5)
      .fill(WORLD_COLORS.sunButter)
      .stroke(strokeThick);
    // Nút hồ lô
    this.staffG.circle(0, -50, 3).fill(WORLD_COLORS.mintFresh);

    // Vòng phát sáng tại đỉnh gậy
    this.staffAuraG.clear();
    this.staffAuraG
      .circle(0, -38, 16)
      .fill({ color: WORLD_COLORS.sunButter, alpha: 0.35 });
  }

  /**
   * Cập nhật chuyển động hào quang (Aura animation)
   */
  public updateAura(timeSec: number): void {
    this.auraRotation += 0.015;

    // 1. Tia sáng Sunburst xoay tròn (16 tia)
    this.sunburstG.clear();
    const rayCount = 16;
    const innerR = 45;
    const outerR = 145;
    const halfAngle = (Math.PI * 2) / rayCount / 2.8;

    for (let i = 0; i < rayCount; i++) {
      const angle = this.auraRotation + (i * Math.PI * 2) / rayCount;
      const x1 = Math.cos(angle - halfAngle) * innerR;
      const y1 = Math.sin(angle - halfAngle) * innerR - 15;
      const x2 = Math.cos(angle) * outerR;
      const y2 = Math.sin(angle) * outerR - 15;
      const x3 = Math.cos(angle + halfAngle) * innerR;
      const y3 = Math.sin(angle + halfAngle) * innerR - 15;

      this.sunburstG
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .lineTo(x3, y3)
        .closePath()
        .fill({ color: WORLD_COLORS.sunButter, alpha: 0.22 });
    }

    // 2. Các vòng Halo đồng tâm nhấp nhô
    this.haloRingsG.clear();
    const pulse1 = Math.sin(timeSec * 3) * 6;
    const pulse2 = Math.cos(timeSec * 2.5) * 8;

    this.haloRingsG
      .circle(0, -15, 68 + pulse1)
      .stroke({ width: 3, color: WORLD_COLORS.sunButter, alpha: 0.75 });

    this.haloRingsG
      .circle(0, -15, 96 + pulse2)
      .stroke({ width: 2, color: WORLD_COLORS.mintFresh, alpha: 0.45 });

    this.haloRingsG
      .circle(0, -15, 128 + pulse1 * 0.5)
      .stroke({ width: 1.5, color: WORLD_COLORS.accentPink, alpha: 0.3 });

    // 3. Các hạt tiên (sparkle dust) lơ lửng quanh cụ
    this.sparklesG.clear();
    this.sparkleParticles.forEach((p) => {
      p.angle += p.speed * 0.02;
      const px = p.x + Math.cos(p.angle) * 12;
      const py = p.y + Math.sin(p.angle) * 12;

      // Ngôi sao 4 cánh nhỏ lấp lánh
      this.sparklesG
        .rect(px - p.size / 2, py - p.size / 2, p.size, p.size)
        .fill({ color: 0xffffff, alpha: p.alpha });
    });
  }

  /**
   * Cập nhật trạng thái bay lơ lửng (Floating Slow-Motion)
   * Chân Cụ Chó không chạm đất, bồng bềnh êm ái
   */
  public updateHover(timeSec: number): void {
    // Nhấp nhô bồng bềnh
    this.hoverOffset = Math.sin(timeSec * 2.8) * 8 - 25; // Cao hơn mặt đất ~25px
    this.dogBodyContainer.position.y = this.hoverOffset;

    // Đuôi vẫy thong dong
    this.tailG.rotation = Math.sin(timeSec * 2) * 0.15;

    // Bóng đổ trên mặt đất (co giãn theo độ cao lơ lửng)
    this.groundShadowG.clear();
    const shadowScale = 1 - (this.hoverOffset + 25) / 100;
    this.groundShadowG
      .ellipse(0, 48, 38 * shadowScale, 10 * shadowScale)
      .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.25 * shadowScale });

    // Cập nhật gật đầu
    this.headContainer.rotation = this.nodAngle;

    // Cập nhật góc tay cầm gậy
    this.staffArmContainer.rotation = this.staffAngle;
  }

  /**
   * Kích hoạt động tác gõ gậy (Staff Tap Animation)
   */
  public triggerStaffTapWave(progress: number): void {
    // progress từ 0 đến 1
    this.staffRippleG.clear();
    if (progress <= 0 || progress >= 1) return;

    const maxRadius = 140;
    const r = progress * maxRadius;
    const alpha = (1 - progress) * 0.85;

    // Sóng chấn động hình elip trên mặt đất
    this.staffRippleG
      .ellipse(24, 48, r, r * 0.35)
      .stroke({ width: 3.5 * (1 - progress), color: WORLD_COLORS.sunButter, alpha });

    // Vòng thứ 2 màu ngọc bích
    if (progress > 0.15) {
      const r2 = (progress - 0.15) * maxRadius;
      this.staffRippleG
        .ellipse(24, 48, r2, r2 * 0.35)
        .stroke({ width: 2 * (1 - progress), color: WORLD_COLORS.mintFresh, alpha: alpha * 0.7 });
    }
  }

  /**
   * Hút thêm người vào bao tải
   */
  public absorbVictim(sprite: PersonSprite): void {
    this.absorbedCount++;
    this.sackBulge = 1.0;
    this.renderSack();

    // Ẩn người đã bị hút
    sprite.root.visible = false;
  }

  /**
   * Cụ Chó gật đầu chào từ tốn
   */
  public nodSage(): void {
    this.nodAngle = 0.22;
  }
}
