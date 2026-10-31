// Mock DOM for Vitest Node.js test environment
export class MockNode {
  public nodeType: number = 1;
  public parentElement: MockElement | null = null;
  public parentNode: MockElement | null = null;
  protected _textContent: string = '';
  get textContent(): string {
    return this._textContent;
  }
  set textContent(v: string) {
    this._textContent = v;
  }
}

export class MockElement extends MockNode {
  public tagName: string;
  public id: string = '';
  public className: string = '';
  private _innerHTML: string = '';
  public children: MockElement[] = [];
  public childNodes: (MockElement | MockNode)[] = [];
  public onclick: ((e: any) => void) | null = null;
  public oninput: ((e: any) => void) | null = null;
  public onchange: ((e: any) => void) | null = null;
  public isConnected: boolean = true;
  private listeners: Record<string, ((e: any) => void)[]> = {};
  private attrs: Record<string, string> = {};

  public style: Record<string, any> = {
    display: '',
    visibility: '',
    position: '',
    zIndex: '',
    top: '',
    bottom: '',
    left: '',
    right: '',
    width: '',
    height: '',
    fontSize: '',
    whiteSpace: '',
    maxWidth: '',
    overflow: '',
    overflowX: '',
    overflowY: '',
    setProperty: (k: string, v: string) => {
      this.style[k] = String(v);
    },
    removeProperty: (k: string) => {
      delete this.style[k];
    },
    getPropertyValue: (k: string) => {
      return this.style[k] || '';
    },
  };

  public scrollWidth: number = 100;
  public clientWidth: number = 100;
  public scrollHeight: number = 40;
  public clientHeight: number = 40;
  public offsetWidth: number = 100;
  public offsetHeight: number = 40;

  public classList = {
    contains: (cls: string) => this.className.split(/\s+/).includes(cls),
    add: (cls: string) => {
      const parts = this.className.split(/\s+/).filter(Boolean);
      if (!parts.includes(cls)) parts.push(cls);
      this.className = parts.join(' ');
    },
    remove: (cls: string) => {
      this.className = this.className.split(/\s+/).filter((c) => c !== cls).join(' ');
    },
    toggle: (cls: string, force?: boolean) => {
      const parts = this.className.split(/\s+/).filter(Boolean);
      const exists = parts.includes(cls);
      const shouldHave = force !== undefined ? force : !exists;
      if (shouldHave && !exists) parts.push(cls);
      else if (!shouldHave && exists) {
        const idx = parts.indexOf(cls);
        parts.splice(idx, 1);
      }
      this.className = parts.join(' ');
      return shouldHave;
    },
  };

  constructor(tag: string = 'div') {
    super();
    this.tagName = tag.toUpperCase();
  }

  static [Symbol.hasInstance](instance: any) {
    return instance && typeof instance === 'object' && 'tagName' in instance;
  }

  private _value: string = '';
  get value(): string {
    if (this.tagName === 'TEXTAREA') {
      return this.textContent;
    }
    if (this.tagName === 'SELECT') {
      const selected = this.children.find((c) => c.hasAttribute('selected')) || this.children[0];
      return this._value || (selected ? (selected as any).value || selected.getAttribute('value') || '' : '');
    }
    return this._value;
  }
  set value(v: string) {
    this._value = String(v);
    if (this.tagName === 'TEXTAREA') {
      this._textContent = String(v);
    }
  }

  get textContent(): string {
    if (this.childNodes.length > 0) {
      return this.childNodes
        .map((c) => (c instanceof MockElement ? c.textContent : (c as any).textContent))
        .filter(Boolean)
        .join(' ')
        .trim();
    }
    return this._textContent;
  }

  set textContent(v: string) {
    this._textContent = v;
    this._innerHTML = v;
    this.childNodes = [];
    this.children = [];
  }

  getAttributeNames(): string[] {
    return Object.keys(this.attrs);
  }

  get innerHTML(): string {
    return this._innerHTML;
  }

