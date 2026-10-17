import { describe, it, expect, beforeEach } from 'vitest';
import { CharacterMatrixModal } from '../src/ui/character-matrix-modal';
import { PoseGalleryModal } from '../src/world/character/pose-gallery';
import { ActorGalleryModal } from '../src/world/actors/gallery-modal';

// Mock DOM Node & Element
class MockElement {
  public tagName: string;
  public id: string = '';
  public className: string = '';
  public children: MockElement[] = [];
  public childNodes: MockElement[] = [];
  public parentNode: MockElement | null = null;
  public parentElement: MockElement | null = null;
  public options: { value: string }[] = [];
  public style: Record<string, string> = {};
  private _innerHTML: string = '';

  constructor(tagName: string = 'div') {
    this.tagName = tagName.toUpperCase();
  }

  get classList() {
    return {
      contains: (c: string) => this.className.split(/\s+/).includes(c),
      add: (c: string) => {
        const parts = this.className.split(/\s+/).filter(Boolean);
        if (!parts.includes(c)) parts.push(c);
        this.className = parts.join(' ');
      },
      remove: (c: string) => {
        this.className = this.className.split(/\s+/).filter((x) => x !== c).join(' ');
      },
      toggle: (c: string, force?: boolean) => {
        if (force === false) this.classList.remove(c);
        else if (force === true) this.classList.add(c);
        else if (this.classList.contains(c)) this.classList.remove(c);
        else this.classList.add(c);
      },
    };
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    // Basic parser for buttons and selects
    const btnRegex = /<(button|select|div|h2|span)[^>]*class=["']([^"']*)["'][^>]*>(.*?)<\/\1>/gis;
    let match: RegExpExecArray | null;
    while ((match = btnRegex.exec(html)) !== null) {
      const tag = match[1]!;
      const cls = match[2]!;
      const inner = match[3]!;
      const el = new MockElement(tag);
      el.className = cls;
      el.parentElement = this;

      if (tag === 'select') {
        const optRegex = /<option\s+value=["']([^"']*)["']/g;
        let optM: RegExpExecArray | null;
        while ((optM = optRegex.exec(inner)) !== null) {
          el.options.push({ value: optM[1]! });
        }
      }

      const idMatch = /id=["']([^"']*)["']/.exec(match[0]);
      if (idMatch) el.id = idMatch[1]!;

      const stateMatch = /data-state=["']([^"']*)["']/.exec(match[0]);
      if (stateMatch) el.setAttribute('data-state', stateMatch[1]!);

      this.children.push(el);
      this.childNodes.push(el);
    }
  }

  private attrs: Record<string, string> = {};
  setAttribute(k: string, v: string) { this.attrs[k] = v; }
  getAttribute(k: string) { return this.attrs[k] || (k === 'class' ? this.className : null); }

  addEventListener() {}
  appendChild(child: MockElement) {
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  }
  removeChild(child: MockElement) {
    this.children = this.children.filter((c) => c !== child);
    this.childNodes = this.childNodes.filter((c) => c !== child);
    child.parentElement = null;
    child.parentNode = null;
    return child;
  }

  querySelector(sel: string): MockElement | null {
    const all = this.querySelectorAll(sel);
    return all[0] || null;
  }

  querySelectorAll(sel: string): MockElement[] {
    const res: MockElement[] = [];
    const check = (el: MockElement) => {
      let match = false;
      if (sel.startsWith('.')) {
        if (el.classList.contains(sel.slice(1))) match = true;
      } else if (sel.startsWith('#')) {
        if (el.id === sel.slice(1)) match = true;
      } else if (sel.startsWith('[data-state]')) {
        if (el.getAttribute('data-state')) match = true;
      } else if (el.tagName.toLowerCase() === sel.toLowerCase()) {
        match = true;
      }
      if (match) res.push(el);
      el.children.forEach(check);
    };
    this.children.forEach(check);
    return res;
  }
}

describe('Phase 4.E — Item 4E-04: Đồng bộ các chế độ Debug F3, F6, F7', () => {
  let mockBody: MockElement;

  beforeEach(() => {
    mockBody = new MockElement('body');
    (globalThis as any).document = {
      body: mockBody,
      createElement: (tag: string) => new MockElement(tag),
      getElementById: (id: string) => mockBody.querySelector('#' + id),
      querySelector: (sel: string) => mockBody.querySelector(sel),
      querySelectorAll: (sel: string) => mockBody.querySelectorAll(sel),
    };
    (globalThis as any).window = {
      innerWidth: 1024,
      innerHeight: 768,
      devicePixelRatio: 1,
    };
  });

  it('CharacterMatrixModal (F3): Có class .cartoon-control trên toàn bộ nút và hỗ trợ các pose mới', () => {
    const host = new MockElement('div');
    mockBody.appendChild(host);

    const modal = new CharacterMatrixModal(host as any);
    (modal as any).render();

    const buttons = host.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
    buttons.forEach((btn) => {
      expect(btn.classList.contains('cartoon-control')).toBe(true);
    });

    const states = host.querySelectorAll('[data-state]').map((b) => b.getAttribute('data-state'));
    expect(states).toContain('walk');
    expect(states).toContain('walkLeft');
    expect(states).toContain('panicRun');
    expect(states).toContain('holdSkirt');
    expect(states).toContain('coverBoxers');
    expect(states).toContain('swim');
    expect(states).toContain('dangle');
    expect(states).toContain('flail');
    expect(states).toContain('boxers');
  });

  it('PoseGalleryModal (F6): Có class .cartoon-control và tùy chọn swim', () => {
    const modal = new PoseGalleryModal();
    (modal as any).createDom();

    const btns = mockBody.querySelectorAll('.pg-filter-btn');
    expect(btns.length).toBeGreaterThan(0);
    btns.forEach((el) => {
      expect(el.classList.contains('cartoon-control')).toBe(true);
    });

    const select = mockBody.querySelector('.pg-pose-select');
    expect(select).not.toBeNull();
    expect(select!.classList.contains('cartoon-control')).toBe(true);
    const options = select!.options.map((o) => o.value);
    expect(options).toContain('swim');
    expect(options).toContain('holdSkirt');
    expect(options).toContain('coverBoxers');

    modal.close();
  });

  it('ActorGalleryModal (F7): Có class .cartoon-control trên toàn bộ filter và effect buttons', () => {
    const modal = new ActorGalleryModal();
    (modal as any).createDom();

    const filterBtns = mockBody.querySelectorAll('.ag-filter-btn');
    expect(filterBtns.length).toBeGreaterThan(0);
    filterBtns.forEach((btn) => {
      expect(btn.classList.contains('cartoon-control')).toBe(true);
    });

    const effectBtns = mockBody.querySelectorAll('.ag-effect-btn');
    expect(effectBtns.length).toBeGreaterThan(0);
    effectBtns.forEach((btn) => {
      expect(btn.classList.contains('cartoon-control')).toBe(true);
    });

    modal.close();
  });
});
