import { store } from '../core/store';
import { synthesizeCowMoo } from './sfx/cow';

/**
 * Bộ tạo hiệu ứng âm thanh arcade thuần bằng Web Audio API
 * Không cần tải file âm thanh ngoài, hỗ trợ 100% trình duyệt,
 * tôn trọng công tắc âm thanh soundOn trong cấu hình.
 */
class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private lastSoundTimes: Map<string, number> = new Map();
  private activeBeamLoop: {
    osc: OscillatorNode;
    lfo: OscillatorNode;
    filter: BiquadFilterNode;
    gain: GainNode;
  } | null = null;

  /**
   * Cập nhật âm lượng tổng thể trực tiếp
   */
  public setVolume(volume: number): void {
    if (this.ctx && this.masterGain) {
      const vol = Math.max(0, Math.min(1, volume));
      this.masterGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  /**
   * Giới hạn tần suất phát cùng một loại âm để tránh vỡ tiếng khi nhiều người cùng bị hút
   */
  public canPlay(soundName: string, cooldownMs: number = 35): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastSoundTimes.get(soundName) || 0;
    if (now - last < cooldownMs) {
      return false;
    }
    this.lastSoundTimes.set(soundName, now);
    return true;
  }

  private getAudioContext(): (AudioContext & { destination: AudioNode }) | null {
    if (typeof window === 'undefined') return null;
    const config = store.getState().config;
    if (!config.soundOn) return null;

    if (!this.ctx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }

    if (!this.ctx) return null;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.setValueAtTime(-2, this.ctx.currentTime);
      this.limiter.knee.setValueAtTime(6, this.ctx.currentTime);
      this.limiter.ratio.setValueAtTime(16, this.ctx.currentTime);
      this.limiter.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.limiter.release.setValueAtTime(0.12, this.ctx.currentTime);

      this.masterGain.connect(this.limiter);
      this.limiter.connect(this.ctx.destination);
    }

    const currentVolume = typeof config.soundVolume === 'number' ? config.soundVolume : 0.8;
    this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, currentVolume)), this.ctx.currentTime);

    // Proxy ctx.destination để mọi âm thanh tự động đi qua masterGain
    return new Proxy(this.ctx, {
      get: (target, prop) => {
        if (prop === 'destination') {
          return this.masterGain;
        }
        const val = Reflect.get(target, prop);
        return typeof val === 'function' ? (val as (...args: unknown[]) => unknown).bind(target) : val;
      },
    }) as AudioContext & { destination: AudioNode };
  }

  // ==========================================
  // MODE ĐĨA BAY UFO (UFO FLAGSHIP SFX)
  // ==========================================

  /**
   * Tiếng vo ve UFO rền tần số thấp khi đĩa bay xuất hiện và hạ cánh
   */
  public playUfoHum(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(85, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 1.2);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 2.0);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(6, ctx.currentTime);
      lfoGain.gain.setValueAtTime(22, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(480, ctx.currentTime + 1.0);
      filter.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 2.0);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + 1.4);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      lfo.start();
      osc.start();
      lfo.stop(ctx.currentTime + 2.0);
      osc.stop(ctx.currentTime + 2.0);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Bắt đầu âm thanh loop tia hút UFO đồng bộ theo nhịp thở của tia
   */
  public startUfoBeamLoop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    if (this.activeBeamLoop) return;

    try {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, ctx.currentTime);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(2.0, ctx.currentTime);
      lfoGain.gain.setValueAtTime(35, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      lfo.start();
      osc.start();

      this.activeBeamLoop = { osc, lfo, filter, gain };
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Điều chỉnh độ sáng/nhịp thở của tia beam theo sự kiện co giãn phát ra từ mode UFO
   */
  public pulseUfoBeam(intensity: number): void {
    if (!this.ctx || !this.activeBeamLoop) return;
    try {
      const now = this.ctx.currentTime;
      const targetFreq = 480 + Math.min(1.0, Math.max(0, intensity)) * 520;
      this.activeBeamLoop.filter.frequency.cancelScheduledValues(now);
      this.activeBeamLoop.filter.frequency.linearRampToValueAtTime(targetFreq, now + 0.1);
    } catch {
      /* ignore */
    }
  }

  /**
   * Dừng âm thanh loop tia hút UFO với hiệu ứng fade out mượt mà không bị ngắt cái bụp
   */
  public stopUfoBeamLoop(fadeSeconds: number = 0.3): void {
    if (!this.ctx || !this.activeBeamLoop) return;
    try {
      const now = this.ctx.currentTime;
      const loop = this.activeBeamLoop;
      this.activeBeamLoop = null;

      loop.gain.gain.cancelScheduledValues(now);
      loop.gain.gain.setValueAtTime(loop.gain.gain.value, now);
      loop.gain.gain.exponentialRampToValueAtTime(0.001, now + fadeSeconds);

      setTimeout(() => {
        try {
          loop.osc.stop();
          loop.lfo.stop();
          loop.osc.disconnect();
          loop.lfo.disconnect();
        } catch {
          /* ignore */
        }
      }, fadeSeconds * 1000 + 40);
    } catch {
      this.activeBeamLoop = null;
    }
  }

  /**
   * Tiếng chùm tia tractor beam rít cao khi phản trọng lực kích hoạt
   */
  public playLaserBeam(): void {
    if (!this.canPlay('laser_beam', 100)) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.6);
      osc.frequency.linearRampToValueAtTime(740, ctx.currentTime + 2.2);

      lfo.type = 'triangle';
      lfo.frequency.setValueAtTime(12, ctx.currentTime);
      lfoGain.gain.setValueAtTime(45, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.16, ctx.currentTime + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      lfo.start();
      osc.start();
      lfo.stop(ctx.currentTime + 2.3);
      osc.stop(ctx.currentTime + 2.3);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Tiếng la hoảng hốt cute của đám đông khi UFO xuất hiện (nhiều biến thể pitch không chói tai)
   */
  public playPanicScream(pitchStep: number = 0): void {
    if (!this.canPlay('panic_scream', 60)) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;
    if (store.getState().config.reducedEffects) return;

    try {
      const variants = [
        { base: 680, target: 980, drop: 720 },
        { base: 750, target: 1120, drop: 840 },
        { base: 580, target: 890, drop: 640 },
      ];
      const v = variants[Math.abs(pitchStep) % variants.length] ?? { base: 680, target: 980, drop: 720 };
      const pitchFactor = Math.pow(1.05, pitchStep % 5);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      const t = ctx.currentTime;
      osc.frequency.setValueAtTime(v.base * pitchFactor, t);
      osc.frequency.exponentialRampToValueAtTime(v.target * pitchFactor, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(v.drop * pitchFactor, t + 0.2);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, t);
      filter.Q.setValueAtTime(1.5, t);

      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.2);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Tiếng buồng hút chân không nổ bụp khi nuốt người vào đĩa bay (âm sắc tăng dần vui tai)
   */
  public playPopVacuum(step: number = 0): void {
    if (!this.canPlay('pop_vacuum', 30)) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const pitchFactor = Math.pow(1.07, step % 8);
      const baseFreq = 380 * pitchFactor;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);

      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(1046.5 * pitchFactor, ctx.currentTime + 0.02);
      chime.frequency.exponentialRampToValueAtTime(1318.5 * pitchFactor, ctx.currentTime + 0.18);
      chimeGain.gain.setValueAtTime(0.11, ctx.currentTime + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(ctx.currentTime + 0.02);
      chime.stop(ctx.currentTime + 0.2);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Tiếng rơi chạm đất đàn hồi squish & bounce của đám đông và đồ vật
   */
  public playSquashBounce(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.09);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Tiếng UFO vút bay lên không trung biến mất
   */
  public playUfoFlyAway(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1450, ctx.currentTime + 0.55);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * Tiếng rơ-le xe đẩy trượt trên ray (tiếng cạch cạch cơ khí giòn giã)
   */
  public playClawMove(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Bỏ qua lỗi audio context trên một số trình duyệt khi chưa tương tác
    }
  }

  /**
   * Tiếng cáp thả càng lao xuống / kéo lên (tiếng rít gió whoosh cơ khí)
   */
  public playClawDrop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng gắp hụt (tiếng vụt hẫng hụt kiểu hoạt hình)
   */
  public playClawMiss(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320, ctx.currentTime + 0.08);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng kẹp trúng mục tiêu (tiếng va chạm kim loại đanh cạch/keng)
   */
  public playClawGrab(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      // 1. Tiếng va chạm kim loại đanh
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(650, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.09);

      gain1.gain.setValueAtTime(0.16, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.09);

      // 2. Âm thanh chuông báo trúng (ding ngắn)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.02);
      osc2.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);

      gain2.gain.setValueAtTime(0.12, ctx.currentTime + 0.02);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(ctx.currentTime + 0.02);
      osc2.stop(ctx.currentTime + 0.18);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng rơi vào phễu và trượt lách cách trong ống quà
   */
  public playPrizeDrop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const times = [0, 0.08, 0.16, 0.25];
      const freqs = [350, 480, 420, 600];

      times.forEach((t, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freqs[i] ?? 400, ctx.currentTime + t);

        gain.gain.setValueAtTime(0.12, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.06);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.06);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng capsule bung mở chúc mừng (Arcade Fanfare Ting!)
   */
  public playCapsuleOpen(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      // Hợp âm 4 nốt vui tươi: Đô (523Hz) -> Mi (659Hz) -> Sol (784Hz) -> Đô cao (1046Hz)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = ctx.currentTime + i * 0.07;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.35);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng còi cảnh báo sóng thần dễ thương kawaii (2 nốt vui nhộn boing-boing)
   */
  public playCuteSiren(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const pitches = [587.33, 880.0, 587.33, 880.0]; // Rê5 <-> La5
      pitches.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + idx * 0.16;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.05, t + 0.12);

        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng sóng cuộn trào ào ạt êm tai
   */
  public playWaveRush(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(380, ctx.currentTime + 0.6);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 1.4);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng bong bóng sủi tăm dưới nước (blup blup)
   */
  public playUnderwaterBubbles(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const pitches = [320, 480, 620, 520, 740];
      pitches.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.07);

        gain.gain.setValueAtTime(0.09, t);
        gain.gain.linearRampToValueAtTime(0.001, t + 0.07);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng bong bóng khí nổ bung giòn tan (Pop!)
   */
  public playBubblePop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(650, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1250, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch { /* ignore audio context error */ }
  }

  // ==========================================
  // MODE BỒ NÔNG (PELICAN MODE SFX)
  // ==========================================

  /**
   * Tiếng vỗ cánh bồ nông phành phạch trầm ấm
   */
  public playFlapWings(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng bồ nông sà xuống rít gió
   */
  public playSwoop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng ngoạm nuốt vào bọc mỏ (chomp gulp)
   */
  public playPelicanGulp(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.08);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng há to mỏ nhả người ra vui nhộn (pop spit)
   */
  public playPelicanSpit(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const notes = [440, 554, 659, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + idx * 0.05;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.2, t + 0.1);

        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      });
    } catch { /* ignore audio context error */ }
  }

  // ==========================================
  // MODE CỤ CHÓ AURA (AURA DOG MODE SFX)
  // ==========================================

  /**
   * Tiếng hào quang thần bí huyền diệu (tiếng chuông ngân thanh tịnh)
   */
  public playMysticAura(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const chords = [528, 660, 792, 1056];
      chords.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng gõ gậy xuống đất đanh giòn kèm tiếng ngân
   */
  public playStaffTap(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      // 1. Tiếng va chạm gỗ đanh
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(320, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);

      gain1.gain.setValueAtTime(0.24, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.08);

      // 2. Tiếng chuông ngọc ngân vang
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, ctx.currentTime); // Si5
      osc2.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.25);

      gain2.gain.setValueAtTime(0.15, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.4);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng vòng xoáy ánh sáng hút người vào bao tải
   */
  public playMagicVortex(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.55);

      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch { /* ignore audio context error */ }
  }

  // ==========================================
  // MODE BẤT NGỜ & FANFARE CHUNG (SURPRISE & FANFARE SFX)
  // ==========================================

  /**
   * Tiếng dạo đầu hồi hộp, tim đập và marimba dồn dập cho Mode Bất Ngờ
   */
  public playSuspenseTension(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      // Nhịp tim / marimba gõ dồn dập 8 nốt tăng dần tốc độ và cao độ
      const notes = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 659.25];
      let tOffset = 0;
      const initialGap = 0.22;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = ctx.currentTime + tOffset;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.08, startTime + 0.08);

        gain.gain.setValueAtTime(0.12 + idx * 0.015, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.1);

        // Khoảng cách nhịp dồn dập ngắn dần (tạo cảm giác hồi hộp dâng cao)
        tOffset += Math.max(0.08, initialGap * Math.pow(0.85, idx));
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng tick marimba sinh động khi vòng quay chế độ Bất Ngờ xoay qua từng biểu tượng
   */
  public playWheelTick(stepRatio: number = 0): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      osc.type = 'triangle';
      const freq = 440 + stepRatio * 260;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.045);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.045);
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng chuông reo hân hoan khi mode bất ngờ lộ diện hoặc khi hoàn tất bốc
   */
  public playFanfare(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      // Hợp âm Đô trưởng sáng bừng: Đô - Mi - Sol - Đô cao
      const chords = [523.25, 659.25, 783.99, 1046.5];
      chords.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.06;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.45);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * Tiếng bò kêu dễ thương của Bò Phi Công (Cow Pilot) trong Mode UFO
   */
  public playCowMoo(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    if (!this.canPlay('cow_moo', 120)) return;

    try {
      synthesizeCowMoo(ctx, ctx.destination);
    } catch {
      try {
        // Fallback procedural moo if dynamic import fails
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.linearRampToValueAtTime(155, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.85);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.85);
      } catch {
        /* ignore */
      }
    }
  }
}

export const soundEffects = new SoundEffectsManager();
