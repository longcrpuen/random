import { Container } from 'pixi.js';
import type { Actor, ActorKind, ActorEffectName, ActorEffectOptions } from './types';

export interface PropActorOptions {
  id: string;
  name?: string;
  root: Container;
  getFootY?: () => number;
}

export class PropActor implements Actor {
  public id: string;
  public kind: ActorKind = 'prop';
  public name: string;
  public root: Container;

  public baseX: number;
  public baseY: number;
  public baseRotation: number;
  public baseScaleX: number;
  public baseScaleY: number;
  public baseSkewX: number;
  public baseSkewY: number;
  public baseAlpha: number;
  public baseTint: number;

  private customGetFootY?: () => number;

  constructor(options: PropActorOptions) {
    this.id = options.id;
    this.name = options.name || options.id;
    this.root = options.root;
    this.customGetFootY = options.getFootY;

    this.baseX = this.root.x;
    this.baseY = this.root.y;
    this.baseRotation = this.root.rotation;
    this.baseScaleX = this.root.scale.x;
    this.baseScaleY = this.root.scale.y;
    this.baseSkewX = this.root.skew.x;
    this.baseSkewY = this.root.skew.y;
    this.baseAlpha = this.root.alpha;
    this.baseTint = (this.root as unknown as { tint?: number }).tint ?? 0xffffff;
  }

  public get x(): number {
    return this.root.x;
  }
  public set x(val: number) {
    this.root.x = val;
    this.baseX = val;
  }

  public get y(): number {
    return this.root.y;
  }
  public set y(val: number) {
    this.root.y = val;
    this.baseY = val;
  }

  public getFootY(): number {
    if (this.customGetFootY) {
      return this.customGetFootY();
    }
    return this.root.y;
  }

  public applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void {
    const intensity = opts?.intensity ?? 1.0;
    const direction = opts?.direction ?? 1;

    switch (effect) {
      case 'lift':
        // Bay lên lơ lửng, xoay nhẹ
        this.root.y = this.baseY - 32 * intensity;
        this.root.rotation = this.baseRotation + 0.08 * direction * intensity;
        break;

      case 'wind':
        // Bị gió thổi lay giật theo hướng gió
        this.root.skew.x = this.baseSkewX + 0.16 * direction * intensity;
        this.root.rotation = this.baseRotation + 0.05 * direction * intensity;
        break;

      case 'float': {
        // Trôi nổi bồng bềnh dưới nước
        const phase = opts?.phase ?? 0;
        this.root.y = this.baseY - 18 * intensity + Math.sin(phase) * 6 * intensity;
        this.root.rotation = this.baseRotation + Math.cos(phase) * 0.05 * intensity;
        break;
      }

      case 'panic':
        // Rung lắc nhẹ do chấn động
        this.root.x = this.baseX + (Math.random() - 0.5) * 6 * intensity;
        break;

      case 'freeze':
        // Đóng băng, đứng sững, trả về trạng thái tĩnh ban đầu
        this.root.x = this.baseX;
        this.root.y = this.baseY;
        this.root.rotation = this.baseRotation;
        this.root.skew.x = this.baseSkewX;
        this.root.skew.y = this.baseSkewY;
        break;

      case 'highlight': {
        // Phát sáng hào quang / đổi màu sắc
        const color = opts?.color ?? 0xffe082;
        (this.root as unknown as { tint?: number }).tint = color;
        break;
      }

      case 'shake':
        // Rung lắc dữ dội tại chỗ
        this.root.x = this.baseX + (Math.random() - 0.5) * 10 * intensity;
        this.root.y = this.baseY + (Math.random() - 0.5) * 6 * intensity;
        break;
    }
  }

  public resetActor(): void {
    this.root.x = this.baseX;
    this.root.y = this.baseY;
    this.root.rotation = this.baseRotation;
    this.root.scale.set(this.baseScaleX, this.baseScaleY);
    this.root.skew.set(this.baseSkewX, this.baseSkewY);
    this.root.alpha = this.baseAlpha;
    (this.root as unknown as { tint?: number }).tint = this.baseTint;
  }
}
