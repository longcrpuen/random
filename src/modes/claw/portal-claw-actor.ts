import { Container, Graphics } from 'pixi.js';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * 4F-08: Hàm vẽ Hố Đen Vũ Trụ Anime (Accretion Disk + 16 hạt sao hút xoắn ốc vào tâm + sóng trọng lực)
 */
export function drawAnimeSingularityBlackHole(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number, // 0 -> 1 trong 1250ms
  elapsed: number,
  seed: number
): void {
  if (openProgress <= 0.01) return;

  // Giai đoạn đầu (0 -> 0.25): Vết nứt tia sét không-thời gian
  if (openProgress < 0.25) {
    const crackLen = 75 * (openProgress / 0.25);
    gfx.moveTo(cx - crackLen, cy - 6)
      .lineTo(cx - crackLen * 0.3, cy + 7)
      .lineTo(cx + crackLen * 0.3, cy - 5)
      .lineTo(cx + crackLen, cy + 4)
      .stroke({ color: 0xF72585, width: 4, cap: 'round' });
    return;
  }

  const scale = Math.min(1, (openProgress - 0.2) / 0.65);
  const rx = 68 * scale;
  const ry = 25 * scale;

  // 1. Vòng sóng biến dạng trọng lực (Gravitational Lensing Ripple) lan ra ngoài:
  const rippleP = (elapsed * 1.8 + seed) % 1;
  gfx.ellipse(cx, cy, rx * (1.1 + rippleP * 0.6), ry * (1.1 + rippleP * 0.6))
    .stroke({ color: 0x98E4D6, width: 2.5 * (1 - rippleP), alpha: 0.75 * (1 - rippleP) });

  // 2. Đĩa Bồi Tụ Vũ Trụ (Accretion Disk) & Lõi Hố Đen (#562B46):
  gfx.ellipse(cx, cy, rx * 1.25, ry * 1.3)
    .fill({ color: 0xF72585, alpha: 0.32 })
    .stroke({ color: 0xFFE082, width: 3, alpha: 0.9 });
  gfx.ellipse(cx, cy, rx, ry)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3.5 });

  // 3. 16 Hạt Bụi Sao Vũ Trụ bị hút xoắn ốc từ ngoài vào tâm Hố Đen (Inward Spiral):
  for (let k = 0; k < 16; k++) {
    const cycle = ((elapsed * 1.6 + k / 16 + seed * 0.1) % 1);
    const distFactor = 1.45 * (1 - cycle); // Thu hẹp từ 1.45x bán kính vào tâm 0
    const angle = elapsed * 6 + k * ((Math.PI * 2) / 16) + (1 - distFactor) * 3.5;
    const px = cx + Math.cos(angle) * rx * distFactor;
    const py = cy + Math.sin(angle) * ry * distFactor;
    const r = Math.max(1.5, 4.2 * distFactor);
    gfx.circle(px, py, r)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : 0x98E4D6, alpha: Math.min(1, cycle * 3) });
  }
}

/**
 * 4E-08: Tương thích ngược với drawOnePunchHyperspacePortal
 */
export function drawOnePunchHyperspacePortal(
  gfx: Graphics,
  cx: number,
  cy: number,
  openScale: number,
  elapsed: number,
  seed: number
): void {
  drawAnimeSingularityBlackHole(gfx, cx, cy, openScale, elapsed, seed);
}

/**
 * Càng gắp không gian phóng từ Cổng Không Gian Đa Chiều
 */
export class PortalClawActor extends Container {
  public portalGfx = new Graphics();
  public cableGfx = new Graphics();
  public clawGfx = new Graphics();

  public portalX = 0;
  public portalY = 0;
  public currentClawTipY = 0;
  public openScale = 0; // Tỉ lệ mở cổng không gian (0 -> 1)
  public clawOpenRatio = 0.85; // Tỉ lệ xòe ngàm (0 = kẹp chặt, 1 = mở rộng)
  public seed = Math.random() * 10;
  public attachedVictim: PersonSprite | null = null;
  public isHolding = false;

