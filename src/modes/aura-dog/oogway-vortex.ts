import { Container, Graphics } from 'pixi.js';
import {
  SeasonThemeManager,
  getSeasonTheme,
  drawSeasonParticleShape,
  type SeasonThemeId,
} from '../../world/style/season-themes';

/**
 * Dữ liệu của một cánh hoa / chiếc lá / bông tuyết trong cơn lốc Oogway
 */
export interface PeachPetalItem {
  sprite: Graphics;
  radius: number;
  angle: number;
  angularSpeed: number;
  climbSpeed: number;
  heightOffset: number;
  color: number;
  baseAlpha: number;
}

/**
 * Bảng màu 100% Tông Hồng Đa Sắc Độ (5 Shades of Pink — 4B-05)
 */
export const PEACH_COLORS = [
  0xFFE5EC, // Sắc độ 1 (Hồng sương mai)
  0xFFC2D1, // Sắc độ 2 (Hồng phấn nhạt)
  0xFFB3C6, // Sắc độ 3 (Hồng anh đào)
  0xFF8FAB, // Sắc độ 4 (Hồng đào tươi)
  0xF72585, // Sắc độ 5 (Hồng cánh sen điểm nhấn)
];

/**
 * Hiệu ứng Lốc Xoáy Oogway Đa Mùa (Oogway Seasonal Vortex) — Phase 4.A & 4.Z (4Z-07)
 * - Tái hiện phân cảnh Đại sư Oogway đắc đạo (Kung Fu Panda 2008)
 * - 50–65 hạt theo mùa (Xuân: Hoa đào, Hạ: Lá xanh, Thu: Phong đỏ/ngân hạnh, Đông: Bông tuyết)
 * - Xoắn ốc trụ 3D (helical vortex) lượn quanh thân Cụ Chó (trước ngực và sau lưng)
 */
export class OogwayPeachVortex {
  public rootContainer = new Container();
  public backContainer = new Container();
  public frontContainer = new Container();

  public petals: PeachPetalItem[] = [];
  public readonly petalCount: number = 58; // 50–65 cánh hoa theo spec
  public currentSeason: SeasonThemeId = 'spring';

  constructor(count: number = 58, season?: SeasonThemeId) {
    this.petalCount = Math.max(50, Math.min(65, count));
    this.currentSeason = season || SeasonThemeManager.getSeason();
    this.rootContainer.label = 'OogwayPeachVortex';
    this.backContainer.label = 'Vortex_BackLayer';
    this.frontContainer.label = 'Vortex_FrontLayer';

    this.rootContainer.addChild(this.backContainer);
    this.rootContainer.addChild(this.frontContainer);

    this.initPetals();
  }

  public setSeason(seasonId: SeasonThemeId): void {
    if (this.currentSeason === seasonId && this.petals.length > 0) return;
    this.currentSeason = seasonId;
    this.initPetals();
  }

  private initPetals(): void {
    // Xóa các hạt cũ nếu có
    this.backContainer.removeChildren();
    this.frontContainer.removeChildren();
    this.petals.forEach((p) => p.sprite.destroy());
    this.petals = [];

    const theme = getSeasonTheme(this.currentSeason);
    const palette = theme.particlePalette || PEACH_COLORS;

    const strokeOptions = {
      width: 1.0,
      color: 0x6B3A5B,
      alpha: 0.35,
      join: 'round' as const,
      cap: 'round' as const,
    };

    for (let i = 0; i < this.petalCount; i++) {
      const color = palette[i % palette.length]!;
      const baseAlpha = 0.32 + Math.random() * 0.30; // 0.32 .. 0.62
      const g = new Graphics();

      if (theme.particleShape === 'sakura') {
        // Vẽ hình cánh hoa đào bầu dục có khía chữ V nhỏ ở đầu cánh (notched sakura petal)
        g.poly([
          0, 8,      // Đáy cánh hoa nhọn nhẹ
          -5.5, 1,   // Bụng trái bầu tròn
          -4.5, -6,  // Vai trái
          -2, -8.5,  // Đỉnh thùy trái
          0, -6,     // Khía chữ V ở đỉnh
          2, -8.5,   // Đỉnh thùy phải
          4.5, -6,   // Vai phải
          5.5, 1,    // Bụng phải bầu tròn
        ])
          .fill(color)
          .stroke(strokeOptions);
      } else {
        // Vẽ hình dáng hạt theo mùa (Hạ: lá xanh, Thu: lá phong, Đông: bông tuyết)
        drawSeasonParticleShape(g, theme.particleShape, 0, 0, 8.5, 0, color, 1.0, 0x6B3A5B);
      }

      // Tham số xoắn ốc phân bố đều
      const fraction = i / this.petalCount;
      const initialRadius = 140 + Math.random() * 120; // Bắt đầu từ vòng ngoài 140-260px
      const initialAngle = fraction * Math.PI * 2 + Math.random() * 0.5;
      const angularSpeed = 3.8 + (i % 7) * 0.24; // 3.8 .. 5.5 rad/s
      const climbSpeed = 75 + (i % 6) * 8.5; // 75 .. 120 px/s
      const heightOffset = 25 - fraction * 160; // Trải đều từ dưới chân (+25) lên đỉnh (-135)

      const petal: PeachPetalItem = {
        sprite: g,
        radius: initialRadius,
        angle: initialAngle,
        angularSpeed,
        climbSpeed,
        heightOffset,
        color,
        baseAlpha,
      };

      this.petals.push(petal);
      // Mặc định cho vào backContainer trước
      this.backContainer.addChild(g);
    }
  }

