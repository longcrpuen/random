import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SakuraPetalsSystem } from '../src/world/scene/sakura-petals';
import { worldScene } from '../src/world/scene';
import { globalEventBus } from '../src/core/event-bus';
import { getEngineMetrics } from '../src/core/engine';
import { store } from '../src/core/store';
import { DEFAULT_CONFIG } from '../src/core/config';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import type { Person, Config } from '../src/core/types';
import * as fs from 'fs';
import * as path from 'path';

describe('PHASE 3h — MỐC G: TỐI ƯU HIỆU NĂNG, KHÔNG LAG KHI POPUP HIỆN & ZERO LEAKS', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('G1.1: Khi mở popup kết quả, hệ thống cánh hoa tự động điều tiết về tối đa 4 hạt (isThrottled = true)', () => {
    const sakura = new SakuraPetalsSystem();
    expect(sakura.isThrottled).toBe(false);

    // Ở chế độ bình thường, cập nhật 48 hạt
    sakura.update(1.0, 1920, 1080, 0, false, 48);
    expect(sakura.activeParticleCount).toBe(48);

    // Kích hoạt điều tiết khi modal mở
    sakura.isThrottled = true;
    sakura.update(1.0, 1920, 1080, 0, false, 48);
    expect(sakura.activeParticleCount).toBe(4);

    // Đóng modal khôi phục lại
    sakura.isThrottled = false;
    sakura.update(1.0, 1920, 1080, 0, false, 48);
    expect(sakura.activeParticleCount).toBe(48);
  });

  it('G1.2: worldScene lắng nghe sự kiện modal:result:visibility và điều tiết sakuraPetals', () => {
    expect(worldScene.sakuraPetals).toBeDefined();

    // Phát sự kiện popup hiện
    globalEventBus.emit('modal:result:visibility', { visible: true });
    expect(worldScene.sakuraPetals.isThrottled).toBe(true);

    // Phát sự kiện popup đóng/thu gọn
    globalEventBus.emit('modal:result:visibility', { visible: false });
    expect(worldScene.sakuraPetals.isThrottled).toBe(false);
  });

  it('G1.3: Kiểm tra CSS không chứa backdrop-filter: blur trong .result-floating-overlay', () => {
    const cssPath = path.resolve(__dirname, '../src/ui/index.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    // Tìm khối .result-floating-overlay
    const match = cssContent.match(/\.result-floating-overlay\s*\{([^}]+)\}/);
    expect(match).toBeTruthy();
    const overlayBlock = match ? match[1]! : '';

    // Khẳng định không có backdrop-filter blur
    expect(overlayBlock.includes('backdrop-filter')).toBe(false);
    expect(overlayBlock.includes('blur')).toBe(false);
  });

  it('G1.4: Đảm bảo không rò rỉ tickers/tweens/listeners qua 20 lượt bốc liên tiếp đa mode trong Phase 3h', async () => {
    const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];
    const initialMetrics = getEngineMetrics();

    const samplePersons: Person[] = Array.from({ length: 15 }, (_, i) => ({
      id: `perf-3h-leak-${i + 1}`,
      name: `Diễn Viên 3h ${i + 1}`,
      gender: i % 2 === 0 ? 'nam' : 'nu',
      weight: 1,
      alive: true,
    }));

    store.createList('Test Phase 3h Zero Leak', samplePersons);
    worldScene.populateCrowd(samplePersons, 5);

    for (let round = 1; round <= 20; round++) {
      const mode = modes[(round - 1) % modes.length]!;
      const chosenCount = (round % 3) + 1;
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
    expect(finalMetrics.activeListeners).toBeLessThanOrEqual(initialMetrics.activeListeners + 2);
  }, 45000);
});
