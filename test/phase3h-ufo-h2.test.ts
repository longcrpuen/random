import { describe, it, expect } from 'vitest';
import { buildUfo, UFO_LAYERS, type UFOLayerName } from '../src/modes/ufo/ufo-actor';

describe('MỐC H2: Thứ Tự Layer Chuẩn Xác (UFO_LAYERS 10 Tầng theo 3i-I1)', () => {
  it('UFO_LAYERS được định nghĩa thành mảng 10 tầng chuẩn từ sau ra trước khớp sandbox/ufo.html', () => {
    expect(UFO_LAYERS).toHaveLength(10);
    expect(UFO_LAYERS).toEqual([
      'beam',
      'shadow',
      'saucerBack',
      'cockpitInterior',
      'pilot',
      'dome',
      'saucerFront',
      'antenna',
      'hatch',
      'lights',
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

  it('Tương quan Z-Order giữa các tầng thỏa mãn tuyệt đối yêu cầu Mốc H2 & 3i-I1', () => {
    const ufo = buildUfo();
    const labels = ufo.container.children.map((c) => c.label);

    const beamIdx = labels.indexOf('beam');
    const saucerBackIdx = labels.indexOf('saucerBack');
    const interiorIdx = labels.indexOf('cockpitInterior');
    const pilotIdx = labels.indexOf('pilot');
    const domeIdx = labels.indexOf('dome');
    const saucerFrontIdx = labels.indexOf('saucerFront');
    const antennaIdx = labels.indexOf('antenna');
    const hatchIdx = labels.indexOf('hatch');
    const lightsIdx = labels.indexOf('lights');

    // 1. Tia hút nằm phía sau thân đĩa
    expect(beamIdx).toBeLessThan(saucerFrontIdx);

    // 2. Mặt sau thân đĩa nằm sau buồng lái
    expect(saucerBackIdx).toBeLessThan(interiorIdx);

    // 3. Phông buồng lái nằm phía sau thân bò
    expect(interiorIdx).toBeLessThan(pilotIdx);

    // 4. Bò nằm phía dưới vòm kính
    expect(pilotIdx).toBeLessThan(domeIdx);

    // 5. Thân đĩa trước (saucerFront) che mép đáy mái kính
    expect(saucerFrontIdx).toBeGreaterThan(domeIdx);

    // 6. Ăng ten cắm trên thân đĩa / vòm kính
    expect(antennaIdx).toBeGreaterThan(saucerFrontIdx);

    // 7. Cửa bụng đĩa nằm trên thân đĩa (ở đáy)
    expect(hatchIdx).toBeGreaterThan(saucerFrontIdx);

    // 8. Đèn neon nằm lớp trên cùng
    expect(lightsIdx).toBeGreaterThan(hatchIdx);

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
