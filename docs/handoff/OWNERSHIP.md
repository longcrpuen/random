# BẢNG PHÂN CHIA VÙNG SỞ HỮU MÃ NGUỒN — PHASE 3f
*Dự án: "Ai Bị Hút?" — Phase 3f: Đồng bộ ngôn ngữ thiết kế, làm to nhân vật trình chiếu, sân khấu & camera, sửa chế độ trình chiếu, thanh điều khiển, UFO và các mode*

---

## 1. NGUYÊN TẮC CỐT LÕI
1. **Mỗi agent làm việc trên một nhánh git riêng** và **CHỈ ĐƯỢC PHÉP** chỉnh sửa các file thuộc vùng sở hữu được phân công.
2. **Ủy quyền tạm thời vùng `src/core/*`:** Quyền sửa các file trong `src/core/*` được **ỦY QUYỀN TẠM cho agent `logic`** trong Phase 3f. Các agent khác nếu cần thay đổi giao diện hoặc cấu hình dùng chung phải đề xuất vào `docs/handoff/<tên-agent>.md`.
3. **Tuân thủ tuyệt đối Hợp đồng chung:** Mọi agent phải đọc và tuân thủ chặt chẽ `docs/handoff/CONTRACTS.md` (Sân khấu `stage.bounds`, Camera focus, Cấu hình mới, Chốt chặn an toàn `modeBudget` & `abort`, Pose khóa, StyleKit `#6B3A5B`, Creature & Cow Pilot).
4. **Quy tắc mode diễn hoạt:** Giữ nguyên interface `PickMode` và quy tắc bất biến: **"Mode chỉ diễn animation cho danh sách chosen đã chốt"**.
5. **Quy trình 7 bước bắt buộc trước khi nộp bài:**
   - `npm run build`: Type-check & build production 0 lỗi.
   - `npm run lint`: Không phát sinh lỗi lint mới.
   - `npx vitest run`: 100% tests liên quan đều PASS.
   - Kiểm tra console: 0 lỗi runtime, FPS $\ge 55-60$.
   - Tự phê bình theo `impeccable` và `design-taste-frontend`.
   - Ghi báo cáo bàn giao vào `docs/handoff/<tên-agent>.md`.

---

## 2. BẢNG PHÂN CHIA VÙNG SỞ HỮU THEO TỪNG ĐỢT

