# PHASE 4.Z MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật & Kiến trúc hệ thống (Phase 4.Z Master)**
> **Mục tiêu**: Giải quyết triệt để 19 vấn đề về đồng bộ 4 mùa (Bầu trời, Cành cây góc màn hình, Cây phố, Mode Cụ Chó, Hiệu ứng tuyết đọng/lá rụng/người tuyết NPC, Lưu cache mùa), cải tổ UI/UX (Thanh kéo chọn mùa biến hình ở đầu Settings, Gộp các mục chọn dài thành Dropdown gọn gàng, Đổi màu nút tím/hồng theo mùa, Đồng bộ nút trong Danh sách người chơi), sửa dứt điểm lỗi mất Danh sách người chơi khi F5, nâng cấp Tay 2 khúc tự nhiên khi cầm điện thoại, chuẩn hóa Bảng Debug Nhân Vật lấy trực tiếp từ renderer thực tế, làm lại âm thanh Bồ nông kiểu "Chấn động không gian One Piece", thêm Chim bồ câu & Gà NPC quanh gốc cây, xóa vật thể "cốc kem" vô nghĩa, căn giữa chữ trên các biển hiệu, sửa lỗi ẩn BG NEU kèm Cảnh chân trời mộng mơ thay thế, và thiết lập **Hệ thống Quản trị & Kiểm duyệt Layer (`LayerRegistry`)** loại bỏ hoàn toàn các `z-index: 999999` tạm bợ.

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ toàn bộ tài liệu này** trước khi sửa bất kỳ file nào.
2. **Làm tuần tự từng hạng mục** từ `4Z-01` đến `4Z-16`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_4Z.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `4Z-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_4Z.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`4Z-02`).
   - Tuyệt đối không làm gộp một mạch đến cuối rồi mới đánh dấu checklist.
4. **Cấm dùng `z-index: 999999` hoặc `zOrder = 999999`**: Mọi thứ tự vẽ trên Canvas và `z-index` trên DOM phải đi qua `src/core/layer-registry.ts` (đặc tả tại `4Z-15`).
5. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi TypeScript hay bundle warning trước khi kết thúc.

---

## DANH MỤC 16 TASK KỸ THUẬT (PHASE 4.Z)

---

### TASK `4Z-01`: Kiến trúc Hệ thống Quản trị & Kiểm duyệt Layer (`LayerRegistry` & Xóa bỏ `999999`)

#### 1. Bối cảnh & Nguyên nhân lỗi
- Hiện tại trong code có nhiều chỗ đẩy `z-index` (CSS) hoặc `zOrder` (Canvas) lên các con số tùy tiện như `9999`, `99999`, `999999` để đè tạm thời lên layer khác. Cách làm này phá vỡ nguyên tắc kiến trúc, khiến việc thêm tính năng mới hoặc debug thứ tự hiển thị (như bóng nhà, chậu cây, người được chọn, cổng gắp thú) cực kỳ dễ xung đột.

#### 2. Giải pháp kỹ thuật (`src/core/layer-registry.ts` & `docs/handoff/LAYER_ARCHITECTURE.md`)
1. Tạo file `src/core/layer-registry.ts` định nghĩa **Bảng Phân Tầng Layer Chuẩn Hóa (Canonical Layer Hierarchy)** cho cả **Canvas 2D Render Pipeline** và **DOM UI Z-Index Stack**:

```typescript
/**
 * HỆ THỐNG PHÂN TẦNG LAYER CHUẨN HÓA (CANONICAL LAYER REGISTRY)
 * Tuyệt đối KHÔNG dùng số ma thuật (magic numbers) như 999999 ngoài file này.
 */
export const CANVAS_LAYERS = {
  // BAND 0: Bầu trời & Thiên thể (0 - 99)
  SKY_GRADIENT: 10,
  CELESTIAL_BODIES: 20,        // Mặt trời, mặt trăng, sao, cực quang
  DISTANT_CLOUDS: 30,          // Mây xa, đảo mây mộng mơ

  // BAND 1: Chân trời & Nền xa (100 - 199)
  CITY_SILHOUETTE: 110,        // Silhouette thành phố / Chân trời mộng mơ (khi tắt BG NEU)
  DREAMY_HORIZON_PROPS: 140,   // Cầu tàu cổ điển, đài thiên văn, núi mờ sương, đèn trời

  // BAND 2: Công trình NEU & Đài tưởng niệm (200 - 299)
  NEU_BUILDING_SHADOWS: 205,   // Bóng elip dưới chân Hội trường A & Tòa A2 (Phải ẩn khi bgNeu = false)
  NEU_HALL_A: 210,             // Nhà văn hóa / Hội trường A
  NEU_A2_TOWER: 220,           // Tổ hợp Tòa nhà A2
  NEU_FORECOURT_PROPS: 230,    // Bồn hoa trước Hội trường A (Phải ẩn khi bgNeu = false)
  MONUMENT_TOKT: 250,          // Đài tưởng niệm TOKT
  OCT20_MONUMENT_FX: 260,      // Hiệu ứng 20/10 trên đài TOKT & băng rôn

  // BAND 3: Mặt đường, Vỉa hè & Cây cối hậu cảnh (300 - 399)
  ROAD_AND_SIDEWALK: 310,      // Lòng đường, vạch kẻ, gạch vỉa hè, hàng rào
  BACK_ROW_TREES: 340,         // Hàng cây phía sau (sát tòa nhà/hàng rào)
  SEASONAL_GROUND_COVER: 360,  // Đống lá rụng mùa thu, lớp tuyết đọng vỉa hè mùa đông

  // BAND 4: Đạo cụ Phố, NPC Thú & Đám đông Y-Sorted (400 - 699)
  // Lưu ý: Trong Band 4, thứ tự vẽ phụ thuộc vào chân đối tượng: z = 400 + Math.round(footY * 0.4)
  Y_SORT_BASE: 400,            // Bao gồm: Ghế đá, Trạm buýt, Quầy Stanford, Xe bánh mì que,
                               // Người tuyết NPC, Chim bồ câu NPC, Gà/Chó NPC, và CrowdSprite đang đi bộ
  Y_SORT_MAX: 699,

  // BAND 5: Hiệu ứng Chế độ Bốc (Mode Active Layer) (700 - 899)
  MODE_UNDERLAY_FX: 710,       // Bóng UFO, vòng tròn pháp thuật, mặt nước dâng lớp sau
  MODE_MAIN_ACTOR: 750,        // Đĩa bay UFO, Thân Bồ nông, Cụ Chó, Cổng Gắp Thú (Portal), Thân Sóng thần
  MODE_CHOSEN_SPRITES: 780,    // NGƯỜI ĐƯỢC CHỌN đang bị hút / gắp / ngậm / treo (Luôn nằm TRÊN thân Bồ nông/Cổng/Sóng!)
  MODE_FOREGROUND_FX: 820,     // Tia sét cổng gắp thú, bong bóng khí mặt trước, bão hoa/lá Cụ Chó

  // BAND 6: Khung Cảnh Tiền Cảnh (Foreground Framing) (900 - 999)
  FOREGROUND_BRANCHES: 920,    // 2 cành cây rủ ở góc trên trái & phải màn hình (Xuân: Anh đào, Hạ: Dừa, Thu: Phong đỏ, Đông: Thông phủ tuyết)
  AMBIENT_WEATHER_PARTICLES: 950, // Cánh hoa rơi, nắng hạ, lá thu bay, tuyết rơi tiền cảnh
  SCREEN_FLASH_AND_VIGNETTE: 980, // Chớp sáng sấm sét, viền tối điện ảnh
} as const;

