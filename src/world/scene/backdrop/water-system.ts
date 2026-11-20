import { Container, Graphics } from 'pixi.js';
import { backdropRegistry } from './reactive-registry';
import { store } from '../../../core/store';

export class WaterSystem {
  public container = new Container();
  private deepWaterGraphics = new Graphics();
  private foamGraphics = new Graphics();
  private causticsGraphics = new Graphics();

  private active = false;
  private targetIntensity = 0;
  private currentIntensity = 0;
  private duration = 0;
  private elapsed = 0;
  private phase = 0;
  private baseYMap = new WeakMap<Container, number>();

  // 4H-12: Buffer Float32Array tiền phân bổ tái sử dụng cho đỉnh sóng (Zero-Allocation)
  private wavePolyBuffer = new Float32Array(1024);
  private wavePointCount = 0;

  constructor() {
    this.container.addChild(this.deepWaterGraphics);
    this.container.addChild(this.causticsGraphics);
    this.container.addChild(this.foamGraphics);
  }

  public trigger(intensity: number = 1.0, duration: number = 0): void {
    this.active = true;
    this.targetIntensity = Math.max(0, Math.min(1.0, intensity));
    this.duration = Math.max(0, duration);
    this.elapsed = 0;
  }

  public stop(): void {
    this.active = false;
    this.targetIntensity = 0;
    this.currentIntensity = 0;
    this.duration = 0;
    this.elapsed = 0;
    this.deepWaterGraphics.clear();
    this.foamGraphics.clear();
    this.causticsGraphics.clear();
    this.resetPropsBuoyancy();
  }

  public update(delta: number, width: number, height: number): void {
    if (!this.active && this.currentIntensity <= 0.005) {
      if (this.currentIntensity > 0) {
        this.stop();
      }
      return;
    }

    const dt = (delta * 16.66) / 1000;
    this.elapsed += dt;

    if (this.duration > 0 && this.elapsed >= this.duration) {
      this.targetIntensity = 0; // Tự rút nước khi hết thời lượng
    }

    // Smooth water level transition (dâng từ từ / rút từ từ)
    this.currentIntensity += (this.targetIntensity - this.currentIntensity) * 0.04 * delta;
    if (this.currentIntensity <= 0.005 && this.targetIntensity === 0) {
      this.stop();
      return;
    }

    this.phase += delta * 0.04;

    const isReduced = Boolean(store.getState()?.config?.reducedEffects);

    // Mực nước tính từ đáy màn hình lên:
    // intensity = 1.0 tương đương dâng lên ngập 55% màn hình (đến thềm Hội trường A)
    const maxWaterHeight = height * 0.58;
    const waterHeight = this.currentIntensity * maxWaterHeight;
    const waterSurfaceY = height - waterHeight;

    this.renderWater(width, height, waterSurfaceY, isReduced);
    this.applyBuoyancy(waterSurfaceY);
  }

