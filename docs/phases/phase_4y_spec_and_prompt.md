# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.Y MASTER (11 HẠNG MỤC: NGƯỠNG AUTO GRAPHICS >= 60FPS, NÚT TẠM NGHỈ/THAM GIA & SỬA NÚT THÙNG RÁC XÓA HẲN TRONG DANH SÁCH, HỆ THỐNG THEME 4 MÙA XUÂN-HẠ-THU-ĐÔNG ĐỒNG BỘ MÀU LÁ & HIỆU ỨNG BỐC, TẮT DEFAULT 20/10 & ĐỒNG BỘ VỚI TOKT, CHẾ ĐỘ SỬA NHANH DANH SÁCH TEXT, LƯU BỀN VỮNG NHÓM NGƯỜI CHƠI QUA RELOAD, BGM DEFAULT 15%, ĐỒNG BỘ SFX THÔNG BÁO KẾT QUẢ CẢ 5 MODE, THÊM SFX HOA LÁ BAY MODE CỤ CHÓ, LÀM LẠI SFX ĐÁNH RẮM BỒ NÔNG & CHẶN LỘ THOẠI NGƯỜI ĐƯỢC CHỌN Ở MODE SÓNG THẦN)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4Y_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4Y.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4Y.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.Y MASTER (12 HẠNG MỤC NÂNG CẤP HỆ THỐNG, THEME 4 MÙA, QUẢN LÝ DANH SÁCH BỀN VỮNG, SỬA NHANH TEXT, CÂN BẰNG ÂM THANH & CHỐNG LỘ KẾT QUẢ SÓNG THẦN — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4Y_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4Y.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4Y.md` với bảng 12 hạng mục (`4Y-01` đến `4Y-12`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4Y_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4Y.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4Y_SPEC_AND_PROMPT.md` cho toàn bộ các hạng mục:**
>
>    * **`4Y-01` (`src/core/perf-monitor.ts` / `quality-governor.ts`, `src/world/scene.ts`, `src/main.ts` — Chỉnh lại Threshold FPS của Option Tự Động Chọn Đồ Họa [`auto`]: Phải đạt từ `60 FPS` trở lên mới phù hợp, nếu `< 60 FPS` tự động hạ xuống mức dưới):**
>      + **Nguyên nhân hiện tại**: Bộ tự động điều chỉnh chất lượng đồ họa (`QualityGovernor` / `auto` preset) đang đặt ngưỡng tụt FPS quá thấp (`30 FPS` hoặc `45 FPS`), nên máy chạy ở `48–55 FPS` bị giật vẫn bị giữ ở mức đồ họa cao.
>      + **Cách sửa bắt buộc**:
>        1. Đặt hằng số ngưỡng chuẩn **`AUTO_QUALITY_MIN_FPS = 60`**.
>        2. Khi tùy chọn chất lượng đồ họa đang ở chế độ **`Auto` (`qualityPreset === 'auto'`)**:
>           - Đo `smoothedFps` trung bình trong mỗi cửa sổ `1.5 giây` (khi tab đang hiển thị `!document.hidden`).
>           - **Nếu `smoothedFps < 60` (ví dụ `< 59.5 FPS`)**: một mức đồ họa chỉ được coi là phù hợp khi duy trì `>= 60 FPS`; nếu nhỏ hơn `60 FPS`, lập tức **nhảy xuống mức đồ họa thấp hơn 1 bậc** theo thứ tự:
>             `High` (144Hz / full particles & filler) $\rightarrow$ `Medium` (giảm 40% hạt hiệu ứng phụ, giảm filler) $\rightarrow$ `Low` (bật `reducedEffects = true`, tắt hạt phụ, giảm tối đa tải GPU).
>           - Chỉ cho phép giữ nguyên (hoặc nâng bậc nếu đang thử nghiệm) khi `smoothedFps >= 60`.
>
>    * **`4Y-02` (`src/ui/list-modal.ts`, `src/core/store.ts`, `src/ui/index.css` — Trong Danh Sách Người Chơi [Ảnh `image_c6adc2.png`]: Đổi nút `Còn / Đã loại` thành Nút Bật/Tắt Tạm Nghỉ / Tham Gia Bốc trực quan + Sửa dứt điểm nút Thùng Rác `🗑️` để xóa hẳn người chơi đó):**
>      + **Chẩn đoán từ Ảnh chụp `image_c6adc2.png`**:
>        1. Nút trạng thái `"Còn"` / `"Đã loại"` hiện tại gây khó hiểu (không rõ bấm vào có tác dụng gì).
>        2. Nút **Thùng rác (`🗑️`)** ở cuối mỗi dòng đáng lẽ phải xóa hẳn người chơi đó khỏi danh sách nhưng bấm vào lại không hoạt động (hoặc bị sự kiện re-render/blur nuốt mất click, hoặc chưa xóa khỏi `store` và danh sách lưu)!
>        3. Ba nút icon tròn nhỏ (`📋`, `📷`, `🎨`) bên trái đang đè chồng lên vòng tròn giới tính `♀` của từng dòng nhìn hơi chật.
>      + **Cách sửa bắt buộc trong `src/ui/list-modal.ts` & `src/core/store.ts`**:
>        1. **Đổi nút `Còn / Đã loại` thành Nút Gạt Nhanh "Tạm Nghỉ / Tham Gia Bốc" (`Toggle Active In Draw Pool`)**:
>           - Khi `person.alive === true`: Hiển thị nút màu Xanh Bạc Hà **`"✓ Tham gia"`** (tooltip: *"Đang trong danh sách bốc — Bấm để tạm cho nghỉ lượt này"*).
>           - Khi `person.alive === false`: Hiển thị nút màu Xám Tím Dịu **`"⏸ Tạm nghỉ"`** (làm mờ nhẹ dòng đó, tooltip: *"Đang tạm loại khỏi vòng bốc — Bấm để đưa vào bốc lại"*).
>           - Khi click vào nút này: Đảo trạng thái `person.alive = !person.alive` ngay tại chỗ, cập nhật vào `store`, tự động lưu vào nhóm danh sách hiện tại và cập nhật đám đông trên phố mà không đóng modal!
>        2. **Sửa dứt điểm Nút Thùng Rác (`🗑️`) — XÓA HẲN (`Hard Delete`) người chơi đó khỏi danh sách**:
>           - Gắn sự kiện `click` và `pointerdown` (`e.stopPropagation(); e.preventDefault();`) trực tiếp lên nút thùng rác `🗑️` của từng dòng.
>           - Khi bấm vào nút thùng rác `🗑️`:
>             + Gọi `this.store.removePersonPermanently(person.id)` (xóa hẳn phần tử có `id === person.id` khỏi mảng `state.persons`: `persons.filter(p => p.id !== id)`).
>             + Xóa hẳn người đó khỏi nhóm danh sách đang chọn trong `savedLists` và ghi ngay xuống `localStorage` (`saveListsToStorage()`).
>             + Xóa ngay dòng DOM `rowEl.remove()` và cập nhật lại số thứ tự `#1, #2...` cùng tổng số thành viên `Thành viên (N)` ngay lập tức!
>        3. **Sắp xếp lại cụm 3 nút nhỏ (`📋`, `📷`, `🎨`) cạnh Avatar** thành 1 cụm ngang gọn gàng tách khỏi vòng tròn giới tính để không đè lên nhau như trong `image_c6adc2.png`.
>
>    * **`4Y-03` (`src/core/types.ts`, `src/core/config.ts`, `src/world/style/season-themes.ts` [MỚI], `src/ui/settings-modal.ts`, `src/ui/index.css`, `src/world/props.ts`, `src/world/neu-backdrop.ts`, `src/modes/*` — Thiết kế Hệ Thống Theme 4 Mùa [`Xuân / Hạ / Thu / Đông`], đổi màu lá cây, màu giao diện & hiệu ứng hạt bay của các Mode Bốc):**
>      + **Ý tưởng & Thiết kế đồng bộ**:
>        - Bổ sung trường `seasonTheme: 'spring' | 'summer' | 'autumn' | 'winter'` vào `AppConfig` (mặc định `'spring'` — chính là theme Hoa Anh Đào màu hồng hiện tại).
>        - Tạo module **`src/world/style/season-themes.ts`** định nghĩa trọn bộ bảng màu UI (CSS Variables), màu bầu trời/cảnh nền, màu tán cây trên phố và màu/hình dáng hạt hiệu ứng của các mode bốc cho cả **4 Mùa**:
>          1. **🌸 Mùa Xuân (`'spring'` — Mặc định)**:
>             - Tông Hồng Đào Anh Đào (`#FFF7F2`, `#FFE5EC`, `#FF8FAB`, `#F72585`).
>             - Cây trên phố: Tán Hoa Anh Đào Hồng (`0xFFB3C6`, `0xFF8FAB`, `0xFFE5EC`).
>             - Hiệu ứng Mode Cụ Chó / UFO / Gắp Thú: **Cánh hoa anh đào hồng (`Sakura Petals`)**.
>          2. **☀️ Mùa Hạ (`'summer'` — Nắng Vàng & Lá Xanh Nhiệt Đới)**:
>             - Tông Xanh Ngọc Lục Bảo Mát Mẻ & Nắng Vàng Mật Ong (`--color-bg-cream: #F6FFF9`, `--color-surface-card: #E6F8EE`, `--color-accent-pink: #2EC4B6`, `--color-accent-lotus: #0EAD69`, `--color-butter: #FFD166`).
>             - Cây trên phố: **Tán Lá Xanh Mướt Mùa Hạ điểm Hoa Phượng Đỏ Cam** (`0x52B788`, `0x74C69D`, `0xB7E4C7` + chùm hoa phượng `0xFF6B6B`).
>             - Hiệu ứng Mode Cụ Chó / UFO / Gắp Thú: Đổi cánh hoa hồng sang **Lá Xanh Tươi, Cánh Hoa Phượng Đỏ & Hạt Nắng Vàng Lấp Lánh (`Summer Green Leaves & Golden Sunbeams`)**!
>          3. **🍂 Mùa Thu (`'autumn'` — Thu Hà Nội Lá Phong Vàng Đỏ)**:
>             - Tông Vàng Hổ Phách, Cam Đất & Đỏ Lá Phong Ấm Áp (`--color-bg-cream: #FFFDF7`, `--color-surface-card: #FFF3E0`, `--color-accent-pink: #F4A261`, `--color-accent-lotus: #E76F51`, `--color-butter: #E9C46A`).
>             - Cây trên phố: **Tán Lá Phong Đỏ Cam & Ngân Hạnh Vàng Rực** (`0xE76F51`, `0xF4A261`, `0xE9C46A`, `0xFFE082`).
>             - Hiệu ứng Mode Cụ Chó / UFO / Gắp Thú: Đổi cơn bão hoa sang **Bão Lá Phong Đỏ & Lá Ngân Hạnh Vàng Rơi Xoáy (`Autumn Maple & Golden Ginkgo Leaves`)**!
>          4. **❄️ Mùa Đông (`'winter'` — Tuyết Trắng & Pha Lê Băng)**:
>             - Tông Xanh Băng Bắc Cực & Trắng Tuyết Tinh Khôi (`--color-bg-cream: #F4F9FF`, `--color-surface-card: #E6F2FF`, `--color-accent-pink: #72C3DC`, `--color-accent-lotus: #3A86FF`, `--color-butter: #BDE0FE`).
>             - Cây trên phố: **Tán Cây Phủ Tuyết Trắng & Băng Xanh** (`0xE2ECF9`, `0xBDE0FE`, `0xFFFFFF`).
>             - Hiệu ứng Mode Cụ Chó / UFO / Gắp Thú: Đổi cơn bão hoa sang **Bão Bông Tuyết 6 Cánh & Tinh Thể Băng Lấp Lánh (`Winter Snowflakes & Ice Crystals`)**!
>        - Thêm bộ chọn **"🎨 Chủ đề 4 Mùa (Season Theme): 🌸 Xuân | ☀️ Hạ | 🍂 Thu | ❄️ Đông"** vào `SettingsModal` (`src/ui/settings-modal.ts`) để người dùng đổi mùa tức thì chỉ bằng 1 cú click!
>
>    * **`4Y-04` (`src/core/config.ts`, `src/world/neu-backdrop.ts`, `src/world/tokt-monument.ts`, `src/world/scene.ts`, `src/ui/settings-modal.ts` — Bỏ chế độ `20/10` khỏi Default [`tributeBanner: false`] & Đồng bộ 100% chế độ `20/10` với hiệu ứng `20/10` ở Mode `TOKT`):**
>      + **1. Tắt chế độ `20/10` ở cấu hình mặc định (`DEFAULT_CONFIG`)**:
>        - Trong `src/core/config.ts`, đặt **`tributeBanner: false`** (cùng các alias `oct20BannerOn: false`, `showTributeBanner: false`) trong `DEFAULT_CONFIG` để khi mở web mặc định không tự bật băng rôn 20/10.
>      + **2. Đồng bộ tuyệt đối 100% giữa Công tắc `20/10` và hiệu ứng `20/10` ở Đài `TOKT`**:
>        - Kiểm tra `TOKTSignatureMonument` (`src/world/tokt-monument.ts`) và `NEUBackdrop` (`src/world/neu-backdrop.ts`):
>          + Cụm ruy-băng và hoa/trái tim/hộp quà **`FloatingOct20CelebrationFX` (`"MỪNG NGÀY 20/10"`)** nằm phía trên Đài `TOKT` **CHỈ ĐƯỢC HIỂN THỊ KHI CẢ `config.toktMode === true` VÀ `config.tributeBanner === true`** (`this.oct20CelebrationFX.container.visible = Boolean(isToktEnabled && isTribute2010Enabled)`).
>          + Nếu người dùng bật `TOKT` nhưng đang tắt `20/10` (`tributeBanner === false`), Đài `TOKT` chỉ hiển thị khối chữ `T O K T` và các ký hiệu toán học, **tuyệt đối không tự ý hiện ruy-băng `20/10`**!
>          + Ngược lại, khi người dùng bật công tắc `20/10` (`tributeBanner === true`), cả băng rôn `20/10` bên Hội trường A lẫn hiệu ứng `FloatingOct20CelebrationFX` trên Đài `TOKT` đều đồng loạt bật lên đồng bộ 100%!
>
>    * **`4Y-05` (`src/ui/list-modal.ts`, `src/ui/index.css` — Thêm Chế Độ Chỉnh Sửa Danh Sách Nhanh [`Quick Bulk Text Edit`] ngay trong thanh/khung Nhập Nhanh của `ListModal`):**
>      + **Yêu cầu từ người dùng**: *"thêm chế độ chỉnh sửa danh sách nhanh, giống như chế độ nhập danh sách nhanh, tại đó hiện tên, giới tính<chủng tộc>, có thể sửa rồi tự đọc lại, hoặc nhét nó đúng vào thanh thêm nhanh, sau khi oge, lưu thì oge, tùy, làm sao tối ưu là được"*.
>      + **Thiết kế tối ưu nhất — Tích hợp trực tiếp vào Khu vực Nhập/Sửa Nhanh trong `ListModal` (`src/ui/list-modal.ts`)**:
>        1. Tại khung **"⚡ Nhập / Chỉnh sửa danh sách nhanh"**, thêm nút **`"📝 Tải danh sách hiện tại lên để sửa nhanh"`** (hoặc tự động điền sẵn khi bấm tab **`"✏️ Sửa nhanh toàn bộ"`**).
>        2. Khi bấm vào, toàn bộ danh sách người chơi hiện tại được xuất ra ô `textarea` theo cú pháp cực kỳ ngắn gọn, dễ đọc và dễ sửa (mỗi người 1 dòng):
>           `Tên, Giới tính <Chủng tộc>` (hoặc kèm hệ số nếu `weight !== 1`):
>           Ví dụ:
>           ```text
>           Ngọc Mai, Nữ <Người>
>           Khánh Linh, Nữ <Bò>
>           Thu Trang, Nữ <Mèo>
>           Minh Khang, Nam <Chó>
>           Đức Phong, Nam <Gà> *2
>           ```
>        3. Viết bộ Parser thông minh `parseQuickBulkEditLine(line)` hỗ trợ linh hoạt mọi cách gõ của người dùng:
>           - Cú pháp có ngoặc nhọn: `Tên, Giới tính <Chủng tộc>` (ví dụ `Ngọc Mai, Nữ <Bò>`, `Hoàng Nam, Nam <Vịt>`).
>           - Cú pháp dấu gạch đứng hoặc dấu phẩy: `Tên | Giới tính | Chủng tộc | Hệ số` hoặc `Tên, Giới tính, Chủng tộc`.
>           - Tự động nhận diện chủng tộc/skin tiếng Việt không dấu hoặc có dấu: `người/human/default` $\rightarrow$ `'default'`, `bò/bo/cow` $\rightarrow$ `'cow'`, `gà/ga/chicken` $\rightarrow$ `'chicken'`, `vịt/vit/duck` $\rightarrow$ `'duck'`, `mèo/meo/cat` $\rightarrow$ `'cat'`, `chó/cho/cún/dog` $\rightarrow$ `'dog'`, `thỏ/tho/rabbit` $\rightarrow$ `'rabbit'`, `gấu/gau/bear` $\rightarrow$ `'bear'`.
>        4. Khi người dùng sửa xong trong ô text và bấm nút **`"💾 Lưu & Cập nhật danh sách"`**:
>           - Tự động đọc lại toàn bộ các dòng, bảo toàn `id` và ảnh custom (`avatarDataUrl`) của những người trùng tên, cập nhật ngay `name`, `gender`, `presetId` (chủng tộc), `weight`, đồng bộ vào `store` và lưu bền vững vào `savedLists`!
>
>    * **`4Y-06` (`src/core/store.ts`, `src/ui/list-modal.ts`, `src/core/db.ts` — Lưu trữ bền vững [`Persistent Cache`] cho Tính năng Thêm Nhóm Người Chơi Mới / Đặt Tên Nhóm qua mỗi lần Reload Web):**
>      + **Nguyên nhân hiện tại**: Khi người dùng tạo một nhóm người chơi mới, đặt tên nhóm và thêm thành viên trong `ListModal`, dữ liệu các nhóm (`customLists` / `savedLists`) hoặc chưa được ghi đồng bộ xuống `localStorage` mỗi khi sửa thành viên, hoặc khi F5 reload trang hàm khởi tạo `Store` lại nạp đè danh sách mặc định mà không khôi phục đúng nhóm đang chọn (`activeListId`) và danh sách các nhóm đã tạo!
>      + **Cách sửa bắt buộc**:
>        1. Tạo cơ chế lưu trữ bền vững 2 lớp (`localStorage` + `IndexedDB`) với key chuẩn `'ai_bi_hut_custom_lists_cache_v2'` và `'ai_bi_hut_active_list_id_v2'`.
>        2. Mỗi nhóm có cấu trúc: `{ id: string; name: string; updatedAt: number; persons: Person[] }`.
>        3. **Tự động lưu tức thì (`Auto-Sync on Every Action`)**:
>           - Mỗi khi người dùng: (a) Tạo nhóm mới & đặt tên nhóm; (b) Đổi tên nhóm; (c) Xóa nhóm; (d) Chuyển sang nhóm khác; (e) Thêm/xóa người, đổi tên, đổi giới tính, đổi chủng tộc/skin, bật/tắt tạm nghỉ hoặc sửa nhanh danh sách $\rightarrow$ **Lập tức đồng bộ mảng `persons` hiện tại vào đúng nhóm `activeListId` trong `savedLists` và ghi ngay xuống `localStorage`!**
>        4. **Khôi phục chuẩn xác 100% khi Reload Web (`F5`)**:
>           - Khi mở lại web hoặc reload trang, `store` đọc `activeListId` và `savedLists` từ `localStorage`, nạp đúng danh sách người chơi của nhóm gần nhất mà người dùng đang sử dụng — **đảm bảo reload web 100 lần cũng không bao giờ bị bay mất danh sách hay nhóm đã tạo!**
>
>    * **`4Y-07` (`src/core/config.ts`, `src/audio/bgm-manager.ts` — Chỉnh âm lượng Nhạc Nền BGM mặc định xuống `15%` [`bgmVolume: 0.15`]):**
>      + Trong `DEFAULT_CONFIG` (`src/core/config.ts`) và `BGMManager` (`src/audio/bgm-manager.ts`), đổi giá trị mặc định của `bgmVolume` từ `0.5` xuống **`0.15`** (`15%`).
>      + Thêm cờ migration nhẹ `bgmVol15Migrated_v4y`: nếu cấu hình cũ trong `localStorage` đang ở mức mặc định cũ `0.5` và chưa có cờ này, tự động đưa về `0.15` để người dùng có ngay mức âm lượng nhạc nền `15%` êm dịu.
>
>    * **`4Y-08` (`src/modes/tsunami/index.ts`, `src/modes/pelican/index.ts`, `src/modes/aura-dog/index.ts`, `src/ui/result-modal.ts` — Đồng bộ Hiệu ứng Âm thanh khi kết thúc & hiển thị Thanh Thông Báo Người Bốc Trúng cho cả Sóng Thần, Bồ Nông và Cụ Chó):**
>      + **Nguyên nhân**: Hiện tại khi kết thúc lượt bốc và hiện bảng thông báo người trúng (`ResultModal`), `ClawMode` và `UfoMode` có phát hiệu ứng âm thanh chiến thắng (`claw_win` / `result_pop`), nhưng `TsunamiMode`, `PelicanMode` và `AuraDogMode` lại kết thúc trong im lặng!
>      + **Cách sửa bắt buộc**:
>        1. Ở cuối hàm `run()` của cả 3 mode **`TsunamiMode`** (`src/modes/tsunami/index.ts`), **`PelicanMode`** (`src/modes/pelican/index.ts`) và **`AuraDogMode`** (`src/modes/aura-dog/index.ts`), ngay khi hoàn tất hoạt ảnh cuối cùng để chuẩn bị hiện bảng kết quả, gọi:
>           `ctx.audio.play('claw_win'); ctx.audio.play('result_pop');`
>        2. Đồng thời ngay trong `ResultModal.show()` (`src/ui/result-modal.ts`), thêm bộ phát bảo hiểm có chống trùng lặp (`lastResultFanfareTimeMs` cách nhau `> 300ms`): nếu mode vừa kết thúc chưa phát `result_pop` trong `300ms` qua thì `ResultModal.show()` tự động gọi `audio.play('claw_win'); audio.play('result_pop');` để **cả 5/5 mode đều có hiệu ứng âm thanh chúc mừng rộn ràng khi bảng thông báo người trúng hiện ra**!
>
>    * **`4Y-09` (`src/audio/sound-effects.ts`, `src/audio/api.ts`, `src/modes/aura-dog/index.ts` — Mode Cụ Chó (`aura-dog`): Thêm SFX Gió Tiên & Hoa/Lá Bay Lướt Qua Màn Hình ở cả Intro và Outro):**
>      + Trong `SoundEffectsManager` (`src/audio/sound-effects.ts`), thiết kế hàm **`playSakuraFoliageWindSweepSfx(isOutro = false)`**:
>        - Kết hợp **Luồng Gió Lụa Lọc Thông Dải (`Filtered Pink-Noise Wind Whoosh`)** quét mượt từ `260Hz -> 920Hz -> 320Hz` tạo tiếng gió cuốn hàng trăm cánh hoa/lá bay vút qua màn hình, đi kèm **Chuỗi Chuông Gió Ngũ Cung & Tiếng Lá Xào Xạc Lấp Lánh (`Pentatonic Breeze Chimes`: `E5 - F#5 - A5 - B5 - C#6 - E6`)**.
>      + Trong `AuraDogMode.run(ctx)` (`src/modes/aura-dog/index.ts`):
>        - Gọi `soundEffects.playSakuraFoliageWindSweepSfx(false)` ngay khi bắt đầu cơn bão hoa/lá ở **Pha 1 Intro** (và lặp nhẹ 1 nhịp gió phụ ở giữa Intro khi Cụ Chó giáng trần).
>        - Gọi `soundEffects.playSakuraFoliageWindSweepSfx(true)` ngay khi cơn bão hoa/lá cận cảnh lướt qua ống kính ở **Pha 5 Outro**!
>
>    * **`4Y-10` (`src/audio/sound-effects.ts`, `src/modes/pelican/index.ts` — Làm lại toàn diện SFX Đánh Rắm Bồ Nông [`playCartoonFartBlast`] sống động, hài hước gấp bội):**
>      + **Nguyên nhân**: Tiếng rắm cũ chỉ dùng 1 oscillator `sawtooth` đơn giản nên nghe còn giống tiếng còi/synth điện tử.
>      + **Thiết kế lại `playCartoonFartBlast()` trong `src/audio/sound-effects.ts` bằng Kiến Trúc Tổng Hợp 4 Lớp Âm Học Hoạt Hình (`4-Layer Comical Brass & Bubble Ripper Fart Synth`)**:
>        1. **Lớp 1 — Cú Nổ Áp Suất Mở Màn (`Initial Pressure Pop`, `0.00s -> 0.09s`)**: Xung trầm `165Hz -> 42Hz` tạo tiếng *"BỤP!"* mở đầu cực kỳ uy lực.
>        2. **Lớp 2 — Sóng Kép Rung Môi Kèn Đồng (`Dual Detuned Sawtooth + Square Lip-Buzz Ripper`, `0.04s -> 0.88s`)**: 2 Oscillator lệch pha (`116Hz` & `123Hz` tụt xuống `44Hz`, ở giữa `0.42s` nhồi thêm 1 nhịp rặn cao lên `88Hz` rồi tụt xuống `36Hz`) được điều biến bởi **2 LFO bất đối xứng (`28Hz` flutter + `6.5Hz` wobble)** tạo tiếng *"phành-phạch-phạch-bủm-rẹt"* chân thực và hài hước.
>        3. **Lớp 3 — Bộ Lọc Cộng Hưởng Formant (`Resonant Formant Filter Sweep`, `Q = 4.2`)**: Quét tần số cắt qua `680Hz -> 220Hz -> 540Hz -> 180Hz` tạo âm sắc ấm, dày, không bị rè chói.
>        4. **Lớp 4 — Luồng Khí Xì & Tiếng "Pẹt!" Kết Thúc (`Air Puff Noise & Final Squeak Tail`, `0.80s -> 0.96s`)**: Nhịp kết thúc có một tiếng *"pẹt!"* ngắn (`320Hz -> 180Hz`) cực kỳ duyên dáng và gây cười!
>
>    * **`4Y-11` (`src/modes/tsunami/index.ts`, `src/world/speech-manager.ts`, `src/world/person-sprite.ts` — Mode Sóng Thần (`tsunami`): Sửa dứt điểm lỗi hiện Box Chat / Thoại của Người Được Chọn làm lộ kết quả):**
>      + **Chẩn đoán chính xác nguyên nhân gây lộ kết quả ở Mode Sóng Thần**:
>        - Khi chọn 1 người, đúng người đó hiện box chat thoại; khi chọn nhiều người, người đầu tiên trong danh sách được chọn (`chosen[0]`) hiện box chat thoại!
>        - **Thủ phạm**: Trong `src/modes/tsunami/index.ts`, ở pha đầu khi sóng thần bắt đầu ập vào (hoặc trong `SpeechManager` / `CrowdManager`), code đang chọn mục tiêu phát câu thoại cảm thán từ `chosenSprites[0]` (hoặc lấy từ `allSprites` mà **chưa loại trừ những người nằm trong `chosen`**!).
>      + **Cách sửa bắt buộc (Chặn lộ kết quả 100% ở Mode Sóng Thần)**:
>        1. Ngay dòng đầu tiên của `TsunamiMode.run(ctx)` (`src/modes/tsunami/index.ts`):
>           - Tạo tập hợp `const chosenIdSet = new Set(chosen.map((p) => p.id));`.
>           - Duyệt qua toàn bộ `chosenSprites`:
>             ```ts
>             for (const victim of chosenSprites) {
>               victim.isSpeechBlocked = true;
>               victim.clearSpeechBubble?.();
>               speech.clearForActor?.(victim.id);
>             }
>             ```
>        2. Tìm TẤT CẢ các lời gọi `speech.say(...)` hoặc tạo box chat trong `src/modes/tsunami/index.ts` (và các file phụ của `tsunami/`):
>           - **XÓA BỎ HOÀN TOÀN việc truyền `chosen[0].id` hay `chosenSprites[i].id` vào `speech.say(...)`!**
>           - Nếu muốn hiện 1–2 câu thoại hoảng loạn của người đi đường lúc sóng thần dâng lên, **BẮT BUỘC chỉ lọc lấy những người KHÔNG ĐƯỢC CHỌN (`const bystanders = allSprites.filter((s) => !chosenIdSet.has(s.id));`)** rồi chọn ngẫu nhiên trong `bystanders`! Nếu `bystanders.length === 0` thì không hiện thoại của bất kỳ ai.
>           - Đồng thời trong `SpeechManager.say(actorId, ...)` (`src/world/speech-manager.ts`), thêm chốt chặn: nếu `sprite?.isSpeechBlocked === true` hoặc `sprite?.isCaptured === true` thì `return;` ngay lập tức, tuyệt đối không vẽ box chat!
>
>    * **`4Y-12` (`test/phase4y-seasons-list-cache-fps-audio-and-tsunami-fix.test.ts` — Bộ Unit Test Kiểm Chứng Toàn Diện Phase 4.Y):**
>      + Viết bộ test kiểm chứng tự động toàn bộ 11 hạng mục trên và chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 12/12 hạng mục trong `docs/handoff/PROGRESS_PHASE_4Y.md` đã được tích `[x]`.