export const DOM_Z_INDEX = {
  CANVAS_STAGE: 1,
  FLOATING_HUD_DECOR: 10,      // Tuyết đọng / lá rụng trang trí trên mép thanh UI
  TOP_HEADER_BAR: 100,         // Thanh điều hướng trên cùng
  BOTTOM_CONTROL_DOCK: 110,    // Thanh điều khiển bốc ở dưới cùng
  DROPDOWN_POPOVER: 200,       // Menu xổ xuống (Chọn chế độ, số người...)
  TOAST_NOTIFICATION: 300,     // Thông báo nhỏ góc màn hình
  MODAL_BACKDROP: 400,         // Lớp nền mờ của Modal
  SETTINGS_MODAL: 410,         // Bảng Cài đặt
  LIST_MODAL: 420,             // Bảng Danh sách người chơi
  RESULT_MODAL: 500,           // Bảng Thông báo người trúng thưởng
  DEBUG_INSPECTOR_MODAL: 600,  // Bảng Debug Nhân vật & Kiểm duyệt Layer
} as const;
```

2. **Kiểm tra & Thay thế toàn bộ số ma thuật**:
   - Quét toàn bộ codebase (`src/**/*.ts`, `src/**/*.css`, `index.html`) tìm các giá trị `999`, `9999`, `99999`, `999999` và thay thế hoàn toàn bằng hằng số từ `CANVAS_LAYERS` hoặc biến CSS `--z-*` ánh xạ từ `DOM_Z_INDEX`.
   - Thêm hàm `LayerRegistry.getAuditReport()` trả về danh sách toàn bộ các layer kèm tên đối tượng, band, z-index hiện tại và trạng thái hiển thị (`visible: boolean`), đồng thời hiển thị bảng này trong một tab/mục **"🗂️ Kiểm duyệt Layer (Layer Audit)"** ở menu Debug để sau này bất kỳ Agent hay lập trình viên nào chỉ cần nhìn vào là biết chính xác từng vật thể đang nằm ở tầng nào.

---

### TASK `4Z-02`: Thanh Kéo Chọn Mùa Biến Hình (4-Stop Season Morphing Slider) ở Đầu Settings & Lưu Cache Mùa Bền Vững

#### 1. Bối cảnh & Nguyên nhân lỗi
- Người dùng muốn đưa mục **Chọn Mùa / Chủ đề** lên **vị trí đầu tiên** trong bảng Cài đặt (`SettingsModal`).
- Biến bộ chọn mùa thành **thanh kéo 4 mức (`4-Stop Morphing Slider`)** tương ứng 4 mùa (`🌸 Xuân — ☀️ Hạ — 🍂 Thu — ❄️ Đông`), mỗi mùa 1 icon, khi kéo từ mùa này qua mùa khác thì giao diện biến hình mượt mà kèm hiệu ứng chuyển cảnh.
- **Bug mất mùa khi F5**: Hiện tại khi chọn mùa xong, cây đổi màu nhưng reload trang (`F5`) là mất hết, quay về mùa Xuân mặc định (hoặc cây cối không đọc lại mùa đã lưu khi khởi tạo `BackgroundRenderer`).

#### 2. Giải pháp kỹ thuật
1. **Đưa mục Chọn Mùa lên vị trí số 1 trong `SettingsModal`**:
   - Đặt card **"🎨 Chủ đề 4 Mùa (Season Theme)"** ở ngay đầu tiên của `SettingsModal` (trên cả mục Chọn chế độ hoạt họa).
   - Thiết kế component **Thanh Kéo 4 Mùa Biến Hình (`SeasonMorphSlider`)**:
     - Gồm 1 thanh rãnh trượt ngang (`<input type="range" min="0" max="3" step="1">` kết hợp custom track + 4 nút mốc `0: Xuân`, `1: Hạ`, `2: Thu`, `3: Đông`).
     - Nút gạt (`Slider Thumb`) là một huy hiệu tròn lớn (`44px x 44px`) hiển thị icon mùa hiện tại (`🌸`, `☀️`, `🍂`, `❄️`) với hiệu ứng đàn hồi `transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.4s ease, box-shadow 0.4s ease`.
     - Khi người dùng kéo hoặc bấm chuyển từ mùa A sang mùa B:
       1. Huy hiệu nút kéo xoay nhẹ `360deg` + phóng to `scale(1.18)` rồi thu về `1.0` (morphing icon).
       2. Kích hoạt hiệu ứng **Sóng Chuyển Mùa (`SeasonMorphWaveFX`)**: một vệt sáng tròn lan tỏa (`radial-gradient` clip-path / ripple overlay kéo dài `450ms`) từ vị trí thanh kéo phủ qua modal kèm 12–16 hạt đặc trưng của mùa mới (cánh đào / nắng lá xanh / lá phong vàng đỏ / bông tuyết) bay nhẹ qua thẻ cài đặt.
2. **Sửa triệt để lỗi Reload (`F5`) mất mùa**:
   - Lưu giá trị `seasonTheme: 'spring' | 'summer' | 'autumn' | 'winter'` vào cả `ConfigStore` (`ai_bi_hut_config_v1`) VÀ một key chuyên biệt `localStorage.setItem('ai_bi_hut_season_theme_v2', season)` ngay lập tức khi thanh kéo thay đổi.
   - Khi khởi동 app (`main.ts` / `App.init()`):
     - Đọc `seasonTheme` đã lưu từ `localStorage` **trước khi** khởi tạo `BackgroundRenderer`, `AmbientParticleSystem`, và các UI Modal.
     - Gọi `SeasonThemeManager.applySeason(savedSeason, { immediate: true })` ngay trong `init()` để bầu trời, cây cối, cành cây góc màn hình, đạo cụ mùa và toàn bộ biến CSS được đồng bộ đúng mùa đã lưu ngay từ frame đầu tiên sau khi `F5`!

---

### TASK `4Z-03`: Đồng bộ Bầu Trời, 2 Cành Cây Góc Màn Hình (Xuân Anh Đào / Hạ Dừa / Thu Phong / Đông Thông Tuyết) & Vẽ Lại Toàn Bộ Cây Trên Phố

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3ff389.jpg`, `image_3fddfa.jpg`, `image_3fd2ba.png`)
- **Bầu trời (`Sky`)**: Vẫn bị gán cứng màu hồng (`#F9CBD6`) bất chấp đang ở mùa Hạ, Thu hay Đông.
- **2 cành cây tiền cảnh ở 2 góc trên màn hình (`FOREGROUND_BRANCHES`)**: Vẫn là 2 cành màu hồng có 3 cục tròn nhìn rất giả và không hề đổi theo mùa.
- **Cây anh đào & hàng cây trên phố (`image_3fd2ba.png`)**:
  - Một số cây (như 2 cây trước Hội trường A và 2 cây trước Tòa A2) vẫn giữ nguyên màu hồng mà không đổi màu lá khi chuyển mùa!
  - Thiết kế cây anh đào hiện tại vẽ các đường viền tròn nâu đè chồng chéo bên trong tán cây (`image_3fd2ba.png`) nhìn rất rối và xấu.

#### 2. Giải pháp kỹ thuật
1. **Đồng bộ Bầu Trời (`Sky Gradient` & `Celestial`) theo 4 mùa**:
   - Trong `BackgroundRenderer.drawSky(ctx, season)`: Không bao giờ dùng mã màu hồng cố định. Lấy trực tiếp `skyTop`, `skyHorizon`, `cloudFill`, `cloudStroke` từ `SEASON_THEMES[season]`:
     - **🌸 Xuân (`spring`)**: Hồng phấn đào dịu chuyển xuống kem ấm (`#FFD6E4 -> #FFF3E6`).
     - **☀️ Hạ (`summer`)**: Xanh da trời trong vắt rực rỡ chuyển xuống vàng nắng nhạt chân trời (`#64B5F6 -> #E1F5FE -> #FFF9C4`), mặt trời mùa hạ tỏa tia nắng vàng rực.
     - **🍂 Thu (`autumn`)**: Hoàng hôn vàng cam mật ong chuyển xuống hồng đào ấm (`#FFB74D -> #FFE0B2 -> #FFF3E0`).
     - **❄️ Đông (`winter`)**: Xanh băng Bắc Cực pha tím tuyết dịu chuyển xuống trắng sương mù (`#90CAF9 -> #E3F2FD -> #F8FDFF`), mặt trời mùa đông dịu nhẹ kèm hiệu ứng sương băng lấp lánh.
