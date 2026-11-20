import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import { globalEventBus } from '../../core/event-bus';
import { soundEffects } from '../../audio/sound-effects';
export { drawRickAndMortyVictimAbductionFX } from './highlight';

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

export interface BlossomBranchItem {
  g: Graphics;
  x: number;
  y: number;
  speed: number;
  swirlPhase: number;
  rotationSpeed: number;
}

export class TractorBeam {
  public root: Container;
  private coneGraphics: Graphics;
  private ringsGraphics: Graphics;
  private groundSpotGraphics: Graphics;
  private particlesContainer: Container;
  private particles: BeamParticle[] = [];
  private blossomBranchesContainer: Container;
  private blossomBranches: BlossomBranchItem[] = [];
  private phase: number = 0;
  public beamAlpha: number = 0;
  public apertureOpenRatio: number = 1.0;

  // Cấu hình độ rộng phủ mục tiêu
  private targetMinX: number = 0;
  private targetMaxX: number = 0;
  private hasCustomTargetZone: boolean = false;

  public setApertureOpenRatio(ratio: number): void {
    this.apertureOpenRatio = Math.max(0, Math.min(1, ratio));
  }

  constructor() {
    this.root = new Container();
    this.groundSpotGraphics = new Graphics();
    this.coneGraphics = new Graphics();
    this.ringsGraphics = new Graphics();
    this.particlesContainer = new Container();
    this.blossomBranchesContainer = new Container();

    this.root.addChild(this.groundSpotGraphics);
    this.root.addChild(this.coneGraphics);
    this.root.addChild(this.ringsGraphics);
    this.root.addChild(this.particlesContainer);
    this.root.addChild(this.blossomBranchesContainer);

    this.initParticles(55);
    this.initBlossomBranches(8); // Đúng 8 nhánh/cánh hoa đào theo 4A-15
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

  private initBlossomBranches(count: number): void {
    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      const isTwig = i % 2 === 0;

      if (isTwig) {
        // Cành hoa mảnh có 2-3 bông hoa đào nhỏ
        g.moveTo(-10, 8).quadraticCurveTo(-2, 0, 10, -6).stroke({ width: 1.5, color: 0x6B3A5B, join: 'round', cap: 'round' });
        // Bông hoa 1
        g.circle(-5, 4, 3.2).fill(WORLD_COLORS.accentPink).stroke({ width: 1, color: 0x6B3A5B });
        g.circle(-5, 4, 1.2).fill(WORLD_COLORS.butter);
        // Bông hoa 2
        g.circle(4, -3, 3.5).fill(WORLD_COLORS.bgCream).stroke({ width: 1, color: 0x6B3A5B });
        g.circle(4, -3, 1.2).fill(WORLD_COLORS.accentPink);
        // Búp hoa 3
        g.circle(9, -6, 2.2).fill(WORLD_COLORS.accentLotus);
      } else {
        // Cánh hoa đào vector đơn lẻ có khía nhẹ
        g.poly([0, -6, 4, -4, 4, 3, 0, 6, -4, 3, -4, -4])
          .fill(i % 3 === 0 ? WORLD_COLORS.accentPink : WORLD_COLORS.bgCream)
          .stroke({ width: 1.2, color: 0x6B3A5B, join: 'round', cap: 'round' });
        g.circle(0, 0, 1).fill(WORLD_COLORS.accentLotus);
      }

      this.blossomBranchesContainer.addChild(g);
      this.blossomBranches.push({
        g,
        x: (Math.random() - 0.5) * 160,
        y: 100 + Math.random() * 450,
        speed: 1.4 + Math.random() * 1.6,
        swirlPhase: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.08,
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
    // 4K-11: Luôn khóa cứng scale và position của beam.root tại (1, 1) và (0, 0)
    // Tuyệt đối không scale.x làm tia sáng bị lệch sang mép trái màn hình
    this.root.scale.set(1, 1);
    this.root.position.set(0, 0);

    const a = this.apertureOpenRatio;
    if (this.beamAlpha <= 0.01 || a <= 0.005) {
      this.root.visible = false;
      this.groundSpotGraphics.clear();
      this.coneGraphics.clear();
      this.ringsGraphics.clear();
      return;
    }
    this.root.visible = true;
    this.root.alpha = this.beamAlpha;
    this.phase += 0.07 * delta;

    // Miệng họng hút UFO phía trên - mở rộng / thu hẹp đối xứng theo aperture
    const maxTopW = 95;
    const effectiveTopW = maxTopW * a;
    const height = Math.max(100, groundY - (ufoY + 46));

    // Tia sáng luôn bám THẲNG ĐỨNG đối xứng tâm UFO (không bao giờ lệch chéo)
    const bottomCenterX = ufoX;

    let baseHalfW = Math.max(screenWidth * 0.35, 300);
    if (this.hasCustomTargetZone && this.targetMaxX >= this.targetMinX) {
      const maxOffset = Math.max(Math.abs(ufoX - this.targetMinX), Math.abs(this.targetMaxX - ufoX));
      baseHalfW = Math.max(baseHalfW, maxOffset + 130);
    }

    // Co giãn theo nhịp thở đều đặn (breathing pulse) & thu hẹp theo aperture dạng mũ
    const breathSin = Math.sin(this.phase * 2.2);
    const pulseFactor = 1.0 + 0.08 * breathSin;
    const effectiveBottomHalfW = baseHalfW * pulseFactor * Math.pow(a, 0.85);
    const bottomW = effectiveBottomHalfW * 2;

    // Phát sự kiện nhịp thở và đồng bộ tần số âm thanh (nếu audio manager hỗ trợ)
    const pulseIntensity = (breathSin + 1) / 2;
    globalEventBus.emit('ufo:beam-pulse', { intensity: pulseIntensity });
    const audioMgr = soundEffects as unknown as { pulseUfoBeam?: (i: number) => void };
    if (typeof audioMgr.pulseUfoBeam === 'function') {
      audioMgr.pulseUfoBeam(pulseIntensity);
    }

    const hatchY = ufoY + 58;
    const waveNoise = Math.sin(this.phase * 2.5) * 10 * a;

    // 1. VẼ VỆT SÁNG VÀ SÓNG TIẾP ĐẤT (Ground Contact Footprint)
    this.groundSpotGraphics.clear();
    const spotRx = effectiveBottomHalfW * 1.05;
    const spotRy = 32 * a;

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 18, spotRx, spotRy)
      .fill({ color: WORLD_COLORS.butter, alpha: 0.32 * a });

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 16, spotRx * 0.72, spotRy * 0.72)
      .fill({ color: WORLD_COLORS.mint, alpha: 0.42 * a });

    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 14, spotRx * 0.4, spotRy * 0.5)
      .fill({ color: WORLD_COLORS.bgCream, alpha: 0.65 * a });

    const groundPulse = (this.phase * 0.6) % 1;
    this.groundSpotGraphics
      .ellipse(bottomCenterX, groundY + 18, spotRx * (0.4 + groundPulse * 0.6), spotRy * (0.4 + groundPulse * 0.6))
      .stroke({ width: 2, color: WORLD_COLORS.mint, alpha: (1 - groundPulse) * 0.5 * a });

    // 2. VẼ CHÙM SÁNG ĐA TẦNG HÌNH NÓN ĐỐI XỨNG THẲNG ĐỨNG QUANH ufoX
    this.coneGraphics.clear();

    const leftTop = ufoX - effectiveTopW;
    const rightTop = ufoX + effectiveTopW;
    const leftBottom = bottomCenterX - effectiveBottomHalfW - waveNoise;
    const rightBottom = bottomCenterX + effectiveBottomHalfW + waveNoise;

    // Lớp 1: Vùng phát quang tỏa rộng màu butter vàng dịu pastel
    this.coneGraphics
      .poly([
        leftTop - 15 * a, hatchY,
        rightTop + 15 * a, hatchY,
        rightBottom + 35 * a, groundY + 22,
        leftBottom - 35 * a, groundY + 22,
      ])
      .fill({ color: WORLD_COLORS.butter, alpha: 0.22 * a });

    // Lớp 2: Thân chùm sáng plasma mint tươi mát
    this.coneGraphics
      .poly([
        leftTop, hatchY,
        rightTop, hatchY,
        rightBottom, groundY + 16,
        leftBottom, groundY + 16,
      ])
      .fill({ color: WORLD_COLORS.mint, alpha: 0.34 * a });

    // Lớp 3: Lõi luồng hút loang lổ chuyển động mềm mại
    const coreWTop = effectiveTopW * 0.45;
    const coreWBottom = effectiveBottomHalfW * 0.45;
    const noisePulse = Math.sin(this.phase * 3.2) * 8 * a;
    this.coneGraphics
      .poly([
        ufoX - coreWTop, hatchY,
        ufoX + coreWTop, hatchY,
        bottomCenterX + coreWBottom + noisePulse, groundY + 10,
        bottomCenterX - coreWBottom - noisePulse, groundY + 10,
      ])
      .fill({ color: WORLD_COLORS.butter, alpha: 0.28 * a });

    // 3. VÒNG XOÁY NĂNG LƯỢNG THẲNG ĐỨNG
    this.ringsGraphics.clear();
    const ringCount = 5;
    for (let r = 0; r < ringCount; r++) {
      const ringT = ((this.phase * 0.22 + r / ringCount) % 1);
      const ringY = hatchY + ringT * height;
      const ringW = effectiveTopW + (effectiveBottomHalfW - effectiveTopW) * ringT;
      const ringH = (10 + ringT * 14) * a;
      const ringAlpha = Math.sin(ringT * Math.PI) * 0.7 * a;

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
      const spread = (effectiveTopW + (effectiveBottomHalfW - effectiveTopW) * progress) * 0.85;
      const swirlX = Math.sin(p.phase + progress * Math.PI * 3) * spread;

      p.g.x = bottomCenterX + swirlX;
      p.g.y = hatchY + p.y;
      p.g.rotation = p.phase;

      const s = (0.4 + progress * 0.8) * Math.min(1, a * 1.2);
      p.g.scale.set(s, s);
      p.g.alpha = Math.min(1, progress * 1.6) * this.beamAlpha * a;
    }

    // 5. CẬP NHẬT 6-9 NHÁNH/CÁNH HOA ĐÀO BỊ HÚT NGƯỢC LÊN THEO TIA UFO (4A-15)
    for (const b of this.blossomBranches) {
      b.y -= b.speed * delta;
      b.swirlPhase += 0.04 * delta;
      b.g.rotation += b.rotationSpeed * delta;

      if (b.y < 12) {
        b.y = height + 10 + Math.random() * 30;
        b.x = (Math.random() - 0.5) * (bottomW * 0.7);
      }

      const prog = Math.max(0, Math.min(1, b.y / height));
      const coneW = (effectiveTopW * 0.75 + (effectiveBottomHalfW - effectiveTopW * 0.75) * prog);
      const swirl = Math.sin(b.swirlPhase + prog * Math.PI * 2.5) * (coneW * 0.65);

      b.g.x = bottomCenterX + swirl;
      b.g.y = hatchY + b.y;

      const scale = (0.55 + prog * 0.55) * Math.min(1, a * 1.2);
      b.g.scale.set(scale);
      b.g.alpha = Math.min(1, prog * 1.8) * this.beamAlpha * a;
    }
  }