---

## PHẦN 2: BẢNG TỔNG HỢP CHẨN ĐOÁN GỐC RỄ & GIẢI PHÁP KỸ THUẬT (11 YÊU CẦU PHASE 4.Y)

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ hiện tại | Giải pháp kỹ thuật triệt để trong Phase 4.Y |
| :---: | :--- | :--- | :--- |
| **`4Y-01`** | **Threshold FPS ở Option Tự động chọn đồ họa (`auto`)**: Phải `>= 60 FPS` mới phù hợp với mức đồ họa đó, nếu `< 60 FPS` thì nhảy xuống mức dưới. | • Ngưỡng hạ cấp đồ họa tự động trong `QualityGovernor` đang để thấp (`30–45 FPS`), nên khi FPS tụt xuống `48–58 FPS` vẫn giữ mức đồ họa cao gây lag. | • Đặt ngưỡng cứng **`AUTO_QUALITY_MIN_FPS = 60`**.<br>• Khi bật `Auto`, nếu `smoothedFps < 60` trong cửa sổ đo, lập tức hạ 1 bậc (`High -> Medium -> Low`). |
| **`4Y-02`** | **Danh sách người chơi (`image_c6adc2.png`)**:<br>1. Đổi status `Còn / Đã loại` thành nút tạm loại bỏ khỏi danh sách bốc cho tiện.<br>2. Nút thùng rác `🗑️` phải xóa hẳn người chơi đó nhưng đang không dùng được. | • Nhãn `Còn` nhìn như tag tĩnh, chưa trực quan.<br>• Nút `🗑️` trong `ListModal` bị thiếu handler xóa cứng hoặc bị sự kiện re-render chặn mất nên bấm không xóa được người chơi. | • Đổi thành nút gạt trực quan **`"✓ Tham gia"` $\leftrightarrow$ `"⏸ Tạm nghỉ"`** (bấm 1 phát là tạm loại khỏi vòng bốc hoặc đưa vào lại).<br>• Sửa nút **`🗑️` xóa vĩnh viễn (`removePersonPermanently`)** khỏi `store`, `savedLists` và DOM ngay lập tức. |
| **`4Y-03`** | **Thêm Theme 4 Mùa (`Xuân, Hạ, Thu, Đông`) trong Setting**: Đổi màu lá cây, giao diện và hiệu ứng của các mode bốc cho phù hợp. | • Hiện chỉ có duy nhất 1 tông màu Hồng Mùa Xuân cố định. | • Tạo `season-themes.ts` với **4 Mùa**: **🌸 Xuân** (Hoa anh đào hồng), **☀️ Hạ** (Lá xanh ngọc & Hoa phượng đỏ / Nắng vàng), **🍂 Thu** (Lá phong đỏ cam & Ngân hạnh vàng), **❄️ Đông** (Tuyết trắng & Tinh thể băng xanh), đồng bộ cả cây trên phố lẫn hiệu ứng của các mode bốc! |
| **`4Y-04`** | **Bỏ chế độ `20/10` khỏi Default** (`false`), và đồng bộ 100% chế độ `20/10` với hiệu ứng `20/10` ở mode `TOKT`. | • `DEFAULT_CONFIG` đang bật sẵn `tributeBanner: true`, và hiệu ứng `20/10` trên Đài `TOKT` đôi khi hiện độc lập với công tắc `20/10`. | • Đặt `tributeBanner: false` làm mặc định.<br>• Khóa chặt `FloatingOct20CelebrationFX` trên Đài `TOKT` chỉ hiện khi `toktMode && tributeBanner` cùng bật. |
| **`4Y-05`** | **Thêm chế độ Chỉnh sửa danh sách nhanh** (giống nhập nhanh): Hiện `Tên, Giới tính <Chủng tộc>`, sửa xong tự đọc lại và lưu. | • Khung nhập nhanh hiện chỉ cho thêm mới một chiều, chưa cho tải danh sách đang có ra dạng text để sửa hàng loạt. | • Thêm nút **`"📝 Tải danh sách hiện tại lên ô sửa nhanh"`** xuất ra dạng `Tên, Giới tính <Chủng tộc>` (ví dụ `Ngọc Mai, Nữ <Bò>`) và nút **`"💾 Lưu & Cập nhật danh sách"`** đọc lại toàn bộ thay đổi trong 1 click! |
| **`4Y-06`** | **Tính năng thêm nhóm người chơi mới, đặt tên**: Phải lưu cached theo đúng lần log đó, không bị bay mất danh sách mỗi lần reload web. | • Các nhóm mới tạo (`savedLists` & `activeListId`) chưa được ghi/khôi phục đồng bộ từ `localStorage` trước khi nạp `DEFAULT_PERSONS` khi reload. | • Tự động lưu `savedLists` và `activeListId` vào `localStorage` sau mọi thao tác và khôi phục chuẩn xác nhóm đang dùng ngay khi khởi động web. |
| **`4Y-07`** | **Chỉnh BGM default `15%` âm lượng thôi**. | • `bgmVolume` mặc định đang là `0.5` (`50%`) hơi to. | • Đổi `DEFAULT_CONFIG.bgmVolume = 0.15` (`15%`) kèm migration nhẹ cho cấu hình mặc định cũ. |
| **`4Y-08`** | **SFX khi kết thúc & hiện bảng thông báo người trúng**: Máy gắp và UFO có âm thanh, nhưng Sóng thần, Bồ nông, Chó chưa có. | • Cuối hàm `run()` của `tsunami`, `pelican`, `aura-dog` chưa gọi `audio.play('claw_win')` / `audio.play('result_pop')`. | • Bổ sung phát `claw_win` + `result_pop` khi kết thúc cho cả **Sóng Thần, Bồ Nông, Cụ Chó** và bảo hiểm trong `ResultModal.show()`. |
| **`4Y-09`** | **Mode Cụ Chó**: Hiệu ứng hoa, lá bay qua cho thêm SFX đi. | • Khi bão hoa/lá lướt qua màn hình ở Intro & Outro chưa có tiếng gió lụa và chuông gió. | • Thêm `playSakuraFoliageWindSweepSfx()` (tiếng gió lụa cuốn hoa lá + chuông gió ngũ cung) phát ở cả Intro và Outro của Mode Cụ Chó. |
| **`4Y-10`** | **Làm lại SFX đánh rắm Bồ Nông**. | • Tiếng rắm cũ chỉ có 1 sóng răng cưa đơn điệu. | • Thiết kế lại `playCartoonFartBlast()` 4 lớp: Cú nổ áp suất đầu $\rightarrow$ Kèn đồng rung môi 2 oscillator lệch pha $\rightarrow$ Lọc cộng hưởng formant $\rightarrow$ Tiếng xì hơi & *"pẹt!"* cuối pha. |
| **`4Y-11`** | **Mode Sóng Thần**: Vẫn hiện box chat/thoại của người được chọn (chọn 1 người hiện đúng người đó, chọn nhiều người hiện 1 người trong nhóm được chọn) làm lộ hết kết quả! | • Đầu `TsunamiMode.run()` đang gọi `speech.say` trên `chosen[0]` (hoặc chưa lọc `chosen` khỏi danh sách người phát thoại hoảng loạn). | • Khóa `isSpeechBlocked = true` và xóa thoại cho toàn bộ `chosenSprites` ngay từ `t = 0`; chỉ chọn người phát thoại từ `bystanders = allSprites.filter(s => !chosenIdSet.has(s.id))`. |

