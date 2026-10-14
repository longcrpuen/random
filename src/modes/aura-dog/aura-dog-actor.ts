import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person } from '../../core/types';

/**
 * Tính toán tọa độ thực tế của điểm cổ áo (collar point) của nhân vật theo từng frame.
 * Tuyệt đối không tween rời rạc, luôn bám theo chuyển động của nhân vật.
 */
export function getPersonCollarPosition(sprite: PersonSprite): { x: number; y: number } {
  if (sprite.root.parent) {
    try {
      const p = sprite.root.toGlobal({ x: 0, y: -10 });
      return { x: p.x, y: p.y };
    } catch {
      // fallback
    }
  }
  return {
    x: sprite.root.position.x,
    y: sprite.root.position.y - 10 * (sprite.root.scale?.y || 1),
  };
}

/**
 * Hằng số cấu hình loại nón của Cụ Chó.
 * Dễ dàng chuyển đổi hoặc mở rộng sang các kiểu nón khác (vd. nón lá, mũ cối, nón rơm...).
 */
export type DogHeadwearType = 'non_la' | 'farmer_hat' | 'bucket_hat' | 'none';
export const DEFAULT_HEADWEAR_TYPE: DogHeadwearType = 'non_la';

/**
 * Diễn viên Cụ Chó Tiên Tri (Aura Dog Actor) — Phase 3d
 * - Thiết kế vector 100% nguyên bản theo style guide "Ai Bị Hút?"
 * - Mập mạp tròn trịa, nét viền mận #6B3A5B dày, khuôn mặt hiền từ phúc hậu, râu tóc bạc phơ
 * - Nón lá Việt Nam tinh xảo với các nan nón mộc mạc và gậy trúc hồ lô vàng
 * - Chiều cao chiếm 40-50% chiều cao màn hình, vầng hào quang rực rỡ xoay tròn phủ rộng tương ứng
 * - Bao tải nằm SAU LƯNG (layer phía sau thân, bám vào lưng, tuyệt đối không che mặt hay thân)
 * - Cơ chế bắt: Túm cổ áo / gậy móc -> nhấc bổng vùng vẫy -> vung ra sau bỏ vào bao
 * - Hoạt ảnh kéo dây rút bao: Dây rút và miệng bao thu hẹp khớp nhau từng frame (không tween rời)
 */
export class AuraDogActor extends Container {
  public headwearType: DogHeadwearType = DEFAULT_HEADWEAR_TYPE;

  // Chiều cao cơ sở khi scale = 1
  public readonly baseDogHeight: number = 135;

  // Lớp hào quang phía sau (Aura background)
  private auraContainer = new Container();
  private sunburstG = new Graphics();
  private haloRingsG = new Graphics();
  private sparklesG = new Graphics();

  // Bóng đổ lơ lửng dưới đất
  private groundShadowG = new Graphics();

  // Cụm thân nhân vật Cụ Chó
  public dogBodyContainer = new Container();

  // Thứ tự phân lớp trong cụm thân:
  // 1. Bao tải thần (NẰM SAU LƯNG - Layer sau thân)
  public sackContainer = new Container();
  private sackG = new Graphics();
  private sackMouthG = new Graphics();
  private sackDrawstringG = new Graphics();

  // 2. Đuôi vẫy phía sau
  private tailG = new Graphics();

  // 3. Chân thiền lơ lửng
  private feetG = new Graphics();

  // 4. Thân áo lãng khách
  private bodyG = new Graphics();
  private strapG = new Graphics(); // Quai đeo vai chéo qua áo

  // 5. Cụm đầu, râu, nón lá
  private headContainer = new Container();
  private headG = new Graphics();
  private beardG = new Graphics();
  private hatG = new Graphics();

  // 6. Cánh tay cầm gậy trúc hồ lô
  private staffArmContainer = new Container();
  private staffG = new Graphics();
  private staffAuraG = new Graphics();

  // 7. Cánh tay với/túm phía trước
  private hookArmG = new Graphics();

  // Hiệu ứng sóng gõ gậy (Staff ripple shockwave)
  public staffRippleG = new Graphics();

