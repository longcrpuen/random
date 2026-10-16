/**
 * Tsunami Coverage Bounds Helper
 * Đảm bảo mọi lớp nước, sóng và môi trường biển mở rộng ra ngoài 2 bên ít nhất 15% (chọn 22%)
 * dựa trên chiều rộng thực của renderer.screen, stage.visibleRect và stage.bounds
 * Đáp ứng nghiêm ngặt PHASE 3i — MỐC J1.
 */

export interface TsunamiCoverageBounds {
  minX: number;
  maxX: number;
  width: number;
  minY: number;
  maxY: number;
  height: number;
}

export function getTsunamiCoverageBounds(
  screenWidth: number,
  screenHeight: number,
  visibleRect?: { x: number; y: number; width: number; height: number },
  stageBounds?: { xMin?: number; xMax?: number; minX?: number; maxX?: number; yMin?: number; yMax?: number; minY?: number; maxY?: number }
): TsunamiCoverageBounds {
  const vLeft = visibleRect ? visibleRect.x : 0;
  const vRight = visibleRect ? visibleRect.x + visibleRect.width : screenWidth;
  const sLeft = stageBounds ? (stageBounds.xMin ?? stageBounds.minX ?? 0) : 0;
  const sRight = stageBounds ? (stageBounds.xMax ?? stageBounds.maxX ?? screenWidth) : screenWidth;

  const realLeft = Math.min(0, vLeft, sLeft);
  const realRight = Math.max(screenWidth, vRight, sRight);
  const realWidth = Math.max(screenWidth, realRight - realLeft);

  // Mở rộng ra ngoài hai mép ít nhất 15% (dùng 22% để an toàn tuyệt đối ở 21:9 và fullscreen)
  const bleed = Math.max(80, Math.round(realWidth * 0.22));
  const minX = realLeft - bleed;
  const maxX = realRight + bleed;
  const width = maxX - minX;

  const minY = Math.min(0, visibleRect ? visibleRect.y : 0);
  const maxY = Math.max(screenHeight, visibleRect ? visibleRect.y + visibleRect.height : screenHeight);
  const height = maxY - minY;

  return { minX, maxX, width, minY, maxY, height };
}
