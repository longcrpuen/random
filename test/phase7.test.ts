import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import { soundEffects } from '../src/audio/sound-effects';
import { sanitizeConfig, DEFAULT_CONFIG } from '../src/core/config';
import { exportResultToCanvas } from '../src/ui/export-canvas';
import type { PickResult } from '../src/core/types';
import * as fs from 'fs';
import * as path from 'path';

describe('PHASE 7 — Hoàn thiện & Đánh giá chất lượng toàn diện', () => {
  beforeEach(() => {
    modeRegistry.register(ufoMode);
    modeRegistry.register(clawMode);
    modeRegistry.register(tsunamiMode);
    modeRegistry.register(pelicanMode);
    modeRegistry.register(auraDogMode);
    modeRegistry.resetHistory();
  });

  it('1. Mode "Bất ngờ" không lặp 2 lần liên tiếp cùng một mode khi có >2 mode bật', () => {
    const picks: string[] = [];

    // Chọn liên tục 20 lượt
    for (let i = 0; i < 20; i++) {
      const selected = modeRegistry.selectMode('surprise');
      picks.push(selected.id);
    }

    // Kiểm tra không có 2 lượt kế tiếp nào trùng nhau
    for (let i = 1; i < picks.length; i++) {
      expect(picks[i]).not.toBe(picks[i - 1]);
    }
  });

  it('2. Mode "Bất ngờ" tôn trọng trọng số khi được cấu hình', () => {
    // Chỉ bật pelican và aura-dog, tắt các mode khác
    const weights = {
      ufo: 0,
      claw: 0,
      tsunami: 0,
      pelican: 10,
      'aura-dog': 10,
    };

    for (let i = 0; i < 10; i++) {
      const selected = modeRegistry.selectMode('surprise', weights);
      expect(['pelican', 'aura-dog']).toContain(selected.id);
    }
  });

  it('3. Điều khiển âm lượng WebAudio và hiệu ứng âm thanh mới', () => {
    expect(typeof soundEffects.setVolume).toBe('function');
    expect(() => soundEffects.setVolume(0.5)).not.toThrow();
    expect(() => soundEffects.setVolume(1.0)).not.toThrow();

    expect(typeof soundEffects.playSuspenseTension).toBe('function');
    expect(typeof soundEffects.playFanfare).toBe('function');

    expect(() => {
      soundEffects.playSuspenseTension();
      soundEffects.playFanfare();
    }).not.toThrow();
  });

  it('4. Cấu hình soundVolume và khử trùng dữ liệu an toàn', () => {
    expect(DEFAULT_CONFIG.soundVolume).toBe(0.8);

    const sanitized1 = sanitizeConfig({ soundVolume: 0.35 });
    expect(sanitized1.soundVolume).toBe(0.35);

    // Kẹp trong khoảng 0.0 - 1.0
    const sanitized2 = sanitizeConfig({ soundVolume: 2.5 });
    expect(sanitized2.soundVolume).toBe(1.0);

    const sanitized3 = sanitizeConfig({ soundVolume: -0.5 });
    expect(sanitized3.soundVolume).toBe(0.0);
  });

  it('5. Module xuất ảnh kết quả exportResultToCanvas hoạt động an toàn', async () => {
    expect(typeof exportResultToCanvas).toBe('function');

    const mockResult: PickResult = {
      round: 1,
      modeId: 'pelican',
      modeName: 'Bồ Nông',
      chosen: [
        { id: 'p1', name: 'Ngọc Mai', gender: 'nu', alive: false, weight: 1 },
        { id: 'p2', name: 'Hoàng Nam', gender: 'nam', alive: false, weight: 1 },
      ],
      quips: {
        p1: 'Nằm êm trong bọc mỏ bồ nông!',
        p2: 'Cái mỏ nó to quá má ơi!',
      },
      timestamp: Date.now(),
    };

    // Trong môi trường Node/JSDOM canvas toBlob có thể là mock
    await expect(exportResultToCanvas(mockResult)).resolves.not.toThrow();
  });

  it('6. Các tệp PWA (manifest, service worker, icons) tồn tại đầy đủ và hợp lệ', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const manifestPath = path.join(publicDir, 'manifest.webmanifest');
    const swPath = path.join(publicDir, 'sw.js');
    const iconSvgPath = path.join(publicDir, 'icons', 'icon.svg');

    expect(fs.existsSync(manifestPath)).toBe(true);
    expect(fs.existsSync(swPath)).toBe(true);
    expect(fs.existsSync(iconSvgPath)).toBe(true);

    const manifestContent = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    expect(manifestContent.name).toBeDefined();
    expect(manifestContent.display).toBe('standalone');
    expect(manifestContent.start_url).toBe('/');
    expect(manifestContent.icons.length).toBeGreaterThan(0);
  });
});
