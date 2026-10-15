# BẢNG PHÂN CHIA VÙNG SỞ HỮU MÃ NGUỒN — PHASE 3e
*Dự án: "Ai Bị Hút?" — Phase 3e: Sửa lỗi + Đồng bộ đồ họa + Hiệu ứng nền + Tối ưu FPS*

---

## 1. NGUYÊN TẮC CỐT LÕI
1. **Mỗi agent làm trên nhánh git riêng** và **CHỈ ĐƯỢC PHÉP** chỉnh sửa các file thuộc vùng sở hữu được phân công dưới đây.
2. **Ủy quyền tạm thời vùng `src/core/*`:** Trong Phase 3e, quyền sửa các file trong `src/core/*` được **ỦY QUYỀN TẠM cho agent `logic`**. Các agent khác nếu muốn thay đổi interface hoặc store phải đề xuất vào `docs/handoff/<tên-agent>.md`.
3. **Tuân thủ tuyệt đối Hợp đồng chung:** Mọi agent phải đọc và tuân thủ chặt chẽ `docs/handoff/CONTRACTS.md` (Actor Registry, Speech API, Backdrop Effects API, Config & Engine requestRound, Creature Factory, Choreo Timeline & Audio API).
4. **Quy tắc mode diễn hoạt:** Giữ nguyên interface `PickMode` và quy tắc bất biến: **"Mode chỉ diễn animation cho danh sách chosen đã chốt"**.
5. **Ngoại lệ làm lại:** Mode Sóng Thần (`tsunami`) được phép làm lại hoàn toàn theo ý tưởng "Nước trào từ dưới lên, toàn cảnh chìm dưới nước, đàn cá bơi, bong bóng khí ôm đúng người trúng".
6. **Quy trình 7 bước bắt buộc:** Trước khi nộp bài để tích hợp:
   - `npm run build`: Type-check & build production 0 lỗi.
   - `npm run lint`: Không phát sinh lỗi lint / nợ kỹ thuật.
   - `npx vitest run`: 100% tests liên quan đều PASS.
   - Mở app kiểm tra: Console 0 lỗi, FPS >= 55-60 FPS.
   - Ảnh/clip trước - sau.
   - Tự phê bình theo `impeccable` và `design-taste-frontend`.
   - Ghi báo cáo bàn giao vào `docs/handoff/<tên-agent>.md`.

---

## 2. BẢNG PHÂN CHIA VÙNG SỞ HỮU THEO TỪNG ĐỢT

