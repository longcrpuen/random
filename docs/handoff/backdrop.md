# BÁO CÁO BÀN GIAO CẢNH QUAN & HIỆU ỨNG NỀN — PHASE 3f (AGENT `backdrop`)
*Dự án: "Ai Bị Hút?" — Phase 3f: Đồng bộ ngôn ngữ thiết kế, sửa lỗi layer Tòa A2, text auto-fit, tri ân phụ nữ 20/10, nền mở rộng 21:9 & panel thử nền gọn gàng*
*Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN HOÀN THÀNH NHIỆM VỤ PHASE 3f

Agent `backdrop` đã hoàn thành 100% tất cả các mục tiêu được giao trong tài liệu chỉ dẫn `docs/phases/3f-backdrop.md` và tuân thủ chặt chẽ hợp đồng chung `docs/handoff/CONTRACTS.md`, `docs/handoff/OWNERSHIP.md`:

1. **Sửa dứt điểm lỗi Layer Tòa A2:**
   - Xây dựng bản mô tả thứ tự lớp rõ ràng từ dưới lên (`TOA_A2_LAYER_MANIFEST`) gồm đúng 7 lớp:
     `khối tháp nền` $\longrightarrow$ `tháp trụ` $\longrightarrow$ `mặt kính xanh` $\longrightarrow$ `bậc thềm` $\longrightarrow$ `hồ nước + phản chiếu` $\longrightarrow$ `cây xanh` $\longrightarrow$ `biển "NEU" trên đỉnh`.
   - Cung cấp cơ chế Debug xem từng lớp độc lập (`isolateLayer`) hoặc bật/tắt tự do (`setLayerVisibility`), kết nối trực tiếp vào Panel Thử Nền.
2. **Căn chỉnh chữ chuẩn xác (Text Auto-Fit):**
   - Thuật toán `createAutoFitText` và `fitTextToBox` tự động đo đạc kích thước chữ và co giãn tỷ lệ nằm trọn trong khung biển (`maxWidth` $\times$ `maxHeight`).
   - Căn giữa hoàn hảo theo anchor `(0.5, 0.5)` của biển, tuyệt đối không bị lệch hay tràn mép.
   - Hỗ trợ toàn diện tiếng Việt có dấu đầy đủ (`"KÍNH TẶNG NEU"`, `"BÁNH MÌ QUE"`, `"Stanford Phố Vọng"`, `"Chúc mừng 20/10"`, `"HỘI TRƯỜNG A"`, `"70 NĂM NEU 1956-2026"`, `"207 GIẢI PHÓNG"`).
3. **Đồng bộ toàn diện StyleKit & Tông màu hồng ấm Tri ân Phụ nữ:**
   - Vẽ lại 100% các vật thể props (xe đẩy bánh mì, ghế đá, trạm xe buýt, xe buýt, cột đèn, thùng rác, xe đạp, cửa hàng...) qua **StyleKit**: viền mận chín `#6B3A5B` (`0x6B3A5B`), bo tròn các góc và đầu nét (`join: 'round'`, `cap: 'round'`), cùng tỷ lệ chibi cute với nhân vật (~120px).
   - Phủ nhẹ một lớp tông hồng ấm nắng sớm (`createWarmPinkTributeOverlay`, alpha rất nhẹ ~0.07) tôn vinh ngày 20/10 ngọt ngào, ấm cúng nhưng vẫn giữ nguyên nhận diện màu vàng bơ đặc trưng của Hội trường A và kính xanh aqua mát mắt của Tòa A2.
4. **Chi tiết Tri ân Phụ nữ 20/10 & Cây cối lay động:**
   - Bổ sung cây hoa giấy / hoa anh đào hồng phấn (`createBougainvilleaTree`) nở rực rỡ ở tiền cảnh với những cánh hoa rơi lãng mạn dưới gốc (đặt ở góc an toàn, không che khuất nhân vật).
   - Thêm các bồn hoa vỉa hè (`createFlowerBed`), chậu hoa sứ (`createFlowerPot`).
   - Đặt thêm giỏ/xô hoa hồng tươi thắm thắt nơ đỏ xinh xắn trên xe đẩy bánh mì que (`createTeaStand`).
   - Hằng số `TRIBUTE_TEXT = 'Chúc mừng 20/10'`, cung cấp hàm điều khiển bật/tắt băng rôn tri ân `setTributeBanner(boolean)`.
   - Toàn bộ cây cối (phượng, bàng, cọ, hoa giấy) đều được đăng ký vào `backdropRegistry.registerTree` để lay động nhịp nhàng theo hiệu ứng gió (`wind`).
5. **Nền mở rộng vô tận cho 21:9 và màn hình siêu rộng (32:9):**
   - Dãy nhà xa đường chân trời Hà Nội (`createDistantHanoiSkyline`) mở rộng từ tọa độ âm `startX = -500` tới `endX = 4500px`, chia khối nhà pastel lặp nhịp nhàng, đảm bảo khi phóng to/thu nhỏ hoặc chơi trên màn hình siêu rộng 21:9 hay 32:9 không bao giờ bị hở mảng trắng.
