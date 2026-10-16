import { describe, it, expect } from 'vitest';
import { buildUfo, UFO_LAYERS, type UFOLayerName } from '../src/modes/ufo/ufo-actor';

describe('MỐC H2: Thứ Tự Layer Chuẩn Xác (UFO_LAYERS 9 Tầng)', () => {
  it('UFO_LAYERS được định nghĩa thành mảng 9 tầng chuẩn từ sau ra trước', () => {
    expect(UFO_LAYERS).toHaveLength(9);
    expect(UFO_LAYERS).toEqual([
      'beam',
      'antenna',
      'cockpitInterior',
      'cowBody',
      'dashboard',
      'joystickAndPaws',
      'dome',
      'saucerHull',
      'hatch',
    ]);
  });

  it('Thứ tự con của container UFO khớp hoàn toàn mảng UFO_LAYERS (cả ufo.container và ufo.bodyContainer)', () => {
    const ufo = buildUfo();

    // 1. Kiểm tra qua ufo.container
    const containerLabels = ufo.container.children.map((c) => c.label);
    expect(containerLabels).toEqual(Array.from(UFO_LAYERS));

    // 2. Kiểm tra qua ufo.bodyContainer
    const bodyLabels = ufo.bodyContainer.children.map((c) => c.label);
    expect(bodyLabels).toEqual(Array.from(UFO_LAYERS));

    ufo.destroy();
  });

  it('Hàm getLayer(name) truy xuất chính xác từng layer container tương ứng theo tên', () => {
    const ufo = buildUfo();

    for (let i = 0; i < UFO_LAYERS.length; i++) {
      const layerName = UFO_LAYERS[i] as UFOLayerName;
      const layer = ufo.getLayer(layerName);
      expect(layer).toBeDefined();
      expect(layer.label).toBe(layerName);
      expect(ufo.container.children[i]).toBe(layer);
    }

    // Ném lỗi khi truyền tên không hợp lệ
    expect(() => ufo.getLayer('unknownLayer' as unknown as UFOLayerName)).toThrow();

    ufo.destroy();
  });

  it('Tương quan Z-Order giữa các tầng thỏa mãn tuyệt đối yêu cầu Mốc H2', () => {
    const ufo = buildUfo();
    const labels = ufo.container.children.map((c) => c.label);

    const beamIdx = labels.indexOf('beam');
    const antennaIdx = labels.indexOf('antenna');
    const interiorIdx = labels.indexOf('cockpitInterior');
    const cowBodyIdx = labels.indexOf('cowBody');
    const dashboardIdx = labels.indexOf('dashboard');
    const joystickIdx = labels.indexOf('joystickAndPaws');
    const domeIdx = labels.indexOf('dome');
    const saucerHullIdx = labels.indexOf('saucerHull');
    const hatchIdx = labels.indexOf('hatch');

    // 1. Tia hút nằm phía sau thân đĩa
    expect(beamIdx).toBeLessThan(saucerHullIdx);

    // 2. Ăng-ten nằm sát đỉnh mái kính, gốc phía sau mái kính
    expect(antennaIdx).toBeLessThan(domeIdx);

    // 3. Phông buồng lái nằm phía sau thân bò
    expect(interiorIdx).toBeLessThan(cowBodyIdx);

    // 4. Thân bò nằm phía sau bảng điều khiển
    expect(cowBodyIdx).toBeLessThan(dashboardIdx);

    // 5. Cần gạt và móng bò nằm TRƯỚC bảng điều khiển (nhìn thấy trọn vẹn, không bị che)
    expect(joystickIdx).toBeGreaterThan(dashboardIdx);

    // 6. Mái kính nằm TRƯỚC cần gạt và móng bò
    expect(domeIdx).toBeGreaterThan(joystickIdx);

    // 7. Thân đĩa vẽ TRÊN CÙNG để che mép đáy mái kính
    expect(saucerHullIdx).toBeGreaterThan(domeIdx);

    // 8. Cửa bụng đĩa nằm trên thân đĩa (ở đáy)
    expect(hatchIdx).toBeGreaterThan(saucerHullIdx);

    ufo.destroy();
  });

  it('UFO trong sandbox cũng dùng chung buildUfo với thứ tự layer khớp 100%', () => {
    // Sandbox khởi tạo UFO bằng buildUfo({ showShadow: true })
    const sandboxUfo = buildUfo({ showShadow: true });
    const appUfo = buildUfo({ showShadow: false });

    const sandboxLabels = sandboxUfo.container.children.map((c) => c.label);
    const appLabels = appUfo.container.children.map((c) => c.label);

    expect(sandboxLabels).toEqual(Array.from(UFO_LAYERS));
    expect(appLabels).toEqual(Array.from(UFO_LAYERS));
    expect(sandboxLabels).toEqual(appLabels);

    sandboxUfo.destroy();
    appUfo.destroy();
  });
});