### ĐỢT 1: Nền tảng Thế giới, Diễn viên, Core Logic, Backdrop & Giao diện (Chạy song song 5 agent)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3e |
| :--- | :--- | :--- | :--- |
| **`logic`** | `agent/logic` | • `src/core/*`<br>• `test/core.test.ts`<br>• `test/rng.test.ts`<br>• `docs/handoff/logic.md` | • `modeWeights: Record<modeId, number>` (0-10, 0 = không bao giờ xuất hiện khi "Bất ngờ", `NO_MODE_ENABLED` khi tất cả = 0).<br>• Cung cấp cổng duy nhất `engine.requestRound()`: tự đóng popup kết quả cũ, re-entrancy guard chống bấm trùng/chạy chồng, chốt chosen, chọn mode.<br>• Chuẩn hóa `choreo.timeScale = 1.0` (nguồn duy nhất), cung cấp `engine.metrics` theo dõi rò rỉ ticker/tween/listener.<br>• Xuất/nhập dữ liệu: Export toàn bộ danh sách + cài đặt + hệ số + ảnh base64 ra JSON và import an toàn. |
| **`char`** | `agent/char` | • `src/world/character/*`<br>• `src/world/character-builder.ts`<br>• `src/world/person-sprite.ts`<br>• `test/world.test.ts`<br>• `docs/handoff/char.md` | • Quần nam: tách 2 ống chân độc lập, có đường đũng rõ ràng, bước chân lệch tự nhiên. Khôi phục sịp chấm bi nhiều màu khi quần dài bay mất.<br>• Phân lớp tay: 1 tay trước thân, 1 tay sau thân với z-index đúng.<br>• Hoàn thiện bộ tư thế: `holdSkirt` (nữ ghì váy trước/sau), `coverBoxers` (nam che sịp chấm bi), `dangle` (túm cổ áo/gáy), `armsUp`, `panicRun`, `flail`.<br>• `buildCreature(kind, variant)` vẽ bằng code chuẩn style guide (bò, gà, vịt, mèo, thỏ, gấu, chó) cho cả preset nhân vật lẫn thú nền.<br>• Trang debug "Phòng trưng bày tư thế". |
| **`world`** | `agent/world` | • `src/world/actors/*`<br>• `src/world/crowd/*`<br>• `src/world/speech/*`<br>• `src/world/crowd.ts`<br>• `src/world/scene.ts` *(phần actors & crowd)*<br>• `docs/handoff/world.md` | • Đồng bộ diễn viên: xây dựng `world.actors` registry theo interface `Actor`. Mọi thực thể (người đặt tên, NPC, thú, props) đều đăng ký và phản ứng với `applyEffect` (`lift`, `wind`, `float`, `panic`, `freeze`, `highlight`, `shake`).<br>• NPC dùng `CharacterBuilder`, thú dùng `buildCreature` của agent char.<br>• `Speech API` có vòng đời: `speech.say(personId, text, {owner, ttl})`, tự xóa khi hết ttl hoặc khi round kết thúc / mode cleanup; chỉ hoạt động khi `captionsEnabled()`.<br>• Trang debug "Phòng trưng bày diễn viên". |
| **`backdrop`** | `agent/backdrop` | • `src/world/scene/backdrop/*`<br>• `src/world/props.ts`<br>• `src/world/neu-backdrop.ts`<br>• `src/world/scene.ts` *(phần background)*<br>• `docs/handoff/backdrop.md` | • Hiệu ứng nền: `backdrop.setEffect(name, {intensity, duration})`: `shake`, `dim`, `blackout`, `flicker`, `wind`, `tint`, `lightRays`, `glow`, `waterLevel`.<br>• Vật thể nền phản ứng: cờ/băng rôn bay, biển chớp, đèn cửa sổ A2, cây lay, xe buýt rung.<br>• Cache texture các lớp tĩnh, hỗ trợ phiên bản nhẹ cho reducedEffects.<br>• Trang debug "Phòng thử hiệu ứng nền". |
| **`ui`** | `agent/ui` | • `src/ui/*`<br>• `src/ui/index.css`<br>• `docs/handoff/ui.md` | • Cài đặt dạng dọc: danh sách lựa chọn xếp dọc (radio-card/segmented dọc), nhãn trên điều khiển, bỏ dropdown trong settings modal.<br>• Hệ số chế độ trong Cài đặt: thanh trượt/ô số 0-10, hệ số 0 hiện "Tắt" nổi bật. Hệ số từng người đưa vào mục "Nâng cao" thu gọn.<br>• Kết nối mọi nút/phím (Space, nút Bốc dưới, Bốc tiếp ở popup) vào `engine.requestRound()`, popup tự đóng.<br>• Điều tra lỗi tốc độ tăng: hiển thị chỉ báo "Tốc độ: 1x" trong debug menu và nút đặt lại về 1x.<br>• Nút "Sao lưu danh sách (xuất file)" và "Khôi phục (nhập file)". |

*Thứ tự Merge Đợt 1:* `logic` $\longrightarrow$ `char` $\longrightarrow$ `world` $\longrightarrow$ `backdrop` $\longrightarrow$ `ui`.

---

