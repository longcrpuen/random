import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Container } from 'pixi.js';
import { CrowdManager } from '../src/world/crowd';
import { SpeechManager } from '../src/world/speech/speech-manager';
import { bubbles } from '../src/world/bubble-controller';
import { globalEventBus } from '../src/core/event-bus';
import type { Person } from '../src/core/types';

describe('PHASE 3i — MỐC I3: BẢNG TÊN TẬP TRUNG (ÁP DỤNG MỌI CHẾ ĐỘ)', () => {
  let crowd: CrowdManager;
  let speech: SpeechManager;
  const mockPersons: Person[] = [
    { id: 'p1', name: 'Nguyễn Thị Hoa', gender: 'nu', weight: 1, alive: true },
    { id: 'p2', name: 'Trần Văn Nam', gender: 'nam', weight: 1, alive: true },
    { id: 'p3', name: 'Lê Minh Anh', gender: 'nu', weight: 1, alive: true },
    { id: 'p4', name: 'Phạm Đức Thắng', gender: 'nam', weight: 1, alive: true },
    { id: 'p5', name: 'Vũ Lan Phương', gender: 'nu', weight: 1, alive: true },
  ];

  beforeEach(() => {
    bubbles.clearFocus();
    crowd = new CrowdManager();
    speech = new SpeechManager();
    speech.setCrowdManager(crowd);
    crowd.setupCrowd(mockPersons, 0, 1920, 500);
  });

  afterEach(() => {
    bubbles.clearFocus();
    speech.destroy();
    crowd.clear();
  });

  describe('1. API tập trung: bubbles.focus(chosenIds) và bubbles.clearFocus()', () => {
    it('khi chưa focus: hasFocus() = false, mọi sprite đều isFocused', () => {
      expect(bubbles.hasFocus()).toBe(false);
      expect(bubbles.isFocused('p1')).toBe(true);
      expect(bubbles.isFocused('p2')).toBe(true);
    });

    it('khi gọi focus(chosenIds): chỉ đúng chosenIds được focus', () => {
      bubbles.focus(['p1', 'p3']);
      expect(bubbles.hasFocus()).toBe(true);
      expect(bubbles.isFocused('p1')).toBe(true);
      expect(bubbles.isFocused('p3')).toBe(true);
      expect(bubbles.isFocused('p2')).toBe(false);
      expect(bubbles.isFocused('p4')).toBe(false);
      expect(bubbles.isFocused('p5')).toBe(false);
    });

    it('khi gọi clearFocus(): trạng thái phục hồi về bình thường', () => {
      bubbles.focus(['p1', 'p3']);
      expect(bubbles.hasFocus()).toBe(true);

      bubbles.clearFocus();
      expect(bubbles.hasFocus()).toBe(false);
      expect(bubbles.isFocused('p1')).toBe(true);
      expect(bubbles.isFocused('p2')).toBe(true);
    });
  });

  describe('2. Hiển thị bảng tên trên đám đông (CrowdManager)', () => {
    it('trước pha action: tất cả người sống đều có bảng tên hiển thị ở tỉ lệ 1.0x', () => {
      const activeCount = bubbles.getActiveVisibleCount();
      expect(activeCount).toBe(5);

      for (const sprite of crowd.sprites) {
        expect(sprite.bubble?.root.visible).toBe(true);
        expect(sprite.bubble?.root.scale.x).toBeCloseTo(1.0);
        expect(sprite.bubble?.root.scale.y).toBeCloseTo(1.0);
      }
    });

    it('trong pha action: chỉ đúng N người trúng hiển thị bảng tên, phóng to 1.65x và có highlight', () => {
      const chosenIds = ['p2', 'p4'];
      bubbles.focus(chosenIds);

      // Đúng N = 2 bảng tên hiển thị
      expect(bubbles.getActiveVisibleCount()).toBe(2);

      const p2 = crowd.sprites.find((s) => s.id === 'p2');
      const p4 = crowd.sprites.find((s) => s.id === 'p4');
      const p1 = crowd.sprites.find((s) => s.id === 'p1');
      const p3 = crowd.sprites.find((s) => s.id === 'p3');
      const p5 = crowd.sprites.find((s) => s.id === 'p5');

      expect(p2?.bubble?.root.visible).toBe(true);
      expect(p2?.bubble?.root.scale.x).toBeCloseTo(1.65);
      expect(p2?.bubble?.root.scale.y).toBeCloseTo(1.65);

      expect(p4?.bubble?.root.visible).toBe(true);
      expect(p4?.bubble?.root.scale.x).toBeCloseTo(1.65);
      expect(p4?.bubble?.root.scale.y).toBeCloseTo(1.65);

      // Những người không trúng bị ẩn bảng tên
      expect(p1?.bubble?.root.visible).toBe(false);
      expect(p3?.bubble?.root.visible).toBe(false);
      expect(p5?.bubble?.root.visible).toBe(false);
    });

    it('sau outro / clearFocus(): tất cả người còn sống trở lại bình thường 1.0x', () => {
      bubbles.focus(['p1']);
      expect(bubbles.getActiveVisibleCount()).toBe(1);

      bubbles.clearFocus();
      expect(bubbles.getActiveVisibleCount()).toBe(5);

      for (const sprite of crowd.sprites) {
        expect(sprite.bubble?.root.visible).toBe(true);
        expect(sprite.bubble?.root.scale.x).toBeCloseTo(1.0);
        expect(sprite.bubble?.root.scale.y).toBeCloseTo(1.0);
      }
    });
  });

  describe('3. Ngăn chặn thoại của người không trúng trong pha action', () => {
    it('người không thuộc chosen bị chặn phát ngôn khi đang focus', () => {
      bubbles.focus(['p1']);

      // p2 không trúng cố gắng nói chuyện -> bị chặn
      speech.say('p2', 'Chào bạn!', { owner: 'ambient' });
      const p2 = crowd.sprites.find((s) => s.id === 'p2');
      expect(p2?.bubble?.text).not.toBe('Chào bạn!');

      // p1 trúng -> được phép nói chuyện (ở caption phụ theo 4D-5 để giữ tên chính)
      speech.say('p1', 'Cứu tôi với!', { owner: 'ufo' });
      const p1 = crowd.sprites.find((s) => s.id === 'p1');
      expect(p1?.bubble?.captionText).toBe('Cứu tôi với!');
    });

    it('khi bắt đầu focus, thoại cũ của người không trúng bị dọn sạch', () => {
      // Trước khi focus, p2 đang nói chuyện
      speech.say('p2', 'Tôi đang nói chuyện phiếm', { owner: 'ambient' });
      const p2 = crowd.sprites.find((s) => s.id === 'p2');
      expect(p2?.bubble?.text).toBe('Tôi đang nói chuyện phiếm');

      // Bắt đầu pha action bốc p1
      bubbles.focus(['p1']);

      // Thoại của p2 được khôi phục về tên gốc và ẩn đi
      expect(p2?.bubble?.root.visible).toBe(false);
    });
  });

  describe('4. Bảng tên bám theo nhân vật di chuyển / reparented', () => {
    it('bảng tên bám theo vị trí của sprite khi isControlled = true', () => {
      const p1 = crowd.sprites.find((s) => s.id === 'p1')!;
      bubbles.focus(['p1']);

      p1.isControlled = true;
      p1.root.x = 800;
      p1.root.y = 350;

      // Cập nhật vị trí trong CrowdManager
      crowd.update(0.016, 1920);

      expect(p1.bubble?.root.x).toBe(800);
      expect(p1.bubble?.root.y).toBeLessThan(350); // Nằm trên đầu nhân vật
      expect(p1.bubble?.root.visible).toBe(true);
    });

    it('bảng tên bám theo sprite khi được reparent sang container khác', () => {
      const otherContainer = new Container();
      otherContainer.position.set(200, 100);
      crowd.root.addChild(otherContainer);

      const p1 = crowd.sprites.find((s) => s.id === 'p1')!;
      bubbles.focus(['p1']);

      p1.isControlled = true;
      otherContainer.addChild(p1.root);
      p1.root.position.set(50, 50); // Tọa độ local trong otherContainer

      crowd.update(0.016, 1920);

      // Vị trí bảng tên trong bubblesContainer bám theo tọa độ global
      expect(p1.bubble?.root.visible).toBe(true);
      expect(p1.bubble?.root.x).toBeCloseTo(250, 0); // 200 + 50
    });
  });

  describe('5. Tự động đồng bộ qua GlobalEventBus', () => {
    it('sự kiện pick:chosen tự động kích hoạt bubbles.focus', () => {
      globalEventBus.emit('pick:chosen', {
        chosen: [{ id: 'p3', name: 'Lê Minh Anh', gender: 'nu', weight: 1, alive: true }],
        round: 1,
        modeId: 'ufo',
      });

      expect(bubbles.hasFocus()).toBe(true);
      expect(bubbles.isFocused('p3')).toBe(true);
      expect(bubbles.isFocused('p1')).toBe(false);
      expect(bubbles.getActiveVisibleCount()).toBe(1);
    });

    it('sự kiện round:end tự động kích hoạt bubbles.clearFocus', () => {
      bubbles.focus(['p1', 'p2']);
      expect(bubbles.hasFocus()).toBe(true);

      globalEventBus.emit('round:end', { round: 1 });
      expect(bubbles.hasFocus()).toBe(false);
      expect(bubbles.getActiveVisibleCount()).toBe(5);
    });

    it('sự kiện modal:result:close tự động kích hoạt bubbles.clearFocus', () => {
      bubbles.focus(['p1', 'p2']);
      expect(bubbles.hasFocus()).toBe(true);

      globalEventBus.emit('modal:result:close', undefined);
      expect(bubbles.hasFocus()).toBe(false);
      expect(bubbles.getActiveVisibleCount()).toBe(5);
    });
  });
});