---

## PHẦN 3: CODE MẪU CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.Y)

### 3.1. Code mẫu `4Y-01`: Ngưỡng FPS Tự Động Chọn Đồ Họa (`Auto Quality Threshold >= 60 FPS`) (`src/core/perf-monitor.ts` / `src/world/scene.ts`)

```typescript
// Trong bộ quản lý chất lượng đồ họa tự động (QualityGovernor / PerfMonitor / WorldScene):
export const AUTO_QUALITY_MIN_FPS = 60; // Phải đạt từ 60 FPS trở lên mới phù hợp với mức đồ họa hiện tại!

export type GraphicsQualityTier = 'high' | 'medium' | 'low';

export class AutoQualityGovernor {
  private currentTier: GraphicsQualityTier = 'high';
  private below60StreakCount = 0;
  private lastStepDownTimeMs = 0;

  public evaluateFpsWindow(
    smoothedFps: number,
    isAutoMode: boolean,
    nowMs = performance.now(),
    onStepDown?: (nextTier: GraphicsQualityTier) => void
  ): GraphicsQualityTier {
    if (!isAutoMode) return this.currentTier;
    if (typeof document !== 'undefined' && document.hidden) return this.currentTier;

    // [4Y-01 FIX]: Nếu FPS trung bình nhỏ hơn 60 FPS (ngưỡng an toàn 59.5 FPS):
    if (smoothedFps < 59.5) {
      this.below60StreakCount += 1;
      // Nếu tụt dưới 60 FPS liên tiếp trong 2 cửa sổ đo (~1.5s) và cách lần hạ trước >= 2s:
      if (this.below60StreakCount >= 2 && nowMs - this.lastStepDownTimeMs >= 2000) {
        this.below60StreakCount = 0;
        this.lastStepDownTimeMs = nowMs;
        if (this.currentTier === 'high') {
          this.currentTier = 'medium';
          onStepDown?.('medium');
        } else if (this.currentTier === 'medium') {
          this.currentTier = 'low';
          onStepDown?.('low');
        }
      }
    } else {
      // Đạt >= 60 FPS -> Phù hợp với mức đồ họa hiện tại, reset bộ đếm cảnh báo:
      this.below60StreakCount = 0;
    }

    return this.currentTier;
  }
}
```