### ĐỢT 2: Hoàn thiện 5 Mode Hoạt Cảnh (Chạy song song 5 agent, sau khi duyệt Đợt 1)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính trong Phase 3e |
| :--- | :--- | :--- | :--- |
| **`ufo`** | `agent/ufo` | • `src/modes/ufo/*`<br>• `test/ufo.test.ts`<br>• `docs/handoff/ufo.md` | • Hút dần, nổi bật người trúng (viền sáng rim-light rực rỡ, phóng to nhẹ, vệt sao, bubble tên nảy lên), chui vào bụng đĩa (masking, biến mất bên trong đĩa, không mờ nhạt).<br>• Tác động lên toàn bộ diễn viên trong `world.actors` (`lift`, `wind`, `panic`).<br>• Tác động hiệu ứng nền `backdrop.setEffect`: `tint` tím, `dim`/`blackout`, `shake`, `wind`, `lightRays`, `flicker`.<br>• Thoại qua `speech.say(personId, text, {owner: 'ufo'})`. |
| **`tsunami`** | `agent/tsunami` | • `src/modes/tsunami/*`<br>• `test/tsunami.test.ts`<br>• `docs/handoff/tsunami.md` | • **LÀM LẠI TỪ ĐẦU:** Nước trào từ dưới lên (3-4 lớp sóng lượn trong suốt, bọt kem, caustic); `backdrop.setEffect waterLevel + tint aqua + lightRays`.<br>• Mọi actor bị nhấc bồng bềnh (`applyEffect float`).<br>• Toàn cảnh chìm dưới nước: NỀN TOÀN CÁ bơi lội, người không trúng trôi nổi ở lớp sau; người TRÚNG ở lớp trước nằm trong BONG BÓNG KHÍ ôm đúng người đó (phình ra quanh nhân vật, highlight vẽ đè, viền sáng + tên nổi bật).<br>• Nổ bóng lần lượt theo nhãn `pop_i` + SFX `bubble_pop`, nước rút mượt mà, phục hồi sạch. |
| **`pelican`** | `agent/pelican` | • `src/modes/pelican/*`<br>• `test/pelican.test.ts`<br>• `docs/handoff/pelican.md` | • Liên kết mỏ và da túi mỏ: mỏ trên và mỏ dưới xoay quanh 1 điểm bản lề, da túi là bezier/mesh liên tục không bao giờ hở khe.<br>• **Ý TƯỞNG MỚI:** Sau khi ngoạm, bồ nông bay vào giữa rồi "ĨA RA" đúng những người vừa ngoạm theo cung parabol hài hước (túi mỏ xẹp dần tương ứng), người đáp xuống đất choáng váng sao bay trên đầu.<br>• Tác động lên mọi actor (`wind`, `lift` nhẹ) và `backdrop.setEffect wind, shake`. Thoại qua `speech.say(personId, text, {owner: 'pelican'})`. |
| **`dog`** | `agent/dog` | • `src/modes/aura-dog/*`<br>• `test/aura-dog.test.ts`<br>• `docs/handoff/dog.md` | • Khóa mục tiêu theo personId, thòng lọng móc đúng người, kéo về, túm cổ áo bằng pose `dangle`, bỏ vào giỏ tre đeo lưng (layer sau lưng), thít dây miệng giỏ.<br>• Chuyển 100% thoại sang `speech.say(personId, text, {owner: 'aura-dog'})`, triệt tiêu hoàn toàn rò thoại.<br>• Tác động lên `world.actors` (`highlight`, `lift` nhẹ, `freeze`) và `backdrop.setEffect dim, tint vàng ấm, lightRays, glow`. |
| **`claw`** | `agent/claw` | • `src/modes/claw/*`<br>• `test/claw.test.ts`<br>• `docs/handoff/claw.md` | • Tác động lên `world.actors`: thú và NPC né/hoảng, người bị kẹp nhầm có thể là NPC rồi tuột ra; dùng pose `dangle` khi bị kẹp.<br>• `backdrop.setEffect shake, flicker đèn arcade, tint neon hồng, ray sáng từ càng`.<br>• Thoại qua `speech.say(personId, text, {owner: 'claw'})`, giữ cơ chế nhiều càng độc lập cho $N = 1, 2, 3, 5, 15$. |

---

### ĐỢT 3: Tối Ưu Hóa Chuyên Sâu & Kiểm Định Độc Lập (Chạy tuần tự)

| Agent | Thứ tự | Thư mục & Tệp tin sở hữu | Trách nhiệm chính |
| :--- | :---: | :--- | :--- |
| **`perf`** | 1 | **Toàn bộ codebase** (`src/*`)<br>• `docs/handoff/perf.md` | • Đo trên bản PRODUCTION (`npm run build && npm run preview`).<br>• Gộp draw call (atlas texture, ParticleContainer cho hạt), cache texture cho các lớp backdrop tĩnh, BitmapText/cache texture cho bubble tên, shader nước trên single quad.<br>• Loại bỏ rò rỉ ticker/tween/listener, chứng minh qua `engine.metrics`. Thêm HUD hiệu năng.<br>• Mục tiêu: Đạt $\ge 60$ FPS ổn định ở mọi mode với N = 1, 5, 15 (30 thí sinh + 20 NPC + thú). |
| **`review`** | 2 | **Chỉ đọc**<br>• `docs/review/3e.md` | • Chạy bản production, quay clip/chụp ảnh từng mode ở 4 độ phân giải (1080p, 1366x768, 720p, 390x844).<br>• Kiểm tra đầy đủ checklist 3e, chạy `/impeccable critique + audit` và `taste-skill`.<br>• Ghi bảng đạt/chưa đạt, 5 điểm giống slop nhất, đề xuất sửa xếp theo ưu tiên vào `docs/review/3e.md`. |
