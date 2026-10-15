# BÁO CÁO BÀN GIAO NHÂN VẬT, TƯ THẾ & SINH VẬT — PHASE 3e (AGENT `char`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC HOÀN THÀNH

Toàn bộ các nhiệm vụ thuộc phạm vi **Character, Pose & Creatures** theo kế hoạch Phase 3e và hợp đồng `docs/handoff/CONTRACTS.md` đã được hoàn thành 100%, vượt qua tất cả các bài kiểm tra nghiêm ngặt:

1. **Tách biệt 2 ống quần nam & Khôi phục quần đùi chấm bi đa màu sắc**:
   - Quần nam (`pants`, `shorts`) được tách thành 2 ống chân độc lập (`leftPantLeg`, `rightPantLeg`) cùng đường đũng cạp rõ ràng.
   - Khi đi bộ hoặc chạy, 2 ống quần xoay so le đồng bộ theo từng chân thật.
   - Khi tuột quần (`detachPants`), trả về chiếc quần bay gồm 2 ống chân tách rời và đường may đũng, để lộ quần đùi boxer chấm bi với màu token độc nhất lấy từ bảng `DESIGN.md` (không còn hiện tượng tất cả nam trùng 1 màu).

2. **Bảo vệ phái Nữ tuyệt đối**:
   - Nữ 100% trang bị váy (`skirt`), bên trong luôn có quần bí bo chun (`bloomers`) viền bèo.
   - Tuyệt đối không bao giờ mất váy hay lộ quần đùi nam khi gọi `detachPants()` (hàm trả về `null`, giữ nguyên váy `bottomsContainer.visible = true`).
   - Phản ứng váy bị gió thổi (`holdSkirt`): 1 tay trước đè váy trước (`z=70`), 1 tay sau đè váy sau (`z=20`), váy xòe dập dờn, chân đạp, má ửng hồng.

3. **Chuẩn hóa Z-order và Layering cánh tay (Front Arm & Back Arm)**:
   - Định nghĩa hằng số phân lớp `CHARACTER_Z_LAYERS` xuyên suốt:
     - `SHADOW: 0`, `BACK_HAIR: 10`, `BACK_ARM: 20`, `LEGS: 30`, `UNDERWEAR: 40`, `BOTTOMS: 50`, `TORSO: 60`, `FRONT_ARM: 70`, `HEAD: 80`, `ACCESSORY: 90`.
   - Mọi tư thế (`walk`, `panicRun`, `armsUp`, `holdSkirt`, `coverBoxers`, `dangle`, `flail`) đều thiết lập lớp rõ ràng: tay sau nằm dưới thân (`zIndex = 20`), tay trước nằm trên thân (`zIndex = 70`).
   - Cung cấp getter `frontArm` và `backArm` cùng hàm `setArmLayers(left, right)`.

4. **Xóa sổ triệt để lỗi "Hộp trắng bo góc" — Creature Factory thuần Vector cho 7 loài thú**:
   - Khắc phục tận gốc nguyên nhân PixiJS v8 không đồng bộ texture rỗng của SVG data URLs khiến kích thước sprite bị `NaN` và để lại hộp trắng dự phòng 72x72.
   - Xây dựng nhà máy vector `buildCreature(kind, variant)` độc lập cho 7 loài:
     `'cow'` (Bò sữa), `'chicken'` (Gà mào đỏ), `'duck'` (Vịt vàng ngố), `'cat'` (Mèo mướp), `'rabbit'` (Thỏ tai dài), `'bear'` (Gấu múp míp), `'dog'` (Cún con).
   - Tách rời các bộ phận: Thân, đầu, các chân (2 hoặc 4 chân), đuôi / cánh, bóng đổ hoạt hình, viền mận đậm `#6B3A5B`.
   - Hỗ trợ đầy đủ `playWalk(delta)`, `playFlail(delta)`, `applyEffect(effect, opts)`, `setPose(pose, opts)`.
   - Đối với ảnh upload người dùng: Bổ sung cơ chế đo kích thước an toàn `source.once('update')` và viền die-cut sticker 2.5px.

5. **Hoàn thiện hệ thống tư thế Pose API & Pose Dangle**:
   - `dangle`: Treo lơ lửng tại điểm gáy/cổ áo `getCollarPosition()` tại `(0, -6)`, tứ chi buông thõng đung đưa dạng con lắc mềm (`limp pendulum`), dừng chuyển động bước đi mặt đất (`dangleHaltWalk = true`).
   - `coverBoxers`: Nam lấy tay trước che hạ bộ, tay sau che hông/mông, người hơi khom ngượng ngùng, má hồng và mồ hôi hột.
   - `holdSkirt`: Nữ giữ váy phấp phới, tay trước tay sau ép chặt tà váy.
   - `panicRun`, `armsUp`, `flail`, `walk`: Diễn hoạt mượt mà với góc xoay chuẩn hóa.

