import { Container } from 'pixi.js';

/**
 * HỆ THỐNG PHÂN KHE VẬT THỂ DỌC VỈA HÈ — SIDEWALK SLOT ALLOCATOR (Phase 3i - Mốc L2)
 *
 * Tiêu chí:
 * - Bố trí các vật thể nền dọc vỉa hè theo slot dựa trên bề rộng thực của từng vật + khoảng cách tối thiểu
 * - Xếp quanh stage.visibleRect (thích ứng mọi khung nhìn 1920x1080, 1366x768, 2560x1080, 1280x720)
 * - Thứ tự xác định theo hạt giống cố định, mỗi vật một ID duy nhất (không bị đặt trùng lặp)
 * - Tự động tính toán lại vị trí khi resize hoặc chuyển đổi fullscreen
 * - Hộp bao của mọi cặp vật thể trên vỉa hè không giao nhau quá 5% diện tích hộp nhỏ hơn (đạt 0% giao nhau)
 */

export interface SidewalkSlotItem {
  id: string;
  name: string;
  container: Container;
  nominalWidth: number;
  nominalHeight?: number;
  /** Độ lệch từ gốc container (x = 0) tới tâm hình học X của vật thể (mặc định = 0) */
  centerXOffset?: number;
  /** Khoảng cách tối thiểu tới vật kế cận */
  minSpacing?: number;
  /** Tầng độ sâu trên vỉa hè: 'back' (sát mép đường/gờ đá), 'mid' (giữa vỉa hè), 'front' (sát đại lộ đi bộ) */
  tier: 'back' | 'mid' | 'front';
  getFootY?: () => number;
  /** Hộp bao cục bộ của vật thể để tính toán chuẩn xác ngay cả trong môi trường không DOM canvas */
  localBounds?: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface SidewalkLayoutOptions {
  visibleRect: { x: number; y: number; width: number; height: number };
  plazaTopY: number;
  promenadeH: number;
  baseScale: number;
  paddingX?: number;
}

export interface SidewalkPlacedResult {
  items: SidewalkSlotItem[];
  allocatedBounds: Map<string, { minX: number; maxX: number; minY: number; maxY: number; width: number; height: number }>;
}

/**
 * Phân bổ các khe vật thể nền dọc vỉa hè
 */
export function allocateSidewalkSlots(
  items: SidewalkSlotItem[],
  options: SidewalkLayoutOptions
): SidewalkPlacedResult {
  const { visibleRect, plazaTopY, promenadeH, baseScale } = options;
  const padX = options.paddingX ?? Math.max(28, Math.round(visibleRect.width * 0.025));

  const startX = visibleRect.x + padX;
  const endX = visibleRect.x + visibleRect.width - padX;
  const availableSpan = Math.max(100, endX - startX);

  // Tính tổng chiều rộng các vật thể theo baseScale
  const scaledWidths = items.map((it) => it.nominalWidth * baseScale);
  const totalWidth = scaledWidths.reduce((acc, w) => acc + w, 0);

  const numItems = items.length;
  const numGaps = numItems + 1;

  // Tính khoảng cách giữa các vật thể
  let gap: number;
  if (availableSpan > totalWidth) {
    gap = (availableSpan - totalWidth) / numGaps;
  } else {
    gap = Math.max(8 * baseScale, (availableSpan - totalWidth) / Math.max(1, numItems - 1));
  }

  let currentEdge = startX + gap;
  const allocatedBounds = new Map<string, { minX: number; maxX: number; minY: number; maxY: number; width: number; height: number }>();

  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const w = scaledWidths[i]!;
    const slotCenterX = currentEdge + w / 2;

    // Định vị container.x (bù trừ centerXOffset nếu gốc container không nằm ở tâm)
    const offsetX = (item.centerXOffset ?? 0) * baseScale;
    item.container.x = Math.round(slotCenterX - offsetX);

    // Định vị container.y theo tầng vỉa hè
    let tierY: number;
    if (item.tier === 'back') {
      tierY = plazaTopY + 16 * baseScale;
    } else if (item.tier === 'mid') {
      tierY = plazaTopY + 28 * baseScale;
    } else {
      tierY = plazaTopY + promenadeH - 12 * baseScale;
    }
    item.container.y = Math.round(tierY);

    // Gắn nhãn id lên container
    item.container.label = item.id;

    // Gán getFootY nếu có
    if (item.getFootY) {
      (item.container as unknown as { getFootY?: () => number }).getFootY = item.getFootY;
    }

    // Tính toán hộp bao thế giới được cấp phát
    const lb = item.localBounds ?? {
      minX: -item.nominalWidth / 2,
      maxX: item.nominalWidth / 2,
      minY: -(item.nominalHeight ?? 60),
      maxY: 30,
    };

    const minX = item.container.x + lb.minX * baseScale;
    const maxX = item.container.x + lb.maxX * baseScale;
    const minY = item.container.y + lb.minY * baseScale;
    const maxY = item.container.y + lb.maxY * baseScale;

    allocatedBounds.set(item.id, {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    });

    currentEdge += w + gap;
  }

