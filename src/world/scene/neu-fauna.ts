import { Container } from 'pixi.js';
import { buildCreature, type CreatureActor } from '../character/creature';
import { stage } from '../stage';
import type { ActorRegistry } from '../actors';

export interface FaunaEntityState {
  actor: CreatureActor;
  baseY: number;
  direction: 1 | -1;
  state: 'walk' | 'peck' | 'idle' | 'panic_flight' | 'hopFlap';
  timer: number;
  peckPhase: number;
  flightAltitude: number;
  flightVelocityY: number;
  walkSpeed: number;
  treeOriginX: number;
}

/**
 * BỘ QUẢN LÝ ĐỘNG VẬT ĐẶC TRƯNG KHUÔN VIÊN NEU (MỤC 3.4)
 * - Đàn chim bồ câu nhỏ (3 con): Mổ đất, đi lạch bạch, bay vút lên khi hoảng rồi sà xuống quay lại.
 * - Đàn gà (2 con: 1 gà trống mào đỏ vểnh cao, 1 gà mái tròn xinh): Đi quanh vỉa hè kiếm mồi.
 * - Dựng bằng buildCreature + StyleKit.
 * - Đăng ký vào world.actors để chịu mọi hiệu ứng (panic, lift, wind...).
 * - Đi đúng hướng (Mục 1.5): hướng nhìn cùng chiều vận tốc.
 * - Luôn nằm trong stage.bounds.
 */
export class NEUFaunaController {
  public pigeons: FaunaEntityState[] = [];
  public chickens: FaunaEntityState[] = [];
  public isPanicActive: boolean = false;

  constructor(
    actorRegistry: ActorRegistry,
    assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container,
    charactersContainer: Container,
    width: number,
    plazaTopY: number
  ) {
    this.initPigeons(actorRegistry, assignEntity, charactersContainer, width, plazaTopY);
    this.initChickens(actorRegistry, assignEntity, charactersContainer, width, plazaTopY);
  }

  /**
   * Khởi tạo đàn bồ câu nhỏ (3 con)
   */
  private initPigeons(
    actorRegistry: ActorRegistry,
    assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container,
    charactersContainer: Container,
    width: number,
    plazaTopY: number
  ): void {
    const treeLeftX = width * 0.105;
    const treeRightX = width * 0.895;

    // 4Z-12: Khởi tạo bồ câu tụ tập quanh gốc cây anh đào vỉa hè
    const pigeonConfigs = [
      { id: 'creature-pigeon-1', x: treeLeftX + 32, yOffset: 34, scale: 0.72, variant: 0, dir: 1 as const, treeOriginX: treeLeftX },
      { id: 'creature-pigeon-2', x: treeLeftX - 26, yOffset: 46, scale: 0.70, variant: 1, dir: -1 as const, treeOriginX: treeLeftX },
      { id: 'creature-pigeon-3', x: treeRightX - 34, yOffset: 38, scale: 0.68, variant: 2, dir: 1 as const, treeOriginX: treeRightX },
    ];

    for (const cfg of pigeonConfigs) {
      const actor = buildCreature('pigeon', cfg.variant);
      actor.id = cfg.id;
      actor.setScale(cfg.scale);
      actor.x = cfg.x;
      actor.y = plazaTopY + cfg.yOffset;
      actor.root.x = actor.x;
      actor.root.y = actor.y;

      // Hướng mặt ban đầu của bồ câu: quay sang trái khi dir = -1, quay sang phải khi dir = 1
      actor.root.scale.x = -cfg.dir * cfg.scale;

      assignEntity(actor.root, () => actor.getFootY(), 'pet', true);
      charactersContainer.addChild(actor.root);
      actorRegistry.register(actor);

      this.pigeons.push({
        actor,
        baseY: actor.y,
        direction: cfg.dir,
        state: 'peck',
        timer: 1.5 + Math.random() * 2,
        peckPhase: Math.random() * Math.PI,
        flightAltitude: 0,
        flightVelocityY: 0,
        walkSpeed: 0.45 + Math.random() * 0.25,
        treeOriginX: cfg.treeOriginX,
      });
    }
  }