  // Biến trạng thái diễn hoạt
  public auraRotation: number = 0;
  public hoverOffset: number = 0;
  public nodAngle: number = 0;
  public staffAngle: number = 0;
  public hookArmProgress: number = 0; // 0 = giấu/thả lỏng, 1 = vươn ra túm
  public sackBulge: number = 0; // Độ phồng nảy rung của bao tải
  public absorbedCount: number = 0;
  public cinchRatio: number = 0; // 0 = mở miệng bao, 1 = thắt chặt dây rút
  public capturedPersonIds: string[] = []; // Danh sách ID người đã bị bắt vào giỏ (theo đúng thứ tự)
  public capturedPersons: Person[] = []; // Danh sách Person đã bị bắt
  public capturedSprites: PersonSprite[] = []; // Danh sách sprite đã bị bắt

  // Hạt bụi tiên lấp lánh (sparkle particles)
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

    // Phân lớp tổng thể:
    // 1. Bóng đổ trên mặt đất (không bay theo dao động của cụ)
    this.addChild(this.groundShadowG);

    // 2. Cụm hào quang rực rỡ mở rộng
    this.addChild(this.auraContainer);
    this.auraContainer.addChild(this.sunburstG);
    this.auraContainer.addChild(this.haloRingsG);
    this.auraContainer.addChild(this.sparklesG);

    // 3. Sóng chấn động khi gõ gậy
    this.addChild(this.staffRippleG);

    // 4. Cụm thân Cụ Chó
    this.addChild(this.dogBodyContainer);

    // Trong cụm thân (ĐẢM BẢO BAO TẢI Ở LỚP SAU THÂN):
    // Layer 1: Bao tải sau lưng
    this.dogBodyContainer.addChild(this.sackContainer);
    this.sackContainer.addChild(this.sackG);
    this.sackContainer.addChild(this.sackMouthG);
    this.sackContainer.addChild(this.sackDrawstringG);

    // Layer 2: Đuôi
    this.dogBodyContainer.addChild(this.tailG);

    // Layer 3: Chân
    this.dogBodyContainer.addChild(this.feetG);

    // Layer 4: Thân áo
    this.dogBodyContainer.addChild(this.bodyG);
    this.dogBodyContainer.addChild(this.strapG);

    // Layer 5: Đầu và nón
    this.dogBodyContainer.addChild(this.headContainer);
    this.headContainer.addChild(this.headG);
    this.headContainer.addChild(this.beardG);
    this.headContainer.addChild(this.hatG);

    // Layer 6: Tay cầm gậy
    this.dogBodyContainer.addChild(this.staffArmContainer);
    this.staffArmContainer.addChild(this.staffG);
    this.staffArmContainer.addChild(this.staffAuraG);

    // Layer 7: Tay với/túm
    this.dogBodyContainer.addChild(this.hookArmG);

    // Thiết lập vị trí các khớp
    this.headContainer.position.set(0, -32);
    this.staffArmContainer.position.set(22, -12);

    // Khởi tạo các hạt tiên lấp lánh (30 hạt phủ rộng)
    for (let i = 0; i < 30; i++) {
      this.sparkleParticles.push({
        x: (Math.random() - 0.5) * 240,
        y: (Math.random() - 0.5) * 240 - 25,
        size: 1.8 + Math.random() * 4.2,
        alpha: 0.35 + Math.random() * 0.65,
        speed: 0.6 + Math.random() * 1.8,
        angle: Math.random() * Math.PI * 2,
      });
    }

