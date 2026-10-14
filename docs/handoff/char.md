# BÁO CÁO BÀN GIAO CHARACTER ART & POSE ENGINE — PHASE 3d (AGENT `char`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC ĐÃ HOÀN THÀNH

Toàn bộ các nhiệm vụ trong `docs/phases/3d-char.md` và quy định giao diện tại `docs/handoff/CONTRACTS.md` đã được thực thi trọn vẹn 100%, vượt qua toàn bộ 19/19 unit tests trong `test/world.test.ts` và đảm bảo toàn bộ 150 tests của dự án đều chạy trơn tru, không phát sinh bất kỳ lỗi lint nào.

Các tệp tin được cập nhật và hoàn thiện trong vùng sở hữu:
- `src/world/character-builder.ts`:
  - Quy tắc phân định giới tính chặt chẽ: Nữ 100% mặc váy có bloomers, Nam 100% mặc quần dài/shorts có boxer chấm bi đa sắc, Khác mặc quần/overall kèm mũ/khăn.
  - Tinh chỉnh hình học: Tóc nữ thu hẹp về 24px (không còn bờm sư tử), cổ nối đè sâu 5px với thân (không bao giờ hở khe cổ dù thân hay đầu xoay góc lớn).
  - Xuất hàm `renderPortrait(person, size)` trả về Pixi `Container` sticker/chân dung bo tròn sắc nét.
  - Xuất hàm `renderPortraitDataUrl(person, size)` sinh SVG Data URL vector hoàn hảo cho UI modal.
- `src/world/person-sprite.ts`:
  - Xuất kiểu `PoseType` (`'walk' | 'panicRun' | 'armsUp' | 'holdSkirt' | 'coverBoxers' | 'dangle' | 'flail'`) và cấu hình `PoseOptions`.
  - Cung cấp phương thức `sprite.setPose(pose, opts)` và hàm standalone `setPose(person, pose, opts)`.
  - Hiện thực Kinematics 2D kết hợp Lerp Blending mượt mà giữa các frame hoạt ảnh.
  - Bảo toàn nhịp đạp chân liên tục khi nhân vật ở trạng thái lơ lửng (`dangle`, `flail`).
  - Hỗ trợ avatar linh vật custom mascot (bò, mèo...): chuyển hóa tư thế thành các nhịp rung lắc, squash, stretch, nhún nhảy tương ứng.
  - Cơ chế Gag độc quyền: `detachPants()` chỉ tách quần và lộ boxer cho Nam; `applySkirtGag()` chỉ tốc váy và bung bloomers cho Nữ.
- `src/world/name-bubble.ts`:
  - Tích hợp trực tiếp với `captionsEnabled()` từ `src/core/quips`. Tự động ẩn bóng thoại khi tắt phụ đề vui nhộn hoặc khi chuỗi thoại rỗng.
- `src/ui/character-matrix-modal.ts`:
  - Thiết kế lại toàn diện giao diện Debug Ma trận Nhân vật.
  - Hỗ trợ xem trực quan toàn bộ 7 tư thế (Walk, Panic Run, Arms Up, Hold Skirt, Cover Boxers, Dangle, Flail) cùng trạng thái Gag (Boxers / Skirt Lift).
  - Tích hợp bộ lọc 5 chế độ: Tất cả, Nữ, Nam, Khác, Custom.
  - Gắn huy hiệu nhận diện rõ rệt trên từng ô: `[NỮ ♀]` (Hồng), `[NAM ♂]` (Xanh), `[KHÁC ⚧]` (Tím), `[CUSTOM 🐮]` (Vàng gold).
- `test/world.test.ts`:
  - Bổ sung và cập nhật 19 unit tests bao quát toàn bộ logic tạo hình, quy tắc giới tính, Pose API, Portrait Renderer, NameBubble captions, và kích thước tóc/cổ.

---

## 2. NGUYÊN NHÂN GỐC RỄ & CÁCH KHẮC PHỤC TRIỆT ĐỂ LỖI GIỚI TÍNH

### 2.1. Phân tích nguyên nhân lỗi trước Phase 3d
Trước đây, người dùng quan sát thấy nhân vật Nam và Nữ hiển thị giống hệt nhau hoặc nhân vật Nữ bị mất quần để lộ quần đùi chấm bi như Nam. Qua truy vết mã nguồn, chúng tôi xác định được 3 điểm lỗi gốc:
1. **Tỉ lệ sinh ngẫu nhiên đồ dưới trong `generateRandomVisualConfig`:**
   Mã nguồn cũ có đoạn:
   ```typescript
   if (gender === 'nu') bottomType = seedIndex % 3 === 0 ? 'pants' : 'skirt';
   ```
   Điều này khiến khoảng 33% nhân vật Nữ bị gán nhầm sang quần dài (`pants`), dẫn đến mất hoàn toàn nét đặc trưng của Nữ.