6. **Phòng trưng bày tư thế (Pose Gallery Modal)**:
   - Module `PoseGalleryModal` độc lập hiển thị toàn bộ 7 tư thế của 3 giới tính và 7 loài thú trên canvas Pixi tương tác.
   - Bộ lọc theo giới tính/loài, bộ lọc tư thế, nút Play/Pause, thanh Zoom, gắn sẵn `window.__openPoseGallery()`.

---

## 2. PHÂN VÙNG SỞ HỮU VÀ DANH MỤC TỆP TIN

Tất cả các thay đổi được thực hiện nghiêm ngặt trong phân vùng sở hữu được chỉ định:

```
src/world/character/
├── creature.ts              # Creature Factory: Vector graphics cho 7 loài thú, Actor interface, walk & flail
├── pose-gallery.ts          # Debug tool: PoseGalleryModal hiển thị 7 poses x 3 genders x 7 creatures
└── index.ts                 # Re-export creature & pose-gallery

src/world/character-builder.ts  # CHARACTER_Z_LAYERS, 2 ống quần nam, quần đùi chấm bi, die-cut avatar, buildCreature delegation
src/world/person-sprite.ts      # Actor implementation, arm layering, dangle pose & grip points, detachPants & skirt gag
test/world.test.ts              # 8 bài kiểm tra Phase 3e chuyên sâu (34/34 tests passed)
docs/handoff/char.md            # Báo cáo bàn giao này
```

---

## 3. CHI TIẾT KỸ THUẬT VÀ CÁC QUY TẮC CỐT LÕI

### 3.1. Phân Tách 2 Ống Quần Nam & Đũng Cạp Hoạt Hình
Trước đây, quần nam là một khối chữ nhật tĩnh liền khối che toàn bộ phần chân dưới.
Hiện tại:
- `bottomsContainer` chứa:
  - Một miếng cạp đũng trên (`pelvis`) bo tròn nhẹ với đường may đũng xẻ giữa (`moveTo(0, 2).lineTo(0, 9)`).
  - Hai container con độc lập: `leftPantLeg` và `rightPantLeg`.
- Trong `PersonSprite.update(delta)`:
  ```ts
  if (this.built.leftPantLeg) {
    this.built.leftPantLeg.rotation = this.curLeftLegRot;
  }
  if (this.built.rightPantLeg) {
    this.built.rightPantLeg.rotation = this.curRightLegRot;
  }
  ```
- Khi nhân vật bước đi hoặc chạy, 2 ống quần xoay so le mượt mà cùng với cẳng chân, tạo cảm giác vải quần hoạt hình cử động tự nhiên.

### 3.2. Quần Đùi Chấm Bi Đa Màu Sắc (Regression Fixed)
- Khi gọi `detachPants()`:
  - Kiểm tra điều kiện nghiêm ngặt: `config.gender === 'nam'` và `!isCustomAvatar`. Nữ và Khác không bao giờ bị tuột.
  - Ẩn toàn bộ `bottomsContainer.visible = false` (ẩn cả 2 ống quần và cạp đũng cùng lúc).
  - Lựa chọn màu chấm bi từ bảng màu `DESIGN.md` dựa theo `seed` của từng nhân vật:
    `WORLD_COLORS.accentPink`, `mint`, `butter`, `lavender`, `coralHover`, `accentLotus`, `dangerSoft`, `textSubtle`.
  - Vẽ lại đồ họa `underwearContainer` với 5 chấm bi màu token phân bố đều quanh cạp và ống.
  - Lưu mã màu vào `sprite.boxerDotColor` để tiện cho việc kiểm tra và hiển thị.
  - Trả về `flyingPants`: Container chứa chiếc quần bay có cạp đũng và 2 ống quần tách rời đang bay lên theo gió.

### 3.3. Layering Cánh Tay Trước (Front) & Cánh Tay Sau (Back)
- Hệ thống Z-index:
  - Thân áo (`torso`): `zIndex = 60`
  - Cánh tay sau (`backArm`): `zIndex = 20` (nằm khuất sau thân áo)
  - Cánh tay trước (`frontArm`): `zIndex = 70` (nằm đè lên trước thân áo)
- `BuiltCharacter` cung cấp phương thức `setArmLayers(left, right)`:
  - Cho phép tráo đổi lớp linh hoạt giữa tay trái và tay phải khi nhân vật đổi hướng nhìn hoặc thay đổi tư thế.
  - Cung cấp getter động `frontArm` và `backArm` luôn trỏ đúng cánh tay đang ở lớp trước / sau.
