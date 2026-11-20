import { Container, Graphics, type Text } from 'pixi.js';
import { WORLD_COLORS } from './types';
import { captionsEnabled } from '../core/quips';
import { SYNCED_APP_FONT_FAMILY, normalizeVietnameseText, createSyncedPixiText } from './style/font-sync';
import { CANVAS_LAYERS } from '../core/layer-registry';

/**
 * Kiểm tra xem tính năng câu thoại hài hước có đang bật không (qua quips.captionsEnabled)
 */
export function isCaptionsEnabled(): boolean {
  return captionsEnabled();
}

/**
 * Cấu hình hiển thị tên tiếng Việt: tự co cỡ chữ khi tên vừa dài, và cắt "…" khi tên quá dài
 */
export function getBubbleNameConfig(rawName: string): { displayName: string; fontSize: number } {
  const trimmed = rawName.trim();
  if (trimmed.length <= 10) {
    return { displayName: trimmed, fontSize: 13 };
  } else if (trimmed.length <= 14) {
    // Tự co chữ cho các tên tiếng Việt 3-4 chữ (vd: 'Nguyễn Ngọc Mai', 'Trần Phương Thảo')
    return { displayName: trimmed, fontSize: 11.5 };
  } else {
    // Cắt bớt và thêm dấu "…" cho các tên quá dài
    const truncated = trimmed.slice(0, 13).trimEnd() + '…';
    return { displayName: truncated, fontSize: 11 };
  }
}

export function formatPersonName(rawName: string, maxLength: number = 14): string {
  const cfg = getBubbleNameConfig(rawName);
  if (cfg.displayName.length <= maxLength) {
    return cfg.displayName;
  }
  return cfg.displayName.slice(0, maxLength - 1).trimEnd() + '…';
}

const activeNameBubbles = new Set<NameBubble>();
let bubbleRefreshHooksInstalled = false;

function ensureBubbleRefreshHooks(): void {
  if (bubbleRefreshHooksInstalled || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  bubbleRefreshHooksInstalled = true;

  const refreshAllBubbles = () => {
    for (const b of Array.from(activeNameBubbles)) {
      if (!b || !b.root || (b.root as any).destroyed) {
        activeNameBubbles.delete(b);
        continue;
      }
      b.invalidateLayoutCache();
    }
  };

  window.addEventListener('fonts:ready', refreshAllBubbles);
  window.addEventListener('resize', refreshAllBubbles);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshAllBubbles).catch(() => {});
  }
}

export class NameBubble {
  public root: Container;
  private bgGraphics: Graphics;
  private textNode: Text;
  private currentOffsetY: number = -52;
  private originalName: string;
  private originalFontSize: number = 13;
  private cachedTextWidth: number = 0;
  private lastDrawnState: { text: string; isHighlighted: boolean } | null = null;

  constructor(fullName: string) {
    ensureBubbleRefreshHooks();
    this.root = new Container();
    this.root.cullable = true;
    // AUDIT-42: Tắt isRenderGroup trên từng NameBubble để không xé batch thành 30-70 GPU render group
    this.root.isRenderGroup = false;
    activeNameBubbles.add(this);
    this.originalName = normalizeVietnameseText(fullName);

    const { displayName, fontSize } = getBubbleNameConfig(this.originalName);
    this.originalFontSize = fontSize;

    const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    this.textNode = createSyncedPixiText(displayName, {
      fontSize,
      fontWeight: '700',
      fill: WORLD_COLORS.strokePlum,
      align: 'center',
    });
    this.textNode.resolution = Math.max(2, Math.min(3, dpr * 1.5));
    this.textNode.anchor.set(0.5, 0.5);

    this.bgGraphics = new Graphics();
    this.root.addChild(this.bgGraphics);
    this.root.addChild(this.textNode);

    this.recomputeTextWidth();
    this.drawBubble(false);
  }