2. **Khởi tạo dữ liệu mẫu trong `character-matrix-modal.ts`:**
   Hàm sinh dữ liệu ma trận debug từng viết:
   ```typescript
   bottomType: count % 2 === 0 ? 'skirt' : 'pants'
   ```
   Làm cho 50% số ô Nữ trong ma trận kiểm thử mặc quần dài.
3. **Logic gỡ trang phục trong trạng thái Gag `boxers`:**
   Khi bấm chuyển trạng thái `boxers` trong modal debug, mã cũ thực hiện:
   ```typescript
   item.built.bottomsContainer.visible = false;
   ```
   Lệnh này ẩn đồng loạt trang phục dưới của TẤT CẢ các giới tính (kể cả váy của Nữ) và ép cả Nam lẫn Nữ thực hiện tư thế che quần đùi nam, tạo ra hiện tượng nữ mặc quần đùi chấm bi.

### 2.2. Khắc phục triệt để và Quy tắc cứng chuẩn hóa

| Đối tượng | Trang phục dưới | Đồ lót bên trong | Hành vi khi kích hoạt Gag trang phục | Phụ kiện đặc trưng |
| :--- | :--- | :--- | :--- | :--- |
| **NAM (`nam`)** | 100% Quần dài (`pants`) hoặc Quần lửng (`shorts`) | Quần đùi boxer chấm bi (Mỗi người có màu nền và màu chấm bi riêng biệt theo seed) | Quần ngoài tụt xuống/bay mất (`detachPants()`), lộ quần đùi boxer, chuyển sang tư thế `coverBoxers` (2 tay che phía trước, người hơi khom) | Cà vạt, kính râm, ba lô |
| **NỮ (`nu`)** | **100% Váy (`skirt`)**, tuyệt đối không mặc quần dài | Quần bảo hộ/bloomers trắng viền hồng | Váy bị gió tốc ngược lên trên (`applySkirtGag()`), để lộ bloomers bảo hộ; **TUYỆT ĐỐI KHÔNG MẤT VÁY**, không có boxer chấm bi; chuyển sang tư thế `holdSkirt` (2 tay ghì váy xuống) | Kẹp tóc, nơ, túi xách |
| **KHÁC (`khac`)** | 100% Quần yếm (`overall`) hoặc Quần dài (`pants`) | Quần lót trung tính đơn sắc | Không phản ứng với gag tụt quần (`detachPants` trả về `null`), trang phục nguyên vẹn | Mũ len (`cap`), hoodie, khăn quàng (`scarf`) |
| **CUSTOM (`custom`)** | Ảnh sticker linh vật / Mascot riêng | N/A | Không có bộ phận quần áo để tách rời; chuyển sang rung lắc (wobble/squash/stretch) | N/A (Viền sticker die-cut trắng 3px) |

---

## 3. CHI TIẾT CÁC HẠNG MỤC KỸ THUẬT

### 3.1. POSE API (`setPose`)
Hệ thống tư thế được chuẩn hóa thành API thống nhất cho cả Sprite người và Mascot:
```typescript
export type PoseType =
  | 'walk'        // Đi bộ nhịp nhàng
  | 'panicRun'    // Chạy hoảng loạn, 2 tay giật liên tục
  | 'armsUp'      // 2 tay giơ thẳng lên trời vẫy cuống cuồng
  | 'holdSkirt'   // 2 tay ghì chặt váy xuống đùi, thân hơi cúi
  | 'coverBoxers' // 2 tay bắt chéo che quần đùi, chân khép nép
  | 'dangle'      // Bị nhấc bổng/túm cổ, 2 chân đung đưa tìm điểm tựa
  | 'flail';      // Bị cuốn bay, tứ chi đạp loạn xạ trong không trung

export interface PoseOptions {
  blendDuration?: number; // Thời gian chuyển mượt (mặc định 0.15s)
  immediate?: boolean;     // Bỏ qua lerp, áp góc ngay tức thì
  mirror?: boolean;        // Lật góc các chi đối xứng
  panicLevel?: number;     // Biên độ dao động (0 - 2)
}
```

- **Kinematics & Blending:**
  Trong mỗi chu kỳ vẽ, `person-sprite.ts` tính toán góc mục tiêu (`targetRotations`) cho từng khớp xương (vai trái, vai phải, hông trái, hông phải, đầu, thân) dựa trên hàm thời gian $\sin(\omega t)$. Sau đó áp dụng phép nội suy mượt:
  $$\theta_{t} = \theta_{t-1} + (\theta_{\text{target}} - \theta_{t-1}) \cdot \min(1, \Delta t \cdot 18)$$
