# BẢNG PHÂN CHIA VÙNG SỞ HỮU MÃ NGUỒN — PHASE 3d
*Dự án: "Ai Bị Hút?" — Phase 3d: Sửa lỗi chơi thử, thêm tính năng, đổi background trường NEU*

---

## 1. NGUYÊN TẮC CỐT LÕI
1. **Mỗi agent làm trên nhánh git riêng** và **CHỈ ĐƯỢC PHÉP** chỉnh sửa các file thuộc vùng sở hữu được phân công dưới đây.
2. **Ủy quyền tạm thời vùng `src/core/*`:** Trong Phase 3d, quyền sửa các file trong `src/core/*` được **ỦY QUYỀN TẠM cho agent `logic`**. Các agent khác nếu muốn thay đổi interface hoặc store phải đề xuất vào `docs/handoff/<tên-agent>.md`.
3. **Tuân thủ tuyệt đối Hợp đồng chung:** Mọi agent phải đọc và tuân thủ chặt chẽ `docs/handoff/CONTRACTS.md` (Person schema, Captions API, Pose API, Hatch Point, Event `round:start`/`round:end`, `ChoreoTimeline`, `Audio API`).
4. **Quy trình 7 bước bắt buộc:** Trước khi nộp bài để tích hợp:
   - `npm run build`: Type-check & build production 0 lỗi.
   - `npm run lint`: Không phát sinh lỗi lint / nợ kỹ thuật.
   - `npm test`: 100% tests liên quan đều PASS.
   - Mở app kiểm tra: Console 0 lỗi, FPS >= 55fps.
   - Ảnh/clip trước - sau.
   - Tự phê bình theo `impeccable` và `design-taste-frontend`.
   - Ghi báo cáo bàn giao vào `docs/handoff/<tên-agent>.md`.

---

## 2. BẢNG PHÂN CHIA VÙNG SỞ HỮU THEO TỪNG ĐỢT

### ĐỢT 1: Nền tảng Core, Nhân vật, Giao diện & Thế giới NEU (Chạy song song 5 agent)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3d |
| :--- | :--- | :--- | :--- |
| **`logic`** | `agent/logic` | • `src/core/*`<br>• `test/core.test.ts`<br>• `test/rng.test.ts` | • Trọng số `Person.weight >= 0` (hệ số 0 = không bao giờ bị bốc, > 0 = bốc theo trọng số).<br>• Chuẩn hóa giới tính `gender`: `'nam' \| 'nu' \| 'khac'`.<br>• Cung cấp các hàm `captionsEnabled()`, `getPanicLine()`, `getQuip()` trả `null` khi tắt thoại.<br>• Bổ sung event `round:end` vào `CoreEventMap`. |
| **`char`** | `agent/char` | • `src/world/character-builder.ts`<br>• `src/world/person-sprite.ts`<br>• `src/world/name-bubble.ts` | • Hiện thực **Pose API** đầy đủ: `setPose(person, pose, opts)` với các pose: `walk`, `panicRun`, `armsUp`, `holdSkirt`, `coverBoxers`, `dangle`, `flail`.<br>• Hàm `renderPortrait(person, size)` vẽ chân dung sắc nét cho thẻ kết quả.<br>• Cải thiện dáng giữ quần đùi/váy bảo hộ cute, tự nhiên. |
| **`world`** | `agent/world` | • `src/world/crowd.ts`<br>• `src/world/scene.ts` *(phần crowd & entities)* | • Phối hợp đám đông với Pose API (khi có báo động thì chuyển sang `panicRun` hoặc `armsUp`).<br>• Phân bổ Poisson-disk & scale theo trục Y mượt mà, z-ordering chuẩn đường chân `footY`.<br>• Hỗ trợ di chuyển né tránh chướng ngại vật trong khuôn viên trường. |
| **`backdrop`** | `agent/backdrop` | • `src/world/props.ts`<br>• `src/world/neu-backdrop.ts`<br>• `src/world/scene.ts` *(phần background layers)* | • **Đổi background theo Trường Đại học Kinh tế Quốc dân (NEU):** Tòa nhà Thế kỷ A2 vòm cong, Nhà văn hóa NEU, khuôn viên trường học, cây bàng/cây phượng, ghế đá, cổng trường / biển hiệu NEU.<br>• Bám sát ảnh tư liệu thực tế tại `assets/reference/neu/`. |
| **`ui`** | `agent/ui` | • `src/ui/*`<br>• `src/ui/index.css` | • Lắng nghe `round:start` để tự động thu gọn/ẩn thanh điều khiển (tránh che cảnh); `round:end` hiện lại.<br>• Sửa lỗi ngắt dòng nút "Tiếp tục Space" (`white-space: nowrap;`).<br>• Bổ sung toggle bật/tắt câu thoại trong SettingsModal.<br>• Sửa lỗi lặp chuỗi `(30 người) (30 người)` trong list dropdown.<br>• Thay thế emoji thành SVG icon vector hoặc nhãn sạch theo chuẩn Anti-Slop. |

