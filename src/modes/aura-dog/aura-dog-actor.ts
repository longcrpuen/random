import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person } from '../../core/types';
import { StyleKit, STROKE_COLOR } from '../../world/style/stylekit';
import type { ActorScaleSetting } from '../../world/stage';
import {
  SeasonThemeManager,
  getSeasonTheme,
  type SeasonThemeId,
} from '../../world/style/season-themes';
import { OogwayPeachVortex } from './oogway-vortex';
export { OogwayPeachVortex } from './oogway-vortex';

/**
 * 4F-10 & 4Z-07: Thiết kế lại Bệ Nâng của Cụ Chó thành "Đệm Mây Kẹo Bông Có Cánh Thiên Thần Cute" (đồng bộ theo mùa)
 */
export function drawCutePinkAngelCloudMount(
  gfx: Graphics,
  x: number,
  footY: number,
  elapsed: number,
  idx: number = 0,
  themeId?: SeasonThemeId
): void {
  const bob = Math.sin(elapsed * 5 + idx) * 3;
  const cy = footY + 6 + bob;
  const wingFlap = Math.sin(elapsed * 9 + idx) * 5;
  const currentTheme = getSeasonTheme(themeId || SeasonThemeManager.getSeason());
  const glowColor = currentTheme.particlePalette[3] || 0xFF8FAB;
  const cloudBg = currentTheme.particlePalette[0] || 0xFFE5EC;
  const blushColor = currentTheme.particlePalette[3] || 0xFF8FAB;

  // 1. Vầng sáng dịu nhẹ phía dưới đám mây theo mùa (không viền):
  gfx.ellipse(x, cy + 5, 36, 12)
    .fill({ color: glowColor, alpha: 0.28 });

  // 2. Đôi Cánh Thiên Thần Nhỏ (Mini Chibi Angel Wings) vỗ nhẹ ở 2 bên đám mây:
  for (const side of [-1, 1]) {
    gfx.moveTo(x + side * 22, cy - 2)
      .quadraticCurveTo(x + side * 38, cy - 14 - wingFlap, x + side * 34, cy + 2 - wingFlap * 0.5)
      .quadraticCurveTo(x + side * 28, cy + 8, x + side * 20, cy + 4)
      .closePath()
      .fill({ color: 0xFFF7F2 })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
  }

  // 3. Thân Đám Mây Kẹo Bông Bầu Bĩnh — VẼ BẰNG 1 ĐƯỜNG BAO DUY NHẤT (0 nét chồng chéo bên trong!):
  gfx.moveTo(x - 26, cy + 6)
    .bezierCurveTo(x - 32, cy - 2, x - 22, cy - 11, x - 12, cy - 8)
    .bezierCurveTo(x - 6, cy - 16, x + 6, cy - 16, x + 12, cy - 8)
    .bezierCurveTo(x + 22, cy - 11, x + 32, cy - 2, x + 26, cy + 6)
    .bezierCurveTo(x + 14, cy + 12, x - 14, cy + 12, x - 26, cy + 6)
    .closePath()
    .fill({ color: cloudBg })
    .stroke({ color: 0x6B3A5B, width: 2.6, join: 'round', cap: 'round' });

  // 4. Hai chấm má hồng theo màu mùa đáng yêu trên mặt đám mây (không viền):
  gfx.ellipse(x - 11, cy + 1, 4.5, 2.5).fill({ color: blushColor, alpha: 0.65 });
  gfx.ellipse(x + 11, cy + 1, 4.5, 2.5).fill({ color: blushColor, alpha: 0.65 });

  // 5. Ba hạt sao vàng bơ (#FFE082) nhỏ lấp lánh dưới đáy mây:
  for (let s = -1; s <= 1; s++) {
    const sy = cy + 14 + ((elapsed * 22 + s * 7 + idx * 5) % 12);
    const sx = x + s * 14;
    gfx.circle(sx, sy, 2.4).fill({ color: 0xFFE082, alpha: 0.85 });
  }
}

/**
 * 4E-05: Tương thích ngược với drawMysticPinkPedestal
 */
export function drawMysticPinkPedestal(
  gfx: Graphics,
  x: number,
  footY: number,
  elapsed: number,
  idx: number = 0
): void {
  drawCutePinkAngelCloudMount(gfx, x, footY, elapsed, idx);
}

/**
 * 4H-08: Đài Vân Vũ Hoàng Gia (Imperial Celestial Cloud Throne) dưới chân Cụ Chó
 * - Vẽ bằng 1 đường bao Silhouette liền mạch duy nhất (0 vòng tròn đè chồng lên nhau!)
 * - Kết hợp Đĩa Pháp Trận Ánh Kim (#FFE082), Đệm Mây Hồng Đào (#FFC2D1) và Ấn Ngọc Hoa Sen ở tâm
 */
