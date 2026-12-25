import { BGM_TRACKS, DEFAULT_BGM_TRACK_ID, type BGMTrack } from './bgm-tracks';
import type { Config } from '../core/types';

const CROSSFADE_DURATION_MS = 450;
const SOFT_LOOP_LEAD_SEC = 0.65;
const LOOP_MONITOR_INTERVAL_MS = 150;
const DECLICK_DURATION_MS = 35;

/**
 * Equal-power cosine S-curve crossfade gains (constant perceived loudness, zero midpoint dip).
 */
export function computeEqualPowerGains(progress: number): { outGain: number; inGain: number } {
  const t = Math.max(0, Math.min(1, progress));
  return {
    outGain: Math.cos(t * Math.PI * 0.5),
    inGain: Math.sin(t * Math.PI * 0.5),
  };
}

export class BGMManager {
  private tracks: BGMTrack[] = [...BGM_TRACKS];
  private currentTrackId: string = DEFAULT_BGM_TRACK_ID;
  private isEnabled: boolean = true;
  private volume: number = 0.15;
  private audioElement: HTMLAudioElement | null = null;
  private outgoingAudioElement: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private outgoingSynthGain: GainNode | null = null;
  private synthInterval: number | null = null;
  private outgoingSynthInterval: number | null = null;
  private isPlaying: boolean = false;
  private unlocked: boolean = false;
  private unlockBound: boolean = false;
  private fadeInterval: number | null = null;
  private fadeOutTimeout: ReturnType<typeof setTimeout> | null = null;
  private fadeOutResolve: (() => void) | null = null;
  private transitionToken: number = 0;
  private crossfadeRafId: number | null = null;
  private crossfadeTimer: ReturnType<typeof setTimeout> | null = null;
  private loopMonitorTimer: ReturnType<typeof setInterval> | null = null;
  private declickTimer: ReturnType<typeof setTimeout> | null = null;
  private isCrossfading: boolean = false;

  constructor() {
    // Không tự kích hoạt trong môi trường SSR/Node.js
  }

  public init(config?: Partial<Config>): void {
    if (config?.bgmOn !== undefined) {
      this.isEnabled = Boolean(config.bgmOn);
    }
    if (config?.bgmVolume !== undefined) {
      this.volume = Math.max(0, Math.min(1, Number(config.bgmVolume)));
    }
    if (config?.bgmTrackId) {
      this.currentTrackId = String(config.bgmTrackId);
    }

    if (typeof window === 'undefined') return;

    this.setupUserUnlock();

    if (this.isEnabled) {
      this.play(this.currentTrackId, true);
    }
  }

  public getTracks(): BGMTrack[] {
    return [...this.tracks];
  }

  public getCurrentTrack(): BGMTrack | undefined {
    return this.tracks.find((t) => t.id === this.currentTrackId) || this.tracks[0];
  }

  public getCurrentTrackId(): string {
    return this.currentTrackId;
  }