---

### 3.2. Code mẫu `4Y-02`, `4Y-05` & `4Y-06`: Nút Tạm Nghỉ / Tham Gia Bốc, Sửa Nút Thùng Rác `🗑️` Xóa Hẳn Người Chơi, Chế Độ Sửa Nhanh Danh Sách Text & Lưu Bền Vững Nhóm Người Chơi Qua Reload (`src/core/store.ts`, `src/ui/list-modal.ts`)

```typescript
// 1. Trong src/core/store.ts — Lưu trữ bền vững Các Nhóm Danh Sách Người Chơi (Saved Player Lists Cache)
//    và hàm XÓA HẲN người chơi (removePersonPermanently):

export interface SavedPlayerListGroup {
  id: string;
  name: string;
  updatedAt: number;
  persons: Person[];
}

const SAVED_LISTS_STORAGE_KEY = 'ai_bi_hut_saved_lists_cache_v2';
const ACTIVE_LIST_ID_STORAGE_KEY = 'ai_bi_hut_active_list_id_v2';

// Bên trong class Store (src/core/store.ts):
public getSavedLists(): Record<string, SavedPlayerListGroup> {
  try {
    const raw = localStorage.getItem(SAVED_LISTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage error
  }
  return {};
}

public getActiveListId(): string {
  try {
    return localStorage.getItem(ACTIVE_LIST_ID_STORAGE_KEY) || 'default';
  } catch {
    return 'default';
  }
}

/**
 * [4Y-06 FIX]: Tự động đồng bộ danh sách người chơi hiện tại vào đúng nhóm đang mở trong localStorage.
 * Đảm bảo tạo nhóm mới, đặt tên, sửa/xóa người xong thì F5 reload web KHÔNG BAO GIỜ bị mất danh sách!
 */
public syncCurrentPersonsToActiveSavedList(customListName?: string): void {
  try {
    const activeId = this.getActiveListId();
    const lists = this.getSavedLists();
    const existing = lists[activeId];
    lists[activeId] = {
      id: activeId,
      name: customListName || existing?.name || 'Danh sách Mặc định',
      updatedAt: Date.now(),
      persons: this.state.persons.map((p) => ({ ...p })),
    };
    localStorage.setItem(SAVED_LISTS_STORAGE_KEY, JSON.stringify(lists));
    localStorage.setItem(ACTIVE_LIST_ID_STORAGE_KEY, activeId);
  } catch (err) {
    console.warn('[Store] Failed to cache saved list:', err);
  }
}

/**
 * [4Y-02 FIX]: Xóa hẳn (Hard Delete) một người chơi khỏi danh sách khi bấm nút Thùng Rác 🗑️!
 */
public removePersonPermanently(personId: string): void {
  const nextPersons = this.state.persons.filter((p) => p.id !== personId);
  this.state = {
    ...this.state,
    persons: nextPersons,
  };
  this.saveToStorage();
  this.syncCurrentPersonsToActiveSavedList();
  globalEventBus.emit('persons:updated', this.state.persons);
  this.notifyListeners();
}

/**
 * [4Y-02 FIX]: Nút bật/tắt nhanh "✓ Tham gia" <-> "⏸ Tạm nghỉ" trong vòng bốc:
 */
public togglePersonParticipation(personId: string): boolean {
  let nextAlive = true;
  const nextPersons = this.state.persons.map((p) => {
    if (p.id === personId) {
      nextAlive = !p.alive;
      return { ...p, alive: nextAlive };
    }
    return p;
  });
  this.state = {
    ...this.state,
    persons: nextPersons,
  };
  this.saveToStorage();
  this.syncCurrentPersonsToActiveSavedList();
  globalEventBus.emit('persons:updated', this.state.persons);
  this.notifyListeners();
  return nextAlive;
}
```