2. **Thiết kế lại 2 Cành Cây Góc Trên Màn Hình (`drawForegroundSeasonalBranches(ctx, season, time)`) — Mỗi mùa 1 kiểu cây đặc trưng**:
   - Thay thế hoàn toàn 3 cục tròn màu hồng cũ ở góc trên trái và góc trên phải bằng **Cành cây nghệ thuật đung đưa nhẹ theo gió (`Math.sin(time * 1.4)`)** biến đổi hoàn toàn theo mùa:
     - **🌸 Mùa Xuân (`Cành Hoa Anh Đào Nhật Bản`)**: Cành gỗ nâu trầm uốn lượn tự nhiên vươn từ hai góc trên, điểm các chùm hoa Sakura 5 cánh có khấc chữ V ở đầu cánh, nhụy vàng hồng và nụ hoa nhỏ xinh (không vẽ 3 cục bóng tròn cũ!).
     - **☀️ Mùa Hạ (`Tàu Lá Dừa Nhiệt Đới & Quả Dừa Non`)**: Từ hai góc trên vươn ra 2–3 tàu lá dừa xanh mướt (`#2E7D32` / `#66BB6A`) xẻ phiến lá cong mềm mại đung đưa trong nắng gió mùa hè, kèm chùm 2 quả dừa non xanh vàng ở cuống góc.
     - **🍂 Mùa Thu (`Cành Lá Phong Đỏ & Ngân Hạnh Vàng`)**: Cành cây phong thu uốn lượn mang các chùm lá phong 5 thùy đỏ thẫm (`#D84315`), cam cháy (`#EF6C00`) và lá ngân hạnh hình quạt vàng óng (`#F9A825`).
     - **❄️ Mùa Đông (`Cành Thông Tuyết & Quả Thông Nâu`)**: Cành thông xanh trầm (`#1B5E20` / `#2E7D32`) với các chùm lá kim xếp lớp, bên trên mỗi nhánh thông phủ **một lớp tuyết trắng dày phồng (`#FFFFFF` viền `#BBDEFB`)**, điểm vài quả thông nâu (`pinecones`) và nhũ băng (`icicles`) lấp lánh ở đầu cành.
3. **Vẽ lại toàn bộ Cây Trên Phố & Đồng bộ 100% các cây theo mùa**:
   - **Sửa lỗi sót cây**: Gom **TẤT CẢ** các cây trên phố (bao gồm cả 2 cây trước Hội trường A, 3 cây giữa phố, và 2 cây trước Tòa A2) vào chung pipeline `drawStreetTree(ctx, tree, season, time)`. Không một cây nào được phép gán cứng màu hồng!
   - **Bỏ kiểu vẽ vòng tròn viền chồng chéo bên trong tán cây**:
     - Thay vì vẽ nhiều hình elip có `ctx.stroke()` đè lên nhau tạo thành các vệt đen cắt ngang tán lá (như trong `image_3fd2ba.png`), hãy vẽ **Tán cây phân tầng mây bồng bềnh (Layered Cloud Silhouette Canopy)**:
       - Bước 1: Vẽ đường viền bao ngoài duy nhất (`outer contour stroke` `#5D4037` dày `3.5px`) ôm trọn cụm tán lá (dùng path hợp nhất hoặc vẽ lớp stroke ở dưới trước, sau đó tô lớp fill bên trong đè lên đường giao nhau).
       - Bước 2: Tô mảng màu bóng đổ tán dưới (`canopyShadow`), màu tán chính (`canopyMain`), và mảng sáng vòm trên (`canopyHighlight`).
     - **Biến hình hình dáng cây phố theo mùa**:
       - **🌸 Xuân**: Tán anh đào hồng phấn bồng bềnh điểm các bông hoa 5 cánh nhỏ và chùm lá lộc non.
       - **☀️ Hạ**: Tán cây phượng vĩ / bàng mùa hạ xanh ngọc lục bảo tươi mát (`#43A047` / `#81C784`) điểm hoa nắng vàng cam rực rỡ.
       - **🍂 Thu**: Tán cây ngân hạnh & phong thu chuyển sắc cam đỏ - vàng mật ong (`#E65100`, `#FB8C00`, `#FDD835`).
       - **❄️ Đông**: Cây thông / cây mùa đông phủ lớp **mũ tuyết trắng dày (`snow cap`)** đọng trên đỉnh từng vòm tán lá xanh băng / nâu trầm.

---

### TASK `4Z-04`: Đạo Cụ Mùa Đặc Trưng (Người Tuyết NPC, Tuyết Đọng Trên Thanh UI, Đống Lá Rụng Mùa Thu, Quầy Nước Mát Mùa Hè)

#### 1. Bối cảnh & Yêu cầu
- Người dùng yêu cầu: *"t nghĩ mode mùa đông thì summon thêm mấy con người tuyết npc, hè thì thêm cj đó, kiểu như có mấy phần tuyết đọng, dồn lại trên các thanh, thu thì thêm đống lá rụng"*.

#### 2. Giải pháp kỹ thuật
1. **❄️ Mùa Đông (`winter`)**:
   - **Summon 2–3 Người Tuyết NPC (`SnowmanNPC`) trên vỉa hè**:
     - Vẽ các chú Người Tuyết tròn trịa đáng yêu (2 tầng thân tuyết trắng viền xanh băng, mũi cà rốt cam, mắt than đen chớp mắt, quàng khăn len đỏ/xanh ấm áp, đội mũ xô hoặc mũ len có quả bông, hai tay bằng cành cây khô vẫy nhẹ theo nhịp nhún `Math.sin(time * 2.2)`).
     - Người tuyết được đưa vào hệ thống `Y_SORT_BASE` để người đi bộ đi qua trước/sau người tuyết đúng chiều sâu tự nhiên.
   - **Hiệu ứng Tuyết Đọng (`Snow Drifts`) trên các thanh UI & Mái phố**:
     - Trên Canvas: Vẽ lớp tuyết trắng đọng uốn lượn mềm mại trên mái Trạm xe buýt `207`, mái hiên quầy `Stanford Phố Vọng`, mái xe `Bánh Mì Que`, và thành ghế đá.
     - Trên DOM UI: Thêm lớp trang trí tuyết đọng SVG/CSS (`pointer-events: none`) nằm dọc theo mép trên của **Top Header Bar** và mép trên của **Bottom Control Dock** (chỉ hiển thị khi `season === 'winter'`), nhìn như tuyết rơi dồn lại trên các thanh điều khiển kèm vài nhũ băng nhỏ rủ xuống.
2. **🍂 Mùa Thu (`autumn`)**:
   - **Đống Lá Rụng (`FallenLeafPiles`) trên vỉa hè & gốc cây**:
     - Vẽ 4–5 đống lá phong đỏ & ngân hạnh vàng gom lại gần gốc cây và cạnh ghế đá.
     - Khi có nhân vật (`CrowdSprite`) đi ngang qua tọa độ đống lá (`Math.hypot(sprite.x - pile.x, sprite.y - pile.y) < 28`), tự động tung lên 3–4 chiếc lá nhỏ bay xoáy nhẹ quanh chân nhân vật!
   - **Trang trí thanh UI mùa thu**: Điểm vài chiếc lá phong/ngân hạnh nhỏ đậu nhẹ ở góc viền thanh Header & Bottom Dock.
3. **☀️ Mùa Hạ (`summer`)**:
   - **Ô Dù Bãi Biển & Thùng Trà Đá / Dừa Tươi Mát Lạnh (`SummerCoolerProp`)**:
     - Thêm chiếc ô che nắng sọc xanh-vàng rực rỡ cùng thùng đá ướp lạnh có mấy quả dừa tươi cắm ống hút & bình trà đá mát lạnh đặt gần ghế đá/quầy nước trên vỉa hè, kèm hiệu ứng tia nắng lấp lánh (`sun flares`) trên mép thanh UI.
4. **🌸 Mùa Xuân (`spring`)**:
   - Thảm cánh hoa đào rơi quanh gốc cây và đôi bướm nhỏ bay lượn gần bồn hoa.

---

### TASK `4Z-05`: Đổi Màu Nút Tím & Nút Hồng Theo Mùa (Bottom Dock, ResultModal & Điều Kiện Kết Hợp)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3ff389.jpg`, `image_3ff03e.jpg`, `image_3fd63d.png`)
- Ở thanh dưới cùng (`Bottom Dock`), nút **`"🔄 Hồi sinh"`** và ở bảng thông báo kết quả (`ResultModal`), hai nút **`"📷 Xuất ảnh"`** và **`"🔄 Bốc lại"`** đang có màu tím (`#C5B3E6` / `#9575CD`) rất lệch tông, đặc biệt khi sang mùa Hè, Thu, Đông.
- Trong `ResultModal` (`image_3ff03e.jpg`), nút chính **`"Bốc tiếp"`** và vòng tròn viền avatar người trúng thưởng vẫn giữ cứng màu hồng đậm (`#E91E63`), chưa đổi màu theo mùa.
- Trong `SettingsModal` (`image_3fd63d.png`), phần **"Điều kiện kết hợp (khi bốc >= 2 người)"** vẫn tô nền hồng và chấm tròn hồng khi được chọn, không đồng bộ với mùa hiện tại.

