# HIỆN TRẠNG DỰ ÁN "AI BỊ HÚT?" (STATE & AUDIT REPORT)
*Cập nhật: 14/10/2026 — Trạng thái: Hoàn tất khắc phục toàn diện Phase 3b & nợ kỹ thuật*

---

## 1. TỔNG QUAN DỰ ÁN
- **Tên dự án:** "Ai Bị Hút?" — Web bốc người ngẫu nhiên kiểu hoạt hình cute, tone hồng sáng, giao diện 100% tiếng Việt, chạy hoàn toàn phía client (không backend, không DB ngoài).
- **Tech Stack:** Vite + TypeScript (strict) + PixiJS v8 cho Canvas cảnh phố xá, DOM overlay + CSS thuần (Design Tokens) cho giao diện điều khiển, Web Audio API cho âm thanh, Web Cryptography API (`crypto.getRandomValues`) cho RNG.
- **Git Branch:** `feature/phase3b-polish-and-fixes` (đã khởi tạo Git repository và tách nhánh chuẩn quy tắc đa agent).

---

## 2. CẤU TRÚC THƯ MỤC
```
├── public/                 # PWA manifest, service worker (sw.js), icons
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
│   │   ├── crowd.ts        # CrowdManager (sinh crowd/filler, Y-sorting footY, obstacle steering)
│   │   ├── person-sprite.ts# Động lực học nhân vật (walk cycle, hoảng loạn x2.8, né chướng ngại vật, gag)
│   │   ├── character-builder.ts # Lắp ghép vector chibi (đầu, thân, tóc 8 kiểu, quần/váy, giày) & Custom sticker
│   │   ├── name-bubble.ts  # Bong bóng tên (tự co font tiếng Việt, panic quips)
│   │   ├── props.ts        # Vector đồ cảnh (cây, đèn, xe đạp, thùng rác, chó, mèo, tiệm phố, mây)
│   │   └── types.ts        # 12 token màu WORLD_COLORS, GroundEntityContainer, kiểu dáng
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
│   │   ├── index.css       # Strict Anti-Slop (0 blur glassmorphism, 12 tokens, viền mận #6B3A5B)
│   │   ├── overlay.ts      # Slim Bottom Bar (56px), FAB collapse, Side Drawer, Presentation mode
│   │   ├── list-modal.ts   # Quản lý danh sách, import text "Tên, giới tính", tải avatar
│   │   ├── settings-modal.ts # Cấu hình picks, weights, fillers, drama, sound, reducedEffects, gags
│   │   ├── result-modal.ts # Card nổi trên cao cạnh UFO, auto-collapse sau 6s thành Corner Chip
│   │   ├── character-matrix-modal.ts # Modal F3 debug ma trận 8 tóc x 3 giới tính
│   │   └── export-canvas.ts # Xuất ảnh kết quả PNG 1080px (Canvas 2D) & Web Share
│   └── audio/              # Hệ thống âm thanh procedural
│       └── sound-effects.ts# Web Audio API tổng hợp âm thanh arcade (UFO, Claw, Tsunami, Pelican, Aura Dog)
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
| `ufo` | Đĩa Bay UFO | 10 | **Hoàn thiện 100%**: 5 pha A-E, tia hút xoáy, nuốt vào đĩa, đầy đủ 5 SFX Web Audio procedural. |
| `claw` | Máy Gắp Thú | 10 | **Hoàn thiện**: Con lắc vật lý, gắp hụt theo drama, mở capsule, có SFX. |
| `tsunami` | Sóng Thần | 10 | **Hoàn thiện**: Sóng 3 lớp vector, ngập nước caustics, bóng khí pop, có SFX. |
| `pelican` | Bồ Nông | 8 | **Hoàn thiện**: Sà xuống, bọc mỏ phồng to, nhả người, có SFX. |
| `aura-dog`| Cụ Chó Hào Quang | 6 | **Hoàn thiện**: Nón lá, gậy trúc, hào quang xoay, bao tải hút người, có SFX. |
| `placeholder`| Kiểm thử (Mẫu) | 0 | **Placeholder** (delay 400ms và in console log). |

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

## 6. KẾT QUẢ KIỂM TRA THỰC TẾ & BẢO ĐẢM CHẤT LƯỢNG
- `npm run build`: `tsc && vite build` **PASS 100%** (0 lỗi type-check, hoàn tất trong ~3.6s).
- `npm test`: `vitest run` **PASS 100%** (14 file test, 83/83 unit test đều xanh).
- `npm run lint`: `eslint src test` **0 ERRORS, 0 WARNINGS trong toàn bộ thư mục `src/`**.
- **Kiểm tra trực quan trên trình duyệt thật (Chrome CDP):**
  - Đã chụp và lưu trực tiếp các ảnh nghiệm thu:
    1. `scene-normal.png`: Cảnh phố xá ấm áp, nhân vật liền mạch không hở cổ, z-order và né chướng ngại vật mượt mà.
    2. `scene-drawer.png`: Side Drawer mở bên phải với 2 tab "Còn lại" và "Đã bị hút", không che cảnh trung tâm.
    3. `scene-fab-collapsed.png`: Thanh điều khiển thu gọn thành nút FAB tròn góc phải, trả lại 100% không gian nhìn cảnh.
    4. `scene-ufo-beaming.png`: Đĩa bay UFO khổng lồ, tia hút xoáy rộng rực rỡ, đám đông hoảng loạn chạy kèm quips và gag trang phục an toàn.
    5. `scene-result-modal.png`: Thẻ kết quả nổi gọn gàng, tự co thành Corner Chip.
  - Tốc độ khung hình thực tế đạt 40–60 FPS ổn định.
  - Console trình duyệt không có bất kỳ lỗi JavaScript ngoại lệ nào (`0 unhandled exceptions`).

---

## 7. CÁC NỢ KỸ THUẬT & VẤN ĐỀ ĐÃ ĐƯỢC GIẢI QUYẾT TRIỆT ĐỂ
1. ✅ **Âm thanh UFO:** Bổ sung đầy đủ 5 hàm SFX Web Audio (`playUfoHum`, `playLaserBeam`, `playPopVacuum`, `playSquashBounce`, `playUfoFlyAway`) và kết nối trực tiếp vào các pha của UFO Mode.
2. ✅ **Anti-Slop CSS:** Loại bỏ hoàn toàn `backdrop-filter: blur`, thay thế toàn bộ mã màu cứng (`#1D8A99`, `#E2D9D2`, `#e0d0c8`, `#ead9cf`, `#888`, `#fff`) bằng biến token màu chuẩn của hệ thống (`--color-bg-cream`, `--color-surface-elevated`, `--color-stroke-plum`, `--color-text-subtle`).
3. ✅ **Né chướng ngại vật (Steering AI):** Thêm cơ chế né chướng ngại vật mượt mà dọc trục Y cho người đi bộ khi tiếp cận cột đèn, thùng rác, xe đạp; chấm dứt hiện tượng đi xuyên qua vật thể như ma.
4. ✅ **Fix tụt đồ sau vòng bốc:** Sửa lỗi reset sai tọa độ Y trong `resetPose()` (`bottoms.position.set(0, 14)`).
5. ✅ **Làm sạch Lint:** Giải quyết toàn bộ 32 lỗi ESLint và loại bỏ tất cả `any` trong mã nguồn `src/`.
