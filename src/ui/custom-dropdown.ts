/**
 * Component Dropdown/Listbox hoạt hình chuẩn phong cách của dự án "Ai Bị Hút?"
 * Tuân thủ nghiêm ngặt DESIGN.md & Phase 3d UI requirements:
 * - Render menu qua Portal gắn trực tiếp vào document.body tránh bị overflow: hidden của thanh điều khiển cắt.
 * - Tự động phát hiện va chạm mép màn hình (drop-up khi thanh bar nằm ở đáy, drop-down khi ở trên).
 * - z-index: 9999 cao hơn thanh điều khiển và popup.
 * - Hỗ trợ chuột, chạm cảm ứng di động, phím mũi tên Lên/Xuống, Enter, Space, Escape.
 * - Chiều cao trigger cố định (~40px) canh thẳng hàng hoàn hảo với các nút hành động.
 * - Sử dụng SVG vector sạch thay cho emoji.
 */

import { icons } from './icons';
import { DOM_Z_INDEX } from '../core/layer-registry';

export interface DropdownOption {
  value: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

export interface CustomDropdownOptions {
  options: DropdownOption[];
  selectedValue?: string;
  placeholder?: string;
  className?: string;
  formatTriggerLabel?: (option: DropdownOption) => string;
  onChange?: (value: string) => void;
}

export class CustomDropdown {
  public root: HTMLElement;
  public trigger: HTMLElement;
  private labelSpan: HTMLElement;
  private arrowSpan: HTMLElement;
  public menu: HTMLElement;
  private options: DropdownOption[] = [];
  private selectedValue: string = '';
  public isOpen: boolean = false;
  private onChangeCallback?: (value: string) => void;
  private formatTriggerLabel?: (option: DropdownOption) => string;
  private focusedIndex: number = -1;

  constructor(opts: CustomDropdownOptions) {
    this.options = opts.options;
    this.selectedValue = opts.selectedValue ?? (this.options[0]?.value || '');
    this.onChangeCallback = opts.onChange;
    this.formatTriggerLabel = opts.formatTriggerLabel;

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
    this.arrowSpan.innerHTML = icons.chevronDown;

    this.trigger.appendChild(this.labelSpan);
    this.trigger.appendChild(this.arrowSpan);
    this.root.appendChild(this.trigger);

    // Menu được quản lý dưới dạng Portal (gắn vào document.body khi mở)
    this.menu = document.createElement('div');
    this.menu.className = 'custom-dropdown-menu custom-dropdown-portal';
    this.menu.setAttribute('role', 'listbox');
    (this.menu as HTMLDivElement & { __customDropdown?: CustomDropdown }).__customDropdown = this;
    if (!this.menu.style) {
      (this.menu as unknown as { style: Record<string, string> }).style = {};
    }
    this.menu.style.display = 'none';

    this.renderMenuItems();
    this.updateTriggerLabel();
    this.bindEvents();
  }

  public setOptions(options: DropdownOption[], keepSelected: boolean = true): void {
    this.options = options;
    if (!keepSelected || !this.options.some((o) => o.value === this.selectedValue)) {
      this.selectedValue = this.options[0]?.value || '';
    }
    this.renderMenuItems();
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

  public refreshLabel(): void {
    this.updateTriggerLabel();
  }

  private updateTriggerLabel(): void {
    const current = this.options.find((o) => o.value === this.selectedValue);
    if (current) {
      this.labelSpan.textContent = this.formatTriggerLabel ? this.formatTriggerLabel(current) : current.label;
    } else {
      this.labelSpan.textContent = this.options[0]?.label || 'Chọn...';
    }
  }

  private renderMenuItems(): void {
    this.menu.innerHTML = '';
    this.options.forEach((opt, idx) => {
      const item = document.createElement('div');
      item.className = `custom-dropdown-item ${opt.value === this.selectedValue ? 'selected' : ''} ${opt.disabled ? 'disabled' : ''}`.trim();
      item.setAttribute('role', 'option');
      item.setAttribute('data-value', opt.value);
      item.setAttribute('data-index', String(idx));
      item.setAttribute('tabindex', '-1');
      if (opt.disabled) {
        item.setAttribute('aria-disabled', 'true');
      }

      const isSel = opt.value === this.selectedValue;
      const iconHtml = opt.icon ? `<span class="item-icon">${opt.icon}</span> ` : '';
      item.innerHTML = `
        <span class="item-text">${iconHtml}${this.escapeHtml(opt.label)}</span>
        <span class="item-check">${isSel ? icons.check : ''}</span>
      `;

      // Hỗ trợ click chuột và cảm ứng touchend (bỏ qua nếu option bị disabled)
      const handleSelect = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        if (opt.disabled) return;
        this.selectOption(opt.value);
      };

      item.addEventListener('click', handleSelect);
      item.addEventListener('touchend', handleSelect);

      this.menu.appendChild(item);
    });
  }

