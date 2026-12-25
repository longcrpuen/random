import { store } from '../core/store';
import { saveAvatar } from '../core/db';
import type { Gender, Person } from '../core/types';
import { replaceSelectWithDropdown } from './custom-dropdown';
import { clearAvatar, getPresetById } from './avatar-presets';
import { icons } from './icons';
import { escapeHtml, sanitizeImageUrl, escapeCssAttr, installFocusTrap } from './dom-utils';

export interface SpeciesInfo {
  id: string;
  name: string;
  shortLabel: string;
  emoji: string;
  desc: string;
}

export const SPECIES_LIST: SpeciesInfo[] = [
  { id: 'default', name: 'Người Hoạt Hình', shortLabel: 'Người', emoji: '🧑', desc: 'Dáng người vector anime năng động' },
  { id: 'cow', name: 'Bò Sữa Siêu Cute', shortLabel: 'Bò Sữa', emoji: '🐮', desc: 'Bò sữa tròn xoe với đốm mận & sừng bơ' },
  { id: 'chicken', name: 'Gà Mào Đỏ', shortLabel: 'Gà', emoji: '🐔', desc: 'Chú gà mào dâu tây mỏ vàng cam' },
  { id: 'duck', name: 'Vịt Vàng Ngố', shortLabel: 'Vịt', emoji: '🦆', desc: 'Vịt vàng ngơ ngác & mỏ dẹt cam' },
  { id: 'cat', name: 'Mèo Mướp Dễ Thương', shortLabel: 'Mèo', emoji: '🐱', desc: 'Mèo mắt to long lanh & ria mép' },
  { id: 'rabbit', name: 'Thỏ Trắng Tai Dài', shortLabel: 'Thỏ', emoji: '🐰', desc: 'Thỏ bông tai dài vểnh cao & má hồng' },
  { id: 'bear', name: 'Gấu Nâu Mũm Mĩm', shortLabel: 'Gấu', emoji: '🐻', desc: 'Gấu nâu hiền lành & mõm kem tròn' },
  { id: 'dog', name: 'Chó Pug Tinh Nghịch', shortLabel: 'Chó', emoji: '🐶', desc: 'Cún con mắt sáng & tai cụp đáng yêu' },
];

/**
 * [5B-03]: Cắt tròn và resize ảnh về kích thước chuẩn 128x128 cho custom avatar
 */
export async function resizeAndCropAvatar(source: File | string, size: number = 128): Promise<string> {
  return new Promise((resolve, reject) => {
    let getUrl: Promise<string>;
    if (typeof source === 'string') {
      getUrl = Promise.resolve(source);
    } else {
      getUrl = new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(source);
      });
    }

    getUrl
      .then((rawUrl) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }

          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;

          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

          try {
            const webp = canvas.toDataURL('image/webp', 0.85);
            if (webp && webp.startsWith('data:image/webp')) {
              resolve(webp);
              return;
            }
          } catch {
            // fallback
          }
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('Không thể tải file ảnh'));
        img.src = rawUrl;
      })
      .catch(reject);
  });
}

export const PRESET_TO_VI_LABEL: Record<string, string> = {
  default: 'Người',
  cow: 'Bò',
  chicken: 'Gà',
  duck: 'Vịt',
  cat: 'Mèo',
  dog: 'Chó',
  rabbit: 'Thỏ',
  bear: 'Gấu',
};

export const VI_LABEL_TO_PRESET: Record<string, string> = {
  nguoi: 'default',
  người: 'default',
  human: 'default',
  default: 'default',
  bo: 'cow',
  bò: 'cow',
  'bò sữa': 'cow',
  cow: 'cow',
  ga: 'chicken',
  gà: 'chicken',
  chicken: 'chicken',
  vit: 'duck',
  vịt: 'duck',
  duck: 'duck',
  meo: 'cat',
  mèo: 'cat',
  cat: 'cat',
  cho: 'dog',
  chó: 'dog',
  cun: 'dog',
  cún: 'dog',
  dog: 'dog',
  tho: 'rabbit',
  thỏ: 'rabbit',
  rabbit: 'rabbit',
  gau: 'bear',
  gấu: 'bear',
  bear: 'bear',
};

