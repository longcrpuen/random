import { describe, it, expect } from 'vitest';
import { ChoreoTimeline, ChoreoEase } from '../src/core/choreo';
import { audio, type SfxName } from '../src/audio/api';

describe('CHOREO TIMELINE & AUDIO API (ĐỢT 0 — PHASE 3c)', () => {
  it('1. Đăng ký nhãn và giải mã thời gian tuyệt đối / tương đối chính xác', () => {
    const timeline = new ChoreoTimeline();
    timeline
      .addLabel('arrive', 1.0)
      .addLabel('beam_down', 2.5)
      .addLabel('swallow', 4.0);

    expect(timeline.resolveTime(1.0)).toBe(1.0);
    expect(timeline.resolveTime('arrive')).toBe(1.0);
    expect(timeline.resolveTime('beam_down')).toBe(2.5);
    expect(timeline.resolveTime('swallow')).toBe(4.0);

    // Kiểm tra cú pháp offset 'arrive+0.5' và 'beam_down-0.3'
    expect(timeline.resolveTime('arrive+0.5')).toBe(1.5);
    expect(timeline.resolveTime('beam_down-0.3')).toBeCloseTo(2.2, 5);
  });

  it('2. Kích hoạt đồng thời Visual, SFX và State tại cùng một Điểm Nhãn (Synchronized Cue)', () => {
    const timeline = new ChoreoTimeline();

    let visualCalls = 0;
    let stateCalls = 0;
    let playedSfx: string | null = null;

    const originalPlay = audio.play.bind(audio);
    audio.play = (name: SfxName) => {
      playedSfx = name;
      originalPlay(name);
    };

    try {
      timeline
        .addLabel('swallow_point', 1.5)
        .addCue('swallow_point', {
          visual: () => {
            visualCalls++;
          },
          sfx: 'ufo_swallow',
          state: () => {
            stateCalls++;
          },
        });

      // Trước mốc 1.5s: Chưa kích hoạt
      timeline.update(1.0);
      expect(visualCalls).toBe(0);
      expect(stateCalls).toBe(0);
      expect(playedSfx).toBeNull();

      // Vượt qua mốc 1.5s: Đồng thời kích hoạt cả 3
      timeline.update(0.6); // currentTime = 1.6s
      expect(visualCalls).toBe(1);
      expect(stateCalls).toBe(1);
      expect(playedSfx).toBe('ufo_swallow');
    } finally {
      audio.play = originalPlay;
    }
  });

  it('3. Diễn hoạt Tween mượt mà với gia tốc Easing (onStart, onUpdate, onComplete)', () => {
    const timeline = new ChoreoTimeline();

    let startCalled = false;
    let updateCalls = 0;
    let completeCalled = false;
    let lastRawProg = 0;
    let lastEasedProg = 0;

    timeline.addTween({
      start: 0.5,
      duration: 1.0,
      ease: ChoreoEase.easeOutQuad,
      onStart: () => {
        startCalled = true;
      },
      onUpdate: (progress, eased) => {
        updateCalls++;
        lastRawProg = progress;
        lastEasedProg = eased;
      },
      onComplete: () => {
        completeCalled = true;
      },
    });

    expect(timeline.totalDuration).toBe(1.5);

    timeline.update(0.4); // t = 0.4s (chưa bắt đầu)
    expect(startCalled).toBe(false);
    expect(updateCalls).toBe(0);

    timeline.update(0.3); // t = 0.7s (đã chạy được 0.2s trong khoảng 1.0s)
    expect(startCalled).toBe(true);
    expect(updateCalls).toBeGreaterThan(0);
    expect(lastRawProg).toBeCloseTo(0.2, 2);
    expect(lastEasedProg).toBeCloseTo(ChoreoEase.easeOutQuad(0.2), 2);

    timeline.update(1.0); // t = 1.7s (đã hoàn tất)
    expect(completeCalled).toBe(true);
  });

  it('4. Chạy timeline bằng play() và dừng khẩn cấp bằng stop()', async () => {
    const timeline = new ChoreoTimeline();
    let stepCount = 0;

    timeline.label('step1', 0.05, { visual: () => stepCount++ });
    timeline.label('step2', 0.1, { visual: () => stepCount++ });

    // Chạy với tốc độ cao trong test
    await timeline.play({ speed: 10 });
    expect(stepCount).toBe(2);

    // Kiểm tra stop
    timeline.reset();
    timeline.play({ speed: 1 });
    timeline.stop();
  });

  it('5. Audio API (api.ts) hỗ trợ đầy đủ 20 tên SFX chuẩn, loop và stop', () => {
    const allSfxNames: SfxName[] = [
      'ufo_arrive',
      'ufo_beam_loop',
      'ufo_pull',
      'ufo_swallow',
      'panic_scream',
      'claw_move',
      'claw_drop',
      'claw_grip',
      'claw_miss',
      'claw_win',
      'wave_warning',
      'wave_crash',
      'underwater_loop',
      'bubble_pop',
      'pelican_swoop',
      'pelican_gulp',
      'dog_aura',
      'dog_tap',
      'sack_pull',
      'result_pop',
    ];

    expect(allSfxNames.length).toBe(20);

    // Test gọi play không lỗi
    allSfxNames.forEach((name) => {
      expect(() => audio.play(name)).not.toThrow();
    });

    // Test loop & stop
    audio.loop('ufo_beam_loop');
    expect(audio.isLooping('ufo_beam_loop')).toBe(true);

    audio.stop('ufo_beam_loop');
    expect(audio.isLooping('ufo_beam_loop')).toBe(false);

    audio.loop('underwater_loop');
    audio.stopAll();
    expect(audio.isLooping('underwater_loop')).toBe(false);
  });
});