#### 2. Giải pháp kỹ thuật
1. **Bổ sung biến màu Secondary Action & Accent vào `SEASON_THEMES`**:
   - Thay thế hoàn toàn màu tím cố định của các nút phụ (`Hồi sinh`, `Xuất ảnh`, `Bốc lại`) bằng biến CSS `--theme-secondary-btn-bg`, `--theme-secondary-btn-hover`, `--theme-secondary-btn-text`, `--theme-secondary-btn-border`:
     - **🌸 Xuân (`spring`)**: Hồng kem pastel ấm (`#FCE4EC`, viền `#AD1457`, chữ `#6A1B4D`).
     - **☀️ Hạ (`summer`)**: Xanh ngọc biển / Vàng nắng nhiệt đới tươi mát (`#E0F7FA` chuyển nhẹ `#B2EBF2`, viền `#00695C`, chữ `#004D40` — hoặc cam san hô nắng ấm `#FFF3E0` / `#FFB74D` cho nút Hồi sinh để cực kỳ hợp vibe mùa hè rực rỡ!).
     - **🍂 Thu (`autumn`)**: Vàng kem hổ phách ấm (`#FFF8E1` / `#FFE082`, viền `#BF360C`, chữ `#4E342E`).
     - **❄️ Đông (`winter`)**: Xanh băng pha lê (`#E1F5FE` / `#B3E5FC`, viền `#0277BD`, chữ `#01579B`).
2. **Đồng bộ nút `"Bốc tiếp"` & Vòng hào quang Avatar trong `ResultModal`**:
   - Đổi background của nút `#result-continue-btn` (`"Bốc tiếp"`) và viền tròn avatar người trúng từ màu hồng cố định sang `var(--theme-primary-btn)` (Xuân: Hồng đào `#EC407A`; Hạ: Cam nắng nhiệt đới / Xanh biển ngọc `#00ACC1` hoặc `#FF7043`; Thu: Cam phong đỏ `#E65100`; Đông: Xanh băng hoàng gia `#1E88E5`).
3. **Đồng bộ hiệu ứng chọn ở phần `"Điều kiện kết hợp"` (`image_3fd63d.png`) & Mọi Radio Card còn lại**:
   - Đổi toàn bộ CSS của `.radio-card.selected`, `.condition-card.active`, và nút radio dot bên trong từ màu hồng cố định sang `background: var(--theme-selected-card-bg)`, `border-color: var(--theme-primary-btn)`, và tâm chấm tròn `background: var(--theme-primary-btn)`.

---

### TASK `4Z-06`: Gộp Mode Bốc, Kích Cỡ Nhân Vật, Mức Độ Kịch Tính, Chất Lượng Hiệu Năng Thành Dropdown Gọn Gàng

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3ff443.png`)
- Trong bảng Cài đặt (`SettingsModal`), mục **"Chế độ hoạt họa (Mode)"** hiện đang trải dài thành 7 thẻ dọc khổng lồ chiếm hết chiều cao màn hình. Tương tự, các mục **Kích cỡ nhân vật**, **Mức độ kịch tính**, và **Chất lượng hiệu năng** cũng đang dàn trải gây tốn diện tích và phải cuộn rất nhiều.

#### 2. Giải pháp kỹ thuật
1. **Chuyển 4 mục trong `SettingsModal` sang dạng Dropdown (`Styled Theme Select`) gọn đẹp**:
   - **1. Chế độ hoạt họa (`Mode bốc`)**:
     - Thay 7 thẻ radio dọc bằng 1 thanh Dropdown cao cấp có icon + tên chế độ + dòng mô tả ngắn bên dưới cho lựa chọn đang active:
       - `🎲 Bất ngờ (Ngẫu nhiên có trọng số)`
       - `🛸 Đĩa Bay UFO — Chiếu chùm sáng phản trọng lực hút người lên trời`
       - `🏗️ Máy Gắp Thú — Cổng không gian đa chiều nứt toạc, càng kim loại phóng xuống`
       - `🌊 Sóng Thần — Nước dâng trào ngập sân trường, đàn cá & bong bóng khí`
       - `🦤 Bồ Nông — Bồ nông khổng lồ sà xuống ngoạm người rồi ĩa ra giữa sân`
       - `🐕 Cụ Chó — Cụ Chó đội nón lá xuất hiện giữa hào quang thần bí quăng thòng lọng`
   - **2. Kích cỡ nhân vật (`Character Scale`)**: Dropdown gọn (`Nhỏ (0.8x)`, `Vừa chuẩn (1.0x)`, `Lớn (1.2x)`, `Khổng lồ (1.4x)`).
   - **3. Mức độ kịch tính (`Drama Level`)**: Dropdown gọn (`Nhanh gọn`, `Cân bằng (Mặc định)`, `Kịch tính cao / Điện ảnh`).
   - **4. Chất lượng hiệu năng (`Graphics Quality`)**: Dropdown gọn (`Tự động (Auto >= 60 FPS)`, `Cao (High)`, `Trung bình (Medium)`, `Thấp (Low)`).
2. **Bố cục Grid 2 cột trong `SettingsModal`**:
   - Sắp xếp 4 dropdown này vào một lưới **2 cột x 2 hàng (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px;`)** ngay bên dưới Thanh kéo chọn 4 mùa! Nhờ đó người dùng mở Cài đặt lên là nhìn thấy toàn bộ các tùy chỉnh quan trọng trong 1 tầm mắt mà không phải cuộn trang dài dòng.

---

### TASK `4Z-07`: Đồng Bộ Màu Hoa Lá Theo Mùa Cho Mode Cụ Chó (`AuraDogMode`)

#### 1. Bối cảnh & Nguyên nhân lỗi
- Ở Mode Cụ Chó (`aura-dog`), dù người dùng đã đổi sang mùa Hạ, Thu hay Đông thì bão hoa bay qua màn hình ở phần Intro, lúc bắt người và phần Outro vẫn toàn màu hồng anh đào.

#### 2. Giải pháp kỹ thuật
- Mở `src/modes/aura-dog.ts`:
  - Tuyệt đối không dùng mảng màu hồng cố định `['#FFB7C5', '#FF8DA1', '#FCE4EC']` cho các hạt bão hoa (`SakuraStormParticle`).
  - Đọc bảng màu và hình dáng hạt từ `SeasonThemeManager.getCurrentTheme()` tại thời điểm bắt đầu `run()`:
    - **🌸 Xuân (`spring`)**: Cánh hoa anh đào hồng phấn (`petal`: `#FFB7C5`, `#FF8DA1`, `#FFF0F5`).
    - **☀️ Hạ (`summer`)**: Lá trúc/lá bàng xanh mướt & đốm nắng vàng rực rỡ (`leaf`: `#66BB6A`, `#43A047`, `#FDD835`, `#FFEE58`).
    - **🍂 Thu (`autumn`)**: Lá phong đỏ & lá ngân hạnh vàng cam (`maple` / `ginkgo`: `#E65100`, `#FF8F00`, `#FDD835`, `#D84315`).
    - **❄️ Đông (`winter`)**: Bông tuyết 6 cánh, tinh thể băng lấp lánh & lá thông tuyết (`snowflake` / `crystal`: `#FFFFFF`, `#B3E5FC`, `#81D4FA`, `#E1F5FE`).
  - Đồng bộ luôn cả màu vòng hào quang (`Aura Ring`) dưới chân Cụ Chó nhẹ nhàng theo tông mùa (vàng kim pha sắc mùa hiện tại) để tổng thể tuyệt đẹp.

---

### TASK `4Z-08`: Sửa Triệt Để Lỗi Mất Danh Sách Người Chơi Khi Reload (`F5`) & Đồng Bộ Style Các Nút Trong `ListModal` (Ảnh 4)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3fe849.png`)
1. **Lỗi F5 mất danh sách mới thêm**:
   - Người dùng phản ánh: *"cái danh sách vẫn chưa được khắc phục, t reload cái là mất danh sách t mới thêm vào, chỉ còn mỗi danh sách default thôi, phải làm sao để tiện cho người dùng nhất chứ"*.
   - **Nguyên nhân gốc rễ trong code**:
     - Khi app khởi động (`main.ts` / `ConfigStore`), hàm khởi tạo danh sách đang lấy danh sách mặc định (`DEFAULT_LIST` / `"Nhóm Bạn Thân"`) đè lên state hoặc đọc/ghi lệch key giữa `ConfigStore` (`ai_bi_hut_config_v1`) và `ListModal` (`ai_bi_hut_saved_lists_cache_v2`), HOẶC khi người dùng bấm `+ Tạo mới`, nhập danh sách nhanh, hoặc thêm người vào danh sách mới, dữ liệu chỉ nằm trong biến RAM của `ListModal` mà chưa được commit đồng bộ vào `ConfigStore` trước khi người dùng ấn `F5`!
