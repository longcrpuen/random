import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { globalEventBus } from '../../core/event-bus';
import { soundEffects } from '../../audio/sound-effects';

export interface BeamParticle {
  g: Graphics;
  x: number;
  y: number;
  speed: number;
  radius: number;
  phase: number;
  type: 'heart' | 'leaf' | 'sparkle' | 'bubble' | 'star';
  color: number;
}

export class TractorBeam {
  public root: Container;
  private coneGraphics: Graphics;
  private ringsGraphics: Graphics;
  private groundSpotGraphics: Graphics;
  private particlesContainer: Container;
  private particles: BeamParticle[] = [];
  private phase: number = 0;
  public beamAlpha: number = 0;

  // Cấu hình độ rộng phủ mục tiêu
  private targetMinX: number = 0;
  private targetMaxX: number = 0;
  private hasCustomTargetZone: boolean = false;

  constructor() {
    this.root = new Container();
    this.groundSpotGraphics = new Graphics();
    this.coneGraphics = new Graphics();
    this.ringsGraphics = new Graphics();
    this.particlesContainer = new Container();

    this.root.addChild(this.groundSpotGraphics);
    this.root.addChild(this.coneGraphics);
    this.root.addChild(this.ringsGraphics);
    this.root.addChild(this.particlesContainer);

    this.initParticles(55);
  }

