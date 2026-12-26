import { Container } from 'pixi.js';
import type { Person, Config } from '../core/types';
import { scenePresence } from '../core/engine';
import { store } from '../core/store';
import { PersonSprite } from './person-sprite';
import type { GroundEntityContainer } from './types';
import { getBubbleNameConfig } from './name-bubble';
import { actors } from './actors';
import { speech } from './speech';
import { stage as globalStage } from './stage';
import { bubbles } from './bubble-controller';

export interface SceneInvariantViolation {
  spriteId: string;
  name?: string;
  type: 'NOT_IN_STORE_OR_DEAD' | 'INVALID_POSITION' | 'INVALID_BUBBLE' | 'CORNER_STUCK';
  details: string;
  timestamp: number;
}

export interface StageBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  width: number;
  height: number;
}

export interface StageLike {
  bounds: StageBounds;
  clamp(point: { x: number; y: number }): { x: number; y: number };
}

export type ActorScaleSetting = 'vua' | 'lon' | 'rat_lon';

export function getActorScaleMultiplier(scaleSetting?: ActorScaleSetting | string): number {
  if (scaleSetting === 'rat_lon') return 1.7;
  if (scaleSetting === 'vua') return 1.0;
  return 1.35; // 'lon' (1.35) là mặc định theo CONTRACTS.md
}

export interface HumanCountAudit {
  valid: boolean;
  namedHumansCount: number;
  fillerHumansCount: number;
  totalHumansCount: number;
  orphanActors: string[];
  orphanEntities: string[];
}

/**
 * Khẳng định phát triển (Dev Assertion): Kiểm soát chặt chẽ quy tắc cứng:
 * Mọi nhân vật người trong cảnh CHỈ LÀ:
 * (a) Người đặt tên (PersonSprite có person thực thụ)
 * (b) Người qua đường do CrowdManager sinh ra (PersonSprite filler/passerby)
 * Tuyệt đối KHÔNG có bất kỳ NPC mồ côi nào (người đứng xe đẩy, người ngồi ghế đá, người trang trí...).
 * Động vật (chó, mèo, chim...) và Props thuần túy được giữ nguyên.
 */
export function assertOnlySpawnedHumans(
  crowdManager?: CrowdManager
): HumanCountAudit {
  const cm = crowdManager;
  if (!cm) {
    return {
      valid: true,
      namedHumansCount: 0,
      fillerHumansCount: 0,
      totalHumansCount: 0,
      orphanActors: [],
      orphanEntities: [],
    };
  }

  const validSpriteIds = new Set(cm.sprites.map((s) => s.id));
  const namedSprites = cm.sprites.filter((s) => !s.isFiller && s.person);
  const fillerSprites = cm.sprites.filter((s) => s.isFiller);

  const orphanActors: string[] = [];
  const orphanEntities: string[] = [];

  // 1. Kiểm tra Actor Registry: Nghiêm cấm hoàn toàn npc-student-* hoặc NPC mồ côi
  for (const a of actors.getAll()) {
    if (a.id.startsWith('npc-student-')) {
      orphanActors.push(`illegal-student:${a.id}`);
    }
  }

  // 2. Kiểm tra container charactersContainer:
  // Mọi thực thể hiển thị trong charactersContainer phải là:
  // (a) Prop hợp lệ (entityType === 'prop' và không phải người mồ côi)
  // (b) Thú cưng hợp lệ (entityType === 'pet' hoặc isPet === true)
  // (c) Nhân vật thuộc cm.sprites (người đặt tên hoặc người qua đường do bộ sinh tạo)
  for (const child of cm.charactersContainer.children) {
    const ent = child as unknown as GroundEntityContainer;
    // Bỏ qua props thuần túy và thú cưng (isPet = true hoặc entityType = 'prop' / 'pet')
    if (ent.entityType === 'prop' || ent.entityType === 'pet' || ent.isPet) {
      const lbl = String((child as unknown as { label?: string; id?: string }).label ?? (child as unknown as { id?: string }).id ?? '');
      if (lbl.includes('student')) {
        orphanEntities.push(`illegal-prop-student:${lbl}`);
      }
      continue;
    }

    // Nếu là nhân vật người
    if (ent.personSprite) {
      const sp = ent.personSprite as PersonSprite;
      if (!validSpriteIds.has(sp.id)) {
        orphanEntities.push(`unregistered-person-sprite:${sp.id}`);
      }
    }
  }

  // 3. Kiểm tra cm.sprites: Mọi sprite chỉ là (a) người đặt tên hoặc (b) người qua đường do bộ sinh tạo
  for (const sp of cm.sprites) {
    const isNamed = !sp.isFiller && sp.person != null;
    const isPasserby = sp.isFiller;
    if (!isNamed && !isPasserby) {
      orphanEntities.push(`invalid-sprite-kind:${sp.id}`);
    }
    if (sp.id.startsWith('npc-student-')) {
      orphanEntities.push(`illegal-student-sprite:${sp.id}`);
    }
  }

  // 4. Kiểm tra đẳng thức số lượng: tổng người = người đặt tên + người qua đường
  const totalCount = cm.sprites.length;
  if (totalCount !== namedSprites.length + fillerSprites.length) {
    orphanEntities.push(`count-mismatch:total=${totalCount},named=${namedSprites.length},filler=${fillerSprites.length}`);
  }

  const isValid = orphanActors.length === 0 && orphanEntities.length === 0;
  const audit: HumanCountAudit = {
    valid: isValid,
    namedHumansCount: namedSprites.length,
    fillerHumansCount: fillerSprites.length,
    totalHumansCount: totalCount,
    orphanActors,
    orphanEntities,
  };

  if (!isValid) {
    throw new Error(
      `[assertOnlySpawnedHumans] VI PHẠM BẤT BIẾN: Phát hiện ${orphanActors.length} diễn viên mồ côi và ${orphanEntities.length} thực thể người lạ trong cảnh! ` +
      `orphanActors=[${orphanActors.join(', ')}], orphanEntities=[${orphanEntities.join(', ')}]`
    );
  }

  return audit;
}

/**
 * Thuật toán lấy mẫu Poisson-disk thích ứng (Adaptive Poisson-disk Sampling)
 * Giúp rải đều nhân vật khắp quảng trường đi bộ, không bị dồn cục, đảm bảo khoảng cách tối thiểu,
 * tự động co giãn theo stage.bounds và actorScale.
 */
