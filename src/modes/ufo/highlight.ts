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
 * Trình quản lý hiệu ứng NỔI BẬT NGƯỜI BỊ HÚT (Phase 3e):
 * - Viền sáng / rim light màu rực (highlight color 0xffe082 / 0xff8fab)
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

    this.root.addChild(this.groundShadowsContainer);
    this.root.addChild(this.spotlightsContainer);
    this.root.addChild(this.aurasContainer);
    this.root.addChild(this.sparklesContainer);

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

    // 3. Vệt sao lấp lánh (Trailing sparkles) theo sau người khi bay lên
    if (progress > 0.05 && progress < 0.95) {
      this.spawnSparkle(x, y + 16 + Math.random() * 14);
      if (Math.random() < 0.5) {
        this.spawnSparkle(x + (Math.random() - 0.5) * 28, y - 6 + (Math.random() - 0.5) * 24);
      }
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
   * Sinh một hạt sao lấp lánh trailing
   */
  private spawnSparkle(x: number, y: number): void {
    if (this.particles.length >= 75) return; // Giới hạn số lượng hạt tối ưu FPS

    const g = new Graphics();
    const colors = [
      VictimHighlightManager.COLOR_GOLD,
      VictimHighlightManager.COLOR_PINK,
      VictimHighlightManager.COLOR_WHITE,
      VictimHighlightManager.COLOR_MINT,
    ];
    const color = colors[Math.floor(Math.random() * colors.length)]!;
    const type = Math.floor(Math.random() * 3);

    if (type === 0) {
      // Ngôi sao 4 cánh lấp lánh (Sparkle Star)
      g.poly([0, -6, 2, -2, 6, 0, 2, 2, 0, 6, -2, 2, -6, 0, -2, -2]).fill(color);
    } else if (type === 1) {
      // Kim cương nhỏ
      g.poly([0, -4, 3, 0, 0, 4, -3, 0]).fill(color);
    } else {
      // Chấm sáng tròn
      g.circle(0, 0, 3).fill(color);
      g.circle(-0.8, -0.8, 1).fill(0xffffff);
    }

    this.sparklesContainer.addChild(g);
    this.particles.push({
      g,
      x: x + (Math.random() - 0.5) * 16,
      y,
      vx: (Math.random() - 0.5) * 1.8,
      vy: 1.2 + Math.random() * 2.2, // Trôi dần xuống phía sau nhân vật đang bay lên
      life: 1.0,
      maxLife: 1.0,
      scale: 0.8 + Math.random() * 0.6,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.35,
      color,
    });
  }

  /**
   * Cập nhật toàn bộ các hạt sao lấp lánh
   */
  public updateParticles(delta: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]!;
      p.life -= 0.045 * delta;

      if (p.life <= 0) {
        this.sparklesContainer.removeChild(p.g);
        p.g.destroy();
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.rot += p.rotSpeed * delta;

      const currentScale = p.scale * (0.3 + 0.7 * (p.life / p.maxLife));
      p.g.position.set(p.x, p.y);
      p.g.scale.set(currentScale, currentScale);
      p.g.rotation = p.rot;
      p.g.alpha = Math.min(1.0, p.life * 1.4);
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
