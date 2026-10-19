import { Container, Graphics } from 'pixi.js';
import type { PersonSprite } from '../../world/person-sprite';

export interface SparkleParticle {
  g: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
  rot: number;
  rotSpeed: number;
  color: number;
}

/**
 * 4J-05: Vẽ Hiệu Ứng Khóa Mục Tiêu & Cổng Xoáy Phản Trọng Lực kiểu RICK AND MORTY
 * cho TỪNG NGƯỜI ĐƯỢC CHỌN (`chosenSprites[0..N-1]`) trong chế độ UFO!
 */
export function drawRickAndMortyVictimAbductionFX(
  gfx: Graphics,
  victimX: number,
  victimFootY: number,
  elapsed: number,
  victimIndex: number,
  abductProgress = 0, // 0 (đang khóa mục tiêu) -> 1 (bay vào cửa hầm UFO)
  isToktMode = false
): void {
  // Khi nhân vật đã chui vào trong cửa hầm UFO (abductProgress >= 0.92) thì ẩn hiệu ứng của người đó:
  if (abductProgress >= 0.92) return;

  const fadeOut = abductProgress > 0.75 ? (0.92 - abductProgress) / 0.17 : 1.0;
  const bodyCenterY = victimFootY - 28;
  const spin = elapsed * 5.2 + victimIndex * 1.3;
  const pulse = 1 + Math.sin(elapsed * 7 + victimIndex) * 0.08;

  // 1. XOÁY CỔNG DỊCH CHUYỂN LƯỢNG TỬ DƯỚI CHÂN (Rick's Green/Mint & Butter Portal Swirl):
  gfx.ellipse(victimX, victimFootY + 4, 34 * pulse, 12 * pulse)
    .fill({ color: 0x98E4D6, alpha: 0.42 * fadeOut })
    .stroke({ color: 0x6B3A5B, width: 2.2, alpha: 0.85 * fadeOut });

  const swirlOffX = Math.cos(spin) * 4;
  const swirlOffY = Math.sin(spin) * 1.5;
  gfx.ellipse(victimX + swirlOffX, victimFootY + 4 + swirlOffY, 22 * pulse, 7.5 * pulse)
    .fill({ color: 0xFFE082, alpha: 0.55 * fadeOut })
    .stroke({ color: 0x2EC4B6, width: 2.0, alpha: 0.9 * fadeOut });

  gfx.ellipse(victimX - swirlOffX * 0.6, victimFootY + 4, 11 * pulse, 4 * pulse)
    .fill({ color: 0xFFF7F2, alpha: 0.75 * fadeOut });

  // 2. HAI VÒNG NHẪN NĂNG LƯỢNG LƯỢNG TỬ ĐAN CHÉO QUANH NGƯỜI (Gyroscopic Quantum Containment Rings):
  for (let r = 0; r < 2; r++) {
    const ringY = bodyCenterY + (r === 0 ? -6 : 8) + Math.sin(spin + r * Math.PI) * 4;
    const ringRx = (r === 0 ? 27 : 24) * pulse;
    const ringRy = 8.5 * pulse;
    const ringColor = r === 0 ? 0x98E4D6 : 0xF72585;

    gfx.ellipse(victimX, ringY, ringRx, ringRy)
      .stroke({ color: ringColor, width: 2.4, alpha: 0.82 * fadeOut });
  }

  // 3. 6 HẠT NĂNG LƯỢNG XOAY XOẮN ỐC BÁM SÁT TỪNG NGƯỜI:
  // - Chế độ thường: 6 quả cầu plasma lượng tử
  // - Chế độ TOKT: Ký hiệu Toán Kinh Tế (π, ∑, ∞, Δ, ∫, σ)
  const orbColors = [0x98E4D6, 0xFFE082, 0xF72585, 0x3A86FF];
  for (let k = 0; k < 6; k++) {
    const cycle = (elapsed * 1.15 + k / 6 + victimIndex * 0.17) % 1; // 0 (dưới chân) -> 1 (trên đầu)
    const angle = spin * 1.2 + k * ((Math.PI * 2) / 6);
    // 4L-06: Mở rộng bán kính rải rác (36..64px) cho ký hiệu Toán và chừa trống vùng bảng tên
    const baseR = isToktMode
      ? Math.max(36, Math.min(64, 38 + (k % 4) * 8 + Math.sin(elapsed * 2.5 + k) * 6))
      : (28 - cycle * 6);
    const radiusX = baseR * pulse;
    const ox = victimX + Math.cos(angle) * radiusX;
    const oy = isToktMode
      ? (victimFootY - 10 - cycle * 72 + Math.sin(angle * 2) * 4)
      : (victimFootY + 2 - cycle * 64 + Math.sin(angle) * 4);
    const color = orbColors[k % orbColors.length]!;

    // 4L-06: Chừa trống vùng bảng tên trên đỉnh đầu (|dx| < 52 && dy < -34)
    if (isToktMode) {
      const dx = ox - victimX;
      const dy = oy - victimFootY;
      if (Math.abs(dx) < 52 && dy < -34) continue;
    }

    if (!isToktMode) {
      const orbR = (2.8 + Math.sin(cycle * Math.PI) * 1.6) * fadeOut;
      gfx.circle(ox, oy, orbR)
        .fill({ color, alpha: 0.9 * fadeOut })
        .stroke({ color: 0x6B3A5B, width: 1.5, alpha: 0.85 * fadeOut });
    } else {
      // 4K-03 & 4L-06: Ký hiệu Toán Kinh Tế vẽ vector trực tiếp
      const mathSymIdx = (k + victimIndex) % 6;
      const s = 1.15 * fadeOut;
      const strokeW = 1.4 * fadeOut;
      const strokeOpts = { color: 0x6B3A5B, width: strokeW, cap: 'round' as const, join: 'round' as const, alpha: 0.95 * fadeOut };

      if (mathSymIdx === 0) {
        // π (Pi)
        gfx.moveTo(ox - 3.2 * s, oy - 2 * s).lineTo(ox + 3.2 * s, oy - 2 * s).stroke(strokeOpts);
        gfx.moveTo(ox - 1.8 * s, oy - 2 * s).lineTo(ox - 1.8 * s, oy + 3.5 * s).stroke(strokeOpts);
        gfx.moveTo(ox + 1.8 * s, oy - 2 * s).lineTo(ox + 1.8 * s, oy + 3.5 * s).stroke(strokeOpts);
      } else if (mathSymIdx === 1) {
        // ∑ (Sigma)
        gfx.moveTo(ox + 3 * s, oy - 3.5 * s)
          .lineTo(ox - 2.5 * s, oy - 3.5 * s)
          .lineTo(ox + 0.5 * s, oy)
          .lineTo(ox - 2.5 * s, oy + 3.5 * s)
          .lineTo(ox + 3 * s, oy + 3.5 * s)
          .stroke(strokeOpts);
      } else if (mathSymIdx === 2) {
        // ∞ (Infinity)
        gfx.ellipse(ox - 2.4 * s, oy, 2.4 * s, 1.8 * s).stroke(strokeOpts);
        gfx.ellipse(ox + 2.4 * s, oy, 2.4 * s, 1.8 * s).stroke(strokeOpts);
      } else if (mathSymIdx === 3) {
        // Δ (Delta)
        gfx.poly([ox, oy - 3.6 * s, ox + 3.2 * s, oy + 3.2 * s, ox - 3.2 * s, oy + 3.2 * s])
          .fill({ color, alpha: 0.75 * fadeOut })
          .stroke(strokeOpts);
      } else if (mathSymIdx === 4) {
        // ∫ (Integral)
        gfx.moveTo(ox + 2 * s, oy - 4 * s)
          .quadraticCurveTo(ox, oy - 4 * s, ox, oy)
          .quadraticCurveTo(ox, oy + 4 * s, ox - 2 * s, oy + 4 * s)
          .stroke(strokeOpts);
      } else {
        // σ (Sigma nhỏ)
        gfx.circle(ox, oy + 0.8 * s, 2.2 * s).stroke(strokeOpts);
        gfx.moveTo(ox, oy - 1.4 * s).lineTo(ox + 3.2 * s, oy - 1.4 * s).stroke(strokeOpts);
      }
    }
  }
}

