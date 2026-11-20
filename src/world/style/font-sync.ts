import { Text, TextStyle, type TextStyleOptions } from 'pixi.js';

/**
 * 4P-01: Font chuẩn đồng bộ xuyên suốt toàn bộ UI và PixiJS Canvas.
 * Lưu ý quan trọng:
 * - Đặt 'Nunito' và 'Baloo 2' đầu tiên (đã nạp đủ subset=vietnamese trong index.html).
 * - Khóa fontWeight tối đa ở '800' (vì 'Baloo 2' chỉ có weight 400..800; dùng '900' sẽ làm
 *   Canvas 2D trên Windows fallback chữ 'Ừ', 'Ầ', 'Ặ' về font hệ thống bị lỗi nét!).
 */
export const SYNCED_APP_FONT_FAMILY = "'Nunito', 'Baloo 2', 'Segoe UI', Arial, sans-serif";

const registeredPixiTexts = new Set<Text>();
let fontReadyListenerAttached = false;

export function normalizeVietnameseText(input: string): string {
  // Chuẩn hóa mọi ký tự tiếng Việt tổ hợp (NFD) về dựng sẵn (NFC) để không bao giờ tách dấu!
  return (input ?? '').normalize('NFC');
}

export function unregisterSyncedPixiText(txt: Text | null | undefined): void {
  if (txt) {
    registeredPixiTexts.delete(txt);
  }
}

export function getRegisteredPixiTextsCount(): number {
  for (const txt of Array.from(registeredPixiTexts)) {
    if (!txt || txt.destroyed) {
      registeredPixiTexts.delete(txt);
    }
  }
  return registeredPixiTexts.size;
}

export function refreshAllRegisteredPixiTexts(): void {
  for (const txt of Array.from(registeredPixiTexts)) {
    if (!txt || txt.destroyed) {
      registeredPixiTexts.delete(txt);
      continue;
    }
    try {
      const normalized = normalizeVietnameseText(txt.text);
      txt.style.fontFamily = SYNCED_APP_FONT_FAMILY;
      if (txt.style.fontWeight === '900') {
        txt.style.fontWeight = '800';
      }
      // Gán lại text và kích hoạt render lại texture sau khi font web đã sẵn sàng:
      txt.text = normalized + ' ';
      txt.text = normalized;
    } catch {
      // ignore headless
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent('fonts:ready'));
    } catch {
      // ignore headless
    }
  }
}

function ensureFontReadyHook(): void {
  if (fontReadyListenerAttached || typeof document === 'undefined') return;
  fontReadyListenerAttached = true;

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        refreshAllRegisteredPixiTexts();
        setTimeout(refreshAllRegisteredPixiTexts, 150);
        setTimeout(refreshAllRegisteredPixiTexts, 600);
      })
      .catch(() => {});
  }
}

/**
 * Tạo đối tượng PIXI.Text đã được đồng bộ font chuẩn Tiếng Việt NFC và tự động làm tươi khi Google Fonts tải xong.
 */
export function createSyncedPixiText(
  rawText: string,
  styleOptions: Partial<TextStyleOptions> = {}
): Text {
  ensureFontReadyHook();
  const cleanText = normalizeVietnameseText(rawText);

  const safeWeight =
    styleOptions.fontWeight === '900' ? '800' : (styleOptions.fontWeight ?? '800');

  const strokeOptions =
    typeof styleOptions.stroke === 'object' && styleOptions.stroke !== null
      ? {
          join: 'round' as const,
          cap: 'round' as const,
          miterLimit: 10,
          ...styleOptions.stroke,
        }
      : styleOptions.stroke;

  const style = new TextStyle({
    ...styleOptions,
    stroke: strokeOptions,
    fontFamily: SYNCED_APP_FONT_FAMILY,
    fontWeight: safeWeight,
    padding: Math.max(12, Number(styleOptions.padding ?? 8)),
  });

  const textNode = new Text({
    text: cleanText,
    style,
  });

  registeredPixiTexts.add(textNode);
  // 4R-02: Tự động gỡ khỏi Set ngay khi Text bị destroy để triệt tiêu 100% rò rỉ bộ nhớ qua nhiều vòng bốc!
  textNode.once?.('destroyed', () => {
    registeredPixiTexts.delete(textNode);
  });

  return textNode;
}

/**
 * 4V-08: Tạo đối tượng PIXI.Text cho Ký Hiệu Toán Học với đường viền bo tròn kín 100%
 * Padding rộng rãi (18px) + stroke round/cap + dropShadow bù góc để glyph nghiêng không bao giờ bị cắt viền
 */
export function createSyncedMathPixiText(
  rawSymbol: string,
  fontSize = 22,
  fillColor: number = 0xFFE082,
  strokeColor: number = 0x6B3A5B
): Text {
  ensureFontReadyHook();
  // Thêm khoảng trắng mỏng hai đầu để các ký hiệu nghiêng như f(x), ∫, ∂, ∑ KHÔNG BAO GIỜ bị cắt lẹm viền trái/phải!
  const cleanSymbol = ` ${normalizeVietnameseText(rawSymbol).trim()} `;
  const strokeWidth = Math.max(4.5, Math.round(fontSize * 0.24));

  const style = new TextStyle({
    fontFamily: SYNCED_APP_FONT_FAMILY,
    fontSize,
    fontWeight: '800',
    fill: fillColor,
    align: 'center',
    // BẮT BUỘC đặt join: 'round', cap: 'round', miterLimit: 10 và padding: 18
    // để đường viền bao kín 100% chu vi mọi ký hiệu toán học mà không bị cắt ở đỉnh/đáy/cạnh bên!
    stroke: {
      color: strokeColor,
      width: strokeWidth,
      join: 'round',
      cap: 'round',
      miterLimit: 10,
    },
    dropShadow: {
      color: strokeColor,
      alpha: 0.95,
      blur: 0,
      distance: 1.8,
      angle: Math.PI * 0.25,
    },
    padding: 18,
  });

  const textNode = new Text({
    text: cleanSymbol,
    style,
  });
  textNode.anchor.set(0.5, 0.5);

  registeredPixiTexts.add(textNode);
  textNode.once?.('destroyed', () => {
    registeredPixiTexts.delete(textNode);
  });

  return textNode;
}

/**
 * Khởi tạo đồng bộ font toàn cục và đăng ký callback khi font load xong
 */
export function initGlobalFontSync(callback?: () => void): () => void {
  ensureFontReadyHook();
  if (callback && typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => callback()).catch(() => {});
  }
  return () => {};
}