```typescript
// 2. Trong src/ui/list-modal.ts — Chế độ Chỉnh Sửa Danh Sách Nhanh (Quick Bulk Text Editor)
//    hiển thị `Tên, Giới tính <Chủng tộc>`, cho phép sửa trực tiếp rồi đọc lại & lưu:

const PRESET_TO_VI_LABEL: Record<string, string> = {
  default: 'Người',
  cow: 'Bò',
  chicken: 'Gà',
  duck: 'Vịt',
  cat: 'Mèo',
  dog: 'Chó',
  rabbit: 'Thỏ',
  bear: 'Gấu',
};

const VI_LABEL_TO_PRESET: Record<string, string> = {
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
 * Xuất toàn bộ danh sách người chơi hiện tại ra chuỗi văn bản để người dùng sửa nhanh:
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
 * Đọc lại văn bản từ ô Chỉnh sửa nhanh / Nhập nhanh thành mảng Person[]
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
    let working = line.replace(/^#\d+\s*[\.\-\)]?\s*/, '').trim();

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
    let id = prev && !usedIds.has(prev.id) ? prev.id : `person_${Date.now()}_${idx}`;
    usedIds.add(id);

    result.push({
      ...(prev ?? {}),
      id,
      name,
      gender,
      presetId,
      weight,
      alive,
    } as Person);
  });

  return result;
}
```