  /**
   * Khởi tạo đàn gà (1 gà trống, 1 gà mái)
   */
  private initChickens(
    actorRegistry: ActorRegistry,
    assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container,
    charactersContainer: Container,
    width: number,
    plazaTopY: number
  ): void {
    const treeLeftX = width * 0.105;
    const treeRightX = width * 0.895;

    // 4Z-12: Khởi tạo gà tụ tập quanh gốc cây kiếm mồi
    const chickenConfigs = [
      { id: 'creature-chicken-rooster', x: treeLeftX + 46, yOffset: 42, scale: 0.82, variant: 0, dir: 1 as const, treeOriginX: treeLeftX },
      { id: 'creature-chicken-hen', x: treeRightX + 38, yOffset: 52, scale: 0.78, variant: 1, dir: -1 as const, treeOriginX: treeRightX },
    ];

    for (const cfg of chickenConfigs) {
      const actor = buildCreature('chicken', cfg.variant);
      actor.id = cfg.id;
      actor.setScale(cfg.scale);
      actor.x = cfg.x;
      actor.y = plazaTopY + cfg.yOffset;
      actor.root.x = actor.x;
      actor.root.y = actor.y;

      // Hướng mặt ban đầu của gà: quy ước chung scale.x = -dir * scale
      actor.root.scale.x = -cfg.dir * cfg.scale;

      assignEntity(actor.root, () => actor.getFootY(), 'pet', true);
      charactersContainer.addChild(actor.root);
      actorRegistry.register(actor);

      this.chickens.push({
        actor,
        baseY: actor.y,
        direction: cfg.dir,
        state: 'walk',
        timer: 2.0 + Math.random() * 3,
        peckPhase: Math.random() * Math.PI,
        flightAltitude: 0,
        flightVelocityY: 0,
        walkSpeed: 0.38 + Math.random() * 0.2,
        treeOriginX: cfg.treeOriginX,
      });
    }
  }

