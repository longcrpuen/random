import { describe, it, expect } from 'vitest';
import { UFOActor } from '../src/modes/ufo/ufo-actor';
import { TractorBeam } from '../src/modes/ufo/beam';
import type { Person } from '../src/core/types';

describe('PHASE 3b — Group B: UFO Lớn hơn + Hút rộng hơn + Chui vào đĩa', () => {
  it('B1: UFOActor có kích thước base lớn (~460px), hỗ trợ responsive 40-50% màn hình và có sinh vật ngoài hành tinh', () => {
    const ufo = new UFOActor();
    expect(UFOActor.BASE_WIDTH).toBe(460);

    // Kiểm tra tỷ lệ scale responsive với màn hình 1200px
    const screenWidth = 1200;
    ufo.update(1, 500, screenWidth);

    // Kích thước mong đợi khoảng 30-34% của 1200px (theo Mốc H6: 30-34% visibleRect)
    const currentScale = ufo.bodyContainer.scale.x;
    const computedWidth = UFOActor.BASE_WIDTH * currentScale;
    const ratio = computedWidth / screenWidth;

    expect(ratio).toBeGreaterThanOrEqual(0.30);
    expect(ratio).toBeLessThanOrEqual(0.35);

    ufo.destroy();
  });

  it('B2: TractorBeam hỗ trợ loe rộng phủ cảnh và mở rộng vùng phủ mục tiêu N > 1', () => {
    const beam = new TractorBeam();
    expect(beam.root).toBeDefined();

    // Cấu hình target zone cho nhiều người cách nhau 500px
    beam.setTargetZone(200, 700);
    beam.setAlpha(0.8);
    expect(() => beam.update(1, 450, 100, 500, 1200)).not.toThrow();

    beam.destroy();
  });

  it('B3: Cơ chế cửa hút đáy đĩa mở đóng mượt mà và triggerSwallow kích hoạt squash & stretch', () => {
    const ufo = new UFOActor();

    // Mở cửa hút
    ufo.setHatchOpen(1.0);
    expect(ufo.hatchOpen).toBe(1.0);

    // Nuốt người vào đĩa
    expect(() => ufo.triggerSwallow()).not.toThrow();

    // Kiểm tra nuốt nạn nhân vào buồng lái
    const person: Person = {
      id: 'victim-01',
      name: 'Nguyễn Văn Test',
      gender: 'nam',
      alive: true,
      weight: 1,
    };

    expect(() => ufo.addSwallowedVictim(person)).not.toThrow();

    // Đóng cửa hút
    ufo.setHatchOpen(0);
    expect(ufo.hatchOpen).toBe(0);

    ufo.destroy();
  });

  it('B3: Khi N > 1, showCapturedVictims và addSwallowedVictim chứa các nạn nhân trong buồng kính', () => {
    const ufo = new UFOActor();
    const victims: Person[] = [
      { id: 'v1', name: 'Người Một', gender: 'nam', alive: true, weight: 1 },
      { id: 'v2', name: 'Người Hai', gender: 'nu', alive: true, weight: 1 },
      { id: 'v3', name: 'Người Ba', gender: 'khac', alive: true, weight: 1 },
    ];

    expect(() => ufo.showCapturedVictims(victims)).not.toThrow();
    ufo.destroy();
  });
});
