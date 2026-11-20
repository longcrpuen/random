import { Container, Graphics } from 'pixi.js';
import { backdropRegistry } from './reactive-registry';
import { store } from '../../../core/store';
import { WORLD_COLORS } from '../../types';

export class WindSystem {
  public container = new Container();
  private graphics = new Graphics();
  private active: boolean = false;
  private isReset: boolean = true;
  private intensity: number = 0;
  private duration: number = 0;
  private elapsed: number = 0;
  private phase: number = 0;

  // Particle pool using TypedArrays for zero-allocation and GC optimization
  private readonly maxParticles = 40;
  private posX = new Float32Array(40);
  private posY = new Float32Array(40);
  private velX = new Float32Array(40);
  private velY = new Float32Array(40);
  private rot = new Float32Array(40);
  private vRot = new Float32Array(40);
  private size = new Float32Array(40);
  private alpha = new Float32Array(40);
  private kind = new Uint8Array(40); // 0 = petal-red, 1 = leaf-gold, 2 = dust
  private isActive = new Uint8Array(40);

  constructor() {
    this.container.addChild(this.graphics);
    this.initPool();
  }

  private initPool(): void {
    for (let i = 0; i < this.maxParticles; i++) {
      this.kind[i] = i % 3;
      this.isActive[i] = 0;
      this.size[i] = 4;
      this.alpha[i] = 0.8;
    }
  }

  public trigger(intensity: number = 1.0, duration: number = 0): void {
    this.active = true;
    this.isReset = false;
    this.intensity = Math.max(0.1, Math.min(1.0, intensity));
    this.duration = Math.max(0, duration);
    this.elapsed = 0;
    this.phase = 0;

    const isReduced = Boolean(store.getState()?.config?.reducedEffects);
    const count = isReduced ? 10 : this.maxParticles;

    // Spawn initial particles
    const screenW = 1200;
    const screenH = 800;
    for (let i = 0; i < count; i++) {
      this.spawnParticle(i, screenW, screenH, true);
    }
  }

  public stop(): void {
    this.active = false;
    this.intensity = 0;
    this.duration = 0;
    this.elapsed = 0;
    this.isActive.fill(0);
    this.graphics.clear();
    this.resetReactiveObjects();
  }

  private spawnParticle(i: number, screenW: number, screenH: number, randomizeX: boolean = false): void {
    this.isActive[i] = 1;
    this.posX[i] = randomizeX ? Math.random() * screenW : -20 - Math.random() * 50;
    this.posY[i] = 80 + Math.random() * (screenH - 140);

    const speedBase = 6 + this.intensity * 12;
    this.velX[i] = speedBase + (Math.random() - 0.2) * 4;
    this.velY[i] = (Math.random() - 0.4) * 3;
    this.rot[i] = Math.random() * Math.PI * 2;
    this.vRot[i] = (Math.random() - 0.5) * 0.25 * this.intensity;
    this.size[i] = this.kind[i] === 2 ? 2.5 + Math.random() * 2 : 4 + Math.random() * 3.5;
    this.alpha[i] = 0.5 + Math.random() * 0.45;
  }

  public update(delta: number, width: number, height: number): void {
    if (!this.active) {
      if (!this.isReset) {
        this.resetReactiveObjects();
      }
      return;
    }

    const dt = (delta * 16.66) / 1000;
    this.elapsed += dt;

    let decay = 1.0;
    if (this.duration > 0) {
      if (this.elapsed >= this.duration) {
        this.stop();
        return;
      }
      decay = Math.max(0, 1.0 - this.elapsed / this.duration);
    }

    const effectiveIntensity = this.intensity * decay;
    if (effectiveIntensity <= 0.001) {
      if (!this.isReset) {
        this.resetReactiveObjects();
      }
      return;
    }
    this.isReset = false;
    this.phase += delta * 0.08 * (1 + effectiveIntensity * 2);

    // 1. Tác động lên cây cối trong khu trường NEU & vỉa hè
    const reg = backdropRegistry.getRegistry();
    for (const tree of reg.trees) {
      const sway = Math.sin(this.phase + tree.baseX * 0.02) * 0.12 * effectiveIntensity * tree.flexibility;
      tree.container.rotation = tree.baseRotation + sway;
      tree.container.skew.x = Math.sin(this.phase * 1.4) * 0.08 * effectiveIntensity * tree.flexibility;
    }

    // 2. Tác động lên dây cờ & băng rôn Nhà văn hóa
    if (reg.bunting) {
      reg.bunting.setWind(effectiveIntensity, this.phase);
    }

    // 3. Cập nhật và vẽ các hạt lá/bụi bay ngang qua typed arrays
    const isReduced = Boolean(store.getState()?.config?.reducedEffects);
    const maxActive = isReduced ? 10 : this.maxParticles;

    this.graphics.clear();

    for (let i = 0; i < maxActive; i++) {
      if (!this.isActive[i]) {
        this.spawnParticle(i, width, height, false);
      }

      const vx = this.velX[i] ?? 0;
      const vy = this.velY[i] ?? 0;
      const vr = this.vRot[i] ?? 0;
      this.posX[i] = (this.posX[i] ?? 0) + vx * delta * (effectiveIntensity * 0.8 + 0.3);
      this.posY[i] = (this.posY[i] ?? 0) + vy * delta + Math.sin(this.phase + i) * 0.8;
      this.rot[i] = (this.rot[i] ?? 0) + vr * delta;

      const px = this.posX[i]!;
      const py = this.posY[i]!;
      const pSize = this.size[i]!;
      const pAlpha = this.alpha[i]!;
      const pKind = this.kind[i]!;

      if (px > width + 30 || py > height + 20 || py < 30) {
        this.spawnParticle(i, width, height, false);
        continue;
      }

      // Vẽ hạt lá / cánh hoa / bụi
      if (pKind === 0) {
        // Cánh hoa phượng đỏ
        this.graphics
          .ellipse(px, py, pSize * 1.3, pSize * 0.7)
          .fill({ color: WORLD_COLORS.dangerSoft, alpha: pAlpha })
          .stroke({ width: 1, color: WORLD_COLORS.strokePlum, alpha: pAlpha * 0.6 });
      } else if (pKind === 1) {
        // Lá bàng vàng úa
        this.graphics
          .ellipse(px, py, pSize * 1.2, pSize * 0.8)
          .fill({ color: WORLD_COLORS.butter, alpha: pAlpha })
          .stroke({ width: 1, color: 0x9c5b40, alpha: pAlpha * 0.6 });
      } else {
        // Hạt bụi gió cuốn
        this.graphics
          .circle(px, py, pSize * 0.7)
          .fill({ color: 0xead9cf, alpha: pAlpha * 0.7 });
      }
    }
  }

  private resetReactiveObjects(): void {
    if (this.isReset) return;
    this.isReset = true;
    const reg = backdropRegistry.getRegistry();
    for (const tree of reg.trees) {
      tree.container.rotation = tree.baseRotation;
      tree.container.skew.x = 0;
    }
    if (reg.bunting) {
      reg.bunting.reset();
    }
  }
}
