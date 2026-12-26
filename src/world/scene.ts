import { Application, Container, Graphics, Point, type Text } from 'pixi.js';
import { CANVAS_LAYERS, DOM_Z_INDEX } from '../core/layer-registry';
import { createSyncedPixiText } from './style/font-sync';
import { WORLD_COLORS, type GroundEntityContainer } from './types';
import {
  createLampPost,
  createTrashCan,
  createBicycle,
  createStreetSign,
  createSleepingCat,
  createShopBuilding,
  createCloud,
  createCherryBlossomTree,
  createCherryBlossomBranch,
} from './props';
import { buildNEUBackdropLayers, NEUBackdropController } from './neu-backdrop';
import { SeasonThemeManager, type SeasonThemeId } from './style/season-themes';
import type { TOKTMonumentController } from './tokt-monument';
import {
  backdrop,
  BackdropControllerImpl,
  BackdropDebugModal,
  backdropRegistry,
  type BackdropController,
  type BackdropEffectName,
  type BackdropEffectOptions,
} from './scene/backdrop';
export { backdrop };
export type { BackdropController, BackdropEffectName, BackdropEffectOptions };
import {
  CrowdManager,
  type SceneInvariantViolation,
  assertOnlySpawnedHumans,
  type ActorScaleSetting,
} from './crowd';
import { PersonSprite } from './person-sprite';
import type { Person, Config } from '../core/types';
import { store } from '../core/store';
import { globalEventBus } from '../core/event-bus';
import { adaptiveQuality, QUALITY_PROFILES } from '../core/adaptive-quality';
import {
  actors,
  PropActor,
  actorGallery,
  type Actor,
  type ActorKind,
  type ActorEffectName,
  type ActorEffectOptions,
} from './actors';
import { speech, type SpeechOptions } from './speech';
import { buildCreature, type CreatureActor } from './character/creature';
import { registerMetricsProvider, registerPreActionHook } from '../core/engine';
import {
  createPinkSkyGradient,
  createAnimatedSun,
  createWarmPinkColorGrade,
  type AnimatedSunBundle,
} from './scene/pink-theme';
import { SakuraPetalsSystem } from './scene/sakura-petals';
import { NEUFaunaController } from './scene/neu-fauna';
import { SeasonalSidewalkController } from './scene/seasonal-props';
import { stage, setStageWorldSceneRef } from './stage';

export { actors, speech, actorGallery, assertOnlySpawnedHumans };
export type { Actor, ActorKind, ActorEffectName, ActorEffectOptions, SpeechOptions, ActorScaleSetting };

export type BackdropTheme = 'neu' | 'street';

type WinnerPillContainer = Container & {
  __maxAllowedY?: number;
  __baseWidth?: number;
  __baseHeight?: number;
};

type SeasonUpdatable = {
  updateSeason?: (season: SeasonThemeId) => void;
  redrawCanopy?: (season: SeasonThemeId) => void;
};

type GraphicsQualityConfig = Partial<Config> & {
  qualityPreset?: string;
  maxFps?: number;
};

/**
 * AUDIT-42: Dọn sạch các con trong Container và gọi .destroy({ children: true })
 * trên từng child để không rò rỉ geometry/buffer trên GPU.
 * Bỏ qua các child cần bảo toàn (ví dụ sakuraPetals.container hoặc PersonSprite.root).
 */
export function clearContainer(c: Container | null | undefined, preserveSet?: Set<Container>): void {
  if (!c || c.destroyed) return;
  const children = c.removeChildren();
  for (const child of children) {
    if (!child || child.destroyed) continue;
    if (preserveSet?.has(child as Container)) continue;
    try {
      child.destroy({ children: true });
    } catch {
      try {
        child.destroy();
      } catch {
        // ignore in mock test environment
      }
    }
  }
}

/**
 * Quản lý toàn bộ thế giới phố đi bộ hoạt hình với 5 lớp Parallax và CrowdManager
 */
export class WorldScene {
  private app: Application | null = null;
  private container: HTMLElement | null = null;
  private resizeHandler: (() => void) | null = null;
  private resizeTimerId: ReturnType<typeof setTimeout> | null = null;
  private resizeRafId: number | null = null;

  // Actor Registry & Speech Manager
  public actors = actors;
  public speech = speech;

  // Chế độ bối cảnh cảnh quan (Mặc định: 'neu' - Đại học Kinh tế Quốc dân)
  public backdropTheme: BackdropTheme = 'neu';
  public neuController: NEUBackdropController | null = null;
  public debugModal: BackdropDebugModal | null = null;

  // Các lớp hiển thị theo thứ tự chiều sâu (Manifest 5 tầng không gian)
  public skyLayer = new Container();
  public farHousesLayer = Object.assign(new Container(), { isRenderGroup: true, cullable: true });
  public nearShopsLayer = Object.assign(new Container(), { isRenderGroup: true, cullable: true, sortableChildren: true });
  public roadLayer = Object.assign(new Container(), { isRenderGroup: true, cullable: true });
  public streetLayer = Object.assign(new Container(), { isRenderGroup: true, cullable: true });
  public foregroundLayer = Object.assign(new Container(), { isRenderGroup: true, cullable: true });
  public colorGradeLayer = new Container();
  public crowdManager = new CrowdManager();
  public ufoLayer = new Container();
  public speechLayer = (() => {
    const c = new Container();
    c.label = 'speechLayer';
    c.zIndex = CANVAS_LAYERS.SPEECH_LAYER_HIGH;
    c.sortableChildren = true;
    return c;
  })();
  public debugLayer = new Graphics();
  public skyGradientGfx: Graphics | null = null;
  public fgBranchLeft: Container | null = null;
  public fgBranchRight: Container | null = null;
  private branchSwayTime: number = 0;
  public capturedNameOverlayLayer = new Container();
  public get topmostCapturedNameLayer(): Container {
    return this.capturedNameOverlayLayer;
  }

  // Layer Tên Ưu Tiên Tuyệt Đối trên toàn bộ các Layer (CANVAS_LAYERS.TOPMOST_WINNER_PILL)
  public readonly topmostWinnerNameHUD = (() => {
    const c = new Container();
    c.label = 'topmost-winner-name-hud';
    c.zIndex = CANVAS_LAYERS.TOPMOST_WINNER_PILL;
    c.sortableChildren = true;
    return c;
  })();
  public readonly winnerNamePills = new Map<string, Container>();

  public attachTopmostHUDToAppStage(appStage: Container): void {
    appStage.sortableChildren = true;
    this.topmostWinnerNameHUD.zIndex = CANVAS_LAYERS.TOPMOST_WINNER_PILL;
    this.topmostWinnerNameHUD.sortableChildren = true;
    appStage.addChild(this.topmostWinnerNameHUD);
  }

  /**
   * Hiển thị Bảng Tên Ưu Tiên của người bị bắt (Hỗ trợ nhiều người cùng lúc mà không xóa người trước!)
   */
  public showWinnerNamePill(sprite: PersonSprite): void {
    const id = sprite.person?.id || sprite.id;
    let pill = this.winnerNamePills.get(id);
    if (!pill) {
      pill = this.buildHighContrastWinnerPill(sprite.person?.name || sprite.name || 'Người chơi');
      this.winnerNamePills.set(id, pill);
      this.topmostWinnerNameHUD.addChild(pill);
    }
    pill.visible = true;
    pill.alpha = 1;
    this.syncWinnerNamePillPosition(sprite);
  }

  /**
   * Ẩn bảng tên của 1 nhân vật cụ thể (Dùng ngay khi người đó chui vào cửa UFO hoặc rơi khỏi màn hình Tsunami)
   */
  public hideWinnerNamePill(personId: string): void {
    const pill = this.winnerNamePills.get(personId);
    if (pill) {
      pill.visible = false;
      pill.alpha = 0;
    }
  }

  /**
   * Dọn toàn bộ bảng tên khi kết thúc lượt bốc
   */
  public clearAllWinnerNamePills(): void {
    for (const pill of this.winnerNamePills.values()) {
      pill.destroy({ children: true });
    }
    this.winnerNamePills.clear();
  }

  public syncWinnerNamePillPosition(sprite: PersonSprite): void {
    const id = sprite.person?.id || sprite.id;
    const pill = this.winnerNamePills.get(id);
    if (!pill || !pill.visible) return;
    try {
      // 4Q-01: Lấy tọa độ đỉnh tóc thực tế của nhân vật:
      const headTop =
        typeof sprite.getVisualHeadTopPosition === 'function'
          ? sprite.getVisualHeadTopPosition()
          : { x: sprite.root?.x ?? sprite.x, y: (sprite.root?.y ?? sprite.y) - 68 };

      // Quy đổi điểm phía trên đỉnh đầu 36px (đủ chỗ cho nửa chiều cao 23px của WinnerNamePill + 13px khoảng hở thoáng!)
      // sang hệ tọa độ của topmostWinnerNameHUD:
      const parentContainer = sprite.root?.parent ?? this.crowdManager?.charactersContainer ?? this.app?.stage;
      const globalAnchor = parentContainer?.toGlobal
        ? parentContainer.toGlobal(new Point(headTop.x, headTop.y - 36))
        : (sprite.root?.toGlobal
            ? sprite.root.toGlobal(new Point(0, -74))
            : new Point(headTop.x, headTop.y - 36));
      const localHudPos = this.topmostWinnerNameHUD.toLocal(globalAnchor);

      const clampedX = Math.max(95, Math.min(1825, localHudPos.x));
      const clampedY = Math.max(36, Math.min(1020, localHudPos.y));

      pill.position.set(clampedX, clampedY);
      // 4Q-01: Lưu lại giới hạn Y tối đa (không bao giờ được phép tụt xuống thấp hơn clampedY + 6 làm che đầu nhân vật!):
      (pill as WinnerPillContainer).__maxAllowedY = clampedY + 6;
    } catch {
      pill.position.set(sprite.x, Math.max(46, sprite.y - 98));
    }
  }

