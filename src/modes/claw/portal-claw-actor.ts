import { Container, Graphics } from 'pixi.js';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * 4E-08: Hàm vẽ Cổng Không Gian kiểu One-Punch Man (Blast's Hyperspace Gate)
 */
export function drawOnePunchHyperspacePortal(
  gfx: Graphics,
  cx: number,
  cy: number,
  openScale: number,
  elapsed: number,
  seed: number
): void {
  if (openScale <= 0.01) return;
  const rx = 64 * openScale;
  const ry = 23 * openScale;

  // 1. Vành hào quang không gian bẻ cong ánh sáng bên ngoài:
  gfx.ellipse(cx, cy, rx * 1.22, ry * 1.28)
    .fill({ color: 0xF72585, alpha: 0.28 })
    .stroke({ color: 0x98E4E6, width: 3, alpha: 0.85 });

  // 2. Lõi Hố Đen Không Gian Đa Chiều (Void Core):
  gfx.ellipse(cx, cy, rx, ry)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3.5 });

  // 3. Các vòng xoáy năng lượng đồng tâm bên trong cổng:
  const pulse = 0.72 + Math.sin(elapsed * 10 + seed) * 0.12;
  gfx.ellipse(cx, cy, rx * pulse, ry * pulse)
    .stroke({ color: 0xF72585, width: 2.5, alpha: 0.9 });
  gfx.ellipse(cx, cy, rx * 0.45, ry * 0.45)
    .fill({ color: 0x98E4E6, alpha: 0.35 })
    .stroke({ color: 0xFFE082, width: 2, alpha: 0.95 });

  // 4. Các hạt sao & mảnh năng lượng hình học xoay quanh mép cổng (Blast Hyperspace motif):
  for (let k = 0; k < 8; k++) {
    const angle = elapsed * 4.5 * (k % 2 === 0 ? 1 : -1) + (k * Math.PI) / 4 + seed;
    const sx = cx + Math.cos(angle) * rx * (k % 2 === 0 ? 0.82 : 1.08);
    const sy = cy + Math.sin(angle) * ry * (k % 2 === 0 ? 0.82 : 1.08);
    gfx.rect(sx - 2.5, sy - 2.5, 5, 5)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : 0x98E4E6 })
      .stroke({ color: 0x6B3A5B, width: 1.5 });
  }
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
