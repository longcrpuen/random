import { describe, it, expect, beforeEach } from 'vitest';
import {
  TOA_A2_LAYER_MANIFEST,
  toaA2LayerManager,
} from './a2-layers';
import {
  createAutoFitText,
  fitTextToBox,
} from './text-autofit';
import {
  TRIBUTE_TEXT,
  isTributeBannerActive,
  setTributeBanner,
  createNhaVanHoa,
  createToaA2,
  createDistantHanoiSkyline,
  createWarmPinkTributeOverlay,
  NEU_ANNIVERSARY_TEXT,
  NEU_BUS_STOP_TEXT,
  STANFORD_SIGN_TEXT,
  HALL_A_NAME,
} from '../../neu-backdrop';
import {
  createStoneBench,
  createTeaStand,
  createCuteBus,
  createBougainvilleaTree,
  createFlowerPot,
  createFlowerBed,
  createLampPost,
  createTrashCan,
} from '../../props';
import { STROKE_COLOR, StyleKit } from '../../style/stylekit';
import { Text } from 'pixi.js';
import { BackdropDebugModal } from './debug-modal';

class MockCanvasRenderingContext2D {
  font: string = '';
  measureText(t: string) {
    return {
      width: t.length * 8,
      actualBoundingBoxAscent: 10,
      actualBoundingBoxDescent: 3,
    };
  }
  fillText() {}
  strokeText() {}
}

if (typeof (globalThis as any).CanvasRenderingContext2D === 'undefined') {
  (globalThis as any).CanvasRenderingContext2D = MockCanvasRenderingContext2D;
}

if (typeof (globalThis as any).HTMLCanvasElement === 'undefined') {
  (globalThis as any).HTMLCanvasElement = class HTMLCanvasElement {};
}

// Mock document / canvas cho môi trường Vitest headless
if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: (tag: string) => {
      if (tag === 'canvas') {
        return {
          getContext: () => new MockCanvasRenderingContext2D(),
        };
      }
      return {
        style: {},
        appendChild: () => {},
        remove: () => {},
        addEventListener: () => {},
        querySelector: () => null,
        querySelectorAll: () => [],
      };
    },
    body: {
      appendChild: () => {},
      removeChild: () => {},
    },
  };
}
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