  private renderWater(width: number, height: number, surfaceY: number, isReduced: boolean): void {
    this.deepWaterGraphics.clear();
    this.foamGraphics.clear();
    this.causticsGraphics.clear();

    const step = isReduced ? 40 : 20;
    const estimatedPoints = Math.ceil((width + 60) / step) + 4;
    const requiredFloats = (estimatedPoints + 2) * 2;
    if (requiredFloats > this.wavePolyBuffer.length) {
      this.wavePolyBuffer = new Float32Array(Math.max(this.wavePolyBuffer.length * 2, requiredFloats));
    }

    let ptr = 0;
    let pointCount = 0;

    for (let x = -20; x <= width + 40; x += step) {
      // 2 lớp sóng sin lồng nhau tạo gợn sóng biển tự nhiên
      const wave1 = Math.sin(this.phase * 2.0 + x * 0.015) * 5.0;
      const wave2 = Math.sin(this.phase * 3.5 + x * 0.035) * 2.5;
      const y = surfaceY + wave1 + wave2;
      this.wavePolyBuffer[ptr++] = x;
      this.wavePolyBuffer[ptr++] = y;
      pointCount++;
    }
    this.wavePointCount = pointCount;

    // 1. Thân khối nước ngập (Deep water quad)
    this.wavePolyBuffer[ptr++] = width + 40;
    this.wavePolyBuffer[ptr++] = height + 20;
    this.wavePolyBuffer[ptr++] = -20;
    this.wavePolyBuffer[ptr++] = height + 20;

    const polySlice = this.wavePolyBuffer.subarray(0, ptr);

    this.deepWaterGraphics
      .poly(polySlice as unknown as number[])
      .fill({ color: 0x0097a7, alpha: 0.55 });

    // Lớp nước trong suốt pastel bên trên (Aqua highlight)
    this.deepWaterGraphics
      .poly(polySlice as unknown as number[])
      .fill({ color: 0x4dd0e1, alpha: 0.25 });

    // 2. Viền bọt sóng màu kem/trắng ở mép nước (Foam crest)
    for (let i = 0; i < this.wavePointCount - 1; i++) {
      const p1x = this.wavePolyBuffer[i * 2]!;
      const p1y = this.wavePolyBuffer[i * 2 + 1]!;
      const p2x = this.wavePolyBuffer[(i + 1) * 2]!;
      const p2y = this.wavePolyBuffer[(i + 1) * 2 + 1]!;
      this.foamGraphics
        .moveTo(p1x, p1y)
        .lineTo(p2x, p2y)
        .stroke({ width: 3.5, color: 0xffffff, alpha: 0.85 });

      // Bong bóng bọt nước liti ở mép
      if (!isReduced && i % 3 === 0) {
        const bubbleY = p1y + Math.sin(this.phase * 4 + i) * 3;
        this.foamGraphics
          .circle(p1x, bubbleY + 2, 2.5)
          .fill({ color: 0xffffff, alpha: 0.7 });
      }
    }

    // 3. Vệt sáng caustic lấp lánh dưới nước
    if (!isReduced) {
      const numCaustics = 6;
      for (let c = 0; c < numCaustics; c++) {
        const cx = ((this.phase * 25 + c * 180) % (width + 100)) - 50;
        const cy = surfaceY + 25 + (c * 28) % Math.max(30, height - surfaceY - 40);
        this.causticsGraphics
          .ellipse(cx, cy, 32, 8)
          .stroke({ width: 2, color: 0xe0f7fa, alpha: 0.35 });
      }
    }
  }

  private applyBuoyancy(waterSurfaceY: number): void {
    const reg = backdropRegistry.getRegistry();

    // 1. Xe buýt bồng bềnh nhấp nhô (AUDIT-29: lưu baseY ban đầu trong WeakMap để không trôi tọa độ Y vĩnh viễn)
    if (reg.bus && reg.bus.visible) {
      if (!this.baseYMap.has(reg.bus)) {
        this.baseYMap.set(reg.bus, reg.bus.y);
      }
      const baseBusY = this.baseYMap.get(reg.bus)!;
      const busFootY = baseBusY + 20;
      if (waterSurfaceY < busFootY) {
        const depth = busFootY - waterSurfaceY;
        const bob = Math.sin(this.phase * 2.5) * Math.min(8, depth * 0.25);
        reg.bus.y = baseBusY + (bob - 0.5);
        reg.bus.rotation = Math.sin(this.phase * 1.8) * 0.04;
      } else {
        reg.bus.y = baseBusY;
        reg.bus.rotation = 0;
      }
    }

    // 2. Ghế đá & cây ngập nước rung nhẹ (AUDIT-29: tính quanh baseY gốc)
    for (const bench of reg.benches) {
      if (!this.baseYMap.has(bench)) {
        this.baseYMap.set(bench, bench.y);
      }
      const baseBenchY = this.baseYMap.get(bench)!;
      if (waterSurfaceY < baseBenchY) {
        bench.y = baseBenchY + Math.sin(this.phase * 3.0 + bench.x) * 0.15;
      } else {
        bench.y = baseBenchY;
      }
    }
  }

  private resetPropsBuoyancy(): void {
    const reg = backdropRegistry.getRegistry();
    if (reg.bus) {
      if (this.baseYMap.has(reg.bus)) {
        reg.bus.y = this.baseYMap.get(reg.bus)!;
      }
      reg.bus.rotation = 0;
    }
    for (const bench of reg.benches) {
      if (this.baseYMap.has(bench)) {
        bench.y = this.baseYMap.get(bench)!;
      }
    }
  }
}