2. **Lỗi giao diện nút ở Ảnh 4 (`image_3fe849.png`)**:
   - Các nút trong `ListModal` (`+ Tạo mới`, `✏️ Đổi tên`, `🗑️ Xóa`, `✨ Hồi sinh tất cả`, `📥 Xuất JSON`, `📤 Nhập JSON`, `📝 Tải danh sách hiện tại để sửa nhanh`, `🧹 Xóa trắng`, `💾 Lưu & Cập nhật danh sách`, `Ghi đè danh sách`, `Thêm vào đuôi`, `Đặt tất cả = 1`, `+ Thêm người`) hiện đang dùng viền mảnh phẳng lì, thiếu độ nổi khối 3D (bottom border shadow `3px`), thiếu hiệu ứng hover/active nảy mượt và màu sắc nhạt nhòa so với các nút tương tác ở thanh chính.

#### 2. Giải pháp kỹ thuật
1. **Khắc phục vĩnh viễn lỗi mất danh sách khi Reload (`F5`) — Cơ chế Auto-Save Tức Thời & Hợp Nhất Key Lưu Trữ**:
   - Trong `ConfigStore` (hoặc `PlayerListStore`), tạo một hàm duy nhất `syncSavedListsToStorage(lists, activeListId)` ghi đồng thời vào cả:
     1. `localStorage.setItem('ai_bi_hut_saved_lists_cache_v2', JSON.stringify(lists))`
     2. `localStorage.setItem('ai_bi_hut_active_list_id_v2', activeListId)`
     3. Trường `savedLists` và `activeListId` bên trong object `ai_bi_hut_config_v1`.
   - **Khi khởi động App (`loadFromStorage`)**:
     - Kiểm tra `ai_bi_hut_saved_lists_cache_v2` trước, nếu không có thì kiểm tra `ai_bi_hut_config_v1.savedLists`.
     - **QUY TẮC CỨNG**: Nếu trong `localStorage` đã có bất kỳ mảng `savedLists` hợp lệ nào (`Array.isArray(parsed) && parsed.length > 0`), **TUYỆT ĐỐI KHÔNG BAO GIỜ** ghi đè bằng `DEFAULT_LIST`! Chỉ khởi tạo `DEFAULT_LIST` duy nhất lần đầu tiên khi `localStorage` hoàn toàn trống.
   - **Auto-Save ở MỌI thao tác**:
     - Ngay khi bấm `+ Tạo mới` (tạo nhóm mới và chuyển `activeListId` sang nhóm đó ngay lập tức).
     - Ngay khi bấm `✏️ Đổi tên`, `🗑️ Xóa nhóm`, `+ Thêm người`, xóa từng người, đổi tên/giới tính/chủng tộc/trọng số, bấm `Lưu & Cập nhật danh sách`, `Ghi đè danh sách`, `Thêm vào đuôi`, và thậm chí **auto-save nháp nội dung ô textarea Nhập nhanh** (`ai_bi_hut_quick_edit_draft_v1`) mỗi khi gõ (`input` event) để nếu người dùng đang gõ dở trong ô văn bản mà lỡ ấn `F5` thì chữ đang gõ vẫn còn nguyên!
2. **Đồng bộ thiết kế 3D Pill Button cho toàn bộ nút trong `ListModal` (`image_3fe849.png`)**:
   - Áp dụng class chuẩn `.ui-interactive-pill-btn` cho toàn bộ 13 nút trong `ListModal`:
     - Viền đậm `2px solid var(--theme-border-dark)` (`#4A2535` hoặc màu viền đậm theo mùa).
     - Đổ bóng khối đáy `box-shadow: 0 3px 0 var(--theme-border-dark)` tạo cảm giác nút bấm vật lý đồng bộ 100% với các nút ở thanh Top Header và Bottom Dock.
     - Hiệu ứng `:hover`: nâng nhẹ `transform: translateY(-1.5px)`, `box-shadow: 0 4.5px 0 var(--theme-border-dark)`, đổi nền sáng tươi theo mùa.
     - Hiệu ứng `:active`: nhấn xuống `transform: translateY(2px)`, `box-shadow: 0 1px 0 var(--theme-border-dark)`.
     - Phân cấp màu sắc rõ ràng:
       - Nút chính (`+ Tạo mới`, `💾 Lưu & Cập nhật danh sách`, `+ Thêm người`): Dùng màu nhấn chủ đạo của mùa (`var(--theme-primary-btn)` hoặc xanh ngọc nổi bật `#4DB6AC` có viền đậm & chữ đậm rõ nét).
       - Nút hành động phụ (`✏️ Đổi tên`, `✨ Hồi sinh tất cả`, `📝 Tải danh sách hiện tại để sửa nhanh`, `Ghi đè danh sách`, `Thêm vào đuôi`, `Đặt tất cả = 1`, `Xuất/Nhập JSON`): Nền kem sáng `var(--theme-card-bg)` + icon rõ nét + bóng đáy 3D.
       - Nút nguy hiểm (`🗑️ Xóa`, `🧹 Xóa trắng`): Nền cam/đỏ nhạt `#FFEBEE` khi hover, viền đậm rõ trạng thái enabled/disabled.

---

### TASK `4Z-09`: Thiết Kế Cánh Tay 2 Khúc (`UpperArm` + `Forearm`) Cho Nhân Vật Cầm Điện Thoại & Đồng Bộ Máy Trạng Thái Hành Động

#### 1. Bối cảnh & Yêu cầu
- Người dùng đặt bài toán: *"thử tư duy nếu có những model cầm điện thoại, có thể chia tay thành 2 khúc, để cho tự nhiên hơn không, nhưng đánh đổi là các hành động, trạng thái của nó cũng phải đồng bộ, không mâu thuẫn đè nhau"*.

#### 2. Giải pháp kỹ thuật (`src/entities/character-rig.ts` & `src/entities/crowd-sprite.ts`)
1. **Cấu trúc Cánh Tay 2 Khúc (`TwoSegmentArmKinematics`)**:
   - Thay vì vẽ cánh tay là 1 đoạn thẳng cứng đơ từ vai đến bàn tay, nâng cấp hàm vẽ tay `drawArticulatedArm(ctx, shoulderX, shoulderY, upperAngle, forearmAngle, armLength, sleeveColor, skinColor, handProp)`:
     - **Khúc 1 — Cánh tay trên (`Upper Arm`)**: Từ khớp vai (`shoulderX, shoulderY`) đến khớp khuỷu tay (`elbowX, elbowY`) với độ dài `L1 = armLength * 0.52`:
       - `elbowX = shoulderX + Math.sin(upperAngle) * L1`
       - `elbowY = shoulderY + Math.cos(upperAngle) * L1`
       - Vẽ ống tay áo (`sleeve`) phủ 75% khúc trên kèm khớp tròn mượt ở vai và khuỷu tay (`lineCap = 'round'`, `lineJoin = 'round'`).
     - **Khúc 2 — Cẳng tay (`Forearm`)**: Từ khớp khuỷu tay (`elbowX, elbowY`) đến cổ tay/bàn tay (`handX, handY`) với độ dài `L2 = armLength * 0.52`:
       - `handX = elbowX + Math.sin(forearmAngle) * L2`
       - `handY = elbowY + Math.cos(forearmAngle) * L2`
       - Vẽ cẳng tay màu da (`skinColor`) + bàn tay tròn nhỏ ở `(handX, handY)`.
