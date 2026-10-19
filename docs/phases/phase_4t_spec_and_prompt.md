# ĐẶC TẢ KỸ THUẬT, CHẨN ĐOÁN TRỰC QUAN & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.T MASTER (HOÀN THIỆN UI CUỐI CÙNG TRƯỚC KHI ĐÓNG GÓI WEB APP: [1] CÂN ĐỐI LẠI BỐ CỤC LƯỚI 2 CỘT CHO MỤC "ĐIỀU KIỆN KẾT HỢP" TRONG SETTING; [2] XÓA NÚT NAM-NỮ MỚI BỊ THỪA & LỆCH THIẾT KẾ Ở THANH DƯỚI, CHỈ GIỮ DUY NHẤT NÚT "GHÉP: ..." CŨ ĐỒNG BỘ)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4T_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4T.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4T.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.T MASTER (3 HẠNG MỤC HOÀN THIỆN UI CUỐI CÙNG TỪ 2 ẢNH CHỤP MÀN HÌNH: CÂN ĐỐI LẠI BỐ CỤC MỤC "ĐIỀU KIỆN KẾT HỢP" TRONG SETTING & XÓA NÚT NAM-NỮ MỚI BỊ LẶP/LỆCH THIẾT KẾ Ở THANH DƯỚI — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4T_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4T.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4T.md` với bảng 3 hạng mục (`4T-01` đến `4T-03`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4T_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4T.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4T_SPEC_AND_PROMPT.md` cho cả 3 hạng mục:**
>    * **`4T-01` (`src/ui/settings-modal.ts`, `src/ui/index.css` — Chỉnh lại UI phần "Điều kiện kết hợp (khi bốc ≥ 2 người)" trong `SettingsModal` cho cân đối, thoáng đẹp [Ảnh 1 `image_20dce0.png`]):**
>      + **Chẩn đoán lỗi trực quan từ Ảnh 1 (`image_20dce0.png`)**:
>        1. Hiện tại mục *"Điều kiện kết hợp (khi bốc ≥ 2 người)"* đang dùng bố cục 2 cột trái–phải mất cân xứng: cột bên trái chỉ có 2 dòng chữ ngắn nằm lơ lửng giữa một khoảng trống trắng mênh mông ở cả phía trên lẫn phía dưới, trong khi cột bên phải nhồi 5 thẻ radio xếp chồng dọc cao ngất ngưỡng!
>        2. Giữa 5 thẻ radio bên phải đang bị thiếu khoảng cách (`gap: 0` hoặc `gap: 2px`), làm đường viền bo góc của 5 thẻ **dính sát sạt/đè lên nhau**, đặc biệt thẻ đang được chọn (`👫 Cân bằng 1 Nam - 1 Nữ`) có viền đậm dày cộp bị kẹp chặt giữa thẻ trên và thẻ dưới nhìn rất bí bách và thiếu tinh tế.
>      + **Cách sửa bắt buộc (Bố cục Lưới 2 Cột Cân Đối — `Balanced 2-Column Card Grid`)**:
>        1. Chuyển dòng cài đặt `.setting-row--condition` sang bố cục **2 tầng cân đối (`flex-direction: column; align-items: stretch; gap: 12px;`)**:
>           - **Tầng trên (Header dòng)**: Tiêu đề *"Điều kiện kết hợp (khi bốc ≥ 2 người)"* và mô tả phụ *"Ghép cặp cân bằng Nam - Nữ, chỉ Nữ, chỉ Nam hoặc tùy chỉnh"* nằm gọn gàng phía trên, kèm badge hiển thị trạng thái đang chọn ở góc phải.
>           - **Tầng dưới (Lưới tùy chọn `.condition-options-grid`)**: Sử dụng CSS Grid 2 cột đều nhau (`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%;`):
>             + **4 tùy chọn đầu tiên** (`Tự do (Ngẫu nhiên)`, `Cân bằng 1 Nam - 1 Nữ`, `Chỉ Nữ`, `Chỉ Nam`) xếp thành **lưới 2×2 cân đối hoàn hảo** (2 hàng × 2 cột, mỗi thẻ cao `44px`, cách nhau `10px` thoáng đãng, không bao giờ chạm viền vào nhau!).
>             + **Tùy chọn thứ 5** (`Tùy chỉnh X Nam + Y Nữ`) đặt ở hàng dưới cùng trải rộng toàn chiều ngang (`grid-column: 1 / -1`), bên trong tích hợp luôn bộ ô nhập số lượng `[ X ] Nam + [ Y ] Nữ` nằm ngang gọn gàng ở phía bên phải của thẻ khi được chọn!
>        2. **Chuẩn hóa thẩm mỹ thẻ Radio (`.condition-option-card`)**:
>           - Nền mặc định `#FFF7F2`, viền `2px solid #6B3A5B`, `border-radius: 14px`, `padding: 10px 14px`, `box-shadow: 0 2px 0 rgba(107, 58, 91, 0.18)`.
>           - Khi được chọn (`.is-selected` hoặc `:has(input:checked)`): nền chuyển sang **Hồng Phấn Sáng `#FFE5EC`**, viền `2.5px solid #6B3A5B`, bóng nổi khối `0 3px 0 #6B3A5B`, nút radio bên trong tô tâm màu Hồng Cánh Sen `#F72585` sắc nét!
>
>    * **`4T-02` (`src/ui/overlay.ts`, `src/ui/index.css` — Xóa nút Nam - Nữ mới bị thừa trên Thanh Công Cụ Phía Dưới (`Bottom Bar`), chỉ giữ lại DUY NHẤT nút cũ `"Ghép: ..."` đồng bộ thiết kế [Ảnh 2 `image_20dce1.jpg`]):**
>      + **Chẩn đoán lỗi trực quan từ Ảnh 2 (`image_20dce1.jpg`)**:
>        - Nhìn vào thanh điều khiển phía dưới (`.bottom-bar`) trong `image_20dce1.jpg`, các nút đang xếp theo thứ tự:
>          `[ Bốc! ]` $\rightarrow$ `[ Mỗi lượt: 3 người v ]` $\rightarrow$ `[ Chế độ: Bất ngờ v ]` $\rightarrow$ **`[ 👫 1 Nam - 1 Nữ v ]` (NÚT MỚI BỊ THỪA — bé hơn, viền mảnh, lệch thiết kế!)** $\rightarrow$ **`[ Ghép: 👫 1 Nam - 1 Nữ v ]` (NÚT CŨ CHUẨN — đồng bộ kích thước & đổ bóng 3D với phần còn lại!)** $\rightarrow$ `[ Hồi sinh (0) ]` $\rightarrow$ `[ Còn 30/30 • Vòng 12 ]` $\rightarrow$ `[ Danh sách ]`.
>        - Nguyên nhân: Trong `src/ui/overlay.ts`, khi cập nhật tính năng điều kiện ghép cặp ở các phase trước, code đã tạo thêm một phần tử nút/select thứ hai (`[ 👫 1 Nam - 1 Nữ v ]`) bên cạnh nút `"Ghép: ..."` ban đầu!
>      + **Cách sửa bắt buộc**:
>        1. Mở `src/ui/overlay.ts`, tìm trong hàm khởi tạo/render `.bottom-bar` (và các thuộc tính DOM liên quan):
>           - **XÓA BỎ HOÀN TOÀN nút/dropdown Nam - Nữ mới bị bé và khác thiết kế** (nút chỉ ghi `"👫 1 Nam - 1 Nữ"` mà không có chữ `"Ghép:"` ở đầu, nằm ngay sau nút `"Chế độ: ..."`).
>           - **CHỈ GIỮ LẠI DUY NHẤT 1 NÚT CŨ** — tức là nút **`[ Ghép: ... v ]`** có class `.cartoon-control` (chiều cao `42px`, viền `2.5px solid #6B3A5B`, bóng đổ `0 4px 0 #6B3A5B`, thiết kế đồng bộ 100% với nút `Mỗi lượt: ...` và `Chế độ: ...`)!
>        2. Đảm bảo nút `"Ghép: ..."` duy nhất này:
>           - Khi bấm vào sẽ mở popover/dropdown chọn điều kiện kết hợp (`Tự do (Ngẫu nhiên)`, `1 Nam - 1 Nữ`, `Chỉ Nữ`, `Chỉ Nam`, `Tùy chỉnh X Nam + Y Nữ`).
>           - Cập nhật nhãn chữ tại chỗ (`syncUIWithStateInPlace()`, không rebuild DOM) mỗi khi `config.pickConditionMode` thay đổi từ chính nó hoặc từ `SettingsModal`.
>
>    * **`4T-03` (`test/phase4t-ui-condition-balance-and-single-bottom-button.test.ts` — Bộ Unit Test Kiểm Chứng Tự Động Phase 4.T):**
>      + Viết bộ test kiểm tra tự động:
>        1. Trên `.bottom-bar` của `UIOverlay` chỉ tồn tại **đúng 1 nút chọn điều kiện ghép cặp duy nhất** (nút `"Ghép: ..."` mang class `.cartoon-control`), tuyệt đối không còn nút thứ 2 trùng lặp.
>        2. Trong `SettingsModal`, phần `"Điều kiện kết hợp"` sử dụng lưới `.condition-options-grid` 2 cột cân đối, các thẻ `.condition-option-card` có khoảng cách `gap` rõ ràng và đồng bộ state `pickConditionMode` với `store`.
>      + Chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 3/3 hạng mục trong `docs/handoff/PROGRESS_PHASE_4T.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 2 VẤN ĐỀ TỪ 2 ẢNH CHỤP MÀN HÌNH (`image_20dce0.png` & `image_20dce1.jpg`)

| Mã | Vấn đề trên Ảnh chụp | Nguyên nhân gốc rễ trong Code hiện tại | Giải pháp sửa dứt điểm trong Phase 4.T |
| :---: | :--- | :--- | :--- |
| **`4T-01`** | **Phần UI "Điều kiện kết hợp" trong Setting nhìn chưa chuẩn, mất cân đối** (`image_20dce0.png`) | • Dòng setting đang chia 2 cột trái-phải: cột trái chỉ có 2 dòng chữ ngắn ngủn bị căn giữa dọc để trống cả mảng lớn trên/dưới; cột phải xếp 5 thẻ radio thành 1 cột dọc dài.<br>• Giữa 5 thẻ radio không có `gap` (`gap: 0`), khiến viền của 5 thẻ dính sát vào nhau, thẻ active có viền dày bị kẹp chặt nhìn rất thô. | • Chuyển sang bố cục **Header phía trên + Lưới 2 Cột Cân Đối (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px`)** bên dưới.<br>• 4 tùy chọn đầu xếp thành lưới **2×2 cân xứng**, tùy chọn thứ 5 (`Tùy chỉnh X Nam + Y Nữ`) trải ngang hàng dưới (`grid-column: 1 / -1`) kèm ô nhập `X Nam + Y Nữ` gọn đẹp. |
| **`4T-02`** | **Thanh ở dưới tự nhiên có thêm 1 nút Nam - Nữ mới bé hơn và lệch thiết kế** (`image_20dce1.jpg`) | • Trong `src/ui/overlay.ts`, bên cạnh nút cũ chuẩn thiết kế (`[ Ghép: 👫 1 Nam - 1 Nữ v ]`), code đã render thêm một nút/select mới (`[ 👫 1 Nam - 1 Nữ v ]`) có chiều cao nhỏ hơn và thiếu style `.cartoon-control` chuẩn của thanh dưới. | • **Xóa bỏ hoàn toàn** phần tử nút/select mới bị bé (`[ 👫 1 Nam - 1 Nữ v ]`) trong `src/ui/overlay.ts`.<br>• **Chỉ giữ lại duy nhất 1 cái cũ (`[ Ghép: ... v ]`)** có cùng chiều cao `42px`, viền `2.5px` và bóng đổ `0 4px 0 #6B3A5B` đồng bộ 100% với toàn bộ thanh dưới! |