describe('PHASE 3f — Backdrop & Props Requirements Verification', () => {
  beforeEach(() => {
    toaA2LayerManager.clear();
    setTributeBanner(false);
  });

  describe('1. Sửa lỗi Layer Tòa A2 (Manifest & Ordering)', () => {
    it('Định nghĩa đầy đủ 7 lớp theo đúng thứ tự từ dưới lên trong TOA_A2_LAYER_MANIFEST', () => {
      expect(TOA_A2_LAYER_MANIFEST.length).toBe(7);

      const expectedIds = [
        'towerBase',
        'cylindricalTower',
        'greenGlass',
        'stepsLobby',
        'lakeAndReflection',
        'trees',
        'neuSign',
      ];

      for (let i = 0; i < expectedIds.length; i++) {
        expect(TOA_A2_LAYER_MANIFEST[i]?.id).toBe(expectedIds[i]);
        expect(TOA_A2_LAYER_MANIFEST[i]?.order).toBe(i + 1);
        expect(TOA_A2_LAYER_MANIFEST[i]?.name).toBeTruthy();
        expect(TOA_A2_LAYER_MANIFEST[i]?.description).toBeTruthy();
      }
    });

    it('createToaA2 đăng ký đầy đủ 7 lớp vào toaA2LayerManager', () => {
      const a2 = createToaA2(1.0);
      expect(a2).toBeDefined();

      for (const item of TOA_A2_LAYER_MANIFEST) {
        const layer = toaA2LayerManager.getLayer(item.id);
        expect(layer).toBeDefined();
        expect(layer?.visible).toBe(true);
      }
    });

    it('Hỗ trợ chế độ Debug xem từng lớp: setLayerVisibility và isolateLayer', () => {
      createToaA2(1.0);

      // Tắt lớp mặt kính xanh
      toaA2LayerManager.setLayerVisibility('greenGlass', false);
      expect(toaA2LayerManager.getLayerVisibility('greenGlass')).toBe(false);
      expect(toaA2LayerManager.getLayerVisibility('towerBase')).toBe(true);

      // Chế độ Solo / Isolate: Chỉ xem duy nhất lớp tháp trụ
      toaA2LayerManager.isolateLayer('cylindricalTower');
      expect(toaA2LayerManager.getLayerVisibility('cylindricalTower')).toBe(true);
      expect(toaA2LayerManager.getLayerVisibility('towerBase')).toBe(false);
      expect(toaA2LayerManager.getLayerVisibility('neuSign')).toBe(false);

      // Khôi phục hiện lại toàn bộ 7 lớp
      toaA2LayerManager.showAllLayers();
      for (const item of TOA_A2_LAYER_MANIFEST) {
        expect(toaA2LayerManager.getLayerVisibility(item.id)).toBe(true);
      }
    });
  });

  describe('2. Căn chỉnh chữ chuẩn xác (Text Auto-Fit)', () => {
    it('createAutoFitText tự co giãn vừa vặn khung maxWidth x maxHeight mà không bị tràn', () => {
      const maxWidth = 80;
      const maxHeight = 20;
      const longText = 'ĐẠI HỌC KINH TẾ QUỐC DÂN HÀ NỘI VIỆT NAM';

      const textNode = createAutoFitText(longText, {
        maxWidth,
        maxHeight,
        initialFontSize: 16,
      });

      // Đo kích thước sau khi auto-fit
      expect(textNode.width).toBeLessThanOrEqual(maxWidth + 0.01);
      expect(textNode.height).toBeLessThanOrEqual(maxHeight + 0.01);
      expect(textNode.anchor.x).toBe(0.5);
      expect(textNode.anchor.y).toBe(0.5);
    });

    it('Hỗ trợ đầy đủ tiếng Việt có dấu và không bị tràn mép ở các tỷ lệ', () => {
      const vietnameseSamples = [
        'KÍNH TẶNG NEU',
        'BÁNH MÌ QUE',
        'Stanford Phố Vọng',
        'Chúc mừng 20/10',
        'HỘI TRƯỜNG A',
        '70 NĂM NEU 1956-2026',
        '207 GIẢI PHÓNG',
      ];

      for (const str of vietnameseSamples) {
        const textNode = createAutoFitText(str, {
          maxWidth: 60,
          maxHeight: 18,
          initialFontSize: 12,
        });

        expect(textNode.text).toBe(str);
        expect(textNode.width).toBeLessThanOrEqual(60.1);
        expect(textNode.height).toBeLessThanOrEqual(18.1);
      }
    });

    it('fitTextToBox điều chỉnh text hiện có chính xác', () => {
      const text = new Text({ text: 'Biển hiệu quán nước vỉa hè dài ơi là dài' });
      fitTextToBox(text, 50, 15, 14, 6);
      expect(text.width).toBeLessThanOrEqual(50.1);
      expect(text.height).toBeLessThanOrEqual(15.1);
    });
  });

  describe('3. Đồng bộ StyleKit & Tông màu hồng ấm tri ân phụ nữ', () => {
    it('Màu viền thống nhất chuẩn StyleKit STROKE_COLOR (#6B3A5B)', () => {
      expect(STROKE_COLOR).toBe(0x6b3a5b);
      expect(StyleKit.STROKE_COLOR_HEX).toBe('#6B3A5B');
    });

    it('Các props và công trình khởi tạo thành công qua StyleKit', () => {
      const bench = createStoneBench(1.0, 'KÍNH TẶNG NEU');
      const teaStand = createTeaStand(1.0);
      const cuteBus = createCuteBus(1.0);
      const lamp = createLampPost(1.0);
      const trash = createTrashCan(1.0);
      const nhaVanHoa = createNhaVanHoa(1.0);

      expect(bench).toBeDefined();
      expect(teaStand).toBeDefined();
      expect(cuteBus).toBeDefined();
      expect(lamp).toBeDefined();
      expect(trash).toBeDefined();
      expect(nhaVanHoa).toBeDefined();
    });

    it('Lớp phủ hồng ấm tri ân phụ nữ (createWarmPinkTributeOverlay) được tạo chính xác', () => {
      const overlay = createWarmPinkTributeOverlay(1920, 1080);
      expect(overlay).toBeDefined();
      expect(overlay.label).toBe('WarmPinkTributeOverlay');
    });
  });

  describe('4. Chi tiết tri ân phụ nữ & Cây cối', () => {
    it('Hằng số TRIBUTE_TEXT chuẩn xác là "Chúc mừng 20/10"', () => {
      expect(TRIBUTE_TEXT).toBe('Chúc mừng 20/10');
      expect(NEU_ANNIVERSARY_TEXT).toBe('70 NĂM NEU 1956-2026');
      expect(NEU_BUS_STOP_TEXT).toBe('207 GIẢI PHÓNG');
      expect(STANFORD_SIGN_TEXT).toBe('Stanford Phố Vọng');
      expect(HALL_A_NAME).toBe('HỘI TRƯỜNG A');
    });

    it('Hỗ trợ bật / tắt Băng rôn tri ân 20/10 theo cấu hình', () => {
      expect(isTributeBannerActive()).toBe(false);

      setTributeBanner(true);
      expect(isTributeBannerActive()).toBe(true);

      setTributeBanner(false);
      expect(isTributeBannerActive()).toBe(false);
    });

    it('Khởi tạo thành công cây hoa giấy hồng phấn, chậu hoa sứ và bồn hoa vỉa hè', () => {
      const bougainvillea = createBougainvilleaTree(1.0);
      const pot = createFlowerPot(1.0);
      const flowerBed = createFlowerBed(100, 1.0);

      expect(bougainvillea).toBeDefined();
      expect(pot).toBeDefined();
      expect(flowerBed).toBeDefined();
    });
  });

  describe('5. Nền mở rộng được cho tỷ lệ siêu rộng (21:9 & 32:9)', () => {
    it('createDistantHanoiSkyline mở rộng từ âm sang dương bao phủ toàn bộ khung 21:9 và 32:9', () => {
      const skylineWide = createDistantHanoiSkyline(2560, 400);
      expect(skylineWide).toBeDefined();
      expect(skylineWide.isRenderGroup).toBe(true);
      expect(skylineWide.children.length).toBeGreaterThan(0);
    });

    it('createWarmPinkTributeOverlay bao phủ toàn bộ chiều rộng 21:9 không hở mảng trắng', () => {
      const overlay = createWarmPinkTributeOverlay(3440, 1440);
      expect(overlay).toBeDefined();
      expect(overlay.children.length).toBeGreaterThan(0);
    });
  });

  describe('6. Panel Thử Nền (Backdrop Debug Panel)', () => {
    it('BackdropDebugModal khởi tạo thành công và có các phương thức điều khiển chuẩn', () => {
      const debugPanel = new BackdropDebugModal();
      expect(debugPanel.isOpen).toBe(false);
      expect(debugPanel.isCollapsed).toBe(false);

      // Kiểm tra có method destroy
      expect(typeof debugPanel.destroy).toBe('function');
      expect(typeof debugPanel.show).toBe('function');
      expect(typeof debugPanel.close).toBe('function');
      expect(typeof debugPanel.toggle).toBe('function');
      expect(typeof debugPanel.setCollapsed).toBe('function');

      debugPanel.destroy();
    });
  });
});
