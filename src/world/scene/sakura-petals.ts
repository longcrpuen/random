import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../types';
import { getSeasonTheme, drawSeasonParticleShape } from '../style/season-themes';
import { store } from '../../core/store';

/**
 * HỆ THỐNG HẠT CÁNH HOA ANH ĐÀO RƠI NHẸ (SAKURA PETALS SYSTEM - MỤC 3.3)
 * - Tối ưu hiệu năng: Dùng TypedArrays (Float32Array) và 1 Graphics duy nhất, 0 cấp phát bộ nhớ mỗi frame (zero-allocation).
 * - Cánh hoa rơi bồng bềnh, chao nghiêng nhẹ nhàng theo hàm sin.
 * - Khi có gió từ backdrop.setEffect('wind'): lay mạnh và bay cuốn theo chiều gió.
 * - Tự động giảm số lượng hạt khi người dùng bật reducedEffects.
 */
export class SakuraPetalsSystem {
  public container = new Container();
  private graphics = new Graphics();

  private readonly maxParticles = 80;
  private posX = new Float32Array(80);
  private posY = new Float32Array(80);
  private velX = new Float32Array(80);
  private velY = new Float32Array(80);
  private rot = new Float32Array(80);
  private vRot = new Float32Array(80);
  private size = new Float32Array(80);
  private alpha = new Float32Array(80);
  private phase = new Float32Array(80);
  private colorType = new Uint8Array(80); // 0 = hồng phấn, 1 = hồng đào sen, 2 = hồng kem

  public isThrottled: boolean = false;
  public activeParticleCount: number = 0;
  private initialized = false;

  constructor() {
    this.container.label = 'SakuraPetalsContainer';
    this.container.addChild(this.graphics);
  }

  private initParticles(screenWidth: number, screenHeight: number): void {
    for (let i = 0; i < this.maxParticles; i++) {
      this.resetParticle(i, screenWidth, screenHeight, true);
    }
    this.initialized = true;
  }

  private resetParticle(
    i: number,
    screenWidth: number,
    _screenHeight: number,
    scatterInitialY: boolean = false
  ): void {
    this.posX[i] = Math.random() * (screenWidth + 200) - 100;
    this.posY[i] = scatterInitialY ? Math.random() * _screenHeight : -15 - Math.random() * 40;
    this.velX[i] = 0.4 + Math.random() * 0.6;
    this.velY[i] = 0.9 + Math.random() * 0.9; // Rơi rất nhẹ nhàng (không rơi nhanh như mưa)
    this.rot[i] = Math.random() * Math.PI * 2;
    this.vRot[i] = (Math.random() - 0.5) * 0.04;
    this.size[i] = 3.2 + Math.random() * 2.8;
    this.alpha[i] = 0.55 + Math.random() * 0.35;
    this.phase[i] = Math.random() * Math.PI * 2;
    this.colorType[i] = i % 3;
  }

  /**
   * Bước vật lý 120Hz: chỉ cập nhật vị trí và góc xoay của cánh hoa (0 thao tác vẽ Graphics)
   */
  public stepPhysics(
    delta: number,
    width: number,
    height: number,
    windIntensity: number = 0,
    reducedEffects: boolean = false,
    targetParticleCount?: number
  ): void {
    if (!this.initialized) {
      this.initParticles(width, height);
    }

    // Hạ tần số/số lượng hạt xuống tối thiểu khi popup kết quả đang mở theo F3
    const count = this.isThrottled ? 4 : (reducedEffects ? 8 : Math.min(this.maxParticles, targetParticleCount ?? 48));
    this.activeParticleCount = count;

    const windBoost = windIntensity * 4.2; // Gió thổi cuốn cánh hoa bay nhanh

    for (let i = 0; i < count; i++) {
      this.phase[i] = (this.phase[i] ?? 0) + 0.035 * delta;

      // Chuyển động ngang: trôi nhẹ + chao đảo hình sin + lực đẩy của gió
      const sway = Math.sin(this.phase[i]!) * 0.75;
      this.posX[i] = (this.posX[i] ?? 0) + (this.velX[i]! + sway + windBoost) * delta;

      // Chuyển động dọc: rơi nhẹ xuống dưới
      this.posY[i] = (this.posY[i] ?? 0) + this.velY[i]! * delta;

      // Xoay cánh hoa
      this.rot[i] = (this.rot[i] ?? 0) + (this.vRot[i]! + windIntensity * 0.06) * delta;

      const px = this.posX[i]!;
      const py = this.posY[i]!;

      // Nếu bay ra khỏi cạnh phải hoặc rơi chạm đáy
      if (px > width + 80 || py > height + 20) {
        this.resetParticle(i, width, height, false);
      }
    }
  }

  /**
   * Vẽ cánh hoa 1 lần mỗi render frame (AUDIT-41: đọc seasonTheme 1 lần trước vòng lặp)
   */
  public render(): void {
    const count = this.activeParticleCount;
    this.graphics.clear();
    if (count <= 0) return;

    // AUDIT-41: Đọc seasonTheme 1 lần duy nhất trước vòng lặp thay vì 80 lần bên trong
    const currentTheme = getSeasonTheme(store.getState()?.config?.seasonTheme);
    const palette = currentTheme.particlePalette;
    const shape = currentTheme.particleShape;

    for (let i = 0; i < count; i++) {
      const px = this.posX[i]!;
      const py = this.posY[i]!;
      const s = this.size[i]!;
      const a = this.alpha[i]!;
      const cType = this.colorType[i]!;
      const petalColor = palette[cType % palette.length] ?? WORLD_COLORS.accentPink;

      drawSeasonParticleShape(
        this.graphics,
        shape,
        px,
        py,
        s * 1.3,
        this.rot[i] ?? 0,
        petalColor,
        a
      );
    }
  }

  /**
   * Cập nhật chuyển động và render cánh hoa rơi (giữ tương thích khi gọi trực tiếp)
   */
  public update(
    delta: number,
    width: number,
    height: number,
    windIntensity: number = 0,
    reducedEffects: boolean = false,
    targetParticleCount?: number
  ): void {
    this.stepPhysics(delta, width, height, windIntensity, reducedEffects, targetParticleCount);
    this.render();
  }

  public destroy(): void {
    this.graphics.destroy();
    this.container.destroy({ children: true });
  }
}
