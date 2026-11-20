/**
 * [5B-02, 5C-01 & 5D-01/02]: BOTTOM-UP SEASONAL SURGE TRANSITION FX (144 FPS ULTRA-PERFORMANCE)
 * Hiệu ứng chuyển mùa toàn màn hình dâng trào từ đáy màn hình lên đỉnh:
 * - Tối ưu hóa tuyệt đối 144 FPS: ZERO shadowBlur, ZERO filter, ZERO font/fillText trong loop.
 * - Pre-baked Offscreen Sprite Stamps (48x48) cho 9 loại hạt.
 * - [5D-01]: Reset toàn bộ trạng thái ở MỌI lần chuyển mùa (isActive, progress=0, reseed, rafId=null)
 *   kết hợp đường cong độ mờ 3 pha (Fade-in 0->0.12, Full 0.12->0.55, Fade-out mượt 0.55->1.0)
 *   và đuôi sóng LinearGradient mờ dần (alpha -> 0) để tan biến êm ái, không giật cụt.
 * - [5D-02]: Căn đúng tâm nút tròn thanh trượt (originX, originY) trên #fx-overlay-canvas toàn màn hình
 *   để vẽ 3 vòng sóng tròn đồng tâm (Expanding Rings) + chùm 24 hạt bong bóng & hoa lá nở bung (Flora Burst)
 *   không bao giờ bị lệch tâm hay bị cắt cụt bởi viền thẻ.
 */

import { SeasonThemeId } from '../style/season-themes';
import { soundEffects } from '../../audio/sound-effects';

// --------------------------------------------------------------------------
// 1. PRE-BAKED OFFSCREEN SPRITE STAMPS (48x48)
// --------------------------------------------------------------------------
const STAMP_SIZE = 48;
const stamps: Record<string, HTMLCanvasElement> = {};
let stampsInitialized = false;