  private updateOptionClasses(): void {
    const items = this.menu.querySelectorAll('.custom-dropdown-item');
    items.forEach((it) => {
      const val = it.getAttribute('data-value');
      const opt = this.options.find((o) => o.value === val);
      const isSel = val === this.selectedValue;
      it.classList.toggle('selected', isSel);
      it.classList.toggle('disabled', Boolean(opt?.disabled));
      const check = it.querySelector('.item-check');
      if (check) check.innerHTML = isSel ? icons.check : '';
    });
  }

  /**
   * Tính toán vị trí portal menu tự động chống tràn & phát hiện va chạm mép màn hình
   */
  private updatePosition(): void {
    if (!this.isOpen || !this.trigger.isConnected) return;

    const triggerRect = this.trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Đo kích thước menu
    this.menu.style.visibility = 'hidden';
    this.menu.style.display = 'flex';
    const menuHeight = this.menu.offsetHeight || 160;
    const menuWidth = Math.max(triggerRect.width, this.menu.offsetWidth || 140);

    const spaceBelow = viewportHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    // Va chạm: Nếu ở dưới không đủ chỗ hoặc trigger nằm ở 35% đáy màn hình -> bung lên trên (drop-up)
    const shouldDropUp = spaceBelow < menuHeight + 12 || triggerRect.bottom > viewportHeight * 0.65;

    const inElevatedModal = this.trigger.closest?.('.modal, .list-modal, .settings-modal, .result-modal, [role="dialog"], .member-row');
    const zIndex = inElevatedModal ? 750 : DOM_Z_INDEX.DROPDOWN_POPOVER;

    this.menu.style.position = 'fixed';
    this.menu.style.zIndex = String(zIndex);

    if (shouldDropUp && spaceAbove > 80) {
      this.menu.style.top = 'auto';
      this.menu.style.bottom = `${viewportHeight - triggerRect.top + 6}px`;
      this.menu.classList.add('drop-up');
      this.menu.classList.remove('drop-down');
    } else {
      this.menu.style.bottom = 'auto';
      this.menu.style.top = `${triggerRect.bottom + 6}px`;
      this.menu.classList.add('drop-down');
      this.menu.classList.remove('drop-up');
    }

    // Căn giữa ngang theo trigger và giới hạn trong màn hình
    const btnCenterX = triggerRect.left + triggerRect.width * 0.5;
    let targetLeft = Math.round(btnCenterX - menuWidth * 0.5);
    targetLeft = Math.max(14, Math.min(viewportWidth - menuWidth - 14, targetLeft));

    this.menu.style.left = `${targetLeft}px`;
    this.menu.style.minWidth = `${triggerRect.width}px`;
    this.menu.style.maxWidth = `min(90vw, 360px)`;
    this.menu.style.visibility = 'visible';
  }

  public open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.root.classList.add('is-open');
    this.root.classList.add('open');
    this.root.setAttribute('aria-expanded', 'true');
    this.root.setAttribute('data-open', 'true');
    const row = this.trigger.closest?.('.member-row');
    if (row) {
      row.classList.add('dropdown-active');
    }
    this.focusedIndex = this.options.findIndex((o) => o.value === this.selectedValue);

    // Gắn vào body (Portal)
    if (!this.menu.parentElement) {
      document.body.appendChild(this.menu);
    }
    // 4V-12: Khởi tạo với visibility hidden và kích thước đo tự do để không bị méo/lệch ở frame đầu
    this.menu.style.position = 'fixed';
    this.menu.style.width = 'max-content';
    this.menu.style.maxWidth = 'min(92vw, 480px)';
    this.menu.style.visibility = 'hidden';
    this.menu.style.display = 'flex';
    this.menu.style.left = '0px';
    this.menu.style.top = '0px';
    this.menu.style.transform = 'none';

    this.updatePosition();
    this.highlightFocused();

