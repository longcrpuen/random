/**
 * SEASONAL HUD OVERLAY MANAGER (5A-02, 5C-04)
 * Hiệu ứng 4 Mùa Biến Hóa Trực Tiếp Trên Các Thanh UI:
 * - Mùa Đông: Tuyết đọng dày 3D, nhũ băng rủ có giọt nước nhỏ, sương giá 4 góc, chú người tuyết mini 18px.
 * - Mùa Hè: Dải giọt tan chảy (Summer Melt Drips) co giãn nhỏ giọt trên Top Bar, Bottom Bar & Nút Bốc!,
 *           sóng hơi nóng bốc lên (Rising Heat-Haze Shimmer) và tia nắng tỏa góc.
 * - Mùa Thu: Dải lá phong đỏ, ngân hạnh vàng & quả sồi đậu trên gờ thanh, gió thu cuốn lá rụng xoay lượn.
 * - Mùa Xuân: Dây hoa anh đào & lộc non ôm góc thanh nở phập phồng, đôi bướm xuân tương tác bay khi rê chuột.
 *
 * 5C-04 GPU COMPOSITOR OPTIMIZATION:
 * Pre-mount sẵn 4 lớp mùa trong `mount()` (1 lần duy nhất lúc khởi động).
 * Khi chuyển mùa (`applySeason`), TUYỆT ĐỐI KHÔNG gọi `innerHTML = ...`!
 * Chỉ chuyển đổi `display: block / none` trên 4 lớp mùa để đạt 144 FPS mượt mà.
 */

import { SeasonThemeId } from '../world/style/season-themes';
import { DOM_Z_INDEX } from '../core/layer-registry';

interface SeasonHudLayers {
  top?: HTMLElement;
  bottom?: HTMLElement;
  pick?: HTMLElement;
}

export class SeasonalHudOverlayManager {
  private static instance: SeasonalHudOverlayManager | null = null;
  private currentSeason: SeasonThemeId = 'spring';
  private topBarEl: HTMLElement | null = null;
  private bottomBarEl: HTMLElement | null = null;
  private pickBtnEl: HTMLElement | null = null;

  private topOverlayEl: HTMLElement | null = null;
  private bottomOverlayEl: HTMLElement | null = null;
  private pickOverlayEl: HTMLElement | null = null;

  private isMounted: boolean = false;
  private views: Record<SeasonThemeId, SeasonHudLayers> = {
    spring: {},
    summer: {},
    autumn: {},
    winter: {},
  };

  private leafTimer: number | null = null;
  private butterflyTimer: ReturnType<typeof setTimeout> | null = null;
  private isButterflyFlying: boolean = false;
  private boundBottomBarEl: HTMLElement | null = null;
  private boundPickBtnEl: HTMLElement | null = null;
  private readonly butterflyHoverHandler = (): void => {
    this.handleSpringButterflyHover();
  };

  public static getInstance(): SeasonalHudOverlayManager {
    if (!this.instance) {
      this.instance = new SeasonalHudOverlayManager();
    }
    return this.instance;
  }

  constructor() {
    // Overlays are anchored inside their parent HUD bars; no window resize listener needed
  }

  public init(initialSeason: SeasonThemeId = 'spring'): void {
    this.currentSeason = initialSeason;
    this.mount();
  }

