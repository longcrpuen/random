import type { Container } from 'pixi.js';
import type { PoseType, PoseOptions } from '../person-sprite';

export type ActorKind = 'person' | 'npc' | 'creature' | 'prop';

export type ActorEffectName =
  | 'lift'       // Bay lên/nhấc bổng lơ lửng, xoay nhẹ
  | 'wind'       // Bị gió thổi lay giật theo hướng gió
  | 'float'      // Trôi nổi bồng bềnh dưới nước (nước dâng sóng thần)
  | 'panic'      // Hoảng loạn, chạy tán loạn, vẫy tay chân/đập cánh
  | 'freeze'     // Đóng băng, đứng sững, quỳ gối chiêm bái
  | 'highlight'  // Phát sáng hào quang / viền sáng rực rỡ
  | 'shake';     // Rung lắc dữ dội tại chỗ

export interface ActorEffectOptions {
  intensity?: number;  // Cường độ 0.0 -> 1.0 (mặc định 1.0)
  duration?: number;   // Thời lượng tính bằng giây
  direction?: number;  // Hướng tác động: -1 (trái) hoặc 1 (phải)
  phase?: number;      // Pha dao động cho wave/sin
  color?: number;      // Màu sắc viền sáng / tint (nếu có)
  [key: string]: unknown;
}

export interface Actor {
  id: string;
  kind: ActorKind;
  root: Container;
  x: number;
  y: number;
  getFootY?(): number;
  applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void;
  setPose?(pose: PoseType, opts?: PoseOptions): void;
  resetActor?(): void;
}

export interface ActorRegistry {
  register(actor: Actor): void;
  unregister(id: string): void;
  get(id: string): Actor | undefined;
  getAll(): Actor[];
  getByKind(kind: ActorKind): Actor[];
  applyEffectToAll(effect: ActorEffectName, opts?: ActorEffectOptions): void;
  applyEffectToKind(kind: ActorKind, effect: ActorEffectName, opts?: ActorEffectOptions): void;
  resetAll(): void;
  clear(): void;
}
