import { Container, Graphics, Text } from 'pixi.js';

/**
 * 4M-05 & 4M-06: Quản lý hiển thị Ký Hiệu Toán Học TOKT & Hoa Anh Đào Đẳng Cấp ở LAYER TRÊN CÙNG (zIndex = 950000):
 * - Nằm trên cả elevatedVictimLayer và ufoActor/dogActor
 * - Chế độ TOKT: 7 Ký hiệu Toán học 20px viền kép sắc nét bay xoắn ốc quanh từng nạn nhân
 * - Chế độ thường: 18 cánh hoa đào cỡ lớn (6.5..9.5px) + 2 dải lụa Oogway Silk Chi Ribbons
 */
export class VictimToktAndSakuraOverlay {
  public readonly container = new Container();
  public readonly backGlowGfx = new Graphics();
  public readonly frontRibbonAndPetalsGfx = new Graphics();
  public readonly mathTextContainer = new Container();
  private mathPool: Text[] = [];

  public static readonly SYMBOLS = ['∑', '∫', 'π', '∞', 'f(x)', 'Δ', '√', 'eˣ'];
  public static readonly COLORS = [0x98e4d6, 0xffb3c6, 0xffe082, 0xd8b4e2, 0xff8fab, 0x72c3dc];

  constructor() {
    this.container.label = 'VictimToktAndSakuraOverlay';
    this.container.sortableChildren = true;
    this.container.zIndex = 950000; // BẮT BUỘC NẰM TRÊN LAYER NGƯỜI ĐƯỢC BỐC!

    this.frontRibbonAndPetalsGfx.zIndex = 10;
    this.mathTextContainer.zIndex = 20;
    this.container.addChild(this.frontRibbonAndPetalsGfx, this.mathTextContainer);
  }

  private ensureMathPool(requiredCount: number): void {
    while (this.mathPool.length < requiredCount) {
      const idx = this.mathPool.length;
      const sym = VictimToktAndSakuraOverlay.SYMBOLS[idx % VictimToktAndSakuraOverlay.SYMBOLS.length]!;
      const col = VictimToktAndSakuraOverlay.COLORS[idx % VictimToktAndSakuraOverlay.COLORS.length]!;
      try {
        const t = new Text({
          text: sym,
          style: {
            fontFamily: "'Baloo 2', 'Nunito', sans-serif",
            fontSize: 20,
            fontWeight: '900',
            fill: col,
            stroke: { color: 0x6b3a5b, width: 4.0 },
          },
        });
        t.anchor.set(0.5, 0.5);
        t.visible = false;
        this.mathTextContainer.addChild(t);
        this.mathPool.push(t);
      } catch {
        break;
      }
    }
  }

