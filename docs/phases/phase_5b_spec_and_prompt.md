# PHASE 5.B MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật & Sửa lỗi trực quan (Phase 5.B Master)**
> **Mục tiêu**: Giải quyết triệt để 10 vấn đề từ 5 ảnh chụp màn hình thực tế (`image_1435c4.png`, `image_1435c0.jpg`, `image_1435a4.png`, `image_13d4c3.png`, `image_13d068.jpg`):
> 1. Thiết kế lại **Thanh kéo chọn 4 mùa (`SeasonMorphSlider`)** kèm hiệu ứng nổ hạt tại nút kéo và **Hiệu ứng Chuyển Mùa Dâng Trào Từ Dưới Màn Hình Lên (`Bottom-to-Top Seasonal Surge FX`) + SFX riêng cho từng mùa** (như đợt sóng biển mùa hè tạt từ dưới lên, bão hoa xuân, lốc lá thu, bão tuyết đông).
> 2. Sửa dứt điểm lỗi **TẤT CẢ các Dropdown ở Thanh UI dưới cùng (`Bottom Dock`) và trong Bảng Danh Sách (`ListModal`) bấm vào không hiện menu** và **vẫn hiện màu hồng khi trỏ/bấm vào**.
> 3. Thiết kế lại **4 Dropdown trong bảng Cài đặt (`SettingsModal`)** cho đẹp, nổi khối 3D và đồng bộ 100% với ngôn ngữ thiết kế của app.
> 4. Khôi phục **Tính năng Thêm Nhân Vật Bằng Hình Ảnh (`📷 Tải ảnh riêng / Upload Avatar`)** và sửa menu chọn nhân vật Custom trong `ListModal`.
> 5. Đồng bộ **100% cây cối trên phố theo mùa** (sửa lỗi 4 cây lớn hai bên vỉa hè vẫn màu hồng ở mùa Hè trong `image_1435c0.jpg`) và **đa dạng hóa 3 kiểu dáng cây khác nhau** để không bị giống hệt nhau.
> 6. Sửa lỗi **Sai Layer 2 thanh UI trên/dưới ở Mùa Hè** (vệt màu cam/xanh bị lệch thò ra dưới đáy thanh trong `image_1435c0.jpg` & `image_1435a4.png`), thêm **Hiệu ứng Sóng Biển Mùa Hè** trên thanh UI, và **vẽ lại 2 tàu lá dừa góc trên màn hình** (bỏ kiểu vẽ xương cá xấu xí hiện tại).
> 7. Sửa lỗi hồi quy ở **Mode UFO (`image_13d068.jpg`)**: Khôi phục **động tác vùng vẫy (`flail` / `panic` liên tục)** cho **CẢ Người chơi thật LẪN NPC** sau khi UFO hút xong người cuối cùng cho đến khi UFO bay khuất hẳn khỏi màn hình (tuyệt đối không để nhân vật đứng đơ `idle`).
> 8. Loại bỏ mục bật/tắt `TOKT` khỏi menu **Debug** (vì tính năng đã hoàn thiện trong Settings).

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ toàn bộ tài liệu này** trước khi sửa bất kỳ file nào.
2. **Làm tuần tự từng hạng mục** từ `5B-01` đến `5B-09`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_5B.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `5B-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_5B.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`5B-02`).
   - Tuyệt đối không làm gộp một mạch đến cuối rồi mới đánh dấu checklist.
4. **Tuân thủ `LayerRegistry` (`src/core/layer-registry.ts`)**: Không dùng số ma thuật `999999`.
5. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi trước khi kết thúc.

---

## CHI TIẾT 9 HẠNG MỤC KỸ THUẬT (PHASE 5.B)

---

### TASK `5B-01`: Sửa Triệt Để Lỗi Toàn Bộ Dropdown (Thanh Dưới & Danh Sách) Bấm Không Hiện Menu + Xóa Sạch Hiệu Ứng Màu Hồng Cố Định

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_1435a4.png` và `image_13d4c3.png`)
- Quan sát ảnh `image_1435a4.png` (Thanh Bottom Dock): Nút `Chế độ: Bất ngờ ^` đã đổi mũi tên hướng lên `^` (tức là sự kiện click đã chạy và đã gắn class `.open`), nhưng **menu xổ xuống hoàn toàn không hiện ra**! Hơn nữa, khi trỏ chuột hoặc bấm vào thì nền nút lại đổi sang **màu hồng (`#FDE8EF`)** dù đang ở Mùa Hè màu xanh lá!
- Quan sát ảnh `image_13d4c3.png` (Bảng Quản Lý Danh Sách): Dropdown `Nhóm Bạn Thân (30 người) ^`, dropdown giới tính `Nữ v`, và nút chọn nhân vật Custom `🎨` cũng bị y hệt: bấm vào chỉ đổi màu hồng và xoay mũi tên chứ **không hiện ra bất kỳ menu nào**!
- **Nguyên nhân gốc rễ trong code**:
  1. Ở Phase 5.A, một quy tắc CSS toàn cục (ví dụ `.dropdown-menu, .custom-select-options { display: none; }` hoặc độ ưu tiên CSS `.open` bị ghi đè) đã làm mọi menu con bị ẩn vĩnh viễn, **HOẶC** thẻ cha (`#bottom-bar`, `.list-modal-body`, `.member-row`, `.modal-card`) đang có `overflow: hidden` / `overflow-y: auto` cắt mất phần menu con đặt `position: absolute`!
  2. Trong file CSS vẫn còn các selector `:hover`, `:focus`, `.open`, `.active` gán cứng màu hồng (`#FDE8EF`, `#FCE4EC`, `#F8BBD0`, `#EC407A`, `#D81B60`).

