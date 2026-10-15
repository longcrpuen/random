import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  StyleKit,
  strokeFor,
  STROKE_COLOR,
  STROKE_COLOR_HEX,
  getOuterStrokeOptions,
  getInnerStrokeOptions,
  applyOuterStroke,
  applyInnerStroke,
  drawOutlined,
} from '../src/world/style/stylekit';

describe('STYLEKIT — Hệ Thống Đồng Bộ Ngôn Ngữ Nét Vẽ & Phong Cách (Phase 3f)', () => {
  it('1. Chuẩn hóa màu viền thống nhất: Mận chín #6B3A5B (0x6B3A5B)', () => {
    expect(STROKE_COLOR).toBe(0x6b3a5b);
    expect(STROKE_COLOR_HEX.toUpperCase()).toBe('#6B3A5B');
    expect(StyleKit.STROKE_COLOR).toBe(0x6b3a5b);
  });

  it('2. Công thức tính độ dày nét ngoài: round(clamp(h * 0.03, 2, 5))', () => {
    // Chiều cao rất nhỏ: 10px -> 10 * 0.03 = 0.3 -> kẹp 2 -> 2px
    expect(strokeFor(10, false)).toBe(2);

    // Chiều cao nhỏ: 50px -> 50 * 0.03 = 1.5 -> kẹp 2 -> 2px
    expect(strokeFor(50, false)).toBe(2);

    // Chiều cao 100px -> 100 * 0.03 = 3.0 -> kẹp 3.0 -> 3px
    expect(strokeFor(100, false)).toBe(3);

    // Chiều cao chuẩn nhân vật: 120px -> 120 * 0.03 = 3.6 -> làm tròn 4px
    expect(strokeFor(120, false)).toBe(4);

    // Chiều cao nhân vật phóng to (1.35x): 162px -> 162 * 0.03 = 4.86 -> làm tròn 5px
    expect(strokeFor(162, false)).toBe(5);

    // Chiều cao rất lớn: 500px -> 500 * 0.03 = 15.0 -> kẹp 5 -> 5px
    expect(strokeFor(500, false)).toBe(5);
  });

  it('3. Công thức độ dày nét chi tiết bên trong = 60% nét ngoài', () => {
    // Với outer = 2 -> 2 * 0.6 = 1.2 -> làm tròn 1px
    expect(strokeFor(50, true)).toBe(1);

    // Với outer = 3 -> 3 * 0.6 = 1.8 -> làm tròn 2px
    expect(strokeFor(100, true)).toBe(2);

    // Với outer = 4 -> 4 * 0.6 = 2.4 -> làm tròn 2px
    expect(strokeFor(120, true)).toBe(2);

    // Với outer = 5 -> 5 * 0.6 = 3.0 -> làm tròn 3px
    expect(strokeFor(162, true)).toBe(3);
    expect(strokeFor(500, true)).toBe(3);
  });

  it('4. Tùy chọn nét luôn có mối nối bo tròn (join: round, cap: round)', () => {
    const outerOpts = getOuterStrokeOptions(120);
    expect(outerOpts.join).toBe('round');
    expect(outerOpts.cap).toBe('round');
    expect(outerOpts.color).toBe(0x6b3a5b);
    expect(outerOpts.width).toBe(4);

    const innerOpts = getInnerStrokeOptions(120);
    expect(innerOpts.join).toBe('round');
    expect(innerOpts.cap).toBe('round');
    expect(innerOpts.color).toBe(0x6b3a5b);
    expect(innerOpts.width).toBe(2);
  });

  it('5. applyOuterStroke, applyInnerStroke và drawOutlined hoạt động trơn tru trên PixiJS Graphics', () => {
    const g = new Graphics();

    // Áp dụng stroke ngoài
    applyOuterStroke(g, 120);

    // Áp dụng stroke trong
    applyInnerStroke(g, 120);

    // drawOutlined
    let pathDrawn = false;
    drawOutlined(
      g,
      () => {
        g.rect(0, 0, 50, 50);
        pathDrawn = true;
      },
      0xffffff,
      120
    );

    expect(pathDrawn).toBe(true);
  });

  it('6. Kiểm tra kiến trúc: StyleKit export đầy đủ tiện ích bắt buộc', () => {
    expect(typeof StyleKit.strokeFor).toBe('function');
    expect(typeof StyleKit.applyOuterStroke).toBe('function');
    expect(typeof StyleKit.applyInnerStroke).toBe('function');
    expect(typeof StyleKit.drawOutlined).toBe('function');
    expect(typeof StyleKit.getOuterStrokeOptions).toBe('function');
    expect(typeof StyleKit.getInnerStrokeOptions).toBe('function');
  });
});
