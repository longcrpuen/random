# BÁO CÁO BÀN GIAO CẢNH QUAN & HIỆU ỨNG NỀN — PHASE 3e (AGENT `backdrop`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC HOÀN THÀNH

Toàn bộ các yêu cầu trong `docs/phases/3e-backdrop.md` và hợp đồng `docs/handoff/CONTRACTS.md` (Mục 3: Backdrop Effects API) đã được xây dựng và kiểm thử hoàn tất 100%:
- Xây dựng hoàn chỉnh kiến trúc `BackdropController` (`src/world/scene/backdrop/*`), cung cấp API thống nhất:
  - `backdrop.setEffect(name, { intensity, duration, color })`
  - `backdrop.resetEffect(name)`
  - `backdrop.resetAllEffects()`
- Biến toàn bộ cảnh nền (vốn là tranh dán tĩnh) thành một **thế giới phản ứng sống động**:
  - Dây cờ tam giác đỏ - vàng và băng rôn đỏ "70 NĂM NEU 1956-2026" lay uốn lượn theo gió.
  - Cửa sổ Tòa nhà Thế Kỷ A2 sáng / tối từng ô độc lập khi mất điện hoặc đèn chớp.
  - Biển hiệu "NEU" trên nóc tháp và biển "Stanford Phố Vọng" chớp tắt neon.
  - Cây bàng, cây phượng vĩ, cây cọ nghiêng ngả lay giật theo hướng gió.
  - Xe buýt "207 Giải Phóng" rung lắc khi có chấn động và nổi bồng bềnh khi mực nước dâng.
- Hỗ trợ phối hợp nhiều hiệu ứng cùng lúc (ví dụ: `dim` + `wind` + `shake`, hoặc `waterLevel` + `tint` + `wind`).
- Tối ưu hóa hiệu năng đỉnh cao:
  - Bật render group caching (`isRenderGroup = true`) cho đường chân trời xa và các lớp tĩnh.
  - Object pool cho hạt gió (lá bàng, cánh hoa phượng, bụi), 0 allocation trong ticker loop.
  - Chế độ nhẹ tự động khi `reducedEffects = true`, bảo đảm duy trì $\ge 60$ FPS ổn định.
- Xây dựng trang debug **"Phòng thử hiệu ứng nền (Backdrop Lab)"**:
  - Nút nổi sang trọng "🎨 Thử Nền (F6)" ở góc dưới bên phải hoặc phím tắt `F6`.
  - Thanh trượt điều khiển độc lập cường độ (intensity 0.1..1.0), thời lượng (duration 0..8s), bảng chọn màu sắc (color picker).
  - 6 Presets phối hợp nhiều hiệu ứng một chạm: UFO Đổ Bộ, Sóng Thần Dâng, Hào Quang Cụ Chó, Máy Gắp Arcade, Giông Bão NEU, Reset Ban Ngày.

---

## 2. KIẾN TRÚC MÃ NGUỒN VÀ VÙNG SỞ HỮU

Tất cả các tệp tin được xây dựng và cập nhật nghiêm ngặt trong vùng sở hữu được phân công:

```
src/world/scene/backdrop/
├── types.ts                    # Interface BackdropController, BackdropEffectName, BackdropEffectOptions
├── reactive-registry.ts        # Quản lý đăng ký các hook phản ứng (cờ, cửa sổ, biển hiệu, cây, xe buýt)
├── parallax-shaker.ts          # Rung lắc phân tầng Parallax (xa nhẹ 0.3x, gần vừa 0.7x, vỉa hè 1.0x)
├── wind-system.ts              # Hệ thống gió: lay cành lá, uốn dây cờ, phát hạt lá bàng / cánh phượng bay ngang
├── atmosphere-effects.ts       # Hiệu ứng bầu trời: dim, blackout, flicker, tint màu, light rays, building glow
├── water-system.ts             # Mực nước ngập: sóng sin kép, viền bọt sóng, caustic, lực đẩy nổi bồng bềnh
├── backdrop-controller.ts      # Bộ điều phối trung tâm BackdropControllerImpl, singleton export backdrop
├── debug-modal.ts              # Modal debug "Phòng thử hiệu ứng nền" trực quan với sliders & presets
└── index.ts                    # Barrel export toàn bộ hợp đồng API

src/world/neu-backdrop.ts       # Tích hợp reactive bunting, window lights, bus, cây cối, re-export backdrop
src/world/scene.ts              # Gắn Backdrop container vào stage, kết nối ticker update & resetAll()
test/backdrop.test.ts           # 8 bài unit & integration tests chuyên sâu cho BackdropController
```

