import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  stage,
  calculateStageLayout,
  LOGICAL_WIDTH,
  LOGICAL_HEIGHT,
} from '../src/world/stage';
import {
  camera,
  DEFAULT_CAMERA_ZOOM,
} from '../src/world/camera';
import { CrowdManager } from '../src/world/crowd';
import type { Person } from '../src/core/types';

describe('PHASE 3h — MỐC A: SÂN KHẤU VÀ BIÊN (stage & camera)', () => {
  beforeEach(() => {
    stage.reset();
  });

  afterEach(() => {
    stage.detach();
    camera.detach();
    vi.restoreAllMocks();
  });

  // ==========================================================================
  // A1. KHUNG PHỦ KÍN (Full-bleed Viewport Matrix, Không Dải Trắng, Không Viền)
  // ==========================================================================
  describe('A1. Khung Phủ Kín 100% Khung Nhìn', () => {
    it('A1.0. Các hằng số sân khấu xuất xưởng đúng chuẩn', () => {
      expect(LOGICAL_WIDTH).toBe(1920);
      expect(LOGICAL_HEIGHT).toBe(1080);
      expect(DEFAULT_CAMERA_ZOOM).toBe(1.3);
    });

    it('A1.1. Full HD 1920x1080: Canvas và nền phủ kín 100%, 0 letterbox, 0 pillarbox', () => {
      const layout = calculateStageLayout(1920, 1080);
      expect(layout.viewportWidth).toBe(1920);
      expect(layout.viewportHeight).toBe(1080);
      expect(layout.logicalWidth).toBe(1920);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.scale).toBe(1.0);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
      expect(layout.offsetX).toBe(0);
      expect(layout.offsetY).toBe(0);
    });

    it('A1.2. Màn hình siêu rộng 21:9 (2560x1080): Phủ kín 100%, không bị chừa viền cột', () => {
      const layout = calculateStageLayout(2560, 1080);
      expect(layout.logicalWidth).toBe(2560);
      expect(layout.logicalHeight).toBe(1080);
      expect(layout.hasLetterbox).toBe(false);
      expect(layout.hasPillarbox).toBe(false);
      expect(layout.offsetX).toBe(0);
      expect(layout.offsetY).toBe(0);
      expect(layout.isUltraWide).toBe(true);
    });

    it('A1.3. Màn hình 3440x1440 & 5120x1440: Phủ kín toàn bộ khung nhìn, 0 viền', () => {
      const layout3440 = calculateStageLayout(3440, 1440);
      expect(layout3440.logicalWidth).toBe(3440);
      expect(layout3440.logicalHeight).toBe(1440);
      expect(layout3440.hasLetterbox).toBe(false);
      expect(layout3440.hasPillarbox).toBe(false);

      const layout5120 = calculateStageLayout(5120, 1440);
      expect(layout5120.logicalWidth).toBe(5120);
      expect(layout5120.logicalHeight).toBe(1440);
      expect(layout5120.hasLetterbox).toBe(false);
      expect(layout5120.hasPillarbox).toBe(false);
    });

    it('A1.4. Laptop 1366x768 & HD 1280x720: Phủ kín 100%, không dải trắng đáy/phải', () => {
      const layout1366 = calculateStageLayout(1366, 768);
      expect(layout1366.logicalWidth).toBe(1366);
      expect(layout1366.logicalHeight).toBe(768);
      expect(layout1366.hasLetterbox).toBe(false);
      expect(layout1366.hasPillarbox).toBe(false);

      const layout1280 = calculateStageLayout(1280, 720);
      expect(layout1280.logicalWidth).toBe(1280);
      expect(layout1280.logicalHeight).toBe(720);
      expect(layout1280.hasLetterbox).toBe(false);
      expect(layout1280.hasPillarbox).toBe(false);
    });

    it('A1.5. Điện thoại dọc 390x844: Phủ kín khung dọc, không bị dải trắng', () => {
      const layoutPhone = calculateStageLayout(390, 844);
      expect(layoutPhone.logicalWidth).toBe(390);
      expect(layoutPhone.logicalHeight).toBe(844);
      expect(layoutPhone.hasLetterbox).toBe(false);
      expect(layoutPhone.hasPillarbox).toBe(false);
    });

    it('A1.6. Container và canvas được định dạng 0 margin, 0 padding, 0 border', () => {
      if (typeof document !== 'undefined') {
        const dummyContainer = document.createElement('div');
        const dummyCanvas = document.createElement('canvas');
        dummyContainer.appendChild(dummyCanvas);
        document.body.appendChild(dummyContainer);

        stage.attach(dummyContainer);

        expect(dummyContainer.style.border).toBe('none');
        expect(dummyContainer.style.margin).toBe('0px');
        expect(dummyContainer.style.overflow).toBe('hidden');
        expect(dummyCanvas.style.margin).toBe('0px');
        expect(dummyCanvas.style.border).toBe('none');
        expect(dummyCanvas.style.width).toBe('100%');
        expect(dummyCanvas.style.height).toBe('100%');

        stage.detach();
        document.body.removeChild(dummyContainer);
      }
    });
  });

  // ==========================================================================
  // A2. BIÊN BẰNG VÙNG NHÌN THẤY (stage.bounds & stage.visibleRect)
  // ==========================================================================
  describe('A2. Biên Bằng Vùng Nhìn Thấy', () => {
    it('A2.1. stage.bounds bằng đúng vùng nhìn thấy trừ lề an toàn 4-6% W, 6-8% H', () => {
      const layout = calculateStageLayout(1920, 1080);
      const b = layout.bounds;

      // Lề W: 5% của 1920 = 96px (trong khoảng 4-6%: [76.8, 115.2])
      expect(b.xMin).toBeGreaterThanOrEqual(1920 * 0.04);
      expect(b.xMin).toBeLessThanOrEqual(1920 * 0.06);
      expect(b.xMax).toBe(1920 - b.xMin);

      // Lề H: 7% của 1080 = 76px (trong khoảng 6-8%: [64.8, 86.4])
      expect(b.yMin).toBeGreaterThanOrEqual(1080 * 0.06);
      expect(b.yMin).toBeLessThanOrEqual(1080 * 0.08);
      expect(b.yMax).toBe(1080 - b.yMin);

      expect(b.width).toBe(b.xMax - b.xMin);
      expect(b.height).toBe(b.yMax - b.yMin);
    });

    it('A2.2. stage.visibleRect cung cấp chính xác khung nhìn và tọa độ tâm (centerX, centerY)', () => {
      const layout = calculateStageLayout(1920, 1080);
      expect(layout.visibleRect.x).toBe(0);
      expect(layout.visibleRect.y).toBe(0);
      expect(layout.visibleRect.width).toBe(1920);
      expect(layout.visibleRect.height).toBe(1080);
      expect(layout.visibleRect.centerX).toBe(960);
      expect(layout.visibleRect.centerY).toBe(540);

      expect(stage.centerX).toBe(stage.visibleRect.centerX);
      expect(stage.centerY).toBe(stage.visibleRect.centerY);
    });

    it('A2.3. stage.clamp kẹp điểm nằm ngoài biên an toàn vào trong stage.bounds', () => {
      const b = stage.bounds;
      const pad = 30;

      // Điểm bay lố sang trái và lên trên
      const clampedTopLeft = stage.clamp({ x: -150, y: -80 }, pad);
      expect(clampedTopLeft.x).toBe(b.xMin + pad);
      expect(clampedTopLeft.y).toBe(b.yMin + pad);

      // Điểm bay lố sang phải và xuống dưới
      const clampedBottomRight = stage.clamp({ x: 5000, y: 3000 }, pad);
      expect(clampedBottomRight.x).toBe(b.xMax - pad);
      expect(clampedBottomRight.y).toBe(b.yMax - pad);

      // Điểm đã nằm an toàn bên trong
      const safeX = (b.xMin + b.xMax) / 2;
      const safeY = (b.yMin + b.yMax) / 2;
      const safePoint = stage.clamp({ x: safeX, y: safeY });
      expect(safePoint.x).toBe(safeX);
      expect(safePoint.y).toBe(safeY);
    });

    it('A2.4. stage.clamp xử lý an toàn giá trị NaN, undefined, Infinity', () => {
      const resNaN = stage.clamp({ x: NaN, y: undefined as any });
      expect(Number.isFinite(resNaN.x)).toBe(true);
      expect(Number.isFinite(resNaN.y)).toBe(true);

      const resInf = stage.clamp({ x: Infinity, y: -Infinity });
      expect(resInf.x).toBe(stage.bounds.xMax - 30);
      expect(resInf.y).toBe(stage.bounds.yMin + 30);
    });

    it('A2.5. crowdBounds nằm trong nửa dưới vùng nhìn thấy của quảng trường đi bộ', () => {
      const layout = calculateStageLayout(1920, 1080);
      const cb = layout.crowdBounds;
      expect(cb.yMin).toBe(Math.round(1080 * 0.44));
      expect(cb.yMax).toBeLessThanOrEqual(1080 - 45);
      expect(cb.xMin).toBeGreaterThan(layout.bounds.xMin);
      expect(cb.xMax).toBeLessThan(layout.bounds.xMax);
    });
  });

  // ==========================================================================
  // A3. NGƯỜI TRÚNG LUÔN NHÌN THẤY (ensureChosenVisible & visibleRect)
  // ==========================================================================
  describe('A3. Người Trúng Luôn Nhìn Thấy', () => {
    it('A3.1. ensureChosenVisible đưa người trúng đang ở ngoài biên đi nhanh vào vùng nhìn thấy', async () => {
      const cm = new CrowdManager();
      const mockPerson: Person = {
        id: 'chosen-outside',
        name: 'Nguyễn Thị Hoa',
        gender: 'nu',
        alive: true,
        weight: 1,
      };

      cm.setupCrowd([mockPerson], 0, 1920, 600, 1080);
      const sprite = cm.sprites.find((s) => s.person?.id === mockPerson.id);
      expect(sprite).toBeDefined();

      if (sprite) {
        // Cố tình đẩy sprite ra ngoài màn hình (ví dụ x = 2500, ngoài biên)
        sprite.x = 2500;
        sprite.y = 700;

        await cm.ensureChosenVisible([mockPerson]);

        const bounds = cm.getStageBounds();
        expect(sprite.x).toBeLessThanOrEqual(bounds.xMax);
        expect(sprite.x).toBeGreaterThanOrEqual(bounds.xMin);
      }
    });

    it('A3.2. ensureChosenVisible giữ nguyên vị trí nếu người trúng đã nằm an toàn trong biên', async () => {
      const cm = new CrowdManager();
      const mockPerson: Person = {
        id: 'chosen-safe',
        name: 'Lê Minh',
        gender: 'nam',
        alive: true,
        weight: 1,
      };

      cm.setupCrowd([mockPerson], 0, 1920, 600, 1080);
      const sprite = cm.sprites.find((s) => s.person?.id === mockPerson.id);
      expect(sprite).toBeDefined();

      if (sprite) {
        const bounds = cm.getStageBounds();
        const safeX = (bounds.xMin + bounds.xMax) / 2;
        const safeY = (bounds.yMin + bounds.yMax) / 2;
        sprite.x = safeX;
        sprite.y = safeY;

        await cm.ensureChosenVisible([mockPerson]);

        expect(sprite.x).toBe(safeX);
        expect(sprite.y).toBe(safeY);
      }
    });
  });

  // ==========================================================================
  // A4. GỠ LAG BLUR SAU POPUP KẾT QUẢ
  // ==========================================================================
  describe('A4. Gỡ Lag Blur Sau Popup Kết Quả', () => {
    it('A4.1. Khẳng định lớp overlay popup kết quả không sử dụng backdrop-filter blur', async () => {
      const fs = await import('fs');
      const path = await import('path');
      const css = fs.readFileSync(path.resolve(__dirname, '../src/ui/index.css'), 'utf-8');
      const overlayRule = css.match(/\.result-floating-overlay\s*\{[^}]*\}/)?.[0] || '';
      expect(overlayRule).not.toContain('backdrop-filter');
      expect(overlayRule).not.toContain('blur');
      expect(overlayRule).toContain('background: rgba(45, 15, 35, 0.45);');
    });
  });

  // ==========================================================================
  // A5. TEST TỰ ĐỘNG KHUNG NHÌN & ZOOM MATRIX & P/F11 (Mốc A5)
  // ==========================================================================
  describe('A5. Test Tự Động Khung Nhìn, Zoom Matrix & Chế Độ Trình Chiếu', () => {
    const viewports = [
      { w: 1920, h: 1080, name: '1080p Standard' },
      { w: 2560, h: 1080, name: '21:9 UltraWide' },
      { w: 1366, h: 768, name: 'Laptop Common' },
      { w: 1280, h: 720, name: 'HD 720p' },
      { w: 390, h: 844, name: 'Mobile Portrait' },
    ];

    viewports.forEach(({ w, h, name }) => {
      it(`A5.1. Khung nhìn ${name} (${w}x${h}): Khẳng định 0 dải trắng, phủ 100%, biên chuẩn`, () => {
        const layout = calculateStageLayout(w, h);
        expect(layout.viewportWidth).toBe(w);
        expect(layout.viewportHeight).toBe(h);
        expect(layout.logicalWidth).toBe(w);
        expect(layout.logicalHeight).toBe(h);
        expect(layout.hasLetterbox).toBe(false);
        expect(layout.hasPillarbox).toBe(false);
        expect(layout.offsetX).toBe(0);
        expect(layout.offsetY).toBe(0);

        // Biên xMin, xMax, yMin, yMax đều hợp lệ
        expect(layout.bounds.xMin).toBeGreaterThan(0);
        expect(layout.bounds.xMax).toBeLessThan(w);
        expect(layout.bounds.yMin).toBeGreaterThan(0);
        expect(layout.bounds.yMax).toBeLessThan(h);
      });
    });

    const zoomLevels = [
      { zoom: 0.67, desc: 'Zoom 67%' },
      { zoom: 1.0, desc: 'Zoom 100%' },
      { zoom: 1.25, desc: 'Zoom 125%' },
    ];

    zoomLevels.forEach(({ zoom, desc }) => {
      it(`A5.2. ${desc} ở 1080p: Luôn phủ kín khung nhìn và kẹp biên an toàn`, () => {
        const effW = Math.round(1920 / zoom);
        const effH = Math.round(1080 / zoom);
        const layout = calculateStageLayout(effW, effH);

        expect(layout.hasLetterbox).toBe(false);
        expect(layout.hasPillarbox).toBe(false);
        expect(layout.bounds.width).toBeGreaterThan(100);
        expect(layout.bounds.height).toBeGreaterThan(100);
      });
    });

    it('A5.3. Vào/ra chế độ trình chiếu (P và F11): Trạng thái phản hồi mượt mà không văng lỗi', async () => {
      expect(stage.isPresentation).toBe(false);

      await stage.enterPresentation();
      expect(stage.isPresentation).toBe(true);

      await stage.exitPresentation();
      expect(stage.isPresentation).toBe(false);

      await stage.togglePresentation();
      expect(stage.isPresentation).toBe(true);

      await stage.togglePresentation();
      expect(stage.isPresentation).toBe(false);
    });

    it('A5.4. Mô phỏng 30 lượt di chuyển: 100% điểm đều nằm an toàn trong biên stage.bounds', () => {
      for (let round = 1; round <= 30; round++) {
        const randomX = (Math.random() - 0.5) * 5000;
        const randomY = (Math.random() - 0.5) * 3000;

        const clamped = stage.clamp({ x: randomX, y: randomY });

        expect(clamped.x).toBeGreaterThanOrEqual(stage.bounds.xMin);
        expect(clamped.x).toBeLessThanOrEqual(stage.bounds.xMax);
        expect(clamped.y).toBeGreaterThanOrEqual(stage.bounds.yMin);
        expect(clamped.y).toBeLessThanOrEqual(stage.bounds.yMax);
      }
    });

    it('A5.5. Camera Focus & Reset vẫn hoạt động chuẩn xác với stage.bounds mới', async () => {
      const target = { x: 960, y: 540 };
      await camera.focus([target], { zoom: 1.35, duration: 0, force: true });
      expect(camera.isFocused).toBe(true);

      await camera.reset(0);
      expect(camera.isFocused).toBe(false);
      expect(camera.zoom).toBe(1.0);
    });
  });
});
