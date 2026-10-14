import { store } from '../core/store';
import { processAvatarImage } from '../core/db';
import type { Gender } from '../core/types';
import { replaceSelectWithDropdown } from './custom-dropdown';
import { listPresets, setPreset, setAvatar, clearAvatar } from './avatar-presets';

export class ListModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private activePresetPopover: HTMLElement | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public open(): void {
    this.isOpen = true;
    this.render();
  }

  public close(): void {
    this.closePresetPopover();
    this.isOpen = false;
    this.container.innerHTML = '';
  }

  private closePresetPopover(): void {
    if (this.activePresetPopover) {
      this.activePresetPopover.remove();
      this.activePresetPopover = null;
    }
  }

  private render(): void {
    if (!this.isOpen) return;
    this.closePresetPopover();

    const state = store.getState();
    const activeList = store.getActiveList();
    const lists = state.lists;

    const listOptionsHtml = lists
      .map(
        (l) =>
          `<option value="${l.id}" ${l.id === state.activeListId ? 'selected' : ''}>${this.escapeHtml(
            l.name
          )} (${l.persons.length} người)</option>`
      )
      .join('');

    const membersHtml = activeList.persons
      .map((p, idx) => {
        const avatarImg = p.avatar
          ? `<img src="${p.avatar}" class="member-avatar-img" alt="${this.escapeHtml(p.name)}" />`
          : `<div class="member-avatar-placeholder">${p.gender === 'nu' ? '♀' : p.gender === 'nam' ? '♂' : '★'}</div>`;

        return `
          <div class="member-row" data-id="${p.id}">
            <span class="member-index">#${idx + 1}</span>
            <div class="member-avatar-box">
              ${avatarImg}
              <button class="btn-avatar-preset" data-id="${p.id}" title="Chọn nhân vật dựng sẵn (bò sữa, mèo mướp, thỏ, vịt, gấu)">🎨</button>
              <label class="btn-avatar-upload" title="Tải tệp ảnh avatar riêng">
                📷
                <input type="file" accept="image/*" class="avatar-file-input" data-id="${p.id}" style="display:none;" />
              </label>
              <button class="btn-avatar-paste" data-id="${p.id}" title="Dán ảnh hoặc nhập link ảnh (vd: ảnh con bò)">📋</button>
              ${
                p.avatar
                  ? `<button class="btn-avatar-remove" data-id="${p.id}" title="Xóa ảnh riêng">✕</button>`
                  : ''
              }
            </div>

            <input type="text" class="member-name-input" data-id="${p.id}" value="${this.escapeHtml(
          p.name
        )}" placeholder="Tên thành viên" />

            <div class="member-gender-wrapper">
              <select class="member-gender-select" data-id="${p.id}">
                <option value="nu" ${p.gender === 'nu' ? 'selected' : ''}>Nữ</option>
                <option value="nam" ${p.gender === 'nam' ? 'selected' : ''}>Nam</option>
                <option value="khac" ${p.gender === 'khac' ? 'selected' : ''}>Khác</option>
              </select>
            </div>

            <div class="member-weight-box" title="Trọng số bốc thăm">
              <span>x</span>
              <input type="number" min="1" max="10" class="member-weight-input" data-id="${
                p.id
              }" value="${p.weight || 1}" />
            </div>

            <button class="member-status-btn ${p.alive ? 'alive' : 'dead'}" data-id="${p.id}" title="Nhấn để đổi trạng thái">
              ${p.alive ? 'Sống' : 'Loại'}
            </button>

            <button class="member-delete-btn" data-id="${p.id}" title="Xóa khỏi danh sách">🗑️</button>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="modal-backdrop" id="list-modal-backdrop">
        <div class="modal-panel list-manager-panel" role="dialog" aria-modal="true" aria-label="Quản lý danh sách người chơi">
          <div class="modal-header">
            <h2 class="modal-title">📋 Quản Lý Danh Sách</h2>
            <button class="modal-close-btn" id="btn-close-list-modal">✕</button>
          </div>

          <div class="modal-body">
            <!-- THANH CHỌN & THAO TÁC DANH SÁCH -->
            <div class="list-selector-row">
              <label class="list-select-label">
                Danh sách:
                <select id="select-active-list" class="styled-select">
                  ${listOptionsHtml}
                </select>
              </label>

              <div class="list-btn-group">
                <button id="btn-create-new-list" class="btn-pill-action">➕ Tạo mới</button>
                <button id="btn-rename-list" class="btn-pill-action">✏️ Đổi tên</button>
                <button id="btn-delete-list" class="btn-pill-action danger" ${
                  lists.length <= 1 ? 'disabled' : ''
                }>🗑️ Xóa</button>
                <button id="btn-revive-current-list" class="btn-pill-action">✨ Hồi sinh tất cả</button>
              </div>
            </div>

            <!-- KHUNG DÁN VĂN BẢN NHANH -->
            <details class="paste-import-box">
              <summary class="paste-summary">📥 Nhập nhanh bằng dán văn bản (Mỗi dòng "Tên, nam/nữ/khác")</summary>
              <div class="paste-content">
                <textarea id="import-textarea" class="import-textarea" rows="4" placeholder="Ví dụ:&#10;Ngọc Mai, nu&#10;Hoàng Nam, nam&#10;Bảo Vy"></textarea>
                <div class="paste-actions">
                  <button id="btn-import-replace" class="btn-pill-action">Ghi đè danh sách</button>
                  <button id="btn-import-append" class="btn-pill-action">Thêm vào đuôi</button>
                </div>
              </div>
            </details>

            <!-- DANH SÁCH THÀNH VIÊN CHI TIẾT -->
            <div class="members-table-container">
              <div class="members-header-bar">
                <span style="font-weight:700;">Thành viên (${activeList.persons.length})</span>
                <button id="btn-add-single-member" class="btn-pill-action">➕ Thêm người</button>
              </div>
              <div class="members-rows-list">
                ${membersHtml}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    // Đóng modal
    const closeBtn = document.getElementById('btn-close-list-modal');
    if (closeBtn) closeBtn.onclick = () => this.close();

    const backdrop = document.getElementById('list-modal-backdrop');
    if (backdrop) {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) this.close();
      };
    }

    // Đổi danh sách qua custom dropdown
    const selectList = document.getElementById('select-active-list') as HTMLSelectElement | null;
    if (selectList) {
      replaceSelectWithDropdown(selectList, (val) => {
        store.setActiveList(val);
        this.render();
      });
    }

    // Tạo danh sách mới
    const createBtn = document.getElementById('btn-create-new-list');
    if (createBtn) {
      createBtn.onclick = () => {
        const name = prompt('Nhập tên danh sách mới:', 'Danh sách mới');
        if (name && name.trim()) {
          store.createList(name);
          this.render();
        }
      };
    }

    // Đổi tên danh sách
    const renameBtn = document.getElementById('btn-rename-list');
    if (renameBtn) {
      renameBtn.onclick = () => {
        const currentList = store.getActiveList();
        const newName = prompt('Đổi tên danh sách:', currentList.name);
        if (newName && newName.trim()) {
          store.renameList(currentList.id, newName);
          this.render();
        }
      };
    }

    // Xóa danh sách
    const deleteListBtn = document.getElementById('btn-delete-list');
    if (deleteListBtn) {
      deleteListBtn.onclick = () => {
        const currentList = store.getActiveList();
        if (confirm(`Bạn có chắc muốn xóa danh sách "${currentList.name}"?`)) {
          store.deleteList(currentList.id);
          this.render();
        }
      };
    }

    // Hồi sinh tất cả trong danh sách
    const reviveBtn = document.getElementById('btn-revive-current-list');
    if (reviveBtn) {
      reviveBtn.onclick = () => {
        store.reviveAll();
        this.render();
      };
    }

    // Thêm 1 người
    const addSingleBtn = document.getElementById('btn-add-single-member');
    if (addSingleBtn) {
      addSingleBtn.onclick = () => {
        store.addPerson({
          name: 'Bạn mới',
          gender: 'nu',
          weight: 1,
          alive: true,
        });
        this.render();
      };
    }

    // Nhập từ textarea
    const importReplaceBtn = document.getElementById('btn-import-replace');
    const importAppendBtn = document.getElementById('btn-import-append');
    const textarea = document.getElementById('import-textarea') as HTMLTextAreaElement | null;

    if (textarea) {
      if (importReplaceBtn) {
        importReplaceBtn.onclick = () => {
          if (!textarea.value.trim()) return;
          store.importPersons(textarea.value, true);
          textarea.value = '';
          this.render();
        };
      }
      if (importAppendBtn) {
        importAppendBtn.onclick = () => {
          if (!textarea.value.trim()) return;
          store.importPersons(textarea.value, false);
          textarea.value = '';
          this.render();
        };
      }
    }

    // Sửa tên, giới tính, trọng số, trạng thái và xóa người
    this.container.querySelectorAll('.member-name-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const id = target.getAttribute('data-id');
        if (id) store.updatePerson(id, { name: target.value.trim() || 'Bạn giấu tên' });
      });
    });

    // Thay thế giới tính bằng custom dropdown
    this.container.querySelectorAll('.member-gender-select').forEach((sel) => {
      const selectEl = sel as HTMLSelectElement;
      const id = selectEl.getAttribute('data-id');
      if (id) {
        replaceSelectWithDropdown(selectEl, (val) => {
          store.updatePerson(id, { gender: val as Gender });
        });
      }
    });

    this.container.querySelectorAll('.member-weight-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const id = target.getAttribute('data-id');
        const val = parseInt(target.value, 10);
        if (id && !isNaN(val)) store.updatePerson(id, { weight: Math.max(1, Math.min(10, val)) });
      });
    });

    this.container.querySelectorAll('.member-status-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (id) {
          const person = store.getState().persons.find((p) => p.id === id);
          if (person) store.updatePerson(id, { alive: !person.alive });
          this.render();
        }
      });
    });

    this.container.querySelectorAll('.member-delete-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (id && confirm('Xóa thành viên này khỏi danh sách?')) {
          store.deletePerson(id);
          this.render();
        }
      });
    });

    // Chọn nhân vật dựng sẵn (bò sữa, mèo mướp, thỏ, vịt, gấu)
    this.container.querySelectorAll('.btn-avatar-preset').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = e.currentTarget as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (!id) return;
        this.showPresetPicker(target, id);
      });
    });

    // Upload & Xóa Avatar Custom
    this.container.querySelectorAll('.avatar-file-input').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const target = e.target as HTMLInputElement;
        const id = target.getAttribute('data-id');
        const file = target.files?.[0];
        if (id && file) {
          try {
            const processedDataUrl = await processAvatarImage(file);
            await setAvatar(id, processedDataUrl);
            this.render();
          } catch (err) {
            alert('Lỗi khi nạp ảnh: ' + (err as Error).message);
          }
        }
      });
    });

    this.container.querySelectorAll('.btn-avatar-paste').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const target = e.target as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (!id) return;

        let pastedUrl = '';
        if (navigator.clipboard && navigator.clipboard.readText) {
          try {
            const clipText = await navigator.clipboard.readText();
            if (clipText && (clipText.startsWith('http') || clipText.startsWith('data:image'))) {
              pastedUrl = clipText.trim();
            }
          } catch {
            // Không có quyền clipboard tự động, dùng prompt
          }
        }

        if (!pastedUrl) {
          const input = prompt('Dán link ảnh hoặc Data URL (vd: ảnh con bò png/jpg):', '');
          if (input && input.trim()) {
            pastedUrl = input.trim();
          }
        }

        if (pastedUrl) {
          try {
            const processedDataUrl = await processAvatarImage(pastedUrl);
            await setAvatar(id, processedDataUrl);
            this.render();
          } catch (err) {
            alert('Lỗi khi nạp ảnh dán: ' + (err as Error).message);
          }
        }
      });
    });

    this.container.querySelectorAll('.btn-avatar-remove').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const target = e.target as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (id) {
          await clearAvatar(id);
          this.render();
        }
      });
    });
  }

  private showPresetPicker(anchorEl: HTMLElement, personId: string): void {
    this.closePresetPopover();

    const presets = listPresets();
    const popover = document.createElement('div');
    popover.className = 'preset-picker-popover';

    presets.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-opt-btn';
      btn.innerHTML = `<span style="font-size:16px;">${p.emoji}</span> <span>${this.escapeHtml(
        p.name
      )}</span>`;
      btn.title = p.description;
      btn.onclick = (e) => {
        e.stopPropagation();
        setPreset(personId, p.id);
        this.closePresetPopover();
        this.render();
      };
      popover.appendChild(btn);
    });

    // Định vị popover dưới nút bấm
    const rect = anchorEl.getBoundingClientRect();
    popover.style.position = 'fixed';
    popover.style.top = `${rect.bottom + 6}px`;
    popover.style.left = `${Math.max(10, rect.left - 40)}px`;

    const handleOutside = (e: MouseEvent) => {
      if (!popover.contains(e.target as Node) && e.target !== anchorEl) {
        this.closePresetPopover();
        document.removeEventListener('click', handleOutside, true);
      }
    };
    setTimeout(() => {
      document.addEventListener('click', handleOutside, true);
    }, 10);

    document.body.appendChild(popover);
    this.activePresetPopover = popover;
  }

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}
