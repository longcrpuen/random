# HIỆN TRẠNG DỰ ÁN "AI BỊ HÚT?" (AUDIT REPORT)
*Ngày kiểm toán: 14/10/2026 — Trạng thái: Toàn bộ phân hệ đã được rà soát (Read-Only)*

---

## 1. TỔNG QUAN DỰ ÁN
- **Tên dự án:** "Ai Bị Hút?" — Web bốc người ngẫu nhiên kiểu hoạt hình cute, tone hồng sáng, giao diện 100% tiếng Việt, chạy hoàn toàn phía client (không backend, không DB ngoài).
- **Tech Stack:** Vite + TypeScript (strict) + PixiJS v8 cho Canvas cảnh phố xá, DOM overlay + CSS thuần (Design Tokens) cho giao diện điều khiển, Web Audio API cho âm thanh, Web Cryptography API (`crypto.getRandomValues`) cho RNG.
- **Hiện trạng bất ngờ so với mô tả ban đầu của User:** 
  - Codebase thực tế trong repo đã đi qua và chứa mã nguồn của **tất cả các Phase 0 đến Phase 7** (gồm cả UFO, Claw, Tsunami, Pelican, Aura Dog, PWA, Canvas Export), với 14 test suite (83 unit tests) PASS 100%.
  - Thư mục hiện tại **KHÔNG PHẢI là Git repository** (không có thư mục `.git`, không có lịch sử commit, branch hay worktree).

---

## 2. CẤU TRÚC THƯ MỤC
```
├── public/                 # PWA manifest, service worker (sw.js), icon
├── src/
│   ├── main.ts             # Entry point bootstrap app, nạp font, đăng ký mode, gắn Pixi Scene, FPS ticker
│   ├── core/               # Lõi hệ thống (0 dependency ngoài)
│   │   ├── types.ts        # Định nghĩa Person, Config, PickResult, PickMode, CoreEventMap
│   │   ├── rng.ts          # secureRandomFloat 53-bit, Efraimidis-Spirakis weighted sampling không hoàn lại
│   │   ├── config.ts       # DEFAULT_CONFIG, detectPrefersReducedMotion, sanitizeConfig
│   │   ├── event-bus.ts    # EventBus định kiểu tĩnh (Publish/Subscribe)
│   │   ├── store.ts        # State Store (AppState), đa danh sách, CRUD người chơi, undo, localStorage
│   │   ├── db.ts           # IndexedDB lưu binary/DataURL avatar, xử lý viền sticker trắng 3px
│   │   ├── quips.ts        # 12 câu thoại hài hước tiếng Việt mặc định
│   │   └── index.ts        # Re-export barrel cho core
│   ├── world/              # Thế giới PixiJS 2.5D phố xá & đám đông
│   │   ├── scene.ts        # WorldScene (5 lớp parallax, camera shake, F2 debug)
│   │   ├── crowd.ts        # CrowdManager (sinh crowd/filler, Y-sorting footY, khử đè NameBubble)
│   │   ├── person-sprite.ts# Động lực học nhân vật (walk cycle, hoảng loạn x2.8, bay UFO, gag)
│   │   ├── character-builder.ts # Lắp ghép vector chibi (đầu, thân, tóc 8 kiểu, quần/váy, giày) & Custom sticker
│   │   ├── name-bubble.ts  # Bong bóng tên (tự co font tiếng Việt, panic quips)
│   │   ├── props.ts        # Vector đồ cảnh (cây, đèn, xe đạp, thùng rác, chó, mèo, tiệm phố, mây)
│   │   └── types.ts        # 12 token màu WORLD_COLORS, màu tóc/da, kiểu dáng
│   ├── modes/              # Kiến trúc Plugin PickMode
│   │   ├── types.ts        # Re-export PickMode, PickModeContext
│   │   ├── registry.ts     # ModeRegistry (chọn cụ thể hoặc 'surprise' có trọng số & chống lặp)
│   │   ├── placeholder/    # Mode nháp kiểm thử
│   │   ├── ufo/            # Mode UFO (beam.ts, gags.ts, ufo-actor.ts, index.ts)
│   │   ├── claw/           # Mode Máy Gắp Thú (claw-actor.ts, enclosure.ts, gags.ts, index.ts)
│   │   ├── tsunami/        # Mode Sóng Thần (wave-actor.ts, underwater.ts, bubble-actor.ts, index.ts)
│   │   ├── pelican/        # Mode Bồ Nông (pelican-actor.ts, index.ts)
│   │   └── aura-dog/       # Mode Cụ Chó Hào Quang (aura-dog-actor.ts, index.ts)
│   ├── ui/                 # DOM Overlay UI
│   │   ├── index.css       # Design tokens, CSS layout, keyframe animations
│   │   ├── overlay.ts      # Slim Bottom Bar (56px), FAB collapse, Side Drawer, Presentation mode
│   │   ├── list-modal.ts   # Quản lý danh sách, import text "Tên, giới tính", tải avatar
│   │   ├── settings-modal.ts # Cấu hình picks, weights, fillers, drama, sound, reducedEffects, gags
│   │   ├── result-modal.ts # Card nổi trên cao cạnh UFO, auto-collapse sau 6s thành Corner Chip
│   │   ├── character-matrix-modal.ts # Modal F3 debug ma trận 8 tóc x 3 giới tính
│   │   └── export-canvas.ts # Xuất ảnh kết quả PNG 1080px (Canvas 2D) & Web Share
│   └── audio/              # Hệ thống âm thanh procedural
│       └── sound-effects.ts# Web Audio API tổng hợp âm thanh arcade (Claw, Tsunami, Pelican, Aura Dog, Fanfare)
├── test/                   # 14 file vitest (core, rng, world, ufo, claw, tsunami, pelican, aura-dog, phase2, 3b, 7)
└── docs/                   # STATE.md
```