function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function initSeasonalStamps(): void {
  if (stampsInitialized || typeof document === 'undefined') return;
  stampsInitialized = true;

  const bakeStamp = (key: string, drawFn: (ctx: CanvasRenderingContext2D, s: number) => void) => {
    const canvas = createOffscreenCanvas(STAMP_SIZE, STAMP_SIZE);
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof ctx.translate !== 'function') return;
    ctx.clearRect(0, 0, STAMP_SIZE, STAMP_SIZE);
    try {
      drawFn(ctx, STAMP_SIZE);
    } catch {
      // fallback in headless / incomplete mock environments
    }
    stamps[key] = canvas;
  };

  // 1. Spring: Cánh hoa anh đào 5 cánh (spring_petal)
  bakeStamp('spring_petal', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.4;
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.5, -r * 0.55, -r * 0.9, 0, -r);
      ctx.bezierCurveTo(r * 0.55, -r * 0.9, r * 0.45, -r * 0.5, 0, 0);
      ctx.fillStyle = '#FF80AB';
      ctx.fill();
      ctx.strokeStyle = '#F06292';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#FFEE58';
    ctx.fill();
    ctx.strokeStyle = '#F57F17';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });

  // 2. Spring: Bướm xuân (spring_butterfly)
  bakeStamp('spring_butterfly', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.ellipse(-s * 0.22, -s * 0.15, s * 0.22, s * 0.15, -0.3, 0, Math.PI * 2);
    ctx.ellipse(-s * 0.18, s * 0.12, s * 0.15, s * 0.11, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#F48FB1';
    ctx.fill();
    ctx.strokeStyle = '#AD1457';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s * 0.22, -s * 0.15, s * 0.22, s * 0.15, 0.3, 0, Math.PI * 2);
    ctx.ellipse(s * 0.18, s * 0.12, s * 0.15, s * 0.11, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#80DEEA';
    ctx.fill();
    ctx.strokeStyle = '#00838F';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.05, s * 0.25, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#424242';
    ctx.fill();
    ctx.restore();
  });

  // 3. Summer: Bong bóng nước (summer_bubble)
  bakeStamp('summer_bubble', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.38;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(178, 235, 242, 0.38)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.32, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  });

  // 4. Summer: Sao biển nhiệt đới (summer_starfish)
  bakeStamp('summer_starfish', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const outerR = s * 0.42;
    const innerR = s * 0.18;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#FF7043';
    ctx.fill();
    ctx.strokeStyle = '#D84315';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE0B2';
    ctx.fill();
    ctx.restore();
  });

  // 5. Summer: Đốm nắng rực rỡ (summer_sunflare)
  bakeStamp('summer_sunflare', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.28;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, r * 0.9);
      ctx.lineTo(0, r * 1.45);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFA000';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF59D';
    ctx.fill();
    ctx.restore();
  });

  // 6. Autumn: Lá phong đỏ 5 thùy (autumn_maple)
  bakeStamp('autumn_maple', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.25, -r * 0.5);
    ctx.lineTo(r * 0.75, -r * 0.65);
    ctx.lineTo(r * 0.45, -r * 0.15);
    ctx.lineTo(r * 0.85, r * 0.15);
    ctx.lineTo(r * 0.35, r * 0.3);
    ctx.lineTo(r * 0.45, r * 0.65);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.45, r * 0.65);
    ctx.lineTo(-r * 0.35, r * 0.3);
    ctx.lineTo(-r * 0.85, r * 0.15);
    ctx.lineTo(-r * 0.45, -r * 0.15);
    ctx.lineTo(-r * 0.75, -r * 0.65);
    ctx.lineTo(-r * 0.25, -r * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#E64A19';
    ctx.fill();
    ctx.strokeStyle = '#BF360C';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.lineTo(0, r * 0.85);
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  });

  // 7. Autumn: Lá ngân hạnh rẽ quạt vàng (autumn_ginkgo)
  bakeStamp('autumn_ginkgo', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.bezierCurveTo(-r * 0.7, r * 0.2, -r * 0.85, -r * 0.5, -r * 0.1, -r * 0.75);
    ctx.bezierCurveTo(-r * 0.05, -r * 0.6, r * 0.05, -r * 0.6, r * 0.1, -r * 0.75);
    ctx.bezierCurveTo(r * 0.85, -r * 0.5, r * 0.7, r * 0.2, 0, r * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#FDD835';
    ctx.fill();
    ctx.strokeStyle = '#F57F17';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.lineTo(0, r * 0.75);
    ctx.strokeStyle = '#AFB42B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  });

  // 8. Winter: Bông tuyết 6 cánh (winter_snowflake)
  bakeStamp('winter_snowflake', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#E1F5FE';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(-r * 0.25, -r * 0.6);
      ctx.lineTo(0, -r * 0.75);
      ctx.lineTo(r * 0.25, -r * 0.6);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  });

  // 9. Winter: Pha lê băng (winter_crystal)
  bakeStamp('winter_crystal', (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.5, -r * 0.3);
    ctx.lineTo(r * 0.5, r * 0.3);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.5, r * 0.3);
    ctx.lineTo(-r * 0.5, -r * 0.3);
    ctx.closePath();
    ctx.fillStyle = 'rgba(128, 216, 255, 0.75)';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.5, 0);
    ctx.lineTo(r * 0.5, 0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });
}

// --------------------------------------------------------------------------
// 2. TÍNH TOÁN OPACITY & TÂM NÚT TRƯỢT (5D-01 & 5D-02)
// --------------------------------------------------------------------------

/**
 * 5D-01: Đường cong độ mờ 3 pha mượt mà:
 * - 0.00 -> 0.12: Fade-in mượt (0.0 -> 1.0)
 * - 0.12 -> 0.55: Đậm đỉnh cao (1.0)
 * - 0.55 -> 1.00: Fade-out tan biến êm ái vào không trung (1.0 -> 0.0)
 */
export function calculateSurgeAlpha(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= 1.0) {
    return 0;
  }
  if (p < 0.12) {
    return p / 0.12;
  }
  if (p <= 0.55) {
    return 1.0;
  }
  const t = (p - 0.55) / 0.45;
  return Math.max(0, Math.pow(Math.max(0, 1 - t), 1.8));
}

/**
 * 5D-02: Tính tọa độ màn hình chính xác của tâm nút tròn thanh trượt tại mốc mùa đích.
 * Giá trị x tăng dần đều theo seasonIndex (0: Xuân, 1: Hạ, 2: Thu, 3: Đông).
 */
