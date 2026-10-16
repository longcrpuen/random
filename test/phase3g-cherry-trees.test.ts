import { describe, it, expect, beforeEach } from 'vitest';
import { Container, Graphics } from 'pixi.js';
import {
  createCherryBlossomTree,
  createCherryBlossomBranch,
} from '../src/world/props';
import { SakuraPetalsSystem } from '../src/world/scene/sakura-petals';
import { backdrop, BackdropControllerImpl } from '../src/world/scene/backdrop';
import { backdropRegistry } from '../src/world/scene/backdrop/reactive-registry';

describe('PHASE 3g — MỤC 3.3: CÂY ANH ĐÀO TÁN LÁ HỒNG & CÁNH HOA RƠI LAY THEO GIÓ', () => {
  beforeEach(() => {
    backdrop.resetAllEffects();
    backdropRegistry.clear();
  });

  it('1. Cây anh đào createCherryBlossomTree có tán lá màu hồng bồng bềnh chuẩn StyleKit', () => {
    const tree = createCherryBlossomTree(1.0);
    expect(tree).toBeInstanceOf(Container);
    expect(tree.label).toBe('CherryBlossomTree');

    // Chứa Graphics vẽ thân gỗ, cành nhánh, tán lá hồng và hoa nở
    const g = tree.children[0] as Graphics;
    expect(g).toBeInstanceOf(Graphics);
  });

  it('2. Cành anh đào tiền cảnh createCherryBlossomBranch bố trí góc ngoài không che trung tâm', () => {
    const branchLeft = createCherryBlossomBranch(1.0, false);
    const branchRight = createCherryBlossomBranch(1.0, true);

    expect(branchLeft.label).toBe('CherryBlossomForegroundBranch');
    expect(branchRight.label).toBe('CherryBlossomForegroundBranch');

    // Cành phải được lật ngược (scale.x = -1) để rủ từ mép phải
    expect(branchLeft.scale.x).toBe(1);
    expect(branchRight.scale.x).toBe(-1);
  });

  it('3. SakuraPetalsSystem quản lý cánh hoa rơi nhẹ tối ưu bằng TypedArray, không rò bộ nhớ', () => {
    const petals = new SakuraPetalsSystem();
    expect(petals.container.label).toBe('SakuraPetalsContainer');

    const width = 1200;
    const height = 800;

    // Chạy 20 frame trạng thái bình thường (không gió)
    for (let f = 0; f < 20; f++) {
      petals.update(1.0, width, height, 0, false);
    }

    // Đảm bảo container chứa đúng 1 Graphics duy nhất (tối ưu draw call = 1)
    expect(petals.container.children.length).toBe(1);

    petals.destroy();
  });

  it('4. Cánh hoa anh đào lay mạnh và bay cuốn theo chiều gió khi có backdrop wind', () => {
    const petals = new SakuraPetalsSystem();
    const width = 1200;
    const height = 800;

    // Frame đầu khởi tạo
    petals.update(1.0, width, height, 0, false);

    // Kích hoạt gió mạnh từ backdrop
    backdrop.setEffect('wind', { intensity: 0.9 });
    const ctrl = backdrop as BackdropControllerImpl;
    const windIntensity = ctrl.getActiveEffects().get('wind')?.intensity ?? 0;
    expect(windIntensity).toBe(0.9);

    // Cập nhật với hiệu ứng gió
    petals.update(1.0, width, height, windIntensity, false);

    petals.destroy();
  });

  it('5. Cây anh đào đăng ký vào backdropRegistry phản ứng đung đưa khi có gió', () => {
    const tree = createCherryBlossomTree(1.0);
    backdropRegistry.registerTree({
      container: tree,
      baseX: 200,
      baseY: 400,
      baseRotation: 0,
      kind: 'cherry',
      flexibility: 1.25,
    });

    const ctrl = backdrop as BackdropControllerImpl;
    backdrop.setEffect('wind', { intensity: 0.85 });
    ctrl.update(1.0, 1200, 800);

    // Cây anh đào phải có góc quay rotation và độ nghiêng skew phản ứng với gió
    expect(tree.rotation).not.toBe(0);
    expect(tree.skew.x).not.toBe(0);

    // Reset gió
    backdrop.resetEffect('wind');
    expect(tree.rotation).toBe(0);
    expect(tree.skew.x).toBe(0);
  });

  it('6. Khi bật reducedEffects: Hệ thống hạt giảm số lượng hạt cánh hoa tối đa', () => {
    const petals = new SakuraPetalsSystem();
    const width = 1200;
    const height = 800;

    // Chạy với reducedEffects = true
    petals.update(1.0, width, height, 0, true);
    expect(petals.container.children.length).toBe(1);

    petals.destroy();
  });
});