  public applySeason(season: SeasonThemeId): void {
    this.currentSeason = season;
    this.clearSeasonTimers();

    const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
    for (const s of seasons) {
      const isTarget = (s === season);
      const displayVal = isTarget ? 'block' : 'none';
      const v = this.views[s];
      if (v) {
        if (v.top && v.top.style) v.top.style.display = displayVal;
        if (v.bottom && v.bottom.style) v.bottom.style.display = displayVal;
        if (v.pick && v.pick.style) v.pick.style.display = displayVal;
      }
    }

    if (season === 'autumn' && this.bottomBarEl && typeof window !== 'undefined') {
      this.leafTimer = window.setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        this.spawnDetachedAutumnLeaf();
      }, 3200);
    }
  }

  public mount(): void {
    if (typeof document === 'undefined') return;

    const findEl = (id: string, ...selectors: string[]): HTMLElement | null => {
      try {
        if (typeof document.getElementById === 'function') {
          const el = document.getElementById(id);
          if (el) return el as HTMLElement;
        }
        if (typeof document.querySelector === 'function') {
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (el) return el as HTMLElement;
          }
        }
      } catch (err) {
        console.warn('[SeasonalHudOverlay] Lỗi truy vấn phần tử HUD:', err);
      }
      return null;
    };

    this.topBarEl = findEl('top-bar', '.header-bar');
    this.bottomBarEl = findEl('bottom-bar', '#slim-bottom-bar', '.slim-bottom-bar');
    this.pickBtnEl = findEl('btn-pick-action', '.btn-pick-slim', '.btn-pick');

    try {
      if (this.topBarEl && this.topBarEl.style) {
        this.topBarEl.style.overflow = 'visible';
        if (!this.topOverlayEl || this.topOverlayEl.parentElement !== this.topBarEl) {
          if (!this.topOverlayEl) {
            this.topOverlayEl = document.createElement('div');
            this.topOverlayEl.className = 'seasonal-hud-overlay top-hud-overlay';
            this.topOverlayEl.style.zIndex = String(DOM_Z_INDEX.FLOATING_HUD_DECOR || 10);
          }
          this.topBarEl.appendChild(this.topOverlayEl);
        }
      }

      if (this.bottomBarEl && this.bottomBarEl.style) {
        this.bottomBarEl.style.overflow = 'visible';
        if (!this.bottomOverlayEl || this.bottomOverlayEl.parentElement !== this.bottomBarEl) {
          if (!this.bottomOverlayEl) {
            this.bottomOverlayEl = document.createElement('div');
            this.bottomOverlayEl.className = 'seasonal-hud-overlay bottom-hud-overlay';
            this.bottomOverlayEl.style.zIndex = String(DOM_Z_INDEX.FLOATING_HUD_DECOR || 10);
          }
          this.bottomBarEl.appendChild(this.bottomOverlayEl);
        }
      }

      if (this.pickBtnEl && this.pickBtnEl.style) {
        this.pickBtnEl.style.overflow = 'visible';
        if (!this.pickOverlayEl || this.pickOverlayEl.parentElement !== this.pickBtnEl) {
          if (!this.pickOverlayEl) {
            this.pickOverlayEl = document.createElement('div');
            this.pickOverlayEl.className = 'seasonal-hud-overlay pick-btn-hud-overlay';
            this.pickOverlayEl.style.zIndex = String((DOM_Z_INDEX.FLOATING_HUD_DECOR || 10) + 1);
          }
          this.pickBtnEl.appendChild(this.pickOverlayEl);
        }
      }

      this.premountAllSeasonalViews();
      this.setupInteractivity();
      this.applySeason(this.currentSeason);
      this.isMounted = true;
    } catch {
      // Bỏ qua lỗi DOM an toàn trong môi trường mock / test
    }
  }

  public reposition(): void {
    // Overlays are placed inside parents with relative positioning, so they follow naturally
  }

  public render(): void {
    // 5C-04: Delegation to applySeason (zero DOM wipe/rebuild)
    this.applySeason(this.currentSeason);
  }

  public getIsPreMounted(): boolean {
    return this.isMounted;
  }

  private detachInteractivity(): void {
    if (this.boundBottomBarEl && typeof this.boundBottomBarEl.removeEventListener === 'function') {
      this.boundBottomBarEl.removeEventListener('mouseenter', this.butterflyHoverHandler);
    }
    if (this.boundPickBtnEl && typeof this.boundPickBtnEl.removeEventListener === 'function') {
      this.boundPickBtnEl.removeEventListener('mouseenter', this.butterflyHoverHandler);
    }
    this.boundBottomBarEl = null;
    this.boundPickBtnEl = null;
  }

  private setupInteractivity(): void {
    this.detachInteractivity();
    if (this.bottomBarEl) {
      this.bottomBarEl.addEventListener('mouseenter', this.butterflyHoverHandler);
      this.boundBottomBarEl = this.bottomBarEl;
    }
    if (this.pickBtnEl) {
      this.pickBtnEl.addEventListener('mouseenter', this.butterflyHoverHandler);
      this.boundPickBtnEl = this.pickBtnEl;
    }
  }

  private handleSpringButterflyHover(): void {
    if (this.currentSeason !== 'spring' || this.isButterflyFlying) return;
    this.isButterflyFlying = true;
    const butterflies = document.querySelectorAll('.spring-interactive-butterfly');
    butterflies.forEach((b) => {
      b.classList.add('is-flying');
    });
    if (this.butterflyTimer !== null) {
      clearTimeout(this.butterflyTimer);
    }
    this.butterflyTimer = setTimeout(() => {
      this.butterflyTimer = null;
      butterflies.forEach((b) => {
        b.classList.toggle('fly-to-other-side');
        b.classList.remove('is-flying');
      });
      this.isButterflyFlying = false;
    }, 1200);
  }

  private clearSeasonTimers(): void {
    if (this.leafTimer !== null) {
      clearInterval(this.leafTimer);
      this.leafTimer = null;
    }
    if (this.butterflyTimer !== null) {
      clearTimeout(this.butterflyTimer);
      this.butterflyTimer = null;
    }
    this.isButterflyFlying = false;
  }

  public destroy(): void {
    this.clearSeasonTimers();
    this.detachInteractivity();
    this.isMounted = false;
  }

  private premountAllSeasonalViews(): void {
    const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];

    // 1. Top overlay layers
    if (this.topOverlayEl) {
      this.topOverlayEl.innerHTML = '';
      for (const season of seasons) {
        const viewEl = document.createElement('div');
        viewEl.className = `seasonal-hud-view seasonal-hud-view-${season}`;
        viewEl.style.display = 'none';
        viewEl.innerHTML = this.getTopMarkup(season);
        this.topOverlayEl.appendChild(viewEl);
        this.views[season].top = viewEl;
      }
    }

    // 2. Bottom overlay layers
    if (this.bottomOverlayEl) {
      this.bottomOverlayEl.innerHTML = '';
      for (const season of seasons) {
        const viewEl = document.createElement('div');
        viewEl.className = `seasonal-hud-view seasonal-hud-view-${season}`;
        viewEl.style.display = 'none';
        viewEl.innerHTML = this.getBottomMarkup(season);
        this.bottomOverlayEl.appendChild(viewEl);
        this.views[season].bottom = viewEl;
      }
    }

    // 3. Pick button overlay layers
    if (this.pickOverlayEl) {
      this.pickOverlayEl.innerHTML = '';
      for (const season of seasons) {
        const viewEl = document.createElement('div');
        viewEl.className = `seasonal-hud-view seasonal-hud-view-${season}`;
        viewEl.style.display = 'none';
        viewEl.innerHTML = this.getPickMarkup(season);
        this.pickOverlayEl.appendChild(viewEl);
        this.views[season].pick = viewEl;
      }
    }
  }

  private getTopMarkup(season: SeasonThemeId): string {
    switch (season) {
      case 'winter':
        return `
          <div class="hud-snow-cap top-cap" aria-hidden="true">
            <svg viewBox="0 0 1000 18" preserveAspectRatio="none" class="snow-cap-svg">
              <path d="M0,14 Q25,2 50,12 T100,6 T150,14 T200,4 T250,12 T300,5 T350,14 T400,6 T450,12 T500,4 T550,13 T600,5 T650,13 T700,4 T750,12 T800,5 T850,14 T900,6 T950,13 T1000,5 L1000,18 L0,18 Z" fill="#D6ECFA"/>
              <path d="M0,10 Q25,0 50,8 T100,2 T150,10 T200,0 T250,8 T300,1 T350,10 T400,2 T450,8 T500,0 T550,9 T600,1 T650,9 T700,0 T750,8 T800,1 T850,10 T900,2 T950,9 T1000,1 L1000,14 L0,14 Z" fill="#FFFFFF"/>
            </svg>
          </div>
          <div class="hud-icicles top-icicles" aria-hidden="true">
            <div class="icicle-cluster cluster-left">
              <span class="icicle icicle-1"></span>
              <span class="icicle icicle-2"></span>
              <span class="icicle icicle-3"></span>
            </div>
            <div class="icicle-cluster cluster-center">
              <span class="icicle icicle-4"></span>
              <span class="icicle icicle-5"></span>
            </div>
            <div class="icicle-cluster cluster-right">
              <span class="icicle icicle-6"></span>
              <span class="icicle icicle-7"></span>
            </div>
          </div>
          <div class="hud-frost-corner corner-top-left" aria-hidden="true">❄️</div>
          <div class="hud-frost-corner corner-top-right" aria-hidden="true">❄️</div>
        `;

      case 'summer':
        return `
          <div class="hud-summer-top-overlay hud-summer-drips" aria-hidden="true">
            <div class="hud-sunburst-flare top-left-flare">
              <span class="sun-glow">☀️</span>
            </div>
            <div class="hud-summer-hibiscus-badge" title="Mùa hè nhiệt đới">
              <span class="hibiscus-icon">🌺</span>
            </div>
            <div class="hud-summer-top-wave-container">
              <svg viewBox="0 0 600 12" preserveAspectRatio="none" class="summer-wave-svg wave-top">
                <path class="wave-layer-top" d="M0,0 Q75,8 150,3 Q225,9 300,4 Q375,10 450,3 Q525,8 600,2 L600,0 Z" fill="#26C6DA" opacity="0.35"/>
                <path class="wave-foam-top" d="M0,0 Q75,8 150,3 Q225,9 300,4 Q375,10 450,3 Q525,8 600,2" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.7"/>
              </svg>
            </div>
          </div>
        `;

      case 'autumn':
        return `
          <div class="hud-autumn-garland top-garland" aria-hidden="true">
            <span class="autumn-leaf leaf-maple pos-1">🍁</span>
            <span class="autumn-leaf leaf-ginkgo pos-2">🍂</span>
            <span class="autumn-acorn pos-3">🌰</span>
            <span class="autumn-leaf leaf-maple pos-4">🍁</span>
            <span class="autumn-leaf leaf-ginkgo pos-5">🍂</span>
          </div>
        `;

      case 'spring':
      default:
        return `
          <div class="hud-spring-vines top-vines" aria-hidden="true">
            <div class="vine-branch vine-left">
              <span class="sakura-flower flower-1">🌸</span>
              <span class="sakura-bud bud-1">🌱</span>
              <span class="sakura-dew dew-1">💧</span>
            </div>
            <div class="vine-branch vine-right">
              <span class="sakura-flower flower-2">🌸</span>
              <span class="sakura-bud bud-2">🌱</span>
            </div>
          </div>
        `;
    }
  }

  private getBottomMarkup(season: SeasonThemeId): string {
    switch (season) {
      case 'winter':
        return `
          <div class="hud-snow-cap bottom-cap" aria-hidden="true">
            <svg viewBox="0 0 1000 18" preserveAspectRatio="none" class="snow-cap-svg">
              <path d="M0,14 Q25,2 50,12 T100,6 T150,14 T200,4 T250,12 T300,5 T350,14 T400,6 T450,12 T500,4 T550,13 T600,5 T650,13 T700,4 T750,12 T800,5 T850,14 T900,6 T950,13 T1000,5 L1000,18 L0,18 Z" fill="#D6ECFA"/>
              <path d="M0,10 Q25,0 50,8 T100,2 T150,10 T200,0 T250,8 T300,1 T350,10 T400,2 T450,8 T500,0 T550,9 T600,1 T650,9 T700,0 T750,8 T800,1 T850,10 T900,2 T950,9 T1000,1 L1000,14 L0,14 Z" fill="#FFFFFF"/>
            </svg>
          </div>
          <div class="mini-hud-snowman" title="Người tuyết mùa đông ⛄" aria-hidden="true">
            <svg width="22" height="26" viewBox="0 0 22 26">
              <circle cx="11" cy="18" r="7" fill="#FFFFFF" stroke="#4A2535" stroke-width="1.2"/>
              <circle cx="11" cy="8" r="5" fill="#FFFFFF" stroke="#4A2535" stroke-width="1.2"/>
              <circle cx="9" cy="7" r="0.9" fill="#1A1A1A"/>
              <circle cx="13" cy="7" r="0.9" fill="#1A1A1A"/>
              <polygon points="11,8 14,9 11,10" fill="#FF7043"/>
              <!-- Scarf -->
              <rect x="7" y="11" width="8" height="2.5" rx="1.2" fill="#FF4081"/>
              <rect x="12" y="12.5" width="2.5" height="4" rx="1" fill="#FF4081"/>
            </svg>
          </div>
          <div class="hud-icicles bottom-icicles" aria-hidden="true">
            <div class="icicle-cluster cluster-left">
              <span class="icicle icicle-1"></span>
              <span class="icicle icicle-2"></span>
            </div>
            <div class="icicle-cluster cluster-right">
              <span class="icicle icicle-3"></span>
              <span class="icicle icicle-4"></span>
            </div>
          </div>
        `;

      case 'summer':
        return `
          <div class="hud-summer-bottom-overlay" aria-hidden="true">
            <div class="hud-summer-ocean-dock">
              <svg viewBox="0 0 600 16" preserveAspectRatio="none" class="summer-wave-svg wave-bottom">
                <path class="wave-layer-deep" d="M0,16 L0,6 Q75,0 150,6 Q225,12 300,6 Q375,0 450,6 Q525,12 600,6 L600,16 Z" fill="#26C6DA" opacity="0.85"/>
                <path class="wave-layer-foam" d="M0,16 L0,9 Q75,3 150,9 Q225,14 300,9 Q375,3 450,9 Q525,14 600,9 L600,16 Z" fill="#80DEEA" opacity="0.75"/>
                <path class="wave-crest-line" d="M0,6 Q75,0 150,6 Q225,12 300,6 Q375,0 450,6 Q525,12 600,6" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.95"/>
              </svg>
            </div>
            <div class="summer-dock-badges">
              <span class="summer-dock-badge starfish-badge" title="Sao biển mùa hè">🌟</span>
              <span class="summer-dock-badge seashell-badge" title="Vỏ sò mùa hè">🐚</span>
            </div>
          </div>
        `;

      case 'autumn':
        return `
          <div class="hud-autumn-garland bottom-garland" aria-hidden="true">
            <span class="autumn-leaf leaf-maple pos-b1">🍁</span>
            <span class="autumn-acorn pos-b2">🌰</span>
            <span class="autumn-leaf leaf-ginkgo pos-b3">🍂</span>
            <span class="autumn-leaf leaf-maple pos-b4">🍁</span>
          </div>
          <div class="hud-falling-leaf-stage" id="hud-falling-leaf-stage" aria-hidden="true"></div>
        `;

      case 'spring':
      default:
        return `
          <div class="hud-spring-vines bottom-vines" aria-hidden="true">
            <div class="vine-branch vine-bottom-left">
              <span class="sakura-flower flower-b1">🌸</span>
              <span class="sakura-bud bud-b1">🌱</span>
            </div>
            <div class="vine-branch vine-bottom-right">
              <span class="sakura-flower flower-b2">🌸</span>
            </div>
          </div>
          <!-- Đôi bướm xuân tương tác -->
          <div class="spring-interactive-butterfly butterfly-dock" title="Bướm xuân vỗ cánh 🦋" aria-hidden="true">
            <span class="butterfly-wings">🦋</span>
          </div>
        `;
    }
  }

  private getPickMarkup(season: SeasonThemeId): string {
    switch (season) {
      case 'summer':
        return `
          <div class="hud-summer-pick-overlay" aria-hidden="true">
            <div class="hud-summer-pick-wave">
              <svg viewBox="0 0 120 12" preserveAspectRatio="none" class="summer-wave-svg">
                <path class="wave-layer-deep" d="M0,12 L0,4 Q30,0 60,4 Q90,8 120,4 L120,12 Z" fill="#26C6DA" opacity="0.75"/>
                <path class="wave-crest-line" d="M0,4 Q30,0 60,4 Q90,8 120,4" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.9"/>
              </svg>
            </div>
          </div>
        `;

      case 'spring':
        return `
          <div class="spring-interactive-butterfly butterfly-btn" title="Bướm đậu nút Bốc 🦋" aria-hidden="true">
            <span class="butterfly-wings">🦋</span>
          </div>
        `;

      case 'winter':
      case 'autumn':
      default:
        return '';
    }
  }

  private spawnDetachedAutumnLeaf(): void {
    if (typeof document === 'undefined' || document.hidden) return;
    const stage = document.getElementById('hud-falling-leaf-stage');
    if (!stage) return;

    const leaf = document.createElement('span');
    leaf.className = 'detached-falling-leaf';
    leaf.textContent = Math.random() > 0.5 ? '🍁' : '🍂';
    leaf.style.left = `${15 + Math.random() * 70}%`;
    leaf.style.setProperty('--sway-x', `${(Math.random() - 0.5) * 60}px`);
    stage.appendChild(leaf);

    setTimeout(() => {
      try {
        if (typeof leaf.remove === 'function') {
          leaf.remove();
        } else if (leaf.parentElement) {
          leaf.parentElement.removeChild(leaf);
        }
      } catch (err) {
        console.warn('[SeasonalHudOverlay] Lỗi dọn lá mùa thu:', err);
      }
    }, 2800);
  }
}

export const seasonalHudOverlayManager = SeasonalHudOverlayManager.getInstance();