---

## 3. LUỒNG MỘT LƯỢT BỐC THĂM (ENGINE -> MODE -> KẾT QUẢ)
1. **Khởi động:** Người chơi nhấn nút "Bốc!" (hoặc phím `Space`). `UIOverlay.handlePick()` chặn gọi đúp qua cờ `store.state.isRunning`.
2. **Lọc Pool sống:** Lấy `alivePool = persons.filter(p => p.alive)`. Nếu rỗng -> báo mở "Hồi sinh".
3. **Crypto RNG chốt người trúng:** 
   - Lõi toán học `pickRandomPersons(alivePool, picksPerRound)` lấy $N = \min(picksPerRound, \text{aliveCount})$.
   - Áp dụng thuật toán Efraimidis-Spirakis dùng `secureRandomFloat()` (53-bit entropy) tính $u^{1/weight}$, chọn ra $N$ người **không trùng lặp, hoàn toàn độc lập và không thể can thiệp**.
4. **Chọn Mode:** `modeRegistry.selectMode(config.modeSelection, config.modeWeights)`. Nếu là 'surprise', chạy intro dồn dập.
5. **Diễn hoạt (Mode Execution):**
   - Chuyển mảng `chosen` cho `mode.run({ container, config, round }, chosen)`.
   - Mode diễn hoạt animation (UFO hút, Gắp thú, Sóng thần, Bồ nông, Cụ Chó) cho đúng $N$ người được đưa vào.
6. **Thu hoạch & Kết quả:**
   - Gán quips hài hước từ kho `store.state.quips`.
   - Nếu `removeAfterPick == true`: `store.eliminatePersons(chosen)` -> kích hoạt hiệu ứng "bay màu" biến mất trên phố.
   - Thêm vào lịch sử `store.addHistory(...)`, tăng vòng `store.advanceRound()`.
   - Mở `ResultModal` dạng Card nổi trên cao (không che cảnh) và tự động thu gọn thành Corner Chip sau 6s.

---

## 4. DANH SÁCH MODE VÀ TRẠNG THÁI HIỆN TẠI

| ID Mode | Tên tiếng Việt | Trọng số mặc định | Tình trạng trong Code |
| :--- | :--- | :---: | :--- |
| `ufo` | Đĩa Bay UFO | 10 | **Đã hoàn thiện logic 5 pha**, nhưng **CÂM HOÀN TOÀN** (thiếu WebAudio SFX). |
| `claw` | Máy Gắp Thú | 10 | **Đã hoàn thiện** (con lắc vật lý, gắp hụt theo drama, mở capsule, có SFX). |
| `tsunami` | Sóng Thần | 10 | **Đã hoàn thiện** (sóng 3 lớp, ngập nước caustics, bóng khí pop, có SFX). |
| `pelican` | Bồ Nông | 8 | **Đã hoàn thiện** (sà xuống, bọc mỏ phồng to, nhả người, có SFX). |
| `aura-dog`| Cụ Chó Hào Quang | 6 | **Đã hoàn thiện** (nón lá, gậy trúc, hào quang xoay, bao tải hút người, có SFX). |
| `placeholder`| Kiểm thử (Mẫu) | 0 | **Placeholder** (chỉ delay 400ms và in console log). |