- **Dangling / Flailing Motion:**
  Khi nạn nhân bị hút lên tia sáng UFO, gắp bằng vuốt máy bay, hoặc cuốn trong vòi rồng, hai chân không bao giờ bị đơ cứng mà duy trì chu kỳ đạp chân liên tục với tần số cao ($\omega = 16\text{ rad/s}$), mang lại cảm giác sinh động và hoảng loạn tột độ.
- **Custom Mascot Adaptation:**
  Các ảnh sticker custom không có khớp xương tay chân được biến đổi thông qua ma trận biến dạng:
  - `panicRun`: Rung giật vị trí $X$ ($\pm 4\text{px}$) và nghiêng góc nhanh.
  - `armsUp` / `dangle`: Kéo giãn trục $Y$ ($1.15 \times$) và co trục $X$ ($0.9 \times$).
  - `coverBoxers` / `holdSkirt`: Ép dẹp squash trục $Y$ ($0.88 \times$) và bè trục $X$ ($1.1 \times$).
  - `flail`: Xoay đảo chiều liên tục $\pm 0.35\text{ rad}$ kết hợp co giãn cả 2 trục.

### 3.2. CÔNG CỤ VẼ CHÂN DUNG (`renderPortrait`)
Nhằm thay thế ô vuông vàng tạm bợ trên popup kết quả, module `character-builder.ts` cung cấp hai hàm kết xuất chân dung chính xác 100% đặc điểm của người chơi:
1. `renderPortrait(person: Person, size: number = 96): Container`:
   - Trả về một đối tượng Pixi `Container` chứa phần thân trên của nhân vật (đầu, mắt, miệng, kiểu tóc trước sau chuẩn màu, cổ áo, thân trên) hoặc sticker linh vật custom.
   - Được cắt tròn gọn gàng bằng `Graphics mask`, bao quanh bởi viền tròn mềm mại và đổ bóng nhẹ.
2. `renderPortraitDataUrl(person: Person, size: number = 96): string`:
   - Sinh ra chuỗi SVG Data URL (`data:image/svg+xml;utf8,...`) vector sắc nét.
   - Thích hợp để nhúng trực tiếp vào thẻ `<img src="...">` của HTML modal mà không tiêu tốn tài nguyên WebGL.

### 3.3. TINH CHỈNH TÓC NỮ VÀ KHẮC PHỤC KHE HỞ CỔ
- **Khắc phục tóc nữ phồng như bờm sư tử:**
  - Kiểu tóc dài xõa (`long-straight`): Chiều rộng khối tóc sau được thu gọn từ 38px xuống còn 24px (`roundRect(-12, -26, 24, 42, 8)`).
  - Tóc ngắn (`bob`): Chiều rộng 26px ôm sát vòng đầu.
  - Tóc hai chùm (`pigtails`): Búi tóc được đặt tại tọa độ sát mang tai, không chìa ngang quá đà.
  - Khử rung: Giảm chấn góc xoay của lớp tóc sau bằng $40\%$ góc quay của đầu (`headContainer.rotation * 0.4`), ngăn hiện tượng tóc bung ngược khi nhân vật nghiêng đầu.
- **Khắc phục khe hở cổ - thân:**
  - Kích thước cổ được vẽ mở rộng thành `roundRect(-5, -3, 10, 10, 3)`.
  - Gốc cổ ăn sâu 5px xuống bên dưới đỉnh thân (`torso.y = -4`).
  - Đảm bảo trong mọi góc cúi gập của tư thế hoảng loạn, không có bất kỳ khoảng trống trắng nào xuất hiện giữa cằm và cổ áo.

### 3.4. BẢNG DEBUG MA TRẬN NHÂN VẬT (`CharacterMatrixModal`)
- Modal debug tại `src/ui/character-matrix-modal.ts` được tổ chức lại với 8 thẻ trạng thái:
  - 7 Pose: `walk`, `panicRun`, `armsUp`, `holdSkirt`, `coverBoxers`, `dangle`, `flail`.
  - 1 Gag: `boxers` (trạng thái diễn hài trang phục).
- Hàng nút bộ lọc:
  - `Tất cả`: Xem toàn diện.
  - `Nữ (Váy 100%)`: Kiểm tra độ xòe của váy, bloomers và tư thế ghì váy.
  - `Nam (Quần/Shorts)`: Kiểm tra quần dài, quần đùi boxer đa sắc và tư thế che quần.
  - `Khác (Mũ/Yếm)`: Kiểm tra mũ beanie, hoodie, khăn quàng và quần yếm.
  - `Custom (Mascot)`: Kiểm tra hiệu ứng squash/stretch của bò, mèo và sticker tải lên.
