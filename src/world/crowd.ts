import { Container } from 'pixi.js';
import type { Person, Config } from '../core/types';
import { scenePresence } from '../core/engine';
import { store } from '../core/store';
import { PersonSprite } from './person-sprite';
import type { GroundEntityContainer } from './types';
import { getBubbleNameConfig } from './name-bubble';
import { actors } from './actors';
import { speech } from './speech';

export interface SceneInvariantViolation {
  spriteId: string;
  name?: string;
  type: 'NOT_IN_STORE_OR_DEAD' | 'INVALID_POSITION' | 'INVALID_BUBBLE' | 'CORNER_STUCK';
  details: string;
  timestamp: number;
}

/**
 * Thuật toán lấy mẫu Poisson-disk thích ứng (Adaptive Poisson-disk Sampling)
 * Giúp rải đều nhân vật khắp quảng trường đi bộ, không bị dồn cục, đảm bảo khoảng cách tối thiểu
 */
export function generatePoissonCrowdPoints(
  count: number,
  width: number,
  yMin: number,
  yMax: number,
  seed: number = 42
): Array<{ x: number; y: number }> {
  if (count <= 0) return [];
  const safeWidth = Number.isFinite(width) && width > 100 ? width : 1200;
  const safeYMin = Number.isFinite(yMin) ? yMin : 320;
  const safeYMax = Number.isFinite(yMax) && yMax > safeYMin + 30 ? yMax : safeYMin + 300;

  const points: Array<{ x: number; y: number }> = [];
  const area = safeWidth * Math.max(10, safeYMax - safeYMin);
  // Bán kính phân tán lý tưởng theo mật độ đám đông
  const idealRadius = Math.sqrt(area / (count * 1.35));
  let minDistance = Math.min(95, Math.max(40, idealRadius * 0.85));

  let s = seed;
  const nextRand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const marginX = 45;
  const marginY = 18;
  const effectiveWidth = Math.max(100, safeWidth - marginX * 2);
  const effectiveHeight = Math.max(50, safeYMax - safeYMin - marginY * 2);

  let attempts = 0;
  while (points.length < count && attempts < count * 35) {
    attempts++;
    const candX = marginX + nextRand() * effectiveWidth;
    const candY = safeYMin + marginY + nextRand() * effectiveHeight;

    let tooClose = false;
    for (const p of points) {
      const dx = candX - p.x;
      const dy = (candY - p.y) * 1.5; // Trọng số Y cao hơn để chống chồng lấn bong bóng tên
      if (dx * dx + dy * dy < minDistance * minDistance) {
        tooClose = true;
        break;
      }
    }

    if (!tooClose) {
      points.push({ x: candX, y: candY });
    }

    if (attempts > count * 15 && minDistance > 30) {
      minDistance *= 0.88;
    }
  }

  // Bù các điểm còn lại nếu mật độ quá dày
  while (points.length < count) {
    const idx = points.length;
    const fx = marginX + ((idx * 137.5) % effectiveWidth);
    const fy = safeYMin + marginY + ((idx * 83.3) % effectiveHeight);
    points.push({ x: fx, y: fy });
  }

  return points;
}

export class CrowdManager {
  public root: Container;
  public charactersContainer: Container;
  public bubblesContainer: Container;
  public sprites: PersonSprite[] = [];

  public sidewalkYMin: number = 320;
  public sidewalkYMax: number = 660;
  public screenWidth: number = 1200;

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
    this.bubblesContainer = new Container();

    this.root.addChild(this.charactersContainer);
    this.root.addChild(this.bubblesContainer);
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
    const spawnPoints = generatePoissonCrowdPoints(
      totalCount,
      this.screenWidth,
      this.sidewalkYMin,
      this.sidewalkYMax,
      totalCount * 17
    );

    let seed = 0;