---

## 5. BẢNG CẤU HÌNH HIỆN CÓ (`Config`)
- `picksPerRound`: 1–20 (mặc định 1).
- `removeAfterPick`: boolean (loại người trúng sau lượt, mặc định true).
- `modeSelection`: 'surprise' hoặc ID mode cụ thể.
- `modeWeights`: Record<string, number> (trọng số 1–10 khi ở mode 'surprise').
- `fillerCount`: 0–50 (số người qua đường không tên, mặc định 15).
- `dramaLevel`: 'thap' | 'vua' | 'cao' (ảnh hưởng tỷ lệ gắp hụt, vờn người).
- `soundOn`: boolean (bật/tắt âm thanh).
- `soundVolume`: 0.0–1.0 (âm lượng tổng qua masterGain).
- `reducedEffects`: boolean (tôn trọng prefers-reduced-motion, tắt rung camera).
- `clothingGagAllowed`: boolean (bật/tắt gag tuột quần/tung váy có bảo hộ).
- `showFunnyCaptions`: boolean (hiện câu thoại dí dỏm).

---

## 6. LỆNH CHẠY & KIỂM TRA THỰC TẾ
- `npm run dev`: Chạy Vite dev server tại `http://localhost:5173/` (thực tế chạy mượt mà 60–140 FPS).
- `npm run build`: `tsc && vite build` **PASS 100%** (0 lỗi type-check, build production thành công trong ~4s).
- `npm test`: `vitest run` **PASS 100%** (14 file test, 83 unit test đều xanh).
- `npm run lint`: `eslint src test` **FAIL** (32 errors, 42 warnings):
  - Lỗi `no-empty`: 21 khối catch rỗng trong `sound-effects.ts`, `config.ts`, `export-canvas.ts`, `pelican-actor.ts`.
  - Lỗi `@typescript-eslint/no-unused-vars`: Các tham số `_dt`, `_t`, `_stage`, `_pct`.
  - Cảnh báo `@typescript-eslint/no-explicit-any`: 42 vị trí trong test và UI.

---

## 7. ĐỐI CHIẾU TRẠNG THÁI PHASE (KẾ HOẠCH VS REPO)
- **Phase 0 (Nền móng):** XONG.
- **Phase 1 (Thế giới & Đám đông):** XONG.
- **Phase 2 (Danh sách, Cấu hình, Custom Avatar):** XONG.
- **Phase 3 & 3b (UFO, Tinh chỉnh đồ họa, Gọn UI):** 
  - Về mặt code & test: Đã viết các bộ test `phase3b-group-a, b, c, d` và các đoạn code tương ứng.
  - Về mặt thực tế: Vẫn tồn tại các vấn đề thiết kế và âm thanh cần chốt duyệt.
- **Phase 4, 5, 6, 7 (Máy gắp, Sóng thần, Bồ nông, Cụ Chó, PWA, Canvas Export):** Đã được cài đặt sẵn mã nguồn và test đầy đủ trong repo.

---

## 8. ĐỐI CHIẾU CÁC VẤN ĐỀ PHASE 3b DO USER NÊU VỚI THỰC TẾ CODE

1. **Đầu và thân nhân vật hở xa nhau:**
   - *Thực tế code:* Cả đầu và thân cùng nằm trong `bodyContainer`. Khi đi bộ, cổ lót `neckGraphics` cắm sâu dưới cổ áo 3px, cằm chồng lên áo 1px.
   - *Tuy nhiên:* Tại `person-sprite.ts:598` (`resetPose()`), `bottoms.position.y` bị reset về `16` thay vì `14` như lúc dựng, khiến váy/quần bị tụt nhẹ 2px sau vòng bốc.