  /**
   * 4G-09 & 4G-10: Bộ Giải Va Chạm Bảng Tên Toàn Cục Trên topmostWinnerNameHUD
   * Chống đè nhãn 2 chiều bằng Iterative Separation Solver 4 vòng lặp siêu nhẹ,
   * tự động co giãn scale khi đông người (N > 5) và kẹp an toàn mép màn hình.
   */
  public resolveWinnerPillCollisions(): void {
    const visiblePills = Array.from(this.winnerNamePills.values()).filter((p) => p.visible && p.alpha > 0.05);
    const n = visiblePills.length;
    if (n <= 1) return;

    // 1. Tự động điều chỉnh tỷ lệ thu phóng nhẹ của các bảng tên khi hiển thị đông người (N > 5):
    const autoScale = n <= 5 ? 1.0 : n <= 10 ? 0.88 : 0.78;
    for (const pill of visiblePills) {
      pill.scale.set(autoScale);
    }

    // 2. Giải va chạm AABB (Iterative Separation Solver - 4 vòng lặp siêu nhẹ, O(1) đọc kích thước):
    const padX = 10;
    const padY = 6;
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = visiblePills[i]! as WinnerPillContainer;
          const b = visiblePills[j]! as WinnerPillContainer;
          const baseWa = a.__baseWidth ?? a.width;
          const baseWb = b.__baseWidth ?? b.width;
          const baseHa = a.__baseHeight ?? a.height;
          const baseHb = b.__baseHeight ?? b.height;
          const halfWa = (baseWa * a.scale.x * 0.5) + padX;
          const halfWb = (baseWb * b.scale.x * 0.5) + padX;
          const halfHa = (baseHa * a.scale.y * 0.5) + padY;
          const halfHb = (baseHb * b.scale.y * 0.5) + padY;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const overlapX = (halfWa + halfWb) - Math.abs(dx);
          const overlapY = (halfHa + halfHb) - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            // Nếu 2 bảng tên đang đè lên nhau: ưu tiên tách theo phương có độ chồng lấp nhỏ hơn (hoặc so le dọc + đẩy ngang)
            if (overlapX < overlapY * 1.8) {
              const pushX = (overlapX * 0.52) * (dx >= 0 ? 1 : -1);
              a.x -= pushX;
              b.x += pushX;
            } else {
              const pushY = (overlapY * 0.52) * (dy >= 0 ? 1 : -1);
              a.y -= pushY;
              b.y += pushY;
            }
          }
        }
      }
    }

    // 3. Kẹp an toàn trong khung màn hình 1920x1080 sau khi tách va chạm (O(1)):
    // 4Q-01: BẮT BUỘC giữ pill.y <= maxAllowedY để bảng tên không bao giờ bị đẩy đè xuống đầu người!
    for (const rawPill of visiblePills) {
      const pill = rawPill as WinnerPillContainer;
      const baseW = pill.__baseWidth ?? pill.width;
      const baseH = pill.__baseHeight ?? pill.height;
      const hw = (baseW * pill.scale.x) * 0.5 + 12;
      const hh = (baseH * pill.scale.y) * 0.5 + 10;
      const maxAllowedY = typeof pill.__maxAllowedY === 'number' ? pill.__maxAllowedY : 1040 - hh;
      const maxStageW = Math.max(1920, this.app?.screen?.width ?? 1920);
      pill.x = Math.max(hw, Math.min(maxStageW - hw, pill.x));
      pill.y = Math.max(hh, Math.min(maxAllowedY, pill.y));
    }
  }

  public buildHighContrastWinnerPill(name: string): Container {
    const container = new Container();
    let txt: Text | null = null;
    let textW = (name?.length || 8) * 16;
    let textH = 32;

    if (typeof document !== 'undefined') {
      try {
        txt = createSyncedPixiText(name, {
          fontSize: 26,
          fontWeight: '800',
          fill: 0x562B46,
          align: 'center',
        });
        txt.anchor.set(0.5, 0.5);
        textW = txt.width;
        textH = txt.height;
      } catch {
        // Fallback
      }
    }

    const padX = 20;
    const padY = 10;
    const w = Math.max(110, textW + padX * 2);
    const h = textH + padY * 2;

    // 4H-12: Lưu kích thước cơ sở để resolveWinnerPillCollisions đọc trong O(1)
    const pillContainer = container as WinnerPillContainer;
    pillContainer.__baseWidth = w;
    pillContainer.__baseHeight = h;

    const bg = new Graphics();
    // Đổ bóng cứng Cartoon 3D màu mận (#6B3A5B) giúp nổi bật tuyệt đối trên nền nước xanh Tsunami:
    bg.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 999)
      .fill({ color: 0x6B3A5B });
    // Viền ngoài hồng cánh sen (#F72585) + Nền vàng bơ (#FFE082) độ tương phản cực cao:
    bg.roundRect(-w / 2, -h / 2, w, h, 999)
      .fill({ color: 0xFFE082 })
      .stroke({ color: 0xF72585, width: 4 });
    bg.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 999)
      .stroke({ color: 0x6B3A5B, width: 2.5 });

    container.addChild(bg);
    if (txt) {
      container.addChild(txt);
    }
    return container;
  }

  // Mặt trời hoạt hình chuyển động & tia sáng nhấp nhô (Mục 3.2)
  public sunBundle: AnimatedSunBundle | null = null;

  // Hệ thống cánh hoa anh đào rơi nhẹ & lay theo gió (Mục 3.3)
  public sakuraPetals = new SakuraPetalsSystem();

  // Đàn chim bồ câu & đàn gà đặc trưng khuôn viên NEU (Mục 3.4)
  public faunaController: NEUFaunaController | null = null;

  // 4K-02: Khối biểu tượng chữ ký TOKT NEU ở chính giữa background
  public toktMonument: TOKTMonumentController | null = null;

  // 4Z-04: Đạo cụ 4 mùa đặc trưng trên vỉa hè (Người tuyết NPC, Đống lá thu, Ô che nắng hè...)
  public seasonalSidewalkCtrl: SeasonalSidewalkController | null = null;

  // Danh sách các vật thể đường phố (Cây, đèn, xe đạp, chó, thùng rác)
  public propsList: Container[] = [];
  public get propsLayer(): { children: Container[] } {
    return { children: this.propsList };
  }

  // Chú chó nhỏ lon ton trên làn riêng (Actor Creature)
  public dogActor: CreatureActor | null = null;
  public dogProp: Container | null = null;
  public dogDirection: number = 1;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  // Đám mây & chim nền chuyển động
  private clouds: { container: Container; speed: number }[] = [];
  private birdsGraphics: Graphics | null = null;
  private birdPhase: number = 0;

  // Hiệu ứng rung camera hoạt hình
  private shakeTimer: number = 0;
  private shakeDuration: number = 0;
  private shakeIntensity: number = 0;

  // Bất biến cảnh và báo cáo bất thường
  public currentViolations: SceneInvariantViolation[] = [];
  private lastViolationLogTime: number = 0;
  private roundEndListener: (() => void) | null = null;
  private pickCompletedListener: (() => void) | null = null;
  private invariantFrameCounter: number = 0;
  private isDebugLayerClean: boolean = false;
  private configUnsub: (() => void) | null = null;
  private adaptiveQualityUnsub: (() => void) | null = null;
  private resultVisibilityUnsub: (() => void) | null = null;
  private anomalyOverlayElement: HTMLElement | null = null;
  private isResultModalVisible: boolean = false;

  constructor() {
    this.resultVisibilityUnsub = globalEventBus.on('modal:result:visibility', (data: { visible: boolean }) => {
      this.isResultModalVisible = Boolean(data?.visible);
      if (this.sakuraPetals) {
        this.sakuraPetals.isThrottled = this.isResultModalVisible;
      }
    });
  }

  public async init(container: HTMLElement): Promise<Application> {
    this.container = container;

    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const config = store.getState()?.config;
    const qLevel = config?.qualityLevel ?? (config?.reducedEffects ? 'thap' : 'auto');
    const effectiveQ = qLevel === 'auto' ? adaptiveQuality.getAutoEffectiveLevel() : qLevel;
    const profile = QUALITY_PROFILES[effectiveQ as keyof typeof QUALITY_PROFILES] || QUALITY_PROFILES.cao;
    const effectiveResolution = Math.min(dpr, profile.maxDpr);
    const isAntialias = profile.antialias;

    const app = new Application();
    await app.init({
      resizeTo: container,
      backgroundColor: WORLD_COLORS.bgCream, // Tone kem nắng sớm ấm áp theo DESIGN.md
      antialias: isAntialias,
      powerPreference: 'high-performance', // Ưu tiên GPU hiệu năng cao / card rời
      preference: 'webgl',
      resolution: effectiveResolution,
      autoDensity: true,
      clearBeforeRender: true,
    });

    this.app = app;
    container.innerHTML = '';
    container.appendChild(app.canvas);

    // Xử lý sự kiện WebGL Context Lost & Restored (Mục 1.4)
    app.canvas.addEventListener('webglcontextlost', (e: Event) => {
      e.preventDefault(); // Bắt buộc để báo cho browser biết ứng dụng tự xử lý khôi phục
      console.warn('[WorldScene] Sự kiện webglcontextlost kích hoạt! Giữ tài nguyên và chờ khôi phục...');
      globalEventBus.emit('scene:contextlost', undefined);
    });

    app.canvas.addEventListener('webglcontextrestored', () => {
      console.info('[WorldScene] Sự kiện webglcontextrestored kích hoạt! Tiến hành khôi phục và dựng lại cảnh...');
      this.rebuildScene();
      globalEventBus.emit('scene:contextrestored', undefined);
    });

    // Xây dựng cây phân cấp các lớp hiển thị theo manifest 5 tầng không gian:
    // 1. Nền xa: Trời, mây, chim & skyline xa
    app.stage.addChild(this.skyLayer);
    app.stage.addChild(this.farHousesLayer);
    // 2. Nền giữa: Công trình kiến trúc nổi bật (Hội trường A, Tòa A2 7 lớp)
    app.stage.addChild(this.nearShopsLayer);
    // 3. Lòng đường: Dải mặt đường xe chạy & Xe buýt chạy ngang
    app.stage.addChild(this.roadLayer);
    // 4. Vỉa hè: Mặt vỉa hè lát đá + gờ curb
    app.stage.addChild(this.streetLayer);
    // 4b. Lớp Hiệu Ứng Nền (Backdrop Effects: nước ngập, lá/bụi gió, sương mù/dim/tint)
    app.stage.addChild((backdrop as BackdropControllerImpl).container);
    // 4c. TOÀN BỘ VẬT THỂ & NGƯỜI TRÊN VỈA HÈ (Sắp xếp theo đường chân footY: Stanford, busStop, cây, ghế, người)
    app.stage.addChild(this.crowdManager.charactersContainer);
    // 4d. BONG BÓNG TÊN (Luôn nằm trên cùng người đi bộ, không bị che bởi cây/cột)
    app.stage.addChild(this.crowdManager.bubblesContainer);
    // 5. Tiền cảnh: Cây hoa rủ bóng tiền cảnh
    app.stage.addChild(this.foregroundLayer);
    // 5b. Lớp Phủ Màu Hồng Ấm Điện Ảnh (Color Grade 20/10)
    app.stage.addChild(this.colorGradeLayer);
    // 6. Lớp Đĩa bay UFO
    app.stage.addChild(this.ufoLayer);
    // 7. Lớp Debug Z-Order (Đường chân)
    app.stage.addChild(this.debugLayer);
    // 7b. Lớp Bong Bóng Thoại Toàn Cảnh (Speech Layer CANVAS_LAYERS.TOPMOST_SPEECH_LAYER)
    this.speechLayer.label = 'speechLayer';
    this.speechLayer.zIndex = CANVAS_LAYERS.SPEECH_LAYER_HIGH;
    app.stage.addChild(this.speechLayer);
    this.speech.setSpeechLayer(this.speechLayer);

    // 8. Lớp Bảng Tên Người Bị Bắt (Topmost Layer toàn cảnh CANVAS_LAYERS.CAPTURED_NAME_OVERLAY)
    this.capturedNameOverlayLayer.label = 'capturedNameOverlayLayer';
    this.capturedNameOverlayLayer.zIndex = CANVAS_LAYERS.CAPTURED_NAME_OVERLAY;
    app.stage.addChild(this.capturedNameOverlayLayer);
    this.crowdManager.capturedNameOverlayLayer = this.capturedNameOverlayLayer;
    PersonSprite.topmostCapturedNameLayer = this.capturedNameOverlayLayer;

    // Gắn topmostWinnerNameHUD trực tiếp trên app.stage với CANVAS_LAYERS.TOPMOST_WINNER_PILL
    this.attachTopmostHUDToAppStage(app.stage);

    // Kết nối speech manager với crowdManager
    this.speech.setCrowdManager(this.crowdManager);

    // Đăng ký metrics provider cho engine monitoring
    registerMetricsProvider(() => ({
      registeredActors: this.actors.getAll().length,
      speechActiveCount: this.speech.getActiveCount(),
    }));

    // Đăng ký preActionHook đảm bảo người trúng luôn nhìn thấy trong biên (Mốc A3)
    registerPreActionHook(async (chosen) => {
      await this.crowdManager.ensureChosenVisible(chosen);
    });

    // Khởi tạo phòng thử hiệu ứng nền (F6)
    if (!this.debugModal && typeof document !== 'undefined') {
      this.debugModal = new BackdropDebugModal();
    }

    // Lắng nghe phím Shift+F4 (NEU/Phố - tránh đúp phím F4 với StyleInspectorModal ở overlay.ts) và F7 (Phòng trưng bày diễn viên)
    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === 'F4' && e.shiftKey) {
        const nextTheme = this.backdropTheme === 'neu' ? 'street' : 'neu';
        this.setBackdropTheme(nextTheme);
        if (import.meta.env.DEV) {
          console.log(`[BỐI CẢNH] Chuyển sang: ${nextTheme === 'neu' ? 'Đại học NEU' : 'Phố chung'}`);
        }
      } else if (e.key === 'F7') {
        if (actorGallery.isOpen) {
          actorGallery.close();
        } else {
          actorGallery.open();
        }
      }
    };
    window.addEventListener('keydown', this.keydownHandler);

    // Gắn helper vào window để dễ dàng kiểm thử từ console devtools
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).setBackdropTheme = (theme: BackdropTheme) => this.setBackdropTheme(theme);
      (window as unknown as Record<string, unknown>).getBackdropTheme = () => this.getBackdropTheme();
      (window as unknown as Record<string, unknown>).__openActorGallery = () => actorGallery.open();
      (window as unknown as Record<string, unknown>).actors = this.actors;
      (window as unknown as Record<string, unknown>).speech = this.speech;
    }

    // Khởi tạo cảnh quan thế giới
    this.buildWorld();

    // Bỏ mọi giới hạn FPS tự đặt (Mục 5.1: maxFPS = 0 cho phép mở khóa 120Hz/144Hz+)
    app.ticker.maxFPS = 0;

    // Vòng lặp cập nhật chuyển động tách biệt logic 120Hz khỏi render (Mục 5.1)
    app.ticker.add((ticker) => {
      const delta = ticker.deltaTime;
      this.stepFrame(delta);
    });

    // Lắng nghe resize và fullscreenchange (Mốc A1) với debounce 60ms + RAF coalescing
    this.resizeHandler = () => {
      if (this.resizeTimerId !== null) {
        clearTimeout(this.resizeTimerId);
      }
      if (this.resizeRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.resizeRafId);
        this.resizeRafId = null;
      }
      this.resizeTimerId = setTimeout(() => {
        this.resizeTimerId = null;
        const applyResize = () => {
          this.resizeRafId = null;
          if (this.app) {
            this.app.resize();
            this.buildWorld();
            this.crowdManager.reclampAllToStageBounds();
          }
        };
        if (typeof requestAnimationFrame === 'function') {
          this.resizeRafId = requestAnimationFrame(applyResize);
        } else {
          applyResize();
        }
      }, 60);
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.resizeHandler);
      document.addEventListener('fullscreenchange', this.resizeHandler);
    }
    // Lắng nghe sự kiện kết thúc lượt bốc để resetAll() dọn dẹp cảnh tự động
    // AUDIT-24: pick:completed + round:end phát liên tiếp -> chỉ resetAll() một lần
    let resetDoneThisTick = false;
    const resetOnce = () => {
      if (resetDoneThisTick) return;
      resetDoneThisTick = true;
      queueMicrotask(() => {
        resetDoneThisTick = false;
      });
      this.resetAll();
    };
    this.roundEndListener = resetOnce;
    this.pickCompletedListener = resetOnce;
    globalEventBus.on('round:end', this.roundEndListener);
    globalEventBus.on('pick:completed', this.pickCompletedListener);

    // Tự động điều chỉnh độ phân giải khi chế độ Giảm hiệu ứng hoặc Chất lượng thay đổi
    this.configUnsub = globalEventBus.on('config:updated', (payload) => {
      if (this.app?.renderer) {
        const q = payload.config.qualityLevel ?? (payload.config.reducedEffects ? 'thap' : 'auto');
        const effectiveQ = q === 'auto' ? adaptiveQuality.getAutoEffectiveLevel() : q;
        const profile = QUALITY_PROFILES[effectiveQ as keyof typeof QUALITY_PROFILES] || QUALITY_PROFILES.cao;
        const nextRes = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, profile.maxDpr);
        if (this.app.renderer.resolution !== nextRes) {
          this.app.renderer.resolution = nextRes;
          this.app.renderer.resize(this.app.screen.width, this.app.screen.height);
        }
      }

      // Phản hồi tức thì thay đổi fillerCount và actorScale
      if (payload.config.fillerCount !== undefined && payload.config.fillerCount !== this.crowdManager.currentFillerCount) {
        this.crowdManager.setFillerCount(payload.config.fillerCount);
      }
      if ((payload.config as unknown as { actorScale?: ActorScaleSetting }).actorScale) {
        this.crowdManager.setActorScale((payload.config as unknown as { actorScale: ActorScaleSetting }).actorScale);
      }
    });

    // AUDIT-39: Lắng nghe 'quality:adaptive-changed' để hạ renderer.resolution/DPR thực tế
    this.adaptiveQualityUnsub = globalEventBus.on('quality:adaptive-changed', () => {
      this.applyGraphicsQualityConfig(store.getState().config);
    });

    return app;
  }

  /**
   * Thay đổi bối cảnh cảnh quan giữa 'neu' (Đại học NEU) và 'street' (Phố chung)
   */
  public setBackdropTheme(theme: BackdropTheme): void {
    if (this.backdropTheme === theme) return;
    this.backdropTheme = theme;
    this.buildWorld();
  }

  /**
   * Lấy bối cảnh cảnh quan hiện tại
   */
  public getBackdropTheme(): BackdropTheme {
    return this.backdropTheme;
  }

  /**
   * 4S-03: Áp dụng cấu hình chất lượng đồ họa & Ticker an toàn, không giật frame
   */
  public applyGraphicsQualityConfig(config: GraphicsQualityConfig): void {
    if (!this.app) return;
    const q = config.qualityLevel ?? config.qualityPreset ?? (config.reducedEffects ? 'thap' : 'auto');
    const effectiveQ = q === 'auto' ? adaptiveQuality.getAutoEffectiveLevel() : q;
    const profile = QUALITY_PROFILES[effectiveQ as keyof typeof QUALITY_PROFILES] || QUALITY_PROFILES.cao;

    if (this.app.renderer) {
      const nextRes = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, profile.maxDpr);
      if (this.app.renderer.resolution !== nextRes) {
        this.app.renderer.resolution = nextRes;
        this.app.renderer.resize(this.app.screen.width, this.app.screen.height);
      }
    }

    if (config.maxFps !== undefined) {
      this.app.ticker.maxFPS = Number(config.maxFps);
    }
  }

  public updateSeasonTheme(themeId: SeasonThemeId): void {
    const sky = this.skyGradientGfx as (Graphics & SeasonUpdatable) | null;
    if (sky && typeof sky.updateSeason === 'function') {
      sky.updateSeason(themeId);
    }
    const sun = this.sunBundle as (AnimatedSunBundle & SeasonUpdatable) | null;
    if (sun && typeof sun.updateSeason === 'function') {
      sun.updateSeason(themeId);
    }
    const leftBranch = this.fgBranchLeft as (Container & SeasonUpdatable) | null;
    if (leftBranch && typeof leftBranch.updateSeason === 'function') {
      leftBranch.updateSeason(themeId);
    }
    const rightBranch = this.fgBranchRight as (Container & SeasonUpdatable) | null;
    if (rightBranch && typeof rightBranch.updateSeason === 'function') {
      rightBranch.updateSeason(themeId);
    }
    if (this.seasonalSidewalkCtrl) {
      this.seasonalSidewalkCtrl.updateSeason(themeId);
    }
    for (const rawProp of this.propsList) {
      const p = rawProp as Container & SeasonUpdatable;
      if (typeof p.redrawCanopy === 'function') {
        p.redrawCanopy(themeId);
      }
      if (typeof p.updateSeason === 'function') {
        p.updateSeason(themeId);
      }
    }
    const neuCtrl = this.neuController as (NEUBackdropController & {
      backdropRegistry?: {
        getTrees?: () => Array<{ container?: Container & SeasonUpdatable }>;
        getBenches?: () => Array<Container & SeasonUpdatable>;
      };
    }) | null;
    if (neuCtrl?.backdropRegistry?.getTrees) {
      const regTrees = neuCtrl.backdropRegistry.getTrees();
      for (const t of regTrees) {
        if (typeof t.container?.redrawCanopy === 'function') {
          t.container.redrawCanopy(themeId);
        }
      }
    }
    if (neuCtrl?.backdropRegistry?.getBenches) {
      const regBenches = neuCtrl.backdropRegistry.getBenches();
      for (const b of regBenches) {
        if (typeof b?.updateSeason === 'function') {
          b.updateSeason(themeId);
        }
      }
    }
    if (this.neuController && typeof this.neuController.updateSeason === 'function') {
      this.neuController.updateSeason(themeId);
    }
  }

  /**
   * Dựng cảnh nền: Mặt trời, mây, nhà xa, tiệm phố, vỉa hè, đồ vật
   */
  public buildWorld(): void {
    const width = this.app?.screen?.width ?? 1200;
    const height = this.app?.screen?.height ?? 800;
    // Mở rộng khu đi bộ sâu chiếm 55-60% chiều cao màn hình phía dưới (hạ thấp trục nền 40-55px)
    const plazaTopY = Math.max(225, Math.round(height * 0.455));
    const groundY = plazaTopY + 80;

    // 1. SKY LAYER (BẦU TRỜI TONE HỒNG & MẶT TRỜI HOẠT HÌNH - MỤC 3.2)
    this.clouds = [];
    if (this.sunBundle) {
      this.sunBundle.destroy();
      this.sunBundle = null;
    }
    clearContainer(this.skyLayer);

    // 1.1 Bầu trời gradient 4 mùa siêu rộng (4Z-03)
    const activeSeason = SeasonThemeManager.getSeason();
    const pinkSky = createPinkSkyGradient(width, height, plazaTopY, activeSeason);
    this.skyGradientGfx = pinkSky;
    this.skyLayer.addChild(pinkSky);

    // 1.2 Mặt trời hoạt hình nhấp nhô & tia sáng tỏa nắng theo mùa (4Z-03)
    this.sunBundle = createAnimatedSun(width * 0.82, 85, activeSeason);
    this.skyLayer.addChild(this.sunBundle.container);

    // 1.3 Đám mây trôi bồng bềnh êm ả
    const cloudConfigs = [
      { x: width * 0.12, y: 65, scale: 0.95, speed: 0.25 },
      { x: width * 0.38, y: 105, scale: 0.8, speed: 0.18 },
      { x: width * 0.65, y: 52, scale: 1.15, speed: 0.32 },
      { x: width * 0.92, y: 118, scale: 0.85, speed: 0.22 },
    ];
    for (const cfg of cloudConfigs) {
      const c = createCloud(cfg.scale);
      c.x = cfg.x;
      c.y = cfg.y;
      this.skyLayer.addChild(c);
      this.clouds.push({ container: c, speed: cfg.speed });
    }

    // 1.4 Đàn chim xa bay lượn
    this.birdsGraphics = new Graphics();
    this.skyLayer.addChild(this.birdsGraphics);

    // 1.5 Lớp phủ màu hồng ấm điện ảnh toàn cảnh (Color Grade ấm hồng)
    clearContainer(this.colorGradeLayer);
    const colorGrade = createWarmPinkColorGrade(width, height);
    this.colorGradeLayer.addChild(colorGrade);

    // 2. DỰNG CÁC LỚP BỐI CẢNH (Hỗ trợ chuyển đổi giữa 'neu' và 'street')
    if (this.neuController) {
      this.neuController.destroy();
      this.neuController = null;
    }

    const preservedForeground = new Set<Container>([this.sakuraPetals.container]);
    clearContainer(this.farHousesLayer);
    clearContainer(this.nearShopsLayer);
    clearContainer(this.roadLayer);
    clearContainer(this.streetLayer);
    clearContainer(this.foregroundLayer, preservedForeground);

    // Cache tĩnh các lớp nền thành RenderGroup tối ưu batching và culling (Mục 5.3)
    this.farHousesLayer.isRenderGroup = true;
    this.nearShopsLayer.isRenderGroup = true;
    this.nearShopsLayer.sortableChildren = true;
    this.roadLayer.isRenderGroup = true;
    this.streetLayer.isRenderGroup = true;
    this.foregroundLayer.isRenderGroup = true;
    this.farHousesLayer.cullable = true;
    this.nearShopsLayer.cullable = true;
    this.roadLayer.cullable = true;
    this.streetLayer.cullable = true;
    this.foregroundLayer.cullable = true;

    // 4. STREET & PROMENADE LAYER (Khu vỉa hè + đại lộ đi bộ sâu 55-60%)
    const streetG = new Graphics();
    const mainStroke = { width: 3, color: WORLD_COLORS.strokePlum };

    const plazaSpan = height - plazaTopY;
    const promenadeH = Math.round(plazaSpan * 0.38);

    // Phần 1: Vỉa hè đi bộ trước dãy tiệm / cổng trường (Promenade)
    streetG
      .roundRect(-20, plazaTopY, width + 40, promenadeH, 8)
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(mainStroke);

    // Lát đá hoa văn pastel nhẹ nhàng
    const tileW = 55;
    for (let x = 0; x < width + 50; x += tileW) {
      streetG.moveTo(x, plazaTopY).lineTo(x, plazaTopY + promenadeH).stroke({ width: 1.5, color: 0xead9cf });
    }
    streetG.moveTo(0, plazaTopY + promenadeH / 2).lineTo(width, plazaTopY + promenadeH / 2).stroke({ width: 1.5, color: 0xead9cf });

    // Gờ đá mận phân cách vỉa hè & đại lộ quảng trường (Curb)
    streetG.roundRect(-20, plazaTopY + promenadeH - 4, width + 40, 10, 3)
      .fill(WORLD_COLORS.strokePlum);

    // Phần 2: Đại lộ quảng trường đi bộ thênh thang (Boulevard / Plaza)
    streetG
      .rect(-20, plazaTopY + promenadeH + 6, width + 40, height - (plazaTopY + promenadeH) + 20)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(mainStroke);

    // Vạch hoa văn trang trí chỉ dẫn người đi bộ
    for (let x = 40; x < width; x += 140) {
      streetG.roundRect(x, plazaTopY + promenadeH + 24, 70, 8, 4).fill({ color: WORLD_COLORS.bgCream, alpha: 0.8 });
    }

    this.streetLayer.addChild(streetG);

    // Xóa các prop cũ khỏi container nhân vật và Actor Registry
    for (const a of this.actors.getByKind('prop')) {
      this.actors.unregister(a.id);
    }
    for (const a of this.actors.getByKind('creature')) {
      this.actors.unregister(a.id);
    }
    for (const a of this.actors.getByKind('npc')) {
      if (a.id.startsWith('npc-student-')) {
        this.actors.unregister(a.id);
      }
    }

    for (const prop of this.propsList) {
      if (prop.parent) {
        prop.parent.removeChild(prop);
      }
      if (prop === this.dogProp) {
        this.dogProp = null;
        this.dogActor = null;
      }
      if (!prop.destroyed) {
        prop.destroy({ children: true });
      }
    }
    this.propsList = [];

    const assignEntity = (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet: boolean = false) => {
      const ent = c as unknown as GroundEntityContainer;
      ent.getFootY = getFootY;
      ent.entityType = type;
      ent.isPet = isPet;
      return c;
    };

    // Đăng ký các tầng lớp hiển thị với backdropRegistry cho hiệu ứng Parallax shake
    backdropRegistry.setLayers({
      skyLayer: this.skyLayer,
      farHousesLayer: this.farHousesLayer,
      nearShopsLayer: this.nearShopsLayer,
      streetLayer: this.streetLayer,
    });

    if (this.backdropTheme === 'neu') {
      // --- BỐI CẢNH 1: TRƯỜNG ĐẠI HỌC KINH TẾ QUỐC DÂN (NEU) ---
      // Chú chó nhỏ lon ton (dựng chuẩn vector bằng buildCreature)
      const dogActor = buildCreature('dog', 0);
      dogActor.id = 'creature-dog';
      dogActor.root.scale.set(0.95);
      dogActor.x = width * 0.58;
      dogActor.y = height - 52;
      dogActor.root.x = dogActor.x;
      dogActor.root.y = dogActor.y;
      assignEntity(dogActor.root, () => dogActor.getFootY(), 'pet', true);
      this.dogActor = dogActor;
      this.dogProp = dogActor.root;
      this.dogDirection = 1;
      this.actors.register(dogActor);

      const neuResult = buildNEUBackdropLayers(
        width,
        height,
        plazaTopY,
        promenadeH,
        assignEntity,
        this.dogProp,
        stage?.visibleRect
      );

      this.farHousesLayer.addChild(neuResult.skyline);
      for (const landmark of neuResult.nearLandmarks) {
        this.nearShopsLayer.addChild(landmark);
      }
      // 4K-05: Hàng cây anh đào vỉa hè phía gần (propsLayer) nằm TRÊN Layer xe buýt, gắn vào streetLayer
      if (neuResult.propsLayer) {
        this.streetLayer.addChild(neuResult.propsLayer);
      }
      this.propsList = neuResult.props;
      this.neuController = neuResult.controller;

      // 3. LÒNG ĐƯỜNG: Dải đường nhựa và xe buýt chạy ngang (nằm sau vỉa hè, cột, cây, người)
      const roadG = new Graphics();
      const roadY = plazaTopY - 36;
      const roadH = 40;
      roadG.rect(-20, roadY, width + 40, roadH).fill(0xd0c4ba);
      for (let rx = 10; rx < width + 30; rx += 60) {
        roadG.rect(rx, roadY + roadH * 0.5 - 2, 28, 4).fill({ color: 0xffffff, alpha: 0.7 });
      }
      // 4L-04: Hàng cây bên kia đường nằm DƯỚI mặt đường nhựa roadG và DƯỚI xe buýt chạy ngang
      if (neuResult.farSidewalkTreesLayer) {
        this.roadLayer.addChild(neuResult.farSidewalkTreesLayer);
      }
      this.roadLayer.addChild(roadG);

      // 4K-02: Khối biểu tượng chữ ký TOKT NEU ở chính giữa background
      if (neuResult.toktMonument) {
        this.toktMonument = neuResult.toktMonument;
        this.roadLayer.addChild(neuResult.toktMonument.root);
        const isTokt = Boolean(store.getState()?.config?.toktMode);
        this.toktMonument.root.visible = isTokt;
      }

      if (neuResult.controller.bus) {
        this.roadLayer.addChild(neuResult.controller.bus);
        const busActor = new PropActor({
          id: 'prop-bus',
          name: 'Xe buýt 207 NEU',
          root: neuResult.controller.bus,
        });
        this.actors.register(busActor);
      }

      // XÓA TRIỆT ĐỂ NPC MỒ CÔI: Loại bỏ hoàn toàn thực thể người đứng lẻ loi trong props
      const cleanedProps: Container[] = [];
      let propCounter = 0;
      for (let idx = 0; idx < neuResult.props.length; idx++) {
        const p = neuResult.props[idx]!;
        if (p === this.dogProp) {
          cleanedProps.push(p);
          continue;
        }

        const isStudent = (neuResult.controller.studentSprites || []).some(
          (st) => st.container === p
        );

        if (isStudent) {
          // Tiêu hủy thực thể người lẻ loi, không đăng ký vào Actor Registry và không thêm vào cảnh
          if (p.parent) p.parent.removeChild(p);
          if (!p.destroyed) p.destroy({ children: true });
          continue;
        }

        cleanedProps.push(p);
        const ent = p as unknown as GroundEntityContainer;
        const footYFn = ent.getFootY ? () => ent.getFootY!() : undefined;
        const propId = p.label || `prop-neu-${propCounter}`;
        const propName = p.label || (propCounter === 0 ? 'Ghế đá NEU 1' : propCounter === 1 ? 'Ghế đá NEU 2' : 'Xe đẩy bánh mì que');
        const propActor = new PropActor({
          id: propId,
          name: propName,
          root: p,
          getFootY: footYFn,
        });
        this.actors.register(propActor);
        propCounter++;
      }

      this.propsList = cleanedProps;
      // Dọn dẹp mảng studentSprites trong controller để không update ngầm
      neuResult.controller.studentSprites = [];
    } else {
      // --- BỐI CẢNH 2: PHỐ CHUNG (CLASSIC GENERAL STREET) ---
      const farG = new Graphics();
      const farStroke = { width: 1.5, color: WORLD_COLORS.strokePlum };
      const houseW = 100;
      const numFarHouses = Math.ceil(width / houseW) + 2;

      for (let i = 0; i < numFarHouses; i++) {
        const hX = (i - 1) * houseW;
        const hHeight = 80 + ((i * 47) % 60);
        const hColor = i % 2 === 0 ? 0xf5e8dd : 0xf2dfd7;

        farG.roundRect(hX, plazaTopY - 110 - hHeight, houseW - 12, hHeight + 40, 6)
          .fill(hColor)
          .stroke(farStroke);

        if (i % 3 === 0) {
          farG.poly([
            hX - 4,
            plazaTopY - 110 - hHeight,
            hX + (houseW - 12) / 2,
            plazaTopY - 110 - hHeight - 24,
            hX + houseW - 8,
            plazaTopY - 110 - hHeight,
          ])
            .fill(0xe8d0c5)
            .stroke(farStroke);
        }
      }
      this.farHousesLayer.addChild(farG);
      this.farHousesLayer.alpha = 0.85;

      const shopThemes: ('bakery' | 'cafe' | 'flowers')[] = ['cafe', 'bakery', 'flowers'];
      const shopInterval = Math.max(340, width / 3.5);

      for (let i = 0; i < 4; i++) {
        const shopX = 60 + i * shopInterval;
        if (shopX < width + 100) {
          const theme = shopThemes[i % shopThemes.length]!;
          const shop = createShopBuilding(theme, 200, 160);
          shop.x = shopX;
          shop.y = plazaTopY - 145;
          this.nearShopsLayer.addChild(shop);

          if (theme === 'bakery') {
            const cat = createSleepingCat(0.9);
            cat.x = shopX + 160;
            cat.y = plazaTopY - 125;
            this.nearShopsLayer.addChild(cat);
          }
        }
      }

      // Tầng 1: Sát mép tiệm phố (xa) — Hoa anh đào bồng bềnh
      const currentSeason = SeasonThemeManager.getSeason();
      const tree1 = createCherryBlossomTree(1.05, 'medium', currentSeason, 0);
      tree1.x = 40;
      tree1.y = plazaTopY + 12;
      assignEntity(tree1, () => tree1.y + 85 * 1.05, 'prop');

      const tree2 = createCherryBlossomTree(1.02, 'young', currentSeason, 1);
      tree2.x = width - 65;
      tree2.y = plazaTopY + 15;
      assignEntity(tree2, () => tree2.y + 85 * 1.02, 'prop');

      const sign = createStreetSign(0.95);
      sign.x = width * 0.16;
      sign.y = plazaTopY + 28;
      assignEntity(sign, () => sign.y + 20 * 0.95, 'prop');

      const trash1 = createTrashCan(0.95);
      trash1.x = width * 0.50;
      trash1.y = plazaTopY + 32;
      assignEntity(trash1, () => trash1.y + 16 * 0.95, 'prop');

      // Tầng 2: Giữa quảng trường (gờ vỉa hè)
      const lamp1 = createLampPost(1.0);
      lamp1.x = width * 0.28;
      lamp1.y = plazaTopY + promenadeH - 12;
      assignEntity(lamp1, () => lamp1.y + 34 * 1.0, 'prop');

      const bicycle = createBicycle(1.0);
      bicycle.x = width * 0.28 + 36;
      bicycle.y = plazaTopY + promenadeH - 8;
      assignEntity(bicycle, () => bicycle.y + 14 * 1.0, 'prop');

      const lamp2 = createLampPost(1.0);
      lamp2.x = width * 0.74;
      lamp2.y = plazaTopY + promenadeH - 10;
      assignEntity(lamp2, () => lamp2.y + 34 * 1.0, 'prop');

      // Tầng 3: Cận cảnh phía trước (gần camera, to hơn)
      const lamp3 = createLampPost(1.15);
      lamp3.x = width * 0.54;
      lamp3.y = height - 95;
      assignEntity(lamp3, () => lamp3.y + 34 * 1.15, 'prop');

      const trash2 = createTrashCan(1.1);
      trash2.x = width * 0.88;
      trash2.y = height - 85;
      assignEntity(trash2, () => trash2.y + 16 * 1.1, 'prop');

      // Chú chó nhỏ lon ton (dựng chuẩn vector bằng buildCreature)
      const dogActor = buildCreature('dog', 0);
      dogActor.id = 'creature-dog';
      dogActor.root.scale.set(0.95);
      dogActor.x = width * 0.58;
      dogActor.y = height - 52;
      dogActor.root.x = dogActor.x;
      dogActor.root.y = dogActor.y;
      assignEntity(dogActor.root, () => dogActor.getFootY(), 'pet', true);
      this.dogActor = dogActor;
      this.dogProp = dogActor.root;
      this.dogDirection = 1;
      this.actors.register(dogActor);

      const cherryTree = createCherryBlossomTree(1.05, 'bloom', currentSeason, 2);
      cherryTree.x = width * 0.42;
      cherryTree.y = plazaTopY + 16;
      assignEntity(cherryTree, () => cherryTree.y + 85 * 1.05, 'prop');

      this.propsList = [tree1, tree2, cherryTree, sign, trash1, lamp1, bicycle, lamp2, lamp3, trash2, this.dogProp];

      // Đăng ký toàn bộ props phố chung vào Actor Registry
      const streetPropsDef = [
        { id: 'prop-tree-1', name: 'Cây phố 1', root: tree1, getFootY: () => tree1.y + 85 * 1.05 },
        { id: 'prop-tree-2', name: 'Cây phố 2', root: tree2, getFootY: () => tree2.y + 85 * 1.02 },
        { id: 'prop-tree-cherry', name: 'Cây anh đào phố', root: cherryTree, getFootY: () => cherryTree.y + 85 * 1.05 },
        { id: 'prop-sign', name: 'Biển chỉ dẫn phố', root: sign, getFootY: () => sign.y + 20 * 0.95 },
        { id: 'prop-trash-1', name: 'Thùng rác 1', root: trash1, getFootY: () => trash1.y + 16 * 0.95 },
        { id: 'prop-lamp-1', name: 'Cột đèn 1', root: lamp1, getFootY: () => lamp1.y + 34 * 1.0 },
        { id: 'prop-bicycle', name: 'Xe đạp phố', root: bicycle, getFootY: () => bicycle.y + 14 * 1.0 },
        { id: 'prop-lamp-2', name: 'Cột đèn 2', root: lamp2, getFootY: () => lamp2.y + 34 * 1.0 },
        { id: 'prop-lamp-3', name: 'Cột đèn 3', root: lamp3, getFootY: () => lamp3.y + 34 * 1.15 },
        { id: 'prop-trash-2', name: 'Thùng rác 2', root: trash2, getFootY: () => trash2.y + 16 * 1.1 },
      ];
      for (const def of streetPropsDef) {
        this.actors.register(new PropActor(def));
      }

      // Đăng ký cây và đèn phố chung với backdropRegistry
      backdropRegistry.registerTree({ container: tree1, baseX: tree1.x, baseY: tree1.y, baseRotation: 0, kind: 'regular', flexibility: 1.0 });
      backdropRegistry.registerTree({ container: tree2, baseX: tree2.x, baseY: tree2.y, baseRotation: 0, kind: 'regular', flexibility: 1.0 });
      backdropRegistry.registerTree({ container: cherryTree, baseX: cherryTree.x, baseY: cherryTree.y, baseRotation: 0, kind: 'cherry', flexibility: 1.2 });
      backdropRegistry.registerLamp(lamp1);
      backdropRegistry.registerLamp(lamp2);
      backdropRegistry.registerLamp(lamp3);
    }

    for (const p of this.propsList) {
      if (p.parent) continue; // 4J-01: Không reparent các prop thuộc farSidewalkTreesLayer hoặc layer nền
      this.crowdManager.charactersContainer.addChild(p);
    }

    // Cập nhật tọa độ khu đi bộ cho CrowdManager (truyền cả height)
    this.crowdManager.resize(groundY, width, height);
    assertOnlySpawnedHumans(this.crowdManager);

    // 5. TIỀN CẢNH (FOREGROUND LAYER — MỤC 3.3): Cành hoa anh đào rủ 2 góc & Cánh hoa rơi
    clearContainer(this.foregroundLayer, new Set<Container>([this.sakuraPetals.container]));

    // 5.1 Cánh hoa anh đào rơi bồng bềnh liên tục
    this.foregroundLayer.addChild(this.sakuraPetals.container);

    // 5.2 Cành cây tiền cảnh ở 2 góc ngoài (không che nhân vật trung tâm, đồng bộ 4 mùa)
    const baseScale = Math.min(1.0, Math.max(0.75, width / 1150));
    this.fgBranchLeft = createCherryBlossomBranch(baseScale * 1.12, false, activeSeason);
    this.fgBranchLeft.position.set(0, 18);
    this.foregroundLayer.addChild(this.fgBranchLeft);

    this.fgBranchRight = createCherryBlossomBranch(baseScale * 1.12, true, activeSeason);
    this.fgBranchRight.position.set(width, 18);
    this.foregroundLayer.addChild(this.fgBranchRight);

    // 6. ĐÀN CHIM BỒ CÂU VÀ GÀ ĐẶC TRƯNG NEU (MỤC 3.4)
    if (this.faunaController) {
      this.faunaController.destroy();
      this.faunaController = null;
    }
    if (this.seasonalSidewalkCtrl) {
      this.seasonalSidewalkCtrl.destroy();
      this.seasonalSidewalkCtrl = null;
    }
    this.faunaController = new NEUFaunaController(
      this.actors,
      assignEntity,
      this.crowdManager.charactersContainer,
      width,
      plazaTopY
    );

    // 7. ĐẠO CỤ 4 MÙA TRÊN VỈA HÈ (4Z-04: Người tuyết NPC, đống lá rụng, ô dù giải khát hè)
    this.seasonalSidewalkCtrl = new SeasonalSidewalkController(
      this.crowdManager.charactersContainer,
      width,
      plazaTopY,
      promenadeH,
      assignEntity
    );
  }

  private logicAccumulator = 0;
  private isInsideStepFrame = false;
  public static readonly FIXED_LOGIC_STEP = 0.5; // Bước logic cố định 120Hz (base 60fps = 0.5)

  /**
   * Tách logic 120Hz khỏi render qua time accumulator (Mục 5.1 & AUDIT-41)
   * Chạy bước logic cố định 120Hz mượt mà độc lập với tần số quét của màn hình,
   * sau đó chỉ thực hiện vẽ nặng (birdsGraphics, 80 cánh hoa) đúng 1 lần mỗi render frame.
   */
  public stepFrame(rawDelta: number): void {
    const FIXED_STEP = WorldScene.FIXED_LOGIC_STEP;
    const clampedDelta = Math.min(rawDelta, 3.0); // Ngăn ngừa spiral of death khi lag đột ngột
    this.logicAccumulator += clampedDelta;

    let subSteps = 0;
    this.isInsideStepFrame = true;
    try {
      while (this.logicAccumulator >= FIXED_STEP && subSteps < 6) {
        this.update(FIXED_STEP);
        this.logicAccumulator -= FIXED_STEP;
        subSteps++;
      }
    } finally {
      this.isInsideStepFrame = false;
    }

    if (this.logicAccumulator > FIXED_STEP) {
      this.logicAccumulator = 0;
    }

    if (subSteps > 0) {
      this.renderFrameVisuals();
    }
  }

  /**
   * AUDIT-41: Vẽ các phần tử đồ họa nặng (đàn chim trời, 80 cánh hoa rơi) đúng 1 lần mỗi render frame
   */
  private renderFrameVisuals(): void {
    if (!this.app) return;
    const width = this.app.screen.width;
    this.sakuraPetals.render();
    this.renderBirds(width);
  }

  private renderBirds(width: number): void {
    if (!this.birdsGraphics) return;
    this.birdsGraphics.clear();
    const bx = ((this.birdPhase * 30) % (width + 200)) - 100;
    const by = 80 + Math.sin(this.birdPhase) * 15;

    const drawBird = (x: number, y: number) => {
      this.birdsGraphics!
        .moveTo(x - 8, y)
        .quadraticCurveTo(x - 4, y - 6, x, y)
        .quadraticCurveTo(x + 4, y - 6, x + 8, y)
        .stroke({ width: 2, color: WORLD_COLORS.strokePlum });
    };

    drawBird(bx, by);
    drawBird(bx - 22, by + 12);
    drawBird(bx + 18, by + 8);
  }

  /**
   * Cập nhật chuyển động từng frame (bước logic cố định)
   */
  public update(delta: number): void {
    if (!this.app) return;
    // 4U-02: Kẹp delta tối đa 2.5 để chống dịch chuyển tức thời khi unthrottle tab
    delta = Number.isFinite(delta) ? Math.min(Math.max(0.01, delta), 2.5) : 1.0;
    const width = this.app.screen.width;
    const height = this.app.screen.height;
    const groundY = Math.max(320, height * 0.60);

    const activeEffects = (backdrop as BackdropControllerImpl).getActiveEffects();
    const isDim = activeEffects.has('dim') || activeEffects.has('blackout');
    const dimIntensity = activeEffects.get('dim')?.intensity ?? (activeEffects.has('blackout') ? 0.95 : 0);
    const tintColor = activeEffects.get('tint')?.color;
    const isReduced = Boolean(store.getState()?.config?.reducedEffects);

    // 0. Cập nhật mặt trời nhấp nhô & tia sáng tỏa nắng (phối hợp với backdrop effects)
    if (this.sunBundle) {
      this.sunBundle.update(delta, isReduced, { isDim, dimIntensity, tintColor });
    }

    // 4L-10: Khi background tối đi (dim/blackout), toàn bộ đạo cụ vỉa hè (propsList) cũng tối đồng bộ 100%
    if (isDim) {
      const dimAlpha = Math.max(0.35, 1.0 - dimIntensity * 0.65);
      for (const p of this.propsList) {
        p.alpha = dimAlpha;
      }
    } else {
      for (const p of this.propsList) {
        p.alpha = 1.0;
      }
    }

    // 1. Cập nhật mây trôi (gia tốc nhẹ nhàng khi có gió từ backdrop.setEffect('wind'))
    const windOpt = activeEffects.get('wind');
    const windFactor = windOpt ? (1 + (windOpt.intensity ?? 1.0) * 2.2) : 1;
    for (const cloud of this.clouds) {
      cloud.container.x += cloud.speed * delta * windFactor;
      if (cloud.container.x > width + 100) {
        cloud.container.x = -100;
      }
    }

    // 1b. Cập nhật cánh hoa anh đào rơi nhẹ & lay theo gió (Mục 3.3 & 5.2 & AUDIT-41)
    const windIntensity = windOpt ? (windOpt.intensity ?? 1.0) : 0;
    const configQ = store.getState()?.config?.qualityLevel ?? 'auto';
    const currentQ = configQ === 'auto' ? adaptiveQuality.getAutoEffectiveLevel() : configQ;
    const activeProfile = QUALITY_PROFILES[currentQ as keyof typeof QUALITY_PROFILES] || QUALITY_PROFILES.cao;
    if (this.isInsideStepFrame) {
      this.sakuraPetals.stepPhysics(delta, width, height, windIntensity, isReduced, activeProfile.sakuraPetalsCount);
    } else {
      this.sakuraPetals.update(delta, width, height, windIntensity, isReduced, activeProfile.sakuraPetalsCount);
    }

    // 1c. Cập nhật đung đưa 2 cành cây góc màn hình theo gió (4Z-03)
    this.branchSwayTime += 0.016 * delta;
    const branchSway = Math.sin(this.branchSwayTime * 1.4) * 0.035;
    if (this.fgBranchLeft) {
      this.fgBranchLeft.rotation = branchSway;
    }
    if (this.fgBranchRight) {
      this.fgBranchRight.rotation = -branchSway;
    }

    // 1d. Cập nhật đạo cụ 4 mùa trên vỉa hè (4Z-04: Người tuyết NPC vẫy tay, tung lá rụng thu, bướm xuân)
    if (this.seasonalSidewalkCtrl) {
      this.seasonalSidewalkCtrl.update(this.branchSwayTime, this.crowdManager.sprites);
    }

    // 2. Cập nhật chim lượn (AUDIT-41: chỉ vẽ 1 lần mỗi render frame khi chạy qua stepFrame)
    this.birdPhase += 0.04 * delta;
    if (!this.isInsideStepFrame) {
      this.renderBirds(width);
    }

    // 3. Cập nhật chú chó lon ton trên làn riêng sát vỉa hè
    if (this.dogActor) {
      this.dogActor.playWalk(delta);
      this.dogActor.x += this.dogDirection * 0.75 * delta;
      // Chú chó vẽ đầu bên trái, nên scale.x âm khi đi sang phải để đầu quay sang phải
      this.dogActor.root.scale.x = -this.dogDirection * 0.95;
      // Nhún nhảy chân sáo khi đi
      this.dogActor.y = groundY + 48 + Math.sin(performance.now() * 0.008) * 1.8;
      this.dogActor.root.x = this.dogActor.x;
      this.dogActor.root.y = this.dogActor.y;
      if (this.dogActor.x > width * 0.88) {
        this.dogDirection = -1;
      } else if (this.dogActor.x < width * 0.12) {
        this.dogDirection = 1;
      }
    } else if (this.dogProp) {
      this.dogProp.x += this.dogDirection * 0.75 * delta;
      this.dogProp.scale.x = -this.dogDirection * 0.95;
      this.dogProp.y = groundY + 48 + Math.sin(performance.now() * 0.008) * 1.8;
      if (this.dogProp.x > width * 0.88) {
        this.dogDirection = -1;
      } else if (this.dogProp.x < width * 0.12) {
        this.dogDirection = 1;
      }
    }

    // 3b. Cập nhật đàn chim bồ câu và đàn gà NEU quanh gốc cây (Mục 3.4 & 4Z-12)
    if (this.faunaController) {
      this.faunaController.update(delta, width, isReduced, this.crowdManager.sprites);
    }

    // 4. Cập nhật đám đông (bước đi, bobbing, Y-sorting đường chân)
    this.crowdManager.update(delta, width);

    // 5. Kiểm tra bất biến cảnh (dev) & kích hoạt cảnh báo nếu phát hiện bất thường
    // Tối ưu hóa: kiểm tra định kỳ mỗi 30 frame (~2 lần/giây) ở dev, loại trừ khỏi production
    const isDev = import.meta.env
      ? import.meta.env.DEV
      : typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production';
    if (isDev) {
      this.invariantFrameCounter++;
      if (this.invariantFrameCounter % 30 === 0 || this.currentViolations.length > 0) {
        const violations = this.crowdManager.checkSceneInvariants();
        this.currentViolations = violations;
        if (violations.length > 0) {
          this.handleSceneViolations(violations);
        } else {
          this.clearSceneViolations();
        }
      }
    }

    // 6. Cập nhật debug overlay hiển thị đường chân & Z-order & Bất thường
    this.updateDebugOverlay();

    // 7. Cập nhật camera shake nhẹ (nếu có)
    if (this.shakeTimer > 0) {
      this.shakeTimer -= delta * 16.6;
      if (this.shakeTimer <= 0) {
        this.app.stage.position.set(0, 0);
      } else {
        const decay = this.shakeTimer / this.shakeDuration;
        const currentAmp = this.shakeIntensity * decay;
        this.app.stage.position.set(
          (Math.random() - 0.5) * currentAmp * 2,
          (Math.random() - 0.5) * currentAmp * 2
        );
      }
    }

    // 7. Cập nhật hoạt cảnh NEU (xe buýt, gợn sóng hồ A2) nếu đang ở bối cảnh NEU
    if (this.backdropTheme === 'neu' && this.neuController) {
      this.neuController.update(delta, width);
    }

    // 7b. Cập nhật đài biểu tượng TOKT nếu đang ở chế độ toktMode
    if (this.toktMonument) {
      const isTokt = Boolean(store.getState()?.config?.toktMode);
      this.toktMonument.root.visible = isTokt;
      if (isTokt) {
        this.toktMonument.update(delta);
      }
    }

    // 8. Cập nhật vị trí bóng thoại SpeechManager cho mọi diễn viên (người, thú cưng, props)
    this.speech.update(delta);

    // 9. Cập nhật hiệu ứng nền toàn cảnh (Backdrop effects: shake, dim, blackout, flicker, wind, tint, lightRays, glow, waterLevel)
    (backdrop as BackdropControllerImpl).update(delta, width, height);
  }

  /**
   * Xử lý khi phát hiện bất thường cảnh:
   * - Ghi log chi tiết kèm id và mô tả
   * - Chụp ảnh snapshot nếu có thể
   * - Hiển thị trong overlay debug "Bất thường"
   */
  private handleSceneViolations(violations: SceneInvariantViolation[]): void {
    const now = performance.now();
    // Giảm tần suất ghi console (1.5s/lần) để tránh tràn log ở 60fps
    if (now - this.lastViolationLogTime > 1500) {
      this.lastViolationLogTime = now;
      for (const v of violations) {
        console.warn(`[BẤT THƯỜNG CẢNH] [${v.type}] ID: ${v.spriteId} - ${v.details}`);
      }
    }

    // Cập nhật DOM overlay "Bất thường" nếu đang chạy trên trình duyệt
    if (this.container) {
      let overlay = this.anomalyOverlayElement;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'scene-anomaly-overlay';
        overlay.className = 'scene-anomaly-overlay';
        overlay.style.cssText = `
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: ${DOM_Z_INDEX.DEBUG_INSPECTOR_MODAL};
          background: rgba(220, 38, 38, 0.92);
          color: #ffffff;
          padding: 8px 14px;
          border-radius: 8px;
          font-family: monospace;
          font-size: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
          pointer-events: none;
          max-width: 480px;
        `;
        this.container.appendChild(overlay);
        this.anomalyOverlayElement = overlay;
      }
      overlay.style.display = 'block';
      overlay.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 4px;">⚠️ PHÁT HIỆN BẤT THƯỜNG CẢNH (${violations.length})</div>
        <ul style="margin: 0; padding-left: 16px;">
          ${violations.slice(0, 4).map((v) => `<li>[${v.type}] ${v.spriteId}: ${v.details}</li>`).join('')}
          ${violations.length > 4 ? `<li>...và ${violations.length - 4} lỗi khác</li>` : ''}
        </ul>
      `;
    }
  }

  private clearSceneViolations(): void {
    if (this.anomalyOverlayElement) {
      this.anomalyOverlayElement.style.display = 'none';
    }
  }

  /**
   * 4V-09: Xóa bỏ debug Z-Order chân người & Track hướng đi (F2)
   */
  private updateDebugOverlay(): void {
    if (this.currentViolations.length === 0) {
      if (!this.isDebugLayerClean) {
        this.debugLayer.clear();
        this.isDebugLayerClean = true;
      }
      return;
    }

    this.debugLayer.clear();
    this.isDebugLayerClean = false;

    // Vẽ cảnh báo vi phạm bất thường (nếu có vi phạm)
    const violatedIds = new Set(this.currentViolations.map((v) => v.spriteId));
    for (const sprite of this.crowdManager.sprites) {
      if (violatedIds.has(sprite.id)) {
        const x = sprite.root.x;
        const y = sprite.root.y;
        this.debugLayer
          .rect(x - 30, y - 60, 60, 110)
          .stroke({ width: 2.5, color: 0xff1744 });
        this.debugLayer
          .roundRect(x - 45, y - 76, 90, 16, 4)
          .fill(0xd50000);
      }
    }
  }

  /**
   * Kích hoạt rung lắc camera hoạt hình có độ tắt dần tự nhiên
   */
  public shake(durationMs: number = 300, intensity: number = 4): void {
    if (!this.app) return;
    if (store.getState().config.reducedEffects) return;
    this.shakeDuration = durationMs;
    this.shakeTimer = durationMs;
    this.shakeIntensity = intensity;
  }

  /**
   * Nạp danh sách người chơi vào đám đông (tích hợp scenePresence và config)
   */
  public populateCrowd(
    persons: readonly Person[],
    fillerCount: number = 15,
    config?: Config
  ): void {
    const width = this.app?.screen?.width ?? 1200;
    const height = this.app?.screen?.height ?? 800;
    const plazaTopY = Math.max(180, Math.round(height * 0.40));
    const groundY = plazaTopY + 80;
    const effectiveConfig = config ?? store.getState()?.config;
    this.crowdManager.setupCrowd(persons, fillerCount, width, groundY, height, effectiveConfig);
    assertOnlySpawnedHumans(this.crowdManager);
  }

  /**
   * Phương thức resetAll(): chạy cuối mỗi lượt bốc
   * - Kiểm tra cảnh sạch sẽ
   * - Thu hồi toàn bộ bong bóng hoảng loạn, đưa mọi nhân vật về trạng thái đi bộ bình thường
   * - Tắt rung camera, xóa sạch ufoLayer
   * - Khôi phục sạch sẽ toàn bộ hiệu ứng nền
   * - Chỉ cho phép lượt sau khi cảnh hoàn toàn sạch sẽ
   */
  public resetAll(): { clean: boolean; violations: SceneInvariantViolation[] } {
    this.speech.clearAll();
    this.actors.resetAll();
    this.faunaController?.reset();
    this.toktMonument?.reset();
    const res = this.crowdManager.resetAll();
    backdrop.resetAllEffects();
    this.shakeTimer = 0;
    if (this.app) {
      this.app.stage.position.set(0, 0);
    }
    const preservedSpriteRoots = new Set<Container>();
    for (const sp of this.crowdManager.sprites) {
      if (sp.root) preservedSpriteRoots.add(sp.root);
      if (sp.bubble?.root) preservedSpriteRoots.add(sp.bubble.root);
    }
    clearContainer(this.ufoLayer, preservedSpriteRoots);
    clearContainer(this.capturedNameOverlayLayer, preservedSpriteRoots);
    this.clearAllWinnerNamePills();
    if (res.clean) {
      this.clearSceneViolations();
    }
    // Kiểm tra sức khỏe cảnh sau mỗi lượt (Mục 1.4)
    this.assertSceneHealth();
    return res;
  }

  /**
   * Phục hồi và dựng lại toàn bộ cảnh quan (Mục 1.4 & AUDIT-42)
   */
  public rebuildScene(): void {
    if (!this.app) return;

    this.app.stage.visible = true;
    this.app.stage.alpha = 1;
    this.app.stage.position.set(0, 0);
    this.app.stage.scale.set(1, 1);

    // AUDIT-42: Dọn sạch colorGradeLayer và topmostWinnerNameHUD khi rebuildScene
    clearContainer(this.colorGradeLayer);
    this.clearAllWinnerNamePills();
    clearContainer(this.topmostWinnerNameHUD);

    // Đảm bảo đủ các lớp trong stage theo đúng thứ tự manifest
    const requiredLayers: Container[] = [
      this.skyLayer,
      this.farHousesLayer,
      this.nearShopsLayer,
      this.roadLayer,
      this.streetLayer,
      (backdrop as BackdropControllerImpl).container,
      this.crowdManager.charactersContainer,
      this.crowdManager.bubblesContainer,
      this.foregroundLayer,
      this.colorGradeLayer,
      this.ufoLayer,
      this.debugLayer,
      this.speechLayer,
      this.capturedNameOverlayLayer,
      this.topmostWinnerNameHUD,
    ];

    for (const layer of requiredLayers) {
      if (layer.parent !== this.app.stage) {
        this.app.stage.addChild(layer);
      }
      layer.visible = true;
      layer.alpha = 1;
    }

    // Dựng lại nội dung nếu cần
    this.buildWorld();

    // Khôi phục crowdManager
    if (this.crowdManager) {
      this.crowdManager.charactersContainer.visible = true;
      this.crowdManager.charactersContainer.alpha = 1;
      this.crowdManager.bubblesContainer.visible = true;
      this.crowdManager.bubblesContainer.alpha = 1;

      for (const sprite of this.crowdManager.sprites) {
        if (sprite.root.parent !== this.crowdManager.charactersContainer) {
          this.crowdManager.charactersContainer.addChild(sprite.root);
        }
        if (sprite.bubble && sprite.bubble.root.parent !== this.crowdManager.bubblesContainer) {
          this.crowdManager.bubblesContainer.addChild(sprite.bubble.root);
        }
        sprite.root.visible = sprite.alive;
        sprite.root.alpha = 1;
        sprite.unlockPose();
      }
      this.crowdManager.resetAll();
    }

    backdrop.resetAllEffects();
    this.actors.resetAll();
    this.speech.clearAll();
    console.info('[WorldScene] Cảnh đã được phục hồi thành công!');
  }

  /**
   * KIỂM TRA SỨC KHỎE CẢNH (Mục 1.4):
   * Khẳng định:
   * - App & Stage hiển thị bình thường, alpha = 1, position = (0,0), scale = (1,1)
   * - Đủ 8 lớp hiển thị chuẩn theo thứ tự chiều sâu
   * - Lớp trời (skyLayer) và phố (streetLayer) có nội dung đồ họa
   * - Mọi sprite nhân vật hợp lệ đều được gắn vào charactersContainer, alpha = 1, visible = alive
   * - Nếu phát hiện bất thường -> Tự động phục hồi và dựng lại cảnh sạch sẽ!
   */
  public assertSceneHealth(): { healthy: boolean; issues: string[]; repaired: boolean } {
    const issues: string[] = [];
    let needRepair = false;

    if (!this.app) {
      return { healthy: true, issues: [], repaired: false }; // Mock test environment
    }

    // 1. Kiểm tra Stage
    if (!this.app.stage.visible) {
      issues.push('app.stage.visible is false');
      needRepair = true;
    }
    if (this.app.stage.alpha < 0.99) {
      issues.push(`app.stage.alpha is ${this.app.stage.alpha} (< 0.99)`);
      needRepair = true;
    }
    if (this.app.stage.position.x !== 0 || this.app.stage.position.y !== 0) {
      issues.push(`app.stage offset is (${this.app.stage.position.x}, ${this.app.stage.position.y})`);
      needRepair = true;
    }

    // 2. Kiểm tra các lớp hiển thị (Manifest 5 tầng)
    const requiredLayers: Array<{ name: string; container: Container }> = [
      { name: 'skyLayer', container: this.skyLayer },
      { name: 'farHousesLayer', container: this.farHousesLayer },
      { name: 'nearShopsLayer', container: this.nearShopsLayer },
      { name: 'roadLayer', container: this.roadLayer },
      { name: 'streetLayer', container: this.streetLayer },
      { name: 'backdropEffects', container: (backdrop as BackdropControllerImpl).container },
      { name: 'charactersContainer', container: this.crowdManager.charactersContainer },
      { name: 'bubblesContainer', container: this.crowdManager.bubblesContainer },
      { name: 'foregroundLayer', container: this.foregroundLayer },
      ...(this.colorGradeLayer?.parent ? [{ name: 'colorGradeLayer', container: this.colorGradeLayer }] : []),
      { name: 'ufoLayer', container: this.ufoLayer },
      ...(this.capturedNameOverlayLayer?.parent ? [{ name: 'capturedNameOverlayLayer', container: this.capturedNameOverlayLayer }] : []),
    ];

    for (const { name, container } of requiredLayers) {
      if (container.parent !== this.app.stage) {
        issues.push(`Lớp ${name} bị tách rời khỏi stage!`);
        needRepair = true;
      }
      if (!container.visible) {
        issues.push(`Lớp ${name} bị ẩn (visible = false)!`);
        needRepair = true;
      }
      const minExpectedAlpha =
        name === 'farHousesLayer' && this.backdropTheme === 'street' ? 0.8 : 0.99;
      if (container.alpha < minExpectedAlpha) {
        issues.push(`Lớp ${name} có alpha ${container.alpha} (< ${minExpectedAlpha})!`);
        needRepair = true;
      }
    }

    // 3. Kiểm tra nội dung đồ họa của backdrop
    if (this.skyLayer.children.length === 0) {
      issues.push('skyLayer không có nội dung đồ họa');
      needRepair = true;
    }
    if (this.streetLayer.children.length === 0) {
      issues.push('streetLayer không có nội dung đồ họa');
      needRepair = true;
    }

    // 4. Kiểm tra các sprite nhân vật
    if (this.crowdManager && this.crowdManager.sprites) {
      for (const sprite of this.crowdManager.sprites) {
        if (sprite.alive && sprite.root.parent !== this.crowdManager.charactersContainer) {
          issues.push(`Sprite "${sprite.name}" (${sprite.id}) bị mất khỏi charactersContainer!`);
          needRepair = true;
        }
        if (sprite.alive && !sprite.root.visible) {
          issues.push(`Sprite "${sprite.name}" (${sprite.id}) bị ẩn (visible = false)!`);
          needRepair = true;
        }
        if (sprite.alive && sprite.root.alpha < 0.5) {
          issues.push(`Sprite "${sprite.name}" (${sprite.id}) có alpha ${sprite.root.alpha} (< 0.5)!`);
          needRepair = true;
        }
      }
    }

    // Nếu phát hiện sự cố, tiến hành tự động sửa chữa & dựng lại cảnh
    if (needRepair) {
      console.warn('[WorldScene] Phát hiện sự cố sức khỏe cảnh, tiến hành phục hồi tự động:', issues);
      this.rebuildScene();
      return { healthy: false, issues, repaired: true };
    }

    return { healthy: true, issues: [], repaired: false };
  }

  /**
   * Kiểm tra bất biến cảnh hiện tại
   */
  public checkSceneInvariants(): SceneInvariantViolation[] {
    return this.crowdManager.checkSceneInvariants();
  }

  /**
   * Lấy danh sách các vi phạm cảnh báo bất thường hiện tại
   */
  public getAnomalies(): SceneInvariantViolation[] {
    return this.currentViolations;
  }

  public getApp(): Application | null {
    return this.app;
  }

  public destroy(): void {
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = null;
    }
    if (this.resizeTimerId !== null) {
      clearTimeout(this.resizeTimerId);
      this.resizeTimerId = null;
    }
    if (this.resizeRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.resizeRafId);
      this.resizeRafId = null;
    }
    if (this.resizeHandler) {
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', this.resizeHandler);
        document.removeEventListener('fullscreenchange', this.resizeHandler);
      }
      this.resizeHandler = null;
    }
    if (this.roundEndListener) {
      globalEventBus.off('round:end', this.roundEndListener);
      this.roundEndListener = null;
    }
    if (this.pickCompletedListener) {
      globalEventBus.off('pick:completed', this.pickCompletedListener);
      this.pickCompletedListener = null;
    }
    if (this.configUnsub) {
      this.configUnsub();
      this.configUnsub = null;
    }
    if (this.adaptiveQualityUnsub) {
      this.adaptiveQualityUnsub();
      this.adaptiveQualityUnsub = null;
    }
    if (this.resultVisibilityUnsub) {
      this.resultVisibilityUnsub();
      this.resultVisibilityUnsub = null;
    }
    this.clearSceneViolations();
    registerPreActionHook(null);
    if (this.anomalyOverlayElement && this.anomalyOverlayElement.parentNode) {
      this.anomalyOverlayElement.parentNode.removeChild(this.anomalyOverlayElement);
      this.anomalyOverlayElement = null;
    }
    if (this.debugModal) {
      this.debugModal.destroy();
      this.debugModal = null;
    }
    if (actorGallery.isOpen) {
      actorGallery.close();
    }
    this.speech.destroy();
    this.actors.clear();
    (backdrop as BackdropControllerImpl).destroy();
    if (this.neuController) {
      this.neuController.destroy();
      this.neuController = null;
    }
    if (this.sunBundle) {
      this.sunBundle.destroy();
      this.sunBundle = null;
    }
    if (this.faunaController) {
      this.faunaController.destroy();
      this.faunaController = null;
    }
    if (this.seasonalSidewalkCtrl) {
      this.seasonalSidewalkCtrl.destroy();
      this.seasonalSidewalkCtrl = null;
    }
    this.sakuraPetals.destroy();
    this.crowdManager.clear();
    if (this.app) {
      this.app.destroy(true, { children: true, texture: true });
      this.app = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
      this.container = null;
    }
  }
}

export const worldScene = new WorldScene();
setStageWorldSceneRef(worldScene);

export const world = {
  actors,
  speech,
  scene: worldScene,
};

export { bubbles, BubbleController } from './bubble-controller';

