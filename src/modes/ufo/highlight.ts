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
  public spotlightsContainer: Container;
  public aurasContainer: Container;
  public sparklesContainer: Container;
  private particles: SparkleParticle[] = [];
  private time: number = 0;

  // Bản đồ theo dõi từng nạn nhân được chọn
  private victimAuras = new Map<string, Graphics>();
  private victimSpotlights = new Map<string, Graphics>();
  private activeVictimIds = new Set<string>();

  // Bảng màu highlight chuẩn Phase 3e
  public static readonly COLOR_GOLD = 0xffe082; // Vàng rực ấm
  public static readonly COLOR_PINK = 0xff8fab; // Hồng sen neon
  public static readonly COLOR_WHITE = 0xffffff;
  public static readonly COLOR_MINT = 0x5eead4;

  constructor(parent: Container) {
    this.root = new Container();
    this.root.label = 'VictimHighlightRoot';

    this.spotlightsContainer = new Container();
    this.spotlightsContainer.label = 'SpotlightsLayer';

    this.aurasContainer = new Container();
    this.aurasContainer.label = 'AurasLayer';

    this.sparklesContainer = new Container();
    this.sparklesContainer.label = 'SparklesLayer';

    this.root.addChild(this.spotlightsContainer);
    this.root.addChild(this.aurasContainer);
    this.root.addChild(this.sparklesContainer);

    parent.addChild(this.root);
  }

  /**
   * Khởi tạo hiệu ứng nổi bật cho danh sách nhân vật trúng (chosen)
   */
  public registerVictims(sprites: PersonSprite[]): void {
    for (const sprite of sprites) {
      if (!sprite || !sprite.id) continue;
      this.activeVictimIds.add(sprite.id);

      // 1. Áp dụng highlight effect lên PersonSprite (Actor Registry)
      sprite.applyEffect?.('highlight', { color: VictimHighlightManager.COLOR_GOLD });

      // 2. Tạo viền sáng / aura graphics
      const auraG = new Graphics();
      this.aurasContainer.addChild(auraG);
      this.victimAuras.set(sprite.id, auraG);

      // 3. Tạo chùm spotlight rọi riêng từ UFO
      const spotG = new Graphics();
      this.spotlightsContainer.addChild(spotG);
      this.victimSpotlights.set(sprite.id, spotG);

      // 4. Bubble tên phóng lớn nảy lên & đổi màu viền highlight
      if (sprite.bubble) {
        sprite.bubble.setHighlighted?.(true);
        sprite.bubble.root.scale.set(1.25, 1.25);
      }
    }
  }

  /**
   * Cập nhật chuyển động và đồ họa highlight cho từng nạn nhân trong frame hút
   */
  public updateVictim(
    sprite: PersonSprite,
    hatchX: number,
    hatchY: number,
    progress: number,
    delta: number
  ): void {
    if (!sprite || !this.activeVictimIds.has(sprite.id)) return;

    this.time += 0.05 * delta;
    const auraG = this.victimAuras.get(sprite.id);
    const spotG = this.victimSpotlights.get(sprite.id);

    const x = sprite.root.x;
    const y = sprite.root.y;

    const pulse = 0.5 + 0.35 * Math.sin(this.time * 6 + progress * Math.PI * 4);
    const colorRim = (Math.floor(this.time * 4) % 2 === 0)
      ? VictimHighlightManager.COLOR_GOLD
      : VictimHighlightManager.COLOR_PINK;

    // 1. Vẽ Viền sáng / Rim Light tỏa rực quanh người
    if (auraG) {
      auraG.clear();
      // Quầng sáng mềm bên ngoài
      auraG
        .ellipse(x, y - 4, 38, 54)
        .fill({ color: colorRim, alpha: 0.38 * pulse });

      // Viền rim neon rực rỡ ôm sát thân thể
      auraG
        .ellipse(x, y - 4, 32, 46)
        .stroke({ width: 3.5, color: VictimHighlightManager.COLOR_PINK, alpha: 0.85 * pulse, join: 'round', cap: 'round' });

      // Viền trắng trung tâm phát quang
      auraG
        .ellipse(x, y - 4, 28, 40)
        .stroke({ width: 1.8, color: VictimHighlightManager.COLOR_WHITE, alpha: 0.95, join: 'round', cap: 'round' });
    }

    // 2. Vẽ Chùm tia sáng đậm hơn quanh người (Focused Spotlight Beam)
    if (spotG) {
      spotG.clear();
      const topHalfW = 26;
      const bottomHalfW = 44;

      // Tia sáng nón rọi thẳng từ cửa đĩa bay
      spotG
        .poly([
          hatchX - topHalfW, hatchY,
          hatchX + topHalfW, hatchY,
          x + bottomHalfW, y + 26,
          x - bottomHalfW, y + 26,
        ])
        .fill({ color: VictimHighlightManager.COLOR_GOLD, alpha: 0.28 * pulse });

      // Lõi tia sáng đậm đặc trung tâm
      spotG
        .poly([
          hatchX - topHalfW * 0.45, hatchY,
          hatchX + topHalfW * 0.45, hatchY,
          x + bottomHalfW * 0.45, y + 24,
          x - bottomHalfW * 0.45, y + 24,
        ])
        .fill({ color: VictimHighlightManager.COLOR_WHITE, alpha: 0.45 * pulse });

      // Đĩa sáng hội tụ ngay dưới chân người bị hút
      spotG
        .ellipse(x, y + 24, bottomHalfW * 1.15, 16)
        .fill({ color: VictimHighlightManager.COLOR_GOLD, alpha: 0.38 * pulse })
        .stroke({ width: 2, color: VictimHighlightManager.COLOR_PINK, alpha: 0.65, join: 'round', cap: 'round' });
    }

    // 3. Vệt sao lấp lánh (Trailing sparkles) theo sau người khi bay lên
    if (progress > 0.05 && progress < 0.95) {
      this.spawnSparkle(x, y + 16 + Math.random() * 14);
      if (Math.random() < 0.6) {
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

    // 5. Bubble tên phóng lớn nảy lên
    if (sprite.bubble) {
      const bounce = Math.sin(this.time * 12) * 3.5;
      sprite.bubble.root.y += bounce;
      sprite.bubble.root.scale.set(1.28, 1.28);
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

    const auraG = this.victimAuras.get(spriteId);
    if (auraG) {
      auraG.clear();
      this.aurasContainer.removeChild(auraG);
      auraG.destroy();
      this.victimAuras.delete(spriteId);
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

    this.victimAuras.forEach((auraG) => {
      auraG.destroy();
    });
    this.victimAuras.clear();

    this.victimSpotlights.forEach((spotG) => {
      spotG.destroy();
    });
    this.victimSpotlights.clear();
    this.activeVictimIds.clear();

    this.root.destroy({ children: true });
  }
}
