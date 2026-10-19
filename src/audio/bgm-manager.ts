import { BGM_TRACKS, DEFAULT_BGM_TRACK_ID, type BGMTrack } from './bgm-tracks';
import type { Config } from '../core/types';

export class BGMManager {
  private tracks: BGMTrack[] = [...BGM_TRACKS];
  private currentTrackId: string = DEFAULT_BGM_TRACK_ID;
  private isEnabled: boolean = true;
  private volume: number = 0.35;
  private audioElement: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthInterval: number | null = null;
  private isPlaying: boolean = false;
  private unlocked: boolean = false;
  private fadeInterval: number | null = null;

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
    this.isEnabled = enabled;
    if (!enabled) {
      this.stop();
    } else {
      this.play(this.currentTrackId, true);
    }
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.audioCtx) {
      try {
        this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
      } catch {
        // Fallback
      }
    }
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  public setTrack(trackId: string): void {
    const track = this.tracks.find((t) => t.id === trackId);
    if (!track) return;
    this.currentTrackId = trackId;
    if (this.isEnabled) {
      this.play(trackId, false);
    }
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

  public play(trackId: string = this.currentTrackId, withFadeIn: boolean = true): void {
    if (!this.isEnabled || typeof window === 'undefined') return;

    this.stop();
    this.currentTrackId = trackId;
    const track = this.getCurrentTrack();
    if (!track) return;

    this.isPlaying = true;

    if (track.type === 'file' && track.url) {
      this.playFileTrack(track.url, withFadeIn);
    } else {
      this.playSynthTrack(track.synthPreset || 'neu-lofi', withFadeIn);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.fadeInterval !== null) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    if (this.synthInterval !== null) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.src = '';
      } catch {
        // Ignored
      }
      this.audioElement = null;
    }
    if (this.masterGain && this.audioCtx) {
      try {
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } catch {
        // Ignored
      }
    }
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
        this.masterGain.gain.setValueAtTime(0.0001, now);
        this.masterGain.gain.exponentialRampToValueAtTime(targetGain, now + durationMs / 1000);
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
            this.stop();
            resolve();
          }
        }, 50);
      } else if (this.masterGain && this.audioCtx) {
        try {
          const now = this.audioCtx.currentTime;
          this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
          this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
          setTimeout(() => {
            this.stop();
            resolve();
          }, durationMs);
        } catch {
          this.stop();
          resolve();
        }
      } else {
        this.stop();
        resolve();
      }
    });
  }

  // --- PRIVATE IMPLEMENTATION ---

  private ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  private setupUserUnlock(): void {
    if (this.unlocked) return;
    const unlockHandler = () => {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      this.unlocked = true;
      if (this.isEnabled && !this.isPlaying) {
        this.play(this.currentTrackId, true);
      }
      window.removeEventListener('click', unlockHandler);
      window.removeEventListener('touchstart', unlockHandler);
      window.removeEventListener('keydown', unlockHandler);
    };

    window.addEventListener('click', unlockHandler, { once: true });
    window.addEventListener('touchstart', unlockHandler, { once: true });
    window.addEventListener('keydown', unlockHandler, { once: true });
  }

  private playFileTrack(url: string, withFadeIn: boolean): void {
    try {
      this.audioElement = new Audio(url);
      this.audioElement.loop = true;
      this.audioElement.crossOrigin = 'anonymous';
      this.audioElement.volume = withFadeIn ? 0 : this.volume;

      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (withFadeIn) this.fadeIn(2500);
          })
          .catch(() => {
            // Trình duyệt chặn autoplay -> Sẽ mở sau tương tác đầu tiên
            this.setupUserUnlock();
          });
      }
    } catch {
      // Fallback sang synth nếu file không tải được
      this.playSynthTrack('neu-lofi', withFadeIn);
    }
  }

  private playSynthTrack(preset: 'neu-lofi' | 'tokt-upbeat' | 'sakura-musicbox', withFadeIn: boolean): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (withFadeIn) {
      this.fadeIn(2500);
    } else {
      this.masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);
    }

    let step = 0;
    // Chu kỳ giai điệu synth theo từng preset
    const bpm = preset === 'tokt-upbeat' ? 108 : preset === 'sakura-musicbox' ? 76 : 82;
    const intervalMs = Math.round((60 / bpm / 2) * 1000); // 8th notes

    // Mẫu nốt (Frequencies) cho 3 preset:
    // 1. NEU Lo-Fi: Fmaj7 (F3, A3, C4, E4) -> Em7 (E3, G3, B3, D4) -> Dm7 (D3, F3, A3, C4) -> Cmaj7 (C3, E3, G3, B3)
    const lofiChords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ];

    // 2. TOKT Upbeat: C4 -> G4 -> A4 -> F4 với giai điệu tươi sáng
    const toktMelody = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 349.23, 392.0];

    // 3. Sakura Musicbox: Pentatonic Nhật Bản (Insen scale: C, Db, F, G, Bb) thanh tao
    const sakuraNotes = [523.25, 554.37, 698.46, 783.99, 932.33, 1046.5, 783.99, 698.46];

    this.synthInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.audioCtx || !this.masterGain) return;

      if (preset === 'neu-lofi') {
        // Đánh hợp âm êm dịu mỗi 4 nhịp (bar)
        if (step % 8 === 0) {
          const chord = lofiChords[Math.floor(step / 8) % lofiChords.length]!;
          for (const freq of chord) {
            this.playSynthNote(freq, 'triangle', 2.2, 0.08);
          }
        }
        // Điểm xuyết nốt lofi ngẫu hứng
        if (step % 4 === 2) {
          const melodyFreq = 392.0 + (step % 3) * 65.4;
          this.playSynthNote(melodyFreq, 'sine', 0.8, 0.05);
        }
      } else if (preset === 'tokt-upbeat') {
        const note = toktMelody[step % toktMelody.length]!;
        this.playSynthNote(note, 'sine', 0.45, 0.09);
        if (step % 4 === 0) {
          // Nốt bass
          this.playSynthNote(note / 2, 'triangle', 0.8, 0.12);
        }
      } else {
        // sakura-musicbox
        if (step % 2 === 0) {
          const note = sakuraNotes[Math.floor(step / 2) % sakuraNotes.length]!;
          this.playSynthNote(note, 'sine', 1.4, 0.08, true);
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
    isBell: boolean = false
  ): void {
    if (!this.audioCtx || !this.masterGain) return;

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
      noteGain.gain.linearRampToValueAtTime(gainLevel, now + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch {
      // Ignored
    }
  }
}

export const bgmManager = new BGMManager();