---

## PHẦN 3: CODE MẪU SỬA LỖI CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.T)

### 3.1. Code mẫu `4T-01`: Thiết Kế Lại Bố Cục Lưới 2 Cột Cân Đối Cho Mục "Điều Kiện Kết Hợp" Trong `SettingsModal` (`src/ui/settings-modal.ts`, `src/ui/index.css`)

```typescript
// 1. Trong src/ui/settings-modal.ts — Render mục "Điều kiện kết hợp (khi bốc ≥ 2 người)" theo bố cục Lưới 2 Cột Cân Đối:
private renderConditionModeSection(cfg: AppConfig): HTMLElement {
  const section = document.createElement('div');
  section.className = 'setting-row setting-row--condition-balanced';

  const currentMode: PickConditionMode = cfg.pickConditionMode || 'none';

  const modeLabels: Record<PickConditionMode, string> = {
    none: 'Tự do (Ngẫu nhiên)',
    pair_mf: '👫 Cân bằng 1 Nam - 1 Nữ',
    only_female: '👩 Chỉ Nữ',
    only_male: '👨 Chỉ Nam',
    custom_quota: '⚙️ Tùy chỉnh X Nam + Y Nữ',
  };

  // Tầng 1: Header nằm ngang cân đối (Tiêu đề + Mô tả bên trái, Badge trạng thái hiện tại bên phải)
  const headerEl = document.createElement('div');
  headerEl.className = 'condition-section-header';
  headerEl.innerHTML = `
    <div class="condition-section-title-group">
      <div class="setting-label">Điều kiện kết hợp (khi bốc ≥ 2 người)</div>
      <div class="setting-sublabel">Ghép cặp cân bằng Nam - Nữ, chỉ Nữ, chỉ Nam hoặc tùy chỉnh</div>
    </div>
    <span class="condition-active-badge" data-condition-badge>${modeLabels[currentMode]}</span>
  `;

  // Tầng 2: Lưới 2 Cột Cân Đối (4 tùy chọn đầu xếp 2x2, tùy chọn thứ 5 chiếm full-width 2 cột ở đáy)
  const gridEl = document.createElement('div');
  gridEl.className = 'condition-options-grid';
  gridEl.setAttribute('role', 'radiogroup');
  gridEl.setAttribute('aria-label', 'Điều kiện kết hợp khi bốc từ 2 người trở lên');

  const options: Array<{
    value: PickConditionMode;
    label: string;
    fullWidth?: boolean;
  }> = [
    { value: 'none', label: 'Tự do (Ngẫu nhiên)' },
    { value: 'pair_mf', label: '👫 Cân bằng 1 Nam - 1 Nữ' },
    { value: 'only_female', label: '👩 Chỉ Nữ' },
    { value: 'only_male', label: '👨 Chỉ Nam' },
    { value: 'custom_quota', label: '⚙️ Tùy chỉnh X Nam + Y Nữ', fullWidth: true },
  ];

  options.forEach((opt) => {
    const isSelected = currentMode === opt.value;
    const cardLabel = document.createElement('label');
    cardLabel.className = [
      'condition-option-card',
      opt.fullWidth ? 'condition-option-card--full' : '',
      isSelected ? 'is-selected' : '',
    ]
      .filter(Boolean)
      .join(' ');
    cardLabel.setAttribute('data-condition-option', opt.value);

    const radioInput = document.createElement('input');
    radioInput.type = 'radio';
    radioInput.name = 'pickConditionMode';
    radioInput.value = opt.value;
    radioInput.checked = isSelected;
    radioInput.className = 'condition-radio-input';

    const radioDot = document.createElement('span');
    radioDot.className = 'condition-radio-custom-dot';

    const textSpan = document.createElement('span');
    textSpan.className = 'condition-option-text';
    textSpan.textContent = opt.label;

    cardLabel.append(radioInput, radioDot, textSpan);

    // Nếu là tùy chọn thứ 5 (custom_quota), tích hợp thêm cụm nhập X Nam + Y Nữ gọn gàng ngay bên phải thẻ:
    if (opt.value === 'custom_quota') {
      const quotaWrap = document.createElement('div');
      quotaWrap.className = 'condition-custom-quota-inline';
      quotaWrap.style.display = isSelected ? 'inline-flex' : 'none';
      quotaWrap.addEventListener('click', (e) => e.stopPropagation());

      quotaWrap.innerHTML = `
        <label class="quota-mini-field">
          <input type="number" min="0" max="20" value="${cfg.customMinMale ?? 1}" class="quota-mini-input" data-quota-male />
          <span>Nam</span>
        </label>
        <span class="quota-plus">+</span>
        <label class="quota-mini-field">
          <input type="number" min="0" max="20" value="${cfg.customMinFemale ?? 1}" class="quota-mini-input" data-quota-female />
          <span>Nữ</span>
        </label>
      `;

      const maleInput = quotaWrap.querySelector<HTMLInputElement>('[data-quota-male]');
      const femaleInput = quotaWrap.querySelector<HTMLInputElement>('[data-quota-female]');
      const syncQuota = () => {
        const m = Math.max(0, Math.min(20, Number(maleInput?.value ?? 1)));
        const f = Math.max(0, Math.min(20, Number(femaleInput?.value ?? 1)));
        this.store.setConfig({
          pickConditionMode: 'custom_quota',
          customMinMale: m,
          customMinFemale: f,
        });
      };
      maleInput?.addEventListener('change', syncQuota);
      femaleInput?.addEventListener('change', syncQuota);

      cardLabel.appendChild(quotaWrap);
    }

    radioInput.addEventListener('change', () => {
      if (!radioInput.checked) return;
      // Cập nhật trạng thái active tại chỗ cho toàn bộ các thẻ mà không cần rebuild cả modal:
      gridEl.querySelectorAll<HTMLElement>('.condition-option-card').forEach((el) => {
        const val = el.getAttribute('data-condition-option');
        const active = val === opt.value;
        el.classList.toggle('is-selected', active);
        const inlineQuota = el.querySelector<HTMLElement>('.condition-custom-quota-inline');
        if (inlineQuota) {
          inlineQuota.style.display = active ? 'inline-flex' : 'none';
        }
      });
      const badgeEl = headerEl.querySelector<HTMLElement>('[data-condition-badge]');
      if (badgeEl) {
        badgeEl.textContent = modeLabels[opt.value];
      }
      this.store.setConfig({ pickConditionMode: opt.value });
    });

    gridEl.appendChild(cardLabel);
  });

  section.append(headerEl, gridEl);
  return section;
}
```