  /**
   * Cập nhật chuyển động từng frame (60fps / 120fps)
   * 4Z-12: Hỗ trợ kiểm tra khoảng cách nhân vật gần kề (< 30px) để chim/gà vỗ cánh nhảy lùi
   */
  public update(
    delta: number,
    width: number,
    isReducedEffects: boolean = false,
    nearbyCharacters?: { x: number; y: number }[]
  ): void {
    const bounds = stage.bounds;
    const minX = Math.max(bounds.xMin + 20, width * 0.04);
    const maxX = Math.min(bounds.xMax - 20, width * 0.96);

    // 1. CẬP NHẬT ĐÀN BỒ CÂU (Mổ đất, đi lạch bạch quanh gốc cây, vỗ cánh nhảy né khi người đến gần)
    for (const p of this.pigeons) {
      const { actor } = p;
      const baseScale = Math.abs(actor.root.scale.y) || 0.7;

      // Kiểm tra hoảng loạn từ actor.currentPose hoặc cờ toàn cục
      const isPanic = this.isPanicActive || actor.currentPose === 'panicRun' || actor.currentPose === 'flail';

      if (isPanic && !isReducedEffects) {
        // --- TRẠNG THÁI: BAY VÚT LÊN KHI HOẢNG ---
        p.state = 'panic_flight';
        actor.playFlail(delta);

        // Vỗ cánh nhanh
        if (actor.wings) {
          const wingFlap = Math.sin(performance.now() * 0.035) * 1.1;
          actor.wings[0]!.rotation = wingFlap;
          if (actor.wings[1]) actor.wings[1].rotation = -wingFlap;
        }

        // Tăng độ cao bay lên đến đỉnh ~110px
        if (p.flightAltitude < 115) {
          p.flightAltitude += 3.2 * delta;
        }
        // Bay lượn qua lại
        actor.x += p.direction * 1.6 * delta;
        if (actor.x > maxX) p.direction = -1;
        if (actor.x < minX) p.direction = 1;

        actor.root.scale.x = -p.direction * baseScale;
        actor.y = p.baseY - p.flightAltitude + Math.sin(performance.now() * 0.008) * 8;
        actor.root.x = actor.x;
        actor.root.y = actor.y;
        continue;
      } else if (p.state === 'panic_flight') {
        // --- ĐÁP XUỐNG TỪ TỪ KHI HẾT HOẢNG ---
        p.flightAltitude -= 2.2 * delta;
        if (p.flightAltitude <= 0) {
          p.flightAltitude = 0;
          p.state = 'idle';
          p.timer = 1.0;
          if (actor.wings) {
            actor.wings[0]!.rotation = 0;
            if (actor.wings[1]) actor.wings[1].rotation = 0;
          }
        }
        actor.y = p.baseY - p.flightAltitude;
        actor.root.y = actor.y;
        continue;
      }

      // 4Z-12: Khi có nhân vật đi sát lại gần (< 30px), bồ câu vỗ cánh nhảy lùi nhẹ sang bên cạnh
      if (nearbyCharacters && nearbyCharacters.length > 0 && p.state !== 'hopFlap') {
        for (const char of nearbyCharacters) {
          const dist = Math.hypot(char.x - actor.x, (char.y || p.baseY) - actor.y);
          if (dist < 30) {
            p.direction = actor.x > char.x ? 1 : -1;
            p.state = 'hopFlap';
            p.timer = 0.6;
            break;
          }
        }
      }

      if (p.state === 'hopFlap') {
        p.timer -= delta * 0.016;
        const hopProgress = Math.max(0, p.timer / 0.6);
        const hopY = Math.sin(hopProgress * Math.PI) * 12;
        actor.y = p.baseY - hopY;
        actor.x += p.direction * 0.8 * delta;
        if (actor.wings) {
          const wingFlap = Math.sin(performance.now() * 0.04) * 0.8;
          actor.wings[0]!.rotation = wingFlap;
          if (actor.wings[1]) actor.wings[1].rotation = -wingFlap;
        }
        actor.root.scale.x = -p.direction * baseScale;
        actor.root.x = actor.x;
        actor.root.y = actor.y;
        if (p.timer <= 0) {
          actor.y = p.baseY;
          actor.root.y = actor.y;
          if (actor.wings) {
            actor.wings[0]!.rotation = 0;
            if (actor.wings[1]) actor.wings[1].rotation = 0;
          }
          p.state = 'peck';
          p.timer = 1.2 + Math.random() * 1.5;
        }
        continue;
      }

      // --- TRẠNG THÁI BÌNH THƯỜNG TRÊN MẶT ĐẤT ---
      p.timer -= delta * 0.016;
      if (p.timer <= 0) {
        // Chuyển ngẫu nhiên giữa mổ đất, đi lạch bạch và đứng ngó
        const r = Math.random();
        if (r < 0.45) {
          p.state = 'peck';
          p.timer = 1.2 + Math.random() * 1.8;
        } else if (r < 0.85) {
          p.state = 'walk';
          p.timer = 1.5 + Math.random() * 2.5;
          if (Math.random() > 0.5) p.direction = (p.direction === 1 ? -1 : 1);
        } else {
          p.state = 'idle';
          p.timer = 0.8 + Math.random() * 1.2;
        }
      }

      if (p.state === 'peck') {
        // Mổ đất: Gật gù đầu mổ thóc trên mặt đất quanh gốc cây
        p.peckPhase += 0.18 * delta;
        const peckAngle = Math.max(0, Math.sin(p.peckPhase)) * 0.45;
        actor.headContainer.rotation = peckAngle;
        actor.headContainer.y = -9 + Math.max(0, Math.sin(p.peckPhase)) * 3;
      } else if (p.state === 'walk') {
        // Đi lạch bạch quanh gốc cây
        actor.playWalk(delta * 1.2);
        actor.x += p.direction * p.walkSpeed * delta;

        // Đảm bảo hướng nhìn cùng chiều vận tốc
        actor.root.scale.x = -p.direction * baseScale;

        // 4Z-12: Giữ trong bán kính 25px - 55px quanh gốc cây
        if (p.treeOriginX && Math.abs(actor.x - p.treeOriginX) > 55) {
          p.direction = actor.x > p.treeOriginX ? -1 : 1;
        }

        // Giữ trong biên sân khấu an toàn
        if (actor.x > maxX - 20) {
          p.direction = -1;
          actor.x = maxX - 20;
        } else if (actor.x < minX + 20) {
          p.direction = 1;
          actor.x = minX + 20;
        }
        actor.root.x = actor.x;
        actor.y = p.baseY;
        actor.root.y = actor.y;
      } else {
        // Đứng ngó nghiêng thảnh thơi
        actor.headContainer.rotation = 0;
        actor.headContainer.y = -9;
      }
    }

    // 2. CẬP NHẬT ĐÀN GÀ (Gà trống, gà mái đi kiếm mồi quanh gốc cây vỉa hè)
    for (const c of this.chickens) {
      const { actor } = c;
      const baseScale = Math.abs(actor.root.scale.y) || 0.8;

      const isPanic = this.isPanicActive || actor.currentPose === 'panicRun' || actor.currentPose === 'flail';

      // 4Z-12: Né nhân vật khi đến gần (< 30px)
      if (nearbyCharacters && nearbyCharacters.length > 0 && c.state !== 'hopFlap') {
        for (const char of nearbyCharacters) {
          const dx = char.x - actor.x;
          const dy = (char.y || c.baseY) - actor.y;
          if (dx * dx + dy * dy < 900) {
            c.direction = actor.x > char.x ? 1 : -1;
            c.state = 'hopFlap';
            c.timer = 0.6;
            break;
          }
        }
      }

      if (c.state === 'hopFlap') {
        c.timer -= delta * 0.016;
        const hopProgress = Math.max(0, c.timer / 0.6);
        const hopY = Math.sin(hopProgress * Math.PI) * 10;
        actor.y = c.baseY - hopY;
        actor.x += c.direction * 0.7 * delta;
        actor.root.scale.x = -c.direction * baseScale;
        actor.root.x = actor.x;
        actor.root.y = actor.y;
        if (c.timer <= 0) {
          actor.y = c.baseY;
          actor.root.y = actor.y;
          c.state = 'peck';
          c.timer = 1.5 + Math.random() * 2.0;
        }
        continue;
      }

      c.timer -= delta * 0.016;
      if (c.timer <= 0) {
        const r = Math.random();
        if (r < 0.5) {
          c.state = 'walk';
          c.timer = 2.0 + Math.random() * 3.0;
          if (Math.random() > 0.6) c.direction = (c.direction === 1 ? -1 : 1);
        } else {
          c.state = 'peck';
          c.timer = 1.5 + Math.random() * 2.0;
        }
      }

      if (isPanic && !isReducedEffects) {
        // Khi hoảng loạn: gà chạy nháo nhào đập cánh
        actor.playFlail(delta);
        actor.x += c.direction * 1.8 * delta;
        actor.root.scale.x = -c.direction * baseScale;
      } else if (c.state === 'walk') {
        // Đi bộ nhún nhảy mào lắc lư
        actor.playWalk(delta);
        actor.x += c.direction * c.walkSpeed * delta;
        actor.root.scale.x = -c.direction * baseScale;
      } else {
        // Mổ đất
        c.peckPhase += 0.15 * delta;
        actor.headContainer.rotation = Math.max(0, Math.sin(c.peckPhase)) * 0.38;
      }

      // Giữ trong biên an toàn stage.bounds
      if (actor.x > maxX) {
        c.direction = -1;
        actor.x = maxX;
      } else if (actor.x < minX) {
        c.direction = 1;
        actor.x = minX;
      }
      actor.root.x = actor.x;
      actor.root.y = actor.y;
    }
  }

