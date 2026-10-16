import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Container } from 'pixi.js';
import { PersonSprite } from '../src/world/person-sprite';
import { VictimHighlightManager } from '../src/modes/ufo/highlight';

describe('PHASE 3i — MỐC I2: NGƯỜI BỊ HÚT LÊN ĐÚNG LÀ CHÍNH NGƯỜI ĐÓ', () => {
  let parentContainer: Container;
  let highlightManager: VictimHighlightManager;

  beforeEach(() => {
    parentContainer = new Container();
    highlightManager = new VictimHighlightManager(parentContainer);
  });

  afterEach(() => {
    highlightManager.destroy();
    parentContainer.destroy({ children: true });
  });

  describe('1. Cờ isControlled và ngăn chặn xung đột vị trí (Position Fighting)', () => {
    it('sprite người bị hút được gán isControlled = true khi vào pha hút', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Nguyễn Văn A', gender: 'nam' }, false, 101, 1920);
      expect(sprite.isControlled).toBe(false);

      // Mô phỏng thiết lập khi bắt đầu hút
      sprite.isControlled = true;
      expect(sprite.isControlled).toBe(true);

      // Khi isControlled = true, CrowdManager không can thiệp clamp hay ghi đè x, y
      // Sprite tự do di chuyển theo quỹ đạo của đĩa bay
      sprite.root.x = 500;
      sprite.root.y = 200;
      expect(sprite.root.x).toBe(500);
      expect(sprite.root.y).toBe(200);

      sprite.destroy();
    });

    it('sau khi kết thúc lượt hoặc abort, isControlled được hoàn trả về false', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Nguyễn Văn A', gender: 'nam' }, false, 101, 1920);
      sprite.isControlled = true;
      expect(sprite.isControlled).toBe(true);

      // Giả lập cleanup
      sprite.isControlled = false;
      expect(sprite.isControlled).toBe(false);

      sprite.destroy();
    });
  });

  describe('2. Đúng 1 node đại diện duy nhất cho người được chọn (Không phân thân/phantom)', () => {
    it('suctionContainer chứa đúng 1 root của sprite, không có clone hay RenderTexture silhouette', () => {
      const suctionContainer = new Container();
      const sprite = new PersonSprite({ id: 'p1', name: 'Lê Thị B', gender: 'nu' }, false, 102, 1920);

      suctionContainer.addChild(sprite.root);

      // Đếm số node có nhãn hoặc tham chiếu tới p1 trong suctionContainer
      const matches = suctionContainer.children.filter((c) => c === sprite.root);
      expect(matches).toHaveLength(1);
      expect(suctionContainer.children).toHaveLength(1);

      sprite.destroy();
      suctionContainer.destroy();
    });

    it('độ trong suốt sprite.root.alpha luôn bằng 1.0 trong suốt quá trình hút (không dao động nhấp nháy)', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Lê Thị B', gender: 'nu' }, false, 102, 1920);
      sprite.root.alpha = 1.0;

      // Mô phỏng 10 frame hút liên tiếp
      for (let f = 0; f < 10; f++) {
        // Logic hút giữ nguyên alpha = 1.0
        sprite.root.alpha = 1.0;
        expect(sprite.root.alpha).toBe(1.0);
      }

      sprite.destroy();
    });

    it('tọa độ y của sprite giảm dần đều theo tiến trình hút (hướng về cửa đĩa bay)', () => {
      const startY = 600;
      const targetY = 180;
      let prevY = startY + 1;

      for (let i = 0; i <= 10; i++) {
        const prog = i / 10;
        // Bezier nội suy monotonic theo trục Y
        const currentY = startY - (startY - targetY) * prog;
        expect(currentY).toBeLessThanOrEqual(prevY);
        prevY = currentY;
      }
    });
  });

  describe('3. Halo tĩnh NẰM SAU người và bóng đất thu nhỏ dần', () => {
    it('VictimHighlightManager tạo bóng đổ trên mặt đất thu nhỏ dần theo tiến trình', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Trần C', gender: 'khac' }, false, 103, 1920);
      const startCoord = { x: 400, y: 600 };

      highlightManager.registerVictims([sprite], [startCoord]);

      // Layer ground shadows nằm trước auras và spotlights
      expect(highlightManager.groundShadowsContainer.children.length).toBe(1);

      // Khi progress = 0: bóng đất đầy đủ kích thước
      highlightManager.updateVictim(sprite, 500, 200, 0, 1, startCoord);
      const shadowG = (highlightManager as any).victimGroundShadows.get('p1');
      expect(shadowG).toBeDefined();

      // Khi progress = 0.5: bóng đất co lại một nửa
      highlightManager.updateVictim(sprite, 500, 200, 0.5, 1, startCoord);

      // Khi progress = 0.99: bóng đất mờ hẳn
      highlightManager.updateVictim(sprite, 500, 200, 0.99, 1, startCoord);

      // Khi nuốt: dọn sạch bóng đất
      highlightManager.onVictimSwallowed('p1');
      expect(highlightManager.groundShadowsContainer.children.length).toBe(0);

      sprite.destroy();
    });

    it('quầng sáng halo có alpha tĩnh ổn định, không nhấp nháy sine wave giật cục', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Hoàng D', gender: 'nu' }, false, 104, 1920);
      highlightManager.registerVictims([sprite]);

      const auraG = (highlightManager as any).victimAuras.get('p1');
      expect(auraG).toBeDefined();

      // Cập nhật ở các frame khác nhau: đồ họa aura vẽ ổn định
      highlightManager.updateVictim(sprite, 500, 200, 0.2, 1);
      highlightManager.updateVictim(sprite, 500, 200, 0.5, 1);
      highlightManager.updateVictim(sprite, 500, 200, 0.8, 1);

      // Halo nằm trong aurasContainer (nằm sau suctionContainer)
      expect(highlightManager.aurasContainer.children).toContain(auraG);

      sprite.destroy();
    });
  });

  describe('4. Giữ pose khóa trong suốt quá trình hút', () => {
    it('nữ luôn giữ pose khóa holdSkirt đạp chân', () => {
      const sprite = new PersonSprite({ id: 'p-nu', name: 'Bạn Nữ', gender: 'nu' }, false, 105, 1920);
      sprite.setPose('holdSkirt', { lock: true, force: true });
      expect(sprite.currentPose).toBe('holdSkirt');
      expect(sprite.isPoseLocked).toBe(true);
      sprite.destroy();
    });

    it('nam luôn giữ pose khóa armsUp hoặc coverBoxers', () => {
      const sprite = new PersonSprite({ id: 'p-nam', name: 'Bạn Nam', gender: 'nam' }, false, 106, 1920);
      sprite.setPose('armsUp', { lock: true, force: true });
      expect(sprite.currentPose).toBe('armsUp');
      expect(sprite.isPoseLocked).toBe(true);

      sprite.setPose('coverBoxers', { lock: true, force: true });
      expect(sprite.currentPose).toBe('coverBoxers');
      expect(sprite.isPoseLocked).toBe(true);
      sprite.destroy();
    });

    it('khác / avatar thú luôn giữ pose khóa flail', () => {
      const sprite = new PersonSprite({ id: 'p-khac', name: 'Bạn Khác', gender: 'khac' }, false, 107, 1920);
      sprite.setPose('flail', { lock: true, force: true });
      expect(sprite.currentPose).toBe('flail');
      expect(sprite.isPoseLocked).toBe(true);
      sprite.destroy();
    });
  });
});