export function getSeasonThumbTargetScreenCenter(
  sliderTrackEl: HTMLElement,
  seasonIndex: number
): { x: number; y: number } {
  if (!sliderTrackEl || typeof sliderTrackEl.getBoundingClientRect !== 'function') {
    const defaultX = typeof window !== 'undefined' ? window.innerWidth / 2 : 640;
    const defaultY = typeof window !== 'undefined' ? 220 : 200;
    return { x: defaultX, y: defaultY };
  }

  const rect = sliderTrackEl.getBoundingClientRect();
  const thumbRadius = 26;
  const usableWidth = Math.max(1, rect.width - thumbRadius * 2);
  const clampedIdx = Math.max(0, Math.min(3, seasonIndex));
  const ratio = clampedIdx / 3;
  const x = rect.left + thumbRadius + usableWidth * ratio;
  const y = rect.top + rect.height / 2;
  return { x, y };
}

// --------------------------------------------------------------------------
// 3. OBJECT POOL CỐ ĐỊNH CHO HẠT VÀ VÒNG SÓNG
// --------------------------------------------------------------------------
const PARTICLE_POOL_SIZE = 36;
const THUMB_RINGS_COUNT = 3;
const THUMB_BURST_COUNT = 24;

interface PooledSurgeParticle {
  x: number;
  y: number;
  baseY: number;
  vy: number;
  vx: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  stampKey: string;
  opacity: number;
  sinAmp: number;
  sinFreq: number;
  active: boolean;
}

interface ThumbShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  delayMs: number;
  durationMs: number;
  elapsedMs: number;
  colorPrefix: string;
  active: boolean;
}

interface ThumbBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  stampKey: string;
  isBubble: boolean;
  alpha: number;
  elapsedMs: number;
  lifeMs: number;
  rotation: number;
  rotSpeed: number;
  active: boolean;
}

function getSeasonStampKeys(s: SeasonThemeId): string[] {
  switch (s) {
    case 'summer':
      return ['summer_bubble', 'summer_starfish', 'summer_sunflare', 'summer_bubble'];
    case 'spring':
      return ['spring_petal', 'spring_butterfly', 'spring_petal', 'spring_petal'];
    case 'autumn':
      return ['autumn_maple', 'autumn_ginkgo', 'autumn_maple', 'autumn_ginkgo'];
    case 'winter':
    default:
      return ['winter_snowflake', 'winter_crystal', 'winter_snowflake', 'winter_crystal'];
  }
}

function getSeasonRingColor(s: SeasonThemeId): string {
  switch (s) {
    case 'summer':
      return 'rgba(0, 188, 212, ';
    case 'autumn':
      return 'rgba(255, 112, 67, ';
    case 'winter':
      return 'rgba(66, 165, 245, ';
    case 'spring':
    default:
      return 'rgba(236, 64, 122, ';
  }
}

// Tham chiếu DOM toàn màn hình duy nhất
let sharedOverlayEl: HTMLElement | null = null;
let sharedCanvasEl: HTMLCanvasElement | null = null;

// --------------------------------------------------------------------------
// 4. CONTROLLER CLASS: BOTTOM-UP SEASONAL SURGE FX (5C-01 & 5D-01/02)
// --------------------------------------------------------------------------
export class BottomUpSeasonalSurgeFX {
  private static instance: BottomUpSeasonalSurgeFX | null = null;

  public isActiveSurge: boolean = false;
  public progress: number = 0;
  public elapsed: number = 0;
  public currentSeason: SeasonThemeId = 'spring';

  private startTime: number = 0;
  private lastTickTime: number = 0;
  private lastUpdateDtSec: number = 0.016;
  private duration: number = 1300; // 1.3s theo spec 5D-01
  private rafId: number | null = null;

