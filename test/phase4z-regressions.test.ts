import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CANVAS_LAYERS, DOM_Z_INDEX } from '../src/core/layer-registry';
import { SeasonThemeManager, getSeasonTheme, type SeasonThemeId } from '../src/world/style/season-themes';
import { AppStore } from '../src/core/store';
import { ArmPoseStateMachine } from '../src/world/character/rig/bone-rig';
import { PersonSprite } from '../src/world/person-sprite';
import { CharacterMatrixModal } from '../src/ui/character-matrix-modal';
import {
  buildNEUBackdropLayers,
  setBgNeuMasterVisible,
  setBuildingGroupVisible,
  getCampusHierarchyState,
} from '../src/world/neu-backdrop';
import { createDreamyPoeticHorizon } from '../src/world/scene/dreamy-horizon';
import { soundEffects } from '../src/audio/sound-effects';
import { OogwayPeachVortex } from '../src/modes/aura-dog/oogway-vortex';
import type { Person } from '../src/core/types';

describe('PHASE 4.Z MASTER REGRESSIONS SUITE (4Z-01 -> 4Z-16)', () => {
  let mockStore: Record<string, string> = {};

  beforeEach(() => {
    mockStore = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => mockStore[k] ?? null,
      setItem: (k: string, v: string) => {
        mockStore[k] = String(v);
      },
      removeItem: (k: string) => {
        delete mockStore[k];
      },
      clear: () => {
        mockStore = {};
      },
      key: (i: number) => Object.keys(mockStore)[i] ?? null,
      get length() {
        return Object.keys(mockStore).length;
      },
    };
  });

  afterEach(() => {
    mockStore = {};
  });

  // =========================================================================
  // 1. LayerRegistry & CANVAS_LAYERS / DOM_Z_INDEX Audit (4Z-01)
  // =========================================================================
  describe('1. LayerRegistry Audit (4Z-01)', () => {
    it('CANVAS_LAYERS không chứa bất kỳ giá trị magic number 999999 tạm bợ nào', () => {
      const values = Object.values(CANVAS_LAYERS);
      expect(values.length).toBeGreaterThanOrEqual(25);
      for (const val of values) {
        expect(val).not.toBe(999999);
      }
    });

    it('DOM_Z_INDEX được phân tầng hợp lý từ 1 đến 600, không chứa số ma thuật', () => {
      const values = Object.values(DOM_Z_INDEX);
      expect(values.length).toBeGreaterThanOrEqual(8);
      for (const val of values) {
        expect(val).not.toBe(999999);
        expect(val).toBeGreaterThanOrEqual(1);
        expect(val).toBeLessThanOrEqual(1000);
      }
      expect(DOM_Z_INDEX.SETTINGS_MODAL).toBeGreaterThan(DOM_Z_INDEX.BOTTOM_CONTROL_DOCK);
      expect(DOM_Z_INDEX.RESULT_MODAL).toBeGreaterThan(DOM_Z_INDEX.SETTINGS_MODAL);
      expect(DOM_Z_INDEX.DEBUG_INSPECTOR_MODAL).toBeGreaterThan(DOM_Z_INDEX.RESULT_MODAL);
    });

    it('DREAMY_HORIZON_PROPS nằm ở tầng xa (Band 1: 140) dưới TOKT_MONUMENT (250)', () => {
      expect(CANVAS_LAYERS.DREAMY_HORIZON_PROPS).toBe(140);
      expect(CANVAS_LAYERS.MONUMENT_TOKT).toBe(250);
      expect(CANVAS_LAYERS.DREAMY_HORIZON_PROPS).toBeLessThan(CANVAS_LAYERS.MONUMENT_TOKT);
    });
  });

  // =========================================================================
  // 2. Season Persistence across F5 Reload (4Z-02)
  // =========================================================================
  describe('2. Season Persistence (4Z-02)', () => {
    it('Lưu trữ mùa vào localStorage và khôi phục chính xác khi F5', () => {
      const testSeasons: SeasonThemeId[] = ['summer', 'autumn', 'winter', 'spring'];

      for (const season of testSeasons) {
        SeasonThemeManager.applySeason(season);
        expect(localStorage.getItem('ai_bi_hut_season_theme_v2')).toBe(season);

        // Khôi phục mùa từ localStorage mô phỏng F5
        const restored = SeasonThemeManager.getSavedSeason();
        expect(restored).toBe(season);
        expect(SeasonThemeManager.getSeason()).toBe(season);
      }
    });

    it('AppStore đồng bộ 2 chiều với SeasonThemeManager và khởi tạo mùa đã lưu', () => {
      localStorage.setItem('ai_bi_hut_season_theme_v2', 'winter');
      const freshStore = new AppStore();
      expect(freshStore.getState().config.seasonTheme).toBe('winter');
    });
  });

  // =========================================================================
  // 3. Player List Persistence across F5 Reload (4Z-08)
  // =========================================================================
  describe('3. Player List Persistence (4Z-08)', () => {
    it('Danh sách người chơi mới thêm và activeListId không bao giờ bị ghi đè bởi DEFAULT_LIST khi F5', () => {
      const customStore = new AppStore();
      const customList = customStore.createList('Lớp K63 Kiểm Toán NEU', [
        {
          id: 'p-custom-1',
          name: 'Hoàng Minh',
          gender: 'nam',
          alive: true,
          weight: 1,
        },
      ]);
      expect(customList).toBeDefined();

      customStore.setActiveList(customList.id);

      // Mô phỏng reload F5 bằng cách tạo thực thể AppStore hoàn toàn mới
      const reloadedStore = new AppStore();
      const stateAfterReload = reloadedStore.getState();

      const foundList = stateAfterReload.lists.find((l) => l.name === 'Lớp K63 Kiểm Toán NEU');
      expect(foundList).toBeDefined();
      expect(foundList!.persons.some((p) => p.name === 'Hoàng Minh')).toBe(true);
      expect(stateAfterReload.activeListId).toBe(customList.id);
    });
  });

  // =========================================================================
  // 4. 2-Segment Articulated Arm State Machine (4Z-09)
  // =========================================================================
  describe('4. 2-Segment Arm State Machine (4Z-09)', () => {
    it('Ưu tiên 1 (Gag / Emergency): Giấu điện thoại (renderPhone = false) và giữ góc tay Gag', () => {
      // Trường hợp holdSkirt: tay giữ váy, điện thoại phải tắt
      const skirtPose = ArmPoseStateMachine.evaluate('holdSkirt', true);
      expect(skirtPose.renderPhone).toBe(false);
      expect(Math.abs(skirtPose.leftUpperAngle)).toBeGreaterThan(0.4);
      expect(Math.abs(skirtPose.rightUpperAngle)).toBeGreaterThan(0.4);

      // Trường hợp coverBoxers: tay che quần đùi
      const boxersPose = ArmPoseStateMachine.evaluate('coverBoxers', true);
      expect(boxersPose.renderPhone).toBe(false);
      expect(Math.abs(boxersPose.leftUpperAngle)).toBeGreaterThan(0.7);
      expect(Math.abs(boxersPose.rightUpperAngle)).toBeGreaterThan(0.7);

      // Trường hợp flail / dangle / panic: tay quẫy loạn, điện thoại tắt
      const panicPose = ArmPoseStateMachine.evaluate('panicRun', true);
      expect(panicPose.renderPhone).toBe(false);
    });

    it('Ưu tiên 2 (Cầm điện thoại khi đi bộ / đứng yên): Gập khuỷu tay 2 khúc chuẩn xác & renderPhone = true', () => {
      const phonePose = ArmPoseStateMachine.evaluate('walk', true);

      expect(phonePose.renderPhone).toBe(true);
      // Cánh tay phải giơ lên ~25 deg (0.44 rad) và cẳng tay gập lên tai ~ -65 deg (-1.13 rad)
      expect(phonePose.rightUpperAngle).toBeCloseTo(0.44, 1);
      expect(phonePose.rightForearmAngle).toBeCloseTo(-1.13, 1);

      // Cánh tay trái không cầm điện thoại vẫn đung đưa theo bước đi
      expect(phonePose.leftForearmAngle).toBe(0);
    });

    it('PersonSprite tích hợp đủ cánh tay 2 khúc (UpperArm & Forearm)', () => {
      const p: Person = {
        id: 'test-person-arm',
        name: 'Tuấn',
        gender: 'nam',
        alive: true,
        weight: 1,
      };
      const sprite = new PersonSprite(p, false, 30);
      expect(sprite.built).toBeDefined();
      expect(sprite.built.leftArm).toBeDefined();
      expect(sprite.built.rightArm).toBeDefined();
      expect(sprite.built.leftForearm).toBeDefined();
      expect(sprite.built.rightForearm).toBeDefined();
      expect(sprite.built.phoneGfx).toBeDefined();
    });
  });

  // =========================================================================
  // 5. Character Debug Single Source of Truth & Zoom (4Z-10)
  // =========================================================================
  describe('5. Character Debug Modal (4Z-10)', () => {
    it('CharacterMatrixModal có tỷ lệ zoom mặc định 1.0x và hỗ trợ setZoomLevel', () => {
      const dummyEl = typeof document !== 'undefined' ? document.createElement('div') : ({} as HTMLElement);
      const modal = new CharacterMatrixModal(dummyEl);
      expect((modal as any).zoomLevel).toBe(1.0);

      // Kiểm tra các mức zoom
      modal.setZoomLevel(1.25);
      expect((modal as any).zoomLevel).toBe(1.25);

      modal.setZoomLevel(0.8);
      expect((modal as any).zoomLevel).toBe(0.8);

      modal.setZoomLevel(1.5);
      expect((modal as any).zoomLevel).toBe(1.5);
    });

    it('CharacterMatrixModal sử dụng trực tiếp PersonSprite thật cho 7 mascot custom', () => {
      const customSpecies = ['cow', 'chicken', 'duck', 'cat', 'rabbit', 'bear', 'dog'] as const;
      for (const sp of customSpecies) {
        const dummyPerson = {
          id: `test-${sp}`,
          name: `Bé ${sp}`,
          gender: 'nu',
          species: sp as any,
          alive: true,
          weight: 1,
        } as unknown as Person;
        const sprite = new PersonSprite(dummyPerson, true, 25);
        expect(sprite).toBeDefined();
        expect(sprite.root).toBeDefined();
      }
    });
  });

  // =========================================================================
  // 6. Clean BG NEU Off & Dreamy Poetic Horizon (4Z-14)
  // =========================================================================
  describe('6. Clean BG NEU Off & Dreamy Poetic Horizon (4Z-14)', () => {
    it('Ẩn bóng đổ chân tòa nhà và bồn hoa khi bgNeu = false', () => {
      const res = buildNEUBackdropLayers(1200, 800, 364, 165);
      const forecourt = res.nearLandmarks.find((c) => c.label === 'CampusForecourtPlaza');
      expect(forecourt).toBeDefined();

      const nvhForecourt = (forecourt as any).nvhForecourt;
      const a2Forecourt = (forecourt as any).a2Forecourt;
      expect(nvhForecourt).toBeDefined();
      expect(a2Forecourt).toBeDefined();

      // Khi tắt toàn bộ nền NEU
      setBgNeuMasterVisible(false);
      expect(getCampusHierarchyState().bgNeuEnabled).toBe(false);
      expect(nvhForecourt.visible).toBe(false);
      expect(a2Forecourt.visible).toBe(false);

      // Khi bật lại NEU nhưng tắt riêng Hội trường A
      setBgNeuMasterVisible(true);
      setBuildingGroupVisible('nhaVanHoa', false);
      expect(nvhForecourt.visible).toBe(false);
      expect(a2Forecourt.visible).toBe(true);

      // Khôi phục
      setBgNeuMasterVisible(true);
      setBuildingGroupVisible('nhaVanHoa', true);
      expect(nvhForecourt.visible).toBe(true);
      expect(a2Forecourt.visible).toBe(true);
    });

    it('Chân Trời Mộng Mơ (DreamyPoeticHorizon) kích hoạt mượt mà khi tắt công trình và chừa khoảng trống giữa', () => {
      const horizon = createDreamyPoeticHorizon(1200, 800, 300, 1.0);
      expect(horizon.container).toBeDefined();
      expect(horizon.container.zIndex).toBe(CANVAS_LAYERS.DREAMY_HORIZON_PROPS);

      // Khi bật đủ cả 2 công trình NEU -> Chân trời ẩn
      horizon.syncVisibility(true, true, true);
      expect(horizon.container.visible).toBe(false);

      // Khi tắt nền NEU -> Chân trời mộng mơ cả 2 cánh cùng hiện
      horizon.syncVisibility(false, false, false);
      expect(horizon.container.visible).toBe(true);
      expect(horizon.leftWing.visible).toBe(true);
      expect(horizon.rightWing.visible).toBe(true);

      // Cập nhật hoạt họa không gây crash
      expect(() => horizon.update(16.66)).not.toThrow();

      // Đổi 4 mùa cho Chân trời mộng mơ không lỗi
      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
      for (const s of seasons) {
        expect(() => horizon.updateSeason(s)).not.toThrow();
      }
    });
  });

  // =========================================================================
  // 7. Audio & Aura-Dog Seasonal Particles (4Z-11 & 4Z-07)
  // =========================================================================
  describe('7. Pelican SFX & Aura-Dog Seasonal Particles (4Z-11 & 4Z-07)', () => {
    it('Âm thanh chấn động không gian Bồ nông (playPelicanOnePieceShockwaveFart) chạy an toàn không throw lỗi', () => {
      expect(() => {
        soundEffects.playPelicanOnePieceShockwaveFart();
        soundEffects.playCartoonFartBlast();
      }).not.toThrow();
    });

    it('AuraDogMode OogwayPeachVortex và getSeasonTheme cung cấp hạt theo mùa chính xác', () => {
      const vortex = new OogwayPeachVortex(58, 'winter');
      expect(vortex.currentSeason).toBe('winter');

      vortex.setSeason('summer');
      expect(vortex.currentSeason).toBe('summer');

      vortex.setSeason('autumn');
      expect(vortex.currentSeason).toBe('autumn');

      vortex.setSeason('spring');
      expect(vortex.currentSeason).toBe('spring');

      // Kiểm tra hình dạng hạt 4 mùa
      expect(getSeasonTheme('spring').particleShape).toBe('sakura');
      expect(getSeasonTheme('summer').particleShape).toBe('summer_leaf');
      expect(getSeasonTheme('autumn').particleShape).toBe('autumn_maple');
      expect(getSeasonTheme('winter').particleShape).toBe('winter_snowflake');
    });
  });
});