  set innerHTML(html: string) {
    this._innerHTML = html;
    this.children = [];
    this.childNodes = [];
    if (!html) return;

    const stack: MockElement[] = [this];
    const voidTags = new Set([
      'AREA', 'BASE', 'BR', 'COL', 'EMBED', 'HR', 'IMG', 'INPUT',
      'LINK', 'META', 'PARAM', 'SOURCE', 'TRACK', 'WBR',
      'CIRCLE', 'ELLIPSE', 'LINE', 'PATH', 'POLYGON', 'POLYLINE', 'RECT', 'STOP'
    ]);

    const tokenRegex = /<(\/?[a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(html)) !== null) {
      if (match[4]) {
        const text = match[4].trim();
        if (text) {
          const textNode = new MockNode();
          textNode.nodeType = 3;
          textNode.textContent = text;
          const current = stack[stack.length - 1]!;
          current.childNodes.push(textNode);
          if (!current._textContent) {
            current._textContent = text;
          } else {
            current._textContent += ' ' + text;
          }
        }
      } else if (match[1]) {
        const rawTag = match[1];
        if (rawTag.startsWith('/')) {
          const closeTag = rawTag.slice(1).toUpperCase();
          for (let i = stack.length - 1; i > 0; i--) {
            if (stack[i]!.tagName === closeTag) {
              stack.length = i;
              break;
            }
          }
        } else {
          const tagName = rawTag.toUpperCase();
          const attrString = match[2] || '';
          const isSelfClosing = match[3] === '/' || voidTags.has(tagName);

          const el = new MockElement(tagName);
          const currentParent = stack[stack.length - 1]!;
          currentParent.appendChild(el);

          const attrRegex = /([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
          let aMatch: RegExpExecArray | null;
          while ((aMatch = attrRegex.exec(attrString)) !== null) {
            const k = aMatch[1];
            if (!k) continue;
            const v =
              aMatch[2] !== undefined
                ? aMatch[2]
                : aMatch[3] !== undefined
                ? aMatch[3]
                : aMatch[4] !== undefined
                ? aMatch[4]
                : '';
            el.setAttribute(k, v);
            if (k === 'id') el.id = v;
            else if (k === 'class') el.className = v;
            else if (k === 'value') (el as any).value = v;
            else if (k === 'src') (el as any).src = v;
            else if (k === 'disabled') (el as any).disabled = true;
            else if (k === 'checked') (el as any).checked = true;
          }

          if (!isSelfClosing) {
            stack.push(el);
          }
        }
      }
    }
  }

  setAttribute(k: string, v: string) {
    this.attrs[k] = String(v);
    if (k === 'id') this.id = String(v);
    if (k === 'class') this.className = String(v);
    if (k === 'disabled') (this as any).disabled = true;
    if (k === 'checked') (this as any).checked = true;
  }
  getAttribute(k: string) {
    return this.attrs[k] ?? null;
  }
  hasAttribute(k: string) {
    return k in this.attrs;
  }
  removeAttribute(k: string) {
    delete this.attrs[k];
    if (k === 'disabled') (this as any).disabled = false;
    if (k === 'checked') (this as any).checked = false;
  }

  addEventListener(event: string, fn: (e: any) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event]!.push(fn);
  }

  removeEventListener(event: string, fn: (e: any) => void) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event]!.filter((f) => f !== fn);
  }

  dispatchEvent(event: any) {
    if (!event.target) event.target = this;
    if (!event.currentTarget) event.currentTarget = this;
    const list = this.listeners[event.type] || [];
    list.forEach((f) => f(event));
    return true;
  }

  scrollIntoView() {}

  click() {
    const evt = {
      target: this,
      currentTarget: this,
      stopPropagation: () => {},
      preventDefault: () => {},
    };
    this.onclick?.(evt);
    this.listeners['click']?.forEach((fn) => fn(evt));
  }

  appendChild<T extends MockElement>(child: T): T {
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  }

  insertBefore<T extends MockElement>(newChild: T, refChild: MockElement | null): T {
    newChild.parentElement = this;
    newChild.parentNode = this;
    if (!refChild) {
      return this.appendChild(newChild);
    }
    const idx = this.children.indexOf(refChild);
    if (idx >= 0) {
      this.children.splice(idx, 0, newChild);
      this.childNodes.splice(idx, 0, newChild);
    } else {
      this.children.push(newChild);
      this.childNodes.push(newChild);
    }
    return newChild;
  }

  removeChild<T extends MockElement>(child: T): T {
    const idx = this.children.indexOf(child);
    if (idx >= 0) {
      this.children.splice(idx, 1);
      this.childNodes.splice(idx, 1);
      child.parentElement = null;
      child.parentNode = null;
    }
    return child;
  }

  remove() {
    this.parentElement?.removeChild(this);
  }

  contains(other: any): boolean {
    if (other === this) return true;
    for (const c of this.children) {
      if (c === other || c.contains(other)) return true;
    }
    return false;
  }

  closest(selector: string): MockElement | null {
    if (this.matches(selector)) return this;
    return this.parentElement?.closest(selector) ?? null;
  }

  matches(selector: string): boolean {
    selector = selector.trim();
    if (selector === '*') return true;

    const compoundMatch = /^([.#]?[a-zA-Z0-9_-]+)?\[([a-zA-Z0-9_-]+)(?:=["']?([^"']*)["']?)?\]$/.exec(selector);
    if (compoundMatch) {
      const base = compoundMatch[1];
      const attr = compoundMatch[2]!;
      const val = compoundMatch[3];
      const baseOk = !base || this.matches(base);
      const attrOk = val !== undefined ? this.getAttribute(attr) === val : this.hasAttribute(attr);
      return baseOk && attrOk;
    }

    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return this.className.split(/\s+/).includes(cls);
    }
    const attrMatch = /^\[([a-zA-Z0-9_-]+)(?:=["']?([^"']*)["']?)?\]$/.exec(selector);
    if (attrMatch) {
      const attr = attrMatch[1]!;
      const val = attrMatch[2];
      if (val !== undefined) return this.getAttribute(attr) === val;
      return this.hasAttribute(attr);
    }
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }

  focus() {}

  getBoundingClientRect() {
    return {
      top: 100,
      bottom: 140,
      left: 100,
      right: 200,
      width: 100,
      height: 40,
      x: 100,
      y: 100,
      toJSON: () => {},
    };
  }

  querySelector(selector: string): MockElement | null {
    const parts = selector.trim().split(/\s+/);
    if (parts.length === 1) {
      return this.findElement((el) => el.matches(parts[0]!));
    }
    const parent = this.findElement((el) => el.matches(parts[0]!));
    if (parent) {
      return parent.querySelector(parts.slice(1).join(' '));
    }
    return null;
  }

  querySelectorAll(selector: string): MockElement[] {
    const parts = selector.trim().split(/\s+/);
    if (parts.length === 1) {
      const res: MockElement[] = [];
      this.collectElements((el) => el.matches(parts[0]!), res);
      return res;
    }
    const parents: MockElement[] = [];
    this.collectElements((el) => el.matches(parts[0]!), parents);
    const res: MockElement[] = [];
    for (const p of parents) {
      res.push(...p.querySelectorAll(parts.slice(1).join(' ')));
    }
    return res;
  }

  private findElement(predicate: (el: MockElement) => boolean): MockElement | null {
    for (const c of this.children) {
      if (predicate(c)) return c;
      const found = c.findElement(predicate);
      if (found) return found;
    }
    return null;
  }

  private collectElements(predicate: (el: MockElement) => boolean, acc: MockElement[]): void {
    for (const c of this.children) {
      if (predicate(c)) {
        acc.push(c);
      }
      c.collectElements(predicate, acc);
    }
  }
}

