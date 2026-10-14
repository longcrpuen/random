import { store } from '../core/store';

/**
 * Bộ tạo hiệu ứng âm thanh arcade thuần bằng Web Audio API
 * Không cần tải file âm thanh ngoài, hỗ trợ 100% trình duyệt,
 * tôn trọng công tắc âm thanh soundOn trong cấu hình.
 */
class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  /**
   * Cập nhật âm lượng tổng thể trực tiếp
   */
  public setVolume(volume: number): void {
    if (this.ctx && this.masterGain) {
      const vol = Math.max(0, Math.min(1, volume));
      this.masterGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  private getAudioContext(): (AudioContext & { destination: AudioNode }) | null {
    if (typeof window === 'undefined') return null;
    const config = store.getState().config;
    if (!config.soundOn) return null;

    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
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
      this.masterGain.connect(this.ctx.destination);
    }

    const currentVolume = typeof config.soundVolume === 'number' ? config.soundVolume : 0.8;
    this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, currentVolume)), this.ctx.currentTime);

    // Proxy ctx.destination để mọi âm thanh tự động đi qua masterGain
    return new Proxy(this.ctx, {
      get: (target, prop) => {
        if (prop === 'destination') {
          return this.masterGain;
        }
        const val = (target as any)[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      },
    }) as any;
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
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
    } catch {}
  }
}

export const soundEffects = new SoundEffectsManager();