  public setAlpha(a: number): void {
    this.beamAlpha = Math.max(0, Math.min(1, a));
    this.root.alpha = this.beamAlpha;
  }

  private fadeRafId: number | null = null;
  private fadeTimerId: ReturnType<typeof setTimeout> | null = null;
  private isDestroyed: boolean = false;

  private clearFadeTimers(): void {
    if (this.fadeRafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
    if (this.fadeTimerId !== null) {
      clearTimeout(this.fadeTimerId);
      this.fadeTimerId = null;
    }
  }

  public fadeOut(durationMs: number = 300): Promise<void> {
    this.clearFadeTimers();
    return new Promise((resolve) => {
      if (this.isDestroyed || (this.root as any).destroyed) {
        resolve();
        return;
      }
      const startAlpha = this.beamAlpha;
      const startAperture = this.apertureOpenRatio;
      const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

      const step = () => {
        if (this.isDestroyed || (this.root as any).destroyed) {
          this.clearFadeTimers();
          resolve();
          return;
        }
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / durationMs);
        const ease = 1 - Math.pow(1 - p, 2);
        this.beamAlpha = Math.max(0, startAlpha * (1 - ease));
        this.apertureOpenRatio = Math.max(0, startAperture * (1 - ease));
        this.root.alpha = this.beamAlpha;
        this.root.scale.set(1, 1);
        this.root.position.set(0, 0);

        if (p < 1) {
          const isTabHidden = typeof document !== 'undefined' && document.hidden === true;
          if (!isTabHidden && typeof requestAnimationFrame !== 'undefined') {
            this.fadeRafId = requestAnimationFrame(step);
          } else {
            this.fadeTimerId = setTimeout(step, 32);
          }
        } else {
          this.clearFadeTimers();
          this.beamAlpha = 0;
          this.apertureOpenRatio = 0;
          this.root.scale.set(1, 1);
          this.root.alpha = 0;
          this.root.visible = false;
          resolve();
        }
      };
      step();
    });
  }

  public destroy(): void {
    this.isDestroyed = true;
    this.clearFadeTimers();
    this.root.destroy({ children: true });
  }
}