  constructor(portalX: number, portalY: number, seed: number = 0) {
    super();
    this.label = 'PortalClawActor';
    this.portalX = portalX;
    this.portalY = portalY;
    this.currentClawTipY = portalY;
    this.seed = seed || Math.random() * 10;

    this.addChild(this.portalGfx);
    this.addChild(this.cableGfx);
    this.addChild(this.clawGfx);
  }

  public setClawPosition(tipY: number, openRatio: number = 0.85): void {
    this.currentClawTipY = tipY;
    this.clawOpenRatio = openRatio;
  }

  public attachVictim(victim: PersonSprite): void {
    this.attachedVictim = victim;
    this.isHolding = true;
    this.clawOpenRatio = 0.1;
    victim.markCapturedByMode(true);
    victim.setPose('dangle', { lock: true, force: true });
  }

  public releaseVictim(): PersonSprite | null {
    const v = this.attachedVictim;
    this.attachedVictim = null;
    this.isHolding = false;
    this.clawOpenRatio = 0.85;
    return v;
  }

  public renderClaw(elapsed: number): void {
    this.portalGfx.clear();
    this.cableGfx.clear();
    this.clawGfx.clear();

    if (this.openScale > 0.01) {
      drawOnePunchHyperspacePortal(this.portalGfx, this.portalX, this.portalY, this.openScale, elapsed, this.seed);
    }

    if (this.currentClawTipY <= this.portalY + 5) {
      return;
    }

    const strokeOpts = { color: 0x6B3A5B, width: 2.8, join: 'round' as const, cap: 'round' as const };
    const cableX = this.portalX;
    const cableTopY = this.portalY;
    const clawCenterY = this.currentClawTipY - 18;

    // 1. Dây cáp năng lượng từ tâm cổng xuống càng
    this.cableGfx
      .moveTo(cableX, cableTopY)
      .lineTo(cableX, clawCenterY)
      .stroke({ color: 0x6B3A5B, width: 3.5 });
    this.cableGfx
      .moveTo(cableX, cableTopY)
      .lineTo(cableX, clawCenterY)
      .stroke({ color: 0x98E4E6, width: 2.0 });

    // 2. Khớp xoay đầu càng (Hub) hình bát giác vàng bơ #FFE082
    this.clawGfx
      .roundRect(cableX - 11, clawCenterY - 8, 22, 16, 4)
      .fill({ color: 0xFFE082 })
      .stroke(strokeOpts);
    this.clawGfx
      .circle(cableX, clawCenterY, 3.5)
      .fill({ color: 0xF72585 });

    // 3. 3 Ngàm gắp kim loại hoạt hình (Left, Center, Right)
    const spread = 12 + this.clawOpenRatio * 18;
    const reach = 22;

    // Ngàm trái
    this.clawGfx
      .moveTo(cableX - 8, clawCenterY + 4)
      .bezierCurveTo(cableX - spread - 6, clawCenterY + reach * 0.6, cableX - spread, clawCenterY + reach, cableX - spread + 8, clawCenterY + reach + 4)
      .stroke(strokeOpts);
    this.clawGfx
      .circle(cableX - spread + 8, clawCenterY + reach + 4, 3)
      .fill({ color: 0xFF8FAB });

    // Ngàm phải
    this.clawGfx
      .moveTo(cableX + 8, clawCenterY + 4)
      .bezierCurveTo(cableX + spread + 6, clawCenterY + reach * 0.6, cableX + spread, clawCenterY + reach, cableX + spread - 8, clawCenterY + reach + 4)
      .stroke(strokeOpts);
    this.clawGfx
      .circle(cableX + spread - 8, clawCenterY + reach + 4, 3)
      .fill({ color: 0xFF8FAB });
  }
}
