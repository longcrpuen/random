import { perfStats } from '../core/perf-stats';
import { worldScene } from '../world/scene';
import { DOM_Z_INDEX } from '../core/layer-registry';

export class PerfHUD {
  private hudElement: HTMLElement | null = null;
  public isVisible = false;
  private updateTimer: number | null = null;

  constructor() {
    // Lazy DOM creation: mount #perf-hud-overlay only on first show()/toggle()
  }

  private createDom(): void {
    if (typeof document === 'undefined' || !document.body) return;

    let el = document.getElementById('perf-hud-overlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'perf-hud-overlay';
      el.className = 'perf-hud-overlay';
      el.style.cssText = `
        position: fixed;
        bottom: 14px;
        left: 14px;
        z-index: ${DOM_Z_INDEX.DEBUG_INSPECTOR_MODAL};
        background: rgba(107, 58, 91, 0.94);
        border: 2px solid #6B3A5B;
        border-radius: 12px;
        padding: 10px 14px;
        color: #FFF7F2;
        font-family: 'SF Mono', 'Roboto Mono', Menlo, Consolas, monospace;
        font-size: 11.5px;
        line-height: 1.45;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        pointer-events: none;
        contain: layout paint;
        display: none;
        min-width: 210px;
        user-select: none;
      `;
      document.body.appendChild(el);
    }
    this.hudElement = el;
  }

  public toggle(): boolean {
    this.isVisible = !this.isVisible;
    if (this.isVisible) {
      if (!this.hudElement) {
        this.createDom();
      }
      if (this.hudElement) {
        this.hudElement.style.display = 'block';
      }
      this.startLoop();
    } else {
      if (this.hudElement) {
        this.hudElement.style.display = 'none';
      }
      this.stopLoop();
    }
    return this.isVisible;
  }

  public show(): void {
    if (!this.isVisible) this.toggle();
  }

  public hide(): void {
    if (this.isVisible) this.toggle();
  }

  private startLoop(): void {
    if (this.updateTimer !== null) return;
    this.update();
    this.updateTimer = (globalThis.setInterval(() => this.update(), 200) as unknown as number);
  }

  private stopLoop(): void {
    if (this.updateTimer !== null) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  }

  public update(): void {
    if (!this.isVisible || !this.hudElement) return;

    const app = worldScene.getApp();
    const resolution = app?.renderer?.resolution ?? 1.0;
    const snap = perfStats.getSnapshot(resolution);

    const fpsColor = snap.fps >= 58 ? '#98E4D6' : snap.fps >= 45 ? '#FFE082' : '#FF8FAB';
    const p95Color = snap.p95FrameTimeMs <= 16.6 ? '#98E4D6' : snap.p95FrameTimeMs <= 22 ? '#FFE082' : '#FF8FAB';

    this.hudElement.innerHTML = `
      <div style="font-weight: 800; font-size: 12px; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 4px;">
        <span style="color: #FFE082;">⚡ PERFORMANCE HUD</span>
        <span style="color: ${fpsColor}; font-size: 13px;">${snap.fps.toFixed(1)} FPS</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr auto; gap: 3px 12px;">
        <span>Frame Time:</span>
        <span style="text-align: right; font-weight: 700;">${snap.frameTimeMs.toFixed(1)} ms</span>

        <span>p95 Frame Time:</span>
        <span style="text-align: right; font-weight: 700; color: ${p95Color};">${snap.p95FrameTimeMs.toFixed(1)} ms</span>

        <span>Draw Calls:</span>
        <span style="text-align: right; font-weight: 700; color: #98E4D6;">${snap.drawCalls}</span>

        <span>Resolution (DPR):</span>
        <span style="text-align: right;">${snap.resolution}x</span>

        <span>Heap Memory:</span>
        <span style="text-align: right;">${snap.textureMemoryMb > 0 ? snap.textureMemoryMb + ' MB' : 'N/A'}</span>

        <span>Chất lượng:</span>
        <span style="text-align: right; text-transform: uppercase; color: #FFE082;">${snap.qualityLevel}</span>

        <span style="border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 3px; grid-column: span 2; font-size: 10.5px; opacity: 0.9;">
          Tweens: ${snap.activeTweens} · Tickers: ${snap.activeTickers} · Bus: ${snap.activeListeners}
        </span>
      </div>
    `;
  }

  public destroy(): void {
    this.isVisible = false;
    this.stopLoop();
    if (this.hudElement && this.hudElement.parentNode) {
      this.hudElement.parentNode.removeChild(this.hudElement);
    }
    this.hudElement = null;
  }
}

export const perfHUD = new PerfHUD();
