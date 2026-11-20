import { Container, Graphics } from 'pixi.js';
import { backdropRegistry } from './reactive-registry';
import { store } from '../../../core/store';

export class AtmosphereEffects {
  public container = new Container();

  // Internal visual layers
  private dimGraphics = new Graphics();
  private tintGraphics = new Graphics();
  private blackoutGraphics = new Graphics();
  private lightRaysGraphics = new Graphics();
  private glowGraphics = new Graphics();

  // State: Dim
  private dimActive = false;
  private dimIntensity = 0;
  private dimDuration = 0;
  private dimElapsed = 0;
  private currentDimAlpha = 0;

  // State: Blackout
  private blackoutActive = false;
  private blackoutIntensity = 0;
  private blackoutDuration = 0;
  private blackoutElapsed = 0;
  private blackoutSparkPhase = 0;

  // State: Flicker
  private flickerActive = false;
  private flickerIntensity = 0;
  private flickerDuration = 0;
  private flickerElapsed = 0;
  private flickerFrame = 0;

  // State: Tint
  private tintActive = false;
  private tintIntensity = 0;
  private tintDuration = 0;
  private tintElapsed = 0;
  private tintColor = 0x9c27b0;

  // State: LightRays
  private raysActive = false;
  private raysIntensity = 0;
  private raysDuration = 0;
  private raysElapsed = 0;
  private raysPhase = 0;
  private raysColor = 0xfffae0;

  // State: Glow
  private glowActive = false;
  private glowIntensity = 0;
  private glowDuration = 0;
  private glowElapsed = 0;
  private glowPhase = 0;
  private glowColor = 0xffe066;

  constructor() {
    this.container.addChild(this.glowGraphics);
    this.container.addChild(this.lightRaysGraphics);
    this.container.addChild(this.tintGraphics);
    this.container.addChild(this.dimGraphics);
    this.container.addChild(this.blackoutGraphics);
  }

  // --- TRIGGER METHODS ---

  public setDim(intensity: number = 1.0, duration: number = 0): void {
    this.dimActive = true;
    this.dimIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.dimDuration = Math.max(0, duration);
    this.dimElapsed = 0;
  }

  public resetDim(): void {
    this.dimActive = false;
    this.dimIntensity = 0;
    this.dimDuration = 0;
    this.dimElapsed = 0;
    this.currentDimAlpha = 0;
    this.dimGraphics.clear();
  }

  public setBlackout(intensity: number = 1.0, duration: number = 0): void {
    this.blackoutActive = true;
    this.blackoutIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.blackoutDuration = Math.max(0, duration);
    this.blackoutElapsed = 0;
    this.blackoutSparkPhase = 0;
  }

  public resetBlackout(): void {
    this.blackoutActive = false;
    this.blackoutIntensity = 0;
    this.blackoutDuration = 0;
    this.blackoutElapsed = 0;
    this.blackoutGraphics.clear();
    this.resetLampsAndSigns();
  }

  public setFlicker(intensity: number = 1.0, duration: number = 0): void {
    this.flickerActive = true;
    this.flickerIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.flickerDuration = Math.max(0, duration);
    this.flickerElapsed = 0;
    this.flickerFrame = 0;
  }

  public resetFlicker(): void {
    this.flickerActive = false;
    this.flickerIntensity = 0;
    this.flickerDuration = 0;
    this.flickerElapsed = 0;
    this.resetLampsAndSigns();
  }

  public setTint(intensity: number = 1.0, duration: number = 0, color: number = 0x9c27b0): void {
    this.tintActive = true;
    this.tintIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.tintDuration = Math.max(0, duration);
    this.tintElapsed = 0;
    this.tintColor = color;
  }

  public resetTint(): void {
    this.tintActive = false;
    this.tintIntensity = 0;
    this.tintDuration = 0;
    this.tintElapsed = 0;
    this.tintGraphics.clear();
  }

  public setLightRays(intensity: number = 1.0, duration: number = 0, color?: number): void {
    this.raysActive = true;
    this.raysIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.raysDuration = Math.max(0, duration);
    this.raysElapsed = 0;
    this.raysPhase = 0;
    if (color !== undefined) this.raysColor = color;
  }

  public resetLightRays(): void {
    this.raysActive = false;
    this.raysIntensity = 0;
    this.raysDuration = 0;
    this.raysElapsed = 0;
    this.lightRaysGraphics.clear();
  }

  public setGlow(intensity: number = 1.0, duration: number = 0, color?: number): void {
    this.glowActive = true;
    this.glowIntensity = Math.max(0.1, Math.min(1.0, intensity));
    this.glowDuration = Math.max(0, duration);
    this.glowElapsed = 0;
    this.glowPhase = 0;
    if (color !== undefined) this.glowColor = color;
  }

  public resetGlow(): void {
    this.glowActive = false;
    this.glowIntensity = 0;
    this.glowDuration = 0;
    this.glowElapsed = 0;
    this.glowGraphics.clear();
  }

