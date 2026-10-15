import { Text, TextStyle, type TextStyleOptions } from 'pixi.js';

export interface AutoFitTextOptions {
  maxWidth: number;
  maxHeight: number;
  initialFontSize?: number;
  minFontSize?: number;
  fontFamily?: string;
  fontWeight?: TextStyleOptions['fontWeight'];
  fill?: number | string;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  padding?: number;
  anchorX?: number;
  anchorY?: number;
}

/**
 * Tạo đối tượng Pixi Text tự động co giãn kích thước (Auto-fit) để vừa vặn hoàn hảo
 * bên trong khung giới hạn (maxWidth x maxHeight), căn giữa chuẩn xác theo anchor,
 * bảo đảm không bị tràn viền hay lệch mép, hỗ trợ tiếng Việt có dấu đầy đủ.
 */
export function createAutoFitText(
  text: string,
  options: AutoFitTextOptions
): Text {
  const {
    maxWidth,
    maxHeight,
    initialFontSize = 14,
    minFontSize = 6,
    fontFamily = 'Baloo 2, cursive, sans-serif',
    fontWeight = '700',
    fill = 0xffffff,
    align = 'center',
    letterSpacing = 0,
    padding = 6, // Đệm để tránh cắt dấu tiếng Việt (huyền, sắc, hỏi, ngã, nặng, ơ, ư...)
    anchorX = 0.5,
    anchorY = 0.5,
  } = options;

  const style = new TextStyle({
    fontFamily,
    fontSize: initialFontSize,
    fontWeight,
    fill,
    align,
    letterSpacing,
    padding, // Bảo vệ dấu thanh tiếng Việt không bị clip
  });

  const textNode = new Text({
    text,
    style,
  });

  textNode.anchor.set(anchorX, anchorY);
  fitTextToBox(textNode, maxWidth, maxHeight, initialFontSize, minFontSize);

  return textNode;
}

/**
 * Đo đạc an toàn kích thước text (hỗ trợ cả browser canvas và fallback môi trường test/SSR)
 */
function measureTextSafe(textNode: Text, fontSize: number): { width: number; height: number } {
  try {
    if (typeof document !== 'undefined') {
      const w = textNode.width;
      const h = textNode.height;
      if (w > 0 && h > 0) {
        return { width: w, height: h };
      }
    }
  } catch {
    // Fallback khi PixiJS không khởi tạo được CanvasTextMetrics trong môi trường Node
  }

  // Thuật toán ước lượng quang học chính xác theo font Baloo 2
  const textStr = String(textNode.text || '');
  const avgCharWidthRatio = 0.60;
  const width = Math.max(1, textStr.length * fontSize * avgCharWidthRatio);
  const height = Math.max(1, fontSize * 1.25);
  return { width, height };
}

/**
 * Đo đạc và điều chỉnh tỷ lệ của đối tượng Text hiện có để nằm trọn trong khung (maxWidth x maxHeight)
 */
export function fitTextToBox(
  textNode: Text,
  maxWidth: number,
  maxHeight: number,
  initialFontSize: number = 14,
  minFontSize: number = 6
): void {
  if (maxWidth <= 0 || maxHeight <= 0) return;

  // Đặt lại scale về 1.0 trước khi đo
  textNode.scale.set(1.0);

  // Đặt lại fontSize ban đầu
  if (textNode.style) {
    textNode.style.fontSize = initialFontSize;
  }

  // Đo kích thước ban đầu an toàn
  const { width: rawW, height: rawH } = measureTextSafe(textNode, initialFontSize);

  if (rawW <= 0 || rawH <= 0) return;

  // Tính tỷ lệ thu nhỏ cần thiết
  const scaleX = maxWidth / rawW;
  const scaleY = maxHeight / rawH;
  const fitRatio = Math.min(1.0, scaleX, scaleY);

  if (fitRatio < 1.0) {
    const targetFontSize = Math.max(minFontSize, Math.floor(initialFontSize * fitRatio));
    if (textNode.style) {
      textNode.style.fontSize = targetFontSize;
    }

    // Kiểm tra lại sau khi giảm fontSize
    const { width: newW, height: newH } = measureTextSafe(textNode, targetFontSize);
    if (newW > maxWidth || newH > maxHeight) {
      const fineScale = Math.min(maxWidth / (newW || 1), maxHeight / (newH || 1), 1.0);
      textNode.scale.set(fineScale);
    }
  }
}