2. **Máy Trạng Thái Ưu Tiên Tuyệt Đối (`ArmPoseStateMachine` — Không bao giờ đè hoặc mâu thuẫn hành động)**:
   - Thiết lập bảng ưu tiên trạng thái cánh tay rõ ràng từ cao xuống thấp:
     - **Mức Ưu Tiên 1 (Trạng thái Khẩn cấp / Bị Bắt / Gag — Tự động cất điện thoại `renderPhone = false`)**:
       - `holdSkirt` (Nữ ghì váy khi gió thổi/bị nhấc): Cánh tay trên khép xuống (`upperAngle = ±18°`), cẳng tay gập vào trong bụng/tà váy (`forearmAngle = ∓28°`), hai bàn tay chụm giữ chặt mép váy trước. **Cất điện thoại (`renderPhone = false`)**.
       - `coverBoxers` (Nam che quần đùi khi tụt quần): Hai cánh tay trên xuôi xuống, cẳng tay gập vào giữa che trước quần sịp chấm bi. **Cất điện thoại (`renderPhone = false`)**.
       - `dangle` / `flail` (Bị gắp thú, UFO hút, Bồ nông ngoạm, Cụ Chó quăng dây): Hai cánh tay trên giơ cao gần đầu (`upperAngle = ±145°`), cẳng tay vẫy liên tục theo nhịp `Math.sin(time * 18)` (`forearmAngle = ±160° + wave`). **Cất điện thoại (`renderPhone = false`)**.
       - `swim` (Bơi trong Sóng thần): Hai cánh tay quạt nước luân phiên 2 khúc nhịp nhàng. **Cất điện thoại (`renderPhone = false`)**.
       - `panic` / `armsUp` (Chạy hoảng loạn): Hai cánh tay giơ cao hình chữ V hơi gập khuỷu tay tự nhiên (`upperAngle = ±135°`, `forearmAngle = ±155°`) vẫy hoảng hốt. **Cất điện thoại (`renderPhone = false`)**.
     - **Mức Ưu Tiên 2 (Trạng thái Đi dạo / Đứng chơi Cầm Điện Thoại — `idle_phone` / `walk_phone`)**:
       - Chỉ kích hoạt khi nhân vật đang ở trạng thái bình thường (`idle`, `walkLeft`, `walkRight`) VÀ có thuộc tính cầm điện thoại (`hasPhone === true`).
       - **Tay không cầm điện thoại**: Đánh tay nhẹ nhàng theo nhịp bước chân với độ cong khuỷu tay tự nhiên (`forearmAngle = upperAngle + 0.22 rad`).
       - **Tay cầm điện thoại (Tay 2 khúc tự nhiên)**:
         - Cánh tay trên (`Upper Arm`) đưa nhẹ về phía trước ngực (`upperAngle = dir * 0.42 rad`, khoảng `24°`).
         - Cẳng tay (`Forearm`) gập khuỷu tay nâng lên ngang tầm mắt/ngực (`forearmAngle = dir * 1.25 rad + Math.sin(time * 3) * 0.06`, khoảng `72°`), tạo dáng cầm smartphone xem tin nhắn hoặc chụp selfie cực kỳ tự nhiên, mềm mại mà không bị chọc thẳng đơ ra ngoài như que củi!
         - Vẽ chiếc điện thoại thông minh nhỏ xinh tại `(handX, handY)` xoay đúng góc `forearmAngle`, có màn hình sáng nhẹ.

---

### TASK `4Z-10`: Chuẩn Hóa Toàn Bộ Bảng Debug Nhân Vật (`CharacterDebugModal`) — Thu Nhỏ Zoom, Hiện Đúng Nhân Vật Custom & Dùng Chung 100% Renderer Thực Tế

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3f7b68.jpg`)
- Trong ảnh `image_3f7b68.jpg` (`Bảng Debug Nhân Vật & Pose Matrix`):
  1. **Nhân vật quá to tràn viền**: Các nút `Soi cận cảnh: 1.5x | 2x | 2.5x` khiến nhân vật phóng quá to, đầu và chân tràn ra ngoài khung thẻ, đè chồng lên hàng bên dưới rất rối mắt.
  2. **Nhân vật Custom bị lỗi chỉ hiện mỗi cái đầu icon to đùng**: Ở hàng `CUSTOM` bên dưới (`Bò`, `Gà`, `Vịt`, `Mèo`, `Thỏ`, `Gấu`, `Chó`), thay vì vẽ nhân vật đầy đủ có thân người/thú đang thực hiện động tác đi bộ, bơi, ghì váy, che quần đùi... thì bảng Debug lại chỉ vẽ một cái icon mặt thú vuông khổng lồ đè lên thẻ!
  3. **Hành động và Layer trong Debug bị lệch với thực tế bên ngoài**:
     - Ví dụ điển hình người dùng chỉ ra: Ở chế độ `Gag trang phục` của Nam (`quần đùi hở / coverBoxers`), ngoài phố thực tế lỗi chân đè lên quần đùi đã được sửa từ lâu, nhưng trong bảng Debug thì **layer chân lại vẽ đè lên trên quần đùi**!
     - Nguyên nhân: Bảng Debug đang tự viết hàm vẽ giả lập riêng (`mock debug draw`) thay vì gọi trực tiếp instance `CrowdSprite` thật đang chạy ngoài phố!

#### 2. Giải pháp kỹ thuật (`src/ui/character-debug-modal.ts` & `src/entities/crowd-sprite.ts`)
1. **CẤM TUYỆT ĐỐI viết hàm vẽ riêng trong `CharacterDebugModal` — Nguyên tắc "Single Source of Truth"**:
   - Xóa toàn bộ code vẽ nhân vật thủ công/tạm bợ bên trong `CharacterDebugModal`.
   - Mỗi ô preview trong bảng Debug **BẮT BUỘC** phải khởi tạo một đối tượng `CrowdSprite` thật (cùng class `CrowdSprite` đang chạy trên đường phố và trong 5 mode bốc!), truyền đúng `PersonConfig` (bao gồm cả `gender: 'female' | 'male' | 'other'` và `species: 'human' | 'cow' | 'chicken' | 'duck' | 'cat' | 'rabbit' | 'bear' | 'dog'`), thiết lập đúng trạng thái pose (`sprite.setDebugPose(selectedPose, gagActive, time)`), và gọi trực tiếp `sprite.draw(ctx)`!
   - Nhờ đó:
     - Ngoài phố vẽ thế nào (từ thứ tự layer quần đùi nằm trên chân, váy xếp ly A-line, bloomers, tay 2 khúc cầm điện thoại, cho đến các động tác `walkRight`, `walkLeft`, `panic`, `armsUp`, `holdSkirt`, `coverBoxers`, `swim`, `dangle`, `flail`) thì trong Bảng Debug hiển thị **chính xác 100% từng pixel như thế**, không bao giờ có chuyện ngoài phố một kiểu mà trong Debug một kiểu!
2. **Hiển thị đầy đủ cơ thể + biểu cảm + động tác cho các Nhân Vật Custom (`Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó`)**:
   - Khi lọc hoặc hiển thị hàng `Custom`, mỗi ô phải render đầy đủ nhân vật thuộc chủng tộc đó (đầu thú cute gắn trên cơ thể/trang phục nhân vật với đầy đủ 2 tay 2 khúc, 2 chân, quần/váy và thực hiện đầy đủ các tư thế `walkRight`, `swim`, `dangle`, `holdSkirt`, `coverBoxers`, `Gag trang phục`) giống hệt khi nhân vật đó đi bộ và bị bốc ở ngoài phố, **tuyệt đối không được chỉ vẽ mỗi cái icon mặt thú to đùng**!
3. **Điều chỉnh lại mức Zoom (`Soi cận cảnh`) nhỏ gọn, vừa vặn, không tràn viền**:
   - Đổi các nút chọn mức zoom từ `1.5x | 2x | 2.5x` thành:
     - **`0.8x (Tổng quan)`**
     - **`1.0x (Chuẩn - Mặc định)`** *(Active mặc định khi mở bảng)*
     - **`1.25x (Vừa)`**
     - **`1.5x (Cận cảnh)`**
   - Tăng chiều cao mỗi ô canvas card (`180px` x `210px`), căn tâm điểm đứng của nhân vật (`anchorY = cardHeight * 0.78`), và bật `overflow: hidden` trên từng ô card kèm khoảng cách lưới `gap: 16px` để ở bất kỳ mức zoom nào nhân vật cũng nằm gọn hoàn toàn trong khung thẻ, **không bao giờ tràn viền hay đè lên hàng dưới**.

---

### TASK `4Z-11`: Làm Lại Âm Thanh Bồ Nông Kiểu "Chấn Động Không Gian Anime One Piece" (`One Piece Spatial Shockwave SFX`)

#### 1. Bối cảnh & Yêu cầu
- Người dùng yêu cầu: *"âm thanh phần bố nông nghe chưa đã tai lắm, làm lại đi, m làm một chút kiểu chấn động không gian í, t thấy mấy anime như onepiece giờ đang có mấy kiểu âm thanh như thế"*.

#### 2. Giải pháp kỹ thuật (`src/audio/sound-manager.ts`)
- Thiết kế hàm tổng hợp âm thanh Web Audio API **`playPelicanOnePieceShockwaveFart()`** lấy cảm hứng từ âm thanh chấn động không gian của Trái Chấn Động (*Gura Gura no Mi* - Râu Trắng) và Haki Bá Vương (*Haoshoku Haki*) trong Anime *One Piece* kết hợp cú nổ hài hước:
  1. **Giai đoạn 1 — Hút Chân Không Haki (`0ms – 85ms`)**:
     - Một tiếng rít hút tụ lực ngược tần số (`1400Hz -> 110Hz` exponential sweep qua bộ lọc Bandpass Q=8) kèm hiệu ứng ngắt âm 15ms (`micro-silence`) tạo cảm giác không gian bị nén chặt trước khi phát nổ.
  2. **Giai đoạn 2 — Cú Nứt Không Gian & Bass Drop Chấn Động (`85ms – 520ms`)**:
     - **Lớp Nứt Kính Không Gian (`Spatial Crack Transient`)**: Bắn một xung noise burst ngắn (`45ms`) đi qua bộ lọc Highpass `1800Hz` kết hợp 2 oscillator vuông lệch tần (`290Hz` & `415Hz` Ring Modulation) tạo tiếng *"RẮC — ĐÙNG!"* sắc lẹm như không gian bị nứt toạc.
     - **Lớp Sub-Bass Chấn Động (`Haki Sub-Drop`)**: Oscillator Sine + Triangle công suất lớn quét từ `135Hz` tụt sâu xuống `26Hz` qua `WaveShaperNode` (soft distortion saturator) làm rung chuyển tai nghe/loa.
  3. **Giai đoạn 3 — Sóng Xung Kích Rung Chuyển & Đuôi Hài Hước (`140ms – 950ms`)**:
     - Hai sóng cưa (`Sawtooth` `78Hz` & `81.5Hz`) được điều biến biên độ và tần số cắt bởi một **LFO tốc độ cao (`22Hz` Wobble Tremolo)** tạo âm thanh gợn sóng chấn động lan tỏa từng đợt (*"WUB-WUB-WUB-BRRRRR!"*) đặc trưng của One Piece, kết thúc bằng một nốt vút cao hài hước (`160Hz -> 420Hz` *"PẸT!"*) ở `820ms – 950ms`.

---

### TASK `4Z-12`: Thêm Chim Bồ Câu & Gà NPC Tụ Tập Quanh Gốc Cây, Xóa Vật Thể "Cốc Kem" Lạc Quẻ

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3fda1c.png`, `image_3f7f84.jpg`)
1. Trong ảnh `image_3fda1c.png`, ngay cạnh gốc cây và con gà vàng tự nhiên có một cái chậu hình thang cắm 3 viên tròn hồng-vàng-hồng nhìn giống hệt một cốc kem ốc quế lạc quẻ và vô nghĩa.
2. Người dùng muốn xóa vật thể "cốc kem" đó đi (hoặc thay bằng chi tiết tự nhiên có ý nghĩa) và thêm vài chú **Chim bồ câu (`Pigeon NPC`) & Gà con/Gà NPC (`Chicken NPC`)** tụ tập mổ thóc, đi bộ lạch bạch gần các gốc cây trên vỉa hè.