/**
 * Trình quản lý hiệu ứng NỔI BẬT NGƯỜI BỊ HÚT (Phase 3e & Phase 4.J):
 * - Viền sáng / rim light màu rực (highlight color 0xffe082 / 0xff8fab)
 * - Cổng Xoáy Lượng Tử & Vòng Khóa Holo Phản Trọng Lực kiểu Rick and Morty (4J-05)
 * - Chùm tia sáng đậm hơn quanh người đó (focused spotlight beam từ đáy đĩa)
 * - Vệt sao lấp lánh (trailing sparkles) theo sau bước chân & thân người
 * - Hơi phóng to nhẹ khi bay lên, thu gọn khi vào cửa đĩa
 * - Bubble tên phóng lớn nảy lên
 * - Người không trúng tuyệt đối KHÔNG bị làm nổi bật
 */
export class VictimHighlightManager {
  public root: Container;
  public groundShadowsContainer: Container;
  public spotlightsContainer: Container;
  public aurasContainer: Container;
  public sparklesContainer: Container;
  public highlightGfx: Graphics;
  private particles: SparkleParticle[] = [];
  private time: number = 0;

  // Bản đồ theo dõi từng nạn nhân được chọn
  private victimAuras = new Map<string, Graphics>();
  private victimSpotlights = new Map<string, Graphics>();
  private victimGroundShadows = new Map<string, Graphics>();
  private victimSprites = new Map<string, PersonSprite>();
  private activeVictimIds = new Set<string>();