  public get text(): string {
    return this.textNode ? this.textNode.text : '';
  }

  public get captionText(): string {
    return this.speechTextNode ? this.speechTextNode.text : '';
  }

  private recomputeTextWidth(): void {
    const currentText = this.textNode ? this.textNode.text : '';
    if (typeof document !== 'undefined' && this.textNode) {
      try {
        this.cachedTextWidth = this.textNode.width;
      } catch {
        this.cachedTextWidth = currentText.length * 8;
      }
    } else {
      this.cachedTextWidth = currentText.length * 8;
    }
  }

  public isCowPilotSpeech: boolean = false;

  private drawBubble(isHighlighted: boolean = false): void {
    if (this.isCowPilotSpeech) {
      this.drawCowPilotBubble();
      return;
    }

    const currentText = this.textNode ? this.textNode.text : '';
    if (
      this.lastDrawnState &&
      this.lastDrawnState.text === currentText &&
      this.lastDrawnState.isHighlighted === isHighlighted
    ) {
      return;
    }
    this.lastDrawnState = { text: currentText, isHighlighted };

    const textW = Math.max(38, this.cachedTextWidth + 16);
    const textH = 22;
    const r = 10;
    const halfW = textW / 2;

    this.bgGraphics.clear();

    const bgColor = isHighlighted ? WORLD_COLORS.butter : WORLD_COLORS.surfaceCard;
    const strokeColor = isHighlighted ? WORLD_COLORS.accentLotus : WORLD_COLORS.strokePlum;
    const strokeWidth = isHighlighted ? 2.5 : 2;

    // 1. Thân hộp thoại bo tròn
    this.bgGraphics
      .roundRect(-halfW, -textH, textW, textH, r)
      .fill(bgColor)
      .stroke({ width: strokeWidth, color: strokeColor });

    // 2. Đuôi tam giác hướng xuống đỉnh đầu nhân vật
    this.bgGraphics
      .poly([-5, 0, 5, 0, 0, 6])
      .fill(bgColor)
      .stroke({ width: strokeWidth, color: strokeColor });

    // 3. Che nét phân cách giữa đuôi và thân hộp thoại để tạo nét liền mạch hoàn mỹ
    this.bgGraphics
      .moveTo(-4, 0)
      .lineTo(4, 0)
      .stroke({ width: strokeWidth + 0.8, color: bgColor });

    // Định vị lại chữ ở giữa hộp
    this.textNode.position.set(0, -textH / 2);
  }

  public isCapturedWinner: boolean = false;
  public isCaptureZooming: boolean = false;
  private zoomRafId: number | null = null;
  private zoomTimeoutId: any = null;
  private isDestroyed: boolean = false;

  public triggerCaptureNameZoom(durationMs: number = 1600): void {
    if (this.zoomRafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.zoomRafId);
      this.zoomRafId = null;
    }
    if (this.zoomTimeoutId) {
      clearTimeout(this.zoomTimeoutId);
      this.zoomTimeoutId = null;
    }
    if (this.isDestroyed || (this.root as any)?.destroyed) return;

    this.isCapturedWinner = true;
    this.isCaptureZooming = true;
    this.root.visible = true;
    this.root.alpha = 1.0;
    this.root.zIndex = 10000;

    // Hiển thị đầy đủ 100% họ và tên nhân vật không bị cắt ngắn
    this.textNode.text = this.originalName;
    const len = this.originalName.length;
    const fontSize = len <= 10 ? 14 : len <= 16 ? 12.5 : 11;
    this.textNode.style.fontSize = fontSize;
    this.textNode.style.fontWeight = '800';
    this.textNode.style.fill = WORLD_COLORS.strokePlum;

    this.drawWinnerBubble();

