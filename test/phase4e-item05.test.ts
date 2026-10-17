import { describe, it, expect } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  drawMysticPinkPedestal,
  drawOrnateSwirlingCloud,
  drawDemonHunterBackPack,
} from '../src/modes/aura-dog/aura-dog-actor';
import { LotusPedestalEffect } from '../src/modes/aura-dog/index';

describe('4E-05: Cụ Chó Chainsaw Man Vibe & Mystic Pink Pedestal', () => {
  it('drawMysticPinkPedestal vẽ bệ nâng ấn chú và dải lụa hồng không throw', () => {
    const gfx = new Graphics();
    expect(() => drawMysticPinkPedestal(gfx, 100, 200, 1.5, 0)).not.toThrow();
    expect(gfx.context.instructions.length).toBeGreaterThan(0);
  });

  it('drawOrnateSwirlingCloud vẽ mây cuộn phù thế không throw', () => {
    const gfx = new Graphics();
    expect(() => drawOrnateSwirlingCloud(gfx, 2.0, 38)).not.toThrow();
    expect(gfx.context.instructions.length).toBeGreaterThan(0);
  });

  it('drawDemonHunterBackPack vẽ tráp phong ấn bùa chú Ofuda không throw', () => {
    const gfx = new Graphics();
    expect(() => drawDemonHunterBackPack(gfx, 1.2, 1.0)).not.toThrow();
    expect(gfx.context.instructions.length).toBeGreaterThan(0);
  });

  it('LotusPedestalEffect khởi tạo và updatePedestal thành công', () => {
    const pedestal = new LotusPedestalEffect();
    expect(pedestal.label).toBe('LotusPedestalEffect');
    expect(() => pedestal.drawPedestal(1.0, 0)).not.toThrow();
    expect(pedestal.pedestalGfx.context.instructions.length).toBeGreaterThan(0);
  });
});
