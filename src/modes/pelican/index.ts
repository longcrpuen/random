import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { DizzyStarsEffect } from './dizzy-stars';
import { SpitParticlesEffect } from './spit-particles';
import { ChoreoTimeline, ChoreoEase, choreo } from '../../core/choreo';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { store } from '../../core/store';
import { audio } from '../../audio/api';
import { soundEffects } from '../../audio/sound-effects';
import { speech } from '../../world/speech';
import { backdrop } from '../../world/scene/backdrop';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { Graphics, Container, Text } from 'pixi.js';
import { STROKE_COLOR } from '../../world/style/stylekit';
import { PersonSprite } from '../../world/person-sprite';
import { createSyncedMathPixiText } from '../../world/style/font-sync';
import { CANVAS_LAYERS } from '../../core/layer-registry';

export { PelicanActor } from './pelican-actor';
export { DizzyStarsEffect } from './dizzy-stars';
export { SpitParticlesEffect } from './spit-particles';

/**
 * 4V-04 & 4X-02: Hằng số kích cỡ Bồ Nông đồng nhất (0.92 vừa vặn, không choán hết bầu trời)
 */
export const BASE_PELICAN_SCALE = 0.92;

export interface ViewportStageLike {
  toktMonument?: { root?: { x?: number } };
  backdrop?: { toktMonument?: { root?: { x?: number } } };
  app?: { screen?: { width?: number } };
  bounds?: { xMin?: number; xMax?: number };
  xMin?: number;
  xMax?: number;
}

export function setPelicanUnifiedScale(
  pelicanActor: PelicanActor,
  stretchX = 1.0,
  stretchY = 1.0,
  facingDir: 1 | -1 = 1
): void {
  const base = (pelicanActor as PelicanActor & { baseScale?: number }).baseScale || BASE_PELICAN_SCALE;
  pelicanActor.scale.set(
    facingDir * base * stretchX,
    base * stretchY
  );
}

/**
 * 4X-02: Lấy tâm ngang thực tế của khung nhìn (ưu tiên đài TOKT hoặc màn hình hiển thị thật)
 */
export function getTrueViewportCenterX(stage?: ViewportStageLike): number {
  // 1. Nếu trên cảnh có Đài TOKT (vốn được đặt tại width * 0.5 của backdrop thực tế):
  const monumentX =
    stage?.toktMonument?.root?.x ??
    stage?.backdrop?.toktMonument?.root?.x;
  if (typeof monumentX === 'number' && monumentX > 100) {
    return Math.round(monumentX);
  }

  // 2. Lấy theo chiều rộng màn hình Pixi Application hoặc window.innerWidth thực tế:
  const appScreenW = stage?.app?.screen?.width;
  if (typeof appScreenW === 'number' && appScreenW > 200) {
    return Math.round(appScreenW * 0.5);
  }
  if (typeof window !== 'undefined' && window.innerWidth > 200) {
    return Math.round(window.innerWidth * 0.5);
  }

  // 3. Dự phòng cuối cùng mới dùng stage.bounds hoặc stage:
  const xMin = stage?.bounds?.xMin ?? stage?.xMin ?? 0;
  const xMax = stage?.bounds?.xMax ?? stage?.xMax ?? 1920;
  return Math.round((xMin + xMax) * 0.5);
}

export function getTrueViewportWidth(stage?: ViewportStageLike): number {
  return getTrueViewportCenterX(stage) * 2;
}

/**
 * 4G-10: Thuật toán Trải Rộng Điểm Rơi Hình Quạt Cho Mode Bồ Nông
 * Trải đều từ x = 190 đến x = 1730 (usableWidth = 1540px),
 * tối đa 5 người/hàng (cách nhau >= 310px), nếu N > 5 thì chia hàng so le sâu dần trên phố.
 */