- Mỗi ô hiển thị đầy đủ:
  - Tên nhân vật & Seed index.
  - Nhãn badge nổi bật: `[NỮ ♀]`, `[NAM ♂]`, `[KHÁC ⚧]`, `[CUSTOM 🐮]`.
  - Phụ đề mô tả kiểu trang phục dưới và kiểu tóc.

---

## 4. KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

### 4.1. Chạy bài test chuyên biệt `test/world.test.ts`
```bash
npx vitest run test/world.test.ts
```
**Kết quả:**
```
 ✓ test/world.test.ts (19 tests) 23ms
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NỮ luôn có bottomType là 'skirt' 100% trong random visual config
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NAM có bottomType là pants hoặc shorts, không có váy
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > KHÁC có trang phục trung tính kèm mũ/khăn len
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > Chỉ NAM mới bị detachPants và để lộ quần đùi chấm bi
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NỮ không bao giờ bị detachPants (trả về null), váy vẫn giữ nguyên
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > KHÁC và CUSTOM avatar không bao giờ bị mất quần khi gọi detachPants
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NỮ khi kích hoạt applySkirtGag thì váy tốc lên và để lộ bloomers bảo hộ
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > Mỗi nhân vật NAM có màu quần đùi boxer và chấm bi riêng biệt
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > gọi setPose với tất cả 7 pose hợp lệ mà không phát sinh ngoại lệ
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > hàm standalone setPose nhận diện đúng person và gọi sprite tương ứng
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > pose dangle và flail liên tục đạp chân (kick frequency > 0)
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > nhân vật custom mascot (bò, mèo...) có biến thể rung lắc tương ứng trong các pose
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > resetPose đưa các khớp xương và cờ gag về trạng thái cân bằng ban đầu
   ✓ Phase 3d renderPortrait API > renderPortrait trả về Container hợp lệ với đúng kích thước yêu cầu
   ✓ Phase 3d renderPortrait API > renderPortrait xử lý chính xác nhân vật custom avatar / preset
   ✓ Phase 3d renderPortrait API > renderPortraitDataUrl xuất ra SVG Data URL hợp lệ
   ✓ Phase 3d NameBubble captions integration > NameBubble ẩn khi captions bị tắt hoặc text rỗng
   ✓ Phase 3c Presets & Layout Compatibility > tạo nhân vật từ cấu hình ngẫu nhiên không có khe hở cổ và tóc không bị phình to
   ✓ Phase 3c Presets & Layout Compatibility > tạo nhân vật custom avatar với viền sticker die-cut

 Test Files  1 passed (1)
      Tests  19 passed (19)
   Duration  1.08s
```

### 4.2. Chạy toàn bộ test suite của dự án
```bash
npm run test:run
```
**Kết quả:**
- **16/16 test files PASSED**.
- **150/150 tests PASSED 100%**.

### 4.3. Kiểm tra mã nguồn (ESLint)
```bash
npx eslint src/world/character-builder.ts src/world/person-sprite.ts src/world/name-bubble.ts src/ui/character-matrix-modal.ts test/world.test.ts
```
**Kết quả:** 0 lỗi, 0 cảnh báo.

---

## 5. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT TIẾP THEO

1. **Gửi Agent `ui` (Popup kết quả `src/ui/result-modal.ts`):**
   - Đã có thể thay thế khung màu vàng trống bằng ảnh chân dung vector hoặc Pixi Container:
     ```typescript
     import { renderPortraitDataUrl } from '../world/character-builder';
     // Render ảnh đại diện vào thẻ img:
     const portraitUrl = renderPortraitDataUrl(person, 72);
     imgElement.src = portraitUrl;
     ```
2. **Gửi Agent `ufo`, `claw`, `tsunami`, `pelican`, `dog`:**
   - Khi nhấc nạn nhân lên không trung, hãy gọi:
     ```typescript
     sprite.setPose('flail', { panicLevel: 1.5 });
     // hoặc khi bị kẹp/túm:
     sprite.setPose('dangle');
     ```
   - Khi kích hoạt gag:
     - Nếu `person.gender === 'nam'`: gọi `sprite.detachPants()` và `sprite.setPose('coverBoxers')`.
     - Nếu `person.gender === 'nu'`: gọi `sprite.applySkirtGag()` và `sprite.setPose('holdSkirt')`.

---

## 6. KẾT LUẬN

Agent `char` đã hoàn thành 100% khối lượng công việc được giao tại Phase 3d. Nhánh `agent/char` sạch sẽ, sẵn sàng để tích hợp vào nhánh chính `master`.