  private particlePool: PooledSurgeParticle[] = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    x: 0,
    y: 0,
    baseY: 0,
    vy: 0,
    vx: 0,
    size: 32,
    rotation: 0,
    rotSpeed: 0,
    stampKey: 'spring_petal',
    opacity: 1,
    sinAmp: 30,
    sinFreq: 2.5,
    active: false,
  }));

  public thumbRings: ThumbShockwaveRing[] = Array.from({ length: THUMB_RINGS_COUNT }, () => ({
    x: 0,
    y: 0,
    r: 22,
    maxR: 165,
    delayMs: 0,
    durationMs: 650,
    elapsedMs: 0,
    colorPrefix: 'rgba(236, 64, 122, ',
    active: false,
  }));

  public thumbBurstParticles: ThumbBurstParticle[] = Array.from({ length: THUMB_BURST_COUNT }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 24,
    stampKey: 'spring_petal',
    isBubble: false,
    alpha: 1,
    elapsedMs: 0,
    lifeMs: 750,
    rotation: 0,
    rotSpeed: 0,
    active: false,
  }));

  public static getInstance(): BottomUpSeasonalSurgeFX {
    if (!this.instance) {
      this.instance = new BottomUpSeasonalSurgeFX();
    }
    return this.instance;
  }

  constructor() {
    initSeasonalStamps();
  }

  private ensureOverlayDom(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
    if (typeof document === 'undefined') return null;

    if (!sharedOverlayEl || !document.body.contains(sharedOverlayEl)) {
      sharedOverlayEl = document.createElement('div');
      sharedOverlayEl.id = 'fx-overlay-canvas-wrap';
      sharedOverlayEl.className = `bottom-up-seasonal-surge-overlay surge-${this.currentSeason}`;
      sharedOverlayEl.setAttribute('aria-hidden', 'true');
      sharedOverlayEl.style.position = 'fixed';
      sharedOverlayEl.style.inset = '0';
      sharedOverlayEl.style.width = '100vw';
      sharedOverlayEl.style.height = '100vh';
      sharedOverlayEl.style.pointerEvents = 'none';
      sharedOverlayEl.style.zIndex = '620'; // 5B-02 & 5D-02: Phủ trên mọi card modal (Settings 410, Result 500)
      sharedOverlayEl.style.overflow = 'hidden';

      sharedCanvasEl = document.createElement('canvas');
      sharedCanvasEl.id = 'fx-overlay-canvas';
      sharedCanvasEl.style.position = 'absolute';
      sharedCanvasEl.style.inset = '0';
      sharedCanvasEl.style.width = '100%';
      sharedCanvasEl.style.height = '100%';
      sharedOverlayEl.appendChild(sharedCanvasEl);

      document.body.appendChild(sharedOverlayEl);
    }

    const canvas = sharedCanvasEl;
    if (!canvas) return null;

    sharedOverlayEl.style.display = 'block';
    sharedOverlayEl.style.opacity = '1';
    canvas.style.display = 'block';
    canvas.style.opacity = '1';

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
    const screenW = typeof window !== 'undefined' ? window.innerWidth || 1920 : 1920;
    const screenH = typeof window !== 'undefined' ? window.innerHeight || 1080 : 1080;

    canvas.width = Math.round(screenW * dpr);
    canvas.height = Math.round(screenH * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { canvas, ctx };
  }

  /**
   * 5D-01: Full State Reset khi kích hoạt chuyển mùa
   */
  public trigger(season: SeasonThemeId, originX?: number, originY?: number): void {
    initSeasonalStamps();

    this.currentSeason = season;
    this.isActiveSurge = true;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.startTime = now;
    this.lastTickTime = now;
    this.lastUpdateDtSec = 0.016;
    this.elapsed = 0;
    this.progress = 0;

    // 1. Âm thanh chuyển mùa
    try {
      soundEffects.playSeasonSurgeSfx(season);
    } catch {
      // ignore
    }

    // 2. Hiển thị lại canvas overlay & đảm bảo context
    this.ensureOverlayDom();
    if (sharedOverlayEl) {
      sharedOverlayEl.className = `bottom-up-seasonal-surge-overlay surge-${season}`;
    }
    const screenW = typeof window !== 'undefined' ? window.innerWidth || 1920 : 1920;
    const screenH = typeof window !== 'undefined' ? window.innerHeight || 1080 : 1080;

    // 3. Reseed 36 hạt từ đáy màn hình (Full Pool Reset)
    this.reseedBottomUpSurgeParticles(season, screenW, screenH);

    // 4. Nếu có tọa độ nút trượt (originX, originY), kích hoạt luôn 3 vòng sóng tròn + hạt nở bung
    if (typeof originX === 'number' && typeof originY === 'number') {
      this.spawnThumbBurstAndRings(season, originX, originY);
    } else {
      // Không có tọa độ thumb -> tắt các hạt thumb cũ
      for (const r of this.thumbRings) r.active = false;
      for (const p of this.thumbBurstParticles) p.active = false;
    }

    // 5. BẮT BUỘC khởi động lại vòng lặp render
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (typeof requestAnimationFrame === 'function') {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private reseedBottomUpSurgeParticles(season: SeasonThemeId, width: number, height: number): void {
    const stampKeys = getSeasonStampKeys(season);
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particlePool[i]!;
      const startOffset = Math.random() * 260;
      p.x = Math.random() * width;
      p.baseY = height + startOffset;
      p.y = p.baseY;
      p.vy = -(height * 1.3 + Math.random() * height * 0.45) / (this.duration / 1000);
      p.vx = (Math.random() - 0.5) * 60;
      p.size = 24 + Math.random() * 22;
      p.rotation = Math.random() * Math.PI * 2;
      p.rotSpeed = (Math.random() - 0.5) * 3.6;
      p.stampKey = stampKeys[i % stampKeys.length] || 'spring_petal';
      p.opacity = 0.88 + Math.random() * 0.12;
      p.sinAmp = 20 + Math.random() * 45;
      p.sinFreq = 1.8 + Math.random() * 2.5;
      p.active = true;
    }
  }

  /**
   * 5D-02: Khởi tạo 3 vòng sóng tròn + 24 hạt nở bung tại đúng tâm nút tròn thanh trượt
   */
  public spawnThumbBurstAndRings(season: SeasonThemeId, originX: number, originY: number): void {
    const colorPrefix = getSeasonRingColor(season);
    const ringRadii = [165, 220, 275];
    const delays = [0, 80, 160];

    // 1. 3 Vòng sóng tròn đồng tâm
    for (let i = 0; i < THUMB_RINGS_COUNT; i++) {
      const r = this.thumbRings[i]!;
      r.x = originX;
      r.y = originY;
      r.r = 22;
      r.maxR = ringRadii[i] || 200;
      r.delayMs = delays[i] || 0;
      r.durationMs = 650;
      r.elapsedMs = 0;
      r.colorPrefix = colorPrefix;
      r.active = true;
    }

    // 2. Chùm 24 hạt bong bóng + hoa lá nở bung 360 độ
    const stampKeys = getSeasonStampKeys(season);
    for (let i = 0; i < THUMB_BURST_COUNT; i++) {
      const p = this.thumbBurstParticles[i]!;
      p.x = originX;
      p.y = originY;
      const angle = (i / THUMB_BURST_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 110 + Math.random() * 250;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.size = 18 + Math.random() * 20;
      p.stampKey = stampKeys[i % stampKeys.length] || 'spring_petal';
      p.isBubble = i % 2 === 0;
      p.alpha = 1.0;
      p.elapsedMs = 0;
      p.lifeMs = 650 + Math.random() * 250;
      p.rotation = Math.random() * Math.PI * 2;
      p.rotSpeed = (Math.random() - 0.5) * 5;
      p.active = true;
    }
  }

  public tick = (now: number): void => {
    if (!sharedCanvasEl) {
      this.finishSurge();
      return;
    }

    const ctx = sharedCanvasEl.getContext('2d');
    if (!ctx) {
      this.finishSurge();
      return;
    }

    const rawDtSec = (now - this.lastTickTime) / 1000;
    this.lastTickTime = now;
    const dtSec = Number.isFinite(rawDtSec) && rawDtSec > 0 ? Math.min(0.1, rawDtSec) : 0.016;
    this.lastUpdateDtSec = dtSec;
    this.elapsed = now - this.startTime;
    this.progress = Math.min(1.0, this.elapsed / this.duration);

    const screenW = typeof window !== 'undefined' ? window.innerWidth || 1920 : 1920;
    const screenH = typeof window !== 'undefined' ? window.innerHeight || 1080 : 1080;

    this.renderToContext(ctx, screenW, screenH, this.elapsed, dtSec);

    // Kiểm tra hoàn thành toàn bộ hoạt ảnh
    const ringsDone = this.thumbRings.every((r) => !r.active);
    const burstDone = this.thumbBurstParticles.every((p) => !p.active);
    const surgeDone = this.progress >= 1.0;

    if (!surgeDone || !ringsDone || !burstDone) {
      if (typeof requestAnimationFrame === 'function') {
        this.rafId = requestAnimationFrame(this.tick);
      }
    } else {
      this.finishSurge();
    }
  };

  private renderToContext(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    elapsedMs: number,
    dtSec: number = this.lastUpdateDtSec
  ): void {
    ctx.clearRect(0, 0, width, height);

    const surgeAlpha = calculateSurgeAlpha(this.progress);

    // 1. VẼ DẢI SÓNG DÂNG TỪ ĐÁY LÊN VỚI ĐUÔI FEATHERED VERTICAL GRADIENT
    if (surgeAlpha > 0.005) {
      const waveProgress = 1 - Math.pow(1 - this.progress, 2.5);
      const waveY = height * (1 - waveProgress * 1.25);
      const WAVE_STEP = 80;
      const tailHeight = Math.min(height, 360);

      if (this.currentSeason === 'summer') {
        // Sóng biển xanh ngọc
        const waveGrad = ctx.createLinearGradient(0, waveY, 0, Math.min(height, waveY + tailHeight));
        waveGrad.addColorStop(0, `rgba(38, 198, 218, ${0.72 * surgeAlpha})`);
        waveGrad.addColorStop(0.35, `rgba(0, 172, 193, ${0.45 * surgeAlpha})`);
        waveGrad.addColorStop(1, 'rgba(0, 172, 193, 0)');

        ctx.fillStyle = waveGrad;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + WAVE_STEP; x += WAVE_STEP) {
          const y = waveY + Math.sin(x * 0.007 + elapsedMs * 0.006) * 20;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Viền bọt sóng đỉnh
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * surgeAlpha})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let x = 0; x <= width + WAVE_STEP; x += WAVE_STEP) {
          const y = waveY + Math.sin(x * 0.009 + elapsedMs * 0.008) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Dải lụa gió mùa Xuân / Thu / Đông
        let r = 255, g = 143, b = 171; // Spring
        if (this.currentSeason === 'autumn') {
          r = 230; g = 81; b = 0;
        } else if (this.currentSeason === 'winter') {
          r = 30; g = 136; b = 229;
        }

        const waveGrad = ctx.createLinearGradient(0, waveY, 0, Math.min(height, waveY + tailHeight));
        waveGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.55 * surgeAlpha})`);
        waveGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${0.28 * surgeAlpha})`);
        waveGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = waveGrad;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + WAVE_STEP; x += WAVE_STEP) {
          const y = waveY + Math.sin(x * 0.006 + elapsedMs * 0.006) * 24;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Viền sáng dải gió
        const strokeAlpha = this.currentSeason === 'winter' ? 0.85 : 0.6;
        ctx.strokeStyle = `rgba(255, 255, 255, ${strokeAlpha * surgeAlpha})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let x = 0; x <= width + WAVE_STEP; x += WAVE_STEP) {
          const y = waveY + Math.sin(x * 0.006 + elapsedMs * 0.006) * 24;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // 2. VẼ 36 HẠT DÂNG TỪ ĐÁY LÊN
    const tSec = elapsedMs / 1000;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particlePool[i];
      if (!p || !p.active) continue;

      const currentY = p.baseY + p.vy * tSec;
      const currentX = p.x + p.vx * tSec + Math.sin(tSec * p.sinFreq) * p.sinAmp;
      const currentRot = p.rotation + p.rotSpeed * tSec;

      let alpha = p.opacity * surgeAlpha;
      if (currentY < height * 0.25) {
        alpha = Math.max(0, alpha * ((currentY + 80) / (height * 0.25 + 80)));
      }

      if (alpha > 0.01 && currentY > -80 && currentY < height + 260) {
        const stamp = stamps[p.stampKey];
        if (stamp && typeof ctx.drawImage === 'function') {
          ctx.save();
          ctx.globalAlpha = alpha;
          if (typeof ctx.translate === 'function') ctx.translate(currentX, currentY);
          if (typeof ctx.rotate === 'function') ctx.rotate(currentRot);
          const half = p.size / 2;
          ctx.drawImage(stamp, -half, -half, p.size, p.size);
          ctx.restore();
        }
      }
    }

    // 3. VẼ 3 VÒNG SÓNG TRÒN ĐỒNG TÂM TẠI NÚT TRƯỢT (5D-02)
    for (const r of this.thumbRings) {
      if (!r.active) continue;
      r.elapsedMs = elapsedMs;
      if (r.elapsedMs < r.delayMs) continue;

      const ringProgress = Math.min(1.0, (r.elapsedMs - r.delayMs) / r.durationMs);
      if (ringProgress >= 1.0) {
        r.active = false;
        continue;
      }

      const easeR = 22 + (r.maxR - 22) * Math.sin((ringProgress * Math.PI) / 2);
      const ringAlpha = Math.pow(1 - ringProgress, 1.5) * 0.75;
      const ringLineWidth = Math.max(0.5, 4.0 * (1 - ringProgress));

      ctx.save();
      ctx.strokeStyle = `${r.colorPrefix}${ringAlpha})`;
      ctx.lineWidth = ringLineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, easeR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. VẼ 24 HẠT BONG BÓNG & HOA LÁ NỞ BUNG TẠI NÚT TRƯỢT (5D-02 & AUDIT-41: dùng dtSec thực tế thay vì cứng 0.016)
    const stepDtSec = Number.isFinite(dtSec) && dtSec > 0 ? Math.min(0.1, dtSec) : 0.016;
    const decay = Math.pow(0.94, stepDtSec / 0.016);
    for (const p of this.thumbBurstParticles) {
      if (!p.active) continue;
      p.elapsedMs += stepDtSec * 1000;
      if (p.elapsedMs >= p.lifeMs) {
        p.active = false;
        continue;
      }

      p.x += p.vx * stepDtSec;
      p.y += p.vy * stepDtSec;
      p.vx *= decay;
      p.vy *= decay;
      p.rotation += p.rotSpeed * stepDtSec;

      const lifeProgress = p.elapsedMs / p.lifeMs;
      const alpha = Math.max(0, 1 - lifeProgress);

      if (alpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.isBubble) {
          // Bong bóng tròn lấp lánh
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          // Vệt sáng
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.15, p.y - p.size * 0.15, p.size * 0.15, -Math.PI * 0.8, -Math.PI * 0.2);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.0;
          ctx.stroke();
        } else {
          // Hoa lá theo mùa
          const stamp = stamps[p.stampKey];
          if (stamp && typeof ctx.drawImage === 'function') {
            if (typeof ctx.translate === 'function') ctx.translate(p.x, p.y);
            if (typeof ctx.rotate === 'function') ctx.rotate(p.rotation);
            const half = p.size / 2;
            ctx.drawImage(stamp, -half, -half, p.size, p.size);
          }
        }
        ctx.restore();
      }
    }
  }

  public finishSurge(): void {
    this.isActiveSurge = false;
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null; // BẮT BUỘC để lần trigger tiếp theo luôn khởi động lại rAF

    if (sharedCanvasEl) {
      const ctx = sharedCanvasEl.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, sharedCanvasEl.width, sharedCanvasEl.height);
      sharedCanvasEl.style.display = 'none';
    }
    if (sharedOverlayEl) {
      sharedOverlayEl.style.display = 'none';
    }

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particlePool[i]!.active = false;
    }
    for (const r of this.thumbRings) r.active = false;
    for (const p of this.thumbBurstParticles) p.active = false;
  }

  // --------------------------------------------------------------------------
  // BENCHMARK & MANUAL TEST COMPATIBILITY METHODS
  // --------------------------------------------------------------------------
  public update(dt: number): void {
    if (!this.isActiveSurge) return;
    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0.016;
    this.lastUpdateDtSec = safeDt;
    this.elapsed += safeDt * 1000;
    this.progress = Math.min(1.0, this.elapsed / this.duration);
    const hasThumbFX = this.thumbRings.some((r) => r.active) || this.thumbBurstParticles.some((p) => p.active);
    const targetEndMs = hasThumbFX ? this.duration : 1000;
    if (this.elapsed >= targetEndMs || this.progress >= 1.0) {
      this.finishSurge();
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.isActiveSurge) return;
    ctx.shadowBlur = 0;
    ctx.filter = 'none';
    this.renderToContext(ctx, width, height, this.elapsed, this.lastUpdateDtSec);
  }

  public isActive(): boolean {
    return this.isActiveSurge;
  }

  public getCanvas(): HTMLCanvasElement | null {
    return sharedCanvasEl;
  }

  public getOverlay(): HTMLElement | null {
    return sharedOverlayEl;
  }
}

export const bottomUpSeasonalSurgeFX = BottomUpSeasonalSurgeFX.getInstance();

/**
 * Hàm kích hoạt hiệu ứng chuyển mùa dâng từ dưới lên (tương thích ngược hoàn toàn)
 */
export function triggerBottomUpSeasonalSurge(
  season: SeasonThemeId,
  originX?: number,
  originY?: number
): void {
  bottomUpSeasonalSurgeFX.trigger(season, originX, originY);
}
