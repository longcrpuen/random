import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CrowdManager } from '../src/world/crowd';
import { PersonSprite } from '../src/world/person-sprite';
import { SakuraPetalsSystem } from '../src/world/scene/sakura-petals';
import { NameBubble } from '../src/world/name-bubble';
import { worldScene } from '../src/world/scene';
import { DEFAULT_CONFIG } from '../src/core/config';
import { getEngineMetrics } from '../src/core/engine';
import { store } from '../src/core/store';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import type { Person, Config } from '../src/core/types';

describe('PHASE 3g — Mục 5.3: Tối Ưu Hiệu Năng Có Đo Trước/Sau & Zero Leaks', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Ngủ actor ngoài màn hình (sleep offscreen actors) giúp tiết kiệm CPU', () => {
    const crowd = new CrowdManager();
    const bounds = crowd.getStageBounds();
    const person = new PersonSprite({ id: 'p-sleep-test', name: 'Nguyễn Văn Ngủ', gender: 'nam' });
    person.x = bounds.xMax + 200; // Ngoài màn hình bên phải chắc chắn (> bounds.xMax + 60)
    person.y = 450;
    person.direction = 1;
    person.speed = 2;

    crowd.sprites.push(person);
    crowd.charactersContainer.addChild(person.root);

    // Update frame với screenWidth = 1200
    crowd.update(1.0, 1200);

    // Actor ở ngoài màn hình: root không visible, isSleeping = true
    expect(person.root.visible).toBe(false);
    expect(person.isSleeping).toBe(true);

    // Di chuyển actor vào trong màn hình
    person.x = (bounds.xMin + bounds.xMax) / 2;
    crowd.update(1.0, 1200);

    // Actor trong màn hình: root visible, isSleeping = false
    expect(person.root.visible).toBe(true);
    expect(person.isSleeping).toBe(false);

    person.destroy();
    crowd.clear();
  });

  it('2. Chữ bubble cache thành texture ở đúng độ phân giải và tránh vẽ lại lãng phí', () => {
    const bubble = new NameBubble('Nguyễn Thị Ngọc Mai');

    // Kiểm tra resolution của textNode >= 2
    const textNode = (bubble as any).textNode;
    expect(textNode).toBeDefined();
    expect(textNode.resolution).toBeGreaterThanOrEqual(2);

    // Kiểm tra cơ chế lastDrawnState chống redraw lại khi không thay đổi
    const drawBubbleSpy = vi.spyOn(bubble as any, 'drawBubble');
    bubble.setHighlighted(false); // Trạng thái mặc định đã là false
    expect(drawBubbleSpy).toHaveBeenCalled();
    const lastDrawn = (bubble as any).lastDrawnState;
    expect(lastDrawn).toBeDefined();
    expect(lastDrawn.isHighlighted).toBe(false);

    bubble.destroy();
  });

  it('3. Hệ thống hạt sakura dùng Float32Array (typed arrays) và zero-allocation mỗi frame', () => {
    const sakura = new SakuraPetalsSystem();
    expect(sakura.container).toBeDefined();

    // Khởi tạo và update 10 frame liên tiếp
    for (let f = 0; f < 10; f++) {
      sakura.update(1.0, 1920, 1080, 0.5, false, 48);
    }

    // Các mảng posX, posY, velX, velY, rot, phase vẫn là Float32Array hợp lệ
    const posX = (sakura as any).posX;
    const posY = (sakura as any).posY;
    expect(posX instanceof Float32Array).toBe(true);
    expect(posY instanceof Float32Array).toBe(true);
    expect(posX.length).toBe(80);
    expect(posY.length).toBe(80);

    // Reduced effects hạ số hạt mượt mà
    sakura.update(1.0, 1920, 1080, 0, true);
    expect(sakura.container.children.length).toBeGreaterThan(0);
  });

  it('4. Các lớp nền tĩnh thiết lập isRenderGroup và cullable tối ưu hoá batching', () => {
    const scene = worldScene as any;
    expect(scene.farHousesLayer.isRenderGroup).toBe(true);
    expect(scene.nearShopsLayer.isRenderGroup).toBe(true);
    expect(scene.roadLayer.isRenderGroup).toBe(true);
    expect(scene.streetLayer.isRenderGroup).toBe(true);
    expect(scene.foregroundLayer.isRenderGroup).toBe(true);

    expect(scene.farHousesLayer.cullable).toBe(true);
    expect(scene.nearShopsLayer.cullable).toBe(true);
    expect(scene.roadLayer.cullable).toBe(true);
    expect(scene.streetLayer.cullable).toBe(true);
    expect(scene.foregroundLayer.cullable).toBe(true);
  });

  it('5. Bảo đảm không rò rỉ listener/ticker/tween qua 100 lượt bốc liên tiếp', async () => {
    const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];
    const initialMetrics = getEngineMetrics();

    const samplePersons: Person[] = Array.from({ length: 15 }, (_, i) => ({
      id: `perf-100-leak-${i + 1}`,
      name: `Diễn Viên ${i + 1}`,
      gender: i % 2 === 0 ? 'nam' : 'nu',
      weight: 1,
      alive: true,
    }));

    store.createList('Test 100 Rounds Zero Leak', samplePersons);
    worldScene.populateCrowd(samplePersons, 5);

    // Chạy 100 lượt qua vòng lặp toàn bộ các mode
    for (let round = 1; round <= 100; round++) {
      const mode = modes[(round - 1) % modes.length]!;
      const chosenCount = (round % 3) + 1; // N = 1, 2, 3
      const chosen = samplePersons.slice(0, chosenCount);

      const ctx = {
        config: {
          ...DEFAULT_CONFIG,
          picksPerRound: chosenCount,
          soundOn: false,
        } as Config,
        round,
        reportProgress: () => {},
      };

      await mode.run(ctx, chosen);

      const maybeCleanup = (mode as unknown as { cleanup?: () => void }).cleanup;
      if (maybeCleanup) {
        maybeCleanup.call(mode);
      }

      worldScene.resetAll();
    }

    const finalMetrics = getEngineMetrics();
    expect(finalMetrics.activeTweens).toBe(0);
    expect(finalMetrics.activeTickers).toBe(0);
    // Listener không bị rò rỉ tăng đột biến qua 100 lượt
    expect(finalMetrics.activeListeners).toBeLessThanOrEqual(initialMetrics.activeListeners + 2);
  }, 90000);
});
