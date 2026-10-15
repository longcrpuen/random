import { backdropRegistry } from './reactive-registry';
import { store } from '../../../core/store';

export class ParallaxShaker {
  private active: boolean = false;
  private intensity: number = 1.0;
  private duration: number = 0; // seconds, 0 = continuous
  private elapsed: number = 0;
  private phase: number = 0;

  public trigger(intensity: number = 1.0, duration: number = 0): void {
    this.active = true;
    this.intensity = Math.max(0.05, Math.min(1.0, intensity));
    this.duration = Math.max(0, duration);
    this.elapsed = 0;
    this.phase = Math.random() * 100;
  }

  public stop(): void {
    this.active = false;
    this.intensity = 0;
    this.duration = 0;
    this.elapsed = 0;
    this.resetTransforms();
  }

  public update(delta: number): void {
    if (!this.active) return;

    const dt = (delta * 16.66) / 1000; // seconds
    this.elapsed += dt;

    let decay = 1.0;
    if (this.duration > 0) {
      if (this.elapsed >= this.duration) {
        this.stop();
        return;
      }
      decay = Math.max(0, 1.0 - this.elapsed / this.duration);
    }

    const isReduced = Boolean(store.getState()?.config?.reducedEffects);
    const ampMult = isReduced ? 0.45 : 1.0;
    const effectiveAmp = this.intensity * decay * ampMult;

    this.phase += delta * 0.45;
    const reg = backdropRegistry.getRegistry();

    // 1. Far Skyline / Far houses (tầng xa - biên độ nhỏ nhất)
    if (reg.farHousesLayer) {
      const sx = Math.sin(this.phase * 1.8) * 3.5 * effectiveAmp;
      const sy = Math.cos(this.phase * 2.2) * 2.0 * effectiveAmp;
      reg.farHousesLayer.position.set(sx, sy);
    }

    // 2. Near Shops & Major Landmarks (Hội trường A, Tòa A2 - tầng trung)
    if (reg.nearShopsLayer) {
      const sx = Math.cos(this.phase * 2.4) * 8.0 * effectiveAmp;
      const sy = Math.sin(this.phase * 2.8) * 5.5 * effectiveAmp;
      reg.nearShopsLayer.position.set(sx, sy);
    }

    // 3. Street Layer (Mặt đất / vỉa hè)
    if (reg.streetLayer) {
      const sx = Math.sin(this.phase * 3.1) * 4.5 * effectiveAmp;
      const sy = Math.cos(this.phase * 2.9) * 3.0 * effectiveAmp;
      reg.streetLayer.position.set(sx, sy);
    }

    // 4. Biển hiệu & Xe buýt rung lắc tự do
    if (!isReduced) {
      if (reg.bus && reg.bus.visible) {
        reg.bus.rotation = Math.sin(this.phase * 4.2) * 0.05 * effectiveAmp;
      }
      if (reg.stanfordStall) {
        reg.stanfordStall.rotation = Math.cos(this.phase * 3.6) * 0.03 * effectiveAmp;
      }
      if (reg.busStop) {
        reg.busStop.rotation = Math.sin(this.phase * 3.8) * 0.025 * effectiveAmp;
      }
    }
  }

  public resetTransforms(): void {
    const reg = backdropRegistry.getRegistry();
    if (reg.farHousesLayer) reg.farHousesLayer.position.set(0, 0);
    if (reg.nearShopsLayer) reg.nearShopsLayer.position.set(0, 0);
    if (reg.streetLayer) reg.streetLayer.position.set(0, 0);
    if (reg.bus) reg.bus.rotation = 0;
    if (reg.stanfordStall) reg.stanfordStall.rotation = 0;
    if (reg.busStop) reg.busStop.rotation = 0;
  }
}