/**
 * [4Y-05]: Xuất toàn bộ danh sách người chơi hiện tại ra chuỗi văn bản để người dùng sửa nhanh:
 * Định dạng: `Tên, Giới tính <Chủng tộc>` (kèm `*HệSố` nếu weight !== 1 và `[Tạm nghỉ]` nếu !alive)
 */
export function serializePersonsForQuickBulkEdit(persons: Person[]): string {
  return persons
    .map((p) => {
      const genderLabel = p.gender === 'nu' ? 'Nữ' : p.gender === 'nam' ? 'Nam' : 'Khác';
      const raceLabel = PRESET_TO_VI_LABEL[p.presetId || 'default'] || 'Người';
      const weightSuffix = (p.weight ?? 1) !== 1 ? ` *${p.weight}` : '';
      const pauseSuffix = p.alive === false ? ' [Tạm nghỉ]' : '';
      return `${p.name}, ${genderLabel} <${raceLabel}>${weightSuffix}${pauseSuffix}`;
    })
    .join('\n');
}

/**
 * [4Y-05]: Đọc lại văn bản từ ô Chỉnh sửa nhanh / Nhập nhanh thành mảng Person[]
 * Hỗ trợ đầy đủ: `Ngọc Mai, Nữ <Bò>`, `Khánh Linh | Nữ | Mèo *2`, hoặc chỉ `Thu Trang, Nữ`
 */