  private initParticles(count: number): void {
    const types: ('heart' | 'leaf' | 'sparkle' | 'bubble' | 'star')[] = [
      'heart',
      'leaf',
      'sparkle',
      'bubble',
      'star',
    ];
    const colors = [
      WORLD_COLORS.butter,
      WORLD_COLORS.mint,
      WORLD_COLORS.accentPink,
      WORLD_COLORS.lavender,
      WORLD_COLORS.bgCream,
      0xffffff,
    ];

    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      const type = types[i % types.length]!;
      const color = colors[i % colors.length]!;

      if (type === 'heart') {
        g.circle(-2.5, -2.5, 3).fill(color);
        g.circle(2.5, -2.5, 3).fill(color);
        g.poly([-5, -1.5, 0, 5, 5, -1.5]).fill(color);
      } else if (type === 'leaf') {
        g.ellipse(0, 0, 5, 2.5).fill(color);
      } else if (type === 'sparkle') {
        g.poly([0, -5, 1.8, -1.8, 5, 0, 1.8, 1.8, 0, 5, -1.8, 1.8, -5, 0, -1.8, -1.8]).fill(color);
      } else if (type === 'star') {
        g.star(0, 0, 5, 5, 2.5).fill(color);
      } else {
        g.circle(0, 0, 3.5).fill({ color, alpha: 0.85 });
        g.circle(-1.2, -1.2, 1).fill(0xffffff);
      }

      this.particlesContainer.addChild(g);
      this.particles.push({
        g,
        x: (Math.random() - 0.5) * 120,
        y: Math.random() * 500,
        speed: 1.6 + Math.random() * 2.8,
        radius: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
        type,
        color,
      });
    }
  }

  /**
   * Thiết lập vùng mục tiêu cần bao phủ khi N >= 1 người trúng
   */
  public setTargetZone(minX: number, maxX: number): void {
    this.targetMinX = minX;
    this.targetMaxX = maxX;
    this.hasCustomTargetZone = true;
  }

  public update(delta: number, ufoX: number, ufoY: number, groundY: number, screenWidth: number = 1200): void {
    if (this.beamAlpha <= 0.01) {
      this.root.visible = false;
      return;
    }
    this.root.visible = true;
    this.root.alpha = this.beamAlpha;
    this.phase += 0.07 * delta;

    // Miệng họng hút UFO phía trên
    const topW = 95;
    const height = Math.max(100, groundY - (ufoY + 46));

    // Tia sáng luôn bám THẲNG ĐỨNG đối xứng tâm UFO (không bao giờ lệch chéo)
    const bottomCenterX = ufoX;

    let baseHalfW = Math.max(screenWidth * 0.35, 300);
    if (this.hasCustomTargetZone && this.targetMaxX >= this.targetMinX) {
      const maxOffset = Math.max(Math.abs(ufoX - this.targetMinX), Math.abs(this.targetMaxX - ufoX));
      baseHalfW = Math.max(baseHalfW, maxOffset + 130);
    }

    // Co giãn theo nhịp thở đều đặn (breathing pulse)
    const breathSin = Math.sin(this.phase * 2.2);
    const pulseFactor = 1.0 + 0.08 * breathSin;
    const bottomW = baseHalfW * 2 * pulseFactor;

    // Phát sự kiện nhịp thở và đồng bộ tần số âm thanh (nếu audio manager hỗ trợ)
    const pulseIntensity = (breathSin + 1) / 2;
    globalEventBus.emit('ufo:beam-pulse', { intensity: pulseIntensity });
    const audioMgr = soundEffects as unknown as { pulseUfoBeam?: (i: number) => void };
    if (typeof audioMgr.pulseUfoBeam === 'function') {
      audioMgr.pulseUfoBeam(pulseIntensity);
    }

    const hatchY = ufoY + 46;
    const waveNoise = Math.sin(this.phase * 2.5) * 10;

    // 1. VẼ VỆT SÁNG VÀ SÓNG TIẾP ĐẤT (Ground Contact Footprint)
    this.groundSpotGraphics.clear();
    const spotRx = (bottomW / 2) * 1.05;
    const spotRy = 32;

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 18, spotRx, spotRy)
      .fill({ color: WORLD_COLORS.butter, alpha: 0.32 });

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 16, spotRx * 0.72, spotRy * 0.72)
      .fill({ color: WORLD_COLORS.mint, alpha: 0.42 });

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 14, spotRx * 0.4, spotRy * 0.5)
      .fill({ color: WORLD_COLORS.bgCream, alpha: 0.65 });

    const groundPulse = (this.phase * 0.6) % 1;
    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 18, spotRx * (0.4 + groundPulse * 0.6), spotRy * (0.4 + groundPulse * 0.6))
      .stroke({ width: 2, color: WORLD_COLORS.mint, alpha: (1 - groundPulse) * 0.5 });

    // 2. VẼ CHÙM SÁNG ĐA TẦNG HÌNH NÓN ĐỐI XỨNG THẲNG ĐỨNG
    this.coneGraphics.clear();

    const leftTop = ufoX - topW;
    const rightTop = ufoX + topW;
    const leftBottom = bottomCenterX - bottomW / 2 - waveNoise;
    const rightBottom = bottomCenterX + bottomW / 2 + waveNoise;

    // Lớp 1: Vùng phát quang tỏa rộng màu butter vàng dịu pastel
    this.coneGraphics
      .poly([
        leftTop - 15, hatchY,
        rightTop + 15, hatchY,
        rightBottom + 35, groundY + 22,
        leftBottom - 35, groundY + 22,
      ])
      .fill({ color: WORLD_COLORS.butter, alpha: 0.22 });

    // Lớp 2: Thân chùm sáng plasma mint tươi mát
    this.coneGraphics
      .poly([
        leftTop, hatchY,
        rightTop, hatchY,
        rightBottom, groundY + 16,
        leftBottom, groundY + 16,
      ])
      .fill({ color: WORLD_COLORS.mint, alpha: 0.34 });

    // Lớp 3: Lõi lực hút đậm đặc ở trung tâm
    const coreWTop = topW * 0.45;
    const coreWBottom = (bottomW / 2) * 0.45;
    this.coneGraphics
      .poly([
        ufoX - coreWTop, hatchY,
        ufoX + coreWTop, hatchY,
        bottomCenterX + coreWBottom, groundY + 10,
        bottomCenterX - coreWBottom, groundY + 10,
      ])
      .fill({ color: WORLD_COLORS.bgCream, alpha: 0.55 });

    // Tia rãnh ánh sáng thẳng dọc theo luồng hút
    const rayCount = 5;
    for (let i = 1; i < rayCount; i++) {
      const frac = i / rayCount;
      const topRayX = leftTop + (rightTop - leftTop) * frac;
      const bottomRayX = leftBottom + (rightBottom - leftBottom) * frac;
      this.coneGraphics
        .moveTo(topRayX, hatchY)
        .lineTo(bottomRayX, groundY + 16)
        .stroke({ width: 1.5, color: 0xffffff, alpha: 0.28 });
    }

    // 3. VÒNG XOÁY NĂNG LƯỢNG THẲNG ĐỨNG
    this.ringsGraphics.clear();
    const ringCount = 5;
    for (let r = 0; r < ringCount; r++) {
      const ringT = ((this.phase * 0.22 + r / ringCount) % 1);
      const ringY = hatchY + ringT * height;
      const ringW = topW + (bottomW / 2 - topW) * ringT;
      const ringH = 10 + ringT * 14;
      const ringAlpha = Math.sin(ringT * Math.PI) * 0.7;

      this.ringsGraphics
        .ellipse(bottomCenterX, ringY, ringW, ringH)
        .stroke({ width: 2.5, color: WORLD_COLORS.mint, alpha: ringAlpha });

      this.ringsGraphics
        .ellipse(bottomCenterX, ringY + 2, ringW * 0.85, ringH * 0.85)
        .stroke({ width: 1.5, color: WORLD_COLORS.butter, alpha: ringAlpha * 0.65 });
    }

    // 4. CẬP NHẬT CÁC HẠT XOÁY BAY NGƯỢC LÊN UFO
    for (const p of this.particles) {
      p.y -= p.speed * delta;
      p.phase += 0.05 * delta;

      if (p.y < 20) {
        p.y = height + Math.random() * 40;
        p.x = (Math.random() - 0.5) * (bottomW * 0.8);
      }

      const progress = Math.max(0, Math.min(1, p.y / height));
      const spread = (topW + (bottomW / 2 - topW) * progress) * 0.85;
      const swirlX = Math.sin(p.phase + progress * Math.PI * 3) * spread;

      p.g.x = bottomCenterX + swirlX;
      p.g.y = hatchY + p.y;
      p.g.rotation = p.phase;

      const s = 0.4 + progress * 0.8;
      p.g.scale.set(s, s);
      p.g.alpha = Math.min(1, progress * 1.6) * this.beamAlpha;
    }
  }

  public setAlpha(a: number): void {
    this.beamAlpha = Math.max(0, Math.min(1, a));
  }

  public destroy(): void {
    this.root.destroy({ children: true });
  }
}