export function setupMockDOM() {
  const windowListeners: Record<string, ((e: any) => void)[]> = {};
  const htmlEl = new MockElement('html');
  const bodyEl = new MockElement('body');
  htmlEl.appendChild(bodyEl);

  const mockDocument = {
    documentElement: htmlEl,
    body: bodyEl,
    createElement: (tag: string) => new MockElement(tag),
    getElementById: (id: string) => htmlEl.querySelector(`#${id}`),
    querySelectorAll: (sel: string) => htmlEl.querySelectorAll(sel),
    querySelector: (sel: string) => htmlEl.querySelector(sel),
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  (globalThis as any).document = mockDocument;
  (globalThis as any).window = {
    innerWidth: 1920,
    innerHeight: 1080,
    addEventListener: (event: string, fn: (e: any) => void) => {
      if (!windowListeners[event]) windowListeners[event] = [];
      windowListeners[event]!.push(fn);
    },
    removeEventListener: (event: string, fn: (e: any) => void) => {
      if (!windowListeners[event]) return;
      windowListeners[event] = windowListeners[event]!.filter((f) => f !== fn);
    },
    getComputedStyle: (el: any) => el.style || {},
    confirm: () => true,
    alert: () => {},
    setInterval: (fn: any, ms: any) => setInterval(fn, ms),
    clearInterval: (id: any) => clearInterval(id),
    setTimeout: (fn: any, ms: any) => setTimeout(fn, ms),
    clearTimeout: (id: any) => clearTimeout(id),
  };

  let storageMap: Record<string, string> = {};
  const mockLocalStorage = {
    getItem: (k: string) => storageMap[k] ?? null,
    setItem: (k: string, v: string) => {
      storageMap[k] = String(v);
    },
    removeItem: (k: string) => {
      delete storageMap[k];
    },
    clear: () => {
      storageMap = {};
    },
    get length() {
      return Object.keys(storageMap).length;
    },
    key: (idx: number) => Object.keys(storageMap)[idx] ?? null,
  };
  (globalThis as any).localStorage = mockLocalStorage;
  (globalThis as any).window.localStorage = mockLocalStorage;
  class MockDOMNode {
    static TEXT_NODE = 3;
    static ELEMENT_NODE = 1;
  }
  (globalThis as any).Node = MockDOMNode;
  (globalThis as any).HTMLElement = MockElement;
  (globalThis as any).Element = MockElement;
  (globalThis as any).KeyboardEvent = class KeyboardEvent {
    public type: string;
    public key: string;
    public code: string;
    public repeat: boolean;
    constructor(type: string, init?: any) {
      this.type = type;
      this.key = init?.key || '';
      this.code = init?.code || '';
      this.repeat = init?.repeat || false;
    }
  };

  return { mockDocument };
}
