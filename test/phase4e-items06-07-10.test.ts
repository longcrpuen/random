import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PersonSprite } from '../src/world/person-sprite';
import { SpeechManager } from '../src/world/speech/speech-manager';
import { WorldScene } from '../src/world/scene';
import type { Person } from '../src/core/types';

describe('PHASE 4.E — Hạng mục 4E-06, 4E-07, 4E-09, 4E-10', () => {
  let scene: WorldScene;
  const mockPersons: Person[] = [
    { id: 'p1', name: 'Nguyễn Văn A', gender: 'nam', weight: 1, alive: true },
    { id: 'p2', name: 'Trần Thị B', gender: 'nu', weight: 1, alive: true },
    { id: 'p3', name: 'Lê Văn C', gender: 'nam', weight: 1, alive: true },
  ];

  beforeEach(() => {
    scene = new WorldScene();
  });

  afterEach(() => {
    scene.clearAllWinnerNamePills();
  });

  describe('4E-06 & 4E-07: Quản lý Bảng Tên WinnerNamePill qua Map<string, Container> & topmostWinnerNameHUD', () => {
    it('lưu trữ riêng biệt từng bảng tên theo person.id trong Map, không ghi đè khi có nhiều người', () => {
      const s1 = new PersonSprite(mockPersons[0]!, false, 1, 1920);
      const s2 = new PersonSprite(mockPersons[1]!, false, 2, 1920);
      const s3 = new PersonSprite(mockPersons[2]!, false, 3, 1920);

      scene.showWinnerNamePill(s1);
      scene.showWinnerNamePill(s2);
      scene.showWinnerNamePill(s3);

      expect(scene.winnerNamePills.size).toBe(3);
      expect(scene.winnerNamePills.has('p1')).toBe(true);
      expect(scene.winnerNamePills.has('p2')).toBe(true);
      expect(scene.winnerNamePills.has('p3')).toBe(true);

      // Ẩn 1 người không làm mất tên của các người còn lại
      scene.hideWinnerNamePill('p2');
      const p1Pill = scene.winnerNamePills.get('p1');
      const p2Pill = scene.winnerNamePills.get('p2');
      const p3Pill = scene.winnerNamePills.get('p3');

      expect(p1Pill?.visible).toBe(true);
      expect(p2Pill?.visible).toBe(false);
      expect(p3Pill?.visible).toBe(true);

      scene.clearAllWinnerNamePills();
      expect(scene.winnerNamePills.size).toBe(0);
    });

    it('topmostWinnerNameHUD nằm ở đỉnh cây hiển thị với zIndex cao nhất', () => {
      expect(scene.topmostWinnerNameHUD).toBeDefined();
      expect(scene.topmostWinnerNameHUD.zIndex).toBe(9999999);
    });
  });

  describe('4E-09: Cơ chế khi bị bắt — Kích thước chuẩn 1.0x & Khóa chặn thoại', () => {
    it('revealAsCapturedWinner() duy trì kích cỡ 1.0x (không phóng to 1.35x hay 1.7x)', () => {
      const sprite = new PersonSprite(mockPersons[0]!, false, 1, 1920);
      sprite.revealAsCapturedWinner();

      expect(sprite.root.scale.x).toBeCloseTo(1.0);
      expect(sprite.root.scale.y).toBeCloseTo(1.0);
      expect(sprite.isCaptured).toBe(true);
      expect(sprite.isSpeechBlocked).toBe(true);
    });

    it('SpeechManager không tạo thoại cho nhân vật đã bị bắt', () => {
      const speech = new SpeechManager();
      const sprite = new PersonSprite(mockPersons[0]!, false, 1, 1920);
      
      // Chưa bị bắt thì nhận thoại
      // Khi đã bị bắt:
      sprite.revealAsCapturedWinner();
      speech.say('p1', 'Á cứu tôi với!', { owner: 'ufo' });

      // Không hiển thị thoại làm mất tên
      expect(sprite.bubble?.captionText || '').not.toBe('Á cứu tôi với!');
    });
  });
});
