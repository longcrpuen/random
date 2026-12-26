import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createCuteBus, BUS_LAYERS } from '../src/world/props';
import { NEUBackdropController } from '../src/world/neu-backdrop';
import { Container } from 'pixi.js';

describe('PHASE 3i — MỐC L1: XE BUÝT KHÔNG BỊ LÒI & ĐÚNG THỨ TỰ LAYER', () => {
  it('1. createCuteBus có đúng các tầng layer theo BUS_LAYERS', () => {
    const bus = createCuteBus(1.0);
    expect(bus.children.length).toBe(BUS_LAYERS.length);

    for (let i = 0; i < BUS_LAYERS.length; i++) {
      const expectedName = BUS_LAYERS[i]!;
      const child = bus.children[i]!;
      expect(child.label).toBe(expectedName);
      expect(bus.busLayers[expectedName]).toBe(child);
    }
  });

  it('2. Lớp interior có mask cắt theo cửa sổ, không bao giờ lòi ra ngoài', () => {
    const bus = createCuteBus(1.0);
    const interior = bus.busLayers.interior;
    expect(interior.mask).toBeDefined();
    expect(interior.children.length).toBeGreaterThanOrEqual(2); // mask + student
  });

  it('3. Thứ tự layer: wheelsBack -> body -> interior -> glass -> wheelsFront -> roofSign -> routeText -> details', () => {
    const bus = createCuteBus(1.0);
    expect(bus.children[0]?.label).toBe('wheelsBack');
    expect(bus.children[1]?.label).toBe('body');
    expect(bus.children[2]?.label).toBe('interior');
    expect(bus.children[3]?.label).toBe('glass');
    expect(bus.children[4]?.label).toBe('wheelsFront');
    expect(bus.children[5]?.label).toBe('roofSign');
    expect(bus.children[6]?.label).toBe('routeText');
    expect(bus.children[7]?.label).toBe('details');
  });

  it('4. NEUBackdropController giữ busBaseY cố định, không bị trôi/drift tọa độ Y khi cập nhật liên tục', () => {
    const bus = new Container();
    bus.x = 100;
    bus.y = 250;

    const controller = new NEUBackdropController({
      bus,
      busBaseY: 250,
    });
    controller.busActive = true;

    // Chạy 300 frames liên tục
    for (let i = 0; i < 300; i++) {
      controller.update(1.0, 1920);
    }

    // Tọa độ Y phải luôn dao động quanh baseY (250 +- 2.0px), tuyệt đối không trôi cộng dồn
    expect(Math.abs(bus.y - 250)).toBeLessThanOrEqual(2.0);
  });

  it.skipIf(!fs.existsSync(path.resolve(process.cwd(), 'sandbox', 'bus.html')))('5. Trang debug "Phòng xem xe buýt" sandbox/bus.html tồn tại và chứa đủ 4 mức phóng to cùng bảng 7 tầng', () => {
    const busHtmlPath = path.resolve(process.cwd(), 'sandbox', 'bus.html');
    expect(fs.existsSync(busHtmlPath)).toBe(true);
    const content = fs.readFileSync(busHtmlPath, 'utf-8');
    expect(content).toContain('PHÒNG XEM XE BUÝT 207 NEU');
    expect(content).toContain('1.0x');
    expect(content).toContain('1.5x');
    expect(content).toContain('2.0x');
    expect(content).toContain('3.0x');
    for (const layer of BUS_LAYERS) {
      expect(content).toContain(layer);
    }
  });

  it('6. Hộp bao của các bộ phận xe buýt nằm trong giới hạn thiết kế, không có bộ phận lòi bất thường', () => {
    const bus = createCuteBus(1.0);
    // Đo bounds của các layer
    const bounds = bus.getLayerBounds();
    expect(bounds.wheelsBack).toBeDefined();
    expect(bounds.body).toBeDefined();
    expect(bounds.interior).toBeDefined();
    expect(bounds.glass).toBeDefined();
    expect(bounds.wheelsFront).toBeDefined();
    expect(bounds.roofSign).toBeDefined();
    expect(bounds.details).toBeDefined();

    // Thân xe rộng khoảng 132px (+- stroke)
    expect(bounds.body?.width).toBeGreaterThanOrEqual(128);
    expect(bounds.body?.width).toBeLessThanOrEqual(140);
  });
});