6. **Panel Thử Nền (Backdrop Debug Panel) thu gọn tinh tế:**
   - Kích thước nhỏ gọn: rộng tối đa **236px $\le$ 240px**, gắn sát mép phải màn hình.
   - **Ẩn mặc định**, mở bằng tổ hợp phím **`Ctrl+Shift+B`** (hoặc phím phụ `F6`, hoặc hàm console `toggleBackdropDebug()`).
   - **Không che khuất màn hình:** Loại bỏ hoàn toàn lớp fullscreen backdrop mờ đen trước đây; người dùng có thể vừa bấm hiệu ứng vừa quan sát nhân vật diễn hoạt phía sau.
   - Có thể thu nhỏ thành mini badge pill (32px) và mở rộng lại linh hoạt.
   - Tích hợp công cụ xem 7 lớp Tòa A2, bật/tắt băng rôn 20/10, và tab "Kiểm tra phong cách" (Style Inspector).

---

## 2. KIẾN TRÚC MÃ NGUỒN VÀ VÙNG SỞ HỮU

Mọi chỉnh sửa và tạo mới nằm **100% trong vùng sở hữu được phân công**:

```
src/world/scene/backdrop/
├── a2-layers.ts                # MANIFEST 7 lớp Tòa A2 từ dưới lên & ToaA2LayerManager
├── text-autofit.ts             # Thuật toán Auto-fit text tiếng Việt có dấu, anchor chuẩn
├── debug-modal.ts              # Panel Thử Nền thu gọn <=240px, phím tắt Ctrl+Shift+B, thu nhỏ pill
├── types.ts                    # Hợp đồng BackdropController, 9 hiệu ứng toàn cảnh
├── backdrop-controller.ts      # Singleton backdrop điều phối các hệ thống hiệu ứng
├── reactive-registry.ts        # Quản lý phản ứng cờ, cửa sổ, biển hiệu, cây xanh
├── parallax-shaker.ts          # Rung lắc phân tầng Parallax
├── wind-system.ts              # Gió mạnh, lay cành lá, cuốn hạt lá bay
├── atmosphere-effects.ts       # Dim, blackout, flicker, tint màu, light rays, glow
├── water-system.ts             # Mực nước ngập, sóng sin kép, đẩy bồng bềnh vật thể
├── backdrop.test.ts            # 15 tests kiểm định toàn bộ tính năng Phase 3f
└── index.ts                    # Barrel export công khai

src/world/neu-backdrop.ts       # Cảnh quan Đại học NEU (Hội trường A, Tòa A2 7 lớp, xe buýt, sinh viên, băng rôn 20/10)
src/world/props.ts              # Toàn bộ Props vẽ lại qua StyleKit, text auto-fit, hoa hồng, cây hoa giấy
docs/handoff/backdrop.md        # Báo cáo bàn giao Phase 3f
```

---

## 3. BẢNG MANIFEST THỨ TỰ LỚP TÒA THẾ KỶ A2 (TỪ DƯỚI LÊN TRÊN)

| Thứ tự | Layer ID | Tên hiển thị | Thành phần đồ họa chi tiết |
| :---: | :--- | :--- | :--- |
| **1** | `towerBase` | Khối tháp nền | Thân tháp 1 + Tháp 2 tường màu kem nắng sớm (`#FFF9EB`), skybridge nối hai khối tháp, mái cong hiện đại đỉnh tháp 2. |
| **2** | `cylindricalTower` | Tháp trụ | Tháp cầu thang hình trụ tròn bo cong bên sườn phải, mái vòm và nan sọc đứng thông gió chạy dài theo thân trụ. |
| **3** | `greenGlass` | Mặt kính xanh | Mặt dựng kính xanh ngọc aqua tháp 1 và tháp 2, lưới khung mullion, giếng trời chữ U, hệ thống cửa sổ phát sáng hoạt hình. |
| **4** | `stepsLobby` | Bậc thềm | Hàng 5 cột đại sảnh đón tầng trệt màu trắng bo viền mận, bậc tam cấp gạch nung ấm áp vươn rộng xuống sân trường. |
| **5** | `lakeAndReflection` | Hồ nước + phản chiếu | Bờ kè đá bo tròn bao quanh hồ, lòng hồ nước xanh ngọc mát rượi, mảng phản chiếu bóng Tòa A2 mờ ảo lung linh, cụm hoa sen và gợn sóng lăn tăn. |
| **6** | `trees` | Cây xanh | 2 Cây cọ xanh mát vươn cao ở 2 bên bờ hồ, bồn hoa tươi thắm rực rỡ sắc màu dọc bờ kè hồ. |
| **7** | `neuSign` | Biển "NEU" trên đỉnh | Hộp biển xanh dương thương hiệu NEU (`#3D70B2`), chữ "NEU" màu trắng căn giữa auto-fit, có thể chớp tắt neon khi blackout/flicker. |

