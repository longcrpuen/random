# BẢNG PHÂN CHIA VÙNG SỞ HỮU MÃ NGUỒN (OWNERSHIP MATRIX)
*Dự án: "Ai Bị Hút?" — Phase 3c: Sửa lỗi & Nâng cấp sau chơi thử*

---

## 1. NGUYÊN TẮC BẮT BUỘC CHO MỌI AGENT

1. **Độc lập nhánh / vùng làm việc:** Mỗi agent làm trên nhánh/worktree riêng của mình và **CHỈ ĐƯỢC PHÉP** chỉnh sửa các file thuộc vùng sở hữu được phân công.
2. **Khu vực dùng chung (Shared Files):**
   - Chỉ duy nhất agent **TÍCH HỢP (`integration`)** được phép sửa các file dùng chung:
     - `src/core/*` (bao gồm `choreo.ts`, `rng.ts`, `store.ts`, `config.ts`, `event-bus.ts`, `types.ts`, `db.ts`, `quips.ts`).
     - `src/audio/api.ts` (hợp đồng gọi tên SFX).
     - `src/modes/registry.ts`, `src/modes/types.ts`.
     - `src/main.ts`.
     - `DESIGN.md`, `PROJECT_BRIEF.md`, `docs/*`.
     - `package.json`, `vite.config.ts`, `tsconfig.json`.
   - Nếu agent khác cần sửa đổi hoặc bổ sung vào file dùng chung: **GHI ĐỀ XUẤT** vào `docs/handoff/<tên-agent>.md` để agent Tích Hợp xem xét và thực hiện.
3. **Đồng bộ bằng ChoreoTimeline:** Mọi mode bắt buộc sử dụng `ChoreoTimeline` (`src/core/choreo.ts`) để đồng bộ hoạt ảnh, SFX và cập nhật trạng thái. Tuyệt đối **KHÔNG** dùng các hàm `setTimeout` hoặc tween rời rạc tự biên tự diễn.
4. **Chuẩn âm thanh Audio API:** Các mode chỉ gọi phát âm thanh thông qua `audio.play(name, opts)`, `audio.loop(name)`, `audio.stop(name)` (`src/audio/api.ts`). Không tự tạo `AudioContext` riêng trong code mode.
5. **Giữ vững quy tắc cốt lõi:**
   - Interface `PickMode` và kiểu dữ liệu chuẩn không thay đổi nếu không có lệnh từ User.
   - Mode chỉ diễn hoạt cho đúng danh sách `chosen` đã chốt sẵn từ Engine, không tự quyết ai trúng.
   - Mọi mode phải tôn trọng cấu hình số người mỗi lượt (1 đến 20 người).
   - Tuyệt đối tuân thủ Anti-Slop (DESIGN.md): Viền mận `#6B3A5B`, 12 design tokens, không blur glassmorphism, gag trang phục luôn an toàn (đồ lót bảo hộ vĩnh viễn).

---

## 2. BẢNG PHÂN CHIA VÙNG SỞ HỮU (ĐỢT 1 & ĐỢT 2)