  /**
   * Kích hoạt hoặc hủy trạng thái hoảng loạn của đàn thú (gọi khi mode bắt đầu / kết thúc)
   */
  public setPanic(panic: boolean): void {
    this.isPanicActive = panic;
  }

  /**
   * AUDIT-29: Khôi phục trạng thái yên bình cho toàn bộ chim bồ câu & gà sau khi kết thúc/abort lượt bốc
   */
  public reset(): void {
    this.isPanicActive = false;
    for (const p of this.pigeons) {
      p.state = 'idle';
      p.flightAltitude = 0;
      p.flightVelocityY = 0;
      p.timer = 1.0;
      p.actor.y = p.baseY;
      p.actor.root.y = p.baseY;
      if (p.actor.wings) {
        p.actor.wings[0]!.rotation = 0;
        if (p.actor.wings[1]) p.actor.wings[1].rotation = 0;
      }
      p.actor.resetPose?.();
      (p.actor as typeof p.actor & { reset?: () => void }).reset?.();
    }
    for (const c of this.chickens) {
      c.state = 'idle';
      c.flightAltitude = 0;
      c.timer = 1.0;
      c.actor.y = c.baseY;
      c.actor.root.y = c.baseY;
      c.actor.resetPose?.();
      (c.actor as typeof c.actor & { reset?: () => void }).reset?.();
    }
  }

  public destroy(): void {
    for (const entity of [...this.pigeons, ...this.chickens]) {
      const root = entity.actor?.root;
      if (!root || root.destroyed) continue;
      root.parent?.removeChild(root);
      root.destroy({ children: true });
    }
    this.pigeons = [];
    this.chickens = [];
  }
}