  public isBGMEnabled(): boolean {
    return this.isEnabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setEnabled(enabled: boolean): void {
    if (this.isEnabled === enabled) {
      if (enabled && !this.isPlaying) {
        this.play(this.currentTrackId, true);
      }
      return;
    }
    this.isEnabled = enabled;
    if (!enabled) {
      this.softStop();
    } else {
      this.play(this.currentTrackId, true);
    }
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (!this.isCrossfading) {
      if (this.masterGain && this.audioCtx) {
        try {
          this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
        } catch {
          this.masterGain.gain.value = this.volume;
        }
      }
      if (this.audioElement) {
        this.audioElement.volume = this.volume;
      }
    }
  }

  public applyVolumeInPlace(volume: number): void {
    this.setVolume(volume);
  }

  public setTrack(trackId: string): void {
    const track = this.tracks.find((t) => t.id === trackId);
    if (!track) return;
    const isSameTrack = this.currentTrackId === trackId;
    this.currentTrackId = trackId;
    if (this.isEnabled) {
      if (isSameTrack && this.isPlaying) {
        return;
      }
      this.play(trackId, false);
    }
  }

  /**
   * 4S-01: Đồng bộ cấu hình BGM thông minh (Idempotent Config Sync).
   * - Nếu người dùng chỉ đổi pickCount, selectedMode, soundVolume, hay thậm chí kéo bgmVolume:
   *   TUYỆT ĐỐI KHÔNG stop hay khởi động lại bài nhạc nền đang phát!
   */
  public syncWithConfig(cfg: {
    bgmOn?: boolean;
    bgmVolume?: number;
    bgmTrackId?: string;
  }): void {
    const nextBgmOn = cfg.bgmOn !== undefined ? Boolean(cfg.bgmOn) : this.isEnabled;
    const nextVolume = cfg.bgmVolume !== undefined ? Math.max(0, Math.min(1, Number(cfg.bgmVolume))) : this.volume;
    const nextTrackId = cfg.bgmTrackId || this.currentTrackId || DEFAULT_BGM_TRACK_ID;

    // 1. Luôn cập nhật âm lượng mượt mà tại chỗ (0 ngắt nhạc, 0 reset thời gian phát):
    if (Math.abs(nextVolume - this.volume) > 0.001) {
      this.setVolume(nextVolume);
    }

    // 2. Nếu tắt nhạc nền:
    if (!nextBgmOn) {
      if (this.isEnabled || this.isPlaying) {
        this.isEnabled = false;
        this.softStop();
      }
      return;
    }

    // 3. CHỐT CHẶN QUAN TRỌNG NHẤT (4S-01):
    // Nếu nhạc nền vẫn đang BẬT và mã bài nhạc (bgmTrackId) KHÔNG ĐỔI và nhạc đang phát:
    // -> RETURN NGAY LẬP TỨC! Tuyệt đối không gọi startSynthLoop() hay playTrack() lại!
    if (
      this.isEnabled === true &&
      this.currentTrackId === nextTrackId &&
      this.isPlaying
    ) {
      return;
    }

    // 4. Chỉ khi mới bật nhạc nền (từ tắt -> bật) HOẶC khi người dùng chọn sang một bài nhạc khác:
    this.isEnabled = true;
    this.currentTrackId = nextTrackId;
    this.play(nextTrackId, false);
  }

  public async addCustomTrack(file: File): Promise<BGMTrack> {
    const id = `custom-${Date.now()}`;
    const url = URL.createObjectURL(file);
    const title = file.name.replace(/\.[^/.]+$/, '');
    const newTrack: BGMTrack = {
      id,
      title: title || 'Nhạc Tải Lên',
      artist: 'Người dùng',
      type: 'file',
      url,
      description: 'Nhạc nền người dùng tự thêm từ máy',
    };
    this.tracks.push(newTrack);
    this.setTrack(id);
    return newTrack;
  }

  /**
   * 4R-07: Thu hồi ObjectURL để giải phóng bộ nhớ khi người dùng xóa hoặc đổi track custom
   */
  public revokeCustomTrackUrls(trackId?: string): void {
    if (typeof URL === 'undefined' || typeof URL.revokeObjectURL !== 'function') return;
    const targets = trackId
      ? this.tracks.filter((t) => t.id === trackId)
      : this.tracks.filter((t) => t.id.startsWith('custom-'));

    for (const t of targets) {
      if (t.url && t.url.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(t.url);
        } catch {
          // ignore
        }
      }
    }
  }