export function generatePoissonCrowdPoints(
  count: number,
  width: number,
  yMin: number,
  yMax: number,
  seed: number = 42,
  bounds?: StageBounds,
  scaleMultiplier: number = 1.0
): Array<{ x: number; y: number }> {
  if (count <= 0) return [];
  const safeWidth = bounds ? Math.max(100, bounds.xMax - bounds.xMin) : (Number.isFinite(width) && width > 100 ? width : 1200);
  const safeXMin = bounds ? bounds.xMin : 0;
  const safeYMin = bounds ? Math.max(bounds.yMin, Number.isFinite(yMin) ? yMin : 320) : (Number.isFinite(yMin) ? yMin : 320);
  const safeYMax = bounds ? Math.min(bounds.yMax, Number.isFinite(yMax) && yMax > safeYMin + 30 ? yMax : safeYMin + 300) : (Number.isFinite(yMax) && yMax > safeYMin + 30 ? yMax : safeYMin + 300);

  const points: Array<{ x: number; y: number }> = [];
  const area = safeWidth * Math.max(10, safeYMax - safeYMin);
  // Bán kính phân tán lý tưởng theo mật độ đám đông và actorScale
  const idealRadius = Math.sqrt(area / (count * 1.35));
  let minDistance = Math.min(115 * scaleMultiplier, Math.max(42 * scaleMultiplier, idealRadius * 0.85));

  let s = seed;
  const nextRand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const marginX = Math.round(45 * scaleMultiplier);
  const marginY = 18;
  const effectiveWidth = Math.max(100, safeWidth - marginX * 2);
  const effectiveHeight = Math.max(50, safeYMax - safeYMin - marginY * 2);

  let attempts = 0;
  while (points.length < count && attempts < count * 35) {
    attempts++;
    const candX = safeXMin + marginX + nextRand() * effectiveWidth;
    const candY = safeYMin + marginY + nextRand() * effectiveHeight;

    let tooClose = false;
    for (const p of points) {
      const dx = candX - p.x;
      const dy = (candY - p.y) * (1.6 * scaleMultiplier); // Trọng số Y cao hơn chống chồng lấn bong bóng tên
      if (dx * dx + dy * dy < minDistance * minDistance) {
        tooClose = true;
        break;
      }
    }

    if (!tooClose) {
      points.push({ x: candX, y: candY });
    }

    if (attempts > count * 15 && minDistance > 30 * scaleMultiplier) {
      minDistance *= 0.88;
    }
  }

  // Bù các điểm còn lại nếu mật độ quá dày
  while (points.length < count) {
    const idx = points.length;
    const fx = safeXMin + marginX + ((idx * 137.5) % effectiveWidth);
    const fy = safeYMin + marginY + ((idx * 83.3) % effectiveHeight);
    points.push({ x: fx, y: fy });
  }

  return points;
}

export class CrowdManager {
  public root: Container;
  public charactersContainer: Container;
  public bubblesContainer: Container;
  public capturedNameOverlayLayer: Container | null = null;
  public sprites: PersonSprite[] = [];

  /**
   * 5A-06: Trả về toàn bộ danh sách nhân vật trên phố (bao gồm cả người chơi thật và NPC qua đường)
   */
  public getAllStreetSprites(): PersonSprite[] {
    return [...this.sprites];
  }

  public sidewalkYMin: number = 320;
  public sidewalkYMax: number = 660;
  public screenWidth: number = 1200;

  // Sân khấu logic & ActorScale theo Hợp đồng Phase 3f
  public stage: StageLike | null = globalStage;
  public actorScaleSetting: ActorScaleSetting = 'lon';
  public actorScaleMultiplier: number = 1.35;
  public currentFillerCount: number = 15;

  // Quản lý token "đang nói" của các mode đang hoạt động
  public activeSpeakingTokens = new Map<string, string>();

  // Caching tối ưu hiệu năng (tránh cấp phát bộ nhớ mảng/Map mỗi frame)
  private cachedObstacles: Array<{ x: number; footY: number; radius: number }> = [];
  private obstacleCacheValid = false;
  private frameCounter: number = 0;
  private depthSortFrameCounter: number = 0;
  private bubbleSpritesList: PersonSprite[] = [];
  private staggerOffsetsMap: Map<PersonSprite, number> = new Map();
  private bubbleGrid: Map<string, PersonSprite[]> = new Map();
  private bubbleCheckFrameCounter: number = 0;

  constructor() {
    this.root = new Container();
    this.charactersContainer = new Container();
    this.charactersContainer.label = 'charactersContainer';
    this.bubblesContainer = new Container();
    this.bubblesContainer.label = 'bubblesContainer';

    this.root.addChild(this.charactersContainer);
    this.root.addChild(this.bubblesContainer);
    bubbles.setCrowdManager(this);
  }

  public setStage(stage: StageLike | null): void {
    this.stage = stage;
  }

  public getStageBounds(): StageBounds {
    if (this.stage?.bounds) {
      return this.stage.bounds;
    }
    const w = this.screenWidth;
    const yMin = this.sidewalkYMin;
    const yMax = this.sidewalkYMax;
    return {
      xMin: 0,
      xMax: w,
      yMin,
      yMax,
      width: w,
      height: Math.max(1, yMax - yMin),
    };
  }

  public clampToStage(point: { x: number; y: number }): { x: number; y: number } {
    if (this.stage?.clamp) {
      return this.stage.clamp(point);
    }
    const b = this.getStageBounds();
    const padX = Math.round(30 * this.actorScaleMultiplier);
    const padY = 8;
    return {
      x: Math.max(b.xMin + padX, Math.min(b.xMax - padX, point.x)),
      y: Math.max(b.yMin + padY, Math.min(b.yMax - padY, point.y)),
    };
  }

  /**
   * Kẹp lại vị trí toàn bộ diễn viên trong cảnh theo stage.bounds hiện tại (Phase 3h - Mốc A2)
   * Chạy tức thì khi resize/fullscreen để không ai bị trôi ngoài biên.
   */
  public reclampAllToStageBounds(): void {
    for (const sprite of this.sprites) {
      if (!sprite.isControlled) {
        const clamped = this.clampToStage({ x: sprite.x, y: sprite.y });
        sprite.x = clamped.x;
        sprite.y = clamped.y;
        sprite.baseY = clamped.y;
        sprite.root.x = clamped.x;
        sprite.root.y = clamped.y;
        if (sprite.bubble) {
          sprite.bubble.updatePosition(clamped.x, clamped.y, 0, sprite.baseScale, sprite.getHeadOffsetY());
        }
      }
    }
  }