  // Bảng màu highlight chuẩn Phase 3e & 3i (4D-4: loại bỏ màu vàng đè lên người)
  public static readonly COLOR_GOLD = 0xffe082;
  public static readonly COLOR_WHITE = 0xffffff;
  public static readonly COLOR_PINK = 0xff8fab; // Hồng sen neon
  public static readonly COLOR_MINT = 0x5eead4;
  public static readonly COLOR_SHADOW = 0x6b3a5b; // Màu mận chuẩn StyleKit

  constructor(parent: Container) {
    this.root = new Container();
    this.root.label = 'VictimHighlightRoot';

    this.groundShadowsContainer = new Container();
    this.groundShadowsContainer.label = 'GroundShadowsLayer';

    this.spotlightsContainer = new Container();
    this.spotlightsContainer.label = 'SpotlightsLayer';

    this.aurasContainer = new Container();
    this.aurasContainer.label = 'AurasLayer';

    this.sparklesContainer = new Container();
    this.sparklesContainer.label = 'SparklesLayer';

    this.highlightGfx = new Graphics();
    this.highlightGfx.label = 'RickAndMortyAbductionFX';

    this.root.addChild(this.groundShadowsContainer);
    this.root.addChild(this.spotlightsContainer);
    this.root.addChild(this.aurasContainer);
    this.root.addChild(this.sparklesContainer);
    this.root.addChild(this.highlightGfx);
    this.root.zIndex = 35; // 4L-06: Nổi trên layer người (suctionContainer z=30)

    parent.addChild(this.root);
  }