  public resetAll(): void {
    this.resetDim();
    this.resetBlackout();
    this.resetFlicker();
    this.resetTint();
    this.resetLightRays();
    this.resetGlow();
  }

  // --- UPDATE LOOP ---

  public update(delta: number, width: number, height: number): void {
    const dt = (delta * 16.66) / 1000;
    const isReduced = Boolean(store.getState()?.config?.reducedEffects);

    // 1. DIM EFFECT
    if (this.dimActive) {
      this.dimElapsed += dt;
      let decay = 1.0;
      if (this.dimDuration > 0) {
        if (this.dimElapsed >= this.dimDuration) {
          this.resetDim();
        } else {
          decay = 1.0 - this.dimElapsed / this.dimDuration;
        }
      }

      if (this.dimActive) {
        const targetAlpha = Math.min(0.72, 0.72 * this.dimIntensity * decay);
        this.currentDimAlpha += (targetAlpha - this.currentDimAlpha) * 0.1 * delta;
        this.dimGraphics.clear();
        this.dimGraphics
          .rect(-20, -20, width + 40, height + 40)
          .fill({ color: 0x140e24, alpha: this.currentDimAlpha });
      }
    }

    // 2. BLACKOUT EFFECT
    if (this.blackoutActive) {
      this.blackoutElapsed += dt;
      let decay = 1.0;
      if (this.blackoutDuration > 0) {
        if (this.blackoutElapsed >= this.blackoutDuration) {
          this.resetBlackout();
        } else {
          decay = 1.0 - this.blackoutElapsed / this.blackoutDuration;
        }
      }

      if (this.blackoutActive) {
        this.blackoutSparkPhase += delta * 0.2;
        // Đột ngột tối sầm, đôi khi chớp tia điện yếu ớt
        const spark = Math.sin(this.blackoutSparkPhase * 5) > 0.94 ? 0.25 : 0;
        const blackoutAlpha = Math.min(0.88, (0.84 - spark) * this.blackoutIntensity * decay);

        this.blackoutGraphics.clear();
        this.blackoutGraphics
          .rect(-20, -20, width + 40, height + 40)
          .fill({ color: 0x090514, alpha: blackoutAlpha });

        // Tắt đèn đường & cửa sổ
        this.applyBlackoutToReactive(true, spark > 0);
      }
    }

    // 3. FLICKER EFFECT
    if (this.flickerActive) {
      this.flickerElapsed += dt;
      let decay = 1.0;
      if (this.flickerDuration > 0) {
        if (this.flickerElapsed >= this.flickerDuration) {
          this.resetFlicker();
        } else {
          decay = 1.0 - this.flickerElapsed / this.flickerDuration;
        }
      }

      if (this.flickerActive) {
        this.flickerFrame++;
        // Dao động ánh sáng ngẫu nhiên
        const flickerStep = Math.sin(this.flickerFrame * 0.8) * Math.cos(this.flickerFrame * 1.3);
        const flickerOn = flickerStep > -0.2;
        const flickerRate = Math.abs(flickerStep) * this.flickerIntensity * decay;

        this.applyFlickerToReactive(flickerRate, flickerOn);
      }
    }

    // 4. TINT EFFECT
    if (this.tintActive) {
      this.tintElapsed += dt;
      let decay = 1.0;
      if (this.tintDuration > 0) {
        if (this.tintElapsed >= this.tintDuration) {
          this.resetTint();
        } else {
          decay = 1.0 - this.tintElapsed / this.tintDuration;
        }
      }

      if (this.tintActive) {
        const tintAlpha = Math.min(0.38, 0.35 * this.tintIntensity * decay);
        this.tintGraphics.clear();
        this.tintGraphics
          .rect(-20, -20, width + 40, height + 40)
          .fill({ color: this.tintColor, alpha: tintAlpha });
      }
    }

    // 5. LIGHT RAYS EFFECT
    if (this.raysActive) {
      this.raysElapsed += dt;
      let decay = 1.0;
      if (this.raysDuration > 0) {
        if (this.raysElapsed >= this.raysDuration) {
          this.resetLightRays();
        } else {
          decay = 1.0 - this.raysElapsed / this.raysDuration;
        }
      }

      if (this.raysActive) {
        this.raysPhase += delta * 0.015;
        this.renderLightRays(width, height, this.raysIntensity * decay, isReduced);
      }
    }

    // 6. GLOW EFFECT
    if (this.glowActive) {
      this.glowElapsed += dt;
      let decay = 1.0;
      if (this.glowDuration > 0) {
        if (this.glowElapsed >= this.glowDuration) {
          this.resetGlow();
        } else {
          decay = 1.0 - this.glowElapsed / this.glowDuration;
        }
      }

      if (this.glowActive) {
        this.glowPhase += delta * 0.05;
        this.renderBuildingGlow(width, height, this.glowIntensity * decay, isReduced);
      }
    }
  }