  /**
   * Đảm bảo mọi người được chọn (chosen) luôn nhìn thấy và nằm trong stage.bounds (Phase 3h - Mốc A3).
   * Nếu người trúng đang ở ngoài biên hoặc quá sát mép, đưa họ vào trong biên an toàn
   * bằng cách đi nhanh vào (không dịch chuyển tức thời).
   */
  public async ensureChosenVisible(chosen: readonly Person[]): Promise<void> {
    const bounds = this.getStageBounds();
    const innerPadX = Math.round(60 * this.actorScaleMultiplier);
    const innerMinX = bounds.xMin + innerPadX;
    const innerMaxX = Math.max(innerMinX, bounds.xMax - innerPadX);
    const innerMinY = bounds.yMin + 20;
    const innerMaxY = Math.max(innerMinY, bounds.yMax - 20);

    const movePromises: Promise<void>[] = [];

    for (const person of chosen) {
      const sprite = this.sprites.find((s) => s.person?.id === person.id);
      if (!sprite) continue;

      const isOutside =
        sprite.x < innerMinX ||
        sprite.x > innerMaxX ||
        sprite.y < innerMinY ||
        sprite.y > innerMaxY;

      if (isOutside) {
        const targetX = Math.max(innerMinX, Math.min(innerMaxX, sprite.x));
        const targetY = Math.max(innerMinY, Math.min(innerMaxY, sprite.y));

        movePromises.push(
          new Promise<void>((resolve) => {
            const startX = sprite.x;
            const startY = sprite.y;
            const dir = targetX >= startX ? 1 : -1;
            sprite.direction = dir;
            sprite.isControlled = true;

            const startTime = performance.now();
            const durationMs = 350;
            let rafId: number | null = null;

            const cancelMove = () => {
              if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
              this.ensureVisibleCancelFns.delete(cancelMove);
              resolve();
            };
            this.ensureVisibleCancelFns.add(cancelMove);

            const step = () => {
              if ((sprite as unknown as { destroyed?: boolean }).destroyed || sprite.root?.destroyed || !this.sprites.includes(sprite)) {
                this.ensureVisibleCancelFns.delete(cancelMove);
                resolve();
                return;
              }
              const now = performance.now();
              const progress = Math.min(1, (now - startTime) / durationMs);
              const ease = progress * (2 - progress);

              const curX = startX + (targetX - startX) * ease;
              const curY = startY + (targetY - startY) * ease;

              sprite.x = curX;
              sprite.y = curY;
              sprite.baseY = curY;
              sprite.root.x = curX;
              sprite.root.y = curY;

              if (sprite.bubble) {
                sprite.bubble.updatePosition(curX, curY, 0, sprite.baseScale, sprite.getHeadOffsetY());
              }

              if (progress < 1) {
                if (typeof requestAnimationFrame !== 'undefined') {
                  rafId = requestAnimationFrame(step);
                } else {
                  this.ensureVisibleCancelFns.delete(cancelMove);
                  sprite.x = targetX;
                  sprite.y = targetY;
                  sprite.baseY = targetY;
                  sprite.root.x = targetX;
                  sprite.root.y = targetY;
                  sprite.isControlled = false;
                  resolve();
                }
              } else {
                this.ensureVisibleCancelFns.delete(cancelMove);
                sprite.x = targetX;
                sprite.y = targetY;
                sprite.baseY = targetY;
                sprite.root.x = targetX;
                sprite.root.y = targetY;
                sprite.isControlled = false;
                resolve();
              }
            };

            step();
          })
        );
      }
    }

    if (movePromises.length > 0) {
      await Promise.all(movePromises);
    }
  }

  private ensureVisibleCancelFns = new Set<() => void>();

  private cancelPendingEnsureVisible(): void {
    for (const fn of [...this.ensureVisibleCancelFns]) {
      fn();
    }
    this.ensureVisibleCancelFns.clear();
  }

  public setActorScale(scale: ActorScaleSetting): void {
    this.actorScaleSetting = scale;
    this.actorScaleMultiplier = getActorScaleMultiplier(scale);
    for (const sprite of this.sprites) {
      this.updateSpriteDepth(sprite);
    }
    this.sortDepth();
    this.updateBubbles();
  }

  /**
   * Thay đổi số lượng người qua đường ngẫu nhiên (fillerCount) tức thì
   * - Phản hồi ngay lập tức trên UI mà không cần reset lại người chơi có tên
   */
  public setFillerCount(newCount: number): void {
    const validCount = Math.max(0, Math.round(newCount));
    this.currentFillerCount = validCount;

    // Lọc ra các filler ngẫu nhiên (không gắn với Person)
    const existingFillers = this.sprites.filter((s) => s.isFiller && !s.person);
    const currentCount = existingFillers.length;

    if (validCount === currentCount) return;

    if (validCount < currentCount) {
      // Giảm bớt fillers thừa
      const toRemoveCount = currentCount - validCount;
      const removed = existingFillers.slice(-toRemoveCount);
      for (const sp of removed) {
        actors.unregister(sp.id);
        const idx = this.sprites.indexOf(sp);
        if (idx !== -1) {
          this.sprites.splice(idx, 1);
        }
        if (sp.root.parent === this.charactersContainer) {
          this.charactersContainer.removeChild(sp.root);
        }
        if (sp.bubble && sp.bubble.root.parent === this.bubblesContainer) {
          this.bubblesContainer.removeChild(sp.bubble.root);
        }
        sp.destroy();
      }
    } else {
      // Tăng thêm fillers mới
      const toAddCount = validCount - currentCount;
      const bounds = this.getStageBounds();
      const points = generatePoissonCrowdPoints(
        toAddCount,
        this.screenWidth,
        this.sidewalkYMin,
        this.sidewalkYMax,
        Date.now() % 100000,
        bounds,
        this.actorScaleMultiplier
      );

      for (let i = 0; i < toAddCount; i++) {
        const rawPt = points[i] || {
          x: bounds.xMin + 45 + Math.random() * (bounds.width - 90),
          y: this.sidewalkYMin + 20 + Math.random() * (this.sidewalkYMax - this.sidewalkYMin - 40),
        };
        const pt = this.clampToStage(rawPt);
        const sprite = new PersonSprite(null, true, this.sprites.length + i, this.screenWidth);
        sprite.kind = 'npc';
        sprite.x = pt.x;
        sprite.y = pt.y;
        sprite.baseY = pt.y;
        sprite.root.x = pt.x;
        sprite.root.y = pt.y;
        sprite.root.visible = true;

        this.updateSpriteDepth(sprite);
        this.sprites.push(sprite);
        actors.register(sprite);
        this.charactersContainer.addChild(sprite.root);
      }
    }

    this.sortDepth();
    this.updateBubbles();
  }

  public grantSpeakingToken(spriteId: string, token: string = 'speaking'): void {
    this.activeSpeakingTokens.set(spriteId, token);
  }

  public revokeSpeakingToken(spriteId: string): void {
    this.activeSpeakingTokens.delete(spriteId);
  }

  public clearAllSpeakingTokens(): void {
    this.activeSpeakingTokens.clear();
  }