  /**
   * Khởi tạo hiệu ứng nổi bật cho danh sách nhân vật trúng (chosen)
   */
  public registerVictims(sprites: PersonSprite[], startCoords?: Array<{ x: number; y: number }>): void {
    sprites.forEach((sprite, index) => {
      if (!sprite || !sprite.id || !sprite.root || (sprite.root as any).destroyed || !(sprite.root as any).position) return;
      this.activeVictimIds.add(sprite.id);
      this.victimSprites.set(sprite.id, sprite);

      // 1. (4D-4) Tuyệt đối KHÔNG dùng tint vàng, giữ nguyên 100% màu tự nhiên của nhân vật
      if (sprite.built?.bodyContainer) {
        sprite.built.bodyContainer.tint = 0xffffff;
      }

      // 2. Tạo viền sáng / aura graphics (halo tĩnh nằm SAU người, zIndex < 0)
      const auraG = new Graphics();
      auraG.zIndex = -2;
      this.aurasContainer.sortableChildren = true;
      this.aurasContainer.zIndex = -2;
      this.aurasContainer.addChild(auraG);
      this.victimAuras.set(sprite.id, auraG);

      // 3. Bóng đổ trên mặt đất tại vị trí cũ (thu nhỏ và mờ dần khi người bay lên)
      let rootX = 0;
      let rootY = 0;
      try {
        rootX = sprite.root.x;
        rootY = sprite.root.y;
      } catch {
        // Safe fallback if container is detached
      }
      const startPt = startCoords?.[index] || { x: rootX, y: rootY };
      const shadowG = new Graphics();
      shadowG.ellipse(startPt.x, startPt.y + 48, 20, 7).fill({ color: VictimHighlightManager.COLOR_SHADOW, alpha: 0.22 });
      this.groundShadowsContainer.addChild(shadowG);
      this.victimGroundShadows.set(sprite.id, shadowG);

      // 4. Bảng tên được làm nổi bật 1.65x (C2 / 4D-5)
      if (sprite.bubble) {
        sprite.bubble.revealAsCapturedWinner?.(1.65);
      }
    });
  }

  /**
   * Cập nhật chuyển động và đồ họa highlight cho từng nạn nhân trong frame hút
   */
  public updateVictim(
    sprite: PersonSprite,
    _hatchX: number,
    _hatchY: number,
    progress: number,
    delta: number,
    startPt?: { x: number; y: number }
  ): void {
    if (!sprite || !sprite.root || (sprite.root as any).destroyed || !(sprite.root as any).position || !this.activeVictimIds.has(sprite.id)) return;

    this.time += 0.05 * delta;
    const auraG = this.victimAuras.get(sprite.id);
    const shadowG = this.victimGroundShadows.get(sprite.id);

    let x = 0;
    let y = 0;
    try {
      x = sprite.root.x;
      y = sprite.root.y;
    } catch {
      return;
    }

    // 1. Bóng trên mặt đất nhỏ dần và mờ dần theo độ tiến trình (I2)
    if (shadowG && startPt) {
      shadowG.clear();
      const shadowScale = Math.max(0, 1 - progress);
      if (shadowScale > 0.02) {
        shadowG
          .ellipse(startPt.x, startPt.y + 48, 20 * shadowScale, 7 * shadowScale)
          .fill({ color: VictimHighlightManager.COLOR_SHADOW, alpha: 0.22 * shadowScale });
      }
    }

    // 2. (4D-4) Hào quang viền sau lưng: trắng/hồng nhạt rất nhẹ, TĨNH, nằm SAU người, không dao động alpha, KHÔNG vàng
    if (auraG) {
      auraG.clear();
      // Đĩa sáng dưới chân nhẹ nhàng (không dùng màu vàng)
      if (progress < 0.65) {
        const groundAlpha = Math.max(0, (1 - progress / 0.65) * 0.42);
        auraG.ellipse(x, y + 4, 28, 10)
          .fill({ color: 0xFFF7F2, alpha: groundAlpha })
          .stroke({ color: 0x6B3A5B, width: 1.5, alpha: groundAlpha });
      }

      // Quầng sáng tĩnh trắng / hồng nhạt rất nhẹ phía sau người (không dùng màu vàng, không nhấp nháy pulse)
      const centerY = y - 30;
      auraG.ellipse(x, centerY, 28, 44)
        .fill({ color: 0xFFFFFF, alpha: 0.22 })
        .stroke({ color: 0xFF8FAB, width: 2.0, alpha: 0.35 });
    }

    // 4. Hơi phóng to nhẹ khi bay, thu gọn khi chui vào cửa
    if (progress < 0.82) {
      // Nhẹ nhàng phóng to lên ~1.2x trong hành trình bay lên
      const zoom = 1.0 + Math.sin(progress * Math.PI) * 0.22;
      sprite.setFloating(0, sprite.root.rotation || 0, zoom, zoom);
    } else {
      // Khi tiến sát mép cửa bụng đĩa (hatchPoint): xoay nhẹ và thu nhỏ cho vừa cửa
      const enterFrac = (progress - 0.82) / 0.18;
      const enterZoom = 1.18 - enterFrac * 0.50; // Thu nhỏ dần về ~0.68x
      const rot = Math.sin(progress * Math.PI * 2) * 0.14 + enterFrac * 0.26;
      sprite.setFloating(0, rot, enterZoom, enterZoom);
    }

    // 5. (4D-5) Bảng tên bám theo và thu nhỏ dần từ 1.65x về 0.60x theo tiến trình
    if (sprite.bubble && sprite.bubble.root.visible) {
      const nameScale = Math.max(0.60, 1.65 - progress * (1.65 - 0.60));
      sprite.bubble.root.scale.set(nameScale, nameScale);
    }
  }