  private renderLightRays(width: number, height: number, intensity: number, isReduced: boolean): void {
    this.lightRaysGraphics.clear();
    const originX = width * 0.5;
    const originY = -50;
    const rayLength = height * 1.5;
    const numRays = isReduced ? 5 : 8;

    const baseAngle = Math.PI / 2; // chiếu từ trên xuống
    const spread = Math.PI * 0.55;

    for (let i = 0; i < numRays; i++) {
      const frac = (i / (numRays - 1)) - 0.5;
      const angle = baseAngle + frac * spread + Math.sin(this.raysPhase + i * 1.2) * 0.08;
      const rayWidth = 0.08 + Math.sin(this.raysPhase * 1.5 + i) * 0.02;

      const x1 = originX + Math.cos(angle - rayWidth) * rayLength;
      const y1 = originY + Math.sin(angle - rayWidth) * rayLength;
      const x2 = originX + Math.cos(angle + rayWidth) * rayLength;
      const y2 = originY + Math.sin(angle + rayWidth) * rayLength;

      const alpha = (0.12 + Math.sin(this.raysPhase * 2 + i * 1.5) * 0.06) * intensity;

      this.lightRaysGraphics
        .poly([
          originX, originY,
          x1, y1,
          x2, y2,
        ])
        .fill({ color: this.raysColor, alpha: Math.max(0.04, alpha) });
    }
  }

  private renderBuildingGlow(_width: number, _height: number, intensity: number, isReduced: boolean): void {
    this.glowGraphics.clear();
    // AUDIT-29: Không vẽ quầng sáng tòa nhà ma khi đã tắt nền NEU (neuBgOn = false)
    const neuBgOn = store.getState()?.config?.neuBgOn !== false;
    if (!neuBgOn) return;
    const reg = backdropRegistry.getRegistry();
    const pulse = 0.55 + Math.sin(this.glowPhase) * 0.35;
    const alpha = Math.min(0.9, pulse * intensity);
    const strokeWidth = isReduced ? 3 : 5;

    // Viền sáng quanh Nhà văn hóa
    if (reg.nhaVanHoa && reg.nhaVanHoa.visible) {
      const nx = reg.nhaVanHoa.x;
      const ny = reg.nhaVanHoa.y;
      const nw = 340 * 0.95;
      const nh = 210 * 0.95;

      this.glowGraphics
        .roundRect(nx - 4, ny + 36, nw + 8, nh - 32, 10)
        .stroke({ width: strokeWidth, color: this.glowColor, alpha: alpha * 0.8 });

      // Tam giác mái
      this.glowGraphics
        .poly([
          nx + 8, ny + 40,
          nx + nw / 2, ny + 2,
          nx + nw - 8, ny + 40,
        ])
        .stroke({ width: strokeWidth, color: this.glowColor, alpha: alpha });
    }

    // Viền sáng quanh Tòa A2
    if (reg.toaA2 && reg.toaA2.visible) {
      const ax = reg.toaA2.x;
      const ay = reg.toaA2.y;
      const aw = 440 * 0.9;
      const ah = 240 * 0.9;

      this.glowGraphics
        .roundRect(ax - 6, ay + 12, aw + 12, ah, 8)
        .stroke({ width: strokeWidth, color: this.glowColor, alpha: alpha * 0.85 });
    }
  }

  private applyBlackoutToReactive(isBlackout: boolean, hasSpark: boolean): void {
    const reg = backdropRegistry.getRegistry();
    if (reg.windowsGrid) {
      reg.windowsGrid.setFlicker(hasSpark ? 0.4 : 0.0, isBlackout);
    }
    if (reg.neuSign) {
      reg.neuSign.setFlicker(hasSpark ? 0.5 : 0.0, isBlackout);
    }
    if (reg.stanfordSign) {
      reg.stanfordSign.setFlicker(hasSpark ? 0.4 : 0.0, isBlackout);
    }
    for (const lamp of reg.lamps) {
      lamp.alpha = hasSpark ? 0.5 : 0.25;
    }
  }

  private applyFlickerToReactive(flickerRate: number, flickerOn: boolean): void {
    const reg = backdropRegistry.getRegistry();
    if (reg.windowsGrid) {
      reg.windowsGrid.setFlicker(flickerRate, !flickerOn);
    }
    if (reg.neuSign) {
      reg.neuSign.setFlicker(flickerRate, !flickerOn);
    }
    if (reg.stanfordSign) {
      reg.stanfordSign.setFlicker(flickerRate, !flickerOn);
    }
    for (const lamp of reg.lamps) {
      lamp.alpha = flickerOn ? 1.0 : 0.35 + flickerRate * 0.3;
    }
  }

  private resetLampsAndSigns(): void {
    const reg = backdropRegistry.getRegistry();
    if (reg.windowsGrid) reg.windowsGrid.reset();
    if (reg.neuSign) reg.neuSign.reset();
    if (reg.stanfordSign) reg.stanfordSign.reset();
    for (const lamp of reg.lamps) {
      lamp.alpha = 1.0;
    }
  }
}