export function drawOrnateSwirlingCloud(gfx: Graphics, elapsed: number, baseY: number = 38): void {
  const breath = Math.sin(elapsed * 3.2) * 2.5;
  const cy = baseY + breath * 0.45;
  const strokeMain = { color: 0x6B3A5B, width: 2.8, join: 'round' as const, cap: 'round' as const };

  // 1. Đĩa Pháp Trận Ánh Kim (Golden Celestial Halo Disk) tỏa sáng dưới đáy mây (không chồng nét):
  const pulse = 1 + Math.sin(elapsed * 4) * 0.04;
  gfx.ellipse(0, cy + 12, 72 * pulse, 16 * pulse)
    .fill({ color: 0xFFE082, alpha: 0.26 });
  gfx.ellipse(0, cy + 11, 64 * pulse, 13 * pulse)
    .stroke({ color: 0xFFE082, width: 2.0, alpha: 0.85 });

  // 2. Lớp đệm mây hồng đào (#FFC2D1) đỡ phía dưới tạo khối dày 3D sang trọng:
  gfx.moveTo(-52, cy + 7)
    .bezierCurveTo(-62, cy + 15, -24, cy + 20, 0, cy + 18)
    .bezierCurveTo(24, cy + 20, 62, cy + 15, 52, cy + 7)
    .closePath()
    .fill({ color: 0xFFC2D1 })
    .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });

  // 3. Thân Đài Mây Trắng Kem Chính (#FFF7F2) — 1 ĐƯỜNG BAO SILHOUETTE DUY NHẤT (5 múi mây đối xứng, 0 nét cắt bên trong!):
  gfx.moveTo(-54, cy + 6)
    // Múi cánh mây ngoài cùng bên trái:
    .bezierCurveTo(-68, cy + 4, -66, cy - 12, -46, cy - 11)
    // Múi mây tả hộ vệ:
    .bezierCurveTo(-44, cy - 24, -22, cy - 25, -16, cy - 15)
    // Múi mây trung tâm đỡ chân Cụ Chó:
    .bezierCurveTo(-10, cy - 28, 10, cy - 28, 16, cy - 15)
    // Múi mây hữu hộ vệ:
    .bezierCurveTo(22, cy - 25, 44, cy - 24, 46, cy - 11)
    // Múi cánh mây ngoài cùng bên phải:
    .bezierCurveTo(66, cy - 12, 68, cy + 4, 54, cy + 6)
    // Đáy mây uốn lượn 3 nhịp mềm mại khép kín:
    .bezierCurveTo(36, cy + 14, 16, cy + 12, 0, cy + 14)
    .bezierCurveTo(-16, cy + 12, -36, cy + 14, -54, cy + 6)
    .closePath()
    .fill({ color: 0xFFF7F2 })
    .stroke(strokeMain);

  // 4. Hai đường vân mây cuốn thư (Imperial Cloud Volutes) đối xứng 2 bên, tách biệt hoàn toàn không đè nhau:
  gfx.moveTo(-42, cy + 2)
    .bezierCurveTo(-34, cy + 6, -24, cy + 2, -26, cy - 5)
    .quadraticCurveTo(-28, cy - 9, -33, cy - 6)
    .stroke({ color: 0xFF8FAB, width: 2.4, cap: 'round' });

  gfx.moveTo(42, cy + 2)
    .bezierCurveTo(34, cy + 6, 24, cy + 2, 26, cy - 5)
    .quadraticCurveTo(28, cy - 9, 33, cy - 6)
    .stroke({ color: 0xFF8FAB, width: 2.4, cap: 'round' });

  // 5. Ấn Ngọc Hoa Sen Vàng (Golden Lotus Crest Gem) chính giữa mặt trước đài mây tạo điểm nhấn đẳng cấp:
  gfx.moveTo(0, cy - 9)
    .lineTo(6.5, cy - 1)
    .lineTo(0, cy + 7)
    .lineTo(-6.5, cy - 1)
    .closePath()
    .fill({ color: 0xFFE082 })
    .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
  gfx.circle(0, cy - 1, 2.2).fill({ color: 0xF72585 });
}

/**
 * 4E-05 & 4H-10: Vẽ phần tĩnh của Tráp Phong Ấn (thân gỗ, nắp vàng, dây thừng) — chỉ vẽ 1 lần khi scale thay đổi
 */