| Agent | Nhánh Git | Thư mục & Tệp tin sở hữu | Trách nhiệm chính |
| :--- | :--- | :--- | :--- |
| **`integration`** | `integration` | • `src/core/*`<br>• `src/audio/api.ts`<br>• `src/modes/registry.ts`, `src/modes/types.ts`<br>• `src/main.ts`<br>• `docs/*`<br>• Cấu hình root (`vite.config.ts`, v.v.) | Điều phối, tạo hợp đồng API, giải quyết xung đột khi merge, chạy bộ test chéo, nghiệm thu tổng thể. |
| **`char-art`** | `agent/char-art` | • `src/world/character-builder.ts`<br>• `src/world/person-sprite.ts`<br>• `src/world/name-bubble.ts` | Tinh chỉnh vector nhân vật (nối cổ - áo liền mạch, tóc, mắt, dáng đi), gag trang phục an toàn, bong bóng tên, avatar sticker bò custom. |
| **`world-layout`** | `agent/world-layout` | • `src/world/scene.ts`<br>• `src/world/crowd.ts`<br>• `src/world/props.ts` | Sắp xếp 5 lớp parallax, bố trí cảnh vật đường phố (đèn, thùng rác, cây cối, xe cộ), cơ chế z-order theo đường chân (`footY`), né chướng ngại vật mượt mà. |
| **`ui`** | `agent/ui` | • `src/ui/index.css`<br>• `src/ui/overlay.ts`<br>• `src/ui/list-modal.ts`<br>• `src/ui/settings-modal.ts`<br>• `src/ui/result-modal.ts`<br>• `src/ui/character-matrix-modal.ts`<br>• `src/ui/export-canvas.ts` | Tinh chỉnh giao diện DOM overlay, Slim Bottom Bar 56px, FAB button, Side Drawer 2 tabs, Card kết quả trên cao, 100% tiếng Việt tự nhiên, chuẩn Anti-Slop 12 tokens. |
| **`audio`** | `agent/audio` | • `src/audio/sound-effects.ts` | Hiện thực hóa toàn bộ 20 hiệu ứng âm thanh procedural Web Audio API chất lượng cao, đúng âm sắc hoạt hình cute/hài hước, hỗ trợ master volume và reducedEffects. |
| **`ufo`** | `agent/ufo` | • `src/modes/ufo/index.ts`<br>• `src/modes/ufo/ufo-actor.ts`<br>• `src/modes/ufo/beam.ts`<br>• `src/modes/ufo/gags.ts` | Chuẩn hóa Mode Đĩa Bay UFO với `ChoreoTimeline`, mở rộng đĩa bay & tia hút, nuốt người vào buồng lái, kết nối audio API, đám đông hoảng loạn chạy và la hét. |
| **`claw`** *(Đợt 2)* | `agent/claw` | • `src/modes/claw/*` | Chuyển đổi sang `ChoreoTimeline`, tinh chỉnh vật lý con lắc gắp thú, enclosure, capsule theo dramaLevel. |
| **`tsunami`** *(Đợt 2)* | `agent/tsunami` | • `src/modes/tsunami/*` | Chuyển đổi sang `ChoreoTimeline`, 3 tầng sóng vector, caustics nước, bóng khí khổng lồ. |
| **`creatures`** *(Đợt 2)*| `agent/creatures` | • `src/modes/pelican/*`<br>• `src/modes/aura-dog/*` | Chuyển đổi sang `ChoreoTimeline`, bồ nông sà xuống nuốt vào bọc mỏ, Cụ Chó nón lá gậy trúc vung bao tải thần. |

---

## 3. QUY TRÌNH NỘP BÀI CỦA MỖI AGENT (7 BƯỚC BẮT BUỘC)

Trước khi bàn giao nhánh để agent Tích Hợp merge, mỗi agent phải thực hiện:
1. `npm run build`: Type-check và build production 0 lỗi.
2. `npm run lint`: Không có lỗi cú pháp hoặc nợ kỹ thuật phát sinh.
3. `npm test`: Toàn bộ unit tests liên quan đến vùng sở hữu đều PASS.
4. Mở app chạy thực tế: Kiểm tra console 0 lỗi ngoại lệ, FPS >= 55fps.
5. Chụp ảnh / clip minh chứng trước - sau.
6. Tự phê bình theo skill `impeccable` và `design-taste-frontend`.
7. Ghi báo cáo bàn giao vào file: `docs/handoff/<tên-agent>.md` gồm:
   - Danh sách file đã chỉnh sửa.
   - Hướng dẫn tự kiểm tra.
   - Vấn đề còn tồn đọng hoặc đề xuất sửa file dùng chung (nếu có).

---

## 4. THỨ TỰ MERGE TÍCH HỢP (KHI ĐỢT 1 HOÀN TẤT)

Khi cả 5 agent Đợt 1 nộp bài, agent Tích Hợp sẽ merge tuần tự vào nhánh `integration`:
$$\text{audio} \longrightarrow \text{char-art} \longrightarrow \text{world-layout} \longrightarrow \text{ufo} \longrightarrow \text{ui}$$
Sau mỗi lần merge, giải quyết xung đột (conflict) ngay lập tức, chạy `npm run build`, `npm run lint`, `npm test` và chạy **Bộ Test Chéo**.