### ĐỢT 1: Nền tảng Sân khấu, Nhân vật, Sinh vật, Diễn viên, Logic & Giao diện (Song song 7 agent)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3f |
| :--- | :--- | :--- | :--- |
| **`logic`** | `agent/logic` | • `src/core/*`<br>• `test/core.test.ts`<br>• `test/rng.test.ts`<br>• `docs/handoff/logic.md` | • Cấu hình mới: `actorScale` ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7), `clawSpeed` ('cham' 0.6 mặc định, 'vua' 0.85, 'nhanh' 1.1), `cameraFocus` (bật mặc định).<br>• Chốt chặn an toàn: `engine.modeBudget(N)` tính toán ngân sách thời gian theo N, `choreo.step(name, {maxMs, onTimeout})` chống treo bước, `PickMode.abort(reason)` tùy chọn.<br>• Giữ vững timeScale duy nhất và zero memory leak. |
| **`stage`** | `agent/stage` | • `src/world/stage.ts`<br>• `src/world/camera.ts`<br>• `test/stage.test.ts`<br>• `docs/handoff/stage.md` | • Sân khấu logic 1920x1080.<br>• Cung cấp `stage.bounds` (vùng biên an toàn cho mọi diễn viên và mode bay lượn trên mọi tỷ lệ màn hình 16:9, 21:9, 32:9, 1366x768, 390x844).<br>• `stage.clamp(point)` kẹp an toàn tọa độ.<br>• `camera.focus(actors, {zoom, duration})` và `camera.reset()`.<br>• `stage.enterPresentation()` / `stage.exitPresentation()`. |
| **`char`** | `agent/char` | • `src/world/character/*` *(trừ creature/pilot)*<br>• `src/world/character-builder.ts`<br>• `src/world/person-sprite.ts`<br>• `docs/handoff/char.md` | • Phóng to nhân vật theo `config.actorScale` (1.0 / 1.35 / 1.7), đảm bảo chân đứng vững, footY chuẩn, không lún đất.<br>• Tích hợp StyleKit: Sử dụng `StyleKit.strokeFor` và `StyleKit.drawOutlined` (viền mận `#6B3A5B`, bo tròn, nét trong = 60% nét ngoài).<br>• Khóa pose: `setPose(person, pose, {lock: true})` giữ pose không bị walk cycle hay steering ghi đè cho tới khi `clearPose()`.<br>• Nâng tầm thẩm mỹ chibi nữ cute tri ân phụ nữ. |
| **`creatures`** | `agent/creatures` | • `src/world/character/creature.ts`<br>• `src/world/character/pilot.ts`<br>• `test/creature.test.ts`<br>• `docs/handoff/creatures.md` | • Tái cấu trúc `buildCreature(kind, variant)` vẽ thuần vector qua StyleKit cho 7 loài.<br>• Xây dựng `buildCowPilot()`: Chú bò phi công đội mũ phi hành gia / kính bảo hộ cute ngồi lái đĩa bay UFO, cần gạt xoay theo hướng bay.<br>• Mở rộng để thú cưng nhận câu thoại qua `speech.say(actorId, ...)` khi bật captions. |
| **`world`** | `agent/world` | • `src/world/crowd/*`<br>• `src/world/actors/*`<br>• `src/world/speech/*`<br>• `src/world/crowd.ts`<br>• `src/world/scene.ts` *(phần crowd & actors)*<br>• `docs/handoff/world.md` | • Rải đều đám đông theo `stage.bounds` và `stage.clamp`: Không ai lọt ra ngoài mép màn hình.<br>• Điều chỉnh khoảng cách né tránh và bán kính va chạm bong bóng theo `actorScale`.<br>• Mở rộng `speech.say` nhận mọi `actorId` (người, NPC, thú). |
| **`backdrop`** | `agent/backdrop` | • `src/world/scene/backdrop/*`<br>• `src/world/neu-backdrop.ts`<br>• `src/world/props.ts`<br>• `src/world/scene.ts` *(phần background)*<br>• `docs/handoff/backdrop.md` | • Tích hợp StyleKit cho toàn bộ công trình NEU và props (viền mận `#6B3A5B`).<br>• Mở rộng liên tục nền cho các tỷ lệ màn hình siêu rộng (21:9, 32:9) và các mức zoom 50%, 67%, 125%, chế độ Trình Chiếu: Tuyệt đối không hở khoảng trắng, không thiếu mảng nền.<br>• Gam màu tươi sáng, tone hồng phấn / kem ấm tri ân phụ nữ. |
| **`ui`** | `agent/ui` | • `src/ui/*`<br>• `src/ui/index.css`<br>• `test/ui.test.ts`<br>• `docs/handoff/ui.md` | • Thêm điều khiển Cài đặt: `actorScale` (Vừa 1.0 / Lớn 1.35 mặc định / Rất lớn 1.7), `clawSpeed` (Chậm 0.6 mặc định / Vừa 0.85 / Nhanh 1.1), `cameraFocus` (bật/tắt).<br>• Nâng cấp Chế độ Trình chiếu (phím `P` / `F11`): Popup kết quả tự co giãn, chữ to rõ ràng ($\ge 32\text{px}$ ở 1080p), tên dài 1-40 ký tự không bị cắt, hiển thị trọn vẹn $N = 1..20$ người trúng.<br>• Bổ sung trang / tab "Kiểm tra phong cách" (Style Inspector). |

*Thứ tự Merge Đợt 1:* `logic` $\longrightarrow$ `stage` $\longrightarrow$ `char` $\longrightarrow$ `creatures` $\longrightarrow$ `world` $\longrightarrow$ `backdrop` $\longrightarrow$ `ui`.

---

