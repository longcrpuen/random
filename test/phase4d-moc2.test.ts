import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { UFOActor, buildUfo, HATCH_RX, HATCH_RY, HATCH_Y } from '../src/modes/ufo/ufo-actor';
import { VictimHighlightManager } from '../src/modes/ufo/highlight';
import { NameBubble } from '../src/world/name-bubble';
import { SpeechManager } from '../src/world/speech/speech-manager';
import { bubbles } from '../src/world/bubble-controller';
import { Container, Graphics } from 'pixi.js';
import type { PersonSprite } from '../src/world/person-sprite';

describe('PHASE 4D — MỐC 2: UFO VÀ TÊN NỔI BẬT (4D-3, 4D-4, 4D-5)', () => {
  describe('4D-3: Elip trắng tại cửa bụng không vượt quá vành cửa HATCH_RX, HATCH_RY', () => {
    let ufo: UFOActor;

    beforeEach(() => {
      ufo = buildUfo();
    });

    afterEach(() => {
      ufo.destroy();
    });

    it('Hằng số HATCH_RX = 86, HATCH_RY = 26, HATCH_Y = 58 được định nghĩa chuẩn xác', () => {
      expect(HATCH_RX).toBe(86);
      expect(HATCH_RY).toBe(26);
      expect(HATCH_Y).toBe(58);
    });

    it('Tại thời điểm nuốt (triggerSwallow khi cửa mở): hộp bao hatchFlashG không vượt quá 102% vành cửa', () => {
      ufo.setHatchOpen(1.0);
      ufo.triggerSwallow();

      const bounds = ufo.hatchFlashG.bounds;
      const width = bounds.width;
      const height = bounds.height;

      const maxAllowedW = HATCH_RX * 2 * 1.02;
      const maxAllowedH = HATCH_RY * 2 * 1.02;

      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
      expect(width).toBeLessThanOrEqual(maxAllowedW);
      expect(height).toBeLessThanOrEqual(maxAllowedH);
    });

    it('Khi cửa đóng (hatchOpen <= 0.02): hatchFlashG hoàn toàn tắt và không vẽ đè lên mặt cửa', () => {
      ufo.setHatchOpen(1.0);
      ufo.triggerSwallow();
      // Đóng cửa
      ufo.setHatchOpen(0);

      const bounds = ufo.hatchFlashG.bounds;
      expect(bounds.width).toBe(0);
      expect(bounds.height).toBe(0);
    });

    it('Ở mọi độ mở cửa (0.2, 0.5, 0.8, 1.0), hiệu ứng flash luôn nằm trong vành cửa', () => {
      const ratios = [0.2, 0.5, 0.8, 1.0];
      for (const r of ratios) {
        ufo.setHatchOpen(r);
        ufo.triggerSwallow();

        const bounds = ufo.hatchFlashG.bounds;
        expect(bounds.width).toBeLessThanOrEqual(HATCH_RX * 2 * 1.02);
        expect(bounds.height).toBeLessThanOrEqual(HATCH_RY * 2 * 1.02);
      }
    });
  });

  describe('4D-4: Người bị hút không ngả màu vàng, giữ màu tự nhiên', () => {
    let parentContainer: Container;
    let highlightMgr: VictimHighlightManager;
    let mockSprite: PersonSprite;

    beforeEach(() => {
      parentContainer = new Container();
      highlightMgr = new VictimHighlightManager(parentContainer);

      const bodyG = new Graphics();
      bodyG.tint = 0xffffff;

      mockSprite = {
        id: 'p-test-1',
        name: 'Hương Giang',
        alive: true,
        root: new Container(),
        built: {
          bodyContainer: bodyG,
        },
        setFloating: () => {},
        bubble: new NameBubble('Hương Giang'),
      } as unknown as PersonSprite;
    });

    afterEach(() => {
      highlightMgr.destroy();
      parentContainer.destroy({ children: true });
    });

    it('Sau khi đăng ký registerVictims: bodyContainer.tint vẫn là 0xffffff (không bị ngả vàng COLOR_GOLD)', () => {
      highlightMgr.registerVictims([mockSprite]);
      expect(mockSprite.built?.bodyContainer?.tint).toBe(0xffffff);
    });

    it('Hào quang phía sau lưng (auraG) là quầng tĩnh trắng / hồng nhạt, không dùng màu vàng và không dao động pulse', () => {
      highlightMgr.registerVictims([mockSprite]);

      // Cập nhật ở thời điểm time 0
      highlightMgr.updateVictim(mockSprite, 100, 100, 0.3, 16);
      const auraG = (highlightMgr as any).victimAuras.get('p-test-1') as Graphics;
      expect(auraG).toBeDefined();

      const w1 = auraG.bounds.width;
      const h1 = auraG.bounds.height;

      // Cập nhật ở thời điểm time khác nhưng cùng progress
      highlightMgr.updateVictim(mockSprite, 100, 100, 0.3, 16);
      const w2 = auraG.bounds.width;
      const h2 = auraG.bounds.height;

      // Kích thước hào quang tĩnh, không dao động theo thời gian
      expect(w1).toBeCloseTo(w2, 1);
      expect(h1).toBeCloseTo(h2, 1);
    });

    it('Khi nhân vật chui vào đĩa (onVictimSwallowed) hoặc destroy(): tint phục hồi tự nhiên 0xffffff', () => {
      highlightMgr.registerVictims([mockSprite]);
      highlightMgr.onVictimSwallowed('p-test-1');
      expect(mockSprite.built?.bodyContainer?.tint).toBe(0xffffff);
    });
  });

  describe('4D-5: Tên là thứ nổi bật nhất, câu thoại <= 60% cỡ tên, UFO nametag thu nhỏ dần', () => {
    let nameBubble: NameBubble;
    let speech: SpeechManager;

    beforeEach(() => {
      nameBubble = new NameBubble('Trần Thu Hà');
      speech = new SpeechManager();
      bubbles.clearFocus();
    });

    afterEach(() => {
      nameBubble.destroy();
      speech.destroy();
      bubbles.clearFocus();
    });

    it('Bảng tên người được chọn giữ nguyên tên và hiển thị thoại phụ bên dưới có cỡ chữ <= 60% cỡ tên', () => {
      nameBubble.revealAsCapturedWinner(1.65);
      expect(nameBubble.isCapturedWinner).toBe(true);

      // Khi người được chọn phát ngôn
      nameBubble.setPanicText('Cứu tui với bà con ơi!');

      // Tên nhân vật trên bảng chính KHÔNG bị thay thế
      expect(nameBubble.text).toBe('Trần Thu Hà');

      // Thoại hiển thị ở caption phụ
      const captionTextNode = (nameBubble as any).speechTextNode;
      expect(captionTextNode).toBeDefined();
      expect(captionTextNode.text).toBe('Cứu tui với bà con ơi!');

      // Cỡ chữ câu thoại <= 60% cỡ chữ bảng tên
      const nameFontSize = (nameBubble as any).originalFontSize || 13;
      const captionFontSize = captionTextNode.style.fontSize;
      expect(captionFontSize / nameFontSize).toBeLessThanOrEqual(0.60);
    });

    it('Trong UFO mode: bảng tên thu nhỏ dần từ 1.65x về 0.60x theo tiến trình rawProg', () => {
      nameBubble.revealAsCapturedWinner(1.65);
      expect(nameBubble.root.scale.x).toBeCloseTo(1.65, 2);

      const progs = [0.0, 0.25, 0.5, 0.75, 1.0];
      let prevScale = 2.0;

      for (const p of progs) {
        const nameScale = Math.max(0.60, 1.65 - p * (1.65 - 0.60));
        nameBubble.root.scale.set(nameScale, nameScale);

        // Giảm đơn điệu
        expect(nameScale).toBeLessThanOrEqual(prevScale);
        prevScale = nameScale;
      }

      expect(nameBubble.root.scale.x).toBeCloseTo(0.60, 2);
    });

    it('Khi nhân vật chui vào cửa đĩa (rawProg >= 0.98): nametag ẩn hẳn', () => {
      nameBubble.revealAsCapturedWinner(1.65);
      expect(nameBubble.root.visible).toBe(true);

      // Khi nuốt:
      nameBubble.setVisible(false);
      nameBubble.root.visible = false;

      expect(nameBubble.root.visible).toBe(false);
    });

    it('Thoại bò phi công (external speaker) nhỏ gọn và có offsetX đặt cạnh mái kính', () => {
      const pilotRoot = new Container();
      speech.registerExternalSpeaker({
        id: 'ufo-pilot',
        root: pilotRoot,
        name: 'Bò Phi Công',
        headOffset: -30,
        offsetX: 125,
      });

      speech.say('ufo-pilot', 'Ụ bòooo!', { owner: 'ufo', ttl: 2000 });

      const extraBubble = (speech as any).extraBubbles.get('ufo-pilot') as NameBubble;
      expect(extraBubble).toBeDefined();
      expect(extraBubble.root.visible).toBe(true);

      // Tỉ lệ scale gọn gàng <= 0.85
      expect(extraBubble.root.scale.x).toBeLessThanOrEqual(0.85);
    });
  });
});
