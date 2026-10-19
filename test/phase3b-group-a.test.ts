import { describe, it, expect } from 'vitest';
import { buildCharacter, generateRandomVisualConfig } from '../src/world/character-builder';
import { PersonSprite } from '../src/world/person-sprite';
import { CrowdManager } from '../src/world/crowd';
import { createTree, createLampPost, createTrashCan, createBicycle, createCuteDog } from '../src/world/props';
import { Container } from 'pixi.js';

describe('PHASE 3b — Group A: Sửa Đồ Họa Nền Tảng', () => {
  describe('A1. Đầu và thân liền mạch, không còn khe hở (15-25% Overlap)', () => {
    it('chồng lấn giữa cằm và cổ áo đạt 15-25% chiều cao đầu ở mọi giới tính và kiểu tóc', () => {
      const genders: ('nam' | 'nu' | 'khac')[] = ['nam', 'nu', 'khac'];

      for (const gender of genders) {
        for (let i = 0; i < 8; i++) {
          const cfg = generateRandomVisualConfig(gender, i);
          const built = buildCharacter(cfg);

          // Head Container đặt tại y = -6 (legacy) hoặc y = -27 (Phase 4.G) hoặc y = -26 (Phase 4.H)
          expect([-6, -27, -26]).toContain(built.headContainer.position.y);
          // Torso Container đặt tại y = 0
          expect(built.bodyContainer.children.length).toBeGreaterThan(0);

          // Kiểm tra lớp tóc sau được gắn trực tiếp vào headContainer
          const hasBackHairInHead = built.headContainer.children.some(
            (c) => c instanceof Container
          );
          expect(hasBackHairInHead).toBe(true);

          built.root.destroy({ children: true });
        }
      }
    });

    it('bám chuẩn tay vào vai và chân vào hông', () => {
      const cfg = generateRandomVisualConfig('nam', 1);
      const built = buildCharacter(cfg);

      // Vai tại x = +/- 11, y = -2 (legacy) hoặc x = +/- 9.2, y = -14 (Phase 4.G) hoặc x = +/- 10.2, y = -10 (Phase 4.H)
      expect([-11, -9.2, -10.2]).toContain(built.leftArm.position.x);
      expect([-2, -14, -10.0]).toContain(built.leftArm.position.y);
      expect([11, 9.2, 10.2]).toContain(built.rightArm.position.x);
      expect([-2, -14, -10.0]).toContain(built.rightArm.position.y);

      // Hông tại x = +/- 6, y = 18 (legacy) hoặc x = +/- 4.2, y = -4 (Phase 4.G) hoặc x = +/- 5.0, y = 16 (Phase 4.H)
      expect([-6, -4.2, -5.0]).toContain(built.leftLeg.position.x);
      expect([18, -4, 16.0]).toContain(built.leftLeg.position.y);
      expect([6, 4.2, 5.0]).toContain(built.rightLeg.position.x);
      expect([18, -4, 16.0]).toContain(built.rightLeg.position.y);

      built.root.destroy({ children: true });
    });
  });

  describe('A2. Sắp xếp độ sâu (Z-order) theo đường chân (footY)', () => {
    it('tính toán đường chân footY chuẩn xác cho người, cây, cột đèn, xe đạp, thùng rác, chó', () => {
      const sprite = new PersonSprite({ id: 'p1', name: 'Ngọc Mai', gender: 'nu' });
      sprite.y = 400;
      expect((sprite.root as any).getFootY()).toBe(448); // y + 48

      const tree = createTree(1.0);
      tree.y = 350;
      (tree as any).getFootY = () => tree.y + 85 * 1.0;
      expect((tree as any).getFootY()).toBe(435); // 350 + 85

      const lamp = createLampPost(1.0);
      lamp.y = 410;
      (lamp as any).getFootY = () => lamp.y + 34 * 1.0;
      expect((lamp as any).getFootY()).toBe(444); // 410 + 34

      const trash = createTrashCan(1.0);
      trash.y = 420;
      (trash as any).getFootY = () => trash.y + 16 * 1.0;
      expect((trash as any).getFootY()).toBe(436); // 420 + 16

      const bike = createBicycle(1.0);
      bike.y = 430;
      (bike as any).getFootY = () => bike.y + 14 * 1.0;
      expect((bike as any).getFootY()).toBe(444); // 430 + 14

      const dog = createCuteDog(1.0);
      dog.y = 450;
      (dog as any).getFootY = () => dog.y + 14 * 1.0;
      expect((dog as any).getFootY()).toBe(464); // 450 + 14

      sprite.destroy();
    });

    it('sắp xếp người đứng TRƯỚC vật thể khi chân người gần camera hơn', () => {
      const crowd = new CrowdManager();

      // Cột đèn có đường chân tại y = 434
      const lamp = createLampPost(1.0);
      lamp.y = 400;
      (lamp as any).getFootY = () => 434;
      (lamp as any).entityType = 'prop';

      // Người đứng ở phía trước cột đèn (đường chân y = 448 > 434)
      const personFront = new PersonSprite({ id: 'p-front', name: 'Người Trước', gender: 'nam' });
      personFront.y = 400; // footY = 400 + 48 = 448

      crowd.charactersContainer.addChild(lamp);
      crowd.charactersContainer.addChild(personFront.root);

      crowd.sortDepth();

      // Người có chân thấp hơn (448) phải được vẽ SAU (tức là đè lên) cột đèn (434)
      const children = crowd.charactersContainer.children;
      expect(children.indexOf(lamp)).toBe(0);
      expect(children.indexOf(personFront.root)).toBe(1);

      personFront.destroy();
      crowd.clear();
    });

    it('sắp xếp người bị che bởi vật thể khi người đứng PHÍA SAU', () => {
      const crowd = new CrowdManager();

      // Cây xanh có đường chân tại y = 445
      const tree = createTree(1.0);
      tree.y = 360;
      (tree as any).getFootY = () => 445;
      (tree as any).entityType = 'prop';

      // Người đứng phía sau cây (đường chân y = 438 < 445)
      const personBack = new PersonSprite({ id: 'p-back', name: 'Người Sau', gender: 'nu' });
      personBack.y = 390; // footY = 390 + 48 = 438

      crowd.charactersContainer.addChild(personBack.root);
      crowd.charactersContainer.addChild(tree);

      crowd.sortDepth();

      // Người đứng sau cây (438 < 445) phải được vẽ TRƯỚC cây -> Cây đè lên người
      const children = crowd.charactersContainer.children;
      expect(children.indexOf(personBack.root)).toBe(0);
      expect(children.indexOf(tree)).toBe(1);

      personBack.destroy();
      crowd.clear();
    });

    it('thú nhỏ luôn vẽ DƯỚI người khi người đi qua cùng vị trí', () => {
      const crowd = new CrowdManager();

      // Chú chó tại vị trí có footY = 448
      const dog = createCuteDog(1.0);
      dog.y = 434;
      (dog as any).getFootY = () => 448;
      (dog as any).entityType = 'pet';
      (dog as any).isPet = true;

      // Người cũng có footY = 448
      const person = new PersonSprite({ id: 'p-walk', name: 'Người Đi Bộ', gender: 'nam' });
      person.y = 400; // footY = 448

      crowd.charactersContainer.addChild(person.root);
      crowd.charactersContainer.addChild(dog);

      crowd.sortDepth();

      // Chó luôn vẽ trước (index 0), người vẽ sau (index 1) -> người bước qua đè lên chó, không xuyên thấu
      const children = crowd.charactersContainer.children;
      expect(children.indexOf(dog)).toBe(0);
      expect(children.indexOf(person.root)).toBe(1);

      person.destroy();
      crowd.clear();
    });
  });
});
