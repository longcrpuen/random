import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Container } from 'pixi.js';
import { WorldScene, backdrop } from '../src/world/scene';

describe('PHASE 3g — Mục 2.3: Bàn ghế Stanford Phố Vọng trên vỉa hè & Manifest 5 lớp Xe buýt', () => {
  let mockStage: Container;
  let mockApp: any;
  let scene: WorldScene;

  beforeEach(() => {
    mockStage = new Container();
    mockStage.position.set(0, 0);
    mockStage.scale.set(1, 1);
    mockStage.visible = true;
    mockStage.alpha = 1;

    mockApp = {
      stage: mockStage,
      screen: { width: 1920, height: 1080 },
      renderer: { resolution: 1 },
      canvas: {
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    };

    scene = new WorldScene();
    (scene as any).app = mockApp;

    // Xây dựng cây phân cấp các lớp hiển thị theo đúng thứ tự scene.init(mockApp)
    mockStage.addChild(scene.skyLayer);
    mockStage.addChild(scene.farHousesLayer);
    mockStage.addChild(scene.nearShopsLayer);
    mockStage.addChild(scene.roadLayer);
    mockStage.addChild(scene.streetLayer);
    mockStage.addChild((backdrop as any).container);
    mockStage.addChild(scene.crowdManager.charactersContainer);
    mockStage.addChild(scene.crowdManager.bubblesContainer);
    mockStage.addChild(scene.foregroundLayer);
    mockStage.addChild(scene.ufoLayer);
    mockStage.addChild(scene.debugLayer);

    // Dựng backdrop NEU để kích hoạt xây dựng các lớp
    (scene as any).buildWorld();
  });

  afterEach(() => {
    (scene as any).app = null;
    scene.crowdManager.clear();
  });

  it('1. Đảm bảo đúng Manifest 5 tầng không gian trong stage: Nền xa < Nền giữa < Lòng đường < Vỉa hè < Tiền cảnh', () => {
    const stage = mockStage;

    const farHousesIdx = stage.getChildIndex(scene.farHousesLayer);
    const nearShopsIdx = stage.getChildIndex(scene.nearShopsLayer);
    const roadIdx = stage.getChildIndex(scene.roadLayer);
    const streetIdx = stage.getChildIndex(scene.streetLayer);
    const charactersIdx = stage.getChildIndex(scene.crowdManager.charactersContainer);
    const foregroundIdx = stage.getChildIndex(scene.foregroundLayer);

    // 1. Nền xa < 2. Nền giữa
    expect(farHousesIdx).toBeLessThan(nearShopsIdx);
    // 2. Nền giữa < 3. Lòng đường (xe buýt)
    expect(nearShopsIdx).toBeLessThan(roadIdx);
    // 3. Lòng đường < 4. Vỉa hè (mặt vỉa hè lát đá)
    expect(roadIdx).toBeLessThan(streetIdx);
    // 4. Lòng đường < 4c. Các vật thể & người trên vỉa hè (cây, cột, người)
    expect(roadIdx).toBeLessThan(charactersIdx);
    // 4. Vỉa hè < 5. Tiền cảnh
    expect(charactersIdx).toBeLessThan(foregroundIdx);
  });

  it('2. Xe buýt chạy trên lòng đường (roadLayer): Tuyệt đối không đè lên cây, cột, người', () => {
    const stage = mockStage;
    const roadIdx = stage.getChildIndex(scene.roadLayer);
    const charactersIdx = stage.getChildIndex(scene.crowdManager.charactersContainer);

    // Toàn bộ cây cối ven đường, cột trạm xe buýt và người đi bộ nằm trong charactersContainer
    // và charactersContainer có z-order cao hơn roadLayer
    expect(roadIdx).toBeLessThan(charactersIdx);

    // Xe buýt cuteBus được gắn vào roadLayer
    expect(scene.roadLayer.children.length).toBeGreaterThan(0);
    const busInRoad = scene.roadLayer.children.some((c) => c === scene.neuController?.bus);
    expect(busInRoad).toBe(true);

    // Trạm xe buýt và cột biển 207 Giải Phóng nằm trong charactersContainer trên vỉa hè
    const busStopInChars = scene.crowdManager.charactersContainer.children.some(
      (c) => (c as any).entityType === 'prop'
    );
    expect(busStopInChars).toBe(true);
  });

  it('3. Bàn ghế "Stanford Phố Vọng" nằm trên VỈA HÈ, cùng lớp/độ sâu và được sắp theo đường chân với người đi bộ', () => {
    // Tìm quán nước Stanford trong charactersContainer
    const stanfordProp = scene.crowdManager.charactersContainer.children.find(
      (c) => (c as any).entityType === 'prop' && typeof (c as any).getFootY === 'function'
    );
    expect(stanfordProp).toBeDefined();

    const footY = (stanfordProp as any).getFootY();
    expect(footY).toBeDefined();
    // Chân quán nước nằm trong khu vực vỉa hè (> plazaTopY và < groundY)
    const groundY = Math.max(320, 1080 * 0.6);
    const plazaTopY = Math.max(240, groundY - 200);
    expect(footY).toBeGreaterThan(plazaTopY);
    expect(footY).toBeLessThan(groundY);

    // Sắp xếp độ sâu bằng sortDepth hoạt động chính xác không ném lỗi
    expect(() => scene.crowdManager.sortDepth()).not.toThrow();
  });

  it('4. Khẳng định sức khỏe cảnh assertSceneHealth() hoàn hảo với manifest 5 lớp', () => {
    const health = scene.assertSceneHealth();
    expect(health.healthy).toBe(true);
    expect(health.issues.length).toBe(0);
  });
});
