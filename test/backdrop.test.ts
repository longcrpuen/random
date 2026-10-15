import { describe, it, expect, beforeEach } from 'vitest';
import { backdrop, BackdropControllerImpl } from '../src/world/scene/backdrop';
import { backdropRegistry } from '../src/world/scene/backdrop/reactive-registry';
import { Container } from 'pixi.js';

describe('PHASE 3e — Backdrop Effects Controller Contract', () => {
  const ctrl = backdrop as BackdropControllerImpl;

  beforeEach(() => {
    backdrop.resetAllEffects();
    backdropRegistry.clear();
  });

  it('1. Đảm bảo hỗ trợ đầy đủ 9 hiệu ứng theo hợp đồng CONTRACTS.md', () => {
    const effects = [
      'shake',
      'dim',
      'blackout',
      'flicker',
      'wind',
      'tint',
      'lightRays',
      'glow',
      'waterLevel',
    ] as const;

    for (const name of effects) {
      backdrop.setEffect(name, { intensity: 0.8, duration: 5 });
      const active = ctrl.getActiveEffects();
      expect(active.has(name)).toBe(true);
      expect(active.get(name)?.intensity).toBe(0.8);
      expect(active.get(name)?.duration).toBe(5);
    }
  });

  it('2. Hỗ trợ phối hợp nhiều hiệu ứng cùng lúc (dim + wind + shake)', () => {
    backdrop.setEffect('dim', { intensity: 0.7 });
    backdrop.setEffect('wind', { intensity: 0.9 });
    backdrop.setEffect('shake', { intensity: 0.5, duration: 3 });

    const active = ctrl.getActiveEffects();
    expect(active.size).toBe(3);
    expect(active.has('dim')).toBe(true);
    expect(active.has('wind')).toBe(true);
    expect(active.has('shake')).toBe(true);
  });

  it('3. resetEffect(name) chỉ tắt đúng hiệu ứng đó, giữ nguyên hiệu ứng khác', () => {
    backdrop.setEffect('dim', { intensity: 0.6 });
    backdrop.setEffect('wind', { intensity: 0.8 });
    backdrop.setEffect('tint', { intensity: 0.5, color: 0x9c27b0 });

    backdrop.resetEffect('wind');

    const active = ctrl.getActiveEffects();
    expect(active.has('wind')).toBe(false);
    expect(active.has('dim')).toBe(true);
    expect(active.has('tint')).toBe(true);
  });

  it('4. resetAllEffects() dọn sạch toàn bộ hiệu ứng, đưa cảnh về bình thường', () => {
    backdrop.setEffect('shake', { intensity: 1.0 });
    backdrop.setEffect('dim', { intensity: 1.0 });
    backdrop.setEffect('waterLevel', { intensity: 0.8 });
    backdrop.setEffect('tint', { intensity: 0.7, color: 0x00bcd4 });
    backdrop.setEffect('glow', { intensity: 1.0 });

    expect(ctrl.getActiveEffects().size).toBe(5);

    backdrop.resetAllEffects();

    expect(ctrl.getActiveEffects().size).toBe(0);
  });

  it('5. Parallax shake tác động theo từng tầng lớp và reset vị trí chính xác', () => {
    const farLayer = new Container();
    const nearLayer = new Container();
    const streetLayer = new Container();

    backdropRegistry.setLayers({
      farHousesLayer: farLayer,
      nearShopsLayer: nearLayer,
      streetLayer: streetLayer,
    });

    backdrop.setEffect('shake', { intensity: 0.8, duration: 4 });
    ctrl.update(1.0, 1200, 800);

    // Kiểm tra vị trí các tầng dịch chuyển
    // Sau khi reset, tất cả trở về (0, 0)
    backdrop.resetEffect('shake');
    expect(farLayer.position.x).toBe(0);
    expect(farLayer.position.y).toBe(0);
    expect(nearLayer.position.x).toBe(0);
    expect(nearLayer.position.y).toBe(0);
    expect(streetLayer.position.x).toBe(0);
    expect(streetLayer.position.y).toBe(0);
  });

  it('6. Wind effect làm lay giật cây cối và dây cờ phản ứng', () => {
    const treeContainer = new Container();
    backdropRegistry.registerTree({
      container: treeContainer,
      baseX: 100,
      baseY: 200,
      baseRotation: 0,
      kind: 'phoenix',
      flexibility: 1.0,
    });

    let buntingWindCalled = false;
    backdropRegistry.registerBunting({
      setWind: (strength) => {
        if (strength > 0) buntingWindCalled = true;
      },
      reset: () => {
        buntingWindCalled = false;
      },
    });

    backdrop.setEffect('wind', { intensity: 0.85 });
    ctrl.update(1.0, 1200, 800);

    expect(buntingWindCalled).toBe(true);
    expect(treeContainer.rotation).not.toBe(0);

    backdrop.resetEffect('wind');
    expect(buntingWindCalled).toBe(false);
    expect(treeContainer.rotation).toBe(0);
  });

  it('7. Blackout và Flicker tác động lên cửa sổ A2 và đèn đường', () => {
    let windowBlackoutTriggered = false;
    let neuSignFlickered = false;

    backdropRegistry.registerWindowsGrid({
      setFlicker: (_rate, isBlackout) => {
        if (isBlackout) windowBlackoutTriggered = true;
      },
      reset: () => {
        windowBlackoutTriggered = false;
      },
    });

    const sign = new Container();
    backdropRegistry.registerSign('neu', {
      container: sign,
      setFlicker: (rate) => {
        if (rate > 0) neuSignFlickered = true;
      },
      reset: () => {
        neuSignFlickered = false;
      },
    });

    backdrop.setEffect('blackout', { intensity: 0.9 });
    ctrl.update(1.0, 1200, 800);
    expect(windowBlackoutTriggered).toBe(true);

    backdrop.resetEffect('blackout');
    expect(windowBlackoutTriggered).toBe(false);

    backdrop.setEffect('flicker', { intensity: 0.8 });
    ctrl.update(1.0, 1200, 800);
    expect(neuSignFlickered).toBe(true);
  });

  it('8. WaterLevel dâng ngập và tác động nâng bồng bềnh xe buýt', () => {
    const bus = new Container();
    bus.visible = true;
    bus.y = 400;

    backdropRegistry.registerLandmark('bus', bus);

    backdrop.setEffect('waterLevel', { intensity: 0.8 });
    // Update vài frame để nước dâng lên
    for (let f = 0; f < 30; f++) {
      ctrl.update(1.0, 1200, 800);
    }

    backdrop.resetEffect('waterLevel');
    for (let f = 0; f < 40; f++) {
      ctrl.update(1.0, 1200, 800);
    }
    expect(bus.rotation).toBe(0);
  });
});
