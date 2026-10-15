import { Container } from 'pixi.js';
import type { BackdropController, BackdropEffectName, BackdropEffectOptions } from './types';
import { ParallaxShaker } from './parallax-shaker';
import { WindSystem } from './wind-system';
import { AtmosphereEffects } from './atmosphere-effects';
import { WaterSystem } from './water-system';

export class BackdropControllerImpl implements BackdropController {
  public shaker = new ParallaxShaker();
  public wind = new WindSystem();
  public atmosphere = new AtmosphereEffects();
  public water = new WaterSystem();

  // Root container holding all visual backdrop effect overlays
  public container = new Container();

  // Map of active effects and their options
  private activeEffects = new Map<BackdropEffectName, BackdropEffectOptions>();

  constructor() {
    this.container.label = 'BackdropEffectsRoot';
    this.container.addChild(this.atmosphere.container);
    this.container.addChild(this.wind.container);
    this.container.addChild(this.water.container);
  }

  /**
   * Kích hoạt hoặc cập nhật một hiệu ứng nền theo hợp đồng
   */
  public setEffect(name: BackdropEffectName, options: BackdropEffectOptions = {}): void {
    const intensity = options.intensity ?? 1.0;
    const duration = options.duration ?? 0;
    const color = options.color;

    this.activeEffects.set(name, { intensity, duration, color });

    switch (name) {
      case 'shake':
        this.shaker.trigger(intensity, duration);
        break;

      case 'dim':
        this.atmosphere.setDim(intensity, duration);
        break;

      case 'blackout':
        this.atmosphere.setBlackout(intensity, duration);
        break;

      case 'flicker':
        this.atmosphere.setFlicker(intensity, duration);
        break;

      case 'wind':
        this.wind.trigger(intensity, duration);
        break;

      case 'tint':
        this.atmosphere.setTint(intensity, duration, color ?? 0x9c27b0);
        break;

      case 'lightRays':
        this.atmosphere.setLightRays(intensity, duration, color);
        break;

      case 'glow':
        this.atmosphere.setGlow(intensity, duration, color);
        break;

      case 'waterLevel':
        this.water.trigger(intensity, duration);
        break;
    }
  }

  /**
   * Dừng và khôi phục một hiệu ứng cụ thể về bình thường
   */
  public resetEffect(name: BackdropEffectName): void {
    this.activeEffects.delete(name);

    switch (name) {
      case 'shake':
        this.shaker.stop();
        break;

      case 'dim':
        this.atmosphere.resetDim();
        break;

      case 'blackout':
        this.atmosphere.resetBlackout();
        break;

      case 'flicker':
        this.atmosphere.resetFlicker();
        break;

      case 'wind':
        this.wind.stop();
        break;

      case 'tint':
        this.atmosphere.resetTint();
        break;

      case 'lightRays':
        this.atmosphere.resetLightRays();
        break;

      case 'glow':
        this.atmosphere.resetGlow();
        break;

      case 'waterLevel':
        this.water.stop();
        break;
    }
  }

  /**
   * Khôi phục toàn bộ cảnh quan về trạng thái mặc định (gọi khi round kết thúc hoặc reset)
   */
  public resetAllEffects(): void {
    this.activeEffects.clear();
    this.shaker.stop();
    this.wind.stop();
    this.atmosphere.resetAll();
    this.water.stop();
  }

  /**
   * Lấy danh sách hiệu ứng đang hoạt động
   */
  public getActiveEffects(): Map<BackdropEffectName, BackdropEffectOptions> {
    return new Map(this.activeEffects);
  }

  /**
   * Cập nhật chuyển động từng frame (60fps)
   */
  public update(delta: number, width: number, height: number): void {
    this.shaker.update(delta);
    this.atmosphere.update(delta, width, height);
    this.wind.update(delta, width, height);
    this.water.update(delta, width, height);
  }

  public destroy(): void {
    this.resetAllEffects();
    this.container.destroy({ children: true });
  }
}

export const backdrop: BackdropController = new BackdropControllerImpl();