    const clampSpawnPoint = (rawPt: { x: number; y: number } | undefined, currentSeed: number) => {
      const fallbackX = 40 + ((currentSeed * 137.5) % Math.max(100, this.screenWidth - 80));
      const fallbackY = this.sidewalkYMin + 30 + ((currentSeed * 53) % Math.max(20, this.sidewalkYMax - this.sidewalkYMin - 60));
      const x = rawPt && Number.isFinite(rawPt.x) ? Math.max(25, Math.min(this.screenWidth - 25, rawPt.x)) : fallbackX;
      const y = rawPt && Number.isFinite(rawPt.y) ? Math.max(this.sidewalkYMin + 10, Math.min(this.sidewalkYMax - 10, rawPt.y)) : fallbackY;
      return { x, y };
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
   * Tính tỉ lệ phối cảnh xa gần theo trục Y:
   * - Người ở xa nhỏ hơn (0.74), nhạt nhẹ tạo độ sâu không khí
   * - Người ở gần to hơn (1.12), tương phản sắc nét
   */
  public updateSpriteDepth(sprite: PersonSprite): void {
    const depthSpan = Math.max(1, this.sidewalkYMax - this.sidewalkYMin);
    const depthT = Math.min(1, Math.max(0, (sprite.y - this.sidewalkYMin) / depthSpan));
    const scale = 0.74 + depthT * 0.38; // Tỉ lệ từ 0.74 đến 1.12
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
            radius: 28,
          });
        }
      }
      this.obstacleCacheValid = true;
    }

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
        sprite.x = (sprite.seed * 137) % Math.max(100, this.screenWidth);
        sprite.y = (this.sidewalkYMin + this.sidewalkYMax) / 2;
        sprite.baseY = sprite.y;
      }

      // 3. Culling ngoài màn hình (chỉ áp dụng cho người còn sống)
      const isOffscreen = sprite.x < -110 || sprite.x > this.screenWidth + 110;
      sprite.root.visible = !isOffscreen;
      if (sprite.bubble) {
        sprite.bubble.root.visible = !isOffscreen && sprite.alive;
      }

      sprite.update(delta, this.screenWidth, -80, this.screenWidth + 80, this.cachedObstacles);

      // Cập nhật scale chiều sâu theo làn đi hiện tại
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
   * - Ưu tiên người ở gần camera hơn (Y lớn hơn)
   * - Tự so le độ cao (-20px, -38px) khi đứng sát nhau để luôn đọc được tên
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

    const count = this.bubbleSpritesList.length;
    const cellSizeX = 74;
    const cellSizeY = 48;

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
                if (distDx < 74 && distDy < 48) {
                  const priorOffset = this.staggerOffsetsMap.get(prior) || 0;
                  offset = priorOffset === -20 ? -38 : -20;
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
      const offset = this.staggerOffsetsMap.get(current) || 0;
      current.bubble!.updatePosition(
        current.x,
        current.y,
        offset,
        current.baseScale,
        current.getHeadOffsetY()
      );
    }

    // Ẩn bóng thoại của các nhân vật không thuộc diện hiển thị
    for (const sprite of this.sprites) {
      if (sprite.bubble && (!sprite.alive || !sprite.root.visible)) {
        sprite.bubble.root.visible = false;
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

        // Biên ngang thế giới: [-120, screenWidth + 120] cho culling
        if (currentX < -120 || currentX > this.screenWidth + 120) {
          violations.push({
            spriteId: sprite.id,
            name: sprite.name,
            type: 'INVALID_POSITION',
            details: `Tọa độ X (${currentX}) nằm ngoài biên thế giới [-120, ${this.screenWidth + 120}]!`,
            timestamp: Date.now(),
          });
        }

        // Nếu không bị mode nhấc bổng (isControlled === false), Y phải nằm trong pedestrian zone
        if (!sprite.isControlled) {
          const yMin = this.sidewalkYMin - 35;
          const yMax = this.sidewalkYMax + 45;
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
      sprite.resetPose();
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
        sprite.built.bottomsContainer.position.set(0, 14);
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
