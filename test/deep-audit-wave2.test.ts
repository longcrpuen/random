import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { Container } from 'pixi.js';
import { ChoreoTimeline } from '../src/core/choreo';
import { PersonSprite } from '../src/world/person-sprite';
import { SpeechManager } from '../src/world/speech/speech-manager';
import type { Person } from '../src/core/types';

const src = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const mkPerson = (id: string, gender: 'nam' | 'nu' = 'nam'): Person => ({
  id,
  name: id,
  gender,
  alive: true,
  weight: 1,
});

describe('Deep audit wave 2 (P0)', () => {
  it('AUDIT-17: claw & pelican truyền AbortSignal vào mọi runSafeAnimationPhase', () => {
    const claw = src('src/modes/claw/index.ts');
    expect(claw).toContain('activeAbortController');
    expect(claw).toMatch(/ac\.signal/);
    expect(claw).not.toMatch(/\bisAborted = false;\s*\n\s*const app/);
    const pelican = src('src/modes/pelican/index.ts');
    expect((pelican.match(/ac\.signal\);/g) ?? []).length).toBeGreaterThanOrEqual(5);
  });

  it('AUDIT-23: ChoreoTimeline.stop() resolve Promise của play() ngay lập tức', async () => {
    const tl = new ChoreoTimeline();
    tl.addTween({ start: 0, duration: 30, target: { v: 0 }, to: { v: 1 } } as never);
    const p = tl.play();
    let done = false;
    void p.then(() => {
      done = true;
    });
    tl.stop();
    await Promise.race([p, new Promise((r) => setTimeout(r, 500))]);
    expect(done).toBe(true);
  });

  it('AUDIT-23: ufo/tsunami/aura-dog dùng runToken trong finally', () => {
    for (const f of ['ufo', 'tsunami', 'aura-dog']) {
      expect(src(`src/modes/${f}/index.ts`)).toMatch(/RunToken/);
      expect(src(`src/modes/${f}/index.ts`)).toMatch(/isCurrent/);
    }
  });

  it('AUDIT-24: engine kiểm tra timedOut, lọc ufo:beam-pulse, tắt âm và setIsRunning trước round:end', () => {
    const e = src('src/core/engine.ts');
    expect(e).toContain("'ufo:beam-pulse'");
    expect(e).toMatch(/if \(timedOut \|\| userSkipped\) return;\s*\n\s*await selectedMode\.run/);
    expect(e).toContain('audio.stopAll()');
    expect(e.indexOf('store.setIsRunning(false);\n      globalEventBus.emit(\'pick:completed\'')).toBeGreaterThan(-1);
  });

  it('AUDIT-25: update() vẫn áp dụng floating khi isControlled; customRig không còn gõ nhầm', () => {
    const sp = new PersonSprite(mkPerson('f1'), false, 0, 1000);
    sp.x = 500;
    sp.y = 500;
    sp.setFloating(-30, 0.1);
    sp.update(1, 1000);
    expect(sp.built.root.y).toBe(-30);
    expect(sp.built.root.rotation).toBeCloseTo(0.1);
    sp.applyLandingBounce(0.1);
    sp.update(1, 1000);
    expect(sp.built.root.y).toBeGreaterThan(0);
    expect(src('src/world/person-sprite.ts')).not.toContain('customImageRig');
  });

  it('AUDIT-26: NPC filler không giữ NameBubble rỗng sau khi thoại tắt', () => {
    const mgr = new SpeechManager();
    const filler = new PersonSprite(mkPerson('npc-1'), true, 3, 1000);
    filler.bubble = null;
    const crowd = {
      sprites: [filler],
      bubblesContainer: new Container(),
      grantSpeakingToken: vi.fn(),
      revokeSpeakingToken: vi.fn(),
      clearAllSpeakingTokens: vi.fn(),
    };
    mgr.setCrowdManager(crowd as never);
    mgr.say('npc-1', 'Ơ kìa!', { owner: 'ambient', ttl: 5000 });
    expect(filler.bubble).not.toBeNull();
    mgr.clearAll();
    expect(filler.bubble).toBeNull();
    expect(crowd.bubblesContainer.children.length).toBe(0);
  });

  it('AUDIT-27: hardResetToIdle dọn sạch cờ khóa, giữ visible theo alive', () => {
    const sp = new PersonSprite(mkPerson('p1'), false, 0, 1000);
    const defaultSpeed = sp.speed;
    sp.isCaptured = true;
    sp.isControlledByMode = true;
    sp.isControlled = true;
    sp.isSpeechBlocked = true;
    sp.speed = 0;
    sp.root.tint = 0x123456;
    sp.setPose('flail', { lock: true });
    sp.stripOuterBottomsForRound();
    sp.hardResetToIdle();
    expect(sp.isCaptured).toBe(false);
    expect(sp.isControlledByMode).toBe(false);
    expect(sp.isControlled).toBe(false);
    expect(sp.isSpeechBlocked).toBe(false);
    expect(sp.speed).toBe(defaultSpeed);
    expect(sp.root.tint).toBe(0xffffff);
    expect(sp.currentPose).toBe('walk');
    expect(sp.root.visible).toBe(true);

    sp.alive = false;
    sp.hardResetToIdle();
    expect(sp.root.visible).toBe(false);
    sp.resetAfterRoundCleanup();
    expect(sp.root.visible).toBe(false);
  });

  it('AUDIT-27: detachPants chạy trước stripOuterBottomsForRound; aura-dog không say trên chosenSprites', () => {
    const g = src('src/modes/ufo/gags.ts');
    expect(g.indexOf('sprite.detachPants(colorToken)')).toBeLessThan(
      g.indexOf('sprite.stripOuterBottomsForRound?.()')
    );
    expect(src('src/modes/aura-dog/index.ts')).not.toMatch(/chosenSprites\.slice\(0, 3\)\.forEach/);
  });
});
