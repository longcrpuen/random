import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  stage,
  calculateStageLayout,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
  MAX_EXTENDED_WIDTH,
  STAGE_COLORS,
  ACTOR_SCALE_VALUES,
} from '../src/world/stage';
import {
  camera,
  CameraManager,
  DEFAULT_CAMERA_ZOOM,
} from '../src/world/camera';
import { store } from '../src/core/store';
import type { Actor } from '../src/world/actors/types';
import { Container } from 'pixi.js';

describe('PHASE 3f — SÂN KHẤU CỐ ĐỊNH, BIÊN THẾ GIỚI & CAMERA (stage & camera)', () => {
  beforeEach(() => {
    stage.reset();
  });

  afterEach(() => {
    stage.detach();
    camera.detach();
    vi.restoreAllMocks();
  });

  // ==========================================================================
  // 1. KÍCH THƯỚC LOGIC CHUẨN & MA TRẬN KHUNG NHÌN (VIEWPORT MATRIX)
  // ==========================================================================
  describe('1. Sân Khấu Cố Định & Bố Cục Khung Nhìn (Contain Layout)', () => {
    it('1.0. Các hằng số sân khấu xuất xưởng đúng chuẩn thiết kế', () => {
      expect(LOGICAL_WIDTH).toBe(1920);
      expect(LOGICAL_HEIGHT).toBe(1080);
      expect(DEFAULT_CAMERA_ZOOM).toBe(1.3);
    });

    it('1.1. Full HD 1920x1080 (16:9): Chuẩn logic 1:1, không có letterbox/pillarbox', () => {
      const layout = calculateStageLayout(1920, 1080);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBe(1.0);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
      expect(layout.offsetX).toBe(0);
      expect(layout.offsetY).toBe(0);
      expect(layout.bounds.width).toBe(1920);
      expect(layout.bounds.height).toBe(1080);
    });

    it('1.2. Màn hình Siêu Rộng 21:9 (2560x1080): Phần nền mở rộng sang hai bên, không có viền thừa', () => {
      const layout = calculateStageLayout(2560, 1080);
      expect(layout.logicalWidth).toBe(2560);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBe(1.0);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
      expect(layout.bounds.width).toBe(2560);
      expect(layout.bounds.xMax).toBe(2560);
      expect(layout.isUltraWide).toBe(true);
    });

    it('1.3. Màn hình Siêu Siêu Rộng 3440x1440 (> 21:9): Cố định ở 21:9 tối đa (2560), viền hồng app #FFF0F3, KHÔNG viền đen', () => {
      const layout = calculateStageLayout(3440, 1440);
      expect(layout.logicalWidth).toBe(MAX_EXTENDED_WIDTH); // 2560
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBeCloseTo(1440 / 1080, 4); // 1.3333
      expect(layout.hasPillarbox).toBe(true);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.pillarboxWidth).toBeGreaterThan(0);
      expect(layout.isUltraWide).toBe(true);

      // Xác minh màu viền là hồng của app, tuyệt đối không viền đen
      expect(STAGE_COLORS.pinkLight).toBe('#FFF0F3');
      expect(STAGE_COLORS.pinkBorder).toBe('#FCE7F3');
      expect(STAGE_COLORS.pinkLight).not.toBe('#000000');
    });

    it('1.4. Màn hình 32:9 (5120x1440): Vượt quá 21:9 rõ rệt, pillarbox đối xứng hai bên', () => {
      const layout = calculateStageLayout(5120, 1440);
      expect(layout.logicalWidth).toBe(MAX_EXTENDED_WIDTH);
      expect(layout.hasPillarbox).toBe(true);
      const renderedWidth = MAX_EXTENDED_WIDTH * layout.scale;
      expect(layout.pillarboxWidth).toBeCloseTo((5120 - renderedWidth) / 2, 1);
    });

    it('1.5. Laptop phổ thông 1366x768: Co giãn mượt mà, bao phủ khung nhìn', () => {
      const layout = calculateStageLayout(1366, 768);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBeCloseTo(768 / 1080, 3);
      expect(layout.logicalWidth).toBeGreaterThanOrEqual(1920);
      expect(layout.hasLetterbox).toBe(false);
    });

    it('1.6. HD 1280x720 (16:9): Tỷ lệ 16:9 thu nhỏ chuẩn (scale 0.6667)', () => {
      const layout = calculateStageLayout(1280, 720);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBeCloseTo(720 / 1080, 4);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
    });

    it('1.7. Điện thoại dọc 390x844: Co giãn ngang, letterbox trên dưới bằng viền hồng app', () => {
      const layout = calculateStageLayout(390, 844);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBeCloseTo(390 / 1920, 4);
      expect(layout.hasLetterbox).toBe(true);
      expect(layout.hasPillarbox).toBe(false);
      expect(layout.letterboxHeight).toBeGreaterThan(200); // Đệm letterbox trên dưới
    });
  });

  // ==========================================================================
  // 2. BIÊN THẾ GIỚI & stage.clamp(point) KẸP AN TOÀN
  // ==========================================================================
  describe('2. Biên Thế Giới (stage.bounds) & Kẹp Tọa Độ (stage.clamp)', () => {
    it('2.1. stage.bounds cung cấp đầy đủ cả hai chuẩn xMin/xMax/yMin/yMax và minX/maxX/minY/maxY', () => {
      const b = stage.bounds;
      expect(b.xMin).toBe(0);
      expect(b.minX).toBe(0);
      expect(b.yMin).toBe(0);
      expect(b.minY).toBe(0);
      expect(b.xMax).toBe(stage.width);
      expect(b.maxX).toBe(stage.width);
      expect(b.yMax).toBe(stage.height);
      expect(b.maxY).toBe(stage.height);
      expect(b.width).toBe(stage.width);
      expect(b.height).toBe(1080);
    });

    it('2.2. stage.clamp kẹp điểm nằm ngoài biên an toàn vào trong bounds có padding 30px', () => {
      // Điểm bay lố sang trái và lên trên
      const clampedTopLeft = stage.clamp({ x: -150, y: -80 });
      expect(clampedTopLeft.x).toBe(30);
      expect(clampedTopLeft.y).toBe(30);

      // Điểm bay lố sang phải và xuống dưới
      const clampedBottomRight = stage.clamp({ x: 3000, y: 1500 });
      expect(clampedBottomRight.x).toBe(stage.bounds.xMax - 30);
      expect(clampedBottomRight.y).toBe(stage.bounds.yMax - 30);

      // Điểm đã nằm an toàn bên trong
      const safePoint = stage.clamp({ x: 500, y: 600 });
      expect(safePoint.x).toBe(500);
      expect(safePoint.y).toBe(600);
    });

    it('2.3. stage.clamp xử lý an toàn giá trị NaN, undefined, Infinity mà không văng lỗi', () => {
      const resNaN = stage.clamp({ x: NaN, y: undefined as any });
      expect(Number.isFinite(resNaN.x)).toBe(true);
      expect(Number.isFinite(resNaN.y)).toBe(true);

      const resInf = stage.clamp({ x: Infinity, y: -Infinity });
      expect(resInf.x).toBe(stage.bounds.xMax - 30);
      expect(resInf.y).toBe(30);
    });

    it('2.4. stage.clampCrowd kẹp chính xác vào khu vực đi bộ quảng trường (sidewalk)', () => {
      const crowdB = stage.crowdBounds;
      expect(crowdB.yMin).toBeGreaterThanOrEqual(400); // 42% của 1080 ≈ 454
      expect(crowdB.yMax).toBeLessThanOrEqual(1080);

      // Người đi lạc lên trời -> kẹp xuống mép trên vỉa hè
      const clampedSky = stage.clampCrowd({ x: 500, y: 100 });
      expect(clampedSky.y).toBe(crowdB.yMin);

      // Người lọt xuống dưới đáy màn hình -> kẹp lên mép dưới vỉa hè
      const clampedGround = stage.clampCrowd({ x: 500, y: 1200 });
      expect(clampedGround.y).toBe(crowdB.yMax);
    });

    it('2.5. stage.isInBounds kiểm tra chính xác vùng biên', () => {
      expect(stage.isInBounds({ x: 960, y: 540 })).toBe(true);
      expect(stage.isInBounds({ x: -10, y: 540 })).toBe(false);
      expect(stage.isInBounds({ x: stage.width + 10, y: 540 })).toBe(false);
      expect(stage.isInBounds({ x: 960, y: 1100 })).toBe(false);
    });
  });

  // ==========================================================================
  // 3. ZOOM TRÌNH DUYỆT (50%, 67%, 125%) & DIỄN VIÊN KHÔNG TRÔI RA XA
  // ==========================================================================
  describe('3. Trình Duyệt Zoom Out (50%, 67%) & Phóng To (125%)', () => {
    it('3.1. Thu nhỏ trình duyệt 50% (viewport 3840x2160): Scale tăng gấp đôi, biên logic vẫn 1920x1080', () => {
      const layout = calculateStageLayout(3840, 2160);
      expect(layout.scale).toBe(2.0);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      // Diễn viên luôn được tính trong bounds logic 1920x1080
      const clamped = stage.clamp({ x: 1950, y: 1100 });
      expect(clamped.x).toBeLessThanOrEqual(1920);
      expect(clamped.y).toBeLessThanOrEqual(1080);
    });

    it('3.2. Thu nhỏ trình duyệt 67% (viewport 2865x1612): Tỷ lệ scale thích ứng ~1.4925', () => {
      const layout = calculateStageLayout(2865, 1612);
      expect(layout.scale).toBeCloseTo(1612 / 1080, 2);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
    });

    it('3.3. Phóng to trình duyệt 125% (viewport 1536x864): Tỷ lệ scale 0.8, phủ kín khung nhìn', () => {
      const layout = calculateStageLayout(1536, 864);
      expect(layout.scale).toBeCloseTo(0.8, 3);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
    });

    it('3.4. Mô phỏng 30 lượt di chuyển ngẫu nhiên khi zoom out 50%: 100% điểm đều nằm an toàn trong biên', () => {
      for (let round = 1; round <= 30; round++) {
        // Sinh tọa độ ngẫu nhiên có cả điểm rất xa bên ngoài
        const randomX = (Math.random() - 0.5) * 5000;
        const randomY = (Math.random() - 0.5) * 3000;

        const clamped = stage.clamp({ x: randomX, y: randomY });

        expect(clamped.x).toBeGreaterThanOrEqual(stage.bounds.xMin + 30);
        expect(clamped.x).toBeLessThanOrEqual(stage.bounds.xMax - 30);
        expect(clamped.y).toBeGreaterThanOrEqual(stage.bounds.yMin + 30);
        expect(clamped.y).toBeLessThanOrEqual(stage.bounds.yMax - 30);
      }
    });
  });

  // ==========================================================================
  // 4. CHẾ ĐỘ TRÌNH CHIẾU (PHÍM P, F11, FULLSCREEN API)
  // ==========================================================================
  describe('4. Chế Độ Trình Chiếu (Presentation Mode)', () => {
    it('4.1. enterPresentation và exitPresentation thay đổi cờ trạng thái isPresentation', async () => {
      expect(stage.isPresentation).toBe(false);

      await stage.enterPresentation();
      expect(stage.isPresentation).toBe(true);

      await stage.exitPresentation();
      expect(stage.isPresentation).toBe(false);
    });

    it('4.2. togglePresentation đảo trạng thái nhịp nhàng', async () => {
      expect(stage.isPresentation).toBe(false);

      await stage.togglePresentation();
      expect(stage.isPresentation).toBe(true);

      await stage.togglePresentation();
      expect(stage.isPresentation).toBe(false);
    });

    it('4.3. Đăng ký onResize nhận thông báo cập nhật bố cục tức thì', () => {
      let notifiedLayout: any = null;
      const unsubscribe = stage.onResize((l) => {
        notifiedLayout = l;
      });

      stage.updateLayout(true);
      expect(notifiedLayout).not.toBeNull();
      expect(notifiedLayout.logicalHeight).toBe(1080);

      unsubscribe();
    });

    it('4.4. Container gắn kèm canvas được định dạng viền hồng app #FFF0F3', () => {
      if (typeof document !== 'undefined') {
        const dummyContainer = document.createElement('div');
        const dummyCanvas = document.createElement('canvas');
        dummyContainer.appendChild(dummyCanvas);
        document.body.appendChild(dummyContainer);

        stage.attach(dummyContainer);

        expect(dummyContainer.style.backgroundColor).toBe(STAGE_COLORS.pinkLight);
        expect(dummyContainer.classList.contains('stage-pink-frame')).toBe(true);

        stage.detach();
        document.body.removeChild(dummyContainer);
      }
    });
  });

  // ==========================================================================
  // 5. CỠ NHÂN VẬT (ACTOR SCALE)
  // ==========================================================================
  describe('5. Cỡ Nhân Vật (actorScale: Vừa 1.0, Lớn 1.35 mặc định, Rất lớn 1.7)', () => {
    it('5.1. Bảng giá trị actorScale chính xác theo CONTRACTS.md', () => {
      expect(ACTOR_SCALE_VALUES['vua']).toBe(1.0);
      expect(ACTOR_SCALE_VALUES['lon']).toBe(1.35);
      expect(ACTOR_SCALE_VALUES['rat_lon']).toBe(1.7);
    });

    it('5.2. Mặc định là Lớn (1.35) để nhìn rõ chi tiết khi trình chiếu máy chiếu', () => {
      const defaultScale = stage.getActorScale();
      expect(defaultScale).toBe(1.35);
    });

    it('5.3. getActorMetrics cung cấp đầy đủ thông số cho char, world và ui mà không phải tự hardcode', () => {
      const metricsVua = stage.getActorMetrics('vua');
      expect(metricsVua.scale).toBe(1.0);
      expect(metricsVua.personWidth).toBe(64);
      expect(metricsVua.personHeight).toBe(112);

      const metricsLon = stage.getActorMetrics('lon');
      expect(metricsLon.scale).toBe(1.35);
      expect(metricsLon.personWidth).toBeGreaterThan(metricsVua.personWidth);
      expect(metricsLon.collisionRadius).toBeGreaterThan(metricsVua.collisionRadius);
      expect(metricsLon.recommendedMaxActors).toBeLessThan(metricsVua.recommendedMaxActors);

      const metricsRatLon = stage.getActorMetrics('rat_lon');
      expect(metricsRatLon.scale).toBe(1.7);
      expect(metricsRatLon.personWidth).toBeGreaterThan(metricsLon.personWidth);
    });
  });

  // ==========================================================================
  // 6. CAMERA FOCUS & RESET DYNAMIC
  // ==========================================================================
  describe('6. Camera Focus & Reset (Đẩy sát nhẹ, không lộ viền ngoài cảnh)', () => {
    it('6.1. camera.focus zoom đẩy sát vào nhóm diễn viên và đặt isFocused = true', async () => {
      const mockActors: Actor[] = [
        {
          id: 'person-1',
          kind: 'person',
          root: new Container(),
          x: 900,
          y: 520,
          applyEffect: vi.fn(),
        },
        {
          id: 'person-2',
          kind: 'person',
          root: new Container(),
          x: 1000,
          y: 560,
          applyEffect: vi.fn(),
        },
      ];

      expect(camera.isFocused).toBe(false);

      // Focus với duration = 0 để kiểm tra đồng bộ trong test
      await camera.focus(mockActors, { zoom: 1.35, duration: 0, force: true });

      expect(camera.isFocused).toBe(true);
      expect(camera.zoom).toBe(1.35);
      expect(camera.x).toBeCloseTo(950, 1);
      expect(camera.y).toBeCloseTo(540, 1);
    });

    it('6.2. Kẹp tâm camera TUYỆT ĐỐI KHÔNG BAO GIỜ LỘ VIỀN NGOÀI CẢNH (Kể cả khi người trúng ở sát mép)', async () => {
      const W = stage.bounds.width;
      const H = stage.bounds.height;
      const zoom = 1.4;

      // Người trúng ở sát góc trên bên trái (x = 10, y = 10)
      const edgeActor: Actor = {
        id: 'person-edge',
        kind: 'person',
        root: new Container(),
        x: 10,
        y: 10,
        applyEffect: vi.fn(),
      };

      await camera.focus([edgeActor], { zoom, duration: 0, force: true });

      // Cửa sổ nhìn thấy: halfVw = W / (2 * zoom), halfVh = H / (2 * zoom)
      const halfVw = W / (2 * zoom);
      const halfVh = H / (2 * zoom);

      // Tâm camera không được nhỏ hơn halfVw và halfVh
      expect(camera.x).toBeGreaterThanOrEqual(halfVw - 0.001);
      expect(camera.y).toBeGreaterThanOrEqual(halfVh - 0.001);

      // Người trúng ở sát góc dưới bên phải (x = W - 10, y = H - 10)
      const rightEdgeActor: Actor = {
        id: 'person-right',
        kind: 'person',
        root: new Container(),
        x: W - 10,
        y: H - 10,
        applyEffect: vi.fn(),
      };

      await camera.focus([rightEdgeActor], { zoom, duration: 0, force: true });

      // Tâm camera không được vượt quá W - halfVw và H - halfVh
      expect(camera.x).toBeLessThanOrEqual(W - halfVw + 0.001);
      expect(camera.y).toBeLessThanOrEqual(H - halfVh + 0.001);
    });

    it('6.3. Tôn trọng cấu hình config.cameraFocus: Nếu tắt thì không zoom', async () => {
      // Mock cấu hình store tắt cameraFocus
      const state = store.getState();
      vi.spyOn(store, 'getState').mockReturnValue({
        ...state,
        config: {
          ...state.config,
          cameraFocus: false,
        },
      } as any);

      const target = { x: 500, y: 500 };
      await camera.focus([target], { zoom: 1.4, duration: 0 });

      // Vì cameraFocus: false nên không kích hoạt zoom
      expect(camera.isFocused).toBe(false);
      expect(camera.zoom).toBe(1.0);
    });

    it('6.4. camera.reset đưa khung hình về toàn cảnh ban đầu', async () => {
      const target = { x: 800, y: 600 };
      await camera.focus([target], { zoom: 1.35, duration: 0, force: true });
      expect(camera.isFocused).toBe(true);

      await camera.reset(0);
      expect(camera.isFocused).toBe(false);
      expect(camera.zoom).toBe(1.0);
      expect(camera.x).toBe(stage.bounds.width / 2);
      expect(camera.y).toBe(stage.bounds.height / 2);
    });

    it('6.5. Chạy 30 chu kỳ focus & reset liên tiếp: Hoạt động trơn tru, không phát sinh rò rỉ', async () => {
      const testCamera = new CameraManager();
      const dummyContainer = new Container();
      testCamera.attach(dummyContainer);

      for (let i = 0; i < 30; i++) {
        const randX = Math.random() * stage.bounds.width;
        const randY = Math.random() * stage.bounds.height;
        await testCamera.focus([{ x: randX, y: randY }], { zoom: 1.25 + (i % 3) * 0.1, duration: 0, force: true });
        expect(testCamera.isFocused).toBe(true);

        await testCamera.reset(0);
        expect(testCamera.isFocused).toBe(false);
        expect(testCamera.zoom).toBe(1.0);
      }

      testCamera.detach();
    });
  });
});