export function drawDemonHunterBackPackStatic(gfx: Graphics, scaleFactor: number = 1.0): void {
  const w = 30 * scaleFactor;
  const h = 58 * scaleFactor;
  gfx.roundRect(-w / 2, -h / 2, w, h, 10 * scaleFactor)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3 * scaleFactor });

  // Nắp miệng tráp mạ vàng (#FFE082) phát quang
  gfx.roundRect(-(w + 4 * scaleFactor) / 2, -h / 2 - 6 * scaleFactor, w + 4 * scaleFactor, 10 * scaleFactor, 4 * scaleFactor)
    .fill({ color: 0xFFE082 })
    .stroke({ color: 0x6B3A5B, width: 2.8 * scaleFactor });

  // Dây thừng phong ấn đỏ hồng (#F72585) đan chéo chữ X quanh thân bao đựng
  const leftX = -13 * scaleFactor;
  const rightX = 13 * scaleFactor;
  gfx.moveTo(leftX, -16 * scaleFactor).lineTo(rightX, 0)
    .moveTo(rightX, -16 * scaleFactor).lineTo(leftX, 0)
    .moveTo(leftX, 2 * scaleFactor).lineTo(rightX, 18 * scaleFactor)
    .moveTo(rightX, 2 * scaleFactor).lineTo(leftX, 18 * scaleFactor)
    .stroke({ color: 0xF72585, width: 3.2 * scaleFactor, cap: 'round' });
}

/**
 * 4H-10: Vẽ phần động của Tráp Phong Ấn (Lá bùa Ofuda bay phấp phới)
 */
export function drawDemonHunterBackPackDynamic(gfx: Graphics, elapsed: number, scaleFactor: number = 1.0): void {
  const rightX = 13 * scaleFactor;
  const flap = Math.sin(elapsed * 9) * 4 * scaleFactor;
  gfx.moveTo(rightX, -12 * scaleFactor)
    .quadraticCurveTo(rightX + 10 * scaleFactor, -8 * scaleFactor + flap * 0.5, rightX + 14 * scaleFactor, 2 * scaleFactor + flap)
    .lineTo(rightX + 7 * scaleFactor, 8 * scaleFactor + flap)
    .quadraticCurveTo(rightX + 4 * scaleFactor, -2 * scaleFactor + flap * 0.5, rightX - 2 * scaleFactor, -6 * scaleFactor)
    .closePath()
    .fill({ color: 0xFFF7F2 })
    .stroke({ color: 0x6B3A5B, width: 2 * scaleFactor });

  // Chữ bùa chu sa đỏ hồng trên lá bùa
  gfx.moveTo(rightX + 3 * scaleFactor, -6 * scaleFactor).lineTo(rightX + 9 * scaleFactor, 4 * scaleFactor + flap * 0.7)
    .stroke({ color: 0xF72585, width: 2 * scaleFactor });
}

/**
 * 4E-05: Vẽ Tráp Phong Ấn & Bầu Hồ Lô Thợ Săn Quỷ (Chainsaw Man Sealed Scroll-Gourd Case)
 */
export function drawDemonHunterBackPack(gfx: Graphics, elapsed: number, scaleFactor: number = 1.0): void {
  drawDemonHunterBackPackStatic(gfx, scaleFactor);
  drawDemonHunterBackPackDynamic(gfx, elapsed, scaleFactor);
}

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
 * Diễn viên Cụ Chó Tiên Tri (Aura Dog Actor) — Phase 3f
 * - Thiết kế vector 100% nguyên bản chuẩn StyleKit viền mận #6B3A5B bo tròn
 * - Mập mạp tròn trịa, nét viền mận thống nhất, khuôn mặt hiền từ phúc hậu, râu tóc bạc phơ
 * - Nón lá Việt Nam tinh xảo với các nan nón mộc mạc và gậy trúc hồ lô vàng
 * - Chiều cao chiếm 40-50% chiều cao màn hình, vầng hào quang rực rỡ xoay tròn phủ rộng tương ứng
 * - Kích thước Cụ Chó, thòng lọng và giỏ tre co giãn theo actorScale ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7)
 * - Bao tải / Giỏ tre nằm SAU LƯNG (layer index 0 phía sau thân, bám lưng, tuyệt đối không che mặt hay thân)
 * - Cơ chế bắt: Túm cổ áo / gậy móc -> nhấc bổng vùng vẫy (pose dangle khóa) -> vung ra sau bỏ vào giỏ
 * - Hoạt ảnh kéo dây rút bao: Dây rút và miệng bao thu hẹp khớp nhau từng frame (không tween rời)
 */
export class AuraDogActor extends Container {
  public headwearType: DogHeadwearType = DEFAULT_HEADWEAR_TYPE;

  // Chiều cao cơ sở khi scale = 1
  public readonly baseDogHeight: number = 135;

  // Tỉ lệ cỡ nhân vật (actorScale: 1.0 / 1.35 / 1.7)
  public actorScale: number = 1.35;
  public season: SeasonThemeId = 'spring';

  // Lớp hào quang phía sau (Aura background)
  private auraContainer = new Container();
  private sunburstG = new Graphics();
  private haloRingsG = new Graphics();
  private sparklesG = new Graphics();

