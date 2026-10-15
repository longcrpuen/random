import { Container, Graphics } from 'pixi.js';
import { backdropRegistry } from './reactive-registry';
import { store } from '../../../core/store';
import { WORLD_COLORS } from '../../types';

interface WindParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  kind: 'leaf-gold' | 'petal-red' | 'dust';
  alpha: number;
  active: boolean;
}

export class WindSystem {
  public container = new Container();
  private graphics = new Graphics();
  private active: boolean = false;
  private intensity: number = 0;
  private duration: number = 0;
  private elapsed: number = 0;
  private phase: number = 0;

  // Particle pool
  private maxParticles = 40;
  private particles: WindParticle[] = [];

  constructor() {
    this.container.addChild(this.graphics);
    this.initPool();
  }

  private initPool(): void {
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vRot: 0,
        size: 4,
        kind: i % 3 === 0 ? 'petal-red' : i % 3 === 1 ? 'leaf-gold' : 'dust',
        alpha: 0.8,
        active: false,
      });
    }
  }

  public trigger(intensity: number = 1.0, duration: number = 0): void {
    this.active = true;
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
      this.spawnParticle(this.particles[i]!, screenW, screenH, true);
    }
  }

  public stop(): void {
    this.active = false;
    this.intensity = 0;
    this.duration = 0;
    this.elapsed = 0;
    for (const p of this.particles) {
      p.active = false;
    }
    this.graphics.clear();
    this.resetReactiveObjects();
  }

  private spawnParticle(p: WindParticle, screenW: number, screenH: number, randomizeX: boolean = false): void {
    p.active = true;
    p.x = randomizeX ? Math.random() * screenW : -20 - Math.random() * 50;
    p.y = 80 + Math.random() * (screenH - 140);

    const speedBase = 6 + this.intensity * 12;
    p.vx = speedBase + (Math.random() - 0.2) * 4;
    p.vy = (Math.random() - 0.4) * 3;
    p.rot = Math.random() * Math.PI * 2;
    p.vRot = (Math.random() - 0.5) * 0.25 * this.intensity;
    p.size = p.kind === 'dust' ? 2.5 + Math.random() * 2 : 4 + Math.random() * 3.5;
    p.alpha = 0.5 + Math.random() * 0.45;
  }

  public update(delta: number, width: number, height: number): void {
    if (!this.active) {
      this.resetReactiveObjects();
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
    this.phase += delta * 0.08 * (1 + effectiveIntensity * 2);

    // 1. Tác động lên cây cối trong khu trường NEU & vỉa hè
    const reg = backdropRegistry.getRegistry();
    for (const tree of reg.trees) {
      // Cây uốn lượn theo gió
      const sway = Math.sin(this.phase + tree.baseX * 0.02) * 0.12 * effectiveIntensity * tree.flexibility;
      tree.container.rotation = tree.baseRotation + sway;
      // Nhấc nhẹ gốc khi gió cực mạnh
      tree.container.skew.x = Math.sin(this.phase * 1.4) * 0.08 * effectiveIntensity * tree.flexibility;
    }

    // 2. Tác động lên dây cờ & băng rôn Nhà văn hóa
    if (reg.bunting) {
      reg.bunting.setWind(effectiveIntensity, this.phase);
    }

    // 3. Cập nhật và vẽ các hạt lá/bụi bay ngang
    const isReduced = Boolean(store.getState()?.config?.reducedEffects);
    const maxActive = isReduced ? 10 : this.maxParticles;

    this.graphics.clear();

    for (let i = 0; i < maxActive; i++) {
      const p = this.particles[i]!;
      if (!p.active) {
        this.spawnParticle(p, width, height, false);
      }

      p.x += p.vx * delta * (effectiveIntensity * 0.8 + 0.3);
      p.y += p.vy * delta + Math.sin(this.phase + i) * 0.8;
      p.rot += p.vRot * delta;

      if (p.x > width + 30 || p.y > height + 20 || p.y < 30) {
        this.spawnParticle(p, width, height, false);
      }

      // Vẽ hạt lá / cánh hoa / bụi
      if (p.kind === 'petal-red') {
        // Cánh hoa phượng đỏ rực rỡ
        this.graphics
          .ellipse(p.x, p.y, p.size * 1.3, p.size * 0.7)
          .fill({ color: WORLD_COLORS.dangerSoft, alpha: p.alpha })
          .stroke({ width: 1, color: WORLD_COLORS.strokePlum, alpha: p.alpha * 0.6 });
      } else if (p.kind === 'leaf-gold') {
        // Lá bàng vàng úa mùa thu
        this.graphics
          .ellipse(p.x, p.y, p.size * 1.2, p.size * 0.8)
          .fill({ color: WORLD_COLORS.butter, alpha: p.alpha })
          .stroke({ width: 1, color: 0x9c5b40, alpha: p.alpha * 0.6 });
      } else {
        // Hạt bụi gió cuốn
        this.graphics
          .circle(p.x, p.y, p.size * 0.7)
          .fill({ color: 0xead9cf, alpha: p.alpha * 0.7 });
      }
    }
  }

  private resetReactiveObjects(): void {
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