    // Hiệu ứng đàn hồi Overshoot: 1.0 -> 2.6 -> 2.35 trong 220ms, giữ tới durationMs rồi tween biến mất
    if (typeof performance !== 'undefined' && typeof requestAnimationFrame !== 'undefined') {
      const startTime = performance.now();
      const animLoop = () => {
        if (this.isDestroyed || (this.root as any)?.destroyed) {
          this.zoomRafId = null;
          return;
        }
        const now = performance.now();
        const elapsed = now - startTime;

        if (elapsed < 220) {
          const p = elapsed / 220;
          let s = 1.0;
          if (p < 0.65) {
            s = 1.0 + (2.6 - 1.0) * (p / 0.65);
          } else {
            s = 2.6 - (2.6 - 2.35) * ((p - 0.65) / 0.35);
          }
          this.root.scale.set(s, s);
          this.zoomRafId = requestAnimationFrame(animLoop);
        } else if (elapsed < durationMs) {
          this.root.scale.set(2.35, 2.35);
          this.root.alpha = 1.0;
          this.zoomRafId = requestAnimationFrame(animLoop);
        } else if (elapsed < durationMs + 250) {
          const shrinkP = (elapsed - durationMs) / 250;
          const s = 2.35 * (1 - shrinkP);
          this.root.scale.set(Math.max(0, s), Math.max(0, s));
          this.root.alpha = Math.max(0, 1 - shrinkP);
          this.zoomRafId = requestAnimationFrame(animLoop);
        } else {
          this.root.visible = false;
          this.root.scale.set(1.0, 1.0);
          this.root.alpha = 1.0;
          this.isCapturedWinner = false;
          this.isCaptureZooming = false;
          this.zoomRafId = null;
        }
      };
      this.zoomRafId = requestAnimationFrame(animLoop);
    } else {
      // Fallback môi trường test / headless
      this.root.scale.set(2.35, 2.35);
    }
  }

  public dismissCaptureNameZoom(shrinkDurationMs: number = 250): void {
    if (this.zoomRafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.zoomRafId);
      this.zoomRafId = null;
    }
    if (this.zoomTimeoutId) {
      clearTimeout(this.zoomTimeoutId);
      this.zoomTimeoutId = null;
    }

    if (typeof performance === 'undefined' || typeof requestAnimationFrame === 'undefined') {
      this.root.visible = false;
      this.root.scale.set(1.0, 1.0);
      this.root.alpha = 1.0;
      this.isCapturedWinner = false;
      this.isCaptureZooming = false;
      return;
    }

    const startTime = performance.now();
    const startScale = this.root.scale.x;
    const startAlpha = this.root.alpha;

    const dismissLoop = () => {
      if (this.isDestroyed || (this.root as any)?.destroyed) {
        this.zoomRafId = null;
        return;
      }
      const elapsed = performance.now() - startTime;
      const p = Math.min(1, elapsed / shrinkDurationMs);
      const s = startScale * (1 - p);
      this.root.scale.set(Math.max(0, s), Math.max(0, s));
      this.root.alpha = Math.max(0, startAlpha * (1 - p));

      if (p < 1) {
        this.zoomRafId = requestAnimationFrame(dismissLoop);
      } else {
        this.root.visible = false;
        this.root.scale.set(1.0, 1.0);
        this.root.alpha = 1.0;
        this.isCapturedWinner = false;
        this.isCaptureZooming = false;
        this.zoomRafId = null;
      }
    };
    this.zoomRafId = requestAnimationFrame(dismissLoop);
  }

  public setText(name: string): void {
    this.originalName = normalizeVietnameseText(name);
    this.cachedTextWidth = 0;
    this.lastDrawnState = null;
    if (this.textNode) {
      const { displayName, fontSize } = getBubbleNameConfig(this.originalName);
      this.originalFontSize = fontSize;
      this.textNode.text = displayName;
      if (this.textNode.style) {
        this.textNode.style.fontSize = fontSize;
      }
      this.recomputeTextWidth();
      this.drawBubble(false);
    }
  }

  /**
   * AUDIT-42: Xóa cache cachedTextWidth & lastDrawnState và cập nhật lại resolution khi web font tải xong hoặc đổi DPR
   */
  public invalidateLayoutCache(): void {
    if (!this.root || (this.root as any).destroyed) return;
    const wasHighlighted = this.lastDrawnState?.isHighlighted ?? false;
    this.cachedTextWidth = 0;
    this.lastDrawnState = null;
    const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    const nextRes = Math.max(2, Math.min(3, dpr * 1.5));
    if (this.textNode && !(this.textNode as any).destroyed) {
      this.textNode.resolution = nextRes;
    }
    if (this.speechTextNode && !(this.speechTextNode as any).destroyed) {
      this.speechTextNode.resolution = nextRes;
    }
    this.recomputeTextWidth();
    if (this.isCapturedWinner) {
      this.drawWinnerBubble();
    } else if (this.isCowPilotSpeech) {
      this.drawCowPilotBubble();
    } else {
      this.drawBubble(wasHighlighted);
    }
  }

  public setHighlightedWinnerStyle(winner: boolean = true): void {
    if (winner) {
      this.isCapturedWinner = true;
      this.drawWinnerBubble();
    } else {
      this.restoreName();
    }
  }

  public revealAsCapturedWinner(targetScale: number = 1.65): void {
    this.restoreName();
    this.isCapturedWinner = true;
    this.root.visible = true;
    this.root.alpha = 1.0;
    this.root.zIndex = CANVAS_LAYERS.WINNER_NAME_REVEAL;
    this.drawWinnerBubble();
    this.root.scale.set(targetScale, targetScale);
  }

  private drawWinnerBubble(): void {
    // AUDIT-31: Xóa cache lastDrawnState để sau lượt khi gọi drawBubble(false)/restoreName() không bị kẹt vĩnh viễn khung vàng
    this.lastDrawnState = null;
    this.recomputeTextWidth();
    const textW = Math.max(54, this.cachedTextWidth + 24);
    const textH = 28;
    const r = 12;
    const halfW = textW / 2;

    this.bgGraphics.clear();
    const bgColor = WORLD_COLORS.butter; // #FFE082 (Vàng bơ nổi bật)
    const outerStrokeColor = WORLD_COLORS.accentLotus; // #F72585 (Hồng cánh sen đậm dày 4px)
    const innerStrokeColor = WORLD_COLORS.strokePlum; // #6B3A5B (Viền mận dày 2px)

    // 1. Viền ngoài Hồng cánh sen đậm (#F72585, dày 4px)
    this.bgGraphics
      .roundRect(-halfW - 2, -textH - 2, textW + 4, textH + 4, r + 2)
      .fill(bgColor)
      .stroke({ width: 4.0, color: outerStrokeColor, join: 'round', cap: 'round' });

    // 2. Viền trong Mận (#6B3A5B, dày 2px)
    this.bgGraphics
      .roundRect(-halfW, -textH, textW, textH, r)
      .stroke({ width: 2.0, color: innerStrokeColor, join: 'round', cap: 'round' });

    // 3. Đuôi tam giác hướng xuống đỉnh đầu nhân vật
    this.bgGraphics
      .poly([-7, 0, 7, 0, 0, 8])
      .fill(bgColor)
      .stroke({ width: 4.0, color: outerStrokeColor, join: 'round', cap: 'round' });

    // 4. Che nét phân cách đuôi
    this.bgGraphics
      .moveTo(-5, 0)
      .lineTo(5, 0)
      .stroke({ width: 5.5, color: bgColor });

    this.textNode.style.fontWeight = '800';
    this.textNode.style.fill = WORLD_COLORS.strokePlum;
    this.textNode.position.set(0, -textH / 2);
  }

  public setHighlighted(highlight: boolean): void {
    this.drawBubble(highlight);
  }

  private speechContainer: Container | null = null;
  private speechBg: Graphics | null = null;
  private speechTextNode: Text | null = null;

  /**
   * Hiển thị câu thoại phụ nằm DƯỚI bảng tên, kích thước <= 60% cỡ chữ bảng tên (4D-5)
   * Tuyệt đối không thay thế hay che khuất bảng tên của người được chọn
   */
  public showCaptionText(text: string, isPanic: boolean = true): void {
    if (!text || text.trim() === '' || !isCaptionsEnabled()) {
      this.hideCaptionText();
      return;
    }
    if (!this.speechContainer) {
      this.speechContainer = new Container();
      this.speechContainer.label = 'SpeechCaptionContainer';
      this.speechBg = new Graphics();
      this.speechTextNode = createSyncedPixiText('', {
        fontSize: 8.0,
        fontWeight: '700',
        fill: WORLD_COLORS.strokePlum,
        align: 'center',
      });
      this.speechTextNode.resolution = 2;
      this.speechTextNode.anchor.set(0.5, 0.5);
      this.speechContainer.addChild(this.speechBg);
      this.speechContainer.addChild(this.speechTextNode);
      this.root.addChild(this.speechContainer);
    }

    if (!this.speechTextNode || !this.speechBg || !this.speechContainer) {
      return;
    }

    this.speechTextNode.text = normalizeVietnameseText(text);
    // Cỡ chữ <= 60% cỡ chữ bảng tên theo 4D-5
    const nameFontSize = this.originalFontSize || 13;
    const captionFontSize = Math.min(8.0, Math.floor(nameFontSize * 0.60));
    this.speechTextNode.style.fontSize = captionFontSize;

    const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    this.speechTextNode.resolution = Math.max(2, Math.min(3, dpr * 1.5));

    let textW = 32;
    try {
      textW = this.speechTextNode.width;
    } catch {
      textW = text.length * 5.5;
    }
    const captionW = Math.max(30, textW + 12);
    const captionH = 16;
    const halfW = captionW / 2;

    this.speechBg.clear();
    this.speechBg
      .roundRect(-halfW, -captionH / 2, captionW, captionH, 6)
      .fill({ color: 0xFFF7F2, alpha: 0.95 })
      .stroke({ width: 1.5, color: isPanic ? WORLD_COLORS.accentLotus : WORLD_COLORS.strokePlum });

    // Đặt DƯỚI bảng tên, không che bảng tên và không che mặt
    this.speechContainer.position.set(0, 14);
    this.speechContainer.visible = true;
  }

  public hideCaptionText(): void {
    if (this.speechContainer) {
      this.speechContainer.visible = false;
    }
  }

  public setPanicText(text?: string | null, isPanic: boolean = true): void {
    if (!text || text.trim() === '' || !isCaptionsEnabled()) {
      this.setVisible(false);
      return;
    }
    // Nếu là người được chọn (winner), giữ nguyên tên và hiện thoại phụ bên dưới (4D-5)
    if (this.isCapturedWinner) {
      this.showCaptionText(text, isPanic);
      this.setVisible(true);
      return;
    }
    this.textNode.text = normalizeVietnameseText(text);
    // Cỡ chữ thoại người ngoài <= 10px để không lấn át bảng tên người trúng (4D-5)
    this.textNode.style.fontSize = isPanic ? Math.min(10, this.originalFontSize) : this.originalFontSize;
    this.recomputeTextWidth();
    this.drawBubble(isPanic);
    this.setVisible(true);
  }

  public setCowPilotSpeech(text: string): void {
    if (!text || text.trim() === '' || !isCaptionsEnabled()) {
      this.setVisible(false);
      return;
    }
    this.isCowPilotSpeech = true;
    const normalized = normalizeVietnameseText(text);
    this.textNode.text = normalized;
    this.textNode.style.fontFamily = SYNCED_APP_FONT_FAMILY;
    this.textNode.style.fontSize = 24;
    this.textNode.style.fontWeight = '800';
    this.textNode.style.fill = WORLD_COLORS.strokePlum;
    this.textNode.style.wordWrap = true;
    this.textNode.style.wordWrapWidth = 400;
    this.textNode.style.align = 'center';

    this.drawCowPilotBubble();
    this.setVisible(true);
    this.root.zIndex = CANVAS_LAYERS.COW_PILOT_SPEECH;
  }

  public drawCowPilotBubble(): void {
    let measuredW = 120;
    let measuredH = 34;
    try {
      measuredW = this.textNode.width;
      measuredH = this.textNode.height;
    } catch {
      measuredW = this.textNode.text.length * 13;
      measuredH = 34;
    }

    const padX = 22;
    const padY = 13;
    const borderRadius = 20;
    const bgFillColor = 0xFFE082; // Nền vàng bơ nổi bật
    const borderStrokeColor = 0xF72585; // Viền hồng sen đậm
    const borderStrokeWidth = 3.4;

    const textW = Math.min(440, Math.max(70, measuredW + padX * 2));
    const textH = Math.max(48, measuredH + padY * 2);
    const halfW = textW / 2;

    this.bgGraphics.clear();
    // 1. Thân hộp thoại bo tròn
    this.bgGraphics
      .roundRect(-halfW, -textH, textW, textH, borderRadius)
      .fill(bgFillColor)
      .stroke({ width: borderStrokeWidth, color: borderStrokeColor, join: 'round', cap: 'round' });

    // 2. Đuôi tam giác hướng xuống đỉnh đầu Bò
    this.bgGraphics
      .poly([-9, 0, 9, 0, 0, 11])
      .fill(bgFillColor)
      .stroke({ width: borderStrokeWidth, color: borderStrokeColor, join: 'round', cap: 'round' });

    // 3. Che nét phân cách giữa đuôi và thân hộp thoại
    this.bgGraphics
      .moveTo(-7, 0)
      .lineTo(7, 0)
      .stroke({ width: borderStrokeWidth + 1.2, color: bgFillColor });

    this.textNode.position.set(0, -textH / 2);
  }

  public restoreName(): void {
    this.isCapturedWinner = false;
    this.isCowPilotSpeech = false;
    this.lastDrawnState = null;
    this.hideCaptionText();
    const { displayName, fontSize } = getBubbleNameConfig(this.originalName);
    this.textNode.text = displayName;
    this.textNode.style.fontFamily = SYNCED_APP_FONT_FAMILY;
    this.textNode.style.fontSize = fontSize;
    this.textNode.style.fontWeight = '700';
    this.textNode.style.wordWrap = false;
    this.recomputeTextWidth();
    this.drawBubble(false);
  }

  /**
   * Cập nhật vị trí bám theo nhân vật kèm bù trừ chống chồng lấn và tỉ lệ xa gần
   */
  public updatePosition(
    characterX: number,
    characterY: number,
    staggerOffsetY: number = 0,
    characterScale: number = 1,
    customBaseOffsetY: number = -52
  ): void {
    const targetY = characterY + customBaseOffsetY * characterScale + staggerOffsetY;
    this.root.x = characterX;
    this.currentOffsetY += (targetY - (this.root.y || targetY)) * 0.35;
    this.root.y = targetY;
  }

  public setVisible(visible: boolean): void {
    this.root.visible = visible;
  }

  public destroy(): void {
    this.isDestroyed = true;
    activeNameBubbles.delete(this);
    if (this.zoomRafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.zoomRafId);
      this.zoomRafId = null;
    }
    if (this.zoomTimeoutId) {
      clearTimeout(this.zoomTimeoutId);
      this.zoomTimeoutId = null;
    }
    this.hideCaptionText();
    this.root.destroy({ children: true });
  }
}

export { bubbles, BubbleController } from './bubble-controller';
