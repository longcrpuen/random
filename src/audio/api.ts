import { soundEffects } from './sound-effects';

/**
 * Danh sách 20 tên hiệu ứng âm thanh (SFX) tối thiểu cho toàn bộ các Mode của "Ai Bị Hút?"
 * Mọi agent (UFO, Claw, Tsunami, Pelican, Aura Dog, UI) chỉ gọi tên SFX qua API này.
 * Agent Audio chịu trách nhiệm hiện thực hóa và tinh chỉnh chất lượng âm thanh.
 */
export type SfxName =
  | 'ufo_arrive'
  | 'ufo_beam_loop'
  | 'ufo_pull'
  | 'ufo_swallow'
  | 'panic_scream'
  | 'claw_move'
  | 'claw_drop'
  | 'claw_grip'
  | 'claw_miss'
  | 'claw_win'
  | 'wave_warning'
  | 'wave_crash'
  | 'underwater_loop'
  | 'bubble_pop'
  | 'pelican_swoop'
  | 'pelican_gulp'
  | 'pelican_fart'
  | 'pelican_shockwave_fart'
  | 'pelican_tokt_fart'
  | 'dog_aura'
  | 'dog_tap'
  | 'sakura_wind'
  | 'aura_dog_pick'
  | 'aura_dog_ascend'
  | 'sack_pull'
  | 'result_pop'
  | 'cow_moo';

export interface SfxOptions {
  /** Hệ số âm lượng (0.0 đến 1.0, mặc định 1.0) */
  volume?: number;
  /** Độ dịch cao độ (semitone hoặc multiplier, mặc định 1.0) */
  pitch?: number;
  /** Thời gian chuyển âm tắt dần (fade-out seconds) khi dừng */
  fadeSeconds?: number;
  /** Tùy chọn lặp lại âm thanh */
  loop?: boolean;
}

export interface AudioApi {
  /**
   * Phát một hiệu ứng âm thanh một lần (one-shot)
   */
  play(name: SfxName, opts?: SfxOptions): void;

  /**
   * Phát hiệu ứng âm thanh ở chế độ lặp vô tận (loop) cho đến khi gọi stop(name)
   */
  loop(name: SfxName, opts?: SfxOptions): void;

  /**
   * Dừng hiệu ứng âm thanh đang lặp hoặc đang phát
   */
  stop(name: SfxName): void;

  /**
   * Dừng toàn bộ mọi âm thanh đang phát hoặc đang lặp
   */
  stopAll(): void;

  /**
   * Kiểm tra xem một âm thanh có đang lặp hay không
   */
  isLooping(name: SfxName): boolean;
}

class AudioStubManager implements AudioApi {
  private activeLoops: Set<SfxName> = new Set();
  private loopIntervals: Map<SfxName, ReturnType<typeof setInterval>> = new Map();

  public play(name: SfxName, opts?: SfxOptions): void {
    void opts;
    // Cầu nối tạm thời (bridge/stub) tới bộ tổng hợp soundEffects hiện có
    switch (name) {
      case 'ufo_arrive':
        soundEffects.playUfoHum();
        break;
      case 'ufo_beam_loop':
        soundEffects.playLaserBeam();
        break;
      case 'ufo_pull':
        soundEffects.playPopVacuum();
        break;
      case 'ufo_swallow':
        soundEffects.playSquashBounce();
        break;
      case 'panic_scream': {
        const mgr = soundEffects as unknown as Record<string, (() => void) | undefined>;
        if (typeof mgr.playPanicScream === 'function') {
          mgr.playPanicScream();
        } else {
          soundEffects.playPopVacuum();
        }
        break;
      }
      case 'claw_move':
        soundEffects.playClawMove();
        break;
      case 'claw_drop':
        soundEffects.playClawDrop();
        break;
      case 'claw_grip':
        soundEffects.playClawGrab();
        break;
      case 'claw_miss':
        soundEffects.playClawMiss();
        break;
      case 'claw_win':
        soundEffects.playCapsuleOpen();
        break;
      case 'wave_warning':
        soundEffects.playCuteSiren();
        break;
      case 'wave_crash':
        soundEffects.playWaveRush();
        break;
      case 'underwater_loop':
        soundEffects.playUnderwaterBubbles();
        break;
      case 'bubble_pop':
        soundEffects.playBubblePop();
        break;
      case 'pelican_swoop':
        soundEffects.playSwoop();
        break;
      case 'pelican_gulp':
        soundEffects.playPelicanGulp();
        break;
      case 'pelican_fart':
      case 'pelican_shockwave_fart':
        soundEffects.playPelicanOnePieceShockwaveFart();
        break;
      case 'pelican_tokt_fart':
        soundEffects.playPelicanToktPinkMathFartSfx();
        break;
      case 'dog_aura':
        soundEffects.playMysticAura();
        break;
      case 'dog_tap':
        soundEffects.playStaffTap();
        break;
      case 'sakura_wind':
        soundEffects.playSakuraFoliageWindSweepSfx();
        break;
      case 'aura_dog_pick':
        soundEffects.playOogwayMysticPick(0, 1);
        break;
      case 'aura_dog_ascend':
        soundEffects.playOogwayAscensionChord();
        break;
      case 'sack_pull':
        soundEffects.playMagicVortex();
        break;
      case 'result_pop':
        soundEffects.playFanfare();
        break;
      case 'cow_moo':
        soundEffects.playCowMoo();
        break;
      default:
        break;
    }
  }

  public loop(name: SfxName, opts?: SfxOptions): void {
    if (this.activeLoops.has(name)) return;
    this.activeLoops.add(name);

    // 4H-11: Kết nối Continuous ufo_beam_loop với bộ dao động chuyên dụng
    if (name === 'ufo_beam_loop') {
      soundEffects.startUfoBeamLoop();
      return;
    }

    // Kích hoạt phát lần đầu
    this.play(name, { ...opts, loop: true });

    // Đối với các âm thanh looping chu kỳ ngắn (như underwater)
    const intervalMs = name === 'underwater_loop' ? 1200 : 1000;
    const interval = setInterval(() => {
      if (this.activeLoops.has(name)) {
        this.play(name, { ...opts, loop: true });
      }
    }, intervalMs);

    this.loopIntervals.set(name, interval);
  }

  public stop(name: SfxName): void {
    this.activeLoops.delete(name);

    if (name === 'ufo_beam_loop') {
      soundEffects.stopUfoBeamLoop(0.25);
    }

    const interval = this.loopIntervals.get(name);
    if (interval) {
      clearInterval(interval);
      this.loopIntervals.delete(name);
    }
  }

  public stopAll(): void {
    soundEffects.stopUfoBeamLoop(0.1);
    this.activeLoops.forEach((name) => this.stop(name));
    this.activeLoops.clear();
  }

  public isLooping(name: SfxName): boolean {
    return this.activeLoops.has(name);
  }
}

/**
 * Singleton Audio API dùng chung cho toàn bộ dự án
 */
export const audio: AudioApi = new AudioStubManager();