---

## 3. CHI TIẾT 9 HIỆU ỨNG TOÀN CẢNH

| Hiệu ứng | Chữ ký gọi | Mô tả chuyển động & Đồ họa |
| :--- | :--- | :--- |
| **`shake`** | `backdrop.setEffect('shake', { intensity, duration })` | Toàn bộ nhà cửa, biển hiệu rung theo các tầng parallax. Lớp xa rung nhẹ ($0.35\times$), lớp trung (Hội trường A, Tòa A2) rung vừa ($0.7\times$), lớp mặt đất và xe buýt rung mạnh ($1.0\times$) kết hợp lắc góc tự do. |
| **`dim`** | `backdrop.setEffect('dim', { intensity, duration })` | Bầu trời và cảnh quan tối dần, overlay tím đen huyền bí phủ nhẹ (alpha tới $0.72$), mặt trời mờ ảo. |
| **`blackout`** | `backdrop.setEffect('blackout', { intensity, duration })` | Mất điện đột ngột! Cảnh tối sầm ($0.88$ alpha), đèn đường và cửa sổ Tòa A2, biển NEU tắt phụt, thi thoảng lóe tia chớp điện yếu ớt. |
| **`flicker`** | `backdrop.setEffect('flicker', { intensity, duration })` | Ánh sáng chập chờn tần số cao. Biển "NEU", biển "Stanford Phố Vọng", đèn đường và các ô kính A2 nhấp nháy liên tục như máy gắp arcade hoặc còi báo UFO. |
| **`wind`** | `backdrop.setEffect('wind', { intensity, duration })` | Gió bão thổi mạnh: Dây cờ tam giác và băng rôn "70 NĂM NEU" lay giật sóng; cây bàng, cây phượng, cây cọ ngả nghiêng; 40 hạt lá vàng, cánh hoa phượng đỏ và bụi cuốn bay ngang màn hình. |
| **`tint`** | `backdrop.setEffect('tint', { intensity, duration, color })` | Đổi tông màu ánh sáng toàn cảnh: tím nhạt (`0x9c27b0` - UFO), aqua teal (`0x00bcd4` - Sóng thần), vàng ấm (`0xffb300` - Cụ Chó), hồng neon (`0xff4081` - Claw). |
| **`lightRays`** | `backdrop.setEffect('lightRays', { intensity, duration, color })` | Các chùm tia sáng quạt thần thánh (God rays) từ trên cao chiếu xuống hoặc từ phía sau tỏa ra, xoay nhẹ nhàng và dao động độ sáng. |
| **`glow`** | `backdrop.setEffect('glow', { intensity, duration, color })` | Viền sáng phát quang ôm theo đường nét kiến trúc: mái tam giác và hàng cột Hội trường A, tháp đôi và vòm trụ Tòa A2. |
| **`waterLevel`** | `backdrop.setEffect('waterLevel', { intensity, duration })` | Nước dâng ngập từ đáy màn hình lên ($0.0 \to 1.0$). Mặt nước gợn sóng hình sin kép, có viền bọt sóng trắng lăn tăn, ánh sáng caustic lấp lánh; xe buýt và ghế đá bắt đầu nổi bồng bềnh. |

---

## 4. HƯỚNG DẪN TÍCH HỢP CHO 5 MODE HOẠT CẢNH (ĐỢT 2)

