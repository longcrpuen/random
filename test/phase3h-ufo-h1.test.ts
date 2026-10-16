import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Container } from 'pixi.js';
import { buildUfo, UFOActor } from '../src/modes/ufo/ufo-actor';
import { ufoMode } from '../src/modes/ufo';
import { actors } from '../src/world/actors';
import { speech } from '../src/world/speech';
import { DEFAULT_CONFIG } from '../src/core/config';
import type { Person, PickModeContext } from '../src/core/types';

describe('MỐC H1: Một Nguồn Duy Nhất (Single Source buildUfo & Decoupled Cow Pilot)', () => {
  beforeEach(() => {
    actors.resetAll();
  });

  afterEach(() => {
    actors.resetAll();
  });

  it('buildUfo() tạo ra đối tượng UFOActor chuẩn với đầy đủ các thuộc tính và tuỳ chọn', () => {
    const ufo = buildUfo({
      scale: 0.95,
      initialMood: 'focused',
      initialSteering: 0.5,
      initialHatchOpen: 0.8,
      showShadow: true,
    });

    expect(ufo).toBeInstanceOf(UFOActor);
    expect(ufo.root).toBeInstanceOf(Container);
    expect(ufo.root.scale.x).toBeCloseTo(0.95, 2);
    expect(ufo.pilot).toBeDefined();
    expect(ufo.hatchOpen).toBe(0.8);
    expect(ufo.shadowG.visible).toBe(true);

    ufo.destroy();
  });

  it('Bò Phi Công và mọi bộ phận UFO là CON của container ufo.root', () => {
    const ufo = buildUfo();
    
    // Kiểm tra ufo.pilot.root nằm trong cây con của ufo.root
    let isChildOfUfo = false;
    let curr: Container | null = ufo.pilot.root;
    while (curr) {
      if (curr === ufo.root) {
        isChildOfUfo = true;
        break;
      }
      curr = curr.parent;
    }
    expect(isChildOfUfo).toBe(true);

    // Kiểm tra tất cả các con chính
    expect(ufo.root.children).toContain(ufo.bodyContainer);
    expect(ufo.bodyContainer.children).toContain(ufo.shadowLayer);
    expect(ufo.shadowLayer.children).toContain(ufo.shadowG);

    ufo.destroy();
  });

  it('Bò Phi Công TUYỆT ĐỐI KHÔNG thuộc world.actors khi UFO mode chạy (H1 requirement)', async () => {
    const chosen: Person[] = [
      { id: 'p-ufo-1', name: 'Nguyễn Thị Hoa', gender: 'nu', weight: 1, alive: true },
    ];

    const ctx: PickModeContext = {
      config: { ...DEFAULT_CONFIG, picksPerRound: 1 },
      round: 1,
      reportProgress: () => {},
    };

    // Chạy lượt bốc UFO
    const runPromise = ufoMode.run(ctx, chosen);

    // Trong khi mode đang chạy, kiểm tra Actor Registry
    const allRegisteredIds = actors.getAll().map((a) => a.id);
    expect(allRegisteredIds).not.toContain('cow-pilot');
    expect(actors.get('cow-pilot')).toBeUndefined();

    // Áp dụng effect lên tất cả actors trong scene (như lift/panic)
    actors.applyEffectToAll('lift');

    // Khẳng định ufoMode vẫn hoàn thành sạch sẽ mà không gặp lỗi registry
    await expect(runPromise).resolves.not.toThrow();

    // Sau khi kết thúc, bò vẫn không có trong actors
    expect(actors.get('cow-pilot')).toBeUndefined();
  });

  it('Bò Phi Công nhận câu thoại qua SpeechManager externalSpeaker mà không cần đăng ký world.actors', () => {
    const ufo = buildUfo();
    const speakerId = ufo.pilot.id;

    // Đăng ký externalSpeaker
    speech.registerExternalSpeaker({
      id: speakerId,
      root: ufo.pilot.root,
      name: 'Bò Phi Công',
      headOffset: -38,
    });

    // Phát ngôn thử qua speech API
    speech.say(speakerId, 'Bò chào các bạn!', { owner: 'ufo', ttl: 5000 });

    // Kiểm tra speaker không nằm trong world.actors
    expect(actors.get(speakerId)).toBeUndefined();

    // Dọn dẹp
    speech.unregisterExternalSpeaker(speakerId);
    speech.clearByOwner('ufo');
    ufo.destroy();
  });

  it('update() của Bò Phi Công KHÔNG làm tụt vị trí Y của buồng lái (sửa lỗi tụt 32px)', () => {
    const ufo = buildUfo();
    const initialY = ufo.pilot.root.y;
    expect(initialY).toBeLessThan(0); // Vị trí buồng lái phải âm (nằm phía trên đĩa)

    // Gọi update nhiều frame
    for (let frame = 0; frame < 30; frame++) {
      ufo.pilot.update(16.6);
      ufo.update(16.6, 600);
    }

    // Tọa độ Y không bị reset về 0
    expect(ufo.pilot.root.y).toBe(initialY);

    ufo.destroy();
  });

  it('UFO trong sandbox và trong app cùng chia sẻ chung cấu trúc hình học và tham số buildUfo', () => {
    // Tạo 2 instance với cùng tham số
    const ufoApp = buildUfo({ scale: 1.0, initialMood: 'focused', initialHatchOpen: 0 });
    const ufoSandbox = buildUfo({ scale: 1.0, initialMood: 'focused', initialHatchOpen: 0 });

    // Cùng hatchPoint
    expect(ufoApp.hatchPoint().x).toBeCloseTo(ufoSandbox.hatchPoint().x, 1);
    expect(ufoApp.hatchPoint().y).toBeCloseTo(ufoSandbox.hatchPoint().y, 1);

    // Cùng cấu trúc con
    expect(ufoApp.root.children.length).toBe(ufoSandbox.root.children.length);

    // Cùng tọa độ buồng lái
    expect(ufoApp.pilot.root.y).toBe(ufoSandbox.pilot.root.y);

    ufoApp.destroy();
    ufoSandbox.destroy();
  });
});