  /**
   * Cập nhật chuyển động xoắn ốc 3D của các cánh hoa/lá/tuyết quanh tâm Cụ Chó
   * @param dt Thời gian delta (giây)
   * @param elapsed Tổng thời gian đã trôi qua (giây)
   * @param dogX Tọa độ X của tâm Cụ Chó (mặc định 0 nếu nằm trong container Cụ Chó)
   * @param dogY Tọa độ Y của tâm Cụ Chó (mặc định 0 nếu nằm trong container Cụ Chó)
   */
  public update(dt: number, elapsed: number, dogX: number = 0, dogY: number = 0): void {
    const safeDt = Math.max(0.001, Math.min(0.05, dt));

    for (let i = 0; i < this.petals.length; i++) {
      const petal = this.petals[i]!;

      // 1. Bán kính thu hẹp dần từ ngoài xa tụ sát vào quanh thân Cụ Chó (40px..75px)
      const targetRadius = 40 + (i % 5) * 9 + Math.sin(elapsed * 2 + i) * 8;
      petal.radius += (targetRadius - petal.radius) * Math.min(1, safeDt * 2.8);

      // 2. Góc quay quanh trục dọc của Cụ Chó
      petal.angle += petal.angularSpeed * safeDt;

      // 3. Chiều cao xoáy cuộn từ dưới chân (Y_dog + 25) bốc lên qua nón lá (Y_dog - 135) rồi vòng lại
      petal.heightOffset -= petal.climbSpeed * safeDt;
      if (petal.heightOffset < -140) {
        petal.heightOffset = 30;
        petal.radius = 180 + Math.random() * 80; // Tái nhập từ vòng ngoài cuốn vào tâm
      }

      // 4. Chiều sâu 3D: -1 (sau lưng Cụ Chó) .. +1 (trước mặt Cụ Chó)
      const depthZ = Math.sin(petal.angle);

      // Tọa độ màn hình + sóng lượn mềm mại như dải lụa Kung Fu Panda
      petal.sprite.x = dogX + Math.cos(petal.angle) * petal.radius;
      petal.sprite.y = dogY + petal.heightOffset + Math.cos(petal.angle * 2) * 10;

      // 5. Giả lập chiều sâu 3D và tự xoay cánh hoa trong gió lốc
      const depthScale = 0.82 + 0.32 * ((depthZ + 1) * 0.5);
      petal.sprite.scale.set(depthScale * Math.cos(elapsed * 5 + i), depthScale);
      petal.sprite.rotation = petal.angle * 0.5 + Math.sin(elapsed * 4 + i) * 0.4;

      // 6. Đổi layer trước / sau Cụ Chó và điều chỉnh opacity trong suốt huyền ảo (4B-05)
      if (depthZ < 0) {
        petal.sprite.alpha = 0.28 + 0.14 * petal.baseAlpha;
        if (petal.sprite.parent !== this.backContainer) {
          this.backContainer.addChild(petal.sprite);
        }
      } else {
        petal.sprite.alpha = 0.45 + 0.18 * petal.baseAlpha;
        if (petal.sprite.parent !== this.frontContainer) {
          this.frontContainer.addChild(petal.sprite);
        }
      }
    }
  }

  public destroy(): void {
    this.rootContainer.destroy({ children: true });
    this.petals = [];
  }
}
