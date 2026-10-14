/**
 * Component Dropdown/Listbox hoạt hình chuẩn phong cách của dự án
 * Thay thế hoàn toàn <select> mặc định của trình duyệt:
 * - Bo góc 12px, viền mận đậm 2.5px (#6B3A5B)
 * - Đổ bóng hoạt hình 0 3px 0 #6B3A5B
 * - Hover / Focus màu hồng (#FFB3C6 / #FFE5EC)
 * - Mũi tên tam giác xoay khi mở
 * - Hỗ trợ đầy đủ phím mũi tên Lên/Xuống, Enter, Space, Escape
 * - Thân thiện với cảm ứng trên điện thoại (tap target >= 40px)
 */

export interface DropdownOption {
  value: string;
  label: string;
  icon?: string;
}

export interface CustomDropdownOptions {
  options: DropdownOption[];
  selectedValue?: string;
  placeholder?: string;
  className?: string;
  onChange?: (value: string) => void;
}

export class CustomDropdown {
  public root: HTMLElement;
  private trigger: HTMLElement;
  private labelSpan: HTMLElement;
  private arrowSpan: HTMLElement;
  private menu: HTMLElement;
  private options: DropdownOption[] = [];
  private selectedValue: string = '';
  public isOpen: boolean = false;
  private onChangeCallback?: (value: string) => void;
  private focusedIndex: number = -1;

  constructor(opts: CustomDropdownOptions) {
    this.options = opts.options;
    this.selectedValue = opts.selectedValue ?? (this.options[0]?.value || '');
    this.onChangeCallback = opts.onChange;

    this.root = document.createElement('div');
    this.root.className = `custom-dropdown-root ${opts.className || ''}`.trim();
    this.root.setAttribute('role', 'combobox');
    this.root.setAttribute('aria-expanded', 'false');
    this.root.setAttribute('tabindex', '0');

    this.trigger = document.createElement('div');
    this.trigger.className = 'custom-dropdown-trigger';

    this.labelSpan = document.createElement('span');
    this.labelSpan.className = 'custom-dropdown-label';

    this.arrowSpan = document.createElement('span');
    this.arrowSpan.className = 'custom-dropdown-arrow';
    this.arrowSpan.textContent = '▼';

    this.trigger.appendChild(this.labelSpan);
    this.trigger.appendChild(this.arrowSpan);
    this.root.appendChild(this.trigger);

    this.menu = document.createElement('div');
    this.menu.className = 'custom-dropdown-menu';
    this.menu.setAttribute('role', 'listbox');
    this.root.appendChild(this.menu);

    this.renderMenu();
    this.updateTriggerLabel();
    this.bindEvents();
  }

  public setOptions(options: DropdownOption[], keepSelected: boolean = true): void {
    this.options = options;
    if (!keepSelected || !this.options.some((o) => o.value === this.selectedValue)) {
      this.selectedValue = this.options[0]?.value || '';
    }
    this.renderMenu();
    this.updateTriggerLabel();
  }

  public setValue(val: string, triggerChange: boolean = true): void {
    if (this.selectedValue !== val) {
      this.selectedValue = val;
      this.updateTriggerLabel();
      this.updateOptionClasses();
      if (triggerChange && this.onChangeCallback) {
        this.onChangeCallback(val);
      }
    }
  }

  public getValue(): string {
    return this.selectedValue;
  }

  private updateTriggerLabel(): void {
    const current = this.options.find((o) => o.value === this.selectedValue);
    if (current) {
      this.labelSpan.textContent = `${current.icon ? current.icon + ' ' : ''}${current.label}`;
    } else {
      this.labelSpan.textContent = this.options[0]?.label || 'Chọn...';
    }
  }

  private renderMenu(): void {
    this.menu.innerHTML = '';
    this.options.forEach((opt, idx) => {
      const item = document.createElement('div');
      item.className = `custom-dropdown-item ${opt.value === this.selectedValue ? 'selected' : ''}`;
      item.setAttribute('role', 'option');
      item.setAttribute('data-value', opt.value);
      item.setAttribute('data-index', String(idx));
      item.innerHTML = `
        <span class="item-text">${opt.icon ? opt.icon + ' ' : ''}${this.escapeHtml(opt.label)}</span>
        <span class="item-check">${opt.value === this.selectedValue ? '✓' : ''}</span>
      `;

      item.onclick = (e) => {
        e.stopPropagation();
        this.selectOption(opt.value);
      };

      this.menu.appendChild(item);
    });
  }

