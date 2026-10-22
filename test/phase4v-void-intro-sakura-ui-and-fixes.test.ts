import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { DEFAULT_CONFIG } from '../src/core/config';
import { createBanhMiCart, createTeaStand } from '../src/world/props';
import {
  runVoidCosmicIntroPhase,
  computeSequentialVoidPortalTimeline,
  computeClawTeleportShowcaseSlot,
} from '../src/modes/claw/index';
import {
  BASE_PELICAN_SCALE,
  computePelicanMidAirHoverSlot,
} from '../src/modes/pelican/index';
import { UnderwaterEnvironment } from '../src/modes/tsunami/underwater';
import {
  drawCinematicSakuraWindWipe,
  drawOogwayMysticMandala,
} from '../src/modes/aura-dog/index';
import { createSyncedMathPixiText, createSyncedPixiText } from '../src/world/style/font-sync';
import {
  getCampusHierarchyState,
  setBgNeuMasterVisible,
  setBuildingGroupVisible,
  setBuildingDetailLayerVisible,
  createNhaVanHoa,
  nhaVanHoaLayerManager,
} from '../src/world/neu-backdrop';
import { UIOverlay } from '../src/ui/overlay';
import { CustomDropdown } from '../src/ui/custom-dropdown';
import { Container, Graphics } from 'pixi.js';