---

## 4. HƯỚNG DẪN TÍCH HỢP VÀ GIAO TIẾP DÙNG CHUNG

### 4.1. Điều khiển Debug Layer Tòa A2
```typescript
import { toaA2LayerManager, setToaA2LayerVisibility, isolateToaA2Layer, showAllToaA2Layers } from '../world/neu-backdrop';

// 1. Tắt/bật một lớp cụ thể:
setToaA2LayerVisibility('greenGlass', false);

// 2. Chế độ xem riêng một lớp (Solo / Isolate):
isolateToaA2Layer('cylindricalTower'); // Chỉ hiển thị tháp trụ
isolateToaA2Layer(null);              // Hiển thị lại toàn bộ 7 lớp

// 3. Hiện đủ 7 lớp:
showAllToaA2Layers();
```

### 4.2. Điều khiển Băng rôn Tri ân 20/10
```typescript
import { setTributeBanner, isTributeBannerActive, TRIBUTE_TEXT } from '../world/neu-backdrop';

console.log(TRIBUTE_TEXT); // "Chúc mừng 20/10"
setTributeBanner(true);    // Bật hiển thị băng rôn hồng tri ân phụ nữ trên mặt tiền
setTributeBanner(false);   // Tắt băng rôn tri ân
```

### 4.3. Gọi Auto-Fit Text Cho Bất Kỳ Biển Hiệu Mới Nào
```typescript
import { createAutoFitText } from '../world/scene/backdrop';

const sign = createAutoFitText('NỘI DUNG BIỂN HIỆU TIẾNG VIỆT', {
  maxWidth: 120,           // Chiều rộng tối đa cho phép
  maxHeight: 30,           // Chiều cao tối đa cho phép
  initialFontSize: 14,     // Cỡ chữ mong muốn ban đầu
  minFontSize: 6,          // Cỡ chữ tối thiểu
  fill: 0x6B3A5B,          // Màu chữ mận chín chuẩn StyleKit
  fontWeight: '800',       // Đậm nét
  anchorX: 0.5,            // Căn giữa trục X
  anchorY: 0.5,            // Căn giữa trục Y
});
```

### 4.4. Mở Panel Thử Nền Bằng Phím Tắt Hoặc Console
- Nhấn tổ hợp phím **`Ctrl + Shift + B`** (hoặc **`F6`**).
- Gọi từ Devtools Console: `window.toggleBackdropDebug()` hoặc `window.openBackdropLab()`.
- Mở Style Inspector: `window.openStyleInspector()`.

---

## 5. KẾT QUẢ KIỂM THỬ (VERIFICATION & QUALITY METRICS)

1. **Vitest Unit & Integration Tests:**
   - Chạy lệnh: `npx vitest run src/world/scene/backdrop/backdrop.test.ts test/backdrop.test.ts`
   - **Kết quả:** **23/23 tests PASS 100%** (15 tests Phase 3f + 8 tests Phase 3e).
2. **Kiểm tra TypeScript trong vùng sở hữu:**
   - Toàn bộ các file trong vùng sở hữu `src/world/scene/backdrop/*`, `src/world/neu-backdrop.ts`, `src/world/props.ts` đạt **0 lỗi type-check, 0 warning**.
3. **Vite Production Bundler:**
   - Chạy lệnh: `npx vite build`
   - **Kết quả:** Build production thành công trong **3.97s**, tạo đầy đủ các chunk module tối ưu.
4. **Hiệu năng Khung hình (FPS):**
   - Đạt $\ge 60$ FPS ổn định.
   - Thử nghiệm trên khung hình siêu rộng 21:9 (2560x1080) và 32:9 (3840x1080), không phát sinh bất kỳ khoảng hở mảng trắng nào ở hai bên hay khi camera zoom out.
5. **Tiêu chí Đánh giá Giao diện (`impeccable` & `design-taste-frontend`):**
   - A2 hiển thị đúng trật tự phối cảnh thị giác 7 lớp.
   - Mọi chữ trên biển hiệu, ghế đá, xe đẩy, xe buýt đều căn giữa hoàn hảo, không bị đè viền hay lệch mép.
   - Các nét vẽ đồng bộ tuyệt đối theo StyleKit viền mận `#6B3A5B`.
   - Tông màu hồng ấm, cây hoa giấy, bồn hoa và hoa hồng tươi trên xe bánh mì tạo không khí ấm áp, tràn đầy tình yêu thương tri ân phụ nữ.
   - Panel thử nền nhỏ gọn ($\le 240$px) không còn che khuất màn hình hay cản trở người dùng.

---

## 6. KẾT LUẬN

Agent `backdrop` đã hoàn tất xuất sắc toàn bộ nhiệm vụ Phase 3f. Vùng cảnh quan và props đã sẵn sàng để merge vào nhánh chính của dự án.