  public hasSpeakingToken(spriteId: string): boolean {
    return this.activeSpeakingTokens.has(spriteId);
  }

  /**
   * Khởi tạo hoặc cập nhật đám đông từ danh sách người chơi + người qua đường
   * Tích hợp scenePresence(person, config):
   * - Người có weight === 0:
   *   * showZeroWeightInScene === false: ẩn hoàn toàn khỏi cảnh
   *   * showZeroWeightInScene === true: hiện làm người qua đường KHÔNG TÊN (không có NameBubble)
   * - Người alive === false: ẩn hoàn toàn khỏi cảnh (không tạo / không render)
   */
  public setupCrowd(
    namedPersons: readonly Person[],
    fillerCount: number = 15,
    screenWidth: number = 1200,
    groundY: number = 460,
    screenHeight?: number,
    config?: Config
  ): void {
    this.clear();
    this.screenWidth = Number.isFinite(screenWidth) && screenWidth > 0 ? screenWidth : 1200;

    // Chiều sâu khu đi bộ: 55-65% chiều cao màn hình
    if (screenHeight && screenHeight > 300) {
      this.sidewalkYMin = Math.max(180, Math.round(screenHeight * 0.42));
      this.sidewalkYMax = Math.round(screenHeight - 45);
    } else {
      this.sidewalkYMin = groundY - 110;
      this.sidewalkYMax = groundY + 160;
    }

    const effectiveConfig = (config ?? store.getState()?.config ?? {
      showZeroWeightInScene: false,
    }) as unknown as Config;

    if ((effectiveConfig as unknown as { actorScale?: ActorScaleSetting })?.actorScale) {
      this.actorScaleSetting = (effectiveConfig as unknown as { actorScale: ActorScaleSetting }).actorScale;
      this.actorScaleMultiplier = getActorScaleMultiplier(this.actorScaleSetting);
    }
    this.currentFillerCount = fillerCount;

    // 1. Phân loại theo scenePresence
    const activePersons: Person[] = [];
    const passerbyPersons: Person[] = [];

    for (const person of namedPersons) {
      const presence = scenePresence(person, effectiveConfig);
      if (presence === 'active') {
        activePersons.push(person);
      } else if (presence === 'passerby') {
        passerbyPersons.push(person);
      }
      // 'hidden': người đã bị loại hoặc hệ số 0 khi showZeroWeightInScene = false -> KHÔNG spawn
    }

    const totalCount = activePersons.length + passerbyPersons.length + fillerCount;
    const stageBounds = this.getStageBounds();
    const spawnPoints = generatePoissonCrowdPoints(
      totalCount,
      this.screenWidth,
      this.sidewalkYMin,
      this.sidewalkYMax,
      totalCount * 17,
      stageBounds,
      this.actorScaleMultiplier
    );

    let seed = 0;

    const clampSpawnPoint = (rawPt: { x: number; y: number } | undefined, currentSeed: number) => {
      const b = stageBounds;
      const padX = Math.round(35 * this.actorScaleMultiplier);
      const padY = 15;
      const fallbackX = b.xMin + padX + ((currentSeed * 137.5) % Math.max(100, b.xMax - b.xMin - padX * 2));
      const fallbackY = Math.max(b.yMin, this.sidewalkYMin) + padY + ((currentSeed * 53) % Math.max(20, Math.min(b.yMax, this.sidewalkYMax) - Math.max(b.yMin, this.sidewalkYMin) - padY * 2));
      const rawX = rawPt && Number.isFinite(rawPt.x) ? rawPt.x : fallbackX;
      const rawY = rawPt && Number.isFinite(rawPt.y) ? rawPt.y : fallbackY;
      return this.clampToStage({ x: rawX, y: rawY });
    };

    // 2. Tạo các nhân vật có tên (người chơi hợp lệ, active)
    for (const person of activePersons) {
      const pt = clampSpawnPoint(spawnPoints[seed], seed);
      const sprite = new PersonSprite(person, false, seed, this.screenWidth);
      sprite.kind = 'person';
      sprite.x = pt.x;
      sprite.y = pt.y;
      sprite.baseY = pt.y;
      sprite.root.x = pt.x;
      sprite.root.y = pt.y;
      sprite.root.visible = sprite.alive;

      this.updateSpriteDepth(sprite);
      this.sprites.push(sprite);
      actors.register(sprite);
      this.charactersContainer.addChild(sprite.root);
      if (sprite.bubble) {
        sprite.bubble.updatePosition(pt.x, pt.y, 0, sprite.baseScale, sprite.getHeadOffsetY());
        sprite.bubble.setVisible(sprite.alive);
        this.bubblesContainer.addChild(sprite.bubble.root);
      }
      seed++;
    }

    // 3. Tạo người chơi hệ số 0 làm người qua đường không tên (passerby)
    for (const person of passerbyPersons) {
      const pt = clampSpawnPoint(spawnPoints[seed], seed);
      const sprite = new PersonSprite(person, true, seed, this.screenWidth);
      sprite.kind = 'npc';
      sprite.x = pt.x;
      sprite.y = pt.y;
      sprite.baseY = pt.y;
      sprite.root.x = pt.x;
      sprite.root.y = pt.y;
      sprite.root.visible = sprite.alive;

      this.updateSpriteDepth(sprite);
      this.sprites.push(sprite);
      actors.register(sprite);
      this.charactersContainer.addChild(sprite.root);
      seed++;
    }

    // 4. Tạo người qua đường ngẫu nhiên (Fillers)
    for (let i = 0; i < fillerCount; i++) {
      const pt = clampSpawnPoint(spawnPoints[seed], seed);
      const sprite = new PersonSprite(null, true, seed, this.screenWidth);
      sprite.kind = 'npc';
      sprite.x = pt.x;
      sprite.y = pt.y;
      sprite.baseY = pt.y;
      sprite.root.x = pt.x;
      sprite.root.y = pt.y;
      sprite.root.visible = true;

      this.updateSpriteDepth(sprite);
      this.sprites.push(sprite);
      actors.register(sprite);
      this.charactersContainer.addChild(sprite.root);
      seed++;
    }

    this.sortDepth();
    this.updateBubbles();
  }

  /**
   * Tính tỉ lệ phối cảnh xa gần theo trục Y kết hợp actorScale:
   * - Người ở xa nhỏ hơn (0.74), nhạt nhẹ tạo độ sâu không khí
   * - Người ở gần to hơn (1.12), tương phản sắc nét
   * - Phóng to toàn bộ theo tỉ lệ actorScale ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7)
   */
  public updateSpriteDepth(sprite: PersonSprite): void {
    if (sprite.isCaptured || sprite.isControlledByMode) return;
    const depthSpan = Math.max(1, this.sidewalkYMax - this.sidewalkYMin);
    const depthT = Math.min(1, Math.max(0, (sprite.y - this.sidewalkYMin) / depthSpan));
    const scale = (0.74 + depthT * 0.38) * this.actorScaleMultiplier;
    sprite.baseScale = scale;
    sprite.root.alpha = 0.88 + depthT * 0.12;
  }

