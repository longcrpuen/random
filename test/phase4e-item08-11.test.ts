import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import { PortalClawActor, drawOnePunchHyperspacePortal } from '../src/modes/claw/portal-claw-actor';
import { PersonSprite } from '../src/world/person-sprite';
import { camera } from '../src/world/camera';
import type { Person } from '../src/core/types';

describe('PHASE 4.E — Hạng mục 4E-08 & 4E-11', () => {
  const mockPerson: Person = {
    id: 'p-portal-test',
    name: 'Nguyễn Văn Portal',
    gender: 'nam',
    alive: true,
    weight: 1,
  };

  describe('4E-08: Cổng Không Gian Đa Chiều & Càng Gắp One-Punch Man', () => {
    it('drawOnePunchHyperspacePortal vẽ cổng elip với hào quang và lõi hố đen không ném lỗi', () => {
      const g = new Graphics();
      expect(() => {
        drawOnePunchHyperspacePortal(g, 500, 200, 1.0, 1.2, 0);
      }).not.toThrow();
    });

    it('PortalClawActor gắn victim, khóa pose dangle và markCapturedByMode(true)', () => {
      const portal = new PortalClawActor(400, 180, 0);
      const sprite = new PersonSprite(mockPerson, false, 0, 1920);

      portal.setClawPosition(450, 0.9);
      expect(portal.currentClawTipY).toBe(450);

      portal.attachVictim(sprite);
      expect(portal.isHolding).toBe(true);
      expect(portal.attachedVictim).toBe(sprite);
      expect(sprite.isCaptured).toBe(true);
      expect(sprite.currentPose).toBe('dangle');

      const released = portal.releaseVictim();
      expect(released).toBe(sprite);
      expect(portal.isHolding).toBe(false);
      expect(portal.attachedVictim).toBeNull();
    });
  });

  describe('4E-11: Xóa bỏ Dynamic Camera Focus', () => {
    it('camera.focus và camera.reset trả về Promise.resolve() ngay lập tức và giữ tỉ lệ 1.0x', async () => {
      const dummyContainer = {
        pivot: { x: 0, y: 0, set: (x: number, y: number) => { dummyContainer.pivot.x = x; dummyContainer.pivot.y = y; } },
        position: { x: 0, y: 0, set: (x: number, y: number) => { dummyContainer.position.x = x; dummyContainer.position.y = y; } },
        scale: { x: 1, y: 1, set: (x: number, y: number) => { dummyContainer.scale.x = x; dummyContainer.scale.y = y; } },
      };

      camera.attach(dummyContainer);

      await expect(camera.focus([{ x: 200, y: 200 }])).resolves.toBeUndefined();
      expect(dummyContainer.scale.x).toBe(1.0);
      expect(dummyContainer.scale.y).toBe(1.0);
      expect(dummyContainer.position.x).toBe(0);
      expect(dummyContainer.position.y).toBe(0);

      await expect(camera.reset()).resolves.toBeUndefined();
      expect(camera.isFocused).toBe(false);
      expect(dummyContainer.scale.x).toBe(1.0);
      expect(dummyContainer.scale.y).toBe(1.0);

      camera.detach();
    });
  });
});
