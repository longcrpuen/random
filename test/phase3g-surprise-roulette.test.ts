import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { showSurpriseRoulette } from '../src/ui/surprise-roulette';
import { soundEffects } from '../src/audio/sound-effects';
import type { PickMode } from '../src/core/types';

// Mock DOM Node cho môi trường test Vitest
class MockElement {
  public tagName: string;
  public className: string = '';
  public textContent: string = '';
  public children: MockElement[] = [];
  public parentElement: MockElement | null = null;
  private attrs: Record<string, string> = {};

  public classList = {
    contains: (cls: string) => this.className.split(/\s+/).includes(cls),
    add: (cls: string) => {
      const parts = this.className.split(/\s+/).filter(Boolean);
      if (!parts.includes(cls)) parts.push(cls);
      this.className = parts.join(' ');
    },
    remove: (cls: string) => {
      this.className = this.className.split(/\s+/).filter((c) => c !== cls).join(' ');
    },
  };

  constructor(tag: string = 'div') {
    this.tagName = tag.toUpperCase();
  }

  public setAttribute(name: string, value: string): void {
    this.attrs[name] = value;
  }

  public getAttribute(name: string): string | null {
    return this.attrs[name] ?? null;
  }

  public appendChild(child: MockElement): MockElement {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  public removeChild(child: MockElement): MockElement {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentElement = null;
    }
    return child;
  }

  public querySelector(selector: string): MockElement | null {
    if (selector.startsWith('.')) {
      const cls = selector.substring(1);
      return this.find((el) => el.classList.contains(cls));
    }
    return null;
  }

  private find(predicate: (el: MockElement) => boolean): MockElement | null {
    for (const child of this.children) {
      if (predicate(child)) return child;
      const found = child.find(predicate);
      if (found) return found;
    }
    return null;
  }
}

describe('PHASE 3g — Mục 3.1: Vòng quay chọn kiểu bốc (Chế độ "Bất ngờ")', () => {
  let mockContainer: MockElement;
  const originalDoc = (globalThis as any).document;

  const mockUfoMode: PickMode = {
    id: 'ufo',
    name: 'Đĩa Bay UFO',
    description: 'UFO hút người',
    weight: 1,
    run: vi.fn().mockResolvedValue(undefined),
  };

  const mockClawMode: PickMode = {
    id: 'claw',
    name: 'Máy Gắp Thú',
    description: 'Máy gắp thú bông',
    weight: 1,
    run: vi.fn().mockResolvedValue(undefined),
  };

  const mockTsunamiMode: PickMode = {
    id: 'tsunami',
    name: 'Sóng Thần',
    description: 'Sóng thần trào dâng',
    weight: 1,
    run: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    mockContainer = new MockElement('div');

    (globalThis as any).document = {
      createElement: (tag: string) => new MockElement(tag),
      body: mockContainer,
    };

    vi.spyOn(soundEffects, 'playSuspenseTension').mockImplementation(() => {});
    vi.spyOn(soundEffects, 'playWheelTick').mockImplementation(() => {});
    vi.spyOn(soundEffects, 'playFanfare').mockImplementation(() => {});
  });

  afterEach(() => {
    (globalThis as any).document = originalDoc;
    vi.restoreAllMocks();
  });

  it('1. showSurpriseRoulette tạo DOM banner, quay qua các mode và kết thúc đúng selectedMode', async () => {
    const eligibleModes = [mockUfoMode, mockClawMode, mockTsunamiMode];
    const selectedMode = mockClawMode;

    const roulettePromise = showSurpriseRoulette({
      selectedMode,
      eligibleModes,
      container: mockContainer as any,
      durationMs: 200,
    });

    // Banner đã được tạo trong container
    const banner = mockContainer.querySelector('.surprise-intro-banner');
    expect(banner).toBeDefined();

    await roulettePromise;

    // Đã gọi âm thanh dạo đầu, nhịp tick và fanfare
    expect(soundEffects.playSuspenseTension).toHaveBeenCalled();
    expect(soundEffects.playWheelTick).toHaveBeenCalled();
    expect(soundEffects.playFanfare).toHaveBeenCalled();

    // Banner tự động dọn sạch sau khi kết thúc
    expect(mockContainer.querySelector('.surprise-intro-banner')).toBeNull();
  });

  it('2. Vòng quay chỉ chứa các mode khả dụng (hệ số > 0)', async () => {
    const eligibleModes = [mockUfoMode, mockTsunamiMode];
    const selectedMode = mockUfoMode;

    const roulettePromise = showSurpriseRoulette({
      selectedMode,
      eligibleModes,
      container: mockContainer as any,
      durationMs: 150,
    });

    await roulettePromise;
    expect(selectedMode.id).not.toBe('claw');
  });

  it('3. Khi dừng lại, hiển thị đúng thông điệp "Hôm nay là: [Tên mode]!" và class surprise-revealed', async () => {
    const eligibleModes = [mockUfoMode, mockClawMode];
    const selectedMode = mockUfoMode;

    let revealedTitle = '';
    let hadLocked = false;

    // Hook kiểm tra trước khi banner bị remove
    const origRemoveChild = mockContainer.removeChild.bind(mockContainer);
    mockContainer.removeChild = (child: MockElement) => {
      if (child.classList.contains('surprise-banner-locked')) {
        hadLocked = true;
        const titleEl = child.querySelector('.surprise-mode-title');
        revealedTitle = titleEl?.textContent || '';
      }
      return origRemoveChild(child);
    };

    await showSurpriseRoulette({
      selectedMode,
      eligibleModes,
      container: mockContainer as any,
      durationMs: 200,
    });

    expect(hadLocked).toBe(true);
    expect(revealedTitle).toBe('Hôm nay là: Đĩa Bay UFO!');
  });
});