*Thứ tự Merge Đợt 1:* `logic` $\longrightarrow$ `char` $\longrightarrow$ `world` $\longrightarrow$ `backdrop` $\longrightarrow$ `ui`.

---

### ĐỢT 2: Hoàn thiện 4 Mode Hoạt Cảnh (Chạy song song 4 agent, sau khi duyệt Đợt 1)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3d |
| :--- | :--- | :--- | :--- |
| **`ufo`** | `agent/ufo` | • `src/modes/ufo/*`<br>• `test/ufo.test.ts` | • Cung cấp `ufo.hatchPoint()` trả tọa độ cửa hút ở bụng đĩa bay.<br>• Dùng Pose API (`armsUp`, `dangle`, `flail`, `holdSkirt`/`coverBoxers`) khi hút người.<br>• Gọi câu thoại qua `getPanicLine()` (chỉ hiện khi bật thoại). |
| **`tsunami`** | `agent/tsunami` | • `src/modes/tsunami/*`<br>• `test/tsunami.test.ts` | • **Được phép làm lại từ đầu:** Cơn sóng thần ngập sân trường NEU hoành tráng, bong bóng ôm trọn người trúng, highlight đè lên người, nổ đồng bộ `bubble_pop`.<br>• Pose `flail` hoặc `dangle` khi lơ lửng trong nước. |
| **`pelican`** | `agent/pelican` | • `src/modes/pelican/*`<br>• `test/pelican.test.ts` | • **Được phép vẽ lại hình bồ nông từ đầu:** Chim bồ nông khổng lồ siêu cute, bọc mỏ xúc người, hạ cánh nảy tưng, há mỏ nhả người trúng.<br>• Dùng Pose API cho người bị xúc vào mỏ. |
| **`dog`** | `agent/dog` | • `src/modes/aura-dog/*`<br>• `test/aura-dog.test.ts` | • Cụ Chó nón lá gậy trúc, vầng hào quang rực rỡ; bao tải sau lưng (layer 0); động tác vung gậy túm cổ áo (dùng pose `dangle`/`holdSkirt`), bỏ vào bao tải, kéo dây rút đồng bộ. |

---

### ĐỢT 3: Tối ưu hóa Toàn Diện & Đánh Giá Độc Lập (Chạy tuần tự)

| Agent | Thứ tự | Thư mục & Tệp tin sở hữu | Trách nhiệm chính |
| :--- | :---: | :--- | :--- |
| **`perf`** | 1 | **Toàn bộ codebase** (`src/*`) | • Tối ưu hóa hiệu năng PixiJS (cacheAsBitmap, hạn chế re-render Graphics tĩnh).<br>• Đảm bảo 60 FPS mượt mà trên mọi độ phân giải (1080p, 720p, mobile 390x844). |
| **`review`** | 2 | **Chỉ đọc** (`docs/review/5.md`) | • Chạy bộ test chéo 30 lượt liên tiếp, kiểm tra mọi kích thước màn hình & zoom 125%, lập báo cáo độc lập. |