    // 4V-12: Căn chỉnh lại ở frame kế tiếp để đảm bảo kích thước thực tế chính xác 100%
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (this.isOpen) {
          this.updatePosition();
          this.menu.style.visibility = 'visible';
        }
      });
    } else {
      this.menu.style.visibility = 'visible';
    }

    // Lắng nghe sự kiện ngoài để đóng
    window.addEventListener('resize', this.handleWindowChange, { passive: true });
    window.addEventListener('scroll', this.handleWindowChange, { passive: true });
    document.addEventListener('pointerdown', this.handleOutsidePointer, true);
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    this.root.classList.remove('open');
    this.root.setAttribute('aria-expanded', 'false');
    this.root.removeAttribute('data-open');
    const row = this.trigger.closest?.('.member-row');
    if (row) {
      row.classList.remove('dropdown-active');
    }

    this.menu.style.display = 'none';
    if (this.menu.parentElement) {
      this.menu.parentElement.removeChild(this.menu);
    }

    window.removeEventListener('resize', this.handleWindowChange);
    window.removeEventListener('scroll', this.handleWindowChange);
    document.removeEventListener('pointerdown', this.handleOutsidePointer, true);
  }

  public toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private selectOption(value: string): void {
    const opt = this.options.find((o) => o.value === value);
    if (opt?.disabled) return;
    this.setValue(value, true);
    this.close();
    // 4V-11: Bỏ focus khỏi trigger để khi ấn Space tiếp theo sẽ Roll ngay thay vì mở lại dropdown!
    if (
      typeof document !== 'undefined' &&
      document.activeElement &&
      typeof (document.activeElement as HTMLElement).blur === 'function'
    ) {
      (document.activeElement as HTMLElement).blur();
    }
  }

  private handleWindowChange = () => {
    if (this.isOpen) {
      this.updatePosition();
    }
  };

  private handleOutsidePointer = (e: PointerEvent) => {
    const target = e.target as Node;
    if (!this.root.contains(target) && !this.menu.contains(target)) {
      this.close();
    }
  };

  private bindEvents(): void {
    // Hỗ trợ bấm chuột và cảm ứng trên trigger
    this.trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });

    // Bàn phím: Mũi tên, Enter, Space, Escape
    this.root.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else if (this.focusedIndex >= 0 && this.focusedIndex < this.options.length) {
          const opt = this.options[this.focusedIndex];
          if (opt && !opt.disabled) this.selectOption(opt.value);
        }
      } else if (e.key === 'Escape') {
        if (this.isOpen) {
          e.preventDefault();
          e.stopPropagation();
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
    });
  }

  private highlightFocused(): void {
    const items = this.menu.querySelectorAll('.custom-dropdown-item');
    items.forEach((it, idx) => {
      it.classList.toggle('focused', idx === this.focusedIndex);
      if (idx === this.focusedIndex) {
        if (typeof (it as HTMLElement).scrollIntoView === 'function') {
          (it as HTMLElement).scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }

  private escapeHtml(str: string): string {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  public destroy(): void {
    this.close();
    if (typeof this.root.remove === 'function') {
      this.root.remove();
    } else if (this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
  }
}

export interface ReplaceSelectOptions {
  onChange?: (val: string) => void;
  formatTriggerLabel?: (option: DropdownOption) => string;
  className?: string;
}

/**
 * Hàm tiện ích biến đổi một thẻ <select> HTML thành CustomDropdown hoạt hình portal
 */
export function replaceSelectWithDropdown(
  selectEl: HTMLSelectElement,
  optionsOrChange?: ((val: string) => void) | ReplaceSelectOptions
): CustomDropdown {
  const onChange = typeof optionsOrChange === 'function' ? optionsOrChange : optionsOrChange?.onChange;
  const formatTriggerLabel = typeof optionsOrChange === 'object' ? optionsOrChange?.formatTriggerLabel : undefined;
  const extraClass = typeof optionsOrChange === 'object' ? optionsOrChange?.className : undefined;

  const optionNodes = selectEl.querySelectorAll ? selectEl.querySelectorAll('option') : [];
  const options: DropdownOption[] = [];
  for (let i = 0; i < optionNodes.length; i++) {
    const opt = optionNodes[i] as HTMLOptionElement;
    const isDisabled = Boolean(opt.disabled || (opt.hasAttribute && opt.hasAttribute('disabled')));
    const icon = opt.getAttribute ? opt.getAttribute('data-icon') || undefined : undefined;
    options.push({
      value: opt.value ?? opt.getAttribute('value') ?? '',
      label: (opt.text ?? opt.textContent ?? '').trim(),
      icon,
      disabled: isDisabled,
    });
  }

  const customDd = new CustomDropdown({
    options,
    selectedValue: (selectEl.value && selectEl.value !== '') ? selectEl.value : (options[0]?.value || ''),
    className: `${selectEl.className ?? ''} ${extraClass ?? ''}`.trim(),
    formatTriggerLabel,
    onChange: (val) => {
      selectEl.value = val;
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

  const parent = selectEl.parentNode ?? selectEl.parentElement;
  if (parent && typeof parent.insertBefore === 'function') {
    parent.insertBefore(customDd.root, selectEl.nextSibling ?? null);
  } else if (parent && typeof parent.appendChild === 'function') {
    parent.appendChild(customDd.root);
  }

  return customDd;
}