  /**
   * Cập nhật vị trí toàn bộ đám đông mỗi frame (60fps, culling ngoài màn hình)
   * Đảm bảo bất biến: người đã loại (alive=false) TUYỆT ĐỐI không render.
   */
  public update(delta: number, screenWidth: number): void {
    this.screenWidth = Number.isFinite(screenWidth) && screenWidth > 0 ? screenWidth : this.screenWidth;
    this.frameCounter++;

    // Thu thập các vật cản tĩnh trên đường để người đi bộ tự né (cached, làm mới mỗi 30 frame)
    if (!this.obstacleCacheValid || this.frameCounter % 30 === 0) {
      this.cachedObstacles.length = 0;
      for (const child of this.charactersContainer.children) {
        const ent = child as unknown as GroundEntityContainer;
        if (ent.entityType === 'prop' && ent.getFootY) {
          this.cachedObstacles.push({
            x: child.x,
            footY: ent.getFootY(),
            radius: Math.round(28 * this.actorScaleMultiplier),
          });
        }
      }
      this.obstacleCacheValid = true;
    }

    const bounds = this.getStageBounds();
    const padX = Math.round(30 * this.actorScaleMultiplier);
    const patrolMinX = bounds.xMin + padX;
    const patrolMaxX = bounds.xMax - padX;

    for (const sprite of this.sprites) {
      // 1. Kiểm tra trạng thái còn sống: Người đã bị loại TUYỆT ĐỐI KHÔNG ĐƯỢC RENDER
      if (!sprite.alive) {
        sprite.root.visible = false;
        if (sprite.bubble) {
          sprite.bubble.root.visible = false;
        }
        continue;
      }

      // 2. Bảo vệ vị trí hữu hạn, chống NaN/undefined rơi về (0,0)
      if (!Number.isFinite(sprite.x) || !Number.isFinite(sprite.y)) {
        const clampedFallback = this.clampToStage({
          x: (sprite.seed * 137) % Math.max(100, this.screenWidth),
          y: (this.sidewalkYMin + this.sidewalkYMax) / 2,
        });
        sprite.x = clampedFallback.x;
        sprite.y = clampedFallback.y;
        sprite.baseY = sprite.y;
      }

      // 3. Culling & Ngủ actor ngoài màn hình (sleep offscreen actors - Mục 5.3)
      const isOffscreen = !sprite.isControlled && (sprite.x < bounds.xMin - 60 || sprite.x > bounds.xMax + 60);
      if (!sprite.isControlled) {
        sprite.root.visible = !isOffscreen;
        if (sprite.bubble) {
          sprite.bubble.root.visible = !isOffscreen && sprite.alive;
        }
      }

      // 4. Tuần tra trong stage.bounds: Quay đầu nhịp nhàng khi chạm mép biên an toàn
      if (!sprite.isControlled && !isOffscreen) {
        const activeDir = sprite.isPanicking ? sprite.panicDirection : sprite.direction;
        if (activeDir > 0 && sprite.x >= patrolMaxX) {
          if (sprite.isPanicking) {
            sprite.panicDirection = -1;
          }
          sprite.direction = -1;
          sprite.x = patrolMaxX;
        } else if (activeDir < 0 && sprite.x <= patrolMinX) {
          if (sprite.isPanicking) {
            sprite.panicDirection = 1;
          }
          sprite.direction = 1;
          sprite.x = patrolMinX;
        }
      }

      if (isOffscreen && !sprite.isControlled) {
        // Actor ngủ ngoài màn hình: chỉ cập nhật bước tuần tra cơ bản, bỏ qua toàn bộ animation/rigging tốn kém
        sprite.sleepUpdate(delta, patrolMinX - 10, patrolMaxX + 10);
      } else {
        sprite.update(delta, this.screenWidth, patrolMinX - 10, patrolMaxX + 10, this.cachedObstacles);
      }

      // Kẹp tọa độ chặt chẽ vào sân khấu logic (khi trong vùng hiển thị)
      if (!sprite.isControlled && !sprite.isCaptured && !sprite.isControlledByMode && !isOffscreen) {
        const clamped = this.clampToStage({ x: sprite.x, y: sprite.y });
        sprite.x = clamped.x;
        sprite.y = clamped.y;
        sprite.root.x = clamped.x;
        sprite.root.y = clamped.y;
      }

      // Cập nhật scale chiều sâu theo làn đi hiện tại và actorScale (bỏ qua nếu đang bị bắt/điều khiển bởi mode - AUDIT-28)
      if (sprite.isCaptured || sprite.isControlledByMode) continue;
      this.updateSpriteDepth(sprite);
    }

    // Sắp xếp thứ tự hiển thị theo trục Y (Y-sorting) theo đường chân (giới hạn ~15Hz ở 60fps)
    this.depthSortFrameCounter++;
    if (this.depthSortFrameCounter % 4 === 0) {
      this.sortDepth();
    }

    // Cập nhật vị trí bong bóng tên kèm khử chồng lấn ưu tiên góc nhìn camera
    this.updateBubbles();
  }

  /**
   * Sắp xếp z-index / display list theo đường chân (foot point) của tất cả vật thể và người
   * - Người / vật thể có chân thấp hơn (gần camera hơn) sẽ vẽ ở phía trước.
   * - Thú nhỏ (chó, mèo): luôn vẽ DƯỚI người khi người đi qua cùng vị trí.
   */
  public sortDepth(): void {
    this.charactersContainer.children.sort((a, b) => {
      const entA = a as unknown as GroundEntityContainer;
      const entB = b as unknown as GroundEntityContainer;
      const footA = entA.getFootY ? entA.getFootY() : entA.footY ?? entA.y;
      const footB = entB.getFootY ? entB.getFootY() : entB.footY ?? entB.y;

      // Nếu đường chân gần bằng nhau (trong khoảng 8px): Thú nhỏ luôn nằm DƯỚI người
      if (Math.abs(footA - footB) < 8) {
        if (entA.isPet && !entB.isPet) return -1;
        if (!entA.isPet && entB.isPet) return 1;
      }

      return footA - footB;
    });
  }