export function parseQuickBulkEditText(
  rawText: string,
  existingPersons: Person[] = []
): Person[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const existingByName = new Map<string, Person>();
  for (const ep of existingPersons) {
    existingByName.set(ep.name.trim().toLowerCase(), ep);
  }

  const usedIds = new Set<string>();
  const result: Person[] = [];

  lines.forEach((line, idx) => {
    let working = line.replace(/^#\d+\s*[.\-)]?\s*/, '').trim();

    // 1. Kiểm tra trạng thái [Tạm nghỉ]:
    let alive = true;
    if (/\[(tạm nghỉ|tam nghi|nghỉ|pause|off)\]/i.test(working)) {
      alive = false;
      working = working.replace(/\[(tạm nghỉ|tam nghi|nghỉ|pause|off)\]/gi, '').trim();
    }

    // 2. Kiểm tra hệ số `*2` ở cuối:
    let weight = 1;
    const weightMatch = working.match(/\*(\d+(?:\.\d+)?)\s*$/);
    if (weightMatch) {
      weight = Math.max(0, Math.min(99, Number(weightMatch[1]) || 1));
      working = working.slice(0, weightMatch.index).trim();
    }

    // 3. Kiểm tra chủng tộc trong cặp ngoặc nhọn `<Chủng tộc>`:
    let presetId = 'default';
    const raceBracketMatch = working.match(/<([^>]+)>/);
    if (raceBracketMatch) {
      const rawRace = raceBracketMatch[1]!.trim().toLowerCase();
      presetId = VI_LABEL_TO_PRESET[rawRace] || 'default';
      working = working.replace(/<[^>]+>/, '').trim();
    }

    // 4. Tách Tên, Giới tính (và Chủng tộc nếu dùng dấu phẩy / gạch đứng):
    const parts = working.split(/[|,;\t]+|\s+-\s+/).map((s) => s.trim()).filter(Boolean);
    const name = parts[0] || `Người chơi ${idx + 1}`;
    let gender: 'nam' | 'nu' | 'khac' = 'nu';

    if (parts[1]) {
      const gLower = parts[1].toLowerCase();
      if (gLower.includes('nam') || gLower === 'm' || gLower === 'male') gender = 'nam';
      else if (gLower.includes('nữ') || gLower.includes('nu') || gLower === 'f' || gLower === 'female') gender = 'nu';
      else gender = 'khac';
    }
    if (parts[2] && !raceBracketMatch) {
      const rLower = parts[2].toLowerCase();
      presetId = VI_LABEL_TO_PRESET[rLower] || presetId;
    }

    const prev = existingByName.get(name.toLowerCase());
    const id = prev && !usedIds.has(prev.id) ? prev.id : `person_${Date.now()}_${idx}`;
    usedIds.add(id);

    result.push({
      ...(prev ?? {}),
      id,
      name,
      gender,
      presetId,
      weight,
      alive,
      eliminated: !alive,
    } as Person);
  });

  return result;
}

export class ListModal {
  private container: HTMLElement;
  public isOpen: boolean = false;
  private activePresetPopover: HTMLElement | null = null;
  private outsideClickListener: ((e: MouseEvent) => void) | null = null;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private cleanupFocusTrap: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public open(): void {
    this.teardownKeyboardGuards();
    this.isOpen = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('modal-open');
    }
    this.render();

    if (typeof window !== 'undefined') {
      this.keydownHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.isOpen) {
          e.preventDefault();
          e.stopPropagation();
          if (this.activePresetPopover) {
            this.closePresetPopover();
          } else {
            this.close();
          }
        }
      };
      window.addEventListener('keydown', this.keydownHandler, true);
    }

    this.cleanupFocusTrap = installFocusTrap(() => this.activePresetPopover || this.container);
  }

  public close(): void {
    this.teardownKeyboardGuards();
    this.closePresetPopover();
    this.isOpen = false;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('modal-open');
    }
    this.container.innerHTML = '';
  }

  public destroy(): void {
    this.close();
  }

  private teardownKeyboardGuards(): void {
    if (this.keydownHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
    if (this.cleanupFocusTrap) {
      const cleanup = this.cleanupFocusTrap;
      this.cleanupFocusTrap = null;
      cleanup();
    }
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
        return `<option value="${escapeHtml(l.id)}" ${l.id === state.activeListId ? 'selected' : ''}>${escapeHtml(
          cleanName
        )} (${l.persons.length} người)</option>`;
      })
      .join('');

    const membersHtml = activeList.persons
      .map((p, idx) => {
        const safeCustomAvatar =
          sanitizeImageUrl(p.customAvatar) ||
          sanitizeImageUrl(p.avatar) ||
          sanitizeImageUrl(p.avatarUrl);
        const hasCustomAvatar = Boolean(safeCustomAvatar);
        const activePresetId = p.presetId || 'default';
        const species = SPECIES_LIST.find((s) => s.id === activePresetId) || SPECIES_LIST[0]!;

        const preset = !safeCustomAvatar && activePresetId !== 'default' ? getPresetById(activePresetId) : undefined;
        const avatarSrc = safeCustomAvatar || preset?.previewSvg || null;
        const safeId = escapeHtml(p.id);
        const safeName = escapeHtml(p.name);

        const avatarImg = avatarSrc
          ? `<img src="${escapeHtml(avatarSrc)}" class="member-avatar-img" alt="${safeName}" />`
          : `<div class="member-avatar-placeholder">${species.emoji || (p.gender === 'nu' ? icons.female : p.gender === 'nam' ? icons.male : icons.star)}</div>`;

        const isWeightZero = p.weight === 0;

        return `
          <div class="member-row ${isWeightZero ? 'weight-zero' : ''} ${!p.alive ? 'is-dead' : ''}" data-id="${safeId}">
            <span class="member-index">#${idx + 1}</span>
            <div class="member-avatar-wrap">
              <div class="member-avatar-circle" title="${hasCustomAvatar ? 'Ảnh riêng của ' + safeName : escapeHtml(species.name)}">
                ${avatarImg}
              </div>
              <div class="member-avatar-actions">
                <button type="button" class="btn-mini-avatar btn-avatar-upload btn-avatar-photo-action ui-interactive-pill-btn" data-id="${safeId}" title="${hasCustomAvatar ? 'Ảnh riêng: Bấm để đổi hoặc xóa' : 'Tải ảnh đại diện riêng cho nhân vật'}">
                  ${icons.camera} <span class="avatar-btn-text">${hasCustomAvatar ? 'Đổi' : 'Ảnh'}</span>
                </button>
                <input type="file" accept="image/*" class="avatar-file-input avatar-file-hidden-input" data-id="${safeId}" style="display:none;" />
                <button type="button" class="btn-mini-avatar btn-avatar-preset btn-avatar-species-action ui-interactive-pill-btn" data-id="${safeId}" title="Chọn chủng tộc / hệ linh vật (Người, Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó)">
                  <span class="species-btn-emoji">${species.emoji}</span> <span class="avatar-btn-text">${species.shortLabel}</span>
                </button>
              </div>
            </div>

            <input type="text" class="member-name-input" data-id="${safeId}" value="${safeName}" placeholder="Tên thành viên" />

            <div class="member-gender-wrapper gender-select-wrap member-gender-cell select-wrapper">
              <select class="member-gender-select" data-id="${safeId}">
                <option value="nu" ${p.gender === 'nu' ? 'selected' : ''}>Nữ</option>
                <option value="nam" ${p.gender === 'nam' ? 'selected' : ''}>Nam</option>
                <option value="khac" ${p.gender === 'khac' ? 'selected' : ''}>Khác</option>
              </select>
            </div>

            <div class="member-weight-box" title="Hệ số trọng số (0 = không bao giờ bị bốc)">
              <span class="weight-label">Hệ số</span>
              <input type="number" min="0" max="10" step="0.5" class="member-weight-input" data-id="${safeId}" value="${p.weight ?? 1}" />
              ${isWeightZero ? `<span class="badge-weight-zero" title="Hệ số 0: Người này không bao giờ bị bốc!">x0</span>` : ''}
            </div>

            <button class="member-status-btn btn-participation-toggle ${p.alive ? 'alive btn-participation-active' : 'dead btn-participation-paused'}" data-id="${safeId}" title="${p.alive ? 'Đang trong danh sách bốc — Bấm để tạm cho nghỉ lượt này' : 'Đang tạm loại khỏi vòng bốc — Bấm để đưa vào bốc lại'}">
              ${p.alive ? `${icons.check} <span>Tham gia</span>` : `${icons.pause} <span>Tạm nghỉ</span>`}
            </button>

            <button class="member-delete-btn" data-id="${safeId}" title="Xóa hẳn người chơi này khỏi danh sách">
              ${icons.trash}
            </button>
          </div>
        `;
      })
      .join('');

    // [4Z-08 FIX]: Tự động khôi phục bản nháp nội dung ô textarea Nhập nhanh nếu có
    const quickEditDraft =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('ai_bi_hut_quick_edit_draft_v1') || ''
        : '';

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
                <button id="btn-create-new-list" class="btn-pill-action ui-interactive-pill-btn btn-pill-primary">
                  ${icons.plus} <span>Tạo mới</span>
                </button>
                <button id="btn-rename-list" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary">
                  ${icons.edit} <span>Đổi tên</span>
                </button>
                <button id="btn-delete-list" class="btn-pill-action ui-interactive-pill-btn btn-pill-danger danger" ${
                  lists.length <= 1 ? 'disabled' : ''
                }>
                  ${icons.trash} <span>Xóa</span>
                </button>
                <button id="btn-revive-current-list" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary">
                  ${icons.sparkle} <span>Hồi sinh tất cả</span>
                </button>
                <button id="btn-export-list-json" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary" title="Xuất dữ liệu danh sách ra tệp JSON">
                  ${icons.download} <span>Xuất JSON</span>
                </button>
                <label class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary" title="Nhập dữ liệu từ tệp JSON" style="cursor: pointer;">
                  ${icons.upload} <span>Nhập JSON</span>
                  <input type="file" id="input-import-list-json" accept=".json,application/json" style="display:none;" />
                </label>
              </div>
            </div>

            <!-- [4Y-05 & 4Z-08 FIX]: KHUNG NHẬP / CHỈNH SỬA DANH SÁCH NHANH -->
            <details class="paste-import-box" id="details-quick-edit" ${quickEditDraft ? 'open' : ''}>
              <summary class="paste-summary">${icons.bolt} <span>Nhập / Chỉnh sửa danh sách nhanh bằng văn bản (Tên, Giới tính &lt;Chủng tộc&gt;)</span></summary>
              <div class="paste-content">
                <div class="paste-toolbar" style="display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
                  <button type="button" id="btn-load-current-list-text" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary" title="Tải toàn bộ danh sách hiện tại ra ô text để sửa nhanh">
                    ${icons.edit} <span>Tải danh sách hiện tại để sửa nhanh</span>
                  </button>
                  <button type="button" id="btn-clear-quick-text" class="btn-pill-action ui-interactive-pill-btn btn-pill-danger" title="Xóa trắng ô text">
                    ${icons.broom} <span>Xóa trắng</span>
                  </button>
                </div>
                <textarea id="import-textarea" class="import-textarea" rows="6" placeholder="Định dạng: Tên, Giới tính <Chủng tộc> *HệSố [Tạm nghỉ]&#10;Ví dụ:&#10;Ngọc Mai, Nữ <Người>&#10;Khánh Linh, Nữ <Bò>&#10;Thu Trang, Nữ <Mèo>&#10;Minh Khang, Nam <Chó>&#10;Đức Phong, Nam <Gà> *2&#10;Bảo Vy, Nữ <Thỏ> [Tạm nghỉ]">${escapeHtml(quickEditDraft)}</textarea>
                <div class="paste-actions" style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
                  <button type="button" id="btn-save-quick-bulk-edit" class="btn-pill-action ui-interactive-pill-btn btn-pill-primary" title="Lưu và cập nhật lại toàn bộ danh sách">
                    ${icons.save} <span>Lưu & Cập nhật danh sách</span>
                  </button>
                  <button type="button" id="btn-import-replace" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary">Ghi đè danh sách</button>
                  <button type="button" id="btn-import-append" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary">Thêm vào đuôi</button>
                </div>
              </div>
            </details>

            <!-- DANH SÁCH THÀNH VIÊN CHI TIẾT -->
            <div class="members-table-container">
              <div class="members-header-bar">
                <span class="members-count-label">Thành viên (${activeList.persons.length})</span>
                <div class="members-header-actions">
                  <button id="btn-reset-all-weights" class="btn-pill-action ui-interactive-pill-btn btn-pill-secondary" title="Đặt lại hệ số của tất cả thành viên trong danh sách về 1">
                    Đặt tất cả = 1
                  </button>
                  <button id="btn-add-single-member" class="btn-pill-action ui-interactive-pill-btn btn-pill-primary">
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

    // [4Y-05 FIX]: Chỉnh sửa nhanh danh sách dạng text
    const loadCurrentBtn = document.getElementById('btn-load-current-list-text');
    const saveQuickEditBtn = document.getElementById('btn-save-quick-bulk-edit');
    const clearQuickBtn = document.getElementById('btn-clear-quick-text');
    const importReplaceBtn = document.getElementById('btn-import-replace');
    const importAppendBtn = document.getElementById('btn-import-append');
    const textarea = document.getElementById('import-textarea') as HTMLTextAreaElement | null;

    if (textarea) {
      // [4Z-08 FIX]: Tự động lưu nháp nội dung ô textarea mỗi khi gõ
      textarea.addEventListener('input', () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('ai_bi_hut_quick_edit_draft_v1', textarea.value);
        }
      });

      if (loadCurrentBtn) {
        loadCurrentBtn.onclick = () => {
          const activeList = store.getActiveList();
          textarea.value = serializePersonsForQuickBulkEdit(activeList.persons);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ai_bi_hut_quick_edit_draft_v1', textarea.value);
          }
          textarea.focus();
        };
      }

      if (clearQuickBtn) {
        clearQuickBtn.onclick = () => {
          textarea.value = '';
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('ai_bi_hut_quick_edit_draft_v1');
          }
          textarea.focus();
        };
      }

      if (saveQuickEditBtn) {
        saveQuickEditBtn.onclick = () => {
          const text = textarea.value.trim();
          if (!text) {
            alert('Vui lòng nhập hoặc tải danh sách trước khi lưu!');
            return;
          }
          const activeList = store.getActiveList();
          const updatedPersons = parseQuickBulkEditText(text, activeList.persons);
          if (updatedPersons.length === 0) {
            alert('Không tìm thấy thành viên nào hợp lệ trong văn bản!');
            return;
          }
          store.updateActivePersons(updatedPersons);
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('ai_bi_hut_quick_edit_draft_v1');
          }
          this.render();
        };
      }

      if (importReplaceBtn) {
        importReplaceBtn.onclick = () => {
          if (!textarea.value.trim()) return;
          const activeList = store.getActiveList();
          const updatedPersons = parseQuickBulkEditText(textarea.value.trim(), activeList.persons);
          if (updatedPersons.length > 0) {
            store.updateActivePersons(updatedPersons);
          } else {
            store.importPersons(textarea.value, true);
          }
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('ai_bi_hut_quick_edit_draft_v1');
          }
          textarea.value = '';
          this.render();
        };
      }

      if (importAppendBtn) {
        importAppendBtn.onclick = () => {
          if (!textarea.value.trim()) return;
          const activeList = store.getActiveList();
          const newPersons = parseQuickBulkEditText(textarea.value.trim(), []);
          if (newPersons.length > 0) {
            store.updateActivePersons([...activeList.persons, ...newPersons]);
          } else {
            store.importPersons(textarea.value, false);
          }
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('ai_bi_hut_quick_edit_draft_v1');
          }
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

    // [4Y-02 FIX]: Đổi trạng thái alive / eliminated -> Nút bật/tắt Tham gia <-> Tạm nghỉ
    this.container.querySelectorAll('.member-status-btn, .btn-participation-toggle').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const target = e.currentTarget as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (id) {
          const nextAlive = store.togglePersonParticipation(id);
          target.classList.toggle('alive', nextAlive);
          target.classList.toggle('btn-participation-active', nextAlive);
          target.classList.toggle('dead', !nextAlive);
          target.classList.toggle('btn-participation-paused', !nextAlive);
          target.innerHTML = nextAlive ? `${icons.check} <span>Tham gia</span>` : `${icons.pause} <span>Tạm nghỉ</span>`;
          target.title = nextAlive
            ? 'Đang trong danh sách bốc — Bấm để tạm cho nghỉ lượt này'
            : 'Đang tạm loại khỏi vòng bốc — Bấm để đưa vào bốc lại';
          const row = target.closest('.member-row');
          if (row) {
            row.classList.toggle('is-dead', !nextAlive);
          }
        }
      });
    });

    // [4Y-02 FIX]: Xóa người vĩnh viễn (Hard Delete) với removePersonPermanently
    this.container.querySelectorAll('.member-delete-btn').forEach((btn) => {
      const handleDelete = (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
        const target = e.currentTarget as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (!id) return;

        store.removePersonPermanently(id);

        const rowEl = target.closest('.member-row');
        if (rowEl) {
          rowEl.remove();
        }

        const rows = this.container.querySelectorAll('.member-row');
        rows.forEach((r, idx) => {
          const idxSpan = r.querySelector('.member-index');
          if (idxSpan) idxSpan.textContent = `#${idx + 1}`;
        });

        const countLabel = this.container.querySelector('.members-count-label');
        if (countLabel) {
          countLabel.textContent = `Thành viên (${rows.length})`;
        }

        const activeOption = this.container.querySelector<HTMLOptionElement>(
          `#select-active-list option[value="${store.getActiveListId()}"]`
        );
        if (activeOption) {
          const currentList = store.getActiveList();
          const cleanName = currentList.name.replace(/\s*\(\d+\s*người\)$/i, '').trim();
          activeOption.textContent = `${cleanName} (${rows.length} người)`;
        }
      };

      btn.addEventListener('click', handleDelete);
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
    });

    // [5B-03]: Nút tải ảnh đại diện riêng hoặc đổi/xóa ảnh
    this.container.querySelectorAll('.btn-avatar-photo-action').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const target = e.currentTarget as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (!id) return;
        const person = store.getActiveList().persons.find((p) => p.id === id);
        const hasCustom = Boolean(
          person?.customAvatar ||
            (person?.avatar &&
              typeof person.avatar === 'string' &&
              !person.avatar.startsWith('data:image/svg+xml') &&
              !person.avatar.startsWith('preset:'))
        );
        const row = target.closest('.member-row');
        const hiddenInput = row?.querySelector<HTMLInputElement>('.avatar-file-hidden-input');

        if (hasCustom) {
          this.showPhotoActionMenu(target, id, hiddenInput);
        } else {
          hiddenInput?.click();
        }
      });
    });

    // [5B-03]: Nút chọn Chủng tộc Custom (Người, Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó)
    this.container.querySelectorAll('.btn-avatar-species-action, .btn-avatar-preset').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const target = e.currentTarget as HTMLButtonElement;
        const id = target.getAttribute('data-id');
        if (!id) return;
        this.showSpeciesPickerPopover(target, id);
      });
    });

    // Upload Avatar Custom bằng File Input (Tự động cắt/resize 128x128 & lưu store)
    this.container.querySelectorAll('.avatar-file-input, .avatar-file-hidden-input').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const target = e.target as HTMLInputElement;
        const id = target.getAttribute('data-id');
        const file = target.files?.[0];
        if (id && file) {
          try {
            const croppedDataUrl = await resizeAndCropAvatar(file, 128);
            await saveAvatar(id, croppedDataUrl);
            store.updatePerson(id, {
              customAvatar: croppedDataUrl,
              avatar: croppedDataUrl,
              avatarUrl: croppedDataUrl,
            });
            this.render();
          } catch (err) {
            alert('Lỗi khi nạp ảnh: ' + (err as Error).message);
          }
        }
      });
    });

    // Dán link ảnh (hỗ trợ thêm nếu có)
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
          const input = prompt('Dán link ảnh hoặc Data URL (vd: ảnh chân dung hoặc avatar png/jpg):', '');
          if (input && input.trim()) {
            pastedUrl = input.trim();
          }
        }

        if (pastedUrl) {
          try {
            const croppedDataUrl = await resizeAndCropAvatar(pastedUrl, 128);
            await saveAvatar(id, croppedDataUrl);
            store.updatePerson(id, {
              customAvatar: croppedDataUrl,
              avatar: croppedDataUrl,
              avatarUrl: croppedDataUrl,
            });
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
          store.updatePerson(id, {
            customAvatar: undefined,
            avatar: undefined,
            avatarUrl: undefined,
          });
          this.render();
        }
      });
    });
  }

  /**
   * [5B-03]: Menu hành động nhanh cho nhân vật đã có ảnh riêng (Đổi ảnh khác / Xóa ảnh riêng)
   */
  private showPhotoActionMenu(
    anchorEl: HTMLElement,
    personId: string,
    hiddenInput?: HTMLInputElement | null
  ): void {
    this.closePresetPopover();

    const popover = document.createElement('div');
    popover.className = 'photo-action-popover preset-popover';
    popover.style.zIndex = '750';

    const changeBtn = document.createElement('button');
    changeBtn.type = 'button';
    changeBtn.className = 'preset-opt-btn';
    changeBtn.innerHTML = `${icons.camera} <span class="preset-name">Đổi ảnh khác...</span>`;
    changeBtn.onclick = (e) => {
      e.stopPropagation();
      this.closePresetPopover();
      hiddenInput?.click();
    };
    popover.appendChild(changeBtn);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'preset-opt-btn danger';
    removeBtn.innerHTML = `${icons.trash} <span class="preset-name">Xóa ảnh riêng</span>`;
    removeBtn.onclick = async (e) => {
      e.stopPropagation();
      await clearAvatar(personId);
      store.updatePerson(personId, {
        customAvatar: undefined,
        avatar: undefined,
        avatarUrl: undefined,
      });
      this.closePresetPopover();
      this.render();
    };
    popover.appendChild(removeBtn);

    document.body.appendChild(popover);
    const rect = anchorEl.getBoundingClientRect();
    const menuH = popover.offsetHeight || 90;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const topPos =
      spaceBelow >= menuH
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuH - 6);
    const leftPos = Math.min(window.innerWidth - 180, Math.max(12, rect.left));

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

    this.activePresetPopover = popover;
  }

  /**
   * [5B-03]: Popover Chọn Chủng Tộc Custom (SpeciesPickerPopover) - 8 Chủng tộc + Tải ảnh nhanh
   */
  public showSpeciesPickerPopover(anchorEl: HTMLElement, personId: string): void {
    this.closePresetPopover();

    const person = store.getActiveList().persons.find((p) => p.id === personId);
    if (!person) return;
    const currentPreset = person.presetId || 'default';
    const hasCustomAvatar = Boolean(
      person.customAvatar ||
        (person.avatar &&
          typeof person.avatar === 'string' &&
          !person.avatar.startsWith('data:image/svg+xml') &&
          !person.avatar.startsWith('preset:'))
    );

    const popover = document.createElement('div');
    popover.className = 'species-picker-popover preset-popover';
    popover.style.zIndex = '750';

    const header = document.createElement('div');
    header.className = 'species-popover-header';
    header.innerHTML = `${icons.paw} <span>Chọn Chủng Tộc & Ngoại Hình</span>`;
    popover.appendChild(header);

    const quickActions = document.createElement('div');
    quickActions.className = 'species-quick-actions';

    const uploadBtn = document.createElement('button');
    uploadBtn.type = 'button';
    uploadBtn.className = 'btn-popover-upload-photo ui-interactive-pill-btn';
    uploadBtn.innerHTML = `${icons.camera} <span>Tải ảnh mặt riêng từ máy</span>`;
    uploadBtn.onclick = (e) => {
      e.stopPropagation();
      this.closePresetPopover();
      const row = this.container.querySelector(`.member-row[data-id="${escapeCssAttr(personId)}"]`);
      const fileInput = row?.querySelector<HTMLInputElement>('.avatar-file-hidden-input');
      fileInput?.click();
    };
    quickActions.appendChild(uploadBtn);

    if (hasCustomAvatar) {
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'btn-popover-clear-photo ui-interactive-pill-btn danger';
      clearBtn.innerHTML = `${icons.trash} <span>Xóa ảnh riêng (về chủng tộc)</span>`;
      clearBtn.onclick = async (e) => {
        e.stopPropagation();
        await clearAvatar(personId);
        store.updatePerson(personId, {
          customAvatar: undefined,
          avatar: undefined,
          avatarUrl: undefined,
        });
        this.closePresetPopover();
        this.render();
      };
      quickActions.appendChild(clearBtn);
    }
    popover.appendChild(quickActions);

    const grid = document.createElement('div');
    grid.className = 'species-grid';

    SPECIES_LIST.forEach((s) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `species-grid-item ${currentPreset === s.id && !hasCustomAvatar ? 'is-active' : ''}`;
      item.innerHTML = `
        <span class="species-grid-emoji">${s.emoji}</span>
        <div class="species-grid-info">
          <div class="species-grid-title">
            <span class="species-grid-name">${s.name}</span>
            ${currentPreset === s.id && !hasCustomAvatar ? '<span class="species-active-badge">Đang dùng</span>' : ''}
          </div>
          <span class="species-grid-desc">${s.desc}</span>
        </div>
      `;
      item.onclick = async (e) => {
        e.stopPropagation();
        if (s.id === 'default') {
          await clearAvatar(personId);
          store.updatePerson(personId, {
            presetId: 'default',
            customAvatar: undefined,
            avatar: undefined,
            avatarUrl: undefined,
          });
        } else {
          const preset = getPresetById(s.id);
          const svg = preset?.previewSvg || '';
          store.updatePerson(personId, {
            presetId: s.id,
            customAvatar: undefined,
            avatar: svg,
            avatarUrl: svg,
          });
          void saveAvatar(personId, svg);
        }
        this.closePresetPopover();
        this.render();
      };
      grid.appendChild(item);
    });
    popover.appendChild(grid);

    document.body.appendChild(popover);
    const rect = anchorEl.getBoundingClientRect();
    const menuH = popover.offsetHeight || 380;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const topPos =
      spaceBelow >= menuH
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuH - 6);
    const leftPos = Math.min(window.innerWidth - 300, Math.max(12, rect.left));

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

    this.activePresetPopover = popover;
  }

  public showPresetPicker(anchorEl: HTMLElement, personId: string): void {
    this.showSpeciesPickerPopover(anchorEl, personId);
  }
}