---

### 3.3. Code mẫu `4Y-03`: Hệ Thống Theme 4 Mùa (`Xuân / Hạ / Thu / Đông`) — Đổi Màu Giao Diện, Màu Tán Cây & Hiệu Ứng Hạt Của Các Mode Bốc (`src/world/style/season-themes.ts` [MỚI], `src/ui/settings-modal.ts`, `src/world/props.ts`, `src/modes/aura-dog/index.ts`)

```typescript
// Tạo file mới: src/world/style/season-themes.ts
export type SeasonThemeId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonThemePalette {
  id: SeasonThemeId;
  label: string;
  description: string;
  // Biến CSS giao diện DOM:
  cssVars: {
    '--color-bg-cream': string;
    '--color-surface-card': string;
    '--color-surface-elevated': string;
    '--color-accent-pink': string;
    '--color-coral-hover': string;
    '--color-accent-lotus': string;
  };
  // Màu tán cây trên phố (3 tầng lá: sau, giữa, đỉnh sáng):
  treeCanopyColors: [number, number, number];
  // Bảng 5 màu hạt/lá/hoa/tuyết cho Mode Cụ Chó, UFO, Gắp Thú:
  particlePalette: [number, number, number, number, number];
  particleShape: 'sakura' | 'summer_leaf' | 'autumn_maple' | 'winter_snowflake';
}

export const SEASON_THEMES: Record<SeasonThemeId, SeasonThemePalette> = {
  spring: {
    id: 'spring',
    label: '🌸 Mùa Xuân (Hoa Anh Đào)',
    description: 'Sắc hồng phấn hoa anh đào ấm áp mặc định',
    cssVars: {
      '--color-bg-cream': '#FFF7F2',
      '--color-surface-card': '#FFF0EA',
      '--color-surface-elevated': '#FFE6DD',
      '--color-accent-pink': '#FF8FAB',
      '--color-coral-hover': '#FF758F',
      '--color-accent-lotus': '#F72585',
    },
    treeCanopyColors: [0xFF8FAB, 0xFFB3C6, 0xFFE5EC],
    particlePalette: [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xF72585],
    particleShape: 'sakura',
  },
  summer: {
    id: 'summer',
    label: '☀️ Mùa Hạ (Lá Xanh & Nắng Vàng)',
    description: 'Tán cây xanh mát, hoa phượng đỏ và nắng vàng rực rỡ',
    cssVars: {
      '--color-bg-cream': '#F6FFF9',
      '--color-surface-card': '#E6F8EE',
      '--color-surface-elevated': '#D3F2E1',
      '--color-accent-pink': '#52B788',
      '--color-coral-hover': '#40916C',
      '--color-accent-lotus': '#2D6A4F',
    },
    treeCanopyColors: [0x40916C, 0x52B788, 0x95D5B2],
    particlePalette: [0x95D5B2, 0x74C69D, 0x52B788, 0xFFD166, 0xFF758F],
    particleShape: 'summer_leaf',
  },
  autumn: {
    id: 'autumn',
    label: '🍂 Mùa Thu (Lá Phong Vàng Đỏ)',
    description: 'Lá phong đỏ cam và ngân hạnh vàng lãng mạn mùa thu Hà Nội',
    cssVars: {
      '--color-bg-cream': '#FFFDF7',
      '--color-surface-card': '#FFF3E0',
      '--color-surface-elevated': '#FFE5C2',
      '--color-accent-pink': '#F4A261',
      '--color-coral-hover': '#E76F51',
      '--color-accent-lotus': '#D64933',
    },
    treeCanopyColors: [0xE76F51, 0xF4A261, 0xE9C46A],
    particlePalette: [0xFFE082, 0xE9C46A, 0xF4A261, 0xE76F51, 0xD64933],
    particleShape: 'autumn_maple',
  },
  winter: {
    id: 'winter',
    label: '❄️ Mùa Đông (Tuyết Trắng & Băng Lam)',
    description: 'Bông tuyết trắng tinh khôi và pha lê băng giá lấp lánh',
    cssVars: {
      '--color-bg-cream': '#F4F9FF',
      '--color-surface-card': '#E6F2FF',
      '--color-surface-elevated': '#D0E6FF',
      '--color-accent-pink': '#72C3DC',
      '--color-coral-hover': '#4EA8DE',
      '--color-accent-lotus': '#3A86FF',
    },
    treeCanopyColors: [0x90CAF9, 0xBDE0FE, 0xFFFFFF],
    particlePalette: [0xFFFFFF, 0xE6F2FF, 0xBDE0FE, 0x90CAF9, 0x72C3DC],
    particleShape: 'winter_snowflake',
  },
};

export function applySeasonThemeToDOM(themeId: SeasonThemeId = 'spring'): SeasonThemePalette {
  const theme = SEASON_THEMES[themeId] ?? SEASON_THEMES.spring;
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-season-theme', theme.id);
    for (const [k, v] of Object.entries(theme.cssVars)) {
      root.style.setProperty(k, v);
    }
  }
  return theme;
}
```