```css
/* 2. Trong src/ui/index.css — Style chuẩn cho Lưới 2 Cột Cân Đối của mục "Điều kiện kết hợp" (4T-01): */

.setting-row--condition-balanced {
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 12px !important;
  padding: 16px 0 !important;
}

.condition-section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.condition-section-title-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.condition-active-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--color-surface-elevated, #FFE6DD);
  border: 2px solid var(--color-stroke-plum, #6B3A5B);
  color: var(--color-text-body, #562B46);
  font-size: 12.5px;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
}

/* Lưới 2 cột cân xứng, khoảng cách 10px rõ ràng (Xóa bỏ hoàn toàn lỗi 5 nút xếp chồng dính viền!) */
.condition-options-grid {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 10px !important;
  width: 100% !important;
  box-sizing: border-box;
}

.condition-option-card {
  position: relative;
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  min-height: 46px;
  padding: 9px 14px !important;
  margin: 0 !important;
  background: var(--color-bg-cream, #FFF7F2);
  border: 2px solid var(--color-stroke-plum, #6B3A5B) !important;
  border-radius: 14px !important;
  box-shadow: 0 2px 0 rgba(107, 58, 91, 0.22);
  cursor: pointer;
  user-select: none;
  transition: background-color 140ms ease, transform 120ms ease, box-shadow 120ms ease;
  box-sizing: border-box;
}

.condition-option-card:hover {
  background: var(--color-surface-card, #FFF0EA);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--color-stroke-plum, #6B3A5B);
}

/* Tùy chọn thứ 5 trải rộng 2 cột ở hàng dưới cùng để cân đối hoàn hảo */
.condition-option-card--full {
  grid-column: 1 / -1 !important;
  justify-content: flex-start;
}

/* Trạng thái đang được chọn: Nền hồng phấn dịu, viền mận sắc nét, đổ bóng 3D đồng bộ */
.condition-option-card.is-selected,
.condition-option-card:has(input:checked) {
  background: #FFE5EC !important;
  border: 2.5px solid var(--color-stroke-plum, #6B3A5B) !important;
  box-shadow: 0 3px 0 var(--color-stroke-plum, #6B3A5B) !important;
  font-weight: 800;
}

.condition-radio-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.condition-radio-custom-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2.2px solid var(--color-stroke-plum, #6B3A5B);
  background: #FFF7F2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.condition-option-card.is-selected .condition-radio-custom-dot::after,
.condition-option-card:has(input:checked) .condition-radio-custom-dot::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-stroke-plum, #6B3A5B);
}

.condition-option-text {
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text-body, #562B46);
  line-height: 1.25;
}

/* Cụm nhập X Nam + Y Nữ nằm gọn bên phải thẻ thứ 5 khi được chọn */
.condition-custom-quota-inline {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-left: 8px;
}

.quota-mini-field {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-body, #562B46);
}

.quota-mini-input {
  width: 44px;
  height: 28px;
  padding: 0 6px;
  border-radius: 8px;
  border: 2px solid var(--color-stroke-plum, #6B3A5B);
  background: #FFF7F2;
  color: var(--color-text-body, #562B46);
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  text-align: center;
}
```