  /**
   * Cập nhật toàn bộ các hạt sao lấp lánh (dọn dẹp hạt tĩnh theo 4K-03)
   */
  public updateParticles(_delta: number): void {
    void _delta;
    if (this.particles.length > 0) {
      this.sparklesContainer.removeChildren();
      this.particles = [];
    }
  }

  /**
   * Khi nạn nhân đã chui hẳn vào trong bụng đĩa (swallowed)
   */
  public onVictimSwallowed(spriteId: string): void {
    this.activeVictimIds.delete(spriteId);

    const sp = this.victimSprites.get(spriteId);
    if (sp?.built?.bodyContainer) {
      sp.built.bodyContainer.tint = 0xffffff;
    }
    this.victimSprites.delete(spriteId);

    const auraG = this.victimAuras.get(spriteId);
    if (auraG) {
      auraG.clear();
      this.aurasContainer.removeChild(auraG);
      auraG.destroy();
      this.victimAuras.delete(spriteId);
    }

    const shadowG = this.victimGroundShadows.get(spriteId);
    if (shadowG) {
      shadowG.clear();
      this.groundShadowsContainer.removeChild(shadowG);
      shadowG.destroy();
      this.victimGroundShadows.delete(spriteId);
    }

    const spotG = this.victimSpotlights.get(spriteId);
    if (spotG) {
      spotG.clear();
      this.spotlightsContainer.removeChild(spotG);
      spotG.destroy();
      this.victimSpotlights.delete(spriteId);
    }
  }

  /**
   * Dọn sạch toàn bộ hiệu ứng nổi bật khi kết thúc lượt
   */
  public destroy(): void {
    for (const p of this.particles) {
      p.g.destroy();
    }
    this.particles = [];

    this.victimSprites.forEach((sp) => {
      if (sp?.built?.bodyContainer) {
        sp.built.bodyContainer.tint = 0xffffff;
      }
    });
    this.victimSprites.clear();

    this.victimAuras.forEach((auraG) => {
      auraG.destroy();
    });
    this.victimAuras.clear();

    this.victimGroundShadows.forEach((shadowG) => {
      shadowG.destroy();
    });
    this.victimGroundShadows.clear();

    this.victimSpotlights.forEach((spotG) => {
      spotG.destroy();
    });
    this.victimSpotlights.clear();
    this.activeVictimIds.clear();

    this.root.destroy({ children: true });
  }
}