#### 2. Giải pháp kỹ thuật (`src/ui/dropdown-helper.ts`, `src/ui/list-modal.ts`, `src/ui/settings-modal.ts`, `src/style.css`)
1. **Đảm bảo 100% Dropdown Mở Lên Hiển Thị Rõ Ràng Không Bao Giờ Bị Che Khuất**:
   - Kiểm tra tất cả các loại Dropdown trong toàn bộ ứng dụng:
     - **Nhóm 1 — Thanh UI dưới cùng (`#bottom-bar`)**:
       - Dropdown `Mỗi lượt: X người`
       - Dropdown `Chế độ: ...`
       - Dropdown `Ghép: ...`
     - **Nhóm 2 — Bảng Danh sách người chơi (`ListModal`)**:
       - Dropdown chọn nhóm `Danh sách: Nhóm Bạn Thân (...)`
       - Dropdown chọn giới tính từng hàng `Nam / Nữ / Khác`
       - Popover chọn Chủng tộc Custom & Tải ảnh riêng (`🎨 / 📷`)
     - **Nhóm 3 — Thanh Top Header & Settings Modal**:
       - Dropdown `Debug v`
       - 4 Dropdown trong `SettingsModal` (`Mode`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`)
   - **Cơ chế hiển thị chống bị cắt (`Anti-Clipping Popover Positioning`)**:
     - Trên `#bottom-bar` và `#top-bar`: Đặt `overflow: visible !important;`. Khi nút dropdown trên `#bottom-bar` có class `.open` (hoặc `[data-open="true"]`), menu con (`.dropdown-menu`, `.popover-menu`) **BẮT BUỘC** có:
       ```css
       #bottom-bar .dropdown-menu.open,
       #bottom-bar .dropdown-wrapper.open > .dropdown-menu,
       .custom-dropdown.open > .custom-dropdown-menu {
         display: flex !important;
         flex-direction: column;
         visibility: visible !important;
         opacity: 1 !important;
         pointer-events: auto !important;
         position: absolute;
         bottom: calc(100% + 10px);
         top: auto;
         left: 0;
         z-index: var(--z-dropdown-popover, 650);
       }
       ```
     - Đối với các dropdown nằm bên trong vùng cuộn (`overflow-y: auto`) của `ListModal` và `SettingsModal`:
       - Đặt `overflow: visible` trên `.member-row` và `.list-header-toolbar`, đồng thời khi mở menu (`.open`), tính toán vị trí hoặc đặt `z-index: 700` trên hàng đang mở (`.member-row.dropdown-active { z-index: 700; position: relative; }`) để menu xổ xuống nằm đè lên các hàng bên dưới mà không bao giờ bị hàng dưới che mất!
       - Nếu dùng thẻ `<select>` gốc hoặc custom menu, hãy kiểm tra chắc chắn sự kiện `click` có hàm `e.stopPropagation()` để listener `document.addEventListener('click', closeAllDropdowns)` không đóng ngay lập tức menu vừa mở trong cùng 1 sự kiện click! *(Đây là lỗi cực kỳ phổ biến: bấm vào nút mở menu, nhưng sự kiện nổi bọt `bubble` lên `document` và hàm `closeAllDropdowns` đóng sập menu lại ngay trong cùng 1 мили-giây khiến menu không hiện ra, chỉ còn lại trạng thái hover/focus màu hồng trên nút!)*
2. **Xóa Sạch 100% Màu Hồng Cố Định Khi Hover / Click / Open Trên Mọi Dropdown & Input**:
   - Tìm toàn bộ các mã màu hồng cố định trong CSS (`#FDE8EF`, `#FCE4EC`, `#FFF0F5`, `#F8BBD0`, `#FFB7C5`, `#EC407A`, `#E91E63`, `#D81B60`) trên tất cả các class `.dropdown-*`, `.select-*`, `button:hover`, `button:active`, `button.open`, `input:focus`, `.member-row`:
   - Thay thế hoàn toàn bằng biến CSS theo mùa:
     - Nền khi `:hover` hoặc `.open`: `var(--theme-hover-bg)` (Xuân: `#FCE4EC`; Hạ: `#E0F2F1` / `#E8F5E9`; Thu: `#FFF3E0`; Đông: `#E1F5FE`).
     - Viền khi `:hover`, `:focus` hoặc `.open`: `var(--theme-primary-btn)` (Xuân: `#EC407A`; Hạ: `#2E7D32` / `#00897B`; Thu: `#E65100`; Đông: `#0288D1`).
     - Nền mục đang được chọn (`.selected` / `.active`): `var(--theme-selected-card-bg)` kèm chữ đậm `var(--theme-text-primary)`.

---

### TASK `5B-02`: Thiết Kế Lại 4 Dropdown Trong Settings & Thanh Kéo 4 Mùa Kèm Hiệu Ứng "Sóng Chuyển Mùa Dâng Trào Từ Dưới Lên" + SFX

#### 1. Bối cảnh & Yêu cầu (Xem ảnh `image_1435c4.png`)
1. **Về Thanh kéo 4 mùa trong Settings (`image_1435c4.png`)**:
   - Hiện tại thẻ `"🎨 Chủ đề 4 Mùa"` đang lặp lại tới 3 tầng (1 thanh kéo trơn + 4 ô nút to + 1 ô mô tả bên dưới) nhìn rời rạc, và hiệu ứng khi kéo giữa các mùa chưa đủ hoành tráng.
   - Người dùng muốn: *"làm lại hiệu ứng kéo mức độ của các mùa, chưa ấn tượng lắm, cả về hiệu ứng chuyển giữa các mùa, cả hiệu ứng nổ ra khi kéo tới mùa đó"* và *"t nghĩ là phần chuyển giữa các mùa, khi nảy đến mùa nào, thêm mấy quả hiệu ứng tượng trưng của mùa đó, đổ từ dưới màn hình lên, giống hiệu ứng mode chó có làn gió thổi lá qua í, ví dụ mùa hè thì có đợt sóng tạt qua, hè thì gì gì đó sáng tạo lên, nhớ là phải có sfx nhé"*.
2. **Về 4 Dropdown bên dưới (`Chế độ hoạt họa`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`)**:
   - Trong `image_1435c4.png`, 4 ô này có viền mảnh nhạt nhòa, hộp chồng trong hộp nhìn thiếu chuyên nghiệp và không đồng bộ với phong cách nút bấm 3D dày dặn của app.

#### 2. Giải pháp kỹ thuật
1. **Thiết Kế Lại Thanh Kéo 4 Mùa (`ElementalSeasonSlider`) Gọn Đẹp & Bùng Nổ**:
   - Hợp nhất thanh kéo và 4 mốc mùa thành **1 Thanh Trượt Năng Lượng 4 Mùa (`Unified 4-Season Conduit Track`)**:
     - Trên thanh trượt có 4 trạm mốc tròn lớn (`🌸 Xuân`, `☀️ Hạ`, `🍂 Thu`, `❄️ Đông`) nối với nhau bằng dải năng lượng chuyển màu mượt (`gradient track`).
     - Nút gạt chính (`Active Season Orb`, đường kính `52px`) nổi khối 3D với hào quang phát sáng xoay tròn quanh nút.
     - **Hiệu ứng nổ tại chỗ khi kéo tới mùa mới (`Season Orb Burst FX`)**:
       - Ngay khoảnh khắc nút gạt chạm/nảy vào mốc mùa mới, nút gạt co giãn đàn hồi (`scale(1.35) -> scale(1.0)`), phóng ra **2 vòng sóng xung kích tròn (`Expanding Shockwave Rings`)** và bắn tung **28 hạt biểu tượng của mùa đó** (cánh hoa đào / tia nắng & giọt nước biển / lá phong vàng đỏ / bông tuyết băng) nổ bung 360 độ ngay từ tâm nút gạt!
2. **Hiệu Ứng Chuyển Mùa Toàn Màn Hình Dâng Từ Dưới Lên (`BottomUpSeasonalSurgeFX`) + SFX Riêng Cho Từng Mùa**:
   - Tạo module `src/effects/seasonal-surge-transition.ts` kết hợp Canvas/Overlay toàn màn hình (`pointer-events: none`, `z-index: var(--z-Debug-inspector, 620)` để nổi lên trên cả bảng Settings khi người dùng đang kéo chọn mùa!), kéo dài `1.35 giây` mỗi khi đổi mùa:
   - **☀️ Khi chuyển sang MÙA HÈ (`Summer Tidal Wave & Sunburst Surge`)**:
     - **Hình ảnh**: Từ đáy màn hình (`y = screenHeight`) dâng vút lên đỉnh màn hình (`y = -150px`) một **Đợt Sóng Biển Nhiệt Đới 3 Lớp (`Triple-Crest Turquoise Ocean Wave`: `#00ACC1`, `#26C6DA`, `#80DEEA`)** có viền bọt biển trắng xóa sủi tăm cuồn cuộn, cuốn theo hàng chục **sao biển, vỏ sò nhỏ, bong bóng nước lấp lánh và những luồng tia nắng mặt trời vàng rực (`Sunbeams`)** tạt từ dưới lên!
     - **Âm thanh (`playSeasonSurgeSfx('summer')`)**: Tiếng sóng biển vỗ ầm ào dâng trào (`Bandpass Noise Swell 150Hz -> 1800Hz -> 350Hz` trong `1.1s`) + tiếng bọt nước sủi lấp lánh (`High-frequency water bubble blips`) + hợp âm đàn Marimba/Ukulele mùa hè tươi sáng (`C5 - E5 - G5 - A5 - C6`).
   - **🌸 Khi chuyển sang MÙA XUÂN (`Spring Sakura Storm & Butterfly Updraft`)**:
     - **Hình ảnh**: Một **Cơn Lốc Hoa Anh Đào & Dải Lụa Gió Xuân Hồng Phấn (`Upward Sakura Vortex`)** cuộn trào từ đáy màn hình vút thẳng lên trời với 70+ cánh hoa anh đào 5 cánh xoay 3D, chồi lộc non và đàn bướm vàng-hồng bay vút lên!
     - **Âm thanh (`playSeasonSurgeSfx('spring')`)**: Tiếng gió xuân xào xạc ấm áp + tiếng đàn Hạc (`Harp Glissando` ngũ cung trong trẻo `D5 - E5 - F#5 - A5 - B5 - D6`) + tiếng chuông gió ngân vang.
   - **🍂 Khi chuyển sang MÙA THU (`Autumn Maple Whirlwind & Golden Lantern Surge`)**:
     - **Hình ảnh**: Một **Làn Gió Thu Vàng Mật Ong & Bão Lá Phong Đỏ - Ngân Hạnh Vàng (`Upward Autumn Leaf Gust`)** uốn lượn hình sin cuốn từ dưới màn hình lên trên (đúng chất gió thổi lá thần thái Kungfu Panda), mang theo 65+ lá phong 5 thùy, lá ngân hạnh hình quạt và những đốm đèn trời vàng ấm!
     - **Âm thanh (`playSeasonSurgeSfx('autumn')`)**: Tiếng lá khô xào xạc cuốn trong gió (`Crisp Leaf Rustle Sweep`) + tiếng sáo trúc / chuông gỗ ấm áp trầm bổng (`A4 - C5 - D5 - E5 - G5`).
   - **❄️ Khi chuyển sang MÙA ĐÔNG (`Winter Blizzard Vortex & Ice Pillar Surge`)**:
     - **Hình ảnh**: Một **Cơn Bão Tuyết Bắc Cực & Tinh Thể Băng Pha Lê (`Upward Blizzard & Frost Surge`)** phun trào từ đáy màn hình lên trên với các dải gió tuyết trắng xanh xoáy ngược, 70+ bông tuyết 6 cánh lấp lánh và hiệu ứng đóng băng viền màn hình (`Frost Vignette`)!
     - **Âm thanh (`playSeasonSurgeSfx('winter')`)**: Tiếng gió tuyết rít lạnh giá (`Resonant High-Q Wind Howl 400Hz -> 2600Hz`) + tiếng chuông băng pha lê (`Crystalline FM Ice Bells 1400Hz - 2100Hz - 2800Hz - 3500Hz`) ngân dài lấp lánh.
3. **Thiết Kế Lại 4 Dropdown Trong `SettingsModal` Đồng Bộ Chuẩn 3D Tactile**:
   - Bỏ kiểu "thẻ rỗng bọc thẻ rỗng" nhạt nhòa trong `image_1435c4.png`.
   - Thiết kế mỗi ô trong lưới `2x2` là một **Thẻ Điều Khiển 3D Tinh Gọn (`Compact 3D Setting Control Card`)**:
     - Header nhỏ gọn phía trên có Icon huy hiệu màu theo mùa + Tên mục in đậm (`Chế độ hoạt họa`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`).
     - Nút bấm Dropdown chính bên dưới dùng đúng chuẩn **3D Pill Button** của hệ thống: viền đậm `2.5px solid var(--theme-border-dark)`, bóng khối đáy `0 3.5px 0 var(--theme-border-dark)`, nền trắng kem/màu sáng theo mùa, bên trái là icon lớn + tên giá trị đang chọn + tag phụ ngắn gọn, bên phải là nút mũi tên tròn `▾` nổi bật. Khi hover nút nhấc nhẹ lên `-1.5px`, khi mở xổ xuống menu 3D mượt mà đồng bộ màu mùa!

---

### TASK `5B-03`: Khôi Phục Tính Năng Thêm Nhân Vật Bằng Hình Ảnh (`📷 Upload Ảnh Riêng`) & Sửa Popover Nhân Vật Custom Trong `ListModal`

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_13d4c3.png`)
- Trong `ListModal` (`image_13d4c3.png`), mỗi dòng thành viên hiện chỉ có 1 nút nhỏ `🎨` (khi bấm vào lại không hiện ra gì và chỉ đổi màu hồng), còn **tính năng tải ảnh mặt riêng từ máy tính (`📷 Thêm bằng hình ảnh`)** cho từng nhân vật đã bị mất!

#### 2. Giải pháp kỹ thuật (`src/ui/list-modal.ts` & `src/entities/crowd-sprite.ts`)
1. **Thiết kế cụm nút Avatar & Custom trên từng dòng thành viên (`Member Row`)**:
   - Trên mỗi dòng thành viên trong `ListModal`, ngay cạnh vòng tròn Avatar hiện tại, đặt 2 nút bấm 3D nhỏ gọn, rõ ràng, không đè lên nhau:
     1. **Nút `📷 Ảnh`** (`title="Tải ảnh đại diện riêng cho nhân vật"`):
        - Khi bấm vào nút `📷`: Mở trực tiếp hộp thoại chọn file ảnh `<input type="file" accept="image/*" hidden>` (hoặc nếu đã có ảnh riêng thì hiện menu nhỏ cho phép `"📷 Đổi ảnh khác"` / `"🗑️ Xóa ảnh riêng"`).
        - Khi người dùng chọn 1 file ảnh từ máy:
          - Dùng `FileReader` + một thẻ `<canvas width="128" height="128">` ẩn để cắt tròn/resize ảnh về kích thước chuẩn `128x128` (`image/webp` hoặc `image/jpeg` quality `0.85`), lưu chuỗi DataURL vào `member.customAvatar` (và đồng bộ `member.avatarUrl`).
          - Gọi ngay `syncSavedListsToStorage()` để lưu bền vững vào `localStorage`.
          - Hiển thị ngay bức ảnh đó trong vòng tròn Avatar ở `ListModal`, trên đầu nhân vật `CrowdSprite` ngoài phố, trong `CharacterDebugModal` và trên `ResultModal` khi trúng thưởng!
     2. **Nút `🐾 Hệ / Tộc`** (hiển thị icon chủng tộc hiện tại như `🧑`, `🐄`, `🐔`, `🦆`, `🐱`, `🐰`, `🐻`, `🐶`):
        - Khi bấm vào nút này: Mở một **Popover Chọn Chủng Tộc Custom (`SpeciesPickerPopover`)** nổi rõ ràng (có `e.stopPropagation()`, đặt `z-index: 750`, đồng bộ màu theo mùa, tuyệt đối không bị ẩn hay cắt khuất!), cho phép chọn 1 trong 8 chủng tộc (`Người`, `Bò Sữa`, `Gà Mào Đỏ`, `Vịt Vàng`, `Mèo Mướp`, `Thỏ Trắng`, `Gấu Nâu`, `Chó Pug`) kèm nút tải ảnh nhanh ở ngay đầu popover.

---

### TASK `5B-04`: Đồng Bộ 100% Màu Lá Tất Cả Các Cây Trên Phố Theo Mùa & Đa Dạng Hóa 3 Kiểu Dáng Cây (`image_1435c0.jpg`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_1435c0.jpg`)
- Quan sát ảnh `image_1435c0.jpg` (đang ở **Mùa Hè**):
  1. **4 cây lớn ở hàng trước/hai bên vỉa hè (`gần Khánh Linh` bên trái và `gần Kim Ngân` bên phải) VẪN MÀU HỒNG ANH ĐÀO (`#FFB7C5`)**, trong khi chỉ có 3 cây nhỏ ở hàng sau đổi sang màu xanh lá!
  2. Toàn bộ các cây trên phố đều dùng chung 1 khuôn mẫu hình học (3 hình tròn ghép lại có vài chấm tròn ở giữa), nhìn quá đơn điệu và giống hệt nhau như copy-paste.

#### 2. Giải pháp kỹ thuật (`src/rendering/background-renderer.ts`)
1. **Sửa dứt điểm lỗi 4 cây lớn hai bên vỉa hè không đổi màu theo mùa**:
   - Tìm hàm vẽ 4 cây lớn ở hai bên trái/phải sân trường (trước Hội trường A và trước Tòa A2, thường nằm trong `drawForegroundTrees` / `drawPlazaTrees` / `drawSidewalkTrees` hoặc `drawNeuCampusTrees`).
   - **XÓA BỎ HOÀN TOÀN** mọi mã màu hồng gán cứng (`#FFB7C5`, `#F8BBD0`, `#FCE4EC`, `#FF8DA1`) trong hàm vẽ các cây này!
   - Bắt buộc truyền `season = SeasonThemeManager.getCurrentSeason()` vào hàm vẽ của **TẤT CẢ 7 CÂY TRÊN PHỐ** (cả 3 cây hàng sau lẫn 4 cây lớn hai bên vỉa hè) để khi chọn Mùa Hè, cả 7 cây đều mang sắc xanh mùa hè; chọn Mùa Thu, cả 7 cây đều chuyển sắc thu vàng cam đỏ; chọn Mùa Đông, cả 7 cây đều phủ tuyết trắng mùa đông!
2. **Đa dạng hóa 3 Kiểu Dáng Cây Độc Đáo (`3 Distinct Botanical Tree Archetypes`)**:
   - Dựa trên chỉ số `treeIndex` (`0..6`), phân bổ 3 kiểu dáng cây khác nhau để cảnh quan đường phố tự nhiên, sinh động và có chiều sâu nghệ thuật:
     - **Kiểu 1 — Cây Cổ Thụ Tán Đa Tầng Bất Đối Xứng (`Asymmetric Multi-Tier Canopy` — dùng cho cây vị trí 0, 3, 6)**:
       - Thân cây gỗ có rễ nổi nhẹ ở gốc và 2 nhánh cành vươn lệch sang hai bên (nhánh trái cao, nhánh phải thấp hơn) nâng đỡ 3 cụm tán lá mây bồng bềnh lệch tầng.
       - Chi tiết theo mùa:
         - **🌸 Xuân**: Tán hồng đào pastel phân tầng, điểm các bông hoa Sakura 5 cánh nở rộ và vài cánh hoa đang rơi.
         - **☀️ Hạ**: Tán **Phượng Vĩ / Muồng Hoàng Yến** xanh ngọc lục bảo tươi mát (`#2E7D32` / `#43A047`), bên trên điểm những **chùm hoa phượng vĩ đỏ cam rực rỡ (`#FF5252` / `#FF7043`)** hoặc chùm hoa hoàng yến vàng rủ xuống!
         - **🍂 Thu**: Tán cây chuyển màu ombre từ cam cháy (`#E65100`) sang đỏ phong (`#D84315`) và vàng nghệ (`#FBC02D`).
         - **❄️ Đông**: Tán lá thông/cổ thụ xanh trầm phủ những tảng tuyết trắng phồng dày ở mặt trên từng tầng lá.
     - **Kiểu 2 — Cây Tán Tròn Đôi Thanh Thoát (`Twin-Crown Park Tree` — dùng cho cây vị trí 1, 4)**:
       - Thân cây thanh mảnh chạc chữ Y nâng 2 vòm tán tròn chồng nhẹ lên nhau kèm 1 chùm tán con bên hông, lá điểm các vệt sáng nắng hình chiếc lá nhỏ thay vì 5 chấm tròn cứng nhắc.
     - **Kiểu 3 — Cây Tán Hình Nón / Ngân Hạnh Cổ Điển (`Conical Ginkgo / Cypress Crown` — dùng cho cây vị trí 2, 5)**:
       - Dáng tán hơi vươn cao thanh lịch như cây ngân hạnh / bách tùng (rất hợp khi chuyển sang lá quạt vàng óng mùa Thu và cây thông phủ tuyết mùa Đông, còn mùa Hè và Xuân là cây lộc vừng / anh đào dáng tháp mềm mại).

---

### TASK `5B-05`: Sửa Lỗi Sai Layer 2 Thanh UI Mùa Hè, Thêm Sóng Biển UI & Vẽ Lại 2 Cây Dừa Góc Trên Màn Hình (`image_1435c0.jpg` & `image_1435a4.png`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_1435c0.jpg` và `image_1435a4.png`)
1. **Lỗi sai Layer ở 2 thanh UI trên và dưới trong Mùa Hè**:
   - Nhìn vào `#top-bar` (`image_1435c0.jpg`): Có một dải màu xanh cổ vịt đậm bị lệch thò ra bên dưới viền nâu của thanh Top Bar.
   - Nhìn vào `#bottom-bar` (`image_1435a4.png`): Có một thanh ngang màu cam (`#FF8F00`) thẳng đuột cắt ngang qua đáy viền nâu của thanh Bottom Dock, hai đầu nhọn thò hẳn ra ngoài khung bo tròn của thanh! Nhìn như một layer thừa bị vẽ lệch tọa độ.
2. **Lỗi 2 cành cây dừa ở góc trên trái & phải màn hình (`image_1435c0.jpg`)**:
   - Hiện tại 2 tàu lá dừa ở góc trên màn hình chỉ là một đường thẳng màu xanh gắn mấy vạch ngắn ngủn như xương cá và 2 chấm tròn nhỏ ở góc, nhìn rất thô và xấu.

#### 2. Giải pháp kỹ thuật
1. **Sửa dứt điểm Layer trang trí Mùa Hè trên `#top-bar` và `#bottom-bar`**:
   - **Xóa bỏ hoàn toàn** dải thanh ngang màu cam (`#FF8F00`) đang bị lệch ở đáy `#bottom-bar` và dải xanh lệch ở đáy `#top-bar`!
   - Thay thế bằng **Hiệu Ứng Sóng Biển Mùa Hè & Bọt Nước Mát Lạnh (`Summer Ocean Wave & Seafoam HUD Overlay`)** được căn khớp chuẩn xác 100% vào khung bo tròn của `#top-bar` và `#bottom-bar`:
     - Dọc theo mép dưới bên trong/viền của `#bottom-bar` (hoặc ôm khít theo `border-radius: 999px` của thanh), vẽ **2 lớp sóng biển xanh ngọc bích (`#26C6DA` và `#80DEEA`, `opacity: 0.85`)** uốn lượn mềm mại chuyển động qua lại (`@keyframes oceanWaveSlide 4s ease-in-out infinite`) kèm đường viền **bọt biển trắng xóa (`#FFFFFF`)**, điểm xuyết 1 chú **Sao biển cam nhỏ (`🌟 Starfish`)** và **Vỏ sò (`🐚 Seashell`)** đậu duyên dáng ở góc thanh UI!
     - Ở mép trên của `#top-bar`: Hiệu ứng ánh nắng mặt trời mùa hè lấp lánh (`Golden Sunbeams & Tropical Hibiscus Badge` — bông hoa dâm bụt nhiệt đới nhỏ xinh cài ở góc bo tròn của thanh Top Header) cùng làn sóng biển dịu nhẹ, tuyệt đối không có bất kỳ thanh ngang nào thò lệch ra ngoài viền!
2. **Vẽ Lại Hoàn Toàn 2 Góc Cây Dừa Mùa Hè (`drawSummerTropicalPalmCorner`) Đẹp Như Tranh Vẽ**:
   - Xóa bỏ kiểu vẽ vạch thẳng "xương cá" trong `image_1435c0.jpg`.
   - Tại góc trên trái và góc trên phải màn hình khi `season === 'summer'`, vẽ một **Khóm Dừa Nhiệt Đới Bờ Biển (`Lush Tropical Coconut Palm Cluster`)** gồm:
     - **3 Tàu Lá Dừa Cong Mềm Mại (`3 Arching Palm Fronds`)** tỏa ra theo 3 góc nghiêng tự nhiên (`15°`, `38°`, `62°`) từ góc màn hình, đung đưa êm ái theo gió biển (`Math.sin(time * 1.5 + idx)`).
     - Trên mỗi sống tàu lá dừa (vẽ bằng đường cong `quadraticCurveTo` vuốt thon dần từ gốc ra ngọn màu xanh lá non `#8BC34A`), vẽ **các phiến lá dừa bản rộng uốn cong mềm mại (`curved tropical leaflets`)** bằng `bezierCurveTo` xếp lớp tự nhiên (mặt trên màu xanh ngọc lục bảo `#2E7D32` / `#43A047`, mặt dưới xanh đậm `#1B5E20`, viền nâu đậm `#4A2535` mượt mà), tạo độ rủ mềm mại đặc trưng của tàu lá dừa thật!
     - **Chùm 3 Quả Dừa Xiêm Tròn Đầy (`Cluster of 3 Plump King Coconuts`)** ở ngay góc cuống lá (màu xanh vàng óng `#AED581` / `#FDD835`, có cuống và mảng sáng bóng).
     - Điểm thêm **2 bông hoa Dâm Bụt / Hoa Sứ Nhiệt Đới (`Tropical Hibiscus & Plumeria Flowers`)** cánh hồng cam/vàng trắng nở rực rỡ ngay cạnh chùm dừa!

---

### TASK `5B-06`: Sửa Lỗi Hồi Quy Mode UFO — Khôi Phục Động Tác Vùng Vẫy (`Flail / Panic`) Cho CẢ Người Chơi Thật Lẫn NPC (`image_13d068.jpg`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_13d068.jpg`)
- Quan sát ảnh `image_13d068.jpg`:
  - Ở Phase trước (`5A-06`), khi sửa lỗi NPC tự đi bộ sớm sau khi UFO hút xong người cuối cùng, code đã vô tình gán trạng thái đứng yên (`idle` hoặc đóng băng động tác) cho đám đông dưới đất!
  - Hậu quả là trong `image_13d068.jpg`, khi UFO vừa chọn xong người cuối cùng (`Diệu Anh`) và vẫn đang lơ lửng chiếu chùm sáng trên đầu, hàng loạt **người chơi thật (`Bảo Ngọc`, `Quốc Anh`, `Thanh Hà`...)** lại đứng đơ thẳng đuột (`idle`) không còn vùng vẫy nữa!

#### 2. Giải pháp kỹ thuật (`src/modes/ufo-mode.ts` & `src/entities/crowd-sprite.ts`)
1. **Quy tắc bất biến cho Đám Đông Dưới Đất trong suốt thời gian UFO còn trên màn hình**:
   - Trong `UfoMode`, lấy toàn bộ danh sách nhân vật còn lại dưới mặt đất (`bystanders = allStreetSprites.filter(s => !abductedSet.has(s.id))`, bao gồm **CẢ Người chơi thật LẪN NPC**).
   - Trong **TOÀN BỘ** các pha từ lúc UFO bắt đầu chiếu tia sáng (`beam_on` / `scan` / `abduct`) **CHO ĐẾN KHI ĐĨA BAY UFO BAY KHUẤT HOÀN TOÀN KHỎI MÀN HÌNH Ở CUỐI PHA `outro`**:
     - Mỗi frame (`update(dt, time)`), **TẤT CẢ** `bystanders` (cả Người chơi thật lẫn NPC) **BẮT BUỘC** phải duy trì động tác **Vùng vẫy / Quẫy đạp / Chạy hoảng loạn liên tục (`pose = 'flail'` hoặc `'panic'` với tay chân vẫy liên hồi theo `time`, kết hợp `costumeGag` quần đùi/váy tốc nhưng chân và người vẫn nhún nhảy/vẫy tay vùng vẫy dữ dội!)**.
     - **CẤM TUYỆT ĐỐI**:
       - Cấm gọi `sprite.setPose('idle')` hoặc `sprite.resetPose()` ngay sau khi hút xong người cuối cùng!
       - Cấm để nhân vật đứng im bất động trong lúc hiện câu thoại *"Hú hồn chim én!"* khi UFO vẫn còn đang lơ lửng trên đầu!
       - Chỉ khi nào `ufo.y < -150` (UFO đã rút hết tia sáng và bay biến mất hoàn toàn khỏi khung hình ở mili-giây cuối cùng của pha `outro`), lúc đó mới giải phóng `bystanders` về trạng thái bình thường!

---

### TASK `5B-07`: Loại Bỏ Mục Bật/Tắt `TOKT` Khỏi Menu Debug

#### 1. Bối cảnh & Yêu cầu
- Người dùng yêu cầu: *"loại bỏ chế độ loại bỏ tokt khỏi debug, tính năng này ok rồi"*.

#### 2. Giải pháp kỹ thuật (`src/ui/debug-panel.ts` / `index.html` / `main.ts`)
- Mở file quản lý menu `Debug v` trên thanh Top Header Bar:
  - Tìm nút/công tắc bật tắt hoặc loại bỏ `TOKT` (ví dụ: `Bật/Tắt TOKT`, `Thử đài TOKT`, `Toggle TOKT` trong menu Debug) và **xóa bỏ hoàn toàn mục đó khỏi menu Debug**.
  - **Lưu ý**: Giữ nguyên công tắc bật/tắt chế độ `TOKT` chính thức ở trong bảng **Cài đặt (`SettingsModal`)** hoạt động bình thường.

---

### TASK `5B-08`: Rà Soát Đồng Bộ Toàn Diện Các Dropdown & Tương Tác UI

- Kiểm tra lại một lượt toàn bộ các tương tác sau trên giao diện:
  1. Bấm vào cả **3 Dropdown trên thanh Bottom Dock** (`Mỗi lượt: X người`, `Chế độ: ...`, `Ghép: ...`): Menu xổ lên phía trên mượt mà, không bị ẩn, không có màu hồng khi hover/active, chọn xong tự đóng menu.
  2. Bấm vào **Dropdown chọn Danh sách nhóm** (`Nhóm Bạn Thân (30 người)`), **Dropdown Giới tính** (`Nam / Nữ / Khác`), **Nút `📷 Ảnh`** và **Nút `🐾 Chủng tộc Custom`** trong `ListModal`: Tất cả đều mở menu/hộp thoại chọn ảnh ngay lập tức, không bị cắt khuất bởi khung cuộn và đồng bộ màu theo mùa.
  3. Bấm vào **4 Dropdown trong `SettingsModal`**: Mở/đóng mượt mà, thiết kế nổi khối 3D đẹp mắt đồng bộ với toàn app.
  4. Kéo hoặc bấm chọn từng mùa (`🌸 Xuân`, `☀️ Hạ`, `🍂 Thu`, `❄️ Đông`): Nút kéo nổ hạt tại chỗ + **Hiệu ứng Chuyển Mùa Dâng Trào Từ Dưới Màn Hình Lên (`BottomUpSeasonalSurgeFX`)** chạy mượt mà kèm **SFX đặc trưng của từng mùa**.

---

### TASK `5B-09`: Viết Bộ Unit Tests (`tests/phase5b-regressions.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase5b-regressions.test.ts` kiểm tra tự động toàn bộ các yêu cầu của Phase 5.B:
1. **All Dropdowns Functional & Season-Synced**:
   - Xác nhận khi click vào các dropdown ở `#bottom-bar`, `ListModal` và `SettingsModal`, menu con chuyển sang trạng thái hiển thị (`open === true` và không bị `display: none` khóa cứng hay đóng sập do `stopPropagation` thiếu).
   - Xác nhận không còn mã màu hồng cố định trên trạng thái hover/open của các dropdown khi đang ở mùa `summer`, `autumn`, `winter`.
2. **Bottom-to-Top Seasonal Surge Transition & SFX**:
   - Xác nhận khi đổi mùa qua `SeasonThemeManager` / `SeasonMorphSlider`, hiệu ứng `BottomUpSeasonalSurgeFX` được kích hoạt với hướng bay từ dưới màn hình lên (`vy < 0`) và hàm `playSeasonSurgeSfx(season)` được gọi đúng với cả 4 mùa (`spring`, `summer`, `autumn`, `winter`).
3. **Custom Avatar Image Upload in `ListModal`**:
   - Xác nhận mỗi dòng thành viên trong `ListModal` có chức năng tải ảnh đại diện riêng (`customAvatar` / `<input type="file" accept="image/*">`), lưu bền vững vào `localStorage` và render trên `CrowdSprite`.
4. **100% Street Trees Seasonal Sync & 3 Tree Archetypes**:
   - Xác nhận cả 3 cây hàng sau VÀ 4 cây lớn hai bên vỉa hè đều đổi màu lá theo mùa (không còn cây nào giữ màu hồng khi ở mùa `summer`, `autumn`, `winter`) và sử dụng đủ 3 kiểu dáng cây (`archetype 0, 1, 2`).
5. **Summer HUD Layer Fix & Redesigned Tropical Coconut Palms**:
   - Xác nhận thanh `#top-bar` và `#bottom-bar` ở mùa Hè không còn thanh ngang cam/xanh lệch viền, có hiệu ứng sóng biển mùa hè (`Summer Ocean Wave`), và hàm vẽ góc cây dừa mùa hè vẽ đủ 3 tàu lá dừa cong + chùm dừa xiêm + hoa nhiệt đới.
6. **UFO Mode Continuous Flailing Until UFO Exits**:
   - Xác nhận trong `UfoMode`, sau khi hút xong người được chọn cuối cùng nhưng khi đĩa bay UFO vẫn còn trên màn hình (`outro` phase trước khi UFO thoát khỏi khung hình), **cả Người chơi thật (`!isNpc`) lẫn NPC (`isNpc`)** đều giữ trạng thái động tác vùng vẫy (`flail` / `panic`), không một ai bị đưa về `idle` hay `walk`.
7. **Debug Menu TOKT Removal**:
   - Xác nhận menu Debug không còn mục bật/tắt `TOKT`, trong khi công tắc `TOKT` trong `SettingsModal` vẫn hoạt động bình thường.

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