*(Trong `createCherryBlossomTree` ở `src/world/props.ts` và trong `drawCinematicSakuraWindWipe` / `VictimToktAndSakuraOverlay` ở `src/modes/aura-dog/index.ts`, đọc `SEASON_THEMES[config.seasonTheme || 'spring']` để tô đúng màu tán lá 4 mùa và vẽ đúng hình Cánh hoa đào / Lá xanh mùa hạ / Lá phong mùa thu / Bông tuyết 6 cánh mùa đông!)*

---

### 3.4. Code mẫu `4Y-09` & `4Y-10`: Thêm SFX Hoa/Lá Bay Qua Ở Mode Cụ Chó & Làm Lại SFX Đánh Rắm Bồ Nông (`src/audio/sound-effects.ts`)

```typescript
// Trong src/audio/sound-effects.ts:

/**
 * 4Y-09: SFX Cơn Bão Hoa / Lá 4 Mùa Bay Lướt Qua Màn Hình ở Mode Cụ Chó (Intro & Outro)
 * - Kết hợp tiếng gió lụa Bandpass Noise mượt mà + Chuỗi chuông gió & lá xào xạc ngũ cung!
 */
public playSakuraFoliageWindSweepSfx(isOutro = false): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = isOutro ? 1.25 : 1.85;

  // 1. Tạo buffer tiếng gió lụa (Soft Breeze Noise Sweep):
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.floor(sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }

  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.Q.setValueAtTime(1.6, now);
  windFilter.frequency.setValueAtTime(260, now);
  windFilter.frequency.exponentialRampToValueAtTime(880, now + duration * 0.45);
  windFilter.frequency.exponentialRampToValueAtTime(310, now + duration);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.001, now);
  windGain.gain.linearRampToValueAtTime(0.065, now + duration * 0.35);
  windGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noiseSrc.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + duration);

  // 2. Tiếng lá/cánh hoa xào xạc kèm chuông gió tiên cảnh (Celestial Breeze Chimes):
  const chimeFreqs = isOutro
    ? [659.25, 783.99, 987.77, 1174.66, 1318.51]
    : [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  chimeFreqs.forEach((freq, idx) => {
    const t0 = now + 0.08 + idx * (isOutro ? 0.14 : 0.18);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.032, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.45);
  });
}

/**
 * 4Y-10: LÀM LẠI TOÀN DIỆN SFX ĐÁNH RẮM BỒ NÔNG (4-Layer Comical Brass & Bubble Ripper Fart Synth)
 * - Lớp 1: Cú nổ áp suất đầu ("BỤP!")
 * - Lớp 2: Sóng kép Sawtooth + Square lệch pha rung môi kèn đồng ("Phành-phạch-bủm-rẹt!")
 * - Lớp 3: Bộ lọc cộng hưởng Formant quét 2 nhịp rặn
 * - Lớp 4: Tiếng xì hơi & nốt "Pẹt!" cao vút hài hước ở cuối
 */
public playCartoonFartBlast(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // --- LỚP 1: CÚ NỔ ÁP SUẤT MỞ MÀN (0.00s -> 0.09s) ---
  const popOsc = ctx.createOscillator();
  const popGain = ctx.createGain();
  popOsc.type = 'triangle';
  popOsc.frequency.setValueAtTime(175, now);
  popOsc.frequency.exponentialRampToValueAtTime(42, now + 0.085);
  popGain.gain.setValueAtTime(0.001, now);
  popGain.gain.linearRampToValueAtTime(0.14, now + 0.012);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  popOsc.connect(popGain);
  popGain.connect(ctx.destination);
  popOsc.start(now);
  popOsc.stop(now + 0.095);

  // --- LỚP 2 & 3: SÓNG KÉP RUNG MÔI KÈN ĐỒNG + LỌC CỘNG HƯỞNG FORMANT (0.03s -> 0.86s) ---
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const flutterLfo = ctx.createOscillator();
  const flutterGain = ctx.createGain();
  const formantFilter = ctx.createBiquadFilter();
  const mainGain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'square';

  // Quỹ đạo tần số 2 nhịp rặn hài hước:
  osc1.frequency.setValueAtTime(118, now + 0.03);
  osc1.frequency.exponentialRampToValueAtTime(48, now + 0.38);
  osc1.frequency.linearRampToValueAtTime(86, now + 0.46); // Nhịp rặn thứ 2!
  osc1.frequency.exponentialRampToValueAtTime(36, now + 0.84);

  osc2.frequency.setValueAtTime(124, now + 0.03);
  osc2.frequency.exponentialRampToValueAtTime(51, now + 0.38);
  osc2.frequency.linearRampToValueAtTime(91, now + 0.46);
  osc2.frequency.exponentialRampToValueAtTime(38, now + 0.84);

  // LFO tạo độ rung "phành-phạch-phạch" giòn tan:
  flutterLfo.type = 'sine';
  flutterLfo.frequency.setValueAtTime(27, now + 0.03);
  flutterLfo.frequency.linearRampToValueAtTime(19, now + 0.84);
  flutterGain.gain.setValueAtTime(34, now + 0.03);
  flutterLfo.connect(flutterGain);
  flutterGain.connect(osc1.frequency);
  flutterGain.connect(osc2.frequency);

  formantFilter.type = 'lowpass';
  formantFilter.Q.setValueAtTime(3.8, now + 0.03);
  formantFilter.frequency.setValueAtTime(680, now + 0.03);
  formantFilter.frequency.exponentialRampToValueAtTime(240, now + 0.38);
  formantFilter.frequency.linearRampToValueAtTime(560, now + 0.48);
  formantFilter.frequency.exponentialRampToValueAtTime(185, now + 0.85);

  mainGain.gain.setValueAtTime(0.001, now + 0.03);
  mainGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
  mainGain.gain.setValueAtTime(0.095, now + 0.68);
  mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.86);

  osc1.connect(formantFilter);
  osc2.connect(formantFilter);
  formantFilter.connect(mainGain);
  mainGain.connect(ctx.destination);

  osc1.start(now + 0.03);
  osc2.start(now + 0.03);
  flutterLfo.start(now + 0.03);
  osc1.stop(now + 0.87);
  osc2.stop(now + 0.87);
  flutterLfo.stop(now + 0.87);

  // --- LỚP 4: TIẾNG "PẸT!" NHỎ DUYÊN DÁNG Ở CUỐI (0.83s -> 0.96s) ---
  const squeakOsc = ctx.createOscillator();
  const squeakGain = ctx.createGain();
  squeakOsc.type = 'triangle';
  squeakOsc.frequency.setValueAtTime(310, now + 0.83);
  squeakOsc.frequency.exponentialRampToValueAtTime(165, now + 0.95);
  squeakGain.gain.setValueAtTime(0.001, now + 0.83);
  squeakGain.gain.linearRampToValueAtTime(0.065, now + 0.85);
  squeakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
  squeakOsc.connect(squeakGain);
  squeakGain.connect(ctx.destination);
  squeakOsc.start(now + 0.83);
  squeakOsc.stop(now + 0.97);
}
```

---

### 3.5. Code mẫu `4Y-11`: Mode Sóng Thần (`tsunami`) — Chặn Tuyệt Đối Việc Hiện Box Chat / Thoại Của Người Được Chọn Làm Lộ Kết Quả (`src/modes/tsunami/index.ts`, `src/world/speech-manager.ts`)

