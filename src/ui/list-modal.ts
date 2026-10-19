import { store } from '../core/store';
import { processAvatarImage } from '../core/db';
import type { Gender } from '../core/types';
import { replaceSelectWithDropdown } from './custom-dropdown';
import { listPresets, setPreset, setAvatar, clearAvatar } from './avatar-presets';
import { icons } from './icons';

export class ListModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private activePresetPopover: HTMLElement | null = null;
  private outsideClickListener: ((e: MouseEvent) => void) | null = null;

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
    if (this.outsideClickListener && typeof document !== 'undefined') {
      document.removeEventListener('click', this.outsideClickListener, true);
      this.outsideClickListener = null;
    }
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

    // Khử trùng tên danh sách để không bao giờ bị lặp chuỗi "(30 người) (30 người)"
    const listOptionsHtml = lists
      .map((l) => {
        const cleanName = l.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();
        return `<option value="${l.id}" ${l.id === state.activeListId ? 'selected' : ''}>${this.escapeHtml(
          cleanName
        )} (${l.persons.length} người)</option>`;
      })
      .join('');

    const membersHtml = activeList.persons
      .map((p, idx) => {
        const avatarImg = p.avatar
          ? `<img src="${p.avatar}" class="member-avatar-img" alt="${this.escapeHtml(p.name)}" />`
          : `<div class="member-avatar-placeholder">${p.gender === 'nu' ? '♀' : p.gender === 'nam' ? '♂' : '★'}</div>`;

        const isWeightZero = p.weight === 0;

        return `
          <div class="member-row ${isWeightZero ? 'weight-zero' : ''} ${!p.alive ? 'is-dead' : ''}" data-id="${p.id}">
            <span class="member-index">#${idx + 1}</span>
            <div class="member-avatar-box">
              ${avatarImg}
              <button class="btn-avatar-preset" data-id="${p.id}" title="Chọn nhân vật dựng sẵn (bò sữa, mèo mướp, thỏ, vịt, gấu)">
                ${icons.palette}
              </button>
              <label class="btn-avatar-upload" title="Tải tệp ảnh avatar riêng">
                ${icons.camera}
                <input type="file" accept="image/*" class="avatar-file-input" data-id="${p.id}" style="display:none;" />
              </label>
              <button class="btn-avatar-paste" data-id="${p.id}" title="Dán ảnh hoặc nhập link ảnh">
                ${icons.paste}
              </button>
              ${
                p.avatar
                  ? `<button class="btn-avatar-remove" data-id="${p.id}" title="Xóa ảnh riêng">${icons.close}</button>`
                  : ''
              }
            </div>

            <input type="text" class="member-name-input" data-id="${p.id}" value="${this.escapeHtml(
          p.name
        )}" placeholder="Tên thành viên" />

            <div class="member-gender-wrapper gender-select-wrap member-gender-cell select-wrapper">
              <select class="member-gender-select" data-id="${p.id}">
                <option value="nu" ${p.gender === 'nu' ? 'selected' : ''}>Nữ</option>
                <option value="nam" ${p.gender === 'nam' ? 'selected' : ''}>Nam</option>
                <option value="khac" ${p.gender === 'khac' ? 'selected' : ''}>Khác</option>
              </select>
            </div>

            <div class="member-weight-box" title="Hệ số trọng số (0 = không bao giờ bị bốc)">
              <span class="weight-label">Hệ số:</span>
              <input type="number" min="0" max="10" step="0.5" class="member-weight-input" data-id="${
                p.id
              }" value="${p.weight ?? 1}" />
              ${isWeightZero ? `<span class="badge-weight-zero" title="Hệ số 0: Người này không bao giờ bị bốc!">Loại (x0)</span>` : ''}
            </div>

            <button class="member-status-btn ${p.alive ? 'alive' : 'dead'}" data-id="${p.id}" title="Nhấn để đổi trạng thái">
              ${p.alive ? 'Còn' : 'Đã loại'}
            </button>

            <button class="member-delete-btn" data-id="${p.id}" title="Xóa khỏi danh sách">
              ${icons.trash}
            </button>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="modal-backdrop list-modal" id="list-modal-backdrop">
        <div class="modal-panel list-manager-panel" role="dialog" aria-modal="true" aria-label="Quản lý danh sách người chơi">
          <div class="modal-header">
            <h2 class="modal-title">${icons.list} <span>Quản Lý Danh Sách</span></h2>
            <button class="modal-close-btn" id="btn-close-list-modal">${icons.close}</button>
          </div>

          <div class="modal-body">
            <!-- THANH CHỌN & THAO TÁC DANH SÁCH -->
            <div class="list-selector-row">
              <label class="list-select-label list-header-select-wrap list-selector-wrap">
                <span>Danh sách:</span>
                <select id="select-active-list" class="styled-select">
                  ${listOptionsHtml}
                </select>
              </label>

              <div class="list-btn-group">
                <button id="btn-create-new-list" class="btn-pill-action">
                  ${icons.plus} <span>Tạo mới</span>
                </button>
                <button id="btn-rename-list" class="btn-pill-action">
                  ${icons.edit} <span>Đổi tên</span>
                </button>
                <button id="btn-delete-list" class="btn-pill-action danger" ${
                  lists.length <= 1 ? 'disabled' : ''
                }>
                  ${icons.trash} <span>Xóa</span>
                </button>
                <button id="btn-revive-current-list" class="btn-pill-action">
                  ${icons.sparkle} <span>Hồi sinh tất cả</span>
                </button>
                <button id="btn-export-list-json" class="btn-pill-action" title="Xuất dữ liệu danh sách ra tệp JSON">
                  📥 Xuất JSON
                </button>
                <label class="btn-pill-action" title="Nhập dữ liệu từ tệp JSON" style="cursor: pointer;">
                  📤 Nhập JSON
                  <input type="file" id="input-import-list-json" accept=".json,application/json" style="display:none;" />
                </label>
              </div>
            </div>

            <!-- KHUNG DÁN VĂN BẢN NHANH -->
            <details class="paste-import-box">
              <summary class="paste-summary">Nhập nhanh bằng dán văn bản (Mỗi dòng "Tên, giới tính, hệ số")</summary>
              <div class="paste-content">
                <textarea id="import-textarea" class="import-textarea" rows="4" placeholder="Ví dụ:&#10;Ngọc Mai, nu, 1&#10;Hoàng Nam, nam, 2&#10;Bảo Vy, nu, 0&#10;Minh Trí, nam, 0.5"></textarea>
                <div class="paste-actions">
                  <button id="btn-import-replace" class="btn-pill-action">Ghi đè danh sách</button>
                  <button id="btn-import-append" class="btn-pill-action">Thêm vào đuôi</button>
                </div>
              </div>
            </details>

            <!-- DANH SÁCH THÀNH VIÊN CHI TIẾT -->
            <div class="members-table-container">
              <div class="members-header-bar">
                <span class="members-count-label">Thành viên (${activeList.persons.length})</span>
                <div class="members-header-actions">
                  <button id="btn-reset-all-weights" class="btn-pill-action" title="Đặt lại hệ số của tất cả thành viên trong danh sách về 1">
                    Đặt tất cả = 1
                  </button>
                  <button id="btn-add-single-member" class="btn-pill-action">
                    ${icons.plus} <span>Thêm người</span>
                  </button>
                </div>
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
        const cleanName = currentList.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();
        const newName = prompt('Đổi tên danh sách:', cleanName);
        if (newName && newName.trim()) {
          store.renameList(currentList.id, newName.trim());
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

    // Xuất file JSON
    const exportListBtn = document.getElementById('btn-export-list-json');
    if (exportListBtn) {
      exportListBtn.onclick = async () => {
        try {
          await store.downloadExportFile('ai-bi-hut-danh-sach.json');
        } catch (err) {
          console.error('Lỗi khi xuất file:', err);
          alert('Không thể xuất tệp JSON.');
        }
      };
    }

    // Nhập file JSON
    const importListInput = document.getElementById('input-import-list-json') as HTMLInputElement | null;
    if (importListInput) {
      importListInput.onchange = async () => {
        const file = importListInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const overwrite = window.confirm(
            'Bạn có muốn GHI ĐÈ toàn bộ danh sách hiện tại không?\n\n' +
              '• Nhấn OK: GHI ĐÈ toàn bộ danh sách\n' +
              '• Nhấn Hủy (Cancel): HỢP NHẤT thêm vào danh sách'
          );
          const res = await store.importFromJSON(text, { mode: overwrite ? 'overwrite' : 'merge' });
          if (res.success) {
            alert(res.message + ` (Đã nhập ${res.importedPersonsCount} người)`);
            this.render();
          } else {
            alert('Lỗi nhập dữ liệu: ' + res.message);
          }
        } catch (err) {
          console.error('Lỗi đọc file JSON:', err);
          alert('Không thể đọc tệp JSON.');
        } finally {
          importListInput.value = '';
        }
      };
    }

    // Thao tác hàng loạt: "Đặt tất cả = 1"
    const resetAllWeightsBtn = document.getElementById('btn-reset-all-weights');
    if (resetAllWeightsBtn) {
      resetAllWeightsBtn.onclick = () => {
        const currentList = store.getActiveList();
        currentList.persons.forEach((p) => {
          store.updatePerson(p.id, { weight: 1 });
        });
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

    // Sửa tên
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

    // Sửa hệ số (0 đến 10, bước 0.5, cho phép 0)
    this.container.querySelectorAll('.member-weight-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        const id = target.getAttribute('data-id');
        const val = parseFloat(target.value);
        if (id && !isNaN(val)) {
          const clamped = Math.max(0, Math.min(10, Math.round(val * 2) / 2));
          store.updatePerson(id, { weight: clamped });
          this.render();
        }
      });
    });

    // Đổi trạng thái alive / eliminated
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

    // Xóa người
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

    // Upload Avatar Custom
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

    // Dán link ảnh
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
            // bỏ qua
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

    // Xóa avatar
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
    popover.className = 'preset-picker-popover preset-popover';

    presets.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-opt-btn';
      btn.innerHTML = `<span class="preset-name">${this.escapeHtml(p.name)}</span>`;
      btn.title = p.description;
      btn.onclick = (e) => {
        e.stopPropagation();
        setPreset(personId, p.id);
        this.closePresetPopover();
        this.render();
      };
      popover.appendChild(btn);
    });

    if (!popover.style) {
      (popover as unknown as { style: Record<string, string> }).style = {};
    }
    const rect = anchorEl.getBoundingClientRect();
    const menuMaxH = 225;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const topPos =
      spaceBelow >= menuMaxH
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuMaxH - 6);
    const leftPos = Math.min(window.innerWidth - 236, Math.max(12, rect.left));
    popover.style.position = 'fixed';
    popover.style.top = `${topPos}px`;
    popover.style.left = `${leftPos}px`;

    const handleOutside = (e: MouseEvent) => {
      if (!popover.contains(e.target as Node) && e.target !== anchorEl) {
        this.closePresetPopover();
      }
    };
    this.outsideClickListener = handleOutside;
    setTimeout(() => {
      if (this.outsideClickListener === handleOutside && typeof document !== 'undefined') {
        document.addEventListener('click', handleOutside, true);
      }
    }, 10);

    document.body.appendChild(popover);
    this.activePresetPopover = popover;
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
}
