import { Container, Graphics } from 'pixi.js';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * 4I-07: Cổng Dịch Chuyển Hư Không — "THE VOID RIFT" (Cảm hứng League of Legends)
 * - Vết rách không gian đa giác 12 đỉnh răng cưa sống động (Jagged Dimensional Rift)
 * - Quầng sương mù Hư Không (Void Nebula Distortion) + Xoáy Vực Thẳm (Abyssal Spiral)
 * - Nhãn Hư Không (Eye of the Void) ở tâm cổng + 10 Mảnh Vỡ Tinh Thể & Ấn Ký Hư Không trôi nổi
 * - 6 Xúc Tu Sét Hư Không (Void Lightning Tendrils) phóng điện quanh mép vết rách
 */
export function drawLeagueOfLegendsVoidPortal(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number, // 0 -> 1
  elapsed: number,
  seed: number,
  sizeMultiplier = 1.0
): void {
  if (openProgress <= 0.01) return;

  // Pha đầu (0 -> 0.20): Vết nứt Hư Không rạch toạc không gian (Void Dimensional Slash)
  if (openProgress < 0.20) {
    const p = openProgress / 0.20;
    const len = 88 * p * sizeMultiplier;
    gfx.moveTo(cx - len, cy - 8 * sizeMultiplier)
      .lineTo(cx - len * 0.45, cy + 9 * sizeMultiplier)
      .lineTo(cx, cy - 7 * sizeMultiplier)
      .lineTo(cx + len * 0.45, cy + 8 * sizeMultiplier)
      .lineTo(cx + len, cy - 4 * sizeMultiplier)
      .stroke({ color: 0xD8B4E2, width: 6 * p * Math.sqrt(sizeMultiplier), cap: 'round' });
    gfx.moveTo(cx - len, cy - 8 * sizeMultiplier)
      .lineTo(cx + len, cy - 4 * sizeMultiplier)
      .stroke({ color: 0xF72585, width: 3 * p * Math.sqrt(sizeMultiplier), cap: 'round' });
    return;
  }

  const openScale = Math.min(1, (openProgress - 0.16) / 0.68);
  const scale = openScale * sizeMultiplier;
  const rx = 74 * scale;
  const ry = 27 * scale;

  // 1. Quầng Sương Mù & Sóng Biến Dạng Trọng Lực Hư Không (Void Nebula & Distortion Ripples):
  const pulse = 1 + Math.sin(elapsed * 5 + seed) * 0.06;
  gfx.ellipse(cx, cy, rx * 1.38 * pulse, ry * 1.48 * pulse)
    .fill({ color: 0x562B46, alpha: 0.28 });
  gfx.ellipse(cx, cy, rx * 1.22 * pulse, ry * 1.30 * pulse)
    .fill({ color: 0xF72585, alpha: 0.22 })
    .stroke({ color: 0xD8B4E2, width: 2.0 * Math.sqrt(sizeMultiplier), alpha: 0.65 });

  // 2. Vành Vết Rách Hư Không Đa Giác 12 Đỉnh Góc Cạnh (Jagged Void Rift Carapace Rim):
  const numSpikes = 12;
  for (let i = 0; i <= numSpikes; i++) {
    const a = (i / numSpikes) * Math.PI * 2 + elapsed * 0.8;
    const spikeWave = i % 2 === 0 ? 1.14 + Math.sin(elapsed * 6 + i) * 0.06 : 0.88;
    const px = cx + Math.cos(a) * rx * spikeWave;
    const py = cy + Math.sin(a) * ry * spikeWave;
    if (i === 0) gfx.moveTo(px, py);
    else gfx.lineTo(px, py);
  }
  gfx.closePath()
    .fill({ color: 0x562B46 }) // Lõi vực thẳm tím mận đen sâu thẳm
    .stroke({ color: 0xF72585, width: 3.2 * Math.sqrt(sizeMultiplier), join: 'round' });

  // 3. Vòng Xoáy Vực Thẳm Hư Không Bên Trong (Inner Abyssal Vortex Rings):
  for (let ring = 1; ring <= 2; ring++) {
    const factor = ring === 1 ? 0.72 : 0.46;
    gfx.ellipse(cx, cy, rx * factor, ry * factor)
      .stroke({
        color: ring === 1 ? 0xD8B4E2 : 0x98E4D6,
        width: 2.2 * Math.sqrt(sizeMultiplier),
        alpha: 0.85,
      });
  }

  // 4. Nhãn Hư Không Ở Tâm Cổng (The Eye of the Void Core):
  const eyePulse = 0.85 + Math.sin(elapsed * 8 + seed) * 0.15;
  gfx.moveTo(cx - 18 * scale, cy)
    .quadraticCurveTo(cx, cy - 10 * scale * eyePulse, cx + 18 * scale, cy)
    .quadraticCurveTo(cx, cy + 10 * scale * eyePulse, cx - 18 * scale, cy)
    .closePath()
    .fill({ color: 0xF72585, alpha: 0.9 })
    .stroke({ color: 0xFFE082, width: 1.8 * Math.sqrt(sizeMultiplier) });
  gfx.circle(cx, cy, 4.2 * scale)
    .fill({ color: 0xFFF7F2 });

  // 5. 6 Xúc Tu Sét Năng Lượng Hư Không (Void Arcane Lightning Tendrils) vươn quanh mép cổng:
  for (let t = 0; t < 6; t++) {
    const baseAngle = (t * Math.PI) / 3 - elapsed * 2.2 + seed;
    const x1 = cx + Math.cos(baseAngle) * rx * 0.85;
    const y1 = cy + Math.sin(baseAngle) * ry * 0.85;
    const midAngle = baseAngle + Math.sin(elapsed * 10 + t) * 0.28;
    const x2 = cx + Math.cos(midAngle) * rx * 1.18;
    const y2 = cy + Math.sin(midAngle) * ry * 1.22;
    const tipAngle = baseAngle - Math.cos(elapsed * 12 + t) * 0.22;
    const x3 = cx + Math.cos(tipAngle) * rx * 1.42;
    const y3 = cy + Math.sin(tipAngle) * ry * 1.48;

    gfx.moveTo(x1, y1)
      .quadraticCurveTo(x2, y2, x3, y3)
      .stroke({
        color: t % 2 === 0 ? 0xF72585 : 0xD8B4E2,
        width: 2.4,
        alpha: 0.8,
        cap: 'round',
      });
  }

  // 6. 10 Mảnh Vỡ Tinh Thể Hư Không (Floating Void Crystal Shards) bị hút xoắn ốc vào vết rách:
  for (let k = 0; k < 10; k++) {
    const cycle = (elapsed * 1.35 + k / 10 + seed * 0.1) % 1;
    const dist = 1.55 * (1 - cycle * 0.82);
    const a = elapsed * 3.8 + k * ((Math.PI * 2) / 10) + (1 - dist) * 2.5;
    const sx = cx + Math.cos(a) * rx * dist;
    const sy = cy + Math.sin(a) * ry * dist;
    const sz = Math.max(2.2, 5.2 * (1 - cycle * 0.5) * scale);

    // Vẽ mảnh tinh thể hình thoi sắc cạnh (Void Diamond Shard):
    gfx.moveTo(sx, sy - sz)
      .lineTo(sx + sz * 0.65, sy)
      .lineTo(sx, sy + sz)
      .lineTo(sx - sz * 0.65, sy)
      .closePath()
      .fill({ color: k % 3 === 0 ? 0xF72585 : k % 3 === 1 ? 0xD8B4E2 : 0x98E4D6, alpha: 0.9 })
      .stroke({ color: 0x6B3A5B, width: 1.4 });
  }
}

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
      drawLeagueOfLegendsVoidPortal(this.portalGfx, this.portalX, this.portalY, this.openScale, elapsed, this.seed);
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

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    super.destroy(options ?? { children: true });
  }
}