2. **Z-order sai (người đi xuyên qua cột đèn/chó như ma):**
   - *Thực tế code:* ĐÃ CÓ Y-sorting theo đường chân `footY` (`sortDepth()` mỗi frame), chó đã được ép zIndex dưới chân người.
   - *Nguyên nhân người đi xuyên như ma:* **Hoàn toàn không có hệ thống vật lý né chướng ngại vật (Collision Avoidance / Steering)**. Nhân vật đi thẳng trục X nên sẽ cắt xuyên qua các cột đèn/thùng rác đặt trên vỉa hè nếu cùng tọa độ X.
3. **UFO nhỏ, tia hút hẹp, chưa chui vào đĩa:**
   - *Thực tế code:* Hiện tại UFO đã được mở rộng base width lên 460px (responsive 40–50% màn hình), tia hút mở rộng 65–80% màn hình. Cơ chế nuốt vào buồng lái vòm kính cạnh alien mắt xoay `@_@` đã được hiện thực hóa.
4. **Mọi người đứng yên khi bị hút thay vì chạy hoảng loạn:**
   - *Thực tế code:* Đã có `setPanic(true)` cho toàn bộ đám đông chạy hỗn loạn x2.8 tốc độ và giơ tay la hét. Tuy nhiên, giai đoạn A đã bỏ qua nhịp "dừng bước ngẩng đầu nhìn trời" như trong kịch bản `DESIGN.md`.
5. **Chưa có động tác che quần/váy:**
   - *Thực tế code:* Đã có 4 tư thế che quần đùi nam (`cover_front`, `hunch_cover`, `turn_sideways`, `run_and_cover`) và động tác hai tay ghì mép váy nữ (`setSkirtHoldingReaction`) kèm má hồng e thẹn.
6. **Thanh điều khiển dưới cùng quá lớn che cảnh, cần chuyển sang drawer/popup:**
   - *Thực tế code:* Trong `overlay.ts`, thanh bar đã được hạ chiều cao xuống 56px (`slim-bottom-bar`), có nút thu gọn thành FAB tròn góc phải, và Side Drawer đã được tạo. Tuy nhiên, CSS vẫn còn dính lỗi anti-slop (glassmorphism blur).

---

## 9. CÁC ĐIỂM LỆCH BRIEF, DESIGN.MD & NỢ KỸ THUẬT

1. 🔴 **Mode UFO bị CÂM HOÀN TOÀN:** Trong khi `CREDITS.md` cam kết 4 hiệu ứng âm thanh Web Audio (`playUfoHum`, `playLaserBeam`, `playPopVacuum`, `playSquashBounce`), cả `sound-effects.ts` lẫn `ufo/index.ts` đều không hề có dòng code nào cho âm thanh UFO.
2. 🟠 **Vi phạm Anti-Slop #3 (Glassmorphism):** `src/ui/index.css` (dòng 222, 405) sử dụng `backdrop-filter: blur(10px)`. `DESIGN.md` cấm tuyệt đối blur glassmorphism.
3. 🟠 **Màu lạ ngoài bảng 12 Tokens:** Xuất hiện các mã màu cứng trong CSS: `#1D8A99` (xanh dương), `#e0d0c8`, `#E2D9D2`, `#888`, `#fff`.
4. 🟠 **Lỗi Linting nghiêm ngặt:** `npm run lint` có 32 errors và 42 warnings ngăn cản pipeline CI/CD đạt chuẩn sạch.
5. 🟡 **Thiếu Obstacle Avoidance:** Người đi bộ không có AI né tránh chướng ngại vật cố định trên vỉa hè.
6. 🟡 **Thiếu Git Repository:** Thư mục làm việc chưa có `.git`, không thể tạo branch hay worktree riêng theo quy tắc làm việc đa agent.

---

## 10. CÂU HỎI CẦN USER XÁC NHẬN TRƯỚC KHI BƯỚC VÀO PHASE TIẾP THEO
1. **Về phạm vi công việc:** Bạn muốn tập trung làm sạch chuẩn mực Phase 3b (bổ sung âm thanh Web Audio cho UFO, bỏ hoàn toàn blur glassmorphism, fix màu token, sửa 32 lỗi lint, tinh chỉnh va chạm cột đèn), hay bạn muốn duyệt lại toàn bộ các Mode 4, 5, 6, 7 đã có sẵn trong repo?
2. **Về Git:** Bạn có muốn tôi hỗ trợ khởi tạo `git init` và commit điểm mốc (baseline snapshot) hiện tại không, để các agent sau này có thể tạo branch/worktree độc lập theo đúng quy tắc?