  /**
   * 4R-07: Xóa bài hát custom, thu hồi sạch sẽ blob: URL và chuyển về nhạc mặc định nếu đang phát
   */
  public removeCustomTrack(trackId: string): boolean {
    const trackIdx = this.tracks.findIndex((t) => t.id === trackId);
    if (trackIdx === -1) return false;
    const track = this.tracks[trackIdx]!;
    if (track.url && track.url.startsWith('blob:')) {
      try {
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          URL.revokeObjectURL(track.url);
        }
      } catch {
        // ignore
      }
    }
    this.tracks.splice(trackIdx, 1);
    if (this.currentTrackId === trackId) {
      this.setTrack(DEFAULT_BGM_TRACK_ID);
    }
    return true;
  }

  /**
   * 4R-07: Dọn dẹp sạch sẽ tài nguyên, dừng nhạc và thu hồi mọi blob URL
   */
  public destroy(): void {
    this.stop();
    this.revokeCustomTrackUrls();
  }

  public play(trackId: string = this.currentTrackId, withFadeIn: boolean = true): void {
    if (!this.isEnabled || typeof window === 'undefined') return;

    this.clearPendingFadesAndDeclick();
    this.cancelCrossfade(true);

    const hasActiveDeck =
      this.isPlaying && (this.audioElement !== null || this.synthInterval !== null);

    this.currentTrackId = trackId;
    const track = this.getCurrentTrack();
    if (!track) return;

    if (hasActiveDeck) {
      this.stopLoopMonitor();
      const token = ++this.transitionToken;

      // Move active deck into outgoing deck for equal-power crossfade
      if (this.audioElement) {
        this.audioElement.onerror = null;
        this.audioElement.onended = null;
        this.audioElement.loop = false;
        this.outgoingAudioElement = this.audioElement;
        this.audioElement = null;
      }
      if (this.synthInterval !== null) {
        this.outgoingSynthInterval = this.synthInterval;
        this.synthInterval = null;
        this.outgoingSynthGain = this.masterGain;
        this.masterGain = null;
      }

      this.isPlaying = true;
      if (track.type === 'file' && track.url) {
        this.playFileTrack(track.url, false, 0, token);
      } else {
        this.allocateFreshMasterGain(0.0001);
        this.playSynthTrack(track.synthPreset || 'neu-lofi', false, 0.0001);
      }
      this.runCrossfade(token, CROSSFADE_DURATION_MS);
      return;
    }

    this.stop();
    const token = ++this.transitionToken;
    this.currentTrackId = trackId;
    this.isPlaying = true;

    if (track.type === 'file' && track.url) {
      this.playFileTrack(track.url, withFadeIn, undefined, token);
    } else {
      this.playSynthTrack(track.synthPreset || 'neu-lofi', withFadeIn);
    }
  }

  public stopSynthLoop(): void {
    if (this.synthInterval !== null) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  public stop(): void {
    this.transitionToken++;
    this.isPlaying = false;
    this.clearPendingFadesAndDeclick();
    this.cancelCrossfade(true);
    this.stopLoopMonitor();
    this.stopSynthLoop();
    this.disposeAudioElement(this.audioElement);
    this.audioElement = null;
    if (this.masterGain && this.audioCtx) {
      try {
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } catch {
        this.masterGain.gain.value = 0;
      }
    }
  }

  /**
   * Brief ~35ms de-click micro-fade before pausing on manual mute / disable.
   */
  private softStop(durationMs: number = DECLICK_DURATION_MS): void {
    const hasAnything =
      this.isPlaying ||
      this.audioElement !== null ||
      this.outgoingAudioElement !== null ||
      this.synthInterval !== null ||
      this.outgoingSynthInterval !== null;

    if (!hasAnything || typeof window === 'undefined') {
      this.stop();
      return;
    }

    const token = ++this.transitionToken;
    this.isPlaying = false;
    this.clearPendingFadesAndDeclick();
    this.cancelCrossfade(false);
    this.stopLoopMonitor();

    const startAudioVol = this.audioElement?.volume ?? 0;
    const startOutgoingVol = this.outgoingAudioElement?.volume ?? 0;

    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      const rampEnd = now + durationMs / 1000;
      for (const gainNode of [this.masterGain, this.outgoingSynthGain]) {
        if (!gainNode) continue;
        try {
          const cur = Math.max(0.0001, gainNode.gain.value);
          gainNode.gain.setValueAtTime(cur, now);
          gainNode.gain.linearRampToValueAtTime(0.0001, rampEnd);
        } catch {
          gainNode.gain.value = 0;
        }
      }
    }

    const startTime = Date.now();
    const stepDeclick = () => {
      if (this.transitionToken !== token) return;
      const progress = Math.min(1, (Date.now() - startTime) / durationMs);
      const scale = 1 - progress;
      if (this.audioElement) {
        this.audioElement.volume = Math.max(0, startAudioVol * scale);
      }
      if (this.outgoingAudioElement) {
        this.outgoingAudioElement.volume = Math.max(0, startOutgoingVol * scale);
      }
      if (progress < 1) {
        this.scheduleCrossfadeStep(stepDeclick);
      }
    };
    if (this.audioElement || this.outgoingAudioElement) {
      this.scheduleCrossfadeStep(stepDeclick);
    }

    this.declickTimer = setTimeout(() => {
      this.declickTimer = null;
      if (this.transitionToken !== token) return;
      this.cancelCrossfade(true);
      this.stopSynthLoop();
      this.disposeAudioElement(this.audioElement);
      this.audioElement = null;
      if (this.masterGain && this.audioCtx) {
        try {
          this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
        } catch {
          this.masterGain.gain.value = 0;
        }
      }
    }, durationMs);
  }

  public fadeIn(durationMs: number = 2500): void {
    const targetGain = this.volume;
    if (targetGain <= 0) return;

    if (this.audioElement) {
      this.audioElement.volume = 0;
      const start = Date.now();
      if (this.fadeInterval !== null) clearInterval(this.fadeInterval);
      this.fadeInterval = window.setInterval(() => {
        const elapsed = Date.now() - start;
        const progress = Math.min(1, elapsed / durationMs);
        if (this.audioElement) {
          this.audioElement.volume = progress * targetGain;
        }
        if (progress >= 1) {
          if (this.fadeInterval !== null) clearInterval(this.fadeInterval);
          this.fadeInterval = null;
        }
      }, 50);
    }

    if (this.masterGain && this.audioCtx) {
      try {
        const now = this.audioCtx.currentTime;
        const safeTarget = Math.max(0.0001, targetGain);
        this.masterGain.gain.setValueAtTime(0.0001, now);
        this.masterGain.gain.exponentialRampToValueAtTime(safeTarget, now + durationMs / 1000);
      } catch {
        this.masterGain.gain.value = targetGain;
      }
    }
  }

  public fadeOut(durationMs: number = 1000): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isPlaying) {
        resolve();
        return;
      }

      if (this.fadeOutTimeout !== null) {
        clearTimeout(this.fadeOutTimeout);
        this.fadeOutTimeout = null;
      }
      if (this.fadeOutResolve !== null) {
        const prevResolve = this.fadeOutResolve;
        this.fadeOutResolve = null;
        prevResolve();
      }
      this.fadeOutResolve = resolve;

      const finishFadeOut = () => {
        const cb = this.fadeOutResolve;
        this.fadeOutResolve = null;
        this.stop();
        cb?.();
      };

      if (this.audioElement) {
        const startVol = this.audioElement.volume;
        const start = Date.now();
        if (this.fadeInterval !== null) clearInterval(this.fadeInterval);
        this.fadeInterval = window.setInterval(() => {
          const elapsed = Date.now() - start;
          const progress = Math.min(1, elapsed / durationMs);
          if (this.audioElement) {
            this.audioElement.volume = (1 - progress) * startVol;
          }
          if (progress >= 1) {
            if (this.fadeInterval !== null) clearInterval(this.fadeInterval);
            this.fadeInterval = null;
            finishFadeOut();
          }
        }, 50);
      } else if (this.masterGain && this.audioCtx) {
        try {
          const now = this.audioCtx.currentTime;
          const startGain = Math.max(0.0001, this.masterGain.gain.value);
          this.masterGain.gain.setValueAtTime(startGain, now);
          this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
          this.fadeOutTimeout = setTimeout(() => {
            this.fadeOutTimeout = null;
            finishFadeOut();
          }, durationMs);
        } catch {
          finishFadeOut();
        }
      } else {
        finishFadeOut();
      }
    });
  }

  // --- PRIVATE IMPLEMENTATION ---

  private clearPendingFadesAndDeclick(): void {
    if (this.fadeInterval !== null) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    if (this.fadeOutTimeout !== null) {
      clearTimeout(this.fadeOutTimeout);
      this.fadeOutTimeout = null;
    }
    if (this.declickTimer !== null) {
      clearTimeout(this.declickTimer);
      this.declickTimer = null;
    }
    if (this.fadeOutResolve !== null) {
      const pendingResolve = this.fadeOutResolve;
      this.fadeOutResolve = null;
      pendingResolve();
    }
  }

  private scheduleCrossfadeStep(cb: () => void): void {
    if (typeof requestAnimationFrame === 'function') {
      this.crossfadeRafId = requestAnimationFrame(() => {
        this.crossfadeRafId = null;
        cb();
      });
    } else {
      this.crossfadeTimer = setTimeout(() => {
        this.crossfadeTimer = null;
        cb();
      }, 16);
    }
  }

  private cancelCrossfade(disposeOutgoing: boolean): void {
    this.isCrossfading = false;
    if (this.crossfadeRafId !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.crossfadeRafId);
      }
      this.crossfadeRafId = null;
    }
    if (this.crossfadeTimer !== null) {
      clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }
    if (disposeOutgoing) {
      this.disposeOutgoingDeck();
    }
  }

  private disposeAudioElement(el: HTMLAudioElement | null): void {
    if (!el) return;
    try {
      el.onerror = null;
      el.onended = null;
      el.pause();
      el.src = '';
    } catch {
      // Ignored during teardown
    }
  }

  private disposeOutgoingDeck(): void {
    this.disposeAudioElement(this.outgoingAudioElement);
    this.outgoingAudioElement = null;

    if (this.outgoingSynthInterval !== null) {
      clearInterval(this.outgoingSynthInterval);
      this.outgoingSynthInterval = null;
    }
    if (this.outgoingSynthGain) {
      // Guard against test mocks where createGain() returns a shared singleton GainNode
      if (this.outgoingSynthGain !== this.masterGain) {
        try {
          if (this.audioCtx) {
            this.outgoingSynthGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
          } else {
            this.outgoingSynthGain.gain.value = 0;
          }
          if (typeof this.outgoingSynthGain.disconnect === 'function') {
            this.outgoingSynthGain.disconnect();
          }
        } catch {
          // Ignored during teardown
        }
      }
      this.outgoingSynthGain = null;
    }
  }

  private stopLoopMonitor(): void {
    if (this.loopMonitorTimer !== null) {
      clearInterval(this.loopMonitorTimer);
      this.loopMonitorTimer = null;
    }
  }

  private startLoopMonitor(audioEl: HTMLAudioElement, url: string, token: number): void {
    this.stopLoopMonitor();
    if (typeof window === 'undefined') return;

    this.loopMonitorTimer = setInterval(() => {
      if (
        this.transitionToken !== token ||
        this.audioElement !== audioEl ||
        !this.isPlaying ||
        this.isCrossfading
      ) {
        return;
      }
      const dur = audioEl.duration;
      const cur = audioEl.currentTime;
      if (Number.isFinite(dur) && dur > 2 && cur >= dur - SOFT_LOOP_LEAD_SEC) {
        this.triggerSoftLoopCrossfade(audioEl, url);
      }
    }, LOOP_MONITOR_INTERVAL_MS);
  }

  private triggerSoftLoopCrossfade(currentEl: HTMLAudioElement, url: string): void {
    this.stopLoopMonitor();
    this.cancelCrossfade(true);

    const loopToken = ++this.transitionToken;
    currentEl.onerror = null;
    currentEl.onended = null;
    currentEl.loop = false;
    this.outgoingAudioElement = currentEl;
    this.audioElement = null;

    this.playFileTrack(url, false, 0, loopToken);
    this.runCrossfade(loopToken, CROSSFADE_DURATION_MS);
  }

  private runCrossfade(token: number, durationMs: number): void {
    this.isCrossfading = true;
    const outStartVol = this.outgoingAudioElement?.volume ?? this.volume;

    // Schedule smooth WebAudio GainNode ramps for synth decks
    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      const endTime = now + durationMs / 1000;
      if (this.outgoingSynthGain && this.outgoingSynthGain !== this.masterGain) {
        try {
          const curOut = Math.max(0.0001, this.outgoingSynthGain.gain.value);
          this.outgoingSynthGain.gain.setValueAtTime(curOut, now);
          this.outgoingSynthGain.gain.linearRampToValueAtTime(0.0001, endTime);
        } catch {
          this.outgoingSynthGain.gain.value = 0;
        }
      }
      if (this.synthInterval !== null && this.masterGain) {
        try {
          const targetIn = Math.max(0.0001, this.volume);
          this.masterGain.gain.setValueAtTime(0.0001, now);
          this.masterGain.gain.linearRampToValueAtTime(targetIn, endTime);
        } catch {
          this.masterGain.gain.value = this.volume;
        }
      }
    }

    const startTime = Date.now();
    const tick = () => {
      if (this.transitionToken !== token) return;

      const progress = Math.min(1, (Date.now() - startTime) / durationMs);
      const { outGain, inGain } = computeEqualPowerGains(progress);

      if (this.outgoingAudioElement) {
        this.outgoingAudioElement.volume = Math.max(0, Math.min(1, outStartVol * outGain));
      }
      if (this.audioElement) {
        this.audioElement.volume = Math.max(0, Math.min(1, this.volume * inGain));
      }

      if (progress >= 1) {
        this.isCrossfading = false;
        if (this.audioElement) {
          this.audioElement.volume = this.volume;
        }
        if (this.synthInterval !== null && this.masterGain && this.audioCtx) {
          try {
            this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
          } catch {
            this.masterGain.gain.value = this.volume;
          }
        }
        this.disposeOutgoingDeck();
        return;
      }

      this.scheduleCrossfadeStep(tick);
    };

    this.scheduleCrossfadeStep(tick);
  }

  private ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) {
      if (!this.masterGain) {
        try {
          this.masterGain = this.audioCtx.createGain();
          this.masterGain.gain.value = this.volume;
          this.masterGain.connect(this.audioCtx.destination);
        } catch {
          return this.audioCtx;
        }
      }
      return this.audioCtx;
    }
    try {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return null;
      this.audioCtx = new AudioCtxClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.audioCtx.destination);
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private allocateFreshMasterGain(initialGain: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      const nextGain = ctx.createGain();
      nextGain.gain.value = initialGain;
      nextGain.connect(ctx.destination);
      this.masterGain = nextGain;
    } catch {
      // Keep existing masterGain if allocation fails
    }
  }

  private setupUserUnlock(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined' || this.unlocked || this.unlockBound) return;
    this.unlockBound = true;

    const unlockHandler = () => {
      this.unlocked = true;
      this.unlockBound = false;

      // 1. Kích hoạt lại WebAudio AudioContext nếu đang ở trạng thái suspended
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {
          // Autoplay resume can still fail on non-gesture events
        });
      }

      // 2. Kích hoạt phát nhạc nền (un-mute & play) ngay khi có tương tác đầu tiên
      if (this.isEnabled) {
        if (this.audioElement) {
          this.audioElement.muted = false;
          this.audioElement.volume = this.volume;
          if (this.audioElement.paused) {
            this.audioElement
              .play()
              .then(() => {
                this.isPlaying = true;
                this.fadeIn(2000);
              })
              .catch(() => {
                this.play(this.currentTrackId, true);
              });
          } else {
            this.isPlaying = true;
            this.fadeIn(2000);
          }
        } else if (!this.isPlaying) {
          this.play(this.currentTrackId, true);
        }
      }

      // 3. Gỡ bỏ toàn bộ event listener sau lần tương tác đầu tiên
      const events = ['pointerdown', 'click', 'touchstart', 'touchend', 'keydown', 'wheel', 'scroll'];
      for (const evt of events) {
        window.removeEventListener(evt, unlockHandler);
        document.removeEventListener(evt, unlockHandler);
      }
    };

    const events = ['pointerdown', 'click', 'touchstart', 'touchend', 'keydown', 'wheel', 'scroll'];
    for (const evt of events) {
      window.addEventListener(evt, unlockHandler, { once: true, passive: true });
      document.addEventListener(evt, unlockHandler, { once: true, passive: true });
    }
  }

  private playFileTrack(
    url: string,
    withFadeIn: boolean,
    initialVolumeOverride?: number,
    token: number = this.transitionToken
  ): void {
    try {
      this.audioElement = new Audio(url);
      // Keep loop=true as safety fallback when duration is unavailable/NaN; soft-loop monitor handles smooth crossfade loops
      this.audioElement.loop = true;
      this.audioElement.preload = 'auto';

      // Chỉ gắn crossOrigin nếu là URL từ domain khác (tránh lỗi CORS của Edge CDN trên cùng domain Netlify)
      if (typeof window !== 'undefined' && /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin)) {
        this.audioElement.crossOrigin = 'anonymous';
      }

      this.audioElement.volume =
        initialVolumeOverride !== undefined
          ? initialVolumeOverride
          : withFadeIn
          ? 0.05
          : this.volume;

      const audioEl = this.audioElement;
      audioEl.onerror = (e) => {
        console.warn('[BGM] Lỗi tải file âm thanh:', url, e);
        this.disposeAudioElement(audioEl);
        if (this.audioElement === audioEl) {
          this.audioElement = null;
        }
        if (!this.isEnabled) {
          this.isPlaying = false;
          return;
        }
        this.isPlaying = true;
        // Fallback sang synth nếu file không tải được
        this.playSynthTrack('neu-lofi', withFadeIn);
      };

      const playPromise = audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (this.audioElement !== audioEl) return;
            this.isPlaying = true;
            this.startLoopMonitor(audioEl, url, token);
            if (initialVolumeOverride === undefined) {
              if (withFadeIn) this.fadeIn(2500);
              else audioEl.volume = this.volume;
            }
          })
          .catch((err) => {
            if (this.audioElement !== audioEl) return;
            // Trình duyệt chặn autoplay khi chưa có tương tác (đặc biệt trên domain mới như Netlify)
            console.info('[BGM] Trình duyệt chặn Autoplay có tiếng, kích hoạt Muted-Buffer + Unlock tương tác:', err);
            this.isPlaying = false;

            // Chiến lược 1: Thử phát muted ngay để trình duyệt buffer stream file m4a trước mà không bị chặn
            try {
              audioEl.muted = true;
              audioEl.play().catch(() => {
                // Muted autoplay blocked as well; user unlock listener will resume
              });
            } catch {
              // Ignore browser muted-play throw
            }

            // Chiến lược 2: Đăng ký unlock ngay khi người dùng chạm, click hoặc scroll
            this.setupUserUnlock();
          });
      } else {
        this.startLoopMonitor(audioEl, url, token);
      }
    } catch {
      this.audioElement = null;
      if (!this.isEnabled) {
        this.isPlaying = false;
        return;
      }
      this.isPlaying = true;
      // Fallback sang synth nếu file không tải được
      this.playSynthTrack('neu-lofi', withFadeIn);
    }
  }

  private playSynthTrack(
    preset: 'neu-lofi' | 'tokt-upbeat' | 'sakura-musicbox',
    withFadeIn: boolean,
    initialGainOverride?: number
  ): void {
    this.stopSynthLoop();
    if (!this.isEnabled) return;
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Suspended until user gesture
      });
    }

    const deckGain = this.masterGain;

    if (initialGainOverride !== undefined) {
      try {
        deckGain.gain.setValueAtTime(Math.max(0.0001, initialGainOverride), ctx.currentTime);
      } catch {
        deckGain.gain.value = initialGainOverride;
      }
    } else if (withFadeIn) {
      this.fadeIn(2500);
    } else {
      try {
        const now = ctx.currentTime;
        const target = Math.max(0.0001, this.volume);
        deckGain.gain.setValueAtTime(0.0001, now);
        deckGain.gain.linearRampToValueAtTime(target, now + DECLICK_DURATION_MS / 1000);
      } catch {
        deckGain.gain.value = this.volume;
      }
    }

    let step = 0;
    // Chu kỳ giai điệu synth theo từng preset
    const bpm = preset === 'tokt-upbeat' ? 108 : preset === 'sakura-musicbox' ? 76 : 82;
    const intervalMs = Math.round((60 / bpm / 2) * 1000); // 8th notes

    // Mẫu nốt (Frequencies) cho 3 preset:
    const lofiChords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ];

    const toktMelody = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 349.23, 392.0];
    const sakuraNotes = [523.25, 554.37, 698.46, 783.99, 932.33, 1046.5, 783.99, 698.46];

    this.synthInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.audioCtx) return;
      if (this.audioCtx.state !== 'running') return;

      if (preset === 'neu-lofi') {
        if (step % 8 === 0) {
          const chord = lofiChords[Math.floor(step / 8) % lofiChords.length]!;
          for (const freq of chord) {
            this.playSynthNote(freq, 'triangle', 2.2, 0.08, false, deckGain);
          }
        }
        if (step % 4 === 2) {
          const melodyFreq = 392.0 + (step % 3) * 65.4;
          this.playSynthNote(melodyFreq, 'sine', 0.8, 0.05, false, deckGain);
        }
      } else if (preset === 'tokt-upbeat') {
        const note = toktMelody[step % toktMelody.length]!;
        this.playSynthNote(note, 'sine', 0.45, 0.09, false, deckGain);
        if (step % 4 === 0) {
          this.playSynthNote(note / 2, 'triangle', 0.8, 0.12, false, deckGain);
        }
      } else {
        if (step % 2 === 0) {
          const note = sakuraNotes[Math.floor(step / 2) % sakuraNotes.length]!;
          this.playSynthNote(note, 'sine', 1.4, 0.08, true, deckGain);
        }
      }

      step++;
    }, intervalMs);
  }

  private playSynthNote(
    freq: number,
    type: OscillatorType,
    duration: number,
    gainLevel: number,
    isBell: boolean = false,
    targetGain: GainNode | null = this.masterGain
  ): void {
    if (!this.audioCtx || !targetGain) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const noteGain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = isBell ? 'bandpass' : 'lowpass';
      filter.frequency.setValueAtTime(isBell ? freq : 1200, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(Math.max(0.0001, gainLevel), now + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(targetGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch {
      // Ignored if context closed mid-note
    }
  }
}

export const bgmManager = new BGMManager();