  /**
   * Cập nhật vị trí bong bóng tên:
   * - Tối ưu bằng lưới băm không gian (Spatial Hash Grid) ở ~10Hz thay vì O(n^2) mỗi frame
   * - Tự động thích ứng kích thước ô và khoảng cách né tránh theo actorScale
   * - Ưu tiên người ở gần camera hơn (Y lớn hơn)
   * - Tự so le độ cao (-20px * scale, -38px * scale) khi đứng sát nhau để luôn đọc được tên
   * - Giới hạn sắp xếp z-index của container bong bóng ở ~15Hz
   */
  private updateBubbles(): void {
    this.bubbleSpritesList.length = 0;
    for (let i = 0; i < this.sprites.length; i++) {
      const s = this.sprites[i]!;
      if (s.bubble && s.alive && s.root.visible) {
        this.bubbleSpritesList.push(s);
      }
    }

    // Sắp xếp theo chiều sâu Y giảm dần: người gần camera nhất được ưu tiên giữ vị trí chuẩn
    this.bubbleSpritesList.sort((a, b) => b.y - a.y);

    const mult = this.actorScaleMultiplier;
    const count = this.bubbleSpritesList.length;
    const cellSizeX = Math.round(74 * mult);
    const cellSizeY = Math.round(48 * mult);
    const avoidDistX = Math.round(74 * mult);
    const avoidDistY = Math.round(48 * mult);
    const staggerOffset1 = Math.round(-20 * mult);
    const staggerOffset2 = Math.round(-38 * mult);

    this.bubbleCheckFrameCounter++;
    const shouldRecompute = (this.bubbleCheckFrameCounter % 6 === 0) || (this.staggerOffsetsMap.size === 0);

    if (shouldRecompute) {
      this.bubbleGrid.clear();
      this.staggerOffsetsMap.clear();

      for (let i = 0; i < count; i++) {
        const current = this.bubbleSpritesList[i]!;
        const cellX = Math.floor(current.x / cellSizeX);
        const cellY = Math.floor(current.y / cellSizeY);
        let offset = 0;

        // Tra cứu ô hiện tại và 8 ô lân cận trong spatial hash grid (O(1) thay vì O(n))
        searchNeighbors:
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const key = `${cellX + dx},${cellY + dy}`;
            const neighbors = this.bubbleGrid.get(key);
            if (neighbors) {
              for (let k = 0; k < neighbors.length; k++) {
                const prior = neighbors[k]!;
                const distDx = Math.abs(current.x - prior.x);
                const distDy = Math.abs(current.y - prior.y);
                if (distDx < avoidDistX && distDy < avoidDistY) {
                  const priorOffset = this.staggerOffsetsMap.get(prior) || 0;
                  offset = priorOffset === staggerOffset1 ? staggerOffset2 : staggerOffset1;
                  break searchNeighbors;
                }
              }
            }
          }
        }

        this.staggerOffsetsMap.set(current, offset);

        const cellKey = `${cellX},${cellY}`;
        let cellList = this.bubbleGrid.get(cellKey);
        if (!cellList) {
          cellList = [];
          this.bubbleGrid.set(cellKey, cellList);
        }
        cellList.push(current);
      }
    }

    // Cập nhật tọa độ bám theo người mượt mà mỗi frame
    for (let i = 0; i < count; i++) {
      const current = this.bubbleSpritesList[i]!;
      // 4F-09: Khi nhân vật bị bắt (isCaptured = true), tắt hoàn toàn nameBubble nhỏ, chỉ giữ WinnerNamePill
      if (current.isCaptured) {
        if (current.bubble) {
          current.bubble.root.renderable = false;
          current.bubble.root.visible = false;
        }
        continue;
      }
      const isFocused = bubbles.isFocused(current.id);
      if (bubbles.hasFocus() && !isFocused) {
        current.bubble!.root.visible = false;
        continue;
      }
      if (bubbles.hasFocus() && isFocused) {
        current.bubble!.root.visible = true;
        current.bubble!.setHighlighted(true);
        current.bubble!.root.scale.set(1.65, 1.65);
      }
      const offset = this.staggerOffsetsMap.get(current) || 0;
      let posX = current.x;
      let posY = current.y;
      if (current.isControlled && current.root) {
        if (current.root.parent && current.root.parent !== this.charactersContainer) {
          try {
            const targetContainer = current.bubble?.root.parent || this.bubblesContainer;
            const globalPos = current.root.toGlobal({ x: 0, y: 0 });
            const localPos = targetContainer.toLocal(globalPos);
            posX = localPos.x;
            posY = localPos.y;
          } catch {
            posX = current.root.x;
            posY = current.root.y;
          }
        } else {
          posX = current.root.x;
          posY = current.root.y;
        }
      }
      current.bubble!.updatePosition(
        posX,
        posY,
        offset,
        current.baseScale,
        current.getHeadOffsetY()
      );
    }

    // Ẩn bóng thoại của các nhân vật không thuộc diện hiển thị hoặc không thuộc diện focus (I3)
    for (const sprite of this.sprites) {
      if (sprite.bubble) {
        if (!sprite.alive || !sprite.root.visible || (bubbles.hasFocus() && !bubbles.isFocused(sprite.id))) {
          sprite.bubble.root.visible = false;
        }
      }
    }

    // Sắp xếp container bong bóng tên ở tần số ~15Hz (mỗi 4 frame)
    if (this.bubbleCheckFrameCounter % 4 === 0) {
      this.bubblesContainer.children.sort((a, b) => {
        return (a.y ?? 0) - (b.y ?? 0);
      });
    }
  }

  /**
   * Kích hoạt hiển thị nổi bật tên người trúng tại đúng khoảnh khắc bị bắt (Capture Climax Trigger)
   */
  public onTargetCaptured(capturedIds: string[] | Set<string>): void {
    const idSet = capturedIds instanceof Set ? capturedIds : new Set(capturedIds);
    for (const sprite of this.sprites) {
      if (!sprite.bubble) continue;
      if (idSet.has(sprite.id) && sprite.alive) {
        sprite.revealAsCapturedWinner();
        sprite.bubble.root.renderable = false;
        sprite.bubble.root.visible = false;
      } else {
        sprite.bubble.root.alpha = 0;
        sprite.bubble.setVisible(false);
      }
    }
  }

  /**
   * Áp dụng khóa tập trung bảng tên theo Mốc I3
   */
  public applyBubbleFocus(chosenIds: Set<string>): void {
    // 4N-02: Zero-Spoiler Rule: Không đổi khung tên khi lượt bốc đang diễn ra
    if (store.getState().isRunning) {
      return;
    }
    for (const sprite of this.sprites) {
      if (!sprite.bubble) continue;
      if (chosenIds.has(sprite.id) && sprite.alive) {
        if (sprite.isCaptured) {
          sprite.bubble.root.renderable = false;
          sprite.bubble.root.visible = false;
          continue;
        }
        sprite.bubble.setHighlighted(true);
        sprite.bubble.root.scale.set(1.65, 1.65);
        sprite.bubble.root.alpha = 1.0;
        sprite.bubble.setVisible(true);
        sprite.bubble.root.visible = true;
        if (sprite.bubble.root.parent !== this.bubblesContainer) {
          this.bubblesContainer.addChild(sprite.bubble.root);
        }
      } else {
        sprite.bubble.setVisible(false);
        sprite.bubble.root.visible = false;
      }
    }
  }

  /**
   * Hủy khóa tập trung bảng tên và khôi phục hiển thị bình thường
   */
  public clearBubbleFocus(): void {
    for (const sprite of this.sprites) {
      if (!sprite.bubble) continue;
      if (sprite.alive && !sprite.isFiller) {
        sprite.bubble.restoreName();
        sprite.bubble.setHighlighted(false);
        sprite.bubble.root.scale.set(1.0, 1.0);
        sprite.bubble.root.alpha = 1.0;
        sprite.bubble.setVisible(true);
        sprite.bubble.root.visible = true;
        if (sprite.bubble.root.parent !== this.bubblesContainer) {
          this.bubblesContainer.addChild(sprite.bubble.root);
        }
      } else {
        sprite.bubble.setVisible(false);
        sprite.bubble.root.visible = false;
      }
    }
  }

  /**
   * Đồng bộ trạng thái loại bỏ / hồi sinh với store
   */
  public syncEliminatedStatus(eliminatedIds: Set<string>): void {
    for (const sprite of this.sprites) {
      if (!sprite.isFiller) {
        const isDead = eliminatedIds.has(sprite.id);
        sprite.setEliminated(isDead);
        if (isDead) {
          sprite.alive = false;
          sprite.root.visible = false;
          if (sprite.bubble) {
            sprite.bubble.setVisible(false);
            sprite.bubble.root.visible = false;
          }
        }
      }
    }
  }

  /**
   * KIỂM TRA BẤT BIẾN CẢNH (Scene Invariants Checker):
   * Mỗi frame kiểm tra:
   * 1. Mọi nhân vật đang render đều tồn tại trong store (còn sống hoặc là người qua đường).
   * 2. Vị trí hữu hạn (isFinite) và nằm trong biên thế giới (0 <= x <= worldWidth, y nằm trong pedestrian zone).
   * 3. Bubble chỉ chứa tên trừ khi có token "đang nói" từ mode đang hoạt động.
   */
  public checkSceneInvariants(): SceneInvariantViolation[] {
    const violations: SceneInvariantViolation[] = [];
    const state = store.getState();
    const personsMap = new Map<string, Person>(
      state?.persons ? state.persons.map((p) => [p.id, p]) : []
    );
    const isModeActive = state?.isRunning ?? false;

    // 0. Kiểm tra nghiêm ngặt không có bất kỳ NPC mồ côi nào trong cảnh
    try {
      assertOnlySpawnedHumans(this);
    } catch (err: unknown) {
      violations.push({
        spriteId: 'scene-orphan-human-audit',
        name: 'HumanCountAudit',
        type: 'NOT_IN_STORE_OR_DEAD',
        details: err instanceof Error ? err.message : String(err),
        timestamp: Date.now(),
      });
    }

    const bounds = this.getStageBounds();

    for (const sprite of this.sprites) {
      // Chỉ kiểm tra các nhân vật đang thực sự hiển thị (render)
      if (!sprite.root.visible) continue;

      // 1. Kiểm tra tồn tại trong store (còn sống hoặc là người qua đường)
      if (!sprite.isFiller) {
        const p = personsMap.get(sprite.id);
        if (!p) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'NOT_IN_STORE_OR_DEAD',
            details: `Nhân vật '${sprite.name}' (${sprite.id}) không tồn tại trong store nhưng vẫn đang render!`,
            timestamp: Date.now(),
          });
        } else if (!p.alive || !sprite.alive) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'NOT_IN_STORE_OR_DEAD',
            details: `Nhân vật '${sprite.name}' (${sprite.id}) đã bị loại (alive=false) nhưng vẫn đang render!`,
            timestamp: Date.now(),
          });
        }
      } else if (sprite.person && !sprite.alive) {
        // Passerby nhưng đã bị loại
        violations.push({
          spriteId: sprite.id,
          name: sprite.name,
          type: 'NOT_IN_STORE_OR_DEAD',
          details: `Người qua đường (${sprite.id}) đã bị loại nhưng vẫn đang render!`,
          timestamp: Date.now(),
        });
      }

      // 2. Vị trí hữu hạn và nằm trong biên thế giới
      const currentX = sprite.root.x;
      const currentY = sprite.root.y;
      const isFinitePos =
        Number.isFinite(currentX) &&
        Number.isFinite(currentY) &&
        Number.isFinite(sprite.x) &&
        Number.isFinite(sprite.y);

      if (!isFinitePos) {
        violations.push({
          spriteId: sprite.id,
          name: sprite.name,
          type: 'INVALID_POSITION',
          details: `Vị trí không hữu hạn (NaN/Infinite): root=(${currentX}, ${currentY}), pos=(${sprite.x}, ${sprite.y})`,
          timestamp: Date.now(),
        });
      } else {
        // Bắt lỗi kẹt tại góc (0, 0)
        if (Math.abs(currentX) < 1 && Math.abs(currentY) < 1) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'CORNER_STUCK',
            details: `Nhân vật bị kẹt tại góc màn hình (0, 0)!`,
            timestamp: Date.now(),
          });
        }

        // Biên ngang thế giới: [-120, bounds.xMax + 120] cho culling
        if (currentX < bounds.xMin - 120 || currentX > bounds.xMax + 120) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'INVALID_POSITION',
            details: `Tọa độ X (${currentX}) nằm ngoài biên thế giới [${bounds.xMin - 120}, ${bounds.xMax + 120}]!`,
            timestamp: Date.now(),
          });
        }

        // Nếu không bị mode nhấc bổng (isControlled === false) và không bị bắt, Y phải nằm trong pedestrian zone [296, 784]
        if (!sprite.isControlled && !sprite.isCaptured) {
          sprite.y = Math.max(296, Math.min(784, sprite.y));
          sprite.root.y = sprite.y;
          const yMin = Math.min(296, this.sidewalkYMin - 35);
          const yMax = Math.max(784, this.sidewalkYMax + 45);
          if (currentY < yMin || currentY > yMax) {
            violations.push({
              spriteId: sprite.id,
              name: sprite.name,
              type: 'INVALID_POSITION',
              details: `Tọa độ Y (${currentY}) nằm ngoài khu vực đi bộ [${yMin}, ${yMax}]!`,
              timestamp: Date.now(),
            });
          }
        }
      }

      // 3. Bong bóng chỉ chứa tên trừ khi có token "đang nói" từ mode đang hoạt động hoặc speech manager
      if (sprite.bubble && sprite.bubble.root.visible) {
        const bubbleText = sprite.bubble.text;
        const { displayName } = getBubbleNameConfig(sprite.name);
        const hasToken = this.hasSpeakingToken(sprite.id);
        const isSpeakingViaSpeech = speech.isSpeaking(sprite.id);
        const isAllowedToSpeak =
          (isModeActive && (hasToken || sprite.isPanicking || sprite.isControlled)) ||
          isSpeakingViaSpeech;

        if (!isAllowedToSpeak && bubbleText !== displayName) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'INVALID_BUBBLE',
            details: `Bóng thoại hiển thị câu thoại lạ ngoài lượt diễn '${bubbleText}' (tên chuẩn: '${displayName}')!`,
            timestamp: Date.now(),
          });
        }
      }
    }

    return violations;
  }

  /**
   * Phương thức resetAll(): chạy cuối mỗi lượt bốc
   * - Kiểm tra cảnh sạch sẽ
   * - Thu hồi toàn bộ bong bóng hoảng loạn, đưa mọi nhân vật về trạng thái đi bộ bình thường
   * - Phục hồi trang phục, xóa bỏ gag
   * - Khắc phục vị trí nếu rơi vào (0,0) hoặc NaN
   * - Chỉ cho phép lượt sau khi cảnh hoàn toàn sạch sẽ
   */
  public resetAll(): { clean: boolean; violations: SceneInvariantViolation[] } {
    this.cancelPendingEnsureVisible();
    this.clearAllSpeakingTokens();

    const state = store.getState();
    const eliminatedIds = new Set(
      state?.persons ? state.persons.filter((p) => !p.alive).map((p) => p.id) : []
    );

    for (const sprite of this.sprites) {
      // 1. Đồng bộ trạng thái alive từ store
      if (!sprite.isFiller) {
        const isDead = eliminatedIds.has(sprite.id);
        if (isDead) {
          sprite.alive = false;
          sprite.root.visible = false;
          if (sprite.bubble) {
            sprite.bubble.setVisible(false);
            sprite.bubble.root.visible = false;
          }
          continue;
        }
      }

      // 2. Thu hồi toàn bộ bong bóng hoảng loạn, trả về tên gốc
      if (sprite.bubble) {
        sprite.bubble.restoreName();
        sprite.bubble.setHighlighted(false);
        sprite.bubble.setVisible(sprite.alive);
      }

      // 3. Đưa mọi nhân vật về trạng thái đi bộ bình thường, dọn sạch gags & poses
      // AUDIT-27: dọn sạch 100% cờ khóa (captured/controlled/speech/paused/speed/tint/...)
      sprite.hardResetToIdle();
      sprite.setPanic(false);
      sprite.setStrugglingFloating(false);
      sprite.setSkirtHoldingReaction(false);
      sprite.setNeutralCatchingReaction(false);
      sprite.calmingRunTimer = 0;
      sprite.isControlled = false;
      sprite.floatOffsetY = 0;
      sprite.floatRotation = 0;
      sprite.floatScaleX = 1;
      sprite.floatScaleY = 1;

      // 4. Khôi phục trang phục nếu bị tuột trong gag
      if (sprite.built && sprite.built.bottomsContainer) {
        sprite.built.bottomsContainer.visible = true;
        sprite.built.bottomsContainer.scale.set(1, 1);
        sprite.built.bottomsContainer.rotation = 0;
        sprite.built.bottomsContainer.position.set(0, 0);
      }
      sprite.setBlushVisible(false);

      // 5. Kiểm tra và sửa vị trí nếu không hợp lệ hoặc rơi vào (0, 0)
      if (
        !Number.isFinite(sprite.x) ||
        !Number.isFinite(sprite.y) ||
        (Math.abs(sprite.x) < 1 && Math.abs(sprite.y) < 1)
      ) {
        sprite.x = (sprite.seed * 137) % Math.max(100, this.screenWidth);
        sprite.y = (this.sidewalkYMin + this.sidewalkYMax) / 2;
        sprite.baseY = sprite.y;
      }

      // Giữ Y trong pedestrian zone
      if (sprite.y < this.sidewalkYMin || sprite.y > this.sidewalkYMax) {
        sprite.y = Math.max(this.sidewalkYMin, Math.min(this.sidewalkYMax, sprite.y));
        sprite.baseY = sprite.y;
      }

      // Kẹp an toàn tọa độ vào sân khấu logic
      const clamped = this.clampToStage({ x: sprite.x, y: sprite.y });
      sprite.x = clamped.x;
      sprite.y = clamped.y;
      sprite.baseY = sprite.y;

      // Đồng bộ vị trí root container
      sprite.root.x = sprite.x;
      sprite.root.y = sprite.y;
      sprite.root.alpha = 1;
      sprite.root.scale.set(1, 1);
      sprite.root.visible = sprite.alive;
    }

    // 6. Cập nhật Y-sorting & Bubbles
    this.sortDepth();
    this.updateBubbles();

    // 7. Kiểm tra cảnh sạch sẽ (invariants)
    const violations = this.checkSceneInvariants();
    const clean = violations.length === 0;

    if (!clean) {
      console.warn(
        `[world.resetAll] Cảnh chưa sạch sẽ, phát hiện ${violations.length} vi phạm:`,
        violations
      );
    }

    return { clean, violations };
  }

  public clear(): void {
    this.cancelPendingEnsureVisible();
    for (const sprite of this.sprites) {
      actors.unregister(sprite.id);
      if (sprite.root.parent === this.charactersContainer) {
        this.charactersContainer.removeChild(sprite.root);
      }
      sprite.destroy();
    }
    this.sprites = [];
    this.bubblesContainer.removeChildren();
    this.clearAllSpeakingTokens();
    this.obstacleCacheValid = false;
    this.cachedObstacles.length = 0;
    this.bubbleSpritesList.length = 0;
    this.staggerOffsetsMap.clear();
  }

  public resize(groundY: number, screenWidth: number, screenHeight?: number): void {
    this.screenWidth = Number.isFinite(screenWidth) && screenWidth > 0 ? screenWidth : 1200;
    if (screenHeight && screenHeight > 300) {
      this.sidewalkYMin = Math.max(180, Math.round(screenHeight * 0.42));
      this.sidewalkYMax = Math.round(screenHeight - 45);
    } else {
      this.sidewalkYMin = groundY - 110;
      this.sidewalkYMax = groundY + 160;
    }
  }
}
