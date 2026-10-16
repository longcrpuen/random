import { describe, it, expect } from 'vitest';
import { Container, Graphics } from 'pixi.js';
import {
  createCherryBlossomTree,
  createTree,
  createPhoenixTree,
  createTerminaliaTree,
  createPalmTree,
  createBougainvilleaTree,
  type CherryBlossomVariant,
} from '../src/world/props';
import { buildNEUBackdropLayers } from '../src/world/neu-backdrop';

describe('PHASE 3i — MỐC L3: TẤT CẢ CÂY ĐỒNG BỘ HOA ANH ĐÀO (3 BIẾN THỂ STYLEKIT)', () => {
  const variants: CherryBlossomVariant[] = ['bloom', 'medium', 'young'];

  it('1. createCherryBlossomTree hỗ trợ đầy đủ 3 biến thể (bloom, medium, young)', () => {
    for (const v of variants) {
      const tree = createCherryBlossomTree(1.0, v);
      expect(tree).toBeInstanceOf(Container);
      expect(tree.label).toBe('CherryBlossomTree');
      expect((tree as any).treeVariant).toBe(v);

      // Con đầu tiên là Graphics vẽ thân gỗ mận và tán hoa StyleKit
      const g = tree.children[0] as Graphics;
      expect(g).toBeInstanceOf(Graphics);

      // Có getFootY bám vỉa hè
      expect(typeof (tree as any).getFootY).toBe('function');
      expect((tree as any).getFootY()).toBeGreaterThan(0);
    }
  });

  it('2. Ba biến thể có đặc tính hình học khác biệt: bloom (nở rộ xòe rộng), medium (vừa vặn chữ S), young (non thon gọn)', () => {
    const bloom = createCherryBlossomTree(1.0, 'bloom');
    const medium = createCherryBlossomTree(1.0, 'medium');
    const young = createCherryBlossomTree(1.0, 'young');

    const bBounds = bloom.getLocalBounds();
    const mBounds = medium.getLocalBounds();
    const yBounds = young.getLocalBounds();

    // Cây nở rộ có tán xòe rộng nhất
    expect(bBounds.width).toBeGreaterThan(mBounds.width);
    // Cây non thon gọn hơn cây vừa
    expect(mBounds.width).toBeGreaterThan(yBounds.width);
  });

  it('3. Mọi hàm tạo cây cũ (createTree, phoenix, terminalia, palm, bougainvillea) đều chuyển hướng trả về hoa anh đào', () => {
    const legacyTrees = [
      { name: 'createTree', fn: createTree, expectedVariant: 'medium' },
      { name: 'createPhoenixTree', fn: createPhoenixTree, expectedVariant: 'bloom' },
      { name: 'createTerminaliaTree', fn: createTerminaliaTree, expectedVariant: 'bloom' },
      { name: 'createPalmTree', fn: createPalmTree, expectedVariant: 'young' },
      { name: 'createBougainvilleaTree', fn: createBougainvilleaTree, expectedVariant: 'bloom' },
    ];

    for (const item of legacyTrees) {
      const tree = item.fn(1.0);
      expect(tree.label, `${item.name} phải trả về CherryBlossomTree`).toBe('CherryBlossomTree');
      expect((tree as any).treeVariant).toBe(item.expectedVariant);
      expect(tree.children[0]).toBeInstanceOf(Graphics);
    }
  });

  it('4. Cảnh NEU (buildNEUBackdropLayers) có 3 cây hoa anh đào ứng với 3 biến thể khác nhau dọc vỉa hè', () => {
    const dummyAssignEntity = (c: Container, getFootY: () => number) => {
      (c as any).getFootY = getFootY;
      return c;
    };

    const res = buildNEUBackdropLayers(1920, 1080, 432, 160, dummyAssignEntity, null);
    const cherryProps = res.props.filter((p) => p.label?.startsWith('prop-cherry'));

    expect(cherryProps.length).toBe(3);
    const variantsInScene = cherryProps.map((p) => (p as any).treeVariant);
    expect(variantsInScene).toContain('bloom');
    expect(variantsInScene).toContain('medium');
    expect(variantsInScene).toContain('young');
  });
});