  // Bóng đổ lơ lửng dưới đất
  private groundShadowG = new Graphics();

  // Lốc xoáy hoa đào Oogway 3D helical vortex quanh thân Cụ Chó (4A-14)
  public peachVortex = new OogwayPeachVortex(58);
  private lastAuraTime: number = 0;

  // Cụm thân nhân vật Cụ Chó
  public dogBodyContainer = new Container();

  // Thứ tự phân lớp trong cụm thân:
  // 1. Bao tải thần (NẰM SAU LƯNG - Layer sau thân)
  public sackContainer = new Container();
  public sackStaticG = new Graphics();
  public sackDynamicG = new Graphics();
  private sackG = new Graphics();
  private sackMouthG = new Graphics();
  private sackDrawstringG = new Graphics();
  private lastRenderedSackScale: number = -1;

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

    // Lốc xoáy hoa đào Oogway (Lớp sau Cụ Chó: depthZ < 0)
    this.addChild(this.peachVortex.backContainer);

    // 3. Sóng chấn động khi gõ gậy
    this.addChild(this.staffRippleG);

    // 4. Cụm thân Cụ Chó
    this.addChild(this.dogBodyContainer);

    // Lốc xoáy hoa đào Oogway (Lớp trước Cụ Chó: depthZ >= 0)
    this.addChild(this.peachVortex.frontContainer);

