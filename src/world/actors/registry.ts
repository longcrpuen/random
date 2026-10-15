import type {
  Actor,
  ActorKind,
  ActorEffectName,
  ActorEffectOptions,
  ActorRegistry,
} from './types';

export class ActorRegistryImpl implements ActorRegistry {
  private actorsMap = new Map<string, Actor>();

  public register(actor: Actor): void {
    if (!actor || !actor.id) return;
    this.actorsMap.set(actor.id, actor);
  }

  public unregister(id: string): void {
    this.actorsMap.delete(id);
  }

  public get(id: string): Actor | undefined {
    return this.actorsMap.get(id);
  }

  public getAll(): Actor[] {
    return Array.from(this.actorsMap.values());
  }

  public getByKind(kind: ActorKind): Actor[] {
    const res: Actor[] = [];
    for (const actor of this.actorsMap.values()) {
      if (actor.kind === kind) {
        res.push(actor);
      }
    }
    return res;
  }

  public applyEffectToAll(effect: ActorEffectName, opts?: ActorEffectOptions): void {
    for (const actor of this.actorsMap.values()) {
      try {
        actor.applyEffect(effect, opts);
      } catch (err) {
        console.warn(`[ActorRegistry] Lỗi applyEffect '${effect}' cho actor '${actor.id}':`, err);
      }
    }
  }

  public applyEffectToKind(
    kind: ActorKind,
    effect: ActorEffectName,
    opts?: ActorEffectOptions
  ): void {
    for (const actor of this.actorsMap.values()) {
      if (actor.kind === kind) {
        try {
          actor.applyEffect(effect, opts);
        } catch (err) {
          console.warn(`[ActorRegistry] Lỗi applyEffect '${effect}' cho actor '${actor.id}':`, err);
        }
      }
    }
  }

  public resetAll(): void {
    for (const actor of this.actorsMap.values()) {
      try {
        actor.resetActor?.();
      } catch (err) {
        console.warn(`[ActorRegistry] Lỗi resetActor cho actor '${actor.id}':`, err);
      }
    }
  }

  public clear(): void {
    this.actorsMap.clear();
  }

  public get size(): number {
    return this.actorsMap.size;
  }
}

export const actors = new ActorRegistryImpl();