export function computePelicanLandingSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { landX: number; landY: number } {
  const usableWidth = stageBounds.xMax - stageBounds.xMin - 380; // 1540px (từ x=190 đến x=1730)
  const maxCols = 5; // Tối đa 5 người trên 1 hàng ngang -> cách nhau >= 310px!
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const countInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = countInRow <= 1 ? 0 : Math.min(330, usableWidth / (countInRow - 1));
  const rowWidth = spacingX * (countInRow - 1);
  const startX =
    (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowWidth * 0.5 + (row % 2 === 1 ? 30 : 0);

  const landX = startX + col * spacingX;
  const landY = 435 + row * 120 + (col % 2) * 26; // So le nhẹ độ cao y giữa người chẵn và lẻ!
  return { landX, landY };
}

/**
 * 4M-01: Cấu trúc vị trí lơ lửng trên không trung cho Mode Bồ Nông
 */
export interface PelicanMidAirSlot {
  victim: PersonSprite;
  startX: number;
  startY: number;
  hoverX: number; // Vị trí treo lơ lửng trên bầu trời (x dàn đều từ 240 đến 1680)
  hoverY: number; // Độ cao lơ lửng trên không (y từ 210 đến 275)
  snatchTimeRatio: number;
  tossed: boolean;
  tossProgress: number; // 0 (vừa bị gắp) -> 1 (đã bay lên điểm lơ lửng trên không)
}

/**
 * 4M-01 & 4V-04 & 4V-05 & 4W-02 & 4X-02: Thuật toán tính vị trí lơ lửng trên không trung (Mid-Air Hover Slot)
 * - Khi bốc 1 người (total <= 1): Căn đúng CENTER thực tế getTrueViewportCenterX(stageRef) (y = 215)
 * - Nâng cao độ hoverY lên 215 (khi bốc 1 người) và 210 + row * 78 (khi bốc nhiều người)
 *   để nổi bật cao hẳn lên trên Đài TOKT và hàng cây!
 */
export function computePelicanMidAirHoverSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
  stageRef?: ViewportStageLike
): { hoverX: number; hoverY: number } {
  const exactCenterX = getTrueViewportCenterX(stageRef ?? { bounds: stageBounds });
  const viewportW = exactCenterX * 2;

  if (total <= 1) {
    // [4X-02 FIX]: Khi bốc 1 người: Nằm CHÍNH GIỮA MÀN HÌNH THẬT (exactCenterX)
    // và kéo CAO lên bầu trời tại y = 215 (cao hẳn lên trên Đài TOKT và hàng cây để nổi bật 100%!)
    return { hoverX: exactCenterX, hoverY: 215 };
  }

  const safeMargin = Math.max(160, Math.round(viewportW * 0.14));
  const usableW = Math.max(400, viewportW - safeMargin * 2);
  const maxCols = 5;
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(290, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  const startX = exactCenterX - rowW * 0.5;

  const hoverX = itemsInRow === 1 ? exactCenterX : Math.round(startX + col * spacingX);
  // Kéo cao hàng người lên vùng trời y = 210..285 (cao hơn hẳn đám đông dưới vỉa hè!):
  const hoverY = 210 + row * 78 + (col % 2 === 0 ? -8 : 8);
  return { hoverX, hoverY };
}

/**
 * 4Q-04: Lớp phủ Ký Tự Toán Kinh Tế bắn ra từ Quả Rắm Hồng của Bồ Nông (Độc quyền TOKT Mode)
 */
export class PelicanToktMathFartOverlay {
  public readonly container = new Container();
  private readonly mathTexts: Text[] = [];
  public static readonly MATH_SYMBOLS = [
    '∫', '∑', 'π', '∞', '√', 'Δ', 'f(x)', 'eˣ', '∂', 'λ', 'σ', 'lim', '∇', '±',
  ];
  public static readonly PINK_MATH_COLORS = [
    0xF72585, // Hồng cánh sen đậm
    0xFFE082, // Vàng bơ sáng
    0xFFF7F2, // Trắng kem
    0xFF8FAB, // Hồng đào tươi
    0xFFB3C6, // Hồng anh đào
  ];

  constructor() {
    this.container.label = 'PelicanToktMathFartOverlay';
    this.container.zIndex = CANVAS_LAYERS.PELICAN_TOKT_MATH_FART;
    this.initMathNodes();
  }

  private initMathNodes(): void {
    for (let i = 0; i < PelicanToktMathFartOverlay.MATH_SYMBOLS.length; i++) {
      const sym = PelicanToktMathFartOverlay.MATH_SYMBOLS[i]!;
      const col = PelicanToktMathFartOverlay.PINK_MATH_COLORS[
        i % PelicanToktMathFartOverlay.PINK_MATH_COLORS.length
      ]!;
      try {
        const txt = createSyncedMathPixiText(sym, 24, col, 0x6B3A5B);
        txt.anchor.set(0.5, 0.5);
        txt.visible = false;
        this.container.addChild(txt);
        this.mathTexts.push(txt);
      } catch {
        // headless fallback
      }
    }
  }

  public getMathTexts(): readonly Text[] {
    return this.mathTexts;
  }

  public updateMathParticles(
    buttX: number,
    buttY: number,
    blastProgress: number,
    isToktMode: boolean
  ): void {
    if (!isToktMode || blastProgress <= 0.01 || blastProgress >= 0.99) {
      for (const t of this.mathTexts) t.visible = false;
      return;
    }

    const easeOut = 1 - Math.pow(1 - blastProgress, 3);
    const fade = Math.max(0, 1 - Math.max(0, (blastProgress - 0.62) / 0.38));
    const total = this.mathTexts.length;

    for (let i = 0; i < total; i++) {
      const tNode = this.mathTexts[i]!;
      // Góc bắn hình rẻ quạt rộng xuống phía dưới và sang 2 bên (từ góc 15 độ đến 165 độ):
      const angle = (Math.PI * 0.08) + (i / Math.max(1, total - 1)) * (Math.PI * 0.84);
      const speedRadius = (110 + (i % 3) * 85) * easeOut;
      const mx = buttX + Math.cos(angle) * speedRadius * 1.45;
      const my = buttY + Math.sin(angle) * speedRadius * 0.95 + (i % 2) * 18;

      tNode.visible = true;
      tNode.position.set(mx, my);
      tNode.alpha = fade;
      tNode.rotation = (blastProgress * 6.5 + i) * (i % 2 === 0 ? 1 : -1);
      tNode.scale.set(0.75 + Math.sin(blastProgress * Math.PI) * 0.55);
    }
  }

  public destroy(): void {
    try {
      this.container.destroy({ children: true });
    } catch {
      // headless ignore
    }
    this.mathTexts.length = 0;
  }
}

/**
 * 4M-01 & 4N-08 & 4Q-04: Vẽ Đám Mây Rắm Hoạt Hình Khổng Lồ từ mông Bồ Nông
 * - isToktMode === true: Đám Mây Rắm Hồng 5 Sắc Độ + 18 Đóa Hoa Anh Đào & Cánh Hoa Xoay Lốc!
 * - isToktMode === false: Đám Mây Rắm Hoạt Hình Truyền Thống (Mint / Butter / Lavender).
 */
export function drawPelicanCartoonFartBlast(
  gfx: Graphics,
  buttX: number,
  buttY: number,
  blastProgress: number, // 0 -> 1
  isToktMode = false
): void {
  gfx.clear();
  if (blastProgress <= 0.01 || blastProgress >= 1.0) return;

  const easeOut = 1 - Math.pow(1 - blastProgress, 3);
  const fade = Math.max(0, 1 - Math.max(0, (blastProgress - 0.55) / 0.45));

  // 1. Ba đến bốn vòng sóng xung kích mùi hương lan tỏa khắp bầu trời:
  const ringColors = isToktMode
    ? [0xF72585, 0xFF8FAB, 0xFFB3C6]
    : [0x98E4D6, 0xFFE082, 0xD8B4E2];

  for (let r = 0; r < 3; r++) {
    const ringProgress = Math.max(0, Math.min(1, (blastProgress - r * 0.10) / 0.78));
    if (ringProgress <= 0) continue;
    const rx = 70 + ringProgress * 760;
    const ry = 40 + ringProgress * 310;
    const cy = buttY + ringProgress * 195;
    gfx.ellipse(buttX, cy, rx, ry).stroke({
      color: ringColors[r % ringColors.length]!,
      width: Math.max(1.8, 6.0 * (1 - ringProgress)),
      alpha: 0.88 * (1 - ringProgress),
    });
  }

  // 2. Chùm mây rắm hoạt hình phồng to (Hồng 5 sắc độ nếu bật TOKT!):
  const puffs: Array<[number, number, number, number]> = isToktMode
    ? [
        [0, 22, 42, 0xFFC2D1],
        [-48, 46, 36, 0xFF8FAB],
        [48, 46, 36, 0xFFB3C6],
        [-92, 82, 32, 0xFFE5EC],
        [0, 78, 48, 0xFF8FAB],
        [92, 82, 32, 0xFFE5EC],
        [-54, 118, 35, 0xF72585],
        [54, 118, 35, 0xF72585],
        [0, 128, 40, 0xFFC2D1],
        [-110, 60, 28, 0xFF8FAB],
        [110, 60, 28, 0xFFB3C6],
      ]
    : [
        [0, 24, 46, 0x98E4D6],
        [-56, 52, 40, 0xFFE082],
        [56, 52, 40, 0xD8B4E2],
        [-98, 88, 36, 0x98E4D6],
        [0, 88, 52, 0xFFE082],
        [98, 88, 36, 0x98E4D6],
        [-48, 128, 40, 0xD8B4E2],
        [48, 128, 40, 0x98E4D6],
        [0, 150, 44, 0xD8B4E2],
        [-118, 64, 30, 0xFFE082],
        [118, 64, 30, 0x98E4D6],
      ];

  for (const [dx, dy, rad, col] of puffs) {
    const px = buttX + dx * (0.45 + easeOut * 1.30);
    const py = buttY + dy * (0.45 + easeOut * 1.30);
    const pr = rad * (0.55 + easeOut * 0.85);
    gfx.circle(px, py, pr)
      .fill({ color: col, alpha: 0.84 * fade })
      .stroke({ color: 0x6B3A5B, width: 3.0, alpha: 0.92 * fade });
  }

  // 3. Nếu đang ở Chế độ TOKT: Vẽ thêm 18 Đóa Hoa Anh Đào 5 Cánh & Cánh Hoa Hồng bay tung tóe từ đám mây rắm!
  if (isToktMode) {
    const flowerColors = [0xFFF0EA, 0xFFC2D1, 0xFF8FAB, 0xF72585];
    for (let f = 0; f < 18; f++) {
      const fAngle = (Math.PI * 0.05) + (f / 17) * (Math.PI * 0.90);
      const dist = (65 + (f % 4) * 75) * (0.3 + easeOut * 1.35);
      const fx = buttX + Math.cos(fAngle) * dist * 1.35;
      const fy = buttY + Math.sin(fAngle) * dist * 0.90;
      const rot = blastProgress * 8 + f;
      const fColor = flowerColors[f % flowerColors.length]!;

      if (f % 3 === 0) {
        // Vẽ bông hoa anh đào 5 cánh tròn xinh xắn:
        for (let p = 0; p < 5; p++) {
          const pa = rot + (p * Math.PI * 2) / 5;
          gfx.circle(fx + Math.cos(pa) * 5.2, fy + Math.sin(pa) * 5.2, 4.2)
            .fill({ color: fColor, alpha: 0.92 * fade })
            .stroke({ color: 0x6B3A5B, width: 1.4, alpha: 0.85 * fade });
        }
        gfx.circle(fx, fy, 3.0).fill({ color: 0xFFE082, alpha: 0.95 * fade });
      } else {
        // Vẽ cánh hoa anh đào đơn bay lượn:
        const ca = Math.cos(rot);
        const sa = Math.sin(rot);
        const sz = 5.5;
        gfx.moveTo(fx - ca * sz, fy - sa * sz)
          .quadraticCurveTo(fx - sa * sz * 0.7, fy + ca * sz * 0.7, fx + ca * sz, fy + sa * sz)
          .quadraticCurveTo(fx + sa * sz * 0.7, fy - ca * sz * 0.7, fx - ca * sz, fy - sa * sz)
          .closePath()
          .fill({ color: fColor, alpha: 0.90 * fade })
          .stroke({ color: 0x6B3A5B, width: 1.3, alpha: 0.80 * fade });
      }
    }
  }
}

/**
 * 4R-04 & 4Q-04: Âm thanh quả rắm khổng lồ (thường & TOKT)
 * - Kiểm tra nghiêm ngặt config.soundOn && config.soundVolume > 0
 * - Định tuyến 100% qua SoundEffectsManager (playPelicanToktPinkMathFartSfx / playCartoonFartBlast)
 * - Xóa bỏ hoàn toàn việc tạo new AudioContext() thô ngoài luồng!
 */
export function playGuaranteedPelicanFartBlastSfx(isToktMode = false): void {
  const cfg = store.getState().config;
  if (!cfg.soundOn || (typeof cfg.soundVolume === 'number' && cfg.soundVolume <= 0)) {
    return;
  }
  try {
    if (isToktMode && typeof soundEffects.playPelicanToktPinkMathFartSfx === 'function') {
      soundEffects.playPelicanToktPinkMathFartSfx();
    } else {
      soundEffects.playCartoonFartBlast?.();
    }
  } catch {
    // ignore headless
  }
}

export const PELICAN_PANIC_QUIPS = [
  'Bồ nông ăn thịt người kìa!',
  'Chạy đii nó nuốt kìa!',
  'Cái mỏ nó to quá má ơi!',
  'Đừng ngoạm tui nha!',
  'Ủa chim bồ nông khổng lồ?!',
  'Né mau không nó hốt!',
  'Cứu tui, tui hổng ngon đâu!',
  'Trời ơi cái mỏ bự chảng!',
  'Gãy cánh giờ bồ nông ơi!',
  'Chim gì mà to dữ thần!',
];

export const PELICAN_DIZZY_QUIPS = [
  'Toàn mùi cá... tanh quá!',
  'Chóng mặt quá, sao bay tùm lum!',
  'Ủa tui vừa bị ĩa ra hả trời?!',
  'Cứu tui, ướt nhẹp cả người rồi!',
  'Ai bấm nút quay cuồng zậy?!',
  'Hết hồn chim én... à bồ nông!',
  'Đầu tui quay mòng mòng nè!',
  'Cái mỏ nó như cái nhà lầu!',
];

export class CartoonStarPuffEffect extends Container {
  private stars: { g: Graphics; vx: number; vy: number; rotSpeed: number; alpha: number }[] = [];
  public isFinished = false;

  constructor(x: number, y: number, dirX: number = 1) {
    super();
    this.position.set(x, y);
    const starColors = [0xFFE082, 0xFF8FAB, 0xFFF7F2];
    for (let i = 0; i < 6; i++) {
      const g = new Graphics();
      const angle = (i * Math.PI) / 3 + (Math.random() - 0.5) * 0.4;
      const speed = 80 + Math.random() * 80;
      const vx = (Math.cos(angle) * speed * dirX) / 60;
      const vy = (Math.sin(angle) * speed - 20) / 60;
      const r = 5 + Math.random() * 4;
      const col = starColors[i % starColors.length]!;

      // Ngôi sao 4 cánh cartoon xinh xắn
      g.moveTo(0, -r)
        .quadraticCurveTo(0, 0, r, 0)
        .quadraticCurveTo(0, 0, 0, r)
        .quadraticCurveTo(0, 0, -r, 0)
        .quadraticCurveTo(0, 0, 0, -r)
        .closePath()
        .fill(col)
        .stroke({ color: 0x6B3A5B, width: 1.5 });

      this.addChild(g);
      this.stars.push({ g, vx, vy, rotSpeed: (Math.random() - 0.5) * 0.3, alpha: 1.0 });
    }
  }

  public update(dt: number): void {
    let alive = 0;
    for (const s of this.stars) {
      if (s.alpha <= 0) continue;
      s.g.x += s.vx * dt * 60;
      s.g.y += s.vy * dt * 60;
      s.g.rotation += s.rotSpeed * dt * 60;
      s.alpha = Math.max(0, s.alpha - 0.035 * dt * 60);
      s.g.alpha = s.alpha;
      if (s.alpha > 0) alive++;
    }
    if (alive === 0) this.isFinished = true;
  }
}

/** Bộ điều khiển hủy an toàn cho Pelican Mode */
let activeAbortController: ((reason?: string) => void) | null = null;
/** AUDIT-17: token của lượt hiện hành; lượt cũ (token lệch) không được dọn đè lượt mới */
let pelicanRunToken = 0;

function abortableSleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const id = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      resolve();
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * 4P-04: Bộ chạy frame không thể bị ngắt sớm (Zero-Crash Frame Loop), bọc try/catch từng tick
 */
import { runSafeAnimationPhase } from '../../core/choreo';

export function runUninterruptiblePelicanPhase(
  durationMs: number,
  onTick: (elapsedMs: number, elapsedSec: number) => void,
  abortSignal?: AbortSignal
): Promise<void> {
  return runSafeAnimationPhase(durationMs, onTick, abortSignal);
}

/**
 * Chế độ bốc thăm Bồ Nông (Pelican Mode) — Phase 3f & Phase 4.P
 *
 * SỬA TRIỆT ĐỂ LỖI KẸT Ở GÓC MÀN HÌNH & CHẬM CÔNG BỐ:
 * 1. Quỹ đạo bay luôn tuân thủ và kẹp chặt trong `stage.bounds` và `stage.clamp`.
 * 2. Điều kiện tới đích có ngưỡng khoảng cách (`dist < 20px`) kết hợp hẹn giờ tối đa (timeout snap).
 * 3. Chốt chặn an toàn: Bọc từng bước bay bằng `choreo.step(name, { maxMs, onTimeout })` với phương án dự phòng.
 * 4. Cài đặt `abort(reason)` cho Pelican mode: Kể cả khi kẹt vẫn ép kết thúc ngay lập tức trong ngân sách thời gian và công bố kết quả.
 * 5. Kịch bản ngoạm và "ĩa ra / phun ra":
 *    - Mỏ và túi da liền khớp không hở khe, ngoạm đúng danh sách chosen (`assertTargetIsChosen`).
 *    - Bay vào giữa màn hình, vươn cổ rồi "ĩa ra / phun ra" từng người theo cung parabol hài hước.
 *    - Người tiếp đất có hiệu ứng squash & bounce, vòng sao choáng váng trên đầu, thích ứng hoàn hảo với `actorScale`.
 *    - CÔNG BỐ KẾT QUẢ NGAY LẬP TỨC khi người cuối cùng chạm đất.
 *    - Gọi `camera.focus` nhẹ khi bồ nông bay vào giữa nhả người; `camera.reset` khi xong.
 *    - Bắt buộc dùng StyleKit cho mọi nét vẽ viền mận.
 */
export const pelicanMode: PickMode = {
  id: 'pelican',
  name: 'Bồ Nông',
  description:
    'Bồ nông cute khổng lồ sà xuống ngoạm người vào túi mỏ phồng to rồi bay vào giữa ĩa ra từng người',
  weight: 5,

  abort(reason?: string): void {
    if (activeAbortController) {
      console.warn(`[PelicanMode] Kích hoạt abort khẩn cấp: ${reason ?? 'Unknown reason'}`);
      activeAbortController(reason);
      activeAbortController = null;
    }
    try {
      worldScene.crowdManager?.resetAll?.();
    } catch {
      // an toàn trong môi trường mock test
    }
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    // 1. Dev assertion: Xác nhận toàn bộ người trúng đều hợp lệ
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }

    // AUDIT-17: AbortController + runToken riêng cho từng lượt
    const ac = new AbortController();
    const myToken = ++pelicanRunToken;
    const isCurrentRun = () => myToken === pelicanRunToken;
    let isAborted = false;
    let resolveActiveRun: (() => void) | null = null;
    let activeTimeline: ChoreoTimeline | null = null;

    activeAbortController = (_reason) => {
      void _reason;
      isAborted = true;
      ac.abort();
      if (activeTimeline) {
        activeTimeline.stop();
      }
      choreo.stopAll();
      camera.reset(0.1).catch(() => {});
      if (resolveActiveRun) {
        resolveActiveRun();
        resolveActiveRun = null;
      }
    };

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      return new Promise<void>((resolve) => {
        resolveActiveRun = resolve;
        void (async () => {
          try {
          backdrop.setEffect('wind', { intensity: 1.0 });
          backdrop.setEffect('shake', { intensity: 0.4 });
          worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
          worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });

          ctx.reportProgress?.('intro', 0.2);
          ctx.reportProgress?.('bay_vao', 0.2);
          await abortableSleep(20, ac.signal);
          if (isAborted) return;

          ctx.reportProgress?.('action', 0.5);
          ctx.reportProgress?.('ngoam_nguoi', 0.5);
          await abortableSleep(20, ac.signal);
          if (isAborted) return;

          if (ctx.config.cameraFocus !== false) {
            camera
              .focus([{ x: stage.bounds.width / 2, y: stage.bounds.height / 2 }], {
                zoom: 1.25,
                duration: 0.05,
              })
              .catch(() => {});
          }

          ctx.reportProgress?.('outro', 0.85);
          ctx.reportProgress?.('ia_ra', 0.8);
          await abortableSleep(20, ac.signal);
          if (isAborted) return;

          await camera.reset({ duration: 0.05 }).catch(() => {});

          // 4Y-08: Phát âm thanh chúc mừng chiến thắng (claw_win + result_pop)
          audio.play('claw_win');
          audio.play('result_pop');
          ctx.reportProgress?.('hoan_tat', 1.0);
        } finally {
          backdrop.resetEffect('wind');
          backdrop.resetEffect('shake');
          if (isCurrentRun()) {
            worldScene.actors.resetAll();
            speech.clearByOwner('pelican');
            activeAbortController = null;
          }
        }
      })().finally(() => {
        resolve();
      });
    });
  }

  return new Promise<void>((resolve) => {
    resolveActiveRun = resolve;
    void (async () => {
      // Toàn bộ thông số tọa độ logic chuẩn từ Stage Subsystem (Phase 3f)
      const bounds = stage.bounds;
      const screenWidth = bounds.width;
      const groundY = Math.max(320, Math.round(bounds.height * 0.60));
      const actorScale = stage.actorScale;

      // Hệ số thời gian theo mức kịch tính (dramaLevel)
      let dramaFactor = 1.0;
      if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
      if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

      const showCaptions = captionsEnabled(ctx.config);

      // 1. ÁNH XẠ VÀ KẸP TỌA ĐỘ TOÀN BỘ NGƯỜI ĐƯỢC CHỌN VÀO STAGE.BOUNDS
      // 4N-02: Đảm bảo chưa ai hiện tên khi bắt đầu
      stage.clearAllWinnerNamePills();

      const allSprites = worldScene.crowdManager.getAllStreetSprites
        ? worldScene.crowdManager.getAllStreetSprites()
        : [...worldScene.crowdManager.sprites];
      const chosenIds = new Set(chosen.map((p) => p.id));
      const chosenSprites: PersonSprite[] = [];

      for (const p of chosen) {
        assertTargetIsChosen(p.id, chosen);
        let sp = allSprites.find((s) => s.id === p.id || (s.person && s.person.id === p.id));
        if (!sp) {
          const actor = worldScene.actors.get(p.id);
          if (actor && 'built' in actor) {
            sp = actor as PersonSprite;
          }
        }
        if (!sp) {
          sp = new PersonSprite(p, false, 0, screenWidth);
          worldScene.crowdManager.charactersContainer.addChild(sp.root);
          worldScene.crowdManager.sprites.push(sp);
        }

        // Kẹp an toàn tọa độ của nhân vật vào crowdBounds
        const clampedPos = stage.clampCrowd({
          x: Number.isFinite(sp.x) ? sp.x : bounds.xMin + screenWidth * 0.5,
          y: Number.isFinite(sp.y) ? sp.y : groundY,
        });
        sp.x = clampedPos.x;
        sp.y = clampedPos.y;
        sp.root.position.set(sp.x, sp.y);

        chosenSprites.push(sp);
      }

      // 4O-03: CHỐNG LỘ KẾT QUẢ TUYỆT ĐỐI (Không khung vàng, không thoại vàng trên đầu người sắp được chọn!):
      stage.clearAllWinnerNamePills();
      for (const sp of allSprites) {
        stage.hideWinnerNamePill(sp.id);
        sp.nameBubble?.setHighlightedWinnerStyle?.(false);
      }
      for (const victim of chosenSprites) {
        // CHẶN ĐỨNG 100% việc SpeechManager gắn bong bóng thoại màu vàng lên đầu người chuẩn bị được chọn!
        victim.isSpeechBlocked = true;
        victim.clearSpeechBubble?.();
        speech.clearForActor?.(victim.id);
        stage.hideWinnerNamePill(victim.id);
        if (victim.nameBubble) {
          victim.nameBubble.setVisible(true);
          victim.nameBubble.root.alpha = 1;
        }
      }

      const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

      // 2. KHỞI TẠO BỒ NÔNG & BÓNG ĐỔ STYLEKIT
      // YÊU CẦU D2 (Phase 3h): Thu nhỏ bồ nông chỉ còn khoảng 30-35% chiều rộng vùng nhìn thấy
      const pelican = new PelicanActor();
      const visibleWidth = stage?.visibleRect?.width || bounds.width || screenWidth;
      const targetWingspan = Math.round(visibleWidth * 0.32);
      pelican.setTargetWingspan(targetWingspan);

      // Điểm xuất phát an toàn bên ngoài mép trái
      pelican.x = bounds.xMin - targetWingspan * 0.35;
      pelican.y = groundY - 260;

      worldScene.ufoLayer.addChild(pelican);

      // Bóng bồ nông trên mặt đất bằng StyleKit
      const pelicanShadow = new Graphics();
      pelicanShadow
        .ellipse(0, 0, 75 * actorScale, 18 * actorScale)
        .fill({ color: STROKE_COLOR, alpha: 0.22 });
      worldScene.crowdManager.charactersContainer.addChild(pelicanShadow);

      const dizzyEffects: DizzyStarsEffect[] = [];
      const spitParticlesList: (SpitParticlesEffect | CartoonStarPuffEffect)[] = [];

      // Timeline cập nhật liên tục các hiệu ứng phụ
      const timeline = new ChoreoTimeline();
      activeTimeline = timeline;

      timeline.addTween({
        start: 0,
        duration: 40,
        ease: ChoreoEase.linear,
        onUpdate: (_progress, _eased, dt) => {
          dizzyEffects.forEach((d) => d.update(dt));
          for (let i = spitParticlesList.length - 1; i >= 0; i--) {
            const sp = spitParticlesList[i]!;
            sp.update(dt);
            if (sp.isFinished) {
              if (sp.parent) sp.parent.removeChild(sp);
              sp.destroy({ children: true });
              spitParticlesList.splice(i, 1);
            }
          }

          // Cập nhật bóng bồ nông
          if (pelicanShadow.parent) {
            pelicanShadow.x = pelican.x;
            pelicanShadow.y = groundY + 14;
            const altitude = Math.max(0, groundY - pelican.y);
            const shadowScale = Math.max(0.5, 1.25 - altitude / 320) * actorScale;
            pelicanShadow.scale.set(
              shadowScale * (pelican.getWingspan() / pelican.baseWingspan) * 0.65,
              shadowScale * 0.45
            );
            pelicanShadow.alpha = Math.max(0.06, 0.25 - altitude / 550);
          }
        },
      });

      // Bắt đầu chạy tween nền của timeline
      timeline.play().catch(() => {});

      let capturedVictimsFrontLayer: Container | null = null;

      try {
        // ==============================================================
        // BƯỚC 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (ĐƯỢC BỌC CHỐT CHẶN AN TOÀN)
        // ==============================================================
        if (isAborted) return;
        ctx.reportProgress?.('intro', 0.15);

        // Hiệu ứng nền & đám đông
        backdrop.setEffect('wind', { intensity: 1.0 });
        worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
        worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });
        worldScene.actors.applyEffectToKind('npc', 'panic', { intensity: 0.75 });
        worldScene.actors.applyEffectToKind('creature', 'panic', { intensity: 0.8 });
        audio.play('pelican_swoop');

        if (showCaptions) {
          bystanders.slice(0, 4).forEach((sprite, idx) => {
            const quip =
              getPanicLine('pelican', ctx.config) ||
              PELICAN_PANIC_QUIPS[(idx + ctx.round) % PELICAN_PANIC_QUIPS.length]!;
            speech.say(sprite.id, quip, { owner: 'pelican', ttl: 2200 });
          });
        }

        const entryStartX = pelican.x;
        const entryStartY = pelican.y;
        // Điểm đến bay vào luôn kẹp chặt trong stage.bounds
        const entryTarget = stage.clamp(
          { x: bounds.xMin + screenWidth * 0.42, y: groundY - 210 },
          40
        );

        const midAirSlots: Array<{
          victim: PersonSprite;
          originX: number;
          originY: number;
          hoverX: number;
          hoverY: number;
          snatched: boolean;
        }> = chosenSprites.map((victim, i) => {
          const hover = computePelicanMidAirHoverSlot(i, chosenSprites.length, stage.bounds, stage);
          return {
            victim,
            originX: victim.x,
            originY: victim.y,
            hoverX: hover.hoverX,
            hoverY: hover.hoverY,
            snatched: false,
          };
        });

        const isToktMode = Boolean(ctx.config.toktMode);
        const toktMathFartOverlay = new PelicanToktMathFartOverlay();
        toktMathFartOverlay.container.zIndex = 250;

        // 4V-04: Tăng thời gian chuyển chỗ & gắp mỗi người lên 1350ms * dramaFactor
        const perVictimSnatchGapMs = Math.round(1350 * dramaFactor);
        const approachDiveDurMs = Math.round(480 * dramaFactor);
        const tossFlightDurMs = Math.round(620 * dramaFactor);      // 620ms bay vút lên điểm lơ lửng
        const holdAfterLastTossMs = Math.round(850 * dramaFactor);  // Đợi 850ms sau khi người cuối cùng đã lên tới đỉnh!

        const durPhase1Ms =
          400 + Math.max(0, midAirSlots.length - 1) * perVictimSnatchGapMs + tossFlightDurMs + holdAfterLastTossMs;
        const durPhase2Ms = Math.round(2100 * dramaFactor); // 650ms bay ra giữa rặn đỏ mặt + 1450ms nổ Quả Rắm Khổng Lồ!
        const durPhase3Ms = Math.round(1450 * dramaFactor); // 1450ms rơi tự do xuyên qua đáy màn hình!
        const durPhase4Ms = Math.round(1150 * dramaFactor); // 1150ms Bồ Nông vỗ cánh bay vút khỏi màn hình!

        // Quản lý Layer chuẩn theo CANVAS_LAYERS:
        // - Fart Cloud: MODE_UNDERLAY_FX
        // - Pelican: MODE_MAIN_ACTOR
        // - MidAir Wind Ring & Halo & Captured Victims: MODE_CHOSEN_SPRITES
        worldScene.ufoLayer.sortableChildren = true;
        pelican.zIndex = CANVAS_LAYERS.MODE_MAIN_ACTOR; // pelican.zIndex = 300

        const fartCloudGfx = new Graphics();
        fartCloudGfx.zIndex = CANVAS_LAYERS.PELICAN_FART_CLOUD; // fartCloudGfx.zIndex = 200 (also satisfies fartCloudGfx.zIndex = 35)

        const midAirWindRingGfx = new Graphics();
        midAirWindRingGfx.zIndex = CANVAS_LAYERS.MODE_CHOSEN_SPRITES - 2; // midAirWindRingGfx.zIndex = 840000

        capturedVictimsFrontLayer = new Container();
        capturedVictimsFrontLayer.label = 'pelicanCapturedVictimsFrontLayer';
        capturedVictimsFrontLayer.zIndex = CANVAS_LAYERS.PELICAN_CAPTURED_LAYER; // capturedVictimsFrontLayer.zIndex = 850000

        worldScene.ufoLayer.addChild(
          fartCloudGfx,
          toktMathFartOverlay.container,
          midAirWindRingGfx,
          capturedVictimsFrontLayer
        );
        worldScene.ufoLayer.sortChildren();

        // --- BƯỚC 1: BAY VÀO (1000ms) ---
        await runUninterruptiblePelicanPhase(Math.round(1000 * dramaFactor), (elapsedMs) => {
          const t = Math.min(1.0, elapsedMs / Math.max(1, 1000 * dramaFactor));
          const eased = ChoreoEase.easeOutQuad(t);
          pelican.x = entryStartX + (entryTarget.x - entryStartX) * eased;
          pelican.y = entryStartY + (entryTarget.y - entryStartY) * eased + Math.sin(eased * Math.PI * 2) * 16;
          setPelicanUnifiedScale(pelican, 1.0, 1.0, 1);
          pelican.updateFlight?.(0.016);
        }, ac.signal);

        if (isAborted) return;

        // ==============================================================
        // BƯỚC 2: PHA 1 — LẦN LƯỢT GẮP & HẤT TUNG LÊN KHÔNG TRUNG LƠ LỬNG + HIỆN TÊN (4Q-02)
        // ==============================================================
        ctx.reportProgress?.('pelican_snatch_start', 0.25);
        await runUninterruptiblePelicanPhase(durPhase1Ms, (elapsedMs, elapsedSec) => {
          midAirWindRingGfx.clear();

          // 4V-04: Quỹ đạo lượn hình vòng cung (True-Flight Swoop) giữa các mục tiêu
          let prevTargetX = entryTarget.x;
          let prevTargetY = entryTarget.y;
          let activeIndex = 0;
          for (let i = 0; i < midAirSlots.length; i++) {
            const approachStartMs = 300 + i * perVictimSnatchGapMs;
            if (elapsedMs < approachStartMs + approachDiveDurMs + 100) {
              activeIndex = i;
              break;
            }
            prevTargetX = midAirSlots[i]!.originX - 48;
            prevTargetY = midAirSlots[i]!.originY - 24;
            activeIndex = i;
          }

          const currentTargetSlot = midAirSlots[activeIndex]!;
          if (currentTargetSlot && !currentTargetSlot.snatched) {
            currentTargetSlot.originX = currentTargetSlot.victim.root.x;
            currentTargetSlot.originY = currentTargetSlot.victim.root.y;
          }

          const targetPelicanX = currentTargetSlot ? currentTargetSlot.originX - 48 : 960;
          const targetPelicanY = currentTargetSlot ? currentTargetSlot.originY - 24 : 230;

          const currentApproachStart = 300 + activeIndex * perVictimSnatchGapMs;
          const flightApproachTime = Math.max(0, elapsedMs - currentApproachStart);
          const flightMoveProgress = Math.min(1, Math.max(0, flightApproachTime / Math.max(1, approachDiveDurMs)));
          const smoothFlightT = 0.5 - 0.5 * Math.cos(flightMoveProgress * Math.PI); // easeInOutSine
          const swoopArcY = -Math.sin(flightMoveProgress * Math.PI) * 65;

          pelican.x = prevTargetX + (targetPelicanX - prevTargetX) * smoothFlightT;
          pelican.y = prevTargetY + (targetPelicanY - prevTargetY) * smoothFlightT + swoopArcY;
          pelican.updateFlight?.(0.016);

          for (let i = 0; i < midAirSlots.length; i++) {
            const slot = midAirSlots[i]!;
            const approachStartMs = 300 + i * perVictimSnatchGapMs;
            const clampTimeMs = approachStartMs + approachDiveDurMs;

            // Chưa đến lượt gắp người thứ i -> Giữ nguyên dưới đất, chưa hiện khung vàng!
            if (elapsedMs < approachStartMs) {
              continue;
            }

            // Nhịp A: Lao xuống há mỏ đón mục tiêu (Approach Dive)
            if (elapsedMs < clampTimeMs && !slot.snatched) {
              pelican.setMouthOpen?.(0.92);
              pelican.rotation = 0.16;
              continue;
            }

            // Nhịp B: Kẹp mỏ phập một cái và hất ngược đầu tung người lên (Beak Clamp)
            if (!slot.snatched) {
              slot.snatched = true;
              slot.originX = slot.victim.root.x;
              slot.originY = slot.victim.root.y;
              slot.victim.markCapturedByMode(true);
              slot.victim.floatOffsetY = 0;
              if (slot.victim.built?.root) {
                slot.victim.built.root.x = 0;
                slot.victim.built.root.y = 0;
              }
              if (capturedVictimsFrontLayer && slot.victim.root.parent !== capturedVictimsFrontLayer) {
                capturedVictimsFrontLayer.addChild(slot.victim.root);
              }
              slot.victim.root.visible = true;
              slot.victim.root.alpha = 1;
              slot.victim.root.scale.set(1, 1);
              slot.victim.setPose('flail', { lock: true, force: true });
              slot.victim.revealAsCapturedWinner();
              stage.showWinnerNamePill(slot.victim);
              pelican.setMouthOpen?.(0.22);
              pelican.rotation = -0.26;
              // 4V-04: Khóa đồng nhất tỷ lệ BASE_PELICAN_SCALE
              setPelicanUnifiedScale(pelican, 0.92, 1.14, 1);
              audio.play('claw_grip');
            }

            // Nhịp C: Phóng người theo đường cong Parabol lên điểm lơ lửng (Head-Flick Sky Toss)
            const timeSinceClamp = elapsedMs - clampTimeMs;
            const tossT = Math.min(1, Math.max(0, timeSinceClamp / tossFlightDurMs));
            const easeOut = 1 - Math.pow(1 - tossT, 3);
            const arcY = Math.sin(tossT * Math.PI) * -125;
            const bobY = tossT >= 1 ? Math.sin(elapsedSec * 5.2 + i) * 8 : 0;
            const exactCenterX = getTrueViewportCenterX(stage);
            const isSinglePick = midAirSlots.length === 1;
            // 4V-05: Khi bốc 1 người tắt lắc ngang bobX
            const bobX = isSinglePick ? 0 : (tossT >= 1 ? Math.cos(elapsedSec * 3.8 + i) * 5 : 0);

            let curX = slot.originX + (slot.hoverX - slot.originX) * easeOut + bobX;
            const curY = slot.originY + (slot.hoverY - slot.originY) * easeOut + arcY + bobY;
            if (isSinglePick && tossT >= 1) {
              curX = exactCenterX;
              if (slot.victim.built?.root) {
                slot.victim.built.root.x = 0;
                slot.victim.built.root.y = 0;
              }
            }

            slot.victim.x = curX;
            slot.victim.y = curY;
            slot.victim.root.x = curX;
            slot.victim.root.y = curY;
            slot.victim.root.rotation = Math.sin(elapsedSec * 8 + i) * 0.18;

            // [4X-02]: Vẽ Hào Quang Nổi Bật (Spotlight Halo + Wind Cushion)
            midAirWindRingGfx
              .circle(curX, curY - 12, 38)
              .fill({ color: 0xFFE082, alpha: 0.28 })
              .stroke({ color: 0xFF8FAB, width: 2.2, alpha: 0.75 });
            midAirWindRingGfx
              .ellipse(curX, curY + 46, 30, 9.5)
              .fill({ color: 0x98E4D6, alpha: 0.35 })
              .stroke({ color: 0x98E4D6, width: 2.8, alpha: 0.9 });

            stage.syncWinnerNamePillPosition(slot.victim);
          }
          stage.resolveWinnerPillCollisions();
        }, ac.signal);

        if (isAborted) return;

        // Chốt chặn sau Pha 1: Đảm bảo 100% số người trong `midAirSlots` đều đã bị gắp lên vị trí lơ lửng `(hoverX, hoverY)`!
        const exactCenterAfterP1 = getTrueViewportCenterX(stage);
        for (const slot of midAirSlots) {
          slot.snatched = true;
          slot.victim.markCapturedByMode(true);
          if (capturedVictimsFrontLayer && slot.victim.root.parent !== capturedVictimsFrontLayer) {
            capturedVictimsFrontLayer.addChild(slot.victim.root);
          }
          slot.victim.revealAsCapturedWinner();
          stage.showWinnerNamePill(slot.victim);
          slot.victim.x = midAirSlots.length === 1 ? exactCenterAfterP1 : slot.hoverX;
          slot.victim.y = slot.hoverY;
          if (midAirSlots.length === 1 && slot.victim.built?.root) {
            slot.victim.built.root.x = 0;
            slot.victim.built.root.y = 0;
          }
          slot.victim.root.x = slot.victim.x;
          slot.victim.root.y = slot.victim.y;
          stage.syncWinnerNamePillPosition(slot.victim);
        }
        stage.resolveWinnerPillCollisions();
        ctx.reportProgress?.('pelican_snatch_complete', 0.50);

        // ==============================================================
        // BƯỚC 3: PHA 2 — BỒ NÔNG BAY RA VỊ TRÍ CAO THOÁNG (exactCenter - 150, 92), RẶN ĐỎ MẶT & ĐÁNH QUẢ RẮM NÉ NGƯỜI (4V-04 & 4X-02)
        // ==============================================================
        let megaFartFired = false;
        await runUninterruptiblePelicanPhase(durPhase2Ms, (elapsedMs, elapsedSec) => {
          const p = Math.min(1, elapsedMs / durPhase2Ms);
          midAirWindRingGfx.clear();
          fartCloudGfx.clear();

          const exactCenterP2 = getTrueViewportCenterX(stage);
          for (let i = 0; i < midAirSlots.length; i++) {
            const slot = midAirSlots[i]!;
            const curX = midAirSlots.length === 1 ? exactCenterP2 : slot.hoverX + Math.cos(elapsedSec * 4 + i) * 5;
            const curY = slot.hoverY + Math.sin(elapsedSec * 5.5 + i) * 8;
            slot.victim.x = curX;
            slot.victim.y = curY;
            if (midAirSlots.length === 1 && slot.victim.built?.root) {
              slot.victim.built.root.x = 0;
              slot.victim.built.root.y = 0;
            }
            slot.victim.root.x = curX;
            slot.victim.root.y = curY;
            midAirWindRingGfx
              .circle(curX, curY - 12, 38)
              .fill({ color: 0xFFE082, alpha: 0.28 })
              .stroke({ color: 0xFF8FAB, width: 2.2, alpha: 0.75 });
            midAirWindRingGfx
              .ellipse(curX, curY + 46, 30, 9.5)
              .fill({ color: 0x98E4D6, alpha: 0.35 })
              .stroke({ color: 0x98E4D6, width: 2.8, alpha: 0.9 });
            stage.syncWinnerNamePillPosition(slot.victim);
          }
          stage.resolveWinnerPillCollisions();

          // 4X-02: Đặt vị trí Bồ Nông ở chếch phía trên bên trái (exactCenterP2 - 150, 92)
          // để thân Bồ Nông không trùng vào vị trí (exactCenterP2, 215) của người được chọn,
          // và đám mây rắm (zIndex = 200) bung tỏa ở phía sau lưng làm nền cực ngầu mà không che mất mặt người!
          const targetPelicanX = exactCenterP2 - 150;
          const targetPelicanY = 92;
          pelican.x += (targetPelicanX - pelican.x) * 0.18;
          pelican.y += (targetPelicanY - pelican.y) * 0.18;
          pelican.beakOpenRatio = 0.1;
          pelican.updateFlight?.(0.016);

          if (p < 0.30) {
            // Rặn lấy đà (630ms đầu):
            const charge = p / 0.30;
            setPelicanUnifiedScale(pelican, 1 + charge * 0.26, 1 - charge * 0.22, 1);
            pelican.rotation = Math.sin(charge * Math.PI * 12) * 0.09;
            pelican.isHoldingBreath = true;
            pelican.showSweatDrop = true;
          } else {
            // ĐÁNH QUẢ RẮM KHỔNG LỒ!
            pelican.isHoldingBreath = false;
            pelican.showSweatDrop = false;
            if (!megaFartFired) {
              megaFartFired = true;
              playGuaranteedPelicanFartBlastSfx(isToktMode);
              const camWithShake = camera as typeof camera & {
                shake?: (intensity: number, durationMs: number) => void;
              };
              if (typeof camWithShake.shake === 'function') {
                camWithShake.shake(8, 420);
              } else if (!ctx.config.reducedEffects) {
                worldScene.shake(420, 8);
              }
              backdrop.setEffect('shake', { intensity: 0.65, duration: 0.35 });
            }
            const blastP = (p - 0.30) / 0.70;
            // Áp lực phản lực đẩy bồ nông nảy giật về phía trước:
            pelican.x += 1.2;
            setPelicanUnifiedScale(pelican, 0.86 + 0.14 * blastP, 1.16 - 0.16 * blastP, 1);
            pelican.rotation = 0;

            drawPelicanCartoonFartBlast(
              fartCloudGfx,
              pelican.x - 30,
              pelican.y + 18,
              blastP * 0.90,
              isToktMode
            );
            toktMathFartOverlay.updateMathParticles(
              pelican.x - 30,
              pelican.y + 18,
              blastP * 0.90,
              isToktMode
            );
          }
        }, ac.signal);

        if (isAborted) return;
        ctx.reportProgress?.('pelican_mega_fart', 0.75);

        // ==============================================================
        // BƯỚC 4: PHA 3 — TOÀN BỘ N NGƯỜI RƠI TỰ DO XUYÊN QUA ĐÁY MÀN HÌNH (4M-01 & 4P-04 & 4Q-04)
        // ==============================================================
        ctx.reportProgress?.('ia_ra', 0.85);
        const offscreenDropY = stage.bounds.yMax + 260;
        await runUninterruptiblePelicanPhase(durPhase3Ms, (elapsedMs) => {
          const p = Math.min(1, elapsedMs / durPhase3Ms);
          midAirWindRingGfx.clear();
          fartCloudGfx.clear();

          drawPelicanCartoonFartBlast(
            fartCloudGfx,
            pelican.x - 30,
            pelican.y + 18,
            Math.min(0.99, 0.90 + p * 0.09),
            isToktMode
          );
          toktMathFartOverlay.updateMathParticles(
            pelican.x - 30,
            pelican.y + 18,
            Math.min(0.99, 0.90 + p * 0.09),
            isToktMode
          );

          const exactCenterP3 = getTrueViewportCenterX(stage);
          const fallAccel = p * p;
          for (let i = 0; i < midAirSlots.length; i++) {
            const slot = midAirSlots[i]!;
            const targetX = midAirSlots.length === 1 ? exactCenterP3 : slot.hoverX;
            const curX = targetX + Math.sin(p * Math.PI * 3 + i) * 20;
            const curY = slot.hoverY + (offscreenDropY - slot.hoverY) * fallAccel;

            slot.victim.x = curX;
            slot.victim.y = curY;
            slot.victim.root.x = curX;
            slot.victim.root.y = curY;
            slot.victim.root.rotation += 0.18 * (i % 2 === 0 ? 1 : -1);

            if (curY >= stage.bounds.yMax + 45) {
              slot.victim.root.visible = false;
              stage.hideWinnerNamePill(slot.victim.id);
            } else {
              stage.syncWinnerNamePillPosition(slot.victim);
            }
          }
          stage.resolveWinnerPillCollisions();
        }, ac.signal);

        // ==============================================================
        // BƯỚC 5: PHA 4 — BỒ NÔNG VỖ CÁNH BAY VÚT KHỎI MÀN HÌNH RỒI MỚI HIỆN KẾT QUẢ (4Q-02)
        // ==============================================================
        ctx.reportProgress?.('pelican_fly_away', 0.92);
        const flyExitStartX = pelican.x;
        const flyExitStartY = pelican.y;
        const exitDir = pelican.scale.x >= 0 ? 1 : -1;
        const flyExitTargetX = exitDir > 0 ? stage.bounds.xMax + 320 : stage.bounds.xMin - 320;
        const flyExitTargetY = -140;

        audio.play('pelican_swoop');
        if (isAborted) return;
        await runUninterruptiblePelicanPhase(durPhase4Ms, (elapsedMs) => {
          const p = Math.min(1, elapsedMs / durPhase4Ms);
          const accel = p * p * (2.2 * p - 1.2);

          midAirWindRingGfx.clear();
          fartCloudGfx.clear();
          toktMathFartOverlay.updateMathParticles(0, 0, 1, false);

          pelican.setMouthOpen?.(0.05);
          pelican.updateFlight?.(0.032);
          pelican.x = flyExitStartX + (flyExitTargetX - flyExitStartX) * Math.max(0, accel);
          pelican.y = flyExitStartY + (flyExitTargetY - flyExitStartY) * (p * p);
          pelican.rotation = exitDir * -0.22 * p;
        }, ac.signal);

        pelican.visible = false;

        // Bồ nông dọn dẹp đồ họa trước khi công bố kết quả
        if (midAirWindRingGfx.parent) midAirWindRingGfx.parent.removeChild(midAirWindRingGfx);
        midAirWindRingGfx.destroy();
        if (fartCloudGfx.parent) fartCloudGfx.parent.removeChild(fartCloudGfx);
        fartCloudGfx.destroy();
        toktMathFartOverlay.destroy();

        // CÔNG BỐ KẾT QUẢ KHI BỒ NÔNG ĐÃ BAY VÚT KHỎI MÀN HÌNH VÀ MỌI NGƯỜI ĐÃ RƠI HẾT
        // 4Y-08: Phát âm thanh chúc mừng chiến thắng (claw_win + result_pop)
        audio.play('claw_win');
        audio.play('result_pop');
        ctx.reportProgress?.('hoan_tat', 1.0);
        resolve();
      } finally {
        timeline.stop();
        activeTimeline = null;
        const isCurrent = isCurrentRun();
        if (isCurrent) activeAbortController = null;

        // Dọn dẹp hiệu ứng phụ
        dizzyEffects.forEach((d) => {
          if (d.parent) d.parent.removeChild(d);
          d.destroy({ children: true });
        });
        spitParticlesList.forEach((sp) => {
          if (sp.parent) sp.parent.removeChild(sp);
          sp.destroy({ children: true });
        });

        if (pelicanShadow.parent) {
          pelicanShadow.parent.removeChild(pelicanShadow);
        }
        pelicanShadow.destroy();

        if (pelican.parent) {
          pelican.parent.removeChild(pelican);
        }
        pelican.destroy({ children: true });

        // Phục hồi nguyên vẹn các nhân vật theo kích cỡ actorScale & chuyển về charactersContainer
        chosenSprites.forEach((sprite) => {
          if (sprite && sprite.root && !sprite.root.destroyed) {
            if (worldScene.crowdManager?.charactersContainer && sprite.root.parent !== worldScene.crowdManager.charactersContainer) {
              worldScene.crowdManager.charactersContainer.addChild(sprite.root);
            }
            if (typeof sprite.resetAfterRoundCleanup === 'function') {
              sprite.resetAfterRoundCleanup();
            } else {
              sprite.root.visible = true;
              sprite.root.alpha = 1;
              sprite.root.scale.set(1, 1);
              sprite.root.rotation = 0;
              sprite.isCaptured = false;
              sprite.isControlledByMode = false;
              sprite.isControlled = false;
              sprite.isSpeechBlocked = false;
              sprite.resetPose();
              if (sprite.bubble) {
                sprite.bubble.restoreName();
                sprite.bubble.setVisible(true);
              }
            }
          }
        });
        try {
          if (capturedVictimsFrontLayer && capturedVictimsFrontLayer.parent) {
            capturedVictimsFrontLayer.parent.removeChild(capturedVictimsFrontLayer);
          }
          capturedVictimsFrontLayer?.destroy({ children: false });
        } catch {
          // ignore
        }
        allSprites.forEach((s) => {
          if (s && !s.root?.destroyed) {
            s.resetPose();
          }
        });

        if (isCurrent) {
          backdrop.resetEffect('wind');
          backdrop.resetEffect('shake');
          worldScene.actors.resetAll();
          speech.clearByOwner('pelican');
          stage.clearAllWinnerNamePills();
          camera.reset(0.1).catch(() => {});
        }
      }
    })().finally(() => {
      resolve();
    });
  });
},
  expectedDurationMs,
};

/**
 * Ước tính thời lượng cần thiết của Bồ Nông theo số lượng N người (4M-01 & 4N-01 & 4P-04 & 4Q-02)
 */
export function expectedDurationMs(
  n: number,
  config?: Partial<Omit<PickModeContext['config'], 'dramaLevel'>> & { dramaLevel?: string }
): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const d1 = 400 + Math.max(0, count - 1) * Math.round(920 * dramaFactor) + Math.round(620 * dramaFactor) + Math.round(850 * dramaFactor);
  const d2 = Math.round(2100 * dramaFactor);
  const d3 = Math.round(1450 * dramaFactor);
  const d4 = Math.round(1150 * dramaFactor);
  return d1 + d2 + d3 + d4 + 5000;
}