#### 2. Giải pháp kỹ thuật
1. **Xóa bỏ hoàn toàn vật thể "cốc kem" (`ice-cream pot`)**:
   - Tìm trong `BackgroundRenderer` / `StreetProps` đoạn code vẽ cái chậu hình thang có 3 hình tròn màu hồng-vàng ở gần gốc cây bên trái (như trong `image_3fda1c.png`) và **xóa bỏ hoàn toàn**.
2. **Thêm Đàn Chim Bồ Câu & Gà NPC Quanh Gốc Cây (`TreeBaseCritterNPCs`)**:
   - Tại khu vực quanh gốc các cây trên vỉa hè, khởi tạo một nhóm nhỏ gồm **3–4 chú Chim Bồ Câu phố (`Pigeon NPC`)** (thân xám xanh bồ câu `#78909C`, cánh xám đậm `#546E7A`, cổ ánh tím xanh nhẹ, mỏ vàng nhỏ) và **2–3 chú Gà / Gà con NPC (`Chicken & Chick NPC`)**:
   - **Hành vi sống động (`Critter AI`)**:
     - Tụ tập quanh gốc cây (bán kính `25px – 55px` quanh tọa độ gốc cây).
     - Luân phiên giữa các trạng thái: **Mổ thóc (`pecking`)** (cúi đầu gật gật 2–3 nhịp nhanh xuống đất), **Đi lạch bạch (`waddling`)** vài bước ngắn quanh gốc cây, và **Vỗ cánh nhảy nhẹ (`hopFlap`)**.
     - Khi có nhân vật (`CrowdSprite`) đi sát lại gần (`< 30px`), chim bồ câu vỗ cánh nhảy lùi nhẹ sang bên cạnh gốc cây rồi lại tiếp tục mổ thóc rất vui mắt!
     - Mọi NPC chim bồ câu và gà đều đi qua `CANVAS_LAYERS.Y_SORT_BASE` để đảm bảo chiều sâu chuẩn xác với gốc cây và người đi bộ.

---

### TASK `4Z-13`: Căn Chỉnh Chính Giữa Toàn Bộ Chữ Trên Ghế Đá, Quầy Bán Đồ Ăn (`Stanford Phố Vọng`, `Bánh Mì Que`) & Trạm Xe Buýt (`207 Giải Phóng`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_3f7f84.jpg`, `image_3ff389.jpg`)
- Quan sát ảnh `image_3f7f84.jpg`:
  1. **Ghế đá bên trái (`KÍNH TẶNG NEU`) & Ghế đá bên phải (`NEU 1956`)**: Dòng chữ trên tựa lưng ghế đá bị lệch lên góc trên/trái, không nằm chính giữa tấm tựa lưng.
  2. **Quầy bán đồ ăn (`Stanford Phố Vọng`)**: Chữ `"Stanford Phố Vọng"` bị lệch và sát mép bảng hiệu.
  3. **Trạm dừng xe buýt (`207 GIẢI PHÓNG`)**: Dòng chữ `"207 GIẢI PHÓNG"` bị trôi lơ lửng lệch sang trái ở phần kính trong suốt thay vì nằm chính giữa bảng tên trạm buýt; số `"207"` trong biển tròn đỏ cũng hơi lệch tâm dọc.
  4. **Xe Bánh Mì Que (`BANH MI QUE`)**: Dòng chữ trên thân xe cần căn tâm tuyệt đối cả ngang lẫn dọc trong khung biển hiệu trước xe.

#### 2. Giải pháp kỹ thuật
- Tạo hàm tiện ích chuẩn `drawCenteredSignText(ctx, text, boxCenterX, boxCenterY, maxWidth, font, color)` sử dụng:
  ```typescript
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Bù sai số ascender/descender của font tiếng Việt có dấu (+0.5px theo trục Y)
  ctx.fillText(text, boxCenterX, boxCenterY + 0.5, maxWidth);
  ctx.restore();
  ```
- Áp dụng hàm này cho toàn bộ 5 biển chữ trên phố:
  1. **Ghế đá trái (`KÍNH TẶNG NEU`)**: Tính đúng tâm hình chữ nhật tựa lưng ghế `(benchBackX + benchBackW / 2, benchBackY + benchBackH / 2)`.
  2. **Ghế đá phải (`NEU 1956`)**: Tính đúng tâm hình chữ nhật tựa lưng ghế `(benchBackX + benchBackW / 2, benchBackY + benchBackH / 2)`.
  3. **Quầy `Stanford Phố Vọng`**: Mở rộng nhẹ bảng tên (`width: 96px, height: 20px`) và vẽ `"Stanford Phố Vọng"` tại đúng tâm `(signX + signW / 2, signY + signH / 2)` với font `bold 9.5px "Be Vietnam Pro", sans-serif`.
  4. **Trạm xe buýt (`207 GIẢI PHÓNG` & Biển tròn `207`)**:
     - Vẽ một thanh bảng tên trạm rõ ràng ngay dưới mái trạm buýt (`headerBand`) hoặc giữa tấm pano thông tin có viền khung gọn gàng, đặt chữ `"207 GIẢI PHÓNG"` chính giữa tâm `(panelX + panelW / 2, headerY + headerH / 2)`.
     - Căn số `"207"` chính giữa tâm hình tròn biển báo đỏ `(poleX, signCircleY + 0.5)`.
  5. **Xe `BÁNH MÌ QUE`**: Căn dòng chữ `"BÁNH MÌ QUE"` chính giữa tâm tấm bảng gỗ mặt trước xe `(cartCenterX, signboardCenterY)`.

