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
    timer?: ReturnType<typeof setInterval>;
  } | null = null;
  private proxiedCtx: (AudioContext & { destination: AudioNode }) | null = null;
  private cachedRawCtx: AudioContext | null = null;
  private boundCtxMethods: Map<string | symbol, (...args: unknown[]) => unknown> = new Map();
  private sharedWhiteNoiseBuffer: AudioBuffer | null = null;
  private sharedPinkNoiseBuffer: AudioBuffer | null = null;

  /**
   * 5C-05: Tái sử dụng AudioBuffer noise đệm sẵn (dài 2.5s),
   * loại bỏ hoàn toàn vòng lặp Math.random() 72,000 lần mỗi lần gọi SFX
   */
  public getOrCreateNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' = 'white', duration = 2.5): AudioBuffer {
    if (type === 'pink') {
      if (this.sharedPinkNoiseBuffer) return this.sharedPinkNoiseBuffer;
      const sampleRate = ctx.sampleRate || 44100;
      const frameCount = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      this.sharedPinkNoiseBuffer = buffer;
      return buffer;
    }

    if (this.sharedWhiteNoiseBuffer) return this.sharedWhiteNoiseBuffer;
    const sampleRate = ctx.sampleRate || 44100;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.sharedWhiteNoiseBuffer = buffer;
    return buffer;
  }

  public getSharedNoiseBuffer(type: 'white' | 'pink' = 'white', duration = 2.5): AudioBuffer | null {
    const ctx = this.getAudioContext();
    if (!ctx) return null;
    return this.getOrCreateNoiseBuffer(ctx, type, duration);
  }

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
      // 1. Tiếng Gió Lốc Khí Quyển (Bandpass Sweep) - 5C-05: Tái sử dụng sharedNoiseBuffer
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');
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

  /**
   * 4Y-09: SFX Cơn Bão Hoa / Lá 4 Mùa Bay Lướt Qua Màn Hình ở Mode Cụ Chó (Intro & Outro)
   * - Kết hợp tiếng gió lụa Bandpass Noise mượt mà + Chuỗi chuông gió & lá xào xạc ngũ cung!
   */
  public playSakuraFoliageWindSweepSfx(isOutro = false): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const duration = isOutro ? 1.25 : 1.85;

      // 1. Tái sử dụng sharedNoiseBuffer cho tiếng gió lụa (5C-05 Zero Allocation):
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.Q.setValueAtTime(1.6, now);
      windFilter.frequency.setValueAtTime(260, now);
      windFilter.frequency.exponentialRampToValueAtTime(880, now + duration * 0.45);
      windFilter.frequency.exponentialRampToValueAtTime(310, now + duration);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.001, now);
      windGain.gain.linearRampToValueAtTime(0.065, now + duration * 0.35);
      windGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noiseSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      noiseSrc.start(now);
      noiseSrc.stop(now + duration);

      // 2. Tiếng lá/cánh hoa xào xạc kèm chuông gió tiên cảnh (Celestial Breeze Chimes):
      const chimeFreqs = isOutro
        ? [659.25, 783.99, 987.77, 1174.66, 1318.51]
        : [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

      chimeFreqs.forEach((freq, idx) => {
        const t0 = now + 0.08 + idx * (isOutro ? 0.14 : 0.18);
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.032, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.42);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    } catch {
      // ignore audio error in headless or unsupported
    }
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
   * [4Z-11]: ÂM THANH BỒ NÔNG CHẤN ĐỘNG KHÔNG GIAN ANIME ONE PIECE (Gura Gura / Haki Shockwave SFX)
   * Lấy cảm hứng từ âm thanh nứt vỡ không gian của Râu Trắng & Haki Bá Vương trong One Piece:
   * 1. Giai đoạn 1 (0ms - 85ms): Hút Chân Không Haki (1400Hz -> 110Hz Bandpass Q=8 + micro-silence)
   * 2. Giai đoạn 2 (85ms - 520ms): Nứt Kính Không Gian (Noise + 290Hz/415Hz Ring Mod) & Haki Sub-Drop (135Hz -> 26Hz Sine/Tri + WaveShaper saturator)
   * 3. Giai đoạn 3 (140ms - 950ms): Sóng Xung Kích 22Hz LFO Wobble Tremolo ("WUB-WUB-WUB-BRRRR!") & nốt vút đuôi ("PẸT!" 160Hz -> 420Hz)
   */
  public playPelicanOnePieceShockwaveFart(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      // Helper tạo đường cong bão hòa mềm (Soft Distortion Curve) cho WaveShaper
      const makeDistortionCurve = (amount: number = 20) => {
        const k = amount;
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < n_samples; ++i) {
          const x = (i * 2) / n_samples - 1;
          curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
        }
        return curve;
      };

      // --- GIAI ĐOẠN 1: HÚT CHÂN KHÔNG HAKI (0ms - 85ms) ---
      const vacuumOsc = ctx.createOscillator();
      const vacuumFilter = ctx.createBiquadFilter();
      const vacuumGain = ctx.createGain();

      vacuumOsc.type = 'sawtooth';
      vacuumOsc.frequency.setValueAtTime(1400, now);
      vacuumOsc.frequency.exponentialRampToValueAtTime(110, now + 0.075);

      vacuumFilter.type = 'bandpass';
      vacuumFilter.Q.setValueAtTime(8, now);
      vacuumFilter.frequency.setValueAtTime(1400, now);
      vacuumFilter.frequency.exponentialRampToValueAtTime(110, now + 0.075);

      vacuumGain.gain.setValueAtTime(0.001, now);
      vacuumGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      // Micro-silence: cắt dứt điểm trước cú nổ
      vacuumGain.gain.setValueAtTime(0.001, now + 0.075);

      vacuumOsc.connect(vacuumFilter);
      vacuumFilter.connect(vacuumGain);
      vacuumGain.connect(ctx.destination);

      vacuumOsc.start(now);
      vacuumOsc.stop(now + 0.08);

      // --- GIAI ĐOẠN 2: CÚ NỨT KHÔNG GIAN & SUB-BASS DROP (85ms - 520ms) ---
      // LỚP 1: CÚ NỔ ÁP SUẤT
      const tExplode = now + 0.085;

      // 2A. Lớp Nứt Kính Không Gian (Spatial Crack Transient)
      // 5C-05: Tái sử dụng sharedNoiseBuffer
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = 'highpass';
      crackFilter.frequency.setValueAtTime(1800, tExplode);

      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.22, tExplode);
      crackGain.gain.exponentialRampToValueAtTime(0.001, tExplode + 0.045);

      noiseSource.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(ctx.destination);
      noiseSource.start(tExplode);

      // Ring Modulation (290Hz & 415Hz) tạo tiếng rắc kim loại không gian nứt toạc
      const ringOsc1 = ctx.createOscillator();
      const ringOsc2 = ctx.createOscillator();
      const ringGain = ctx.createGain();
      const ringMasterGain = ctx.createGain();

      ringOsc1.type = 'square';
      ringOsc1.frequency.setValueAtTime(290, tExplode);
      ringOsc2.type = 'square';
      ringOsc2.frequency.setValueAtTime(415, tExplode);

      ringGain.gain.setValueAtTime(1.0, tExplode);
      ringMasterGain.gain.setValueAtTime(0.09, tExplode);
      ringMasterGain.gain.exponentialRampToValueAtTime(0.001, tExplode + 0.07);

      ringOsc1.connect(ringGain.gain);
      ringOsc2.connect(ringGain);
      ringGain.connect(ringMasterGain);
      ringMasterGain.connect(ctx.destination);

      ringOsc1.start(tExplode);
      ringOsc2.start(tExplode);
      ringOsc1.stop(tExplode + 0.075);
      ringOsc2.stop(tExplode + 0.075);

      // 2B. Lớp Sub-Bass Drop Chấn Động (135Hz -> 26Hz) qua WaveShaper
      const subOsc1 = ctx.createOscillator();
      const subOsc2 = ctx.createOscillator();
      const subShaper = ctx.createWaveShaper();
      const subGain = ctx.createGain();

      subOsc1.type = 'sine';
      subOsc1.frequency.setValueAtTime(135, tExplode);
      subOsc1.frequency.exponentialRampToValueAtTime(26, tExplode + 0.42);

      subOsc2.type = 'triangle';
      subOsc2.frequency.setValueAtTime(135, tExplode);
      subOsc2.frequency.exponentialRampToValueAtTime(26, tExplode + 0.42);

      subShaper.curve = makeDistortionCurve(18);
      subShaper.oversample = '2x';

      subGain.gain.setValueAtTime(0.001, tExplode);
      subGain.gain.linearRampToValueAtTime(0.26, tExplode + 0.015);
      subGain.gain.exponentialRampToValueAtTime(0.001, tExplode + 0.435);

      subOsc1.connect(subShaper);
      subOsc2.connect(subShaper);
      subShaper.connect(subGain);
      subGain.connect(ctx.destination);

      subOsc1.start(tExplode);
      subOsc2.start(tExplode);
      subOsc1.stop(tExplode + 0.44);
      subOsc2.stop(tExplode + 0.44);

      // --- GIAI ĐOẠN 3: SÓNG XUNG KÍCH 22Hz LFO WOBBLE TREMOLO & ĐUÔI HÀI HƯỚC (140ms - 950ms) ---
      // LỚP 2 & 3: SÓNG KÉP RUNG MÔI KÈN ĐỒNG
      const tWobble = now + 0.14;
      const saw1 = ctx.createOscillator();
      const saw2 = ctx.createOscillator();
      const lfoWobble = ctx.createOscillator();
      const flutterLfo = lfoWobble;
      const lfoGain = ctx.createGain();
      const wobbleFilter = ctx.createBiquadFilter();
      const formantFilter = wobbleFilter;
      void flutterLfo;
      void formantFilter;
      const wobbleGain = ctx.createGain();

      saw1.type = 'sawtooth';
      saw1.frequency.setValueAtTime(78, tWobble);
      saw1.frequency.exponentialRampToValueAtTime(32, now + 0.82);

      saw2.type = 'sawtooth';
      saw2.frequency.setValueAtTime(81.5, tWobble); // lệch 3.5Hz tạo phách hòa âm dày
      saw2.frequency.exponentialRampToValueAtTime(33.5, now + 0.82);

      // LFO 22Hz Wobble Tremolo tạo sóng xung kích lan tỏa One Piece
      lfoWobble.type = 'sine';
      lfoWobble.frequency.setValueAtTime(22, tWobble);
      lfoWobble.frequency.linearRampToValueAtTime(16, now + 0.82);

      lfoGain.gain.setValueAtTime(28, tWobble);
      lfoGain.gain.linearRampToValueAtTime(12, now + 0.82);

      lfoWobble.connect(lfoGain);
      lfoGain.connect(saw1.frequency);
      lfoGain.connect(saw2.frequency);

      wobbleFilter.type = 'lowpass';
      wobbleFilter.Q.setValueAtTime(4.2, tWobble);
      wobbleFilter.frequency.setValueAtTime(540, tWobble);
      wobbleFilter.frequency.exponentialRampToValueAtTime(140, now + 0.82);

      wobbleGain.gain.setValueAtTime(0.001, tWobble);
      wobbleGain.gain.linearRampToValueAtTime(0.19, tWobble + 0.04);
      wobbleGain.gain.setValueAtTime(0.16, now + 0.65);
      wobbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.84);

      saw1.connect(wobbleFilter);
      saw2.connect(wobbleFilter);
      wobbleFilter.connect(wobbleGain);
      wobbleGain.connect(ctx.destination);

      saw1.start(tWobble);
      saw2.start(tWobble);
      lfoWobble.start(tWobble);
      saw1.stop(now + 0.85);
      saw2.stop(now + 0.85);
      lfoWobble.stop(now + 0.85);

      // LỚP 4: TIẾNG "PẸT!" NHỎ DUYÊN DÁNG
      // Đuôi "PẸT!" vút cao hài hước ở 820ms - 950ms
      const tTail = now + 0.82;
      const tailOsc = ctx.createOscillator();
      const tailGain = ctx.createGain();

      tailOsc.type = 'triangle';
      tailOsc.frequency.setValueAtTime(160, tTail);
      tailOsc.frequency.exponentialRampToValueAtTime(420, tTail + 0.12);

      tailGain.gain.setValueAtTime(0.001, tTail);
      tailGain.gain.linearRampToValueAtTime(0.075, tTail + 0.02);
      tailGain.gain.exponentialRampToValueAtTime(0.001, tTail + 0.13);

      tailOsc.connect(tailGain);
      tailGain.connect(ctx.destination);
      tailOsc.start(tTail);
      tailOsc.stop(tTail + 0.135);
    } catch {
      /* ignore audio error in headless */
    }
  }

  /**
   * 4Y-10 & 4Z-11: SFX ĐÁNH RẮM BỒ NÔNG (Định tuyến tới One Piece Spatial Shockwave SFX)
   */
  public playCartoonFartBlast(): void {
    this.playPelicanOnePieceShockwaveFart();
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

  /**
   * 5A-03: Kích hoạt khi Cổng Chính The Void nứt toạc và bung mở
   * - Pha 1: Hút Hư Vô Điểm Kỳ Dị (0ms – 180ms — Cosmic Singularity Implosion): 1600Hz -> 32Hz Bandpass Q=10 + Ring Modulator 210Hz * 340Hz.
   * - Khoảng lặng tuyệt đối 25ms (180ms – 205ms — Anime Void Silence Gap).
   * - Pha 2: Cú Nổ Ngân Hà & Nứt Toạc Chiều Không Gian (205ms – 780ms — GALAXY IMPACT Dimensional Shatter):
   *          Sub-Bass 150Hz -> 22Hz qua WaveShaper (tanh drive 3.8x) + 3 xung WhiteNoise lệch 0/35/75ms qua Highpass 2200Hz & Peaking 4500Hz + 3 nốt chuông FM (195Hz, 293Hz, 412Hz).
   * - Pha 3: Dư Chấn Hư Vô & Sấm Chớp Đen (350ms – 1500ms — The Void Drone & Dark Lightning):
   *          Dark Cosmic Pad 55Hz, 82.4Hz, 116.5Hz qua Lowpass điều biến bởi LFO 18Hz (Spatial Tremor Wobble) + sấm chớp 3200Hz -> 400Hz.
   */
  public playVoidGalaxyImpactPortalOpen(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      const makeTanhDistortionCurve = (drive: number = 3.8) => {
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        for (let i = 0; i < n_samples; ++i) {
          const x = (i * 2) / n_samples - 1;
          curve[i] = Math.tanh(x * drive);
        }
        return curve;
      };

      // --- PHA 1: HÚT HƯ VÔ ĐIỂM KỲ DỊ (0ms - 180ms) ---
      const vacuumOsc = ctx.createOscillator();
      const vacuumFilter = ctx.createBiquadFilter();
      const vacuumGain = ctx.createGain();

      vacuumOsc.type = 'sawtooth';
      vacuumOsc.frequency.setValueAtTime(1600, now);
      vacuumOsc.frequency.exponentialRampToValueAtTime(32, now + 0.18);

      vacuumFilter.type = 'bandpass';
      vacuumFilter.Q.setValueAtTime(10, now);
      vacuumFilter.frequency.setValueAtTime(1600, now);
      vacuumFilter.frequency.exponentialRampToValueAtTime(32, now + 0.18);

      vacuumGain.gain.setValueAtTime(0.001, now);
      vacuumGain.gain.linearRampToValueAtTime(0.18, now + 0.14);
      vacuumGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      // Ring Modulator (210Hz * 340Hz)
      const ringOsc = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ringOsc.type = 'sine';
      ringOsc.frequency.setValueAtTime(210, now);
      ringOsc.frequency.linearRampToValueAtTime(340, now + 0.18);
      ringGain.gain.setValueAtTime(0.5, now);

      ringOsc.connect(ringGain.gain);
      vacuumOsc.connect(ringGain);
      ringGain.connect(vacuumFilter);
      vacuumFilter.connect(vacuumGain);
      vacuumGain.connect(ctx.destination);

      ringOsc.start(now);
      ringOsc.stop(now + 0.18);
      vacuumOsc.start(now);
      vacuumOsc.stop(now + 0.18);

      // Khoảng lặng 25ms: 180ms - 205ms (không phát âm)

      // --- PHA 2: CÚ NỔ NGÂN HÀ & NỨT TOẠC CHIỀU KHÔNG GIAN (205ms - 780ms) ---
      const tExplode = now + 0.205;

      // 2A. Sub-Bass Hủy Diệt (150Hz -> 22Hz qua WaveShaper tanh 3.8x)
      const subOsc1 = ctx.createOscillator();
      const subOsc2 = ctx.createOscillator();
      const subShaper = ctx.createWaveShaper();
      const subFilter = ctx.createBiquadFilter();
      const subGain = ctx.createGain();

      subOsc1.type = 'sine';
      subOsc1.frequency.setValueAtTime(150, tExplode);
      subOsc1.frequency.exponentialRampToValueAtTime(22, tExplode + 0.55);

      subOsc2.type = 'triangle';
      subOsc2.frequency.setValueAtTime(140, tExplode);
      subOsc2.frequency.exponentialRampToValueAtTime(22, tExplode + 0.55);

      subShaper.curve = makeTanhDistortionCurve(3.8);
      subShaper.oversample = '2x';

      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(220, tExplode);
      subFilter.frequency.exponentialRampToValueAtTime(45, tExplode + 0.55);

      subGain.gain.setValueAtTime(0.001, tExplode);
      subGain.gain.linearRampToValueAtTime(0.35, tExplode + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.0001, tExplode + 0.575);

      subOsc1.connect(subShaper);
      subOsc2.connect(subShaper);
      subShaper.connect(subFilter);
      subFilter.connect(subGain);
      subGain.connect(ctx.destination);

      subOsc1.start(tExplode);
      subOsc1.stop(tExplode + 0.58);
      subOsc2.start(tExplode);
      subOsc2.stop(tExplode + 0.58);

      // 2B. Tiếng Kính Chiều Không Gian Vỡ Vụn (3 xung WhiteNoise + 3 nốt chuông FM)
      const noiseOffsets = [0.0, 0.035, 0.075];
      noiseOffsets.forEach((noff) => {
        const tNoise = tExplode + noff;
        // 5C-05: Tái sử dụng sharedNoiseBuffer
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2200, tNoise);

        const peak = ctx.createBiquadFilter();
        peak.type = 'peaking';
        peak.frequency.setValueAtTime(4500, tNoise);
        peak.Q.setValueAtTime(3.5, tNoise);
        peak.gain.setValueAtTime(8, tNoise);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, tNoise);
        nGain.gain.linearRampToValueAtTime(0.12, tNoise + 0.008);
        nGain.gain.exponentialRampToValueAtTime(0.0001, tNoise + 0.11);

        noiseSrc.connect(hp);
        hp.connect(peak);
        peak.connect(nGain);
        nGain.connect(ctx.destination);

        noiseSrc.start(tNoise);
        noiseSrc.stop(tNoise + 0.12);
      });

      // 3 nốt chuông kim loại FM (195Hz, 293Hz, 412Hz)
      const fmPitches = [195, 293, 412];
      fmPitches.forEach((freq, idx) => {
        const tChime = tExplode + idx * 0.025;
        const carrier = ctx.createOscillator();
        const modulator = ctx.createOscillator();
        const modGain = ctx.createGain();
        const chimeGain = ctx.createGain();

        carrier.type = 'sine';
        carrier.frequency.setValueAtTime(freq, tChime);
        carrier.frequency.exponentialRampToValueAtTime(freq * 0.94, tChime + 0.35);

        modulator.type = 'sawtooth';
        modulator.frequency.setValueAtTime(freq * 1.414, tChime);
        modGain.gain.setValueAtTime(freq * 0.8, tChime);
        modGain.gain.exponentialRampToValueAtTime(0.1, tChime + 0.3);

        chimeGain.gain.setValueAtTime(0.001, tChime);
        chimeGain.gain.linearRampToValueAtTime(0.08, tChime + 0.015);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, tChime + 0.35);

        modulator.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(chimeGain);
        chimeGain.connect(ctx.destination);

        modulator.start(tChime);
        modulator.stop(tChime + 0.35);
        carrier.start(tChime);
        carrier.stop(tChime + 0.35);
      });

      // --- PHA 3: DƯ CHẤN HƯ VÔ & SẤM CHỚP ĐEN (350ms - 1500ms) ---
      const tPad = now + 0.35;
      const padDuration = 1.15;

      const padFreqs = [55, 82.4, 116.5];
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(18, tPad);
      lfoGain.gain.setValueAtTime(45, tPad);

      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(160, tPad);
      padFilter.Q.setValueAtTime(3.5, tPad);
      lfo.connect(lfoGain);
      lfoGain.connect(padFilter.frequency);

      const padMasterGain = ctx.createGain();
      padMasterGain.gain.setValueAtTime(0.001, tPad);
      padMasterGain.gain.linearRampToValueAtTime(0.15, tPad + 0.1);
      padMasterGain.gain.exponentialRampToValueAtTime(0.0001, tPad + padDuration);

      padFilter.connect(padMasterGain);
      padMasterGain.connect(ctx.destination);

      lfo.start(tPad);
      lfo.stop(tPad + padDuration);

      padFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq + (idx - 1) * 0.75, tPad);
        osc.connect(padFilter);
        osc.start(tPad);
        osc.stop(tPad + padDuration);
      });

      const zapTimes = [tPad + 0.12, tPad + 0.42, tPad + 0.75];
      zapTimes.forEach((tzap) => {
        const zapOsc = ctx.createOscillator();
        const zapGain = ctx.createGain();
        zapOsc.type = 'sawtooth';
        zapOsc.frequency.setValueAtTime(3200, tzap);
        zapOsc.frequency.exponentialRampToValueAtTime(400, tzap + 0.065);

        zapGain.gain.setValueAtTime(0.001, tzap);
        zapGain.gain.linearRampToValueAtTime(0.06, tzap + 0.005);
        zapGain.gain.exponentialRampToValueAtTime(0.0001, tzap + 0.07);

        zapOsc.connect(zapGain);
        zapGain.connect(ctx.destination);

        zapOsc.start(tzap);
        zapOsc.stop(tzap + 0.075);
      });
    } catch {
      /* ignore audio error in headless/mock context */
    }
  }

  /**
   * 5A-03: Kích hoạt khi cổng con phóng càng kim loại xuống và kéo người lên
   * - Phóng lao cơ khí cao áp (Hydraulic Beam Whoosh: 420Hz -> 95Hz)
   * - Mắt xích kim loại không gian khóa chặt (Metallic Ratchet Clank lặp nhịp 45ms)
   * - Âm trường phản trọng lực nâng người lên (Rising Void Harmonic Sweep: 65Hz -> 240Hz với LFO rung 14Hz)
   */
  public playVoidClawChainLaunchAndPull(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      // 1. Hydraulic Beam Whoosh (420Hz -> 95Hz trong 180ms)
      const whooshOsc = ctx.createOscillator();
      const whooshFilter = ctx.createBiquadFilter();
      const whooshGain = ctx.createGain();

      whooshOsc.type = 'sawtooth';
      whooshOsc.frequency.setValueAtTime(420, now);
      whooshOsc.frequency.exponentialRampToValueAtTime(95, now + 0.18);

      whooshFilter.type = 'bandpass';
      whooshFilter.frequency.setValueAtTime(380, now);
      whooshFilter.Q.setValueAtTime(2.2, now);

      whooshGain.gain.setValueAtTime(0.001, now);
      whooshGain.gain.linearRampToValueAtTime(0.12, now + 0.025);
      whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      whooshOsc.connect(whooshFilter);
      whooshFilter.connect(whooshGain);
      whooshGain.connect(ctx.destination);

      whooshOsc.start(now);
      whooshOsc.stop(now + 0.2);

      // 2. Metallic Ratchet Clank (4 clanks lặp nhịp 45ms)
      for (let i = 0; i < 4; i++) {
        const tClank = now + 0.05 + i * 0.045;
        const clankOsc = ctx.createOscillator();
        const clankFilter = ctx.createBiquadFilter();
        const clankGain = ctx.createGain();

        clankOsc.type = 'triangle';
        clankOsc.frequency.setValueAtTime(880 + i * 110, tClank);
        clankOsc.frequency.exponentialRampToValueAtTime(320, tClank + 0.035);

        clankFilter.type = 'highpass';
        clankFilter.frequency.setValueAtTime(600, tClank);

        clankGain.gain.setValueAtTime(0.001, tClank);
        clankGain.gain.linearRampToValueAtTime(0.09, tClank + 0.004);
        clankGain.gain.exponentialRampToValueAtTime(0.0001, tClank + 0.04);

        clankOsc.connect(clankFilter);
        clankFilter.connect(clankGain);
        clankGain.connect(ctx.destination);

        clankOsc.start(tClank);
        clankOsc.stop(tClank + 0.045);
      }

      // 3. Rising Void Harmonic Sweep (65Hz -> 240Hz với 14Hz LFO tremolo)
      const tSweep = now + 0.15;
      const sweepDur = 0.55;
      const sweepOsc = ctx.createOscillator();
      const sweepLfo = ctx.createOscillator();
      const sweepLfoGain = ctx.createGain();
      const sweepGain = ctx.createGain();

      sweepOsc.type = 'sine';
      sweepOsc.frequency.setValueAtTime(65, tSweep);
      sweepOsc.frequency.exponentialRampToValueAtTime(240, tSweep + sweepDur);

      sweepLfo.type = 'sine';
      sweepLfo.frequency.setValueAtTime(14, tSweep);
      sweepLfoGain.gain.setValueAtTime(0.04, tSweep);

      sweepGain.gain.setValueAtTime(0.001, tSweep);
      sweepGain.gain.linearRampToValueAtTime(0.14, tSweep + 0.1);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, tSweep + sweepDur);

      sweepLfo.connect(sweepLfoGain);
      sweepLfoGain.connect(sweepGain.gain);
      sweepOsc.connect(sweepGain);
      sweepGain.connect(ctx.destination);

      sweepLfo.start(tSweep);
      sweepLfo.stop(tSweep + sweepDur);
      sweepOsc.start(tSweep);
      sweepOsc.stop(tSweep + sweepDur);
    } catch {
      /* ignore audio error */
    }
  }

  /**
   * 5A-03: Kích hoạt ở phần Outro khi cổng Hư Vô đóng sập lại
   * - Tiếng hút ngược toàn bộ năng lượng về tâm cổng (Reverse Void Suction: 55Hz -> 1100Hz trong 260ms)
   * - Cú đóng sập ấn chú không gian cực đanh (Dimensional Seal Slam: 120Hz -> 25Hz sub-thud + tia sét kết liễu)
   */
  public playVoidPortalCollapseSlam(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      // 1. Reverse Void Suction (55Hz -> 1100Hz trong 260ms)
      const suctionOsc = ctx.createOscillator();
      const suctionFilter = ctx.createBiquadFilter();
      const suctionGain = ctx.createGain();

      suctionOsc.type = 'sawtooth';
      suctionOsc.frequency.setValueAtTime(55, now);
      suctionOsc.frequency.exponentialRampToValueAtTime(1100, now + 0.26);

      suctionFilter.type = 'bandpass';
      suctionFilter.Q.setValueAtTime(4.5, now);
      suctionFilter.frequency.setValueAtTime(80, now);
      suctionFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.26);

      suctionGain.gain.setValueAtTime(0.001, now);
      suctionGain.gain.linearRampToValueAtTime(0.18, now + 0.24);
      suctionGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.265);

      suctionOsc.connect(suctionFilter);
      suctionFilter.connect(suctionGain);
      suctionGain.connect(ctx.destination);

      suctionOsc.start(now);
      suctionOsc.stop(now + 0.27);

      // 2. Dimensional Seal Slam (t = now + 0.26s: 120Hz -> 25Hz sub-thud + tia sét kết liễu)
      const tSlam = now + 0.26;
      const slamOsc1 = ctx.createOscillator();
      const slamOsc2 = ctx.createOscillator();
      const slamFilter = ctx.createBiquadFilter();
      const slamGain = ctx.createGain();

      slamOsc1.type = 'triangle';
      slamOsc1.frequency.setValueAtTime(120, tSlam);
      slamOsc1.frequency.exponentialRampToValueAtTime(25, tSlam + 0.42);

      slamOsc2.type = 'sine';
      slamOsc2.frequency.setValueAtTime(105, tSlam);
      slamOsc2.frequency.exponentialRampToValueAtTime(22, tSlam + 0.42);

      slamFilter.type = 'lowpass';
      slamFilter.frequency.setValueAtTime(260, tSlam);
      slamFilter.frequency.exponentialRampToValueAtTime(50, tSlam + 0.42);

      slamGain.gain.setValueAtTime(0.001, tSlam);
      slamGain.gain.linearRampToValueAtTime(0.32, tSlam + 0.012);
      slamGain.gain.exponentialRampToValueAtTime(0.0001, tSlam + 0.45);

      slamOsc1.connect(slamFilter);
      slamOsc2.connect(slamFilter);
      slamFilter.connect(slamGain);
      slamGain.connect(ctx.destination);

      slamOsc1.start(tSlam);
      slamOsc1.stop(tSlam + 0.46);
      slamOsc2.start(tSlam);
      slamOsc2.stop(tSlam + 0.46);

      // Tia sét kết liễu đanh thép (Finish lightning zap)
      const zapOsc = ctx.createOscillator();
      const zapGain = ctx.createGain();
      zapOsc.type = 'sawtooth';
      zapOsc.frequency.setValueAtTime(2800, tSlam);
      zapOsc.frequency.exponentialRampToValueAtTime(180, tSlam + 0.12);

      zapGain.gain.setValueAtTime(0.001, tSlam);
      zapGain.gain.linearRampToValueAtTime(0.1, tSlam + 0.006);
      zapGain.gain.exponentialRampToValueAtTime(0.0001, tSlam + 0.13);

      zapOsc.connect(zapGain);
      zapGain.connect(ctx.destination);

      zapOsc.start(tSlam);
      zapOsc.stop(tSlam + 0.14);
    } catch {
      /* ignore audio error */
    }
  }

  /**
   * [5B-02]: SFX Chuyển Mùa Toàn Màn Hình Dâng Trào Từ Dưới Lên (BottomUpSeasonalSurgeFX)
   * - Hè: Sóng biển vỗ (Noise Swell 150 -> 1800 -> 350Hz) + Bọt nước + Hợp âm Marimba C5-E5-G5-A5-C6
   * - Xuân: Gió ấm + Đàn Hạc Harp Glissando (D5-E5-F#5-A5-B5-D6) + Chuông gió ngân
   * - Thu: Lốc lá khô xào xạc sweep + Sáo trúc/chuông gỗ ngũ cung A4-C5-D5-E5-G5
   * - Đông: Bão tuyết rít lạnh giá (High-Q Wind Howl 400 -> 2600Hz) + Chuông băng pha lê FM (1400-2100-2800-3500Hz)
   */
  public playSeasonSurgeSfx(season: 'spring' | 'summer' | 'autumn' | 'winter'): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      if (season === 'summer') {
        // 5C-05: Tái sử dụng sharedNoiseBuffer
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(150, now);
        filter.frequency.exponentialRampToValueAtTime(1800, now + 0.55);
        filter.frequency.exponentialRampToValueAtTime(350, now + 1.2);
        filter.Q.setValueAtTime(2.2, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.001, now);
        noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.45);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        whiteNoise.start(now);
        whiteNoise.stop(now + 1.25);

        const marimbaNotes = [523.25, 659.25, 783.99, 880.0, 1046.5];
        marimbaNotes.forEach((freq, idx) => {
          const tNote = now + 0.28 + idx * 0.08;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, tNote);
          gain.gain.setValueAtTime(0.001, tNote);
          gain.gain.linearRampToValueAtTime(0.12, tNote + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, tNote + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(tNote);
          osc.stop(tNote + 0.36);
        });
      } else if (season === 'spring') {
        const harptNotes = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
        harptNotes.forEach((freq, idx) => {
          const tHarp = now + 0.15 + idx * 0.09;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, tHarp);
          gain.gain.setValueAtTime(0.001, tHarp);
          gain.gain.linearRampToValueAtTime(0.14, tHarp + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, tHarp + 0.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(tHarp);
          osc.stop(tHarp + 0.46);
        });

        const chimeFreqs = [1760, 2093, 2637, 3135];
        chimeFreqs.forEach((freq, idx) => {
          const tChime = now + 0.35 + idx * 0.12;
          const chime = ctx.createOscillator();
          const cGain = ctx.createGain();
          chime.type = 'sine';
          chime.frequency.setValueAtTime(freq, tChime);
          cGain.gain.setValueAtTime(0.05, tChime);
          cGain.gain.exponentialRampToValueAtTime(0.0001, tChime + 0.5);
          chime.connect(cGain);
          cGain.connect(ctx.destination);
          chime.start(tChime);
          chime.stop(tChime + 0.52);
        });
      } else if (season === 'autumn') {
        // 5C-05: Tái sử dụng sharedNoiseBuffer
        const leafNoise = ctx.createBufferSource();
        leafNoise.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

        const leafFilter = ctx.createBiquadFilter();
        leafFilter.type = 'bandpass';
        leafFilter.frequency.setValueAtTime(800, now);
        leafFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.5);
        leafFilter.frequency.exponentialRampToValueAtTime(600, now + 1.1);
        leafFilter.Q.setValueAtTime(3.5, now);

        const leafGain = ctx.createGain();
        leafGain.gain.setValueAtTime(0.001, now);
        leafGain.gain.linearRampToValueAtTime(0.18, now + 0.4);
        leafGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

        leafNoise.connect(leafFilter);
        leafFilter.connect(leafGain);
        leafGain.connect(ctx.destination);
        leafNoise.start(now);
        leafNoise.stop(now + 1.15);

        const woodNotes = [440.0, 523.25, 587.33, 659.25, 783.99];
        woodNotes.forEach((freq, idx) => {
          const tNote = now + 0.2 + idx * 0.1;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, tNote);
          gain.gain.setValueAtTime(0.001, tNote);
          gain.gain.linearRampToValueAtTime(0.11, tNote + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, tNote + 0.42);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(tNote);
          osc.stop(tNote + 0.45);
        });
      } else {
        // 5C-05: Tái sử dụng sharedNoiseBuffer
        const windNoise = ctx.createBufferSource();
        windNoise.buffer = this.getOrCreateNoiseBuffer(ctx, 'white');

        const windFilter = ctx.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.frequency.setValueAtTime(400, now);
        windFilter.frequency.exponentialRampToValueAtTime(2600, now + 0.6);
        windFilter.frequency.exponentialRampToValueAtTime(500, now + 1.25);
        windFilter.Q.setValueAtTime(4.0, now);

        const windGain = ctx.createGain();
        windGain.gain.setValueAtTime(0.001, now);
        windGain.gain.linearRampToValueAtTime(0.2, now + 0.5);
        windGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

        windNoise.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(ctx.destination);
        windNoise.start(now);
        windNoise.stop(now + 1.3);

        const iceFreqs = [1400, 2100, 2800, 3500];
        iceFreqs.forEach((freq, idx) => {
          const tIce = now + 0.25 + idx * 0.1;
          const carrier = ctx.createOscillator();
          const modulator = ctx.createOscillator();
          const modGain = ctx.createGain();
          const bellGain = ctx.createGain();

          carrier.type = 'sine';
          carrier.frequency.setValueAtTime(freq, tIce);

          modulator.type = 'sine';
          modulator.frequency.setValueAtTime(freq * 1.414, tIce);
          modGain.gain.setValueAtTime(freq * 0.4, tIce);
          modGain.gain.exponentialRampToValueAtTime(0.1, tIce + 0.45);

          bellGain.gain.setValueAtTime(0.001, tIce);
          bellGain.gain.linearRampToValueAtTime(0.08, tIce + 0.008);
          bellGain.gain.exponentialRampToValueAtTime(0.0001, tIce + 0.5);

          modulator.connect(modGain);
          modGain.connect(carrier.frequency);
          carrier.connect(bellGain);
          bellGain.connect(ctx.destination);

          modulator.start(tIce);
          modulator.stop(tIce + 0.5);
          carrier.start(tIce);
          carrier.stop(tIce + 0.5);
        });
      }
    } catch {
      /* ignore audio error */
    }
  }
}

export const soundEffects = new SoundEffectsManager();
export { SoundEffectsManager, SoundEffectsManager as SoundManager };
