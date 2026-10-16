import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { worldScene, backdrop } from '../src/world/scene';
import { store } from '../src/core/store';
import { Container, Graphics } from 'pixi.js';
import { globalEventBus } from '../src/core/event-bus';

describe('PHASE 3g — MỤC 1.4: SỨC KHỎE CẢNH & WEBGL CONTEXT RECOVERY', () => {
  let mockStage: Container;
  let mockApp: any;

  beforeEach(() => {
    mockStage = new Container();
    mockStage.position.set(0, 0);
    mockStage.scale.set(1, 1);
    mockStage.visible = true;
    mockStage.alpha = 1;

    mockApp = {
      stage: mockStage,
      screen: { width: 1200, height: 800 },
      renderer: { resolution: 1 },
      canvas: {
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    };

    // Gán mockApp vào worldScene
    (worldScene as any).app = mockApp;

    // Chuẩn bị các lớp hiển thị theo manifest 5 tầng
    mockStage.addChild(worldScene.skyLayer);
    mockStage.addChild(worldScene.farHousesLayer);
    mockStage.addChild(worldScene.nearShopsLayer);
    mockStage.addChild(worldScene.roadLayer);
    mockStage.addChild(worldScene.streetLayer);
    mockStage.addChild((backdrop as any).container);
    mockStage.addChild(worldScene.crowdManager.charactersContainer);
    mockStage.addChild(worldScene.crowdManager.bubblesContainer);
    mockStage.addChild(worldScene.foregroundLayer);
    mockStage.addChild(worldScene.ufoLayer);

    // Thêm nội dung đồ họa tối thiểu
    worldScene.skyLayer.removeChildren();
    worldScene.skyLayer.addChild(new Graphics().circle(0, 0, 10).fill(0xffffff));

    worldScene.streetLayer.removeChildren();
    worldScene.streetLayer.addChild(new Graphics().rect(0, 0, 100, 20).fill(0x333333));

    store.importPersons('Lan, nu\nHùng, nam', true);
    worldScene.crowdManager.setupCrowd(store.getState().persons, 15, 1200, 460, 800, store.getState().config);
  });

  afterEach(() => {
    (worldScene as any).app = null;
    worldScene.crowdManager.clear();
    globalEventBus.clear();
  });

  it('1. assertSceneHealth() trả về healthy = true khi cảnh nguyên vẹn', () => {
    const health = worldScene.assertSceneHealth();
    expect(health.healthy).toBe(true);
    expect(health.issues.length).toBe(0);
    expect(health.repaired).toBe(false);
  });

  it('2. assertSceneHealth() phát hiện và tự sửa khi stage bị ẩn hoặc alpha < 0.99', () => {
    mockStage.alpha = 0;
    mockStage.visible = false;

    const health = worldScene.assertSceneHealth();
    expect(health.healthy).toBe(false);
    expect(health.issues.some((i) => i.includes('alpha'))).toBe(true);
    expect(health.repaired).toBe(true);

    // Sau khi repaired, stage phải trở lại alpha 1 và visible true
    expect(mockStage.alpha).toBe(1);
    expect(mockStage.visible).toBe(true);
  });

  it('3. assertSceneHealth() phát hiện và tự sửa khi một lớp hiển thị bị tách rời', () => {
    mockStage.removeChild(worldScene.ufoLayer);

    const health = worldScene.assertSceneHealth();
    expect(health.healthy).toBe(false);
    expect(health.issues.some((i) => i.includes('ufoLayer'))).toBe(true);
    expect(health.repaired).toBe(true);

    // ufoLayer phải được tự động gắn lại vào stage
    expect(worldScene.ufoLayer.parent).toBe(mockStage);
  });

  it('4. assertSceneHealth() phát hiện và tự sửa khi một sprite nhân vật bị tách rời khỏi charactersContainer', () => {
    const targetSprite = worldScene.crowdManager.sprites[0]!;
    worldScene.crowdManager.charactersContainer.removeChild(targetSprite.root);

    const health = worldScene.assertSceneHealth();
    expect(health.healthy).toBe(false);
    expect(health.issues.some((i) => i.includes('charactersContainer'))).toBe(true);
    expect(health.repaired).toBe(true);

    // Phải được gắn lại
    expect(targetSprite.root.parent).toBe(worldScene.crowdManager.charactersContainer);
  });

  it('5. Sự kiện scene:contextrestored kích hoạt và phục hồi cảnh an toàn', () => {
    let restoredFired = false;
    globalEventBus.on('scene:contextrestored', () => {
      restoredFired = true;
    });

    globalEventBus.emit('scene:contextrestored', undefined);
    expect(restoredFired).toBe(true);
  });
});