```typescript
// 1. Trong src/modes/tsunami/index.ts — Ngay đầu hàm TsunamiMode.run(ctx):
const chosenIdSet = new Set(chosen.map((p) => p.id));

// [4Y-11 FIX]: KHÓA CHẶT VÀ XÓA SẠCH MỌI BOX CHAT / BONG BÓNG THOẠI CỦA NHỮNG NGƯỜI ĐƯỢC CHỌN (chosen)!
// Tuyệt đối không để người được chọn (dù bốc 1 người hay nhiều người) phát thoại làm lộ kết quả!
for (const victim of chosenSprites) {
  victim.isSpeechBlocked = true;
  victim.clearSpeechBubble?.();
  speech.clearForActor?.(victim.id);
  stage.hideWinnerNamePill(victim.id);
}

// Tìm mọi lời gọi `speech.say(...)` trong src/modes/tsunami/index.ts:
// CẤM dùng `chosen[0]`, `chosenSprites[0]` hay phần tử bất kỳ thuộc `chosenIdSet`!
// Chỉ lấy ngẫu nhiên từ danh sách những người KHÔNG ĐƯỢC CHỌN (`bystanders`):
const bystanders = allSprites.filter((s) => !chosenIdSet.has(s.id));
if (captionsEnabled(ctx.config) && bystanders.length > 0) {
  const randomBystander = bystanders[Math.floor(Math.random() * bystanders.length)]!;
  speech.say(randomBystander.id, getPanicLine('tsunami', ctx.config) || 'Á sóng thần ập vào kìa!', {
    owner: 'tsunami',
    ttl: 1800,
  });
}

// 2. Đồng thời trong src/world/speech-manager.ts — Thêm chốt chặn an toàn trong hàm say(actorId, text, opts):
const targetSprite = this.personSprites?.get(actorId);
if (targetSprite && (targetSprite.isSpeechBlocked || targetSprite.isCaptured)) {
  // Nhân vật đang nằm trong danh sách được chọn hoặc đang bị bắt -> Không bao giờ hiện box chat thoại!
  return;
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4Y.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.Y MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4Y.md` | Đặc tả gốc: `docs/phases/PHASE_4Y_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4Y-01** | Chỉnh lại Threshold FPS của Option Tự động chọn đồ họa (`auto` / `QualityGovernor`): phải đạt `>= 60 FPS` mới phù hợp, nếu `< 60 FPS` tự động nhảy xuống mức đồ họa dưới (`High -> Medium -> Low`) | `animation-performance`, `review-animations` | [ ] | `src/core/perf-monitor.ts`, `src/world/scene.ts`, `src/main.ts` | Khi FPS tụt dưới 60, chế độ Auto tự động hạ bậc đồ họa để giữ mượt >= 60fps |
| **4Y-02** | Danh sách người chơi (`ListModal` — Ảnh `image_c6adc2.png`): Đổi nút `Còn / Đã loại` thành nút bật/tắt **`"✓ Tham gia" <-> "⏸ Tạm nghỉ"`** trực quan + Sửa dứt điểm nút **Thùng rác (`🗑️`)** xóa hẳn người chơi đó khỏi danh sách | `emil-design-eng`, `impeccable`, `break-ui` | [ ] | `src/ui/list-modal.ts`, `src/core/store.ts`, `src/ui/index.css` | Bấm `"✓ Tham gia"` chuyển sang `"⏸ Tạm nghỉ"` ngay; bấm thùng rác `🗑️` xóa hẳn người chơi |
| **4Y-03** | Thiết kế Hệ thống **Theme 4 Mùa (`🌸 Xuân / ☀️ Hạ / 🍂 Thu / ❄️ Đông`)** trong Setting (`season-themes.ts`), đổi đồng bộ màu giao diện, màu tán lá cây trên phố và hiệu ứng hoa/lá/tuyết của các Mode bốc | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `src/world/style/season-themes.ts`, `settings-modal.ts`, `props.ts`, `modes/*` | Đổi mùa trong Setting cập nhật ngay màu cây, màu lá/hoa/tuyết bay và tông màu UI |
| **4Y-04** | Bỏ chế độ `20/10` khỏi Default (`tributeBanner: false` mặc định) & Đồng bộ 100% chế độ `20/10` trên phố với hiệu ứng `20/10` ở Đài `TOKT` | `emil-design-eng`, `break-ui` | [ ] | `src/core/config.ts`, `tokt-monument.ts`, `neu-backdrop.ts` | Mở web mặc định tắt 20/10; bật/tắt 20/10 đồng bộ cả Hội trường A lẫn Đài TOKT |
| **4Y-05** | Thêm chế độ **Chỉnh sửa danh sách nhanh (`Quick Bulk Text Edit`)** ngay trong thanh Nhập nhanh của `ListModal` (xuất `Tên, Giới tính <Chủng tộc>`, sửa trực tiếp và bấm Lưu cập nhật lại toàn bộ) | `emil-design-eng`, `break-ui` | [ ] | `src/ui/list-modal.ts`, `src/ui/index.css` | Tải danh sách ra ô text, sửa tên/giới tính/`<Chủng tộc>` rồi Lưu cập nhật chuẩn 100% |
| **4Y-06** | Lưu trữ bền vững (`Persistent Cache` qua `localStorage`) cho tính năng **Thêm nhóm người chơi mới / Đặt tên nhóm** và danh sách thành viên trong nhóm qua mỗi lần Reload Web (`F5`) | `break-ui` | [ ] | `src/core/store.ts`, `src/ui/list-modal.ts` | Tạo nhóm mới, đặt tên, sửa danh sách rồi F5 reload web vẫn giữ nguyên 100% |
| **4Y-07** | Chỉnh âm lượng Nhạc nền (`BGM`) mặc định xuống **`15%` (`bgmVolume: 0.15`)** | `emil-design-eng` | [ ] | `src/core/config.ts`, `src/audio/bgm-manager.ts` | Âm lượng BGM mặc định ở đúng mức 15% êm dịu |
| **4Y-08** | Đồng bộ hiệu ứng âm thanh chúc mừng (`claw_win` + `result_pop`) khi kết thúc và hiển thị bảng thông báo người bốc trúng cho cả **Sóng Thần, Bồ Nông và Cụ Chó** (đồng bộ với Máy Gắp & UFO) | `improve-animations` | [ ] | `modes/tsunami/index.ts`, `modes/pelican/index.ts`, `modes/aura-dog/index.ts`, `result-modal.ts` | Cả 5/5 mode khi kết thúc hiện bảng người trúng đều có hiệu ứng âm thanh chúc mừng |
| **4Y-09** | Mode Cụ Chó (`aura-dog`): Thêm SFX Gió Lụa & Hoa/Lá Bay Lướt Qua (`playSakuraFoliageWindSweepSfx`) ở cả Intro và Outro | `improve-animations`, `animate` | [ ] | `src/audio/sound-effects.ts`, `src/modes/aura-dog/index.ts` | Hoa/lá bay qua màn hình ở Intro & Outro của Cụ Chó có tiếng gió và chuông gió sống động |
| **4Y-10** | Làm lại toàn diện SFX Đánh Rắm Bồ Nông (`playCartoonFartBlast` 4 lớp âm học: nổ áp suất đầu, kèn đồng rung môi 2 nhịp rặn, lọc formant & tiếng *"pẹt!"* cuối pha) | `improve-animations` | [ ] | `src/audio/sound-effects.ts`, `src/modes/pelican/index.ts` | Tiếng đánh rắm của Bồ Nông hài hước, giòn và sống động |
| **4Y-11** | Mode Sóng Thần (`tsunami`): Sửa dứt điểm lỗi hiện Box Chat / Thoại của người được chọn làm lộ kết quả (`isSpeechBlocked = true` cho toàn bộ `chosenSprites`, chỉ phát thoại trên `bystanders`) | `review-animations`, `break-ui` | [ ] | `src/modes/tsunami/index.ts`, `src/world/speech-manager.ts` | Bốc 1 người hay nhiều người ở Sóng Thần đều 0 bao giờ hiện box chat làm lộ người được chọn |
| **4Y-12** | Viết bộ Unit Test kiểm định tự động Phase 4.Y (`test/phase4y-seasons-list-cache-fps-audio-and-tsunami-fix.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4y-seasons-list-cache-fps-audio-and-tsunami-fix.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