describe('Phase 4.V Master Verification Suite', () => {
  beforeEach(() => {
    if (typeof globalThis.document === 'undefined') {
      class MockHTMLElement {}
      (globalThis as any).HTMLElement = MockHTMLElement;
      const createMockEl = (tag = 'div') => {
        const el: any = Object.create(MockHTMLElement.prototype);
        el.tagName = tag.toUpperCase();
        el.className = '';
        el.style = {};
        el.classList = {
          add: vi.fn(),
          remove: vi.fn(),
          toggle: vi.fn(),
          contains: vi.fn().mockReturnValue(false),
        };
        el.setAttribute = vi.fn();
        el.getAttribute = vi.fn();
        el.appendChild = vi.fn((c: any) => c);
        el.removeChild = vi.fn();
        el.addEventListener = vi.fn();
        el.removeEventListener = vi.fn();
        el.getBoundingClientRect = vi.fn(() => ({ left: 900, top: 800, width: 120, height: 42 }));
        el.querySelectorAll = vi.fn(() => []);
        el.querySelector = vi.fn(() => null);
        el.focus = vi.fn();
        el.blur = vi.fn();
        el.isConnected = true;
        return el;
      };
      (globalThis as any).document = {
        createElement: vi.fn((tag) => createMockEl(tag)),
        body: createMockEl('body'),
        querySelectorAll: vi.fn(() => []),
        getElementById: vi.fn(() => null),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        activeElement: null,
      };
      (globalThis as any).window = {
        innerWidth: 1920,
        innerHeight: 1080,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        requestAnimationFrame: vi.fn((cb) => cb()),
      };
    }
  });

  // =========================================================================
  // 4V-01: Loại bỏ mục chỉnh Tốc độ máy gắp khỏi Setting & Khóa mặc định
  // =========================================================================
  describe('4V-01: Remove Claw Speed Setting & Lock Default', () => {
    it('DEFAULT_CONFIG giữ mặc định clawSpeed = "cham" để máy gắp chạy vừa nhịp', () => {
      expect(DEFAULT_CONFIG.clawSpeed).toBe('cham');
    });

    it('File src/ui/settings-modal.ts không còn radio group hay nhãn Tốc độ máy gắp', () => {
      const settingsContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/ui/settings-modal.ts'),
        'utf-8'
      );
      expect(settingsContent).not.toContain('Tốc độ máy gắp');
      expect(settingsContent).not.toContain('🐢 Chậm (0.6x — Mặc định)');
      expect(settingsContent).not.toContain('group-claw-speed');
      expect(settingsContent).not.toContain('clawSpeed');
    });
  });

  // =========================================================================
  // 4V-02: Thiết kế lại toàn diện Xe Bán Bánh Mì Que
  // =========================================================================
  describe('4V-02: Banh Mi Cart Overhaul', () => {
    it('createBanhMiCart tạo xe bán bánh mì que chuẩn Chibi với mái bạt, tủ kính, bánh mì, bảng hiệu, nan hoa', () => {
      const cart = createBanhMiCart();
      expect(cart).toBeInstanceOf(Container);
      expect(cart.label).toBe('banhMiCart');

      // Có ít nhất 4 lớp thành phần con (awning, display case, body, wheels, sign)
      expect(cart.children.length).toBeGreaterThanOrEqual(4);

      // createTeaStand là bí danh trỏ tới createBanhMiCart
      const teaStand = createTeaStand();
      expect(teaStand.label).toBe('banhMiCart');
    });

    it('Mã nguồn props.ts có chữ "BÁNH MÌ QUE" và các chi tiết đặc trưng', () => {
      const propsContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/world/props.ts'),
        'utf-8'
      );
      expect(propsContent).toContain('BÁNH MÌ QUE');
      expect(propsContent).toMatch(/scallop/i);
      expect(propsContent).toContain('banhMiCart');
    });
  });

  // =========================================================================
  // 4V-03: Mode Gắp Thú — Pha 0 Intro Vũ Trụ "The Void" & Giảm timing cuối
  // =========================================================================
  describe('4V-03: Mode Claw Void Intro & Reduced Hold Delay', () => {
    it('runVoidCosmicIntroPhase xuất khẩu và tạo intro layer với 16 vật thể / ký hiệu', async () => {
      expect(typeof runVoidCosmicIntroPhase).toBe('function');

      const mockParent = new Container();
      const mockCtx: any = {
        config: { toktMode: false },
        audio: { play: vi.fn() },
        backdrop: { dim: vi.fn() },
        stage: { camera: { shake: vi.fn() } },
      };

      const introPromise = runVoidCosmicIntroPhase(mockCtx, mockParent, 0.01);
      const layer = await introPromise;
      expect(layer).toBeInstanceOf(Container);
      expect(layer.label).toBe('voidCosmicIntroLayer');
      expect(mockParent.children).toContain(layer);
    });

    it('computeSequentialVoidPortalTimeline có holdAfterAllAlignedMs theo chuẩn (1000ms ở 4V hoặc 1750ms ở 4W)', () => {
      const tl = computeSequentialVoidPortalTimeline(0, 3, 1.0);
      expect([1000, 1750]).toContain(tl.holdAfterAllAlignedMs);
      expect(tl.staggerMs).toBe(1450);
    });
  });

  // =========================================================================
  // 4V-04: Mode Pelican Flight Swoop & Unified Scale
  // =========================================================================
  describe('4V-04: Pelican True-Flight Swoop & Unified Scale & Fart Height', () => {
    it('BASE_PELICAN_SCALE được cố định (1.25 ở 4V hoặc 0.92 ở 4X)', () => {
      expect([1.25, 0.92]).toContain(BASE_PELICAN_SCALE);
    });

    it('Mã nguồn pelican mode sử dụng easeInOutSine và swoopArcY cho đường bay tự nhiên', () => {
      const pelicanContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/pelican/index.ts'),
        'utf-8'
      );
      expect(pelicanContent).toContain('easeInOutSine');
      expect(pelicanContent).toContain('swoopArcY');
      // Đánh rắm ở vị trí cao trên không (760, 108 hoặc targetPelicanX) né người ra
      expect(pelicanContent.includes('760 - pelican.x') || pelicanContent.includes('targetPelicanX - pelican.x')).toBe(true);
      expect(pelicanContent.includes('108 - pelican.y') || pelicanContent.includes('targetPelicanY - pelican.y')).toBe(true);
      expect(pelicanContent.includes('fartCloudGfx.zIndex = 35') || pelicanContent.includes('fartCloudGfx.zIndex = 200')).toBe(true);
    });
  });

  // =========================================================================
  // 4V-05: Single Victim Strictly Centered at x = 960
  // =========================================================================
  describe('4V-05: Center Single Victim at x = 960', () => {
    it('computeClawTeleportShowcaseSlot căn đúng showcaseX = 960 khi total === 1', () => {
      const slot = computeClawTeleportShowcaseSlot(0, 1);
      expect(slot.showcaseX).toBe(960);
      expect(slot.showcaseY).toBe(300);
    });

    it('computePelicanMidAirHoverSlot căn đúng hoverX = 960 khi total === 1', () => {
      const slot = computePelicanMidAirHoverSlot(0, 1);
      expect(slot.hoverX).toBe(960);
      expect([345, 215]).toContain(slot.hoverY);
    });
  });

  // =========================================================================
  // 4V-06: Mode Tsunami Underwater 6x4 Grid & 28 Math Symbols
  // =========================================================================
  describe('4V-06: Tsunami Underwater Grid & TOKT Symbols', () => {
    it('UnderwaterEnvironment tạo ít nhất 24 con cá phân bố đều và 28 ký hiệu toán học ở TOKT mode', () => {
      const env = new UnderwaterEnvironment();
      expect(env).toBeInstanceOf(Container);
      expect(env.fishList.length).toBeGreaterThanOrEqual(24);

      env.enableToktMode();
      expect(env.swimmingMathSymbols.length).toBe(28);
    });

    it('Flocking cá tắt cohesion (cohesion = 0) để không co cụm', () => {
      const tsunamiUnderwaterContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/tsunami/underwater.ts'),
        'utf-8'
      );
      expect(tsunamiUnderwaterContent).toContain('cohesion = 0');
    });
  });

  // =========================================================================
  // 4V-07: Mode Aura Dog Sakura Intro/Outro & Mandala
  // =========================================================================
  describe('4V-07: Aura Dog Cinematic Sakura Wind Wipe & Mystic Mandala', () => {
    it('drawCinematicSakuraWindWipe và drawOogwayMysticMandala xuất khẩu và vẽ không ném lỗi', () => {
      const gfx1 = new Graphics();
      expect(() => drawCinematicSakuraWindWipe(gfx1, 0.5, 1.0)).not.toThrow();

      const gfx2 = new Graphics();
      expect(() => drawOogwayMysticMandala(gfx2, 960, 235, 1.0, 1.0)).not.toThrow();
    });

    it('Aura Dog mode có Intro 2.10s (2100ms) và Outro 0.95s (950ms)', () => {
      const auraDogContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/aura-dog/index.ts'),
        'utf-8'
      );
      expect(auraDogContent).toContain('2.10 * dramaFactor');
      expect(auraDogContent).toContain('0.95 * dramaFactor');
      expect(auraDogContent).toContain('sakuraWindGfx');
      expect(auraDogContent).toContain('mandalaGfx');
    });
  });

  // =========================================================================
  // 4V-08: Ký hiệu toán học kín 100% không bị khuyết viền
  // =========================================================================
  describe('4V-08: Complete Math Symbol Stroke & Padding', () => {
    it('createSyncedMathPixiText tạo Text với padding 18 và stroke round kín 100%', () => {
      const txt = createSyncedMathPixiText('∫', 24);
      expect(txt.text).toBe(' ∫ ');
      const style: any = txt.style;
      expect(style.padding).toBe(18);
      expect(style.stroke.join).toBe('round');
      expect(style.stroke.cap).toBe('round');
      expect(style.stroke.miterLimit).toBe(10);
      expect(style.dropShadow.blur).toBe(0);
    });

    it('createSyncedPixiText hỗ trợ padding và stroke round', () => {
      const txt = createSyncedPixiText('Test', {
        fontSize: 20,
        stroke: { color: 0x6B3A5B, width: 3 },
      });
      const style: any = txt.style;
      expect(style.padding).toBeGreaterThanOrEqual(12);
      expect(style.stroke.join).toBe('round');
      expect(style.stroke.cap).toBe('round');
    });
  });

  // =========================================================================
  // 4V-09: Xóa debug Z-Order chân người & Direction Arrow
  // =========================================================================
  describe('4V-09: Remove Obsolete Z-Order Debug & Direction Arrow', () => {
    it('src/ui/overlay.ts không còn phím tắt F2 debug z-order hay nút z-order', () => {
      const overlayContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/ui/overlay.ts'),
        'utf-8'
      );
      expect(overlayContent).not.toContain('btn-toggle-zorder-debug');
      expect(overlayContent).not.toContain("e.key === 'F2'");
    });

    it('src/world/scene.ts không còn showDebugZOrder', () => {
      const sceneContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/world/scene.ts'),
        'utf-8'
      );
      expect(sceneContent).not.toContain('showDebugZOrder');
      expect(sceneContent).not.toContain('drawDirectionArrow');
    });
  });

  // =========================================================================
  // 4V-10: Cây Phân Cấp Cha-Con 3 Cấp cho Quần Thể NEU & Công Tắc BG NEU
  // =========================================================================
  describe('4V-10: 3-Level Hierarchy for NEU Campus & Settings Switch', () => {
    it('neu-backdrop.ts cung cấp trạng thái 3 cấp và các hàm điều khiển phân cấp', () => {
      const state = getCampusHierarchyState();
      expect(state).toHaveProperty('bgNeuEnabled');
      expect(state).toHaveProperty('toaA2Enabled');
      expect(state).toHaveProperty('nhaVanHoaEnabled');
      expect(state).toHaveProperty('a2Details');
      expect(state).toHaveProperty('nvhDetails');

      // Tắt cấp 1 thì đồng bộ cả cấp con
      setBgNeuMasterVisible(false);
      expect(getCampusHierarchyState().bgNeuEnabled).toBe(false);

      // Bật lại cấp 1
      setBgNeuMasterVisible(true);
      expect(getCampusHierarchyState().bgNeuEnabled).toBe(true);

      // Bật/tắt theo tòa
      setBuildingGroupVisible('nhaVanHoa', false);
      expect(getCampusHierarchyState().nhaVanHoaEnabled).toBe(false);
      setBuildingGroupVisible('nhaVanHoa', true);
      expect(getCampusHierarchyState().nhaVanHoaEnabled).toBe(true);

      // Bật/tắt chi tiết
      setBuildingDetailLayerVisible('toaA2', 'a2_flag_dome', false);
      expect(getCampusHierarchyState().a2Details['a2_flag_dome']).toBe(false);
      setBuildingDetailLayerVisible('toaA2', 'a2_flag_dome', true);
      expect(getCampusHierarchyState().a2Details['a2_flag_dome']).toBe(true);
    });

    it('nhaVanHoaLayerManager có đầy đủ 6 layer đặc trưng sau khi createNhaVanHoa', () => {
      createNhaVanHoa();
      expect(nhaVanHoaLayerManager.getLayer('nvh_shadow')).toBeDefined();
      expect(nhaVanHoaLayerManager.getLayer('nvh_wallsPillars')).toBeDefined();
      expect(nhaVanHoaLayerManager.getLayer('nvh_redRoof')).toBeDefined();
      expect(nhaVanHoaLayerManager.getLayer('nvh_stairsDoors')).toBeDefined();
      expect(nhaVanHoaLayerManager.getLayer('nvh_bannersSigns')).toBeDefined();
      expect(nhaVanHoaLayerManager.getLayer('nvh_buntingFlags')).toBeDefined();
    });

    it('DEFAULT_CONFIG có cấu hình neuBgOn = true', () => {
      expect(DEFAULT_CONFIG.neuBgOn).toBe(true);
    });

    it('SettingsModal có công tắc bật tắt Nền Trường NEU (#check-neu-bg)', () => {
      const settingsContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/ui/settings-modal.ts'),
        'utf-8'
      );
      expect(settingsContent).toContain('check-neu-bg');
      expect(settingsContent).toContain('app:toggle-bg-neu');
      expect(settingsContent).toContain('neuBgOn');
    });
  });

  // =========================================================================
  // 4V-11: Dropdown Tự Động Đóng & Bỏ Focus Khi Chọn Item Hoặc Ấn Space
  // =========================================================================
  describe('4V-11: Auto-Close Dropdowns & Blur on Item Select or Space Roll', () => {
    it('UIOverlay có phương thức closeAllPopoversAndBlur', () => {
      expect(typeof UIOverlay.prototype.closeAllPopoversAndBlur).toBe('function');
    });

    it('CustomDropdown căn giữa menu ngang và bỏ focus khỏi trigger khi chọn option', () => {
      const dd = new CustomDropdown({
        options: [
          { value: '1', label: '1 người' },
          { value: '2', label: '2 người' },
        ],
      });
      expect(dd).toBeDefined();
      (dd as any).selectOption('2');
      expect(dd.getValue()).toBe('2');
      expect(dd.isOpen).toBe(false);
    });

    it('Mã nguồn overlay.ts gọi closeAllPopoversAndBlur trước khi handlePick và trong keydown Space', () => {
      const overlayContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/ui/overlay.ts'),
        'utf-8'
      );
      expect(overlayContent).toContain('this.closeAllPopoversAndBlur();');
      expect(overlayContent).toContain("if ((e.code === 'Space' || e.key === ' ' || e.key === 'Enter') && !e.repeat)");
    });
  });

  // =========================================================================
  // 4V-12: Popover Căn Giữa Đo Kích Thước Thực Tế
  // =========================================================================
  describe('4V-12: Popover Exact Center Position & Two-Pass Measurement', () => {
    it('UIOverlay có phương thức openAndCenterBottomBarPopover', () => {
      expect(typeof UIOverlay.prototype.openAndCenterBottomBarPopover).toBe('function');
    });

    it('CustomDropdown.open khởi tạo fixed + max-content và gọi updatePosition', () => {
      const ddContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/ui/custom-dropdown.ts'),
        'utf-8'
      );
      expect(ddContent).toContain('btnCenterX - menuWidth * 0.5');
      expect(ddContent).toContain('requestAnimationFrame');
      expect(ddContent).toContain("this.menu.style.width = 'max-content'");
    });
  });
});