    this.renderBaseGraphics();
    this.updateAura(0);
    this.updateHover(0);
  }

  /**
   * Thiết lập chiều cao mục tiêu cho Cụ Chó (chiếm 40-50% chiều cao màn hình)
   */
  public setTargetHeight(targetHeight: number): void {
    const s = Math.max(0.7, targetHeight / this.baseDogHeight);
    this.scale.set(s, s);
  }

  /**
   * Lấy chiều cao thực tế của Cụ Chó
   */
  public getDogHeight(): number {
    return this.baseDogHeight * Math.abs(this.scale.y);
  }

  /**
   * Vẽ tĩnh các bộ phận cơ bản
   */
  private renderBaseGraphics(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const dogFurColor = 0xe09f5a; // Lông vàng nâu ấm áp của Cụ Chó
    const dogMuzzleColor = 0xffeedb; // Mõm và ức màu kem trắng

    // 1. Đuôi vẫy nhẹ phía sau
    this.tailG.clear();
    this.tailG
      .moveTo(-20, 10)
      .bezierCurveTo(-46, 5, -52, -18, -36, -22)
      .bezierCurveTo(-26, -24, -28, -5, -16, 5)
      .closePath()
      .fill(dogFurColor)
      .stroke(strokeThick);
    // Chóp đuôi trắng
    this.tailG.circle(-38, -18, 7.5).fill(0xffffff);

    // 2. Chân lơ lửng không chạm đất (tư thế khoanh/thả lỏng thiền)
    this.feetG.clear();
    // Chân trái
    this.feetG
      .roundRect(-16, 24, 15, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(-8.5, 40, 5.5).fill(dogMuzzleColor);

    // Chân phải
    this.feetG
      .roundRect(4, 24, 15, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(11.5, 40, 5.5).fill(dogMuzzleColor);

    // 3. Áo thiền / áo chẽn lãng khách
    this.bodyG.clear();
    // Thân áo màu ngọc bích thanh tịnh
    this.bodyG
      .moveTo(-24, -10)
      .lineTo(24, -10)
      .lineTo(28, 26)
      .bezierCurveTo(0, 34, -16, 32, -28, 26)
      .closePath()
      .fill(WORLD_COLORS.mint)
      .stroke(strokeThick);

    // Thắt lưng vải đỏ mận
    this.bodyG
      .roundRect(-26, 6, 52, 9, 3)
      .fill(WORLD_COLORS.accentPink)
      .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    // Cổ áo chữ V tao nhã
    this.bodyG
      .moveTo(-13, -10)
      .lineTo(0, 5)
      .lineTo(13, -10)
      .stroke({ width: 2.2, color: WORLD_COLORS.strokePlum });

    // Quai đeo bao tải màu da cam vắt chéo qua vai
    this.strapG.clear();
    this.strapG
      .moveTo(16, -9)
      .lineTo(-24, 10)
      .stroke({ width: 5.5, color: WORLD_COLORS.butter });
    this.strapG
      .moveTo(16, -9)
      .lineTo(-24, 10)
      .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    // 4. Bao tải nằm sau lưng
    this.renderSack();

    // 5. Khuôn mặt Cụ Chó
    this.headG.clear();
    // Khuôn mặt tròn phúc hậu
    this.headG
      .circle(0, 0, 27)
      .fill(dogFurColor)
      .stroke(strokeThick);

    // Hai tai cụp hiền từ
    this.headG
      .ellipse(-23, -18, 9.5, 15)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.headG
      .ellipse(23, -18, 9.5, 15)
      .fill(dogFurColor)
      .stroke(strokeThick);

    // Mõm tròn màu kem sáng
    this.headG
      .ellipse(0, 8, 17, 13)
      .fill(dogMuzzleColor)
      .stroke({ width: 2.2, color: WORLD_COLORS.strokePlum });

    // Mũi đen nhỏ xinh
    this.headG
      .ellipse(0, 3, 6, 4)
      .fill(WORLD_COLORS.strokePlum);

    // Mắt cười híp tít (mắt hiền giả kiểu anime)
    this.headG
      .moveTo(-14, -2)
      .quadraticCurveTo(-9, -9, -4, -2)
      .stroke({ width: 3, color: WORLD_COLORS.strokePlum });
    this.headG
      .moveTo(4, -2)
      .quadraticCurveTo(9, -9, 14, -2)
      .stroke({ width: 3, color: WORLD_COLORS.strokePlum });

    // Má hồng đào
    this.headG.circle(-16, 7, 5.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.75 });
    this.headG.circle(16, 7, 5.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.75 });

    // 6. Râu ria tiên ông bạc trắng
    this.beardG.clear();
    // Lông mày dài bay bổng
    this.beardG
      .moveTo(-16, -11)
      .quadraticCurveTo(-25, -20, -30, -13)
      .stroke({ width: 2.8, color: 0xffffff });
    this.beardG
      .moveTo(16, -11)
      .quadraticCurveTo(25, -20, 30, -13)
      .stroke({ width: 2.8, color: 0xffffff });

    // Chòm râu cằm dài trắng muốt mềm mại
    this.beardG
      .moveTo(-11, 14)
      .bezierCurveTo(-15, 34, -5, 44, 0, 48)
      .bezierCurveTo(5, 44, 15, 34, 11, 14)
      .closePath()
      .fill(0xffffff)
      .stroke({ width: 2.2, color: WORLD_COLORS.strokePlum });

    // 7. Nón lá / Nón truyền thống
    this.renderHeadwear();

    // 8. Cánh tay cầm gậy trúc
    this.renderStaff();

    // 9. Cánh tay vươn túm
    this.renderHookArm();
  }

  /**
   * Vẽ NÓN LÁ chuẩn xác hoặc nón tùy chỉnh theo hằng số
   */
  public renderHeadwear(): void {
    const strokeThick = { width: 2.8, color: WORLD_COLORS.strokePlum };
    this.hatG.clear();

    if (this.headwearType === 'non_la') {
      // NÓN LÁ VIỆT NAM HÌNH CHÓP NÓN TINH TẾ
      const hatBaseWidth = 78;
      const hatPeakY = -36;
      const hatBaseY = 3;

      // Thân nón vàng rơm sáng mộc mạc
      this.hatG
        .moveTo(0, hatPeakY)
        .lineTo(hatBaseWidth / 2, hatBaseY)
        .quadraticCurveTo(0, hatBaseY + 7, -hatBaseWidth / 2, hatBaseY)
        .closePath()
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThick);

      // Các vành nan nón lá thanh mảnh
      const ribs = [0.32, 0.58, 0.82];
      ribs.forEach((ratio) => {
        const y = hatPeakY + (hatBaseY - hatPeakY) * ratio;
        const w = (hatBaseWidth * ratio) / 2;
        this.hatG
          .moveTo(-w, y)
          .quadraticCurveTo(0, y + 4.5 * ratio, w, y)
          .stroke({ width: 1.4, color: WORLD_COLORS.strokePlum, alpha: 0.45 });
      });

      // Chóp nón
      this.hatG.circle(0, hatPeakY, 4).fill(WORLD_COLORS.strokePlum);

      // Quai nón hồng điều mềm mại dưới cằm
      this.hatG
        .moveTo(-19, hatBaseY - 2)
        .quadraticCurveTo(0, hatBaseY + 18, 19, hatBaseY - 2)
        .stroke({ width: 2.2, color: WORLD_COLORS.accentPink });
    } else if (this.headwearType === 'farmer_hat') {
      // Kiểu nón tròn rộng vành
      this.hatG
        .ellipse(0, -18, 44, 11)
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThick);
      this.hatG
        .ellipse(0, -25, 22, 11)
        .fill(WORLD_COLORS.butter)
        .stroke(strokeThick);
    }
  }

  /**
   * Vẽ GIỎ TRE ĐEO LƯNG (gùi) SAU LƯNG (Layer sau thân)
   * Giỏ tre đan nan mộc mạc phong cách Việt Nam, bám sát sau lưng, không bao giờ che mặt/thân kể cả khi Cụ quay ngang.
   * Đồng bộ từng frame: Độ co miệng giỏ, nắp đậy và độ dài dây rút cùng phụ thuộc vào cinchRatio.
   */
  public renderSack(): void {
    const strokeThick = { width: 2.6, color: WORLD_COLORS.strokePlum };
    this.sackG.clear();
    this.sackMouthG.clear();
    this.sackDrawstringG.clear();

    // Giỏ tre phồng to dần theo số người đã hút + độ rung nảy đàn hồi
    const expansion = Math.min(42, this.absorbedCount * 6 + this.sackBulge * 12);
    const jiggleX = Math.sin(this.sackBulge * Math.PI * 4) * (this.sackBulge * 4);
    const jiggleY = Math.cos(this.sackBulge * Math.PI * 4) * (this.sackBulge * 3);

    const sackRadiusX = 24 + expansion * 0.72;
    const sackRadiusY = 28 + expansion;

    // Vị trí gắn bám chặt vào SAU LƯNG (bên trái trục x khi cụ nhìn sang phải)
    const sx = -36 + jiggleX;
    const sy = 10 + jiggleY;

    // Thân giỏ tre đan mộc mạc màu vàng nứa ấm áp
    const bambooColor = 0xe2c48d; // Màu tre nứa vàng nhạt
    this.sackG
      .ellipse(sx, sy, sackRadiusX, sackRadiusY)
      .fill(bambooColor)
      .stroke(strokeThick);

    // Các vành cạp tre ngang tạo họa tiết đan lát truyền thống
    for (let i = 1; i <= 3; i++) {
      const ringY = sy - sackRadiusY + (sackRadiusY * 2 * i) / 4;
      const normalizedDist = Math.max(0, 1 - Math.pow((ringY - sy) / sackRadiusY, 2));
      const ringW = Math.sqrt(normalizedDist) * sackRadiusX;
      this.sackG
        .moveTo(sx - ringW + 2, ringY)
        .quadraticCurveTo(sx, ringY + 4, sx + ringW - 2, ringY)
        .stroke({ width: 1.4, color: WORLD_COLORS.strokePlum, alpha: 0.42 });
    }

    // Các nan tre đan dọc uốn cong theo bầu giỏ
    [-sackRadiusX * 0.45, 0, sackRadiusX * 0.45].forEach((offX) => {
      this.sackG
        .moveTo(sx + offX, sy - sackRadiusY + 8)
        .quadraticCurveTo(sx + offX * 1.1, sy, sx + offX * 0.75, sy + sackRadiusY - 5)
        .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum, alpha: 0.35 });
    });

    // Miếng vá hoạt hình có đường chỉ khâu ngộ nghĩnh giữ nét đáng yêu
    this.sackG
      .roundRect(sx - 12, sy, 16, 14, 3)
      .fill(WORLD_COLORS.accentPink)
      .stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });

    // Đường chỉ khâu chữ X
    this.sackG
      .moveTo(sx - 8, sy + 3).lineTo(sx - 2, sy + 9).stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });
    this.sackG
      .moveTo(sx - 2, sy + 3).lineTo(sx - 8, sy + 9).stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });

    // Tọa độ cổ và miệng giỏ tre (nơi người chui vào hoặc được rút dây/đậy nắp)
    const neckX = sx + 8;
    const neckY = sy - sackRadiusY + 6;

    // ==============================================================
    // ĐỒNG BỘ MIỆNG GIỎ & DÂY RÚT/NẮP ĐẬY TỪNG FRAME THEO cinchRatio (0 -> 1)
    // ==============================================================
    const openWidth = Math.max(4, 21 * (1 - this.cinchRatio * 0.85));
    const openHeight = Math.max(2, 9.5 * (1 - this.cinchRatio * 0.85));

    // Cạp miệng giỏ tre dày dặn bo tròn
    this.sackMouthG
      .ellipse(neckX, neckY, openWidth + 2.5, openHeight + 1.8)
      .fill(0xd4a056)
      .stroke(strokeThick);

    if (this.cinchRatio < 0.85) {
      // Khi miệng giỏ còn mở: Vùng tối bên trong nơi nuốt người vào giỏ
      this.sackMouthG
        .ellipse(neckX, neckY, openWidth * 0.75, openHeight * 0.65)
        .fill(WORLD_COLORS.textBody);
    } else {
      // Khi đã thắt chặt/đậy nắp: Nắp đan tre kín miệng khớp hoàn hảo với miệng giỏ
      this.sackMouthG
        .ellipse(neckX, neckY, openWidth + 1, openHeight + 0.8)
        .fill(WORLD_COLORS.butter)
        .stroke({ width: 1.8, color: WORLD_COLORS.strokePlum });
      this.sackMouthG
        .moveTo(neckX - 6, neckY).lineTo(neckX + 6, neckY).stroke({ width: 1.6, color: WORLD_COLORS.strokePlum });
      this.sackMouthG
        .moveTo(neckX, neckY - 3).lineTo(neckX, neckY + 3).stroke({ width: 1.6, color: WORLD_COLORS.strokePlum });
    }

    // Dây rút vàng bơ: Đầu dây gắn từ cổ bao neckX, neckY kéo dài đến tay Cụ Chó
    const cordPullEndX = neckX + 16 + this.cinchRatio * 22;
    const cordPullEndY = neckY + 12 + this.cinchRatio * 18;

    this.sackDrawstringG
      .moveTo(neckX, neckY)
      .quadraticCurveTo(
        (neckX + cordPullEndX) / 2 + 4,
        Math.min(neckY, cordPullEndY) - 6,
        cordPullEndX,
        cordPullEndY
      )
      .stroke({ width: 3.2, color: WORLD_COLORS.butter });

    this.sackDrawstringG
      .moveTo(neckX, neckY)
      .quadraticCurveTo(
        (neckX + cordPullEndX) / 2 + 4,
        Math.min(neckY, cordPullEndY) - 6,
        cordPullEndX,
        cordPullEndY
      )
      .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });

    // Hạt cườm gỗ/tua rua ở đầu dây rút
    this.sackDrawstringG.circle(cordPullEndX, cordPullEndY, 4.2).fill(WORLD_COLORS.butter).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
    this.sackDrawstringG.circle(cordPullEndX + 5, cordPullEndY + 6, 3.2).fill(WORLD_COLORS.accentPink).stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });
  }

  /**
   * Thiết lập tỉ lệ thắt dây rút bao/giỏ (0 = mở toang, 1 = thắt chặt)
   */
  public setDrawstringCinch(ratio: number): void {
    this.cinchRatio = Math.max(0, Math.min(1, ratio));
    this.renderSack();
  }

  /**
   * Lấy tọa độ toàn cục của miệng giỏ tre sau lưng
   */
  public getSackMouthPosition(): { x: number; y: number } {
    const expansion = Math.min(42, this.absorbedCount * 6 + this.sackBulge * 12);
    const sackRadiusY = 28 + expansion;
    const localX = (-36 + 8) * this.dogBodyContainer.scale.x;
    const localY = this.hoverOffset + (10 - sackRadiusY + 6);

    if (this.parent) {
      try {
        const p = this.sackContainer.toGlobal({ x: -36 + 8, y: 10 - sackRadiusY + 6 });
        return { x: p.x, y: p.y };
      } catch {
        // fallback
      }
    }

    return {
      x: this.x + localX * this.scale.x,
      y: this.y + localY * this.scale.y,
    };
  }

  /**
   * Lấy tọa độ toàn cục của đầu gậy trúc (staff tip)
   * Nơi thòng lọng được quăng ra theo từng frame
   */
  public getStaffTipPosition(): { x: number; y: number } {
    if (this.parent) {
      try {
        const p = this.staffArmContainer.toGlobal({ x: 0, y: -55 });
        return { x: p.x, y: p.y };
      } catch {
        // fallback
      }
    }
    const dir = this.dogBodyContainer.scale.x;
    const rad = this.staffArmContainer.rotation;
    const armX = 22 * dir;
    const armY = -12 + this.hoverOffset;
    const rotX = (-Math.sin(rad) * -55) * dir;
    const rotY = Math.cos(rad) * -55;
    return {
      x: this.x + (armX + rotX) * this.scale.x,
      y: this.y + (armY + rotY) * this.scale.y,
    };
  }

  /**
   * Vẽ gậy trúc tiên ông và quả hồ lô ngọc phát sáng
   */
  private renderStaff(): void {
    const strokeThick = { width: 2, color: WORLD_COLORS.strokePlum };
    this.staffG.clear();

    // Thân gậy trúc uốn lượn phong trần
    this.staffG
      .moveTo(0, -28)
      .lineTo(5, 58)
      .stroke({ width: 5.2, color: WORLD_COLORS.butter });

    // Các đốt trúc
    [-12, 10, 32].forEach((y) => {
      this.staffG
        .roundRect(-1.5, y, 8, 3.5, 1)
        .fill(WORLD_COLORS.strokePlum);
    });

    // Đầu gậy gắn hồ lô tiên phong (Double Gourd)
    // Bầu dưới
    this.staffG
      .circle(0, -35, 9)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
    // Bầu trên
    this.staffG
      .circle(0, -48, 6.2)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
    // Nút hồ lô ngọc bích
    this.staffG.circle(0, -55, 3.5).fill(WORLD_COLORS.mint);

    // Vòng phát sáng tại đỉnh gậy
    this.staffAuraG.clear();
    this.staffAuraG
      .circle(0, -42, 18)
      .fill({ color: WORLD_COLORS.butter, alpha: 0.38 });
  }

  /**
   * Vẽ cánh tay vươn túm người
   */
  private renderHookArm(): void {
    const strokeThick = { width: 2.6, color: WORLD_COLORS.strokePlum };
    const dogFurColor = 0xe09f5a;

    this.hookArmG.clear();
    if (this.hookArmProgress <= 0) return;

    // Tay vươn dài ra phía trước theo tiến trình hookArmProgress (0 -> 1)
    const reachX = 18 + this.hookArmProgress * 28;
    const reachY = -6 + Math.sin(this.hookArmProgress * Math.PI) * 12;

    this.hookArmG
      .moveTo(14, -8)
      .quadraticCurveTo(reachX * 0.6, reachY - 8, reachX, reachY)
      .stroke({ width: 7, color: dogFurColor });
    this.hookArmG
      .moveTo(14, -8)
      .quadraticCurveTo(reachX * 0.6, reachY - 8, reachX, reachY)
      .stroke(strokeThick);

    // Bàn chân/tay cụ xòe vuốt túm cổ áo
    this.hookArmG
      .circle(reachX, reachY, 7)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.hookArmG.circle(reachX + 3, reachY, 4).fill(0xffeedb);
  }

  /**
   * Đặt tư thế vươn tay/gậy móc túm cổ áo
   */
  public setHookPose(progress: number): void {
    this.hookArmProgress = Math.max(0, Math.min(1, progress));
    this.renderHookArm();
  }

  private sunburstInitialized = false;

  private initSunburstGraphics(): void {
    if (this.sunburstInitialized) return;
    this.sunburstG.clear();
    this.sunburstG.position.set(0, -15);
    const rayCount = 16;
    const innerR = 48;
    const outerR = 155;
    const halfAngle = (Math.PI * 2) / rayCount / 2.7;

    for (let i = 0; i < rayCount; i++) {
      const angle = (i * Math.PI * 2) / rayCount;
      const x1 = Math.cos(angle - halfAngle) * innerR;
      const y1 = Math.sin(angle - halfAngle) * innerR;
      const x2 = Math.cos(angle) * outerR;
      const y2 = Math.sin(angle) * outerR;
      const x3 = Math.cos(angle + halfAngle) * innerR;
      const y3 = Math.sin(angle + halfAngle) * innerR;

      this.sunburstG
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .lineTo(x3, y3)
        .closePath()
        .fill({ color: WORLD_COLORS.butter, alpha: 0.24 });
    }
    this.sunburstInitialized = true;
  }

  /**
   * Cập nhật chuyển động hào quang (Aura animation) mở rộng phủ quanh Cụ Chó
   */
  public updateAura(timeSec: number): void {
    this.auraRotation += 0.015;

    // Hệ số mở rộng hào quang theo kích thước Cụ Chó
    const auraScale = Math.max(1.1, this.getDogHeight() / 120);

    // 1. Tia sáng Sunburst xoay tròn (16 tia) - Tối ưu transform thay vì dựng lại geometry mỗi frame
    if (!this.sunburstInitialized) {
      this.initSunburstGraphics();
    }
    this.sunburstG.rotation = this.auraRotation;
    this.sunburstG.scale.set(auraScale, auraScale);

    // 2. Các vòng Halo đồng tâm nhấp nhô
    this.haloRingsG.clear();
    const pulse1 = Math.sin(timeSec * 3) * 6;
    const pulse2 = Math.cos(timeSec * 2.5) * 8;

    this.haloRingsG
      .circle(0, -15, 72 * auraScale + pulse1)
      .stroke({ width: 3.2, color: WORLD_COLORS.butter, alpha: 0.78 });

    this.haloRingsG
      .circle(0, -15, 105 * auraScale + pulse2)
      .stroke({ width: 2.2, color: WORLD_COLORS.mint, alpha: 0.5 });

    this.haloRingsG
      .circle(0, -15, 138 * auraScale + pulse1 * 0.5)
      .stroke({ width: 1.6, color: WORLD_COLORS.accentPink, alpha: 0.35 });

    // 3. Các hạt bụi tiên (sparkle dust) lơ lửng quanh cụ
    this.sparklesG.clear();
    this.sparkleParticles.forEach((p) => {
      p.angle += p.speed * 0.02;
      const px = p.x * auraScale + Math.cos(p.angle) * 14;
      const py = p.y * auraScale + Math.sin(p.angle) * 14;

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
    this.tailG.rotation = Math.sin(timeSec * 2) * 0.16;

    // Bóng đổ trên mặt đất (co giãn theo độ cao lơ lửng)
    this.groundShadowG.clear();
    const shadowScale = 1 - (this.hoverOffset + 25) / 100;
    this.groundShadowG
      .ellipse(0, 52, 44 * shadowScale, 11 * shadowScale)
      .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.28 * shadowScale });

    // Cập nhật gật đầu
    this.headContainer.rotation = this.nodAngle;

    // Cập nhật góc tay cầm gậy
    this.staffArmContainer.rotation = this.staffAngle;

    // Giảm dần độ rung nảy của bao tải nếu có
    if (this.sackBulge > 0) {
      this.sackBulge = Math.max(0, this.sackBulge - 0.035);
      this.renderSack();
    }
  }

  /**
   * Kích hoạt động tác gõ gậy (Staff Tap Animation)
   */
  public triggerStaffTapWave(progress: number): void {
    this.staffRippleG.clear();
    if (progress <= 0 || progress >= 1) return;

    const maxRadius = 150 * (this.getDogHeight() / 120);
    const r = progress * maxRadius;
    const alpha = (1 - progress) * 0.85;

    // Sóng chấn động hình elip trên mặt đất
    this.staffRippleG
      .ellipse(26, 50, r, r * 0.35)
      .stroke({ width: 3.8 * (1 - progress), color: WORLD_COLORS.butter, alpha });

    // Vòng thứ 2 màu ngọc bích
    if (progress > 0.15) {
      const r2 = (progress - 0.15) * maxRadius;
      this.staffRippleG
        .ellipse(26, 50, r2, r2 * 0.35)
        .stroke({ width: 2.2 * (1 - progress), color: WORLD_COLORS.mint, alpha: alpha * 0.7 });
    }
  }

  /**
   * Hút / bỏ thêm người vào giỏ tre sau lưng: giỏ phồng to và rung nhẹ
   * Ghi nhận người bị bắt vào danh sách theo đúng thứ tự
   */
  public absorbVictim(sprite: PersonSprite): void {
    this.absorbedCount++;
    this.sackBulge = 1.0;
    this.renderSack();

    // Ẩn người đã bị hút
    sprite.root.visible = false;
    if (sprite.bubble) {
      sprite.bubble.setVisible(false);
    }

    if (sprite.id) {
      this.capturedPersonIds.push(sprite.id);
    }
    if (sprite.person) {
      this.capturedPersons.push(sprite.person);
    }
    this.capturedSprites.push(sprite);
  }

  /**
   * Đặt lại trạng thái diễn viên Cụ Chó
   */
  public reset(): void {
    this.absorbedCount = 0;
    this.sackBulge = 0;
    this.cinchRatio = 0;
    this.hookArmProgress = 0;
    this.nodAngle = 0;
    this.staffAngle = 0;
    this.capturedPersonIds = [];
    this.capturedPersons = [];
    this.capturedSprites = [];
    this.renderSack();
    this.renderHookArm();
  }

  /**
   * Cụ Chó gật đầu chào từ tốn
   */
  public nodSage(): void {
    this.nodAngle = 0.24;
  }
}