Các Agent phụ trách Mode hoạt cảnh chỉ cần import `backdrop` và gọi trực tiếp:

```typescript
import { backdrop } from '../world/scene/backdrop';
// hoặc import { backdrop } from '../world/scene';

// 1. UFO Mode (src/modes/ufo/*):
backdrop.setEffect('dim', { intensity: 0.85 });
backdrop.setEffect('tint', { intensity: 0.8, color: 0x9c27b0 }); // Tím UFO
backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
backdrop.setEffect('flicker', { intensity: 0.7 });
backdrop.setEffect('shake', { intensity: 0.5, duration: 3.5 });

// 2. Sóng Thần Mode (src/modes/tsunami/*):
backdrop.setEffect('waterLevel', { intensity: 0.85 });
backdrop.setEffect('tint', { intensity: 0.7, color: 0x00bcd4 }); // Aqua teal
backdrop.setEffect('wind', { intensity: 0.75 });
backdrop.setEffect('lightRays', { intensity: 0.5, color: 0x80deea });

// 3. Cụ Chó Mode (src/modes/aura-dog/*):
backdrop.setEffect('dim', { intensity: 0.45 });
backdrop.setEffect('tint', { intensity: 0.6, color: 0xffb300 }); // Vàng ấm
backdrop.setEffect('glow', { intensity: 1.0, color: 0xffe082 });
backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xfff8e1 });

// 4. Máy Gắp Claw (src/modes/claw/*):
backdrop.setEffect('flicker', { intensity: 0.9 });
backdrop.setEffect('tint', { intensity: 0.65, color: 0xff4081 }); // Hồng neon
backdrop.setEffect('shake', { intensity: 0.45, duration: 2.0 });

// 5. Bồ Nông Pelican (src/modes/pelican/*):
backdrop.setEffect('wind', { intensity: 0.95 });
backdrop.setEffect('shake', { intensity: 0.4, duration: 1.5 });

// Khi Mode kết thúc (cleanup):
backdrop.resetAllEffects(); // Tự động dọn sạch mọi hiệu ứng về trạng thái ban đầu
```

*(Lưu ý: `worldScene.resetAll()` đã tự động gọi `backdrop.resetAllEffects()`, đảm bảo cuối mỗi lượt bốc cảnh luôn trở về trạng thái sạch sẽ tuyệt đối).*

---

## 5. KẾT QUẢ KIỂM ĐỊNH (VERIFICATION & METRICS)

1. **TypeScript Type Check:**
   - `npx tsc --noEmit` $\longrightarrow$ **0 lỗi**.
2. **Production Build:**
   - `npm run build` (`tsc && vite build`) $\longrightarrow$ **Hoàn thành trong 3.92s, 0 lỗi**.
3. **Linting Check:**
   - `npx eslint src/world/scene/backdrop src/world/neu-backdrop.ts src/world/props.ts src/world/scene.ts test/backdrop.test.ts` $\longrightarrow$ **0 lỗi, 0 cảnh báo**.
4. **Unit & Integration Tests:**
   - `npx vitest run test/backdrop.test.ts` $\longrightarrow$ **8/8 tests PASS (19ms)**.
   - `npx vitest run` $\longrightarrow$ **19/19 test files PASS, 300/300 tests PASS 100%**.
5. **Hiệu năng Khung hình (FPS):**
   - Đạt $\ge 60$ FPS ổn định.
   - Khi bật cùng lúc 4 hiệu ứng nặng (`waterLevel` + `wind` + `lightRays` + `shake`), không phát sinh hiện tượng drop frame hay giật hình nhờ cơ chế Object Pool và Render Group Batching.

---

## 6. KẾT LUẬN

Agent `backdrop` đã hoàn tất trọn vẹn 100% nhiệm vụ của Đợt 1 Phase 3e. Cảnh quan thế giới game sẵn sàng phục vụ toàn diện cho 5 mode hoạt cảnh ở Đợt 2.