    // Trong cụm thân (ĐẢM BẢO BAO TẢI Ở LỚP SAU THÂN):
    // Layer 1: Bao tải sau lưng
    this.dogBodyContainer.addChild(this.sackContainer);
    this.sackContainer.addChild(this.sackStaticG);
    this.sackContainer.addChild(this.sackDynamicG);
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
   * Thiết lập hệ số cỡ nhân vật ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7)
   * Tự động co giãn kích thước giỏ tre sau lưng và các bộ phận phụ thuộc
   */
  public setActorScale(scale: number | ActorScaleSetting): void {
    if (typeof scale === 'string') {
      if (scale === 'vua') this.actorScale = 1.0;
      else if (scale === 'rat_lon') this.actorScale = 1.7;
      else this.actorScale = 1.35;
    } else if (typeof scale === 'number' && Number.isFinite(scale) && scale > 0) {
      this.actorScale = scale;
    }
    this.renderSack();
    this.renderStaff();
    this.renderHookArm();
  }

  /**
   * 4Z-07: Đồng bộ chủ đề 4 mùa (Season Theme) cho lốc xoáy hạt và hào quang
   */
  public setSeason(seasonId?: SeasonThemeId): void {
    const effective = seasonId || SeasonThemeManager.getSeason();
    this.season = effective;
    this.peachVortex.setSeason(effective);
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
   * Vẽ tĩnh các bộ phận cơ bản qua StyleKit viền mận #6B3A5B
   */
  private renderBaseGraphics(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(this.baseDogHeight);
    const strokeInner = StyleKit.getInnerStrokeOptions(this.baseDogHeight);
    const dogFurColor = 0xFFE082; // Chó Shiba màu vàng bơ #FFE082
    const dogMuzzleColor = 0xFFF7F2; // Mõm và ức màu kem trắng #FFF7F2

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
    this.tailG.circle(-38, -18, 7.5).fill(0xffffff).stroke(strokeInner);

    // 2. Chân lơ lửng không chạm đất (tư thế khoanh/thả lỏng thiền)
    this.feetG.clear();
    // Chân trái
    this.feetG
      .roundRect(-16, 24, 15, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(-8.5, 40, 5.5).fill(dogMuzzleColor).stroke(strokeInner);

    // Chân phải
    this.feetG
      .roundRect(4, 24, 15, 18, 6)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.feetG.circle(11.5, 40, 5.5).fill(dogMuzzleColor).stroke(strokeInner);

    // 3. Đạo bào lụa cổ chéo màu kem #FFF7F2 Đại Sư Cẩu Tông
    this.bodyG.clear();
    // Thân áo màu kem #FFF7F2
    this.bodyG
      .moveTo(-24, -10)
      .lineTo(24, -10)
      .lineTo(28, 26)
      .bezierCurveTo(0, 34, -16, 32, -28, 26)
      .closePath()
      .fill(0xFFF7F2)
      .stroke(strokeThick);

    // Đai lưng lụa hồng đào #FF8FAB
    this.bodyG
      .roundRect(-26, 6, 52, 9, 3)
      .fill(0xFF8FAB)
      .stroke(strokeInner);

    // Cổ áo cổ chéo viền xanh bạc hà #98E4D6
    this.bodyG
      .moveTo(-16, -10)
      .lineTo(4, 7)
      .stroke({ color: 0x98E4D6, width: 3.5 });
    this.bodyG
      .moveTo(16, -10)
      .lineTo(-2, 7)
      .stroke({ color: 0x98E4D6, width: 3.5 });

    // Quai đeo bao tải màu da cam vắt chéo qua vai
    this.strapG.clear();
    this.strapG
      .moveTo(16, -9)
      .lineTo(-24, 10)
      .stroke(StyleKit.getOuterStrokeOptions(this.baseDogHeight, { width: 5.5, color: WORLD_COLORS.butter }));
    this.strapG
      .moveTo(16, -9)
      .lineTo(-24, 10)
      .stroke(strokeInner);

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
      .stroke(strokeInner);

    // Mũi đen nhỏ xinh
    this.headG
      .ellipse(0, 3, 6, 4)
      .fill(STROKE_COLOR);

    // Mắt cười híp tít (mắt hiền giả kiểu anime)
    this.headG
      .moveTo(-14, -2)
      .quadraticCurveTo(-9, -9, -4, -2)
      .stroke(strokeThick);
    this.headG
      .moveTo(4, -2)
      .quadraticCurveTo(9, -9, 14, -2)
      .stroke(strokeThick);

    // Má hồng đào
    this.headG.circle(-16, 7, 5.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.75 });
    this.headG.circle(16, 7, 5.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.75 });

    // 6. Râu ria tiên ông bạc trắng
    this.renderBeard(0);

    // 7. Nón lá / Nón truyền thống
    this.renderHeadwear();

    // 8. Cánh tay cầm gậy trúc
    this.renderStaff();

    // 9. Cánh tay vươn túm
    this.renderHookArm();
  }

  /**
   * 4C-11: Râu ria và lông mày bay bổng theo sóng sin
   */
  public renderBeard(wave: number = 0): void {
    this.beardG.clear();
    const browStroke = {
      width: StyleKit.strokeFor(this.baseDogHeight, false),
      color: 0xffffff,
      join: 'round' as const,
      cap: 'round' as const,
    };
    const browWave = wave * 4;
    this.beardG
      .moveTo(-16, -11)
      .quadraticCurveTo(-25, -20 + browWave, -30, -13 + browWave)
      .stroke(browStroke);
    this.beardG
      .moveTo(16, -11)
      .quadraticCurveTo(25, -20 - browWave, 30, -13 - browWave)
      .stroke(browStroke);

    // Chòm râu cằm dài trắng muốt mềm mại phấp phới
    const beardTipX = Math.sin(wave * Math.PI) * 8;
    this.beardG
      .moveTo(-11, 14)
      .bezierCurveTo(-15, 34, -5 + beardTipX, 44, beardTipX, 48)
      .bezierCurveTo(5 + beardTipX, 44, 15, 34, 11, 14)
      .closePath()
      .fill(0xffffff)
      .stroke(StyleKit.getInnerStrokeOptions(this.baseDogHeight));
  }

  /**
   * Vẽ NÓN LÁ chuẩn xác hoặc nón tùy chỉnh theo hằng số qua StyleKit
   */
  public renderHeadwear(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(this.baseDogHeight);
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
          .stroke(StyleKit.getInnerStrokeOptions(this.baseDogHeight, { alpha: 0.45 }));
      });

      // Chóp nón
      this.hatG.circle(0, hatPeakY, 4).fill(STROKE_COLOR);

      // Quai nón hồng điều mềm mại dưới cằm
      this.hatG
        .moveTo(-19, hatBaseY - 2)
        .quadraticCurveTo(0, hatBaseY + 18, 19, hatBaseY - 2)
        .stroke({
          width: StyleKit.strokeFor(this.baseDogHeight, true),
          color: WORLD_COLORS.accentPink,
          join: 'round',
          cap: 'round',
        });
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
   * Vẽ GIỎ TRE ĐEO LƯNG (gùi) SAU LƯNG (Layer sau thân) qua StyleKit viền mận #6B3A5B
   * Kích thước co giãn linh hoạt theo actorScale ('vua' 1.0, 'lon' 1.35, 'rat_lon' 1.7)
   * Giỏ tre đan nan mộc mạc phong cách Việt Nam, bám sát sau lưng, không bao giờ che mặt/thân kể cả khi Cụ quay ngang.
   * Đồng bộ từng frame: Độ co miệng giỏ, nắp đậy và độ dài dây rút cùng phụ thuộc vào cinchRatio.
   */
  /**
   * 4E-05: Vẽ Tráp Phong Ấn & Bầu Hồ Lô Thợ Săn Quỷ (Chainsaw Man Sealed Scroll-Gourd Case) SAU LƯNG
   * Mang vibe Chainsaw Man (Aki Hayakawa + Hồ Lô Tiên) quấn dây thừng hồng #F72585 và bùa chú Ofuda bay phấp phới.
   */
  public renderSack(elapsed: number = 0): void {
    const scaleFactor = Math.max(0.65, Math.min(1.4, this.actorScale / 1.35));
    const t = elapsed || this.lastAuraTime || 0;

    // Vị trí gắn bám chặt vào SAU LƯNG Cụ Chó
    const sx = -24 * scaleFactor;
    const sy = -6 * scaleFactor;
    this.sackContainer.position.set(sx, sy);
    this.sackContainer.rotation = -0.28;

    // 4H-10: Chỉ vẽ lại phần tĩnh khi scale thay đổi
    if (Math.abs(scaleFactor - this.lastRenderedSackScale) > 0.001) {
      this.lastRenderedSackScale = scaleFactor;
      this.sackStaticG.clear();
      drawDemonHunterBackPackStatic(this.sackStaticG, scaleFactor);
    }

    // Phần động lá bùa bay phấp phới
    this.sackDynamicG.clear();
    drawDemonHunterBackPackDynamic(this.sackDynamicG, t, scaleFactor);

    this.sackG.clear();
    this.sackMouthG.clear();
    this.sackDrawstringG.clear();

    // Miệng tráp phong ấn khi mở / đóng
    const neckX = 0;
    const neckY = -36 * scaleFactor;

    if (this.cinchRatio < 0.85) {
      this.sackMouthG
        .ellipse(neckX, neckY, 14 * scaleFactor * (1 - this.cinchRatio * 0.5), 6 * scaleFactor * (1 - this.cinchRatio * 0.5))
        .fill({ color: 0xF72585, alpha: 0.85 });
    } else {
      this.sackMouthG
        .ellipse(neckX, neckY, 10 * scaleFactor, 5 * scaleFactor)
        .fill({ color: 0xFFE082 })
        .stroke({ color: 0x6B3A5B, width: 2 * scaleFactor });
    }
  }

  /**
   * Thiết lập tỉ lệ thắt dây rút bao/giỏ (0 = mở toang, 1 = thắt chặt)
   */
  public setDrawstringCinch(ratio: number): void {
    this.cinchRatio = Math.max(0, Math.min(1, ratio));
    this.renderSack();
  }

  /**
   * Lấy tọa độ toàn cục của miệng tráp phong ấn sau lưng
   */
  public getSackMouthPosition(): { x: number; y: number } {
    const scaleFactor = Math.max(0.65, Math.min(1.4, this.actorScale / 1.35));
    if (this.parent) {
      try {
        const p = this.sackContainer.toGlobal({
          x: 0,
          y: -36 * scaleFactor,
        });
        return { x: p.x, y: p.y };
      } catch {
        // fallback
      }
    }

    const dir = this.dogBodyContainer.scale.x;
    return {
      x: this.x - 24 * scaleFactor * dir * this.scale.x,
      y: this.y + (this.hoverOffset - 25 * scaleFactor) * this.scale.y,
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
    const rotX = -Math.sin(rad) * -55 * dir;
    const rotY = Math.cos(rad) * -55;
    return {
      x: this.x + (armX + rotX) * this.scale.x,
      y: this.y + (armY + rotY) * this.scale.y,
    };
  }

  public isGourdOpen: boolean = false;

  public setGourdOpen(open: boolean): void {
    this.isGourdOpen = open;
    this.renderStaff();
  }

  /**
   * 4C-11: Trượng gỗ đào Oogway uốn khúc, 2 nhánh hoa đào nở và Bầu Hồ Lô Tiên hình số 8
   */
  private renderStaff(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(this.baseDogHeight);
    const strokeInner = StyleKit.getInnerStrokeOptions(this.baseDogHeight);
    const scaleFactor = Math.max(0.65, Math.min(1.4, this.actorScale / 1.35));
    this.staffG.clear();

    // Thân trượng gỗ đào Oogway uốn khúc tự nhiên màu gỗ đào ấm
    this.staffG
      .moveTo(0, -28)
      .bezierCurveTo(4, -5, -3, 20, 5, 58)
      .stroke(StyleKit.getOuterStrokeOptions(this.baseDogHeight, {
        width: 5.5 * scaleFactor,
        color: 0xb5734c, // Gỗ đào
      }));

    // 2 Nhánh hoa đào hồng #FF8FAB nở trên đầu gậy
    // Nhánh 1 (bên phải)
    this.staffG
      .moveTo(2, -42)
      .quadraticCurveTo(8, -45, 14, -42)
      .stroke({ color: 0x6B3A5B, width: 2 });
    // Bông hoa đào 1
    const fx1 = 14;
    const fy1 = -42;
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      this.staffG.circle(fx1 + Math.cos(a) * 4, fy1 + Math.sin(a) * 4, 3.2).fill(0xFF8FAB);
    }
    this.staffG.circle(fx1, fy1, 2).fill(WORLD_COLORS.butter);

    // Nhánh 2 (bên trái)
    this.staffG
      .moveTo(-1, -30)
      .quadraticCurveTo(-7, -32, -12, -28)
      .stroke({ color: 0x6B3A5B, width: 2 });
    // Bông hoa đào 2
    const fx2 = -12;
    const fy2 = -28;
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      this.staffG.circle(fx2 + Math.cos(a) * 4, fy2 + Math.sin(a) * 4, 3.2).fill(0xFF8FAB);
    }
    this.staffG.circle(fx2, fy2, 2).fill(WORLD_COLORS.butter);

    // Đầu gậy gắn BẦU HỒ LÔ TIÊN hình số 8 màu vàng bơ #FFE082
    // Bầu dưới (lớn hơn)
    this.staffG
      .circle(0, -35, 9.5 * scaleFactor)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);
    // Bầu trên (nhỏ hơn)
    this.staffG
      .circle(0, -48, 6.5 * scaleFactor)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Dây thắt eo tua rua hồng cánh sen #F72585
    this.staffG
      .ellipse(0, -41.5, 4.5 * scaleFactor, 2.5 * scaleFactor)
      .fill(0xF72585)
      .stroke(strokeInner);
    this.staffG
      .moveTo(0, -41.5)
      .quadraticCurveTo(6 * scaleFactor, -37, 8 * scaleFactor, -30)
      .stroke({ color: 0xF72585, width: 2 * scaleFactor });
    this.staffG
      .moveTo(0, -41.5)
      .quadraticCurveTo(-4 * scaleFactor, -38, -6 * scaleFactor, -32)
      .stroke({ color: 0xF72585, width: 2 * scaleFactor });

    // Nút gỗ đỏ (gourdCork) đóng / mở
    if (this.isGourdOpen) {
      // Nút gỗ nảy bật lên trên
      this.staffG
        .circle(3 * scaleFactor, -68 * scaleFactor, 3.5 * scaleFactor)
        .fill(0xD90429)
        .stroke(strokeInner);
      // Hào quang tỏa sáng rực rỡ từ miệng hồ lô
      this.staffAuraG.clear();
      this.staffAuraG
        .circle(0, -55, 26 * scaleFactor)
        .fill({ color: 0xFF8FAB, alpha: 0.45 });
      this.staffAuraG
        .circle(0, -55, 16 * scaleFactor)
        .fill({ color: WORLD_COLORS.butter, alpha: 0.65 });
    } else {
      // Nút gỗ đóng chặt miệng hồ lô
      this.staffG
        .circle(0, -56 * scaleFactor, 3.5 * scaleFactor)
        .fill(0xD90429)
        .stroke(strokeInner);
      this.staffAuraG.clear();
      this.staffAuraG
        .circle(0, -42, 18 * scaleFactor)
        .fill({ color: WORLD_COLORS.butter, alpha: 0.38 });
    }
  }

  /**
   * Vẽ cánh tay vươn túm người qua StyleKit viền mận #6B3A5B
   */
  private renderHookArm(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(this.baseDogHeight);
    const strokeInner = StyleKit.getInnerStrokeOptions(this.baseDogHeight);
    const dogFurColor = 0xe09f5a;
    const scaleFactor = Math.max(0.65, Math.min(1.4, this.actorScale / 1.35));

    this.hookArmG.clear();
    if (this.hookArmProgress <= 0) return;

    // Tay vươn dài ra phía trước theo tiến trình hookArmProgress (0 -> 1)
    const reachX = (18 + this.hookArmProgress * 28) * scaleFactor;
    const reachY = (-6 + Math.sin(this.hookArmProgress * Math.PI) * 12) * scaleFactor;

    this.hookArmG
      .moveTo(14, -8)
      .quadraticCurveTo(reachX * 0.6, reachY - 8, reachX, reachY)
      .stroke(StyleKit.getOuterStrokeOptions(this.baseDogHeight, {
        width: 7 * scaleFactor,
        color: dogFurColor,
      }));
    this.hookArmG
      .moveTo(14, -8)
      .quadraticCurveTo(reachX * 0.6, reachY - 8, reachX, reachY)
      .stroke(strokeThick);

    // Bàn chân/tay cụ xòe vuốt túm cổ áo
    this.hookArmG
      .circle(reachX, reachY, 7 * scaleFactor)
      .fill(dogFurColor)
      .stroke(strokeThick);
    this.hookArmG
      .circle(reachX + 3, reachY, 4 * scaleFactor)
      .fill(0xffeedb)
      .stroke(strokeInner);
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
    const currentTheme = getSeasonTheme(this.season || SeasonThemeManager.getSeason());
    const seasonAuraColor = currentTheme.particlePalette[3] || WORLD_COLORS.accentPink;

    this.haloRingsG
      .circle(0, -15, 72 * auraScale + pulse1)
      .stroke(StyleKit.getOuterStrokeOptions(this.baseDogHeight, {
        color: WORLD_COLORS.butter,
        alpha: 0.78,
      }));

    this.haloRingsG
      .circle(0, -15, 105 * auraScale + pulse2)
      .stroke(StyleKit.getInnerStrokeOptions(this.baseDogHeight, {
        color: WORLD_COLORS.mint,
        alpha: 0.5,
      }));

    this.haloRingsG
      .circle(0, -15, 138 * auraScale + pulse1 * 0.5)
      .stroke(StyleKit.getInnerStrokeOptions(this.baseDogHeight, {
        color: seasonAuraColor,
        alpha: 0.40,
      }));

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

    // 4. Lốc xoáy cánh hoa đào Oogway 3D cuốn quanh thân Cụ Chó (4A-14)
    const dt = this.lastAuraTime > 0 ? Math.max(0.001, Math.min(0.05, timeSec - this.lastAuraTime)) : 0.016;
    this.lastAuraTime = timeSec;
    this.peachVortex.update(dt, timeSec, 0, 0);
  }

  /**
   * Cập nhật trạng thái bay lơ lửng (Floating Slow-Motion)
   * Chân Cụ Chó không chạm đất, bồng bềnh êm ái
   */
  public updateHover(timeSec: number): void {
    // Nhấp nhô bồng bềnh
    this.hoverOffset = Math.sin(timeSec * 2.8) * 8 - 25; // Cao hơn mặt đất ~25px
    this.dogBodyContainer.position.y = this.hoverOffset;

    // Râu ria và lông mày bay bổng theo sóng sin (4C-11)
    this.renderBeard(Math.sin(timeSec * 4.5) * 0.16);

    // Đuôi vẫy thong dong
    this.tailG.rotation = Math.sin(timeSec * 2) * 0.16;

    // Bóng đổ trên mặt đất (co giãn theo độ cao lơ lửng)
    this.groundShadowG.clear();
    const shadowScale = 1 - (this.hoverOffset + 25) / 100;
    this.groundShadowG
      .ellipse(0, 52, 44 * shadowScale, 11 * shadowScale)
      .fill({ color: STROKE_COLOR, alpha: 0.28 * shadowScale });

    // 4E-05: Mây Cuộn Phù Thế (Ornate Ukiyo-e Swirling Cloud) nhiều tầng xoắn ốc hoa mỹ
    drawOrnateSwirlingCloud(this.groundShadowG, timeSec, 38);

    // Cập nhật gật đầu
    this.headContainer.rotation = this.nodAngle;

    // Cập nhật góc tay cầm gậy
    this.staffArmContainer.rotation = this.staffAngle;

    // Giảm dần độ rung nảy của bao tải nếu có
    if (this.sackBulge > 0) {
      this.sackBulge = Math.max(0, this.sackBulge - 0.035);
    }

    // 4E-05: Cập nhật tráp phong ấn bùa chú bay phấp phới
    this.renderSack(timeSec);
  }

  /**
   * Kích hoạt động tác gõ gậy (Staff Tap Animation — 3 Zen Ripple Rings ánh hồng-vàng)
   */
  public triggerStaffTapWave(progress: number): void {
    this.staffRippleG.clear();
    if (progress <= 0 || progress >= 1) return;

    const maxRadius = 150 * (this.getDogHeight() / 120);
    const r = progress * maxRadius;
    const alpha = (1 - progress) * 0.85;

    // 1. Sóng chấn động vàng bơ #FFE082
    this.staffRippleG
      .ellipse(26, 50, r, r * 0.35)
      .stroke({ width: 3.8 * (1 - progress), color: WORLD_COLORS.butter, alpha, join: 'round', cap: 'round' });

    // 2. Vòng thứ 2 màu hồng đào #FF8FAB
    if (progress > 0.12) {
      const r2 = (progress - 0.12) * maxRadius;
      this.staffRippleG
        .ellipse(26, 50, r2, r2 * 0.35)
        .stroke({ width: 2.8 * (1 - progress), color: 0xFF8FAB, alpha: alpha * 0.8, join: 'round', cap: 'round' });
    }

    // 3. Vòng thứ 3 màu ngọc bích #98E4D6
    if (progress > 0.24) {
      const r3 = (progress - 0.24) * maxRadius;
      this.staffRippleG
        .ellipse(26, 50, r3, r3 * 0.35)
        .stroke({ width: 2.0 * (1 - progress), color: WORLD_COLORS.mint, alpha: alpha * 0.65, join: 'round', cap: 'round' });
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
