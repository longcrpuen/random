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
    osc2?: OscillatorNode;
    osc3?: OscillatorNode;
    lfo: OscillatorNode;
    filter: BiquadFilterNode;
    gain: GainNode;
    timer?: any;
  } | null = null;
  private proxiedCtx: (AudioContext & { destination: AudioNode }) | null = null;
  private cachedRawCtx: AudioContext | null = null;
  private boundCtxMethods: Map<string | symbol, (...args: unknown[]) => unknown> = new Map();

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

    // 4H-11: Proxy ctx.destination và cache proxiedCtx để đạt Zero-Allocation
    if (!this.proxiedCtx || this.cachedRawCtx !== this.ctx) {
      this.cachedRawCtx = this.ctx;
      this.boundCtxMethods.clear();
      this.proxiedCtx = new Proxy(this.ctx, {
        get: (target, prop) => {
          if (prop === 'destination') {
            return this.masterGain;
          }
          const val = Reflect.get(target, prop);
          if (typeof val === 'function') {
            let bound = this.boundCtxMethods.get(prop);
            if (!bound) {
              bound = (val as (...args: unknown[]) => unknown).bind(target);
              this.boundCtxMethods.set(prop, bound);
            }
            return bound;
          }
          return val;
        },
      }) as AudioContext & { destination: AudioNode };
    }

    return this.proxiedCtx;
  }

  // ==========================================
  // MODE ĐĨA BAY UFO (UFO FLAGSHIP SFX)
  // ==========================================

  /**
   * 4K-07: Âm thanh Tàu Bay UFO xuất hiện ngay từ lúc bắt đầu (2.0s duration)
   * - Tiếng Gió Lốc Khí Quyển (Wind Whoosh Bandpass Sweep)
   * - Tiếng Đĩa Bay Rick and Morty Doppler FM Saucer Warble (480Hz -> 240Hz, vibrato ~8Hz)
   * - Tiếng Đệm Phản Trọng Lực Trầm Ấm
   */
  public playUfoHum(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      // 1. Tiếng Gió Lốc Khí Quyển (Bandpass Sweep)
      const bufferSize = Math.floor(ctx.sampleRate * 2.0);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(260, now);
      windFilter.frequency.exponentialRampToValueAtTime(780, now + 0.8);
      windFilter.frequency.exponentialRampToValueAtTime(220, now + 2.0);
      windFilter.Q.setValueAtTime(2.5, now);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.001, now);
      windGain.gain.linearRampToValueAtTime(0.045, now + 0.5);
      windGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      whiteNoise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      whiteNoise.start(now);
      whiteNoise.stop(now + 2.0);

      // 2. Rick and Morty Doppler FM Saucer Warble (480Hz -> 240Hz)
      const cruiserOsc = ctx.createOscillator();
      const cruiserGain = ctx.createGain();
      const vibratoLfo = ctx.createOscillator();
      const vibratoDepth = ctx.createGain();

      cruiserOsc.type = 'sine';
      cruiserOsc.frequency.setValueAtTime(480, now);
      cruiserOsc.frequency.exponentialRampToValueAtTime(320, now + 0.9);
      cruiserOsc.frequency.exponentialRampToValueAtTime(240, now + 2.0);

      vibratoLfo.type = 'sine';
      vibratoLfo.frequency.setValueAtTime(8.0, now);
      vibratoDepth.gain.setValueAtTime(36, now);
      vibratoLfo.connect(vibratoDepth);
      vibratoDepth.connect(cruiserOsc.frequency);

      cruiserGain.gain.setValueAtTime(0.001, now);
      cruiserGain.gain.linearRampToValueAtTime(0.065, now + 0.3);
      cruiserGain.gain.setValueAtTime(0.055, now + 1.2);
      cruiserGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      cruiserOsc.connect(cruiserGain);
      cruiserGain.connect(ctx.destination);

      cruiserOsc.start(now);
      vibratoLfo.start(now);
      cruiserOsc.stop(now + 2.0);
      vibratoLfo.stop(now + 2.0);

      // 3. Đệm Phản Trọng Lực Trầm Ấm (Triangle 110Hz -> 140Hz)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(110, now);
      subOsc.frequency.linearRampToValueAtTime(140, now + 1.0);
      subOsc.frequency.linearRampToValueAtTime(95, now + 2.0);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.04, now + 0.4);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 2.0);
    } catch {
      /* ignore audio context error */
    }
  }

  /**
   * 4K-07: Âm thanh Khi UFO Bật Tia Hút — Cosmic Aurora & Lydian Crystal Choir (Huyền ảo, đẳng cấp)
   * 4 lớp âm thanh:
   * 1. Binaural Gravity Pad (Hợp âm 3 nốt Sine/Triangle: 174.6Hz F3 + 261.6Hz C4 + 329.6Hz E4 detune +1.8Hz)
   * 2. Aurora Filter Sweep (Quét mượt 380Hz - 1450Hz, chu kỳ 0.6Hz)
   * 3. Celestial Lydian Crystal Arpeggiator (Chuông Pha Lê C5-E5-G5-B5-D6-F#6 mỗi 160ms, gain = 0.045)
   */
  public startUfoBeamLoop(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    if (this.activeBeamLoop) {
      this.stopUfoBeamLoop(0.02);
    }

    try {
      const now = ctx.currentTime;
      const masterBeamGain = ctx.createGain();
      masterBeamGain.gain.setValueAtTime(0.001, now);
      masterBeamGain.gain.linearRampToValueAtTime(0.042, now + 0.35);

      // Lớp 2: Aurora Filter Sweep (380Hz - 1450Hz theo chu kỳ 0.6Hz)
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);
      filter.Q.setValueAtTime(2.0, now);

      const filterLfo = ctx.createOscillator();
      const filterLfoGain = ctx.createGain();
      filterLfo.type = 'sine';
      filterLfo.frequency.setValueAtTime(0.6, now); // 0.6Hz chu kỳ cực quang
      filterLfoGain.gain.setValueAtTime(480, now);
      filterLfo.connect(filterLfoGain);
      filterLfoGain.connect(filter.frequency);

      // Lớp 1: Binaural Gravity Pad (3 nốt 174.6Hz F3, 261.6Hz C4, 329.6Hz E4)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc3.type = 'sine';
      osc1.frequency.setValueAtTime(174.6, now);
      osc2.frequency.setValueAtTime(261.6, now);
      osc3.frequency.setValueAtTime(329.6 + 1.8, now); // detune +1.8Hz

      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);
      filter.connect(masterBeamGain);
      masterBeamGain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      filterLfo.start(now);

      // Lớp 3: Celestial Lydian Crystal Arpeggiator (C5, E5, G5, B5, D6, F#6)
      const lydianScale = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98];
      let arpIndex = 0;
      const arpTimer = setInterval(() => {
        if (!this.activeBeamLoop) {
          clearInterval(arpTimer);
          return;
        }
        try {
          const t0 = ctx.currentTime;
          const oscArp = ctx.createOscillator();
          const gainArp = ctx.createGain();
          oscArp.type = 'sine';
          const freq = lydianScale[arpIndex % lydianScale.length]!;
          arpIndex++;
          oscArp.frequency.setValueAtTime(freq, t0);
          oscArp.frequency.exponentialRampToValueAtTime(freq * 1.015, t0 + 0.18);

          gainArp.gain.setValueAtTime(0.001, t0);
          gainArp.gain.linearRampToValueAtTime(0.045, t0 + 0.02);
          gainArp.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);

          oscArp.connect(gainArp);
          gainArp.connect(ctx.destination);
          oscArp.start(t0);
          oscArp.stop(t0 + 0.19);
        } catch {
          /* ignore */
        }
      }, 160);

      this.activeBeamLoop = {
        osc: osc1,
        osc2,
        osc3,
        lfo: filterLfo,
        filter,
        gain: masterBeamGain,
        timer: arpTimer,
      };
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
      const targetFreq = 1200 + Math.min(1.0, Math.max(0, intensity)) * 800;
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

      if (loop.timer) {
        clearInterval(loop.timer);
      }

      loop.gain.gain.cancelScheduledValues(now);
      loop.gain.gain.setValueAtTime(loop.gain.gain.value, now);
      loop.gain.gain.exponentialRampToValueAtTime(0.001, now + fadeSeconds);

      setTimeout(() => {
        try {
          loop.osc.stop();
          loop.osc2?.stop();
          loop.osc3?.stop();
          loop.lfo.stop();
          loop.osc.disconnect();
          loop.osc2?.disconnect();
          loop.osc3?.disconnect();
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
   * 4K-07: Tiếng chuông lượng tử nhẹ nhàng khi phản trọng lực kích hoạt (Lydian Crystal Bell Pings)
   * Chuỗi 4 nốt chuông pha lê thang âm Lydian ngân vang với gain = 0.045
   */
  public playLaserBeam(): void {
    if (!this.canPlay('laser_beam', 100)) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + idx * 0.11;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.02, t0 + 0.12);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.045, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + 0.125);
      });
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
      const now = ctx.currentTime;
      const pitchFactor = Math.pow(1.07, step % 8);
      const baseFreq = 440 * pitchFactor;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.4, now + 0.14);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);

      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(1056 * pitchFactor, now + 0.02);
      chime.frequency.exponentialRampToValueAtTime(1320 * pitchFactor, now + 0.18);
      chimeGain.gain.setValueAtTime(0.10, now + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now + 0.02);
      chime.stop(now + 0.2);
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
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(396, now);
      osc.frequency.exponentialRampToValueAtTime(1584, now + 0.55);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(594, now);
      osc2.frequency.exponentialRampToValueAtTime(2112, now + 0.55);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.55);
      osc2.stop(now + 0.55);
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
   * 4N-06: Tiếng kẹp trúng mục tiêu êm ấm (Warm Soft Pluck: G4 392Hz -> C5 523.25Hz qua bộ lọc Lowpass 880Hz, gain 0.06)
   */
  public playClawGrip(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const notes = [392.0, 523.25];
      notes.forEach((freq, idx) => {
        const t0 = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(880, t0);
        filter.Q.setValueAtTime(0.7, t0);

        // Gain cực êm (0.06), attack mềm 18ms không bao giờ gây chói tai:
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.06, t0 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + 0.26);
      });
    } catch { /* ignore audio context error */ }
  }

  public playClawGrab(): void {
    this.playClawGrip();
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

        gain.gain.setValueAtTime(0.08, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.06);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.06);
      });
    } catch { /* ignore audio context error */ }
  }

  /**
   * 4N-06: Hợp âm arpeggio ấm áp quãng trung (C4 - E4 - G4 - C5: 261.6Hz -> 523.25Hz, Lowpass 920Hz, gain 0.058)
   */
  public playClawWin(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const warmChord = [261.63, 329.63, 392.0, 523.25];
      warmChord.forEach((freq, idx) => {
        const t0 = now + idx * 0.07;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, t0);
        filter.Q.setValueAtTime(0.7, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.058, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    } catch { /* ignore audio context error */ }
  }

  public playCapsuleOpen(): void {
    this.playClawWin();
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
      // Hợp âm trầm ấm, êm dịu: Sol - La - Đô - Mi
      const chords = [392.0, 440.0, 523.25, 659.25];
      chords.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.06;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, t);
        filter.Q.setValueAtTime(0.7, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.40);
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

  /**
   * 4M-01: Hiệu ứng âm thanh Quả Rắm Hoạt Hình Sấm Sét của Bồ Nông (Comical Cartoon Fart Blast)
   */
  public playCartoonFartBlast(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.55);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(22, now);
      lfoGain.gain.setValueAtTime(28, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      gain.gain.setValueAtTime(0.16, now + 0.38);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.64);
      lfo.stop(now + 0.64);
    } catch {
      /* ignore audio error in headless */
    }
  }

  /**
   * 4R-04 & 4Q-04: Âm thanh Quả Rắm Hồng Hoa Anh Đào & Ký Hiệu Toán Học (Độc quyền Chế độ TOKT ở Mode Bồ Nông)
   * - Kết hợp tiếng rắm trầm hài hước với chuỗi Chuông Pha Lê Lấp Lánh (Magical Sakura Sparkle Chime),
   *   đi qua getAudioContext() để tuân thủ 100% config.soundOn, config.soundVolume và Master Limiter!
   */
  public playPelicanToktPinkMathFartSfx(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    // Lớp 1: Tiếng rắm hoạt hình trầm ấm nền:
    this.playCartoonFartBlast();

    // Lớp 2: Chuỗi 5 nốt Chuông Hoa Anh Đào & Toán Học lấp lánh (C5 - E5 - G5 - B5 - E6):
    const now = ctx.currentTime;
    try {
      const sparkleNotes = [523.25, 659.25, 783.99, 987.77, 1318.51];
      sparkleNotes.forEach((freq, idx) => {
        const t0 = now + 0.04 + idx * 0.065;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.36);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    } catch {
      /* ignore audio error in headless */
    }
  }

  /**
   * 4Q-03: Âm thanh Độc Quyền khi Cụ Chó Đắc Đạo bắt thêm từng người (Kung Fu Panda / Master Oogway Vibe)
   * - Không dùng chung tiếng claw_grip với các mode khác!
   * - Mỗi lần bắt thêm người thứ `stepIndex` (0, 1, 2...), nốt nhạc sẽ leo lên 1 bậc trong Thang Âm Ngũ Cung Tiên Cảnh
   *   (C4 -> D4 -> E4 -> G4 -> A4 -> C5 -> D5 -> E5 -> G5 -> A5), kết hợp 3 lớp âm thanh:
   *   1. Tiếng Chuông Ngọc Bích / Bát Hát Tây Tạng ngân sâu (Jade Singing Bowl)
   *   2. Tiếng Gảy Đàn Cổ Tranh / Tỳ Bà (Celestial Guzheng Pluck + Grace Note trượt nhẹ)
   *   3. Tiếng Sáo Trúc & Gió Linh Khí Hoa Đào (Mystic Bamboo Xiao Shimmer)
   */
  public playOogwayMysticPick(stepIndex = 0, _totalSteps = 1): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      // Thang âm Ngũ Cung Cung Đình Phương Đông (Major Pentatonic Scale: C - D - E - G - A):
      const pentatonicScaleHz = [
        261.63, // C4 (Người thứ 1)
        293.66, // D4 (Người thứ 2)
        329.63, // E4 (Người thứ 3)
        392.00, // G4 (Người thứ 4)
        440.00, // A4 (Người thứ 5)
        523.25, // C5 (Người thứ 6)
        587.33, // D5 (Người thứ 7)
        659.25, // E5 (Người thứ 8)
        783.99, // G5 (Người thứ 9)
        880.00, // A5 (Người thứ 10+)
      ];

      const idx = Math.max(0, Math.floor(stepIndex)) % pentatonicScaleHz.length;
      const rootFreq = pentatonicScaleHz[idx]!;
      const fifthFreq = rootFreq * 1.498; // Quãng 5 hoàn hảo tạo độ mở không gian tiên cảnh

      // --- LỚP 1: TIẾNG GẢY ĐÀN CỔ TRANH (GUZHENG PLUCK CÓ NỐT LƯỚT GRACE NOTE ĐẶC TRƯNG KUNG FU PANDA) ---
      const pluckOsc = ctx.createOscillator();
      const pluckFilter = ctx.createBiquadFilter();
      const pluckGain = ctx.createGain();

      pluckOsc.type = 'triangle';
      // Kỹ thuật "Véo dây" (Pitch Bend nhẹ từ dưới lên nốt chính trong 35ms đầu của đàn Cổ Tranh):
      pluckOsc.frequency.setValueAtTime(rootFreq * 0.94, now);
      pluckOsc.frequency.exponentialRampToValueAtTime(rootFreq, now + 0.035);

      pluckFilter.type = 'lowpass';
      pluckFilter.frequency.setValueAtTime(1650, now);
      pluckFilter.frequency.exponentialRampToValueAtTime(520, now + 0.48);

      pluckGain.gain.setValueAtTime(0.001, now);
      pluckGain.gain.linearRampToValueAtTime(0.085, now + 0.015);
      pluckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      pluckOsc.connect(pluckFilter);
      pluckFilter.connect(pluckGain);
      pluckGain.connect(ctx.destination);

      pluckOsc.start(now);
      pluckOsc.stop(now + 0.58);

      // --- LỚP 2: CHUÔNG NGỌC BÍCH & HỌA ÂM QUÃNG 5 NGÂN VANG (JADE TEMPLE BELL RESONANCE) ---
      const bellOsc = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(fifthFreq, now + 0.03);

      bellGain.gain.setValueAtTime(0.001, now + 0.03);
      bellGain.gain.linearRampToValueAtTime(0.052, now + 0.06);
      bellGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);

      bellOsc.connect(bellGain);
      bellGain.connect(ctx.destination);

      bellOsc.start(now + 0.03);
      bellOsc.stop(now + 0.95);

      // --- LỚP 3: HƠI SÁO TRÚC & LINH KHÍ HOA ĐÀO HUYỀN ẢO (BAMBOO FLUTE CHI SHIMMER) ---
      const fluteOsc = ctx.createOscillator();
      const vibratoLfo = ctx.createOscillator();
      const vibratoGain = ctx.createGain();
      const fluteFilter = ctx.createBiquadFilter();
      const fluteGain = ctx.createGain();

      fluteOsc.type = 'sine';
      fluteOsc.frequency.setValueAtTime(rootFreq * 2.0, now + 0.05); // Quãng 8 trên trong trẻo

      // Rung hơi sáo trúc 5.5Hz:
      vibratoLfo.type = 'sine';
      vibratoLfo.frequency.setValueAtTime(5.5, now + 0.05);
      vibratoGain.gain.setValueAtTime(6.5, now + 0.05);
      vibratoLfo.connect(vibratoGain);
      vibratoGain.connect(fluteOsc.frequency);

      fluteFilter.type = 'lowpass';
      fluteFilter.frequency.setValueAtTime(1100, now + 0.05);

      fluteGain.gain.setValueAtTime(0.001, now + 0.05);
      fluteGain.gain.linearRampToValueAtTime(0.036, now + 0.16);
      fluteGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.78);

      fluteOsc.connect(fluteFilter);
      fluteFilter.connect(fluteGain);
      fluteGain.connect(ctx.destination);

      fluteOsc.start(now + 0.05);
      vibratoLfo.start(now + 0.05);
      fluteOsc.stop(now + 0.80);
      vibratoLfo.stop(now + 0.80);
    } catch {
      /* ignore audio error in headless */
    }
  }

  /**
   * Âm thanh Đại Hợp Xướng Chuông Ngọc & Cổ Tranh khi cả đội hình cùng Cụ Chó bay vút lên trời ở Pha 4:
   */
  public playOogwayAscensionChord(): void {
    const chordNotes = [261.63, 329.63, 392.00, 440.00, 523.25]; // C4 - E4 - G4 - A4 - C5 (Hợp âm Oogway Ascends!)
    chordNotes.forEach((_, idx) => {
      setTimeout(() => {
        this.playOogwayMysticPick(idx, chordNotes.length);
      }, idx * 85);
    });
  }

  /**
   * 4X-03: Âm thanh Sấm Sét Hư Không "Soẹt! Soẹt!" & Đóng Sập Cổng Không Gian ở Outro Mode Gắp Thú
   */
  public playVoidPortalCollapseLightningSfx(): void {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 3 Nhịp tia sét "Soẹt - Soẹt - Rầm" (Electric Arc Slash + Sub-Bass Rift Slam):
      const slashOffsets = [0.0, 0.22, 0.46];
      slashOffsets.forEach((offset, idx) => {
        const t0 = now + offset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx === 2 ? 'triangle' : 'sawtooth';
        const startFreq = idx === 2 ? 320 : 980 + idx * 240;
        const endFreq = idx === 2 ? 58 : 180;
        osc.frequency.setValueAtTime(startFreq, t0);
        osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + 0.19);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(idx === 2 ? 280 : 1250, t0);
        filter.Q.setValueAtTime(1.8, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.075, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.21);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + 0.22);
      });
    } catch {
      /* ignore audio error in headless */
    }
  }
}

export const soundEffects = new SoundEffectsManager();