- Quy định cho các pose:
  - `walk` / `panicRun` / `dangle` / `flail`: Tay trái ở sau (`z=20`), tay phải ở trước (`z=70`).
  - `holdSkirt`: Tay trước (phải, `z=70`) đặt đè lên mặt trước của váy; tay sau (trái, `z=20`) đặt ghì vào hông / sau váy.
  - `coverBoxers`: Tay trước (phải, `z=70`) đặt che hạ bộ phía trước; tay sau (trái, `z=20`) che hông phía sau.

### 3.4. Dập Tắt Lỗi Hộp Trắng — Vector Factory Cho 7 Loài Thú
- **Nguyên nhân gốc rễ**: Khi sử dụng SVG data URL cho các preset thú (`preset:chicken`, `preset:dog`...), `Texture.from(avatarUrl)` trong môi trường tải động của PixiJS v8 chưa kịp nạp xong pixel buffer, dẫn đến `texture.orig.width = 0`. Lệnh gán `avatarSprite.width = 62` tính toán tỉ lệ `scale = 62 / 0 = Infinity` (hoặc `NaN`), làm biến mất hình con thú và chỉ trơ lại hình chữ nhật màu trắng bo góc 72x72 của `stickerBacking`.
- **Khắc phục**:
  1. Trong `buildCharacter(config, avatarUrl)`: Nhận diện preset con thú thông qua `getCreatureKind(avatarUrl)`. Nếu là thú preset, chuyển hướng trực tiếp sang hàm tạo vector `buildCreature(kind, variant)`.
  2. Bổ sung SVG vector chuẩn và các loài thú mới (`chicken`, `dog`, `duck`, `bear`, `rabbit`, `cat`, `cow`) vào danh mục `PRESET_CHARACTERS`.
  3. Trong `buildCreature`: Vẽ 100% bằng đối tượng `Graphics` hình học của PixiJS:
     - Không sử dụng file ảnh ngoài, không bị trễ nạp texture, tức thời đạt $60$ FPS.
     - Nét viền mận tím `#6B3A5B` dày $2.5\text{px}$ nhất quán phong cách Kawaii Anime.
     - Phân tách các cụm: `bodyContainer`, `headContainer`, `legs` (mảng 2 hoặc 4 chân), `tailContainer`, `wings` (2 cánh trước/sau), `shadow`.
     - Chuyển động bước đi (`playWalk`): Chân bước đong đưa, đầu gật gù, cánh/đuôi vẫy nhịp nhàng.
     - Chuyển động vùng vẫy khi bị nhấc bổng (`playFlail`): Chân đạp loạn xạ, thân nghiêng co dãn, cánh vỗ lia lịa, đuôi lắc tít mù.
  4. Đối với ảnh sticker người dùng tự tải lên: Bổ sung cơ chế bảo vệ kích thước `source.once('update', ...)` để tính toán tỉ lệ an toàn và viền die-cut sticker mận tím sắc nét.

### 3.5. Tư Thế Dangle & Điểm Tóm Cổ Áo / Gáy
- Cung cấp 2 hàm tính toán điểm tóm trên `PersonSprite`:
  - `getCollarPosition()`: Trả về vị trí cổ áo/gáy tại `(this.x, this.y - 6)`.
  - `getGripPoint(part?: 'collar' | 'waist' | 'head')`: Cho phép các chế độ bắt chọn vị trí gắp phù hợp (ví dụ: máy gắp kẹp đầu hoặc kẹp eo; bồ nông ngậm cổ áo).
- Khi ở pose `dangle`:
  - `dangleHaltWalk = true`: Vô hiệu hóa bước đi tịnh tiến trên mặt đất.
  - Tứ chi buông thõng đung đưa nhẹ nhàng theo chu kỳ con lắc tự do (`limp pendulum`).

---

## 4. BẢNG TỔNG HỢP 7 TƯ THẾ (POSE SYSTEM)