---

### TASK `4Z-14`: Sửa Lỗi Ẩn BG NEU (Xóa Bóng Elip & Bồn Hoa Thừa) + Thiết Kế "Chân Trời Mộng Mơ (Dreamy Poetic Horizon)" Khi Tắt BG NEU

#### 1. Bối cảnh & Nguyên nhân lỗi
- Khi người dùng tắt chế độ nền NEU (`bgNeu: false` hoặc tắt cả Hội trường A và Tòa A2):
  1. **Lỗi sót chi tiết thừa**: Bồn hoa/chậu cây phía trước Nhà văn hóa (Hội trường A) và **2 cái bóng hình elip màu xám mờ** dưới chân 2 tòa nhà vẫn còn nguyên trên mặt đất!
  2. **Cảm giác trống trải khi tắt 2 tòa nhà**: Người dùng muốn khi tắt 2 tòa nhà NEU đi thì khoảng nền phía sau không bị trống trơ mà được thay thế bằng một khung cảnh **hơi ảo ảo, trữ tình, mộng mơ** (học tập cảm hứng từ thế giới Makoto Shinkai / Ghibli / lofi mộng mơ), nhưng **tuyệt đối không được xung đột** nếu người dùng bật đồng thời chế độ `TOKT` hoặc `20/10`.

#### 2. Giải pháp kỹ thuật
1. **Đưa Bóng Tòa Nhà & Bồn Hoa Trước Hội Trường A vào đúng điều kiện `bgNeu`**:
   - Bóng elip màu xám dưới chân Hội trường A và bồn hoa trước Hội trường A **CHỈ** được vẽ khi `config.bgNeu && config.showHallA` là `true`.
   - Bóng elip màu xám dưới chân Tòa nhà A2 **CHỈ** được vẽ khi `config.bgNeu && config.showA2Tower` là `true`.
2. **Thiết kế "Chân Trời Mộng Mơ (`DreamyPoeticHorizon`)" khi tắt công trình NEU**:
   - Khi `Hall A` hoặc `A2 Tower` được ẩn đi (hoặc `bgNeu === false`), thay vì để khoảng trống trơ trọi, vẽ lớp **`CANVAS_LAYERS.DREAMY_HORIZON_PROPS`** mang phong cách **Thị Trấn Chân Mây Trữ Tình (Poetic Sky-Town & Floating Islands)** đổi sắc thái theo 4 mùa:
     - **Phía bên trái (thay vị trí Hội trường A khi ẩn)**:
       - Một **Đài Thiên Văn Pha Lê & Tháp Đồng Hồ Cổ Điển Chân Mây (`Celestial Clocktower & Glass Conservatory`)** nằm ẩn hiện giữa những dải mây bồng bềnh và đồi cỏ mềm mại, có vòng tinh cầu xoay chậm (`time * 0.3`) và những chiếc đèn lồng ánh sao bay lơ lửng.
     - **Phía bên phải (thay vị trí Tòa A2 khi ẩn)**:
       - Một **Nhịp Cầu Tàu Cổ Điển Vượt Biển Mây (`Poetic Viaduct Over Cloud-Sea`)** và **Đảo Mây Lơ Lửng (`Floating Sky-Island`)** có cối xay gió nhỏ xoay nhẹ trong gió và thác nước ánh sáng đổ xuống tầng mây mờ sương.
     - **Đảm bảo KHÔNG XUNG ĐỘT với `TOKT` và `20/10`**:
       - Đài tưởng niệm `TOKT` và hiệu ứng `20/10` nằm ở khu vực trung tâm/tiền cảnh sân (`CANVAS_LAYERS.MONUMENT_TOKT = 250`).
       - Cảnh Chân Trời Mộng Mơ nằm ở tầng xa (`CANVAS_LAYERS.DREAMY_HORIZON_PROPS = 140`) với độ tương phản dịu nhẹ (`opacity: 0.85`), chừa khoảng thoáng ở chính giữa sân để khi người dùng bật `TOKT` hoặc `20/10` thì Đài tưởng niệm vẫn nổi bật rực rỡ ở trung tâm mà không hề đè hay rối mắt!

---

### TASK `4Z-15`: Kiểm Tra Đồng Bộ Toàn Diện 4 Mùa & Các Chế Độ (Checklist Rà Soát Chéo)

- Rà soát toàn bộ các thành phần sau để chắc chắn không còn bất kỳ chi tiết nào bị "lạc màu" khi đổi mùa:
  1. **Bầu trời (`Sky`)**: Đổi màu theo 4 mùa (`Xuân / Hạ / Thu / Đông`).
  2. **2 Cành cây góc trên màn hình**: Xuân (Anh đào 5 cánh), Hạ (Tàu lá dừa & quả dừa), Thu (Lá phong đỏ & ngân hạnh vàng), Đông (Cành thông phủ tuyết & nhũ băng).
  3. **Toàn bộ 100% cây trên phố**: Tất cả đều đổi màu lá và hình dáng tán cây theo mùa (kể cả cây trước Hội trường A và Tòa A2).
  4. **Đạo cụ mùa trên phố & trên thanh UI**: Xuân (cánh hoa gốc cây, bướm), Hạ (ô dù & thùng dừa tươi/trà đá mát lạnh), Thu (đống lá vàng rụng tung bay khi dẫm qua), Đông (Người tuyết NPC + lớp tuyết đọng trên thanh Header, Bottom Dock, mái trạm buýt, ghế đá).
  5. **Mode Cụ Chó**: Bão hoa/lá ở Intro, lúc bắt người và Outro đổi đúng theo mùa.
  6. **Nút bấm & Thẻ chọn**: Nút `Bốc!`, `Bốc tiếp`, `Hồi sinh`, `Xuất ảnh`, `Bốc lại`, và thẻ chọn `Điều kiện kết hợp` đồng bộ 100% theo bảng màu mùa.

---

### TASK `4Z-16`: Viết Bộ Unit Tests (`tests/phase4z-regressions.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase4z-regressions.test.ts` kiểm tra tự động toàn bộ các yêu cầu của Phase 4.Z:
1. **`LayerRegistry` Audit**: Xác nhận mọi hằng số trong `CANVAS_LAYERS` và `DOM_Z_INDEX` tăng dần đúng thứ tự phân tầng và không có bất kỳ giá trị nào bằng `999999`.
2. **Season Persistence (`F5` Reload)**: Xác nhận khi đổi mùa sang `summer`, `autumn`, hoặc `winter`, giá trị được lưu vào `localStorage` và khi khởi tạo lại `ConfigStore` / `SeasonThemeManager`, mùa đã lưu được khôi phục chính xác 100% (không bị reset về `spring`).
3. **Player List Persistence (`F5` Reload)**: Xác nhận khi tạo danh sách mới, thêm/sửa thành viên và khởi tạo lại store (mô phỏng `F5` reload), danh sách mới và `activeListId` được giữ nguyên 100%, không bị ghi đè bởi danh sách mặc định.
4. **2-Segment Arm State Machine**: Xác nhận khi nhân vật cầm điện thoại chuyển sang các pose ưu tiên cao (`holdSkirt`, `coverBoxers`, `dangle`, `flail`, `swim`, `panic`), cờ `renderPhone` tự động chuyển thành `false` và góc `upperAngle` / `forearmAngle` khớp với pose ưu tiên, không xảy ra xung đột.
5. **Character Debug Single Source of Truth**: Xác nhận `CharacterDebugModal` sử dụng trực tiếp `CrowdSprite` cho cả nhân vật thường và nhân vật `Custom` (`cow`, `chicken`, `duck`, `cat`, `rabbit`, `bear`, `dog`), mức zoom mặc định là `1.0x`.
6. **BG NEU Off Cleanup & Dreamy Horizon**: Xác nhận khi `bgNeu === false`, bóng elip tòa nhà và bồn hoa trước Hội trường A không được vẽ, và lớp `DreamyPoeticHorizon` được kích hoạt mà không xung đột với `TOKT` hay `20/10`.
7. **Pelican One Piece Shockwave SFX & Aura-Dog Seasonal Particles**: Xác nhận hàm âm thanh chấn động không gian Bồ nông và hàm lấy hạt theo mùa của Cụ Chó hoạt động không lỗi.

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