---

### 3.2. Code mẫu `4T-02`: Xóa Nút Nam - Nữ Mới Bị Thừa Ở Thanh Dưới, Chỉ Giữ Duy Nhất Nút Cũ `"Ghép: ..."` Đồng Bộ Thiết Kế (`src/ui/overlay.ts`)

```typescript
// Trong src/ui/overlay.ts:
// 1. Kiểm tra hàm khởi tạo / render các nút trên Thanh Công Cụ Phía Dưới (`.bottom-bar`):
// Hiện tại trên `.bottom-bar` đang có 2 phần tử điều khiển `pickConditionMode`:
//   - Phần tử A (Cái mới bị thừa — bé hơn, không có chữ "Ghép:", thiết kế lệch tông): `[ 👫 1 Nam - 1 Nữ v ]`
//   - Phần tử B (Cái cũ chuẩn — có chữ "Ghép: ...", cao 42px, bo tròn .cartoon-control đồng bộ): `[ Ghép: 👫 1 Nam - 1 Nữ v ]`
//
// 2. CÁCH SỬA BẮT BUỘC:
// - XÓA BỎ HOÀN TOÀN đoạn code tạo và `appendChild` Phần tử A (nút/select mới bé hơn)!
// - CHỈ GIỮ LẠI DUY NHẤT Phần tử B (nút cũ có nhãn `"Ghép: ..."` mang class `cartoon-control`):

export function formatBottomBarConditionLabel(mode: PickConditionMode, cfg?: AppConfig): string {
  switch (mode) {
    case 'pair_mf':
      return 'Ghép: 👫 1 Nam - 1 Nữ';
    case 'only_female':
      return 'Ghép: 👩 Chỉ Nữ';
    case 'only_male':
      return 'Ghép: 👨 Chỉ Nam';
    case 'custom_quota':
      return `Ghép: ⚙️ ${cfg?.customMinMale ?? 1} Nam + ${cfg?.customMinFemale ?? 1} Nữ`;
    case 'none':
    default:
      return 'Ghép: Tự do';
  }
}

// Trong syncUIWithStateInPlace() của UIOverlay (src/ui/overlay.ts):
// Cập nhật trực tiếp nhãn của nút "Ghép: ..." duy nhất này:
if (this.conditionBtnLabelEl) {
  this.conditionBtnLabelEl.textContent = formatBottomBarConditionLabel(
    cfg.pickConditionMode || 'none',
    cfg
  );
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4T.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.T MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4T.md` | Đặc tả gốc: `docs/phases/PHASE_4T_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4T-01** | Thiết kế lại phần UI **"Điều kiện kết hợp (khi bốc ≥ 2 người)"** trong `SettingsModal` sang bố cục Lưới 2 Cột Cân Đối (`.condition-options-grid`, `gap: 10px`, 4 mục đầu xếp 2×2, mục thứ 5 trải ngang kèm ô nhập `X Nam + Y Nữ`), xóa lỗi 5 nút xếp chồng dính viền | `emil-design-eng`, `design-taste-frontend`, `impeccable` | [ ] | `src/ui/settings-modal.ts`, `src/ui/index.css` | Mở Cài đặt thấy phần Điều kiện kết hợp chia lưới 2 cột cân đối, khoảng cách thoáng đều, không dính viền |
| **4T-02** | Xóa bỏ nút chọn Nam - Nữ mới bị thừa (cái bé hơn, lệch thiết kế `[ 👫 1 Nam - 1 Nữ v ]`) trên Thanh Công Cụ Phía Dưới (`.bottom-bar`); chỉ giữ lại **duy nhất 1 nút cũ (`[ Ghép: ... v ]`)** đồng bộ chiều cao `42px` và đổ bóng 3D với toàn bộ thanh dưới | `emil-design-eng`, `impeccable`, `break-ui` | [ ] | `src/ui/overlay.ts`, `src/ui/index.css` | Thanh dưới chỉ còn đúng 1 nút `"Ghép: ..."` duy nhất đồng bộ thiết kế với các nút còn lại |
| **4T-03** | Viết bộ Unit Test kiểm định tự động Phase 4.T (`test/phase4t-ui-condition-balance-and-single-bottom-button.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4t-ui-condition-balance-and-single-bottom-button.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