  private updateOptionClasses(): void {
    const items = this.menu.querySelectorAll('.custom-dropdown-item');
    items.forEach((it) => {
      const val = it.getAttribute('data-value');
      const isSel = val === this.selectedValue;
      it.classList.toggle('selected', isSel);
      const check = it.querySelector('.item-check');
      if (check) check.textContent = isSel ? '✓' : '';
    });
  }

  public open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.root.classList.add('is-open');
    this.root.setAttribute('aria-expanded', 'true');
    this.focusedIndex = this.options.findIndex((o) => o.value === this.selectedValue);

    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', this.handleOutsideClick, true);
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    this.root.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', this.handleOutsideClick, true);
  }

  public toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private selectOption(value: string): void {
    this.setValue(value, true);
    this.close();
    this.root.focus();
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (!this.root.contains(e.target as Node)) {
      this.close();
    }
  };

  private bindEvents(): void {
    this.trigger.onclick = (e) => {
      e.stopPropagation();
      this.toggle();
    };

    this.root.onkeydown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else if (this.focusedIndex >= 0 && this.focusedIndex < this.options.length) {
          const opt = this.options[this.focusedIndex];
          if (opt) this.selectOption(opt.value);
        }
      } else if (e.key === 'Escape') {
        if (this.isOpen) {
          e.preventDefault();
          this.close();
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this.focusedIndex = Math.min(this.options.length - 1, this.focusedIndex + 1);
          this.highlightFocused();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this.focusedIndex = Math.max(0, this.focusedIndex - 1);
          this.highlightFocused();
        }
      }
    };
  }

  private highlightFocused(): void {
    const items = this.menu.querySelectorAll('.custom-dropdown-item');
    items.forEach((it, idx) => {
      it.classList.toggle('focused', idx === this.focusedIndex);
      if (idx === this.focusedIndex) {
        (it as HTMLElement).scrollIntoView({ block: 'nearest' });
      }
    });
  }

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  public destroy(): void {
    document.removeEventListener('click', this.handleOutsideClick, true);
    this.root.remove();
  }
}

/**
 * Hàm tiện ích biến đổi một thẻ <select> HTML thành CustomDropdown hoạt hình
 */
export function replaceSelectWithDropdown(
  selectEl: HTMLSelectElement,
  onChange?: (val: string) => void
): CustomDropdown {
  const optionNodes = selectEl.querySelectorAll ? selectEl.querySelectorAll('option') : [];
  const options: DropdownOption[] = [];
  for (let i = 0; i < optionNodes.length; i++) {
    const opt = optionNodes[i] as HTMLOptionElement;
    options.push({
      value: opt.value ?? opt.getAttribute('value') ?? '',
      label: opt.text ?? opt.textContent ?? '',
    });
  }

  const customDd = new CustomDropdown({
    options,
    selectedValue: (selectEl as any).value ?? options[0]?.value ?? '',
    className: (selectEl as any).className ?? '',
    onChange: (val) => {
      (selectEl as any).value = val;
      if (typeof selectEl.dispatchEvent === 'function') {
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      onChange?.(val);
    },
  });

  // Ẩn <select> gốc và chèn customDd ngay cạnh
  if (selectEl.style) {
    selectEl.style.display = 'none';
  } else if (typeof selectEl.setAttribute === 'function') {
    selectEl.setAttribute('style', 'display: none;');
  }

  const parent = selectEl.parentNode ?? (selectEl as any).parentElement;
  if (parent && typeof parent.insertBefore === 'function') {
    parent.insertBefore(customDd.root, (selectEl as any).nextSibling ?? null);
  } else if (parent && typeof parent.appendChild === 'function') {
    parent.appendChild(customDd.root);
  }

  return customDd;
}