  /**
   * Gọi mỗi frame trong cả UFO Mode (cho các nạn nhân đã đến lượt hút)
   * VÀ trong Aura-Dog Mode (cho các nạn nhân đang được nâng lên / căn chỉnh / bay hình nón):
   */
  public renderForActiveVictims(
    victims: Array<{ x: number; footY: number; progress: number }>,
    elapsedSec: number,
    isToktMode: boolean
  ): void {
    this.frontRibbonAndPetalsGfx.clear();
    const symbolsPerVictim = 7;

    if (isToktMode) {
      this.ensureMathPool(victims.length * symbolsPerVictim);
    }
    for (const node of this.mathPool) {
      node.visible = false;
    }

    victims.forEach((v, vIdx) => {
      if (v.progress <= 0.01) return;
      const alpha = Math.min(1, v.progress * 1.5);
      const bodyCenterY = v.footY - 28;

      if (isToktMode) {
        // CHẾ ĐỘ TOKT (Áp dụng cho cả UFO và Cụ Chó — Nổi rõ 100% trên Layer TRƯỚC nhân vật!):
        // 1. Vẽ 2 vòng quỹ đạo năng lượng toán học đan chéo quanh người:
        this.frontRibbonAndPetalsGfx
          .ellipse(v.x, bodyCenterY, 46, 16)
          .stroke({ color: 0x98e4d6, width: 2.5, alpha: 0.78 * alpha });
        this.frontRibbonAndPetalsGfx
          .ellipse(v.x, v.footY + 2, 36, 11)
          .stroke({ color: 0xffb3c6, width: 2.4, alpha: 0.82 * alpha });

        // 2. Đặt 7 Ký Hiệu Toán Học Text to rõ (20px) bay xoắn ốc xung quanh người (né vùng bảng tên trên đỉnh đầu):
        for (let k = 0; k < symbolsPerVictim; k++) {
          const poolIdx = vIdx * symbolsPerVictim + k;
          const txtNode = this.mathPool[poolIdx];
          if (!txtNode) continue;

          const angle = elapsedSec * 2.8 + (k * Math.PI * 2) / symbolsPerVictim + vIdx * 0.9;
          const rx = 44 + (k % 2) * 14;
          const ry = 26 + (k % 3) * 7;
          let ox = v.x + Math.cos(angle) * rx;
          const oy = bodyCenterY + Math.sin(angle) * ry;

          // Chừa trống vùng Bảng Tên phía trên đầu (dy từ -95 đến -42 so với footY):
          if (oy < v.footY - 42 && Math.abs(ox - v.x) < 62) {
            ox += ox >= v.x ? 48 : -48;
          }

          txtNode.visible = true;
          txtNode.position.set(ox, oy);
          txtNode.alpha = alpha;
          txtNode.scale.set(0.92 + Math.sin(elapsedSec * 5 + k) * 0.14);
          txtNode.rotation = Math.sin(elapsedSec * 3 + k) * 0.18;
        }
      } else {
        // CHẾ ĐỘ CỤ CHÓ DEFAULT (!isToktMode):
        // HIỆU ỨNG LỐC XOÁY HOA ANH ĐÀO & DẢI LỤA LINH KHÍ ĐẲNG CẤP NGANG SƯ PHỤ OOGWAY!
        const g = this.frontRibbonAndPetalsGfx;

        // 1. Hai Dải Lụa Linh Khí Hồng Đào & Vàng Kim (Oogway Silk Chi Ribbons) uốn xoắn quanh thân người:
        for (const side of [-1, 1]) {
          const wave = Math.sin(elapsedSec * 5 + vIdx + side) * 14;
          g.moveTo(v.x + side * 28, v.footY + 4)
            .bezierCurveTo(
              v.x + side * (42 + wave),
              v.footY - 18,
              v.x - side * (36 - wave),
              v.footY - 42,
              v.x + side * 22,
              v.footY - 62
            )
            .stroke({
              color: side === -1 ? 0xff8fab : 0xffe082,
              width: 3.4,
              alpha: 0.78 * alpha,
              cap: 'round',
            });
        }

        // 2. 18 Cánh Hoa Anh Đào Cỡ Lớn Sắc Nét (6.5px..9.5px, alpha = 0.85..0.95, có viền mảnh) xoáy quanh người:
        const sakuraColors = [0xffe5ec, 0xffc2d1, 0xffb3c6, 0xff8fab, 0xf72585];
        for (let p = 0; p < 18; p++) {
          const cycle = (elapsedSec * 0.58 + p / 18 + vIdx * 0.11) % 1;
          const angle = elapsedSec * 3.8 + p * ((Math.PI * 2) / 18) + cycle * 2.6;
          const radius = (38 - cycle * 10 + Math.sin(elapsedSec * 4 + p) * 6) * Math.min(1, alpha * 1.1);

          const px = v.x + Math.cos(angle) * radius;
          const py = v.footY + 6 - cycle * 70 + Math.sin(angle * 2) * 4;
          // Né vùng bảng tên ngay trên đỉnh đầu:
          if (py < v.footY - 46 && Math.abs(px - v.x) < 52) continue;

          const pSize = 4.6 + (p % 3) * 1.1; // Cánh hoa to rõ
          const ca = Math.cos(angle * 0.8);
          const sa = Math.sin(angle * 0.8);
          const col = sakuraColors[p % sakuraColors.length]!;

          g.moveTo(px - ca * pSize, py - sa * pSize)
            .quadraticCurveTo(px - sa * pSize * 0.72, py + ca * pSize * 0.72, px + ca * pSize, py + sa * pSize)
            .quadraticCurveTo(px + sa * pSize * 0.72, py - ca * pSize * 0.72, px - ca * pSize, py - sa * pSize)
            .closePath()
            .fill({ color: col, alpha: 0.90 * alpha })
            .stroke({ color: 0x6b3a5b, width: 1.3, alpha: 0.75 * alpha });
        }
      }
    });
  }

  public destroy(): void {
    this.container.destroy({ children: true });
    this.mathPool = [];
  }
}
