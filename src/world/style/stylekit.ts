import type { Graphics } from 'pixi.js';

/**
 * STYLEKIT — HỆ THỐNG ĐỒNG BỘ NGÔN NGỮ NÉT VẼ & PHONG CÁCH (PHASE 3f)
 * 
 * Quy chuẩn thiết kế:
 * - Màu viền thống nhất duy nhất: Mận chín #6B3A5B (0x6B3A5B).
 * - Mối nối và đầu nét: Luôn bo tròn (join: 'round', cap: 'round').
 * - Công thức độ dày nét theo kích thước hiển thị:
 *   outerStroke = Math.round(Math.min(Math.max(displayedHeight * 0.03, 2), 5)) px ở khung chuẩn 1080p.
 *   innerStroke = Math.round(outerStroke * 0.6) (nét chi tiết bên trong = 60% nét ngoài).
 * 
 * Mọi agent vẽ (char, creatures, backdrop, ufo, pelican, claw, tsunami, dog)
 * BẮT BUỘC sử dụng StyleKit để đảm bảo 100% cùng "họ" thẩm mỹ.
 */

export const STROKE_COLOR = 0x6b3a5b;
export const STROKE_COLOR_HEX = '#6B3A5B';

export interface StyleStrokeOptions {
  width?: number;
  color?: number;
  alpha?: number;
  alignment?: number;
  join?: 'round' | 'miter' | 'bevel';
  cap?: 'round' | 'butt' | 'square';
}

/**
 * Tính toán độ dày nét theo kích thước hiển thị (chiều cao đối tượng px)
 * @param displayedHeight Chiều cao hiển thị của đối tượng (mặc định 120px cho nhân vật chuẩn)
 * @param isInner true nếu là nét chi tiết bên trong (mắt, miệng, nếp áo, vân sọc...)
 */
export function strokeFor(displayedHeight: number = 120, isInner: boolean = false): number {
  const raw = displayedHeight * 0.03;
  const clamped = Math.min(Math.max(raw, 2), 5);
  const outer = Math.round(clamped);
  if (isInner) {
    return Math.max(1, Math.round(outer * 0.6));
  }
  return outer;
}

/**
 * Cung cấp tùy chọn stroke viền ngoài chuẩn StyleKit
 */
export function getOuterStrokeOptions(
  displayedHeight: number = 120,
  overrides?: Partial<StyleStrokeOptions>
): StyleStrokeOptions {
  return {
    width: strokeFor(displayedHeight, false),
    color: STROKE_COLOR,
    alpha: 1.0,
    join: 'round',
    cap: 'round',
    ...overrides,
  };
}

/**
 * Cung cấp tùy chọn stroke chi tiết bên trong chuẩn StyleKit (60% nét ngoài)
 */
export function getInnerStrokeOptions(
  displayedHeight: number = 120,
  overrides?: Partial<StyleStrokeOptions>
): StyleStrokeOptions {
  return {
    width: strokeFor(displayedHeight, true),
    color: STROKE_COLOR,
    alpha: 1.0,
    join: 'round',
    cap: 'round',
    ...overrides,
  };
}

/**
 * Áp dụng stroke viền ngoài chuẩn StyleKit lên đối tượng Graphics của PixiJS
 */
export function applyOuterStroke(
  g: Graphics,
  displayedHeight: number = 120,
  overrides?: Partial<StyleStrokeOptions>
): void {
  const opts = getOuterStrokeOptions(displayedHeight, overrides);
  g.stroke(opts);
}

/**
 * Áp dụng stroke chi tiết bên trong chuẩn StyleKit lên đối tượng Graphics của PixiJS
 */
export function applyInnerStroke(
  g: Graphics,
  displayedHeight: number = 120,
  overrides?: Partial<StyleStrokeOptions>
): void {
  const opts = getInnerStrokeOptions(displayedHeight, overrides);
  g.stroke(opts);
}

/**
 * Tiện ích vẽ hình có viền bo tròn và màu nền chuẩn StyleKit
 * @param g Đối tượng Graphics
 * @param drawPath Hàm callback thực hiện các lệnh vẽ đường (rect, circle, poly, bezier...)
 * @param fillColor Màu nền (tùy chọn)
 * @param displayedHeight Chiều cao hiển thị để tính độ dày nét
 * @param isInner true nếu dùng nét chi tiết bên trong
 */
export function drawOutlined(
  g: Graphics,
  drawPath: (g: Graphics) => void,
  fillColor?: number,
  displayedHeight: number = 120,
  isInner: boolean = false
): void {
  if (fillColor !== undefined) {
    g.fill({ color: fillColor });
  }
  drawPath(g);
  if (fillColor !== undefined) {
    g.fill();
  }
  if (isInner) {
    applyInnerStroke(g, displayedHeight);
  } else {
    applyOuterStroke(g, displayedHeight);
  }
}

export const StyleKit = {
  STROKE_COLOR,
  STROKE_COLOR_HEX,
  strokeFor,
  getOuterStrokeOptions,
  getInnerStrokeOptions,
  applyOuterStroke,
  applyInnerStroke,
  drawOutlined,
};

export default StyleKit;