### ĐỢT 2: Hoàn thiện 5 Mode Hoạt Cảnh (Song song 5 agent, sau khi duyệt Đợt 1)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3f |
| :--- | :--- | :--- | :--- |
| **`ufo`** | `agent/ufo` | • `src/modes/ufo/*`<br>• `test/ufo.test.ts`<br>• `docs/handoff/ufo.md` | • Gắn chú bò phi công `buildCowPilot()` ngồi trong buồng lái vòm kính trong suốt, lắc lư cần gạt.<br>• Quỹ đạo bay và vị trí đĩa bay tuân thủ nghiêm ngặt `stage.bounds`.<br>• Gọi `camera.focus` zoom cận cảnh chùm tia hút khi bốc người.<br>• Hút người mượt mà thích ứng với kích thước nhân vật phóng to `actorScale`. |
| **`pelican`** | `agent/pelican` | • `src/modes/pelican/*`<br>• `test/pelican.test.ts`<br>• `docs/handoff/pelican.md` | • Đường bay sà xuống và bay lên tuân thủ `stage.bounds`.<br>• Camera focus khi bồ nông bay vào giữa vươn cổ và phun người.<br>• Nhả người to rõ ràng, hiệu ứng squash & bounce và vòng sao choáng váng thích ứng `actorScale`. |
| **`claw`** | `agent/claw` | • `src/modes/claw/*`<br>• `test/claw.test.ts`<br>• `docs/handoff/claw.md` | • Tốc độ di chuyển và thả càng theo cấu hình `clawSpeed` (Chậm 0.6 mặc định / Vừa 0.85 / Nhanh 1.1).<br>• Độ mở và kích thước càng gắp thích ứng hoàn hảo với nhân vật phóng to `actorScale`.<br>• Camera focus theo dõi càng khi gắp người trúng. |
| **`tsunami`** | `agent/tsunami` | • `src/modes/tsunami/*`<br>• `test/tsunami.test.ts`<br>• `docs/handoff/tsunami.md` | • 4 lớp nước dâng bao phủ toàn bộ chiều rộng màn hình theo `stage.bounds` ở mọi tỷ lệ (16:9, 21:9, 32:9).<br>• Quả bong bóng khí thích ứng kích thước nhân vật lớn `actorScale`, không bị chật chội.<br>• Camera focus vào nhóm bong bóng nổi lên giữa màn hình khi nổ công bố. |
| **`dog`** | `agent/dog` | • `src/modes/aura-dog/*`<br>• `test/aura-dog.test.ts`<br>• `docs/handoff/dog.md` | • Vị trí xuất hiện và di chuyển của Cụ Chó nằm trong `stage.bounds`.<br>• Kích thước giỏ tre sau lưng và thòng lọng co giãn tương ứng với `actorScale`.<br>• Camera focus khi Cụ chỉ gậy và quăng thòng lọng.<br>• Chú cún nhỏ đi theo phát ngôn câu thoại hài hước qua `speech.say`. |

---

### ĐỢT 3: Kiểm Định Độc Lập Toàn Diện (Chạy tuần tự sau khi merge Đợt 2)

| Agent | Thứ tự | Thư mục & Tệp tin sở hữu | Trách nhiệm chính |
| :--- | :---: | :--- | :--- |
| **`review`** | 1 | **Chỉ đọc (Không sửa code)**<br>• `docs/review/3f.md` | • Kiểm tra bản production ở các độ phân giải: 1920x1080, 2560x1080, 3440x1440, 1366x768, 1280x720, 390x844, zoom 50%, 67%, 125%.<br>• Chế độ trình chiếu: phím P và F11, nền không thiếu mảng, không có diễn viên ngoài khung.<br>• Popup kết quả: N = 1..20, tên dài 1-40 ký tự không bị cắt, cỡ chữ $\ge 32\text{px}$ ở 1080p.<br>• Mọi đường kẻ nét tuân thủ StyleKit.<br>• Chạy `/impeccable critique + audit` và lập báo cáo `docs/review/3f.md`. |