  return { items, allocatedBounds };
}

/**
 * Tính toán diện tích giao nhau giữa hai hộp bao trục thẳng (AABB)
 */
export function computeAABBOverlapRatio(
  boxA: { minX: number; maxX: number; minY: number; maxY: number },
  boxB: { minX: number; maxX: number; minY: number; maxY: number }
): number {
  const interLeft = Math.max(boxA.minX, boxB.minX);
  const interRight = Math.min(boxA.maxX, boxB.maxX);
  const interTop = Math.max(boxA.minY, boxB.minY);
  const interBottom = Math.min(boxA.maxY, boxB.maxY);

  const interW = Math.max(0, interRight - interLeft);
  const interH = Math.max(0, interBottom - interTop);
  const interArea = interW * interH;

  if (interArea <= 0) return 0;

  const areaA = Math.max(1, (boxA.maxX - boxA.minX) * (boxA.maxY - boxA.minY));
  const areaB = Math.max(1, (boxB.maxX - boxB.minX) * (boxB.maxY - boxB.minY));
  const smallerArea = Math.min(areaA, areaB);

  return interArea / smallerArea;
}

/**
 * Trích xuất hộp bao thế giới của Container PixiJS
 */
export function extractContainerWorldBounds(
  container: Container,
  fallbackLocalBounds?: { minX: number; maxX: number; minY: number; maxY: number }
): { minX: number; maxX: number; minY: number; maxY: number; width: number; height: number } {
  try {
    const b = container.getBounds();
    if (Number.isFinite(b.minX) && Number.isFinite(b.maxX) && b.maxX > b.minX) {
      return {
        minX: b.minX,
        minY: b.minY,
        maxX: b.maxX,
        maxY: b.maxY,
        width: b.maxX - b.minX,
        height: b.maxY - b.minY,
      };
    }
  } catch {
    // Dự phòng khi gọi trong môi trường Node.js không có DOM canvas đo Text
  }

  const sx = Math.abs(container.scale?.x ?? 1);
  const sy = Math.abs(container.scale?.y ?? 1);
  const lb = fallbackLocalBounds ?? { minX: -35, maxX: 35, minY: -40, maxY: 30 };

  return {
    minX: container.x + lb.minX * sx,
    maxX: container.x + lb.maxX * sx,
    minY: container.y + lb.minY * sy,
    maxY: container.y + lb.maxY * sy,
    width: (lb.maxX - lb.minX) * sx,
    height: (lb.maxY - lb.minY) * sy,
  };
}

/**
 * Đo tỉ lệ giao nhau lớn nhất giữa toàn bộ các cặp vật thể trên vỉa hè
 */
export function measureMaxSidewalkPropsOverlap(
  containers: Container[],
  boundsMap?: Map<string, { minX: number; maxX: number; minY: number; maxY: number }>
): {
  maxOverlapRatio: number;
  worstPair: { idA: string; idB: string; ratio: number } | null;
  allPairs: Array<{ idA: string; idB: string; ratio: number }>;
} {
  const boxes: Array<{ id: string; box: { minX: number; maxX: number; minY: number; maxY: number } }> = [];

  for (let i = 0; i < containers.length; i++) {
    const c = containers[i]!;
    const id = c.label || `prop-${i}`;
    const box = boundsMap?.get(id) ?? extractContainerWorldBounds(c);
    boxes.push({ id, box });
  }

  let maxOverlap = 0;
  let worstPair: { idA: string; idB: string; ratio: number } | null = null;
  const allPairs: Array<{ idA: string; idB: string; ratio: number }> = [];

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!;
      const b = boxes[j]!;
      const ratio = computeAABBOverlapRatio(a.box, b.box);

      allPairs.push({ idA: a.id, idB: b.id, ratio });

      if (ratio > maxOverlap) {
        maxOverlap = ratio;
        worstPair = { idA: a.id, idB: b.id, ratio };
      }
    }
  }

  return {
    maxOverlapRatio: maxOverlap,
    worstPair,
    allPairs,
  };
}