| Tư thế (`PoseType`) | Phân lớp cánh tay | Chuyển động thân & đầu | Phản ứng đặc thù |
| :--- | :--- | :--- | :--- |
| **`walk`** | Trái sau (`z=20`), Phải trước (`z=70`) | Thân nhấp nhô $2\text{px}$, đầu nghiêng nhẹ | Bước đi tuần hoàn theo nhịp cá tính. |
| **`panicRun`** | Trái sau (`z=20`), Phải trước (`z=70`) | Thân chồm về phía trước, nhấp nhô $5.8\text{px}$ | Chạy nhanh gấp $2.8\times$, chân sải rộng $1.1\text{rad}$. |
| **`armsUp`** | Trái sau (`z=20`), Phải trước (`z=70`) | Đầu ngửa nhìn trời (`-0.38\text{rad}`) | Hai tay giơ cao đón nhận chùm tia UFO / hào quang. |
| **`holdSkirt`** | Phải trước đè váy (`z=70`), Trái sau ghì hông (`z=20`) | Thân e thẹn, chân đạp | Dành riêng cho Nữ: Váy xòe phấp phới, má hồng e thẹn. |
| **`coverBoxers`** | Phải trước che hạ bộ (`z=70`), Trái sau che mông (`z=20`) | Thân hơi khom cúi gập | Dành riêng cho Nam: Lộ quần đùi chấm bi, má hồng, mồ hôi. |
| **`dangle`** | Trái sau (`z=20`), Phải trước (`z=70`) | Bị treo tại gáy `(0, -6)` | Tay chân buông thõng, ngừng bước đi trên mặt đất. |
| **`flail`** | Trái sau (`z=20`), Phải trước (`z=70`) | Thân nghiêng ngả, co dãn | Tay chân đạp loạn xạ trên không trung khi bị cuốn bay. |

---

## 5. KẾT QUẢ KIỂM THỬ & TIÊU CHUẨN NGHIỆM THU

### 5.1. Unit & Integration Tests (`test/world.test.ts`)
Đã thực thi toàn bộ test suite bao gồm 8 bài test mới cho Phase 3e:
- `QUY TẮC CỨNG 1`: Quần nam tách biệt 2 ống chân độc lập (`leftPantLeg`, `rightPantLeg`) và đường đũng cạp rõ ràng $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 2`: Quần đùi chấm bi đa màu sắc không trùng lặp giữa các nam trong cùng lượt (regression test) $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 3`: Nữ TUYỆT ĐỐI KHÔNG BAO GIỜ bị mất quần hoặc lộ quần đùi nam $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 4`: Layering cánh tay trước (`frontArm`, `z=70`) và cánh tay sau (`backArm`, `z=20`) tường minh cho mọi pose $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 5`: Pose dangle treo cổ áo / gáy tại `(0, -6)`, tay chân buông thõng, ngừng bước đi $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 6`: Creature Factory `buildCreature` hỗ trợ đầy đủ 7 loài thú với đồ họa vector thuần túy $\rightarrow$ **PASS**.
- `QUY TẮC CỨNG 7`: Tuyệt đối dứt điểm lỗi hộp bo tròn trắng bằng `buildCreature` cho các preset thú $\rightarrow$ **PASS**.
- `Pose Gallery`: Khởi tạo và hỗ trợ xem toàn bộ 7 pose + 7 loài thú $\rightarrow$ **PASS**.

**Tổng kết**:
```
✓ test/world.test.ts (34 tests passed) (100% GREEN)
```

### 5.2. Typecheck (`npx tsc --noEmit`)
```
Code: 0 errors
Stdout: clean
Stderr: clean
```

---

## 6. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT TIẾP THEO

### Dành cho Agent `modes` (UFO, Pelican, Claw, Tsunami, Aura Dog):
1. **Gắp nhân vật bằng mỏ hoặc càng gắp**:
   - Sử dụng `sprite.getGripPoint('collar')` để lấy tọa độ điểm gáy/cổ áo khi treo lơ lửng.
   - Gọi `sprite.setPose('dangle')` khi nhấc nhân vật lên.
   - Gọi `sprite.setPose('flail')` khi nhân vật bị cuốn vào vùng lốc xoáy hoặc chùm tia năng lượng.
2. **Kích hoạt Gag tuột quần (Nam) và giữ váy (Nữ)**:
   - Với nam: `const flyingPants = sprite.detachPants()` $\rightarrow$ Thêm `flyingPants` vào container của mode để diễn hoạt chiếc quần bay đi.
   - Với nữ: `sprite.setPose('holdSkirt')` hoặc `sprite.applySkirtGag('wind', 1.0)`.
3. **Thao tác với sinh vật / Mascot**:
   - Nhân vật thú cưng tự động có `sprite.built.creature`. Mode có thể gọi thẳng `sprite.built.creature.applyEffect('lift')`, `playFlail(delta)`.

### Dành cho Agent `ui` / Debug:
- Mở Pose Gallery bất kỳ lúc nào trên console bằng lệnh:
  ```js
  window.__openPoseGallery();
  ```
  hoặc import `poseGallery` từ `src/world/character`:
  ```ts
  import { poseGallery } from './world/character';
  poseGallery.open();
  ```
