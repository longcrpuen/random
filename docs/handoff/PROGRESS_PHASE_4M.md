# THEO DÕI TIẾN ĐỘ PHASE 4.M MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4M.md` | Đặc tả gốc: `docs/phases/PHASE_4M_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4M-01** | Thiết kế lại Mode Bồ Nông (`pelican`): Lần lượt gắp và ném từng người lên lơ lửng trên không trung kèm hiện tên ngay lúc đó $\rightarrow$ Bồ Nông quay mông đánh quả rắm khổng lồ $\rightarrow$ Mọi người rơi hết ra khỏi màn hình | `design-taste-frontend`, `animate`, `improve-animations` | [x] | `modes/pelican/index.ts`, `pelican-actor.ts`, `sound-effects.ts` | Gắp ném từng người lơ lửng + hiện tên; đánh rắm mây độc làm tất cả rơi khỏi màn hình |
| **4M-02** | Sửa Mode UFO: Xóa lệnh bật tên đồng loạt đầu pha; đảm bảo hút đến người thứ `i` nào (`phaseProgress >= startR[i]`) thì lúc đó mới hiện Bảng Tên của người thứ `i` đó | `animate`, `review-animations` | [x] | `modes/ufo/index.ts` | Tên người bị hút hiện lên tuần tự từng người một đúng theo nhịp tia hút |
| **4M-03** | Sửa lại Hàng Cây Anh Đào: Kéo cao thân & tán cây (`createCherryBlossomTree`), giãn cách đều 4 cây bên kia đường (`xRatio = 0.17, 0.34, 0.66, 0.83`) không dính sát nhau, và khôi phục 2 cây anh đào lớn ở vỉa hè gần (`xRatio = 0.105, 0.895`) | `design-taste-frontend`, `impeccable` | [x] | `props.ts`, `neu-backdrop.ts`, `scene.ts` | Cây cao ráo, đứng cách xa nhau thoáng đẹp; vỉa hè gần có 2 cây anh đào lớn |
| **4M-04** | Thiết kế lại Quần Đùi Chấm Bi (`drawSyncedPolkaDotShorts`) siêu real: Kết hợp 5 chấm tròn nguyên ở giữa ống quần VÀ 6 "nửa chấm bi" (`arc()` bán nguyệt) bị cắt ở sát mép viền sườn quần, gấu quần, cạp quần | `design-taste-frontend`, `impeccable` | [x] | `character-builder.ts` | Quần đùi chấm bi có các nửa chấm ở sát viền vải nhìn chân thực như vải cắt may thật |
| **4M-05** | Sửa Ký Hiệu Toán Học ở Chế độ TOKT cho cả Mode UFO và Mode Cụ Chó: Đặt trên `VictimToktAndSakuraOverlay` (`zIndex = 950000` TRÊN layer người được bốc), chữ `20px` viền kép sắc nét bay quanh người | `animate`, `impeccable` | [x] | `modes/ufo/index.ts`, `modes/aura-dog/index.ts` | Bật TOKT thấy rõ mồn một các ký hiệu toán học bay phía trước/xung quanh người ở cả UFO & Chó |
| **4M-06** | Mode Cụ Chó Default: Nâng cấp hiệu ứng Hoa Anh Đào (18 cánh hoa to rõ `6.5..9.5px` + 2 dải lụa linh khí xoắn ốc ở cả layer trước & sau người được chọn) đẳng cấp ngang Sư phụ + Giảm tốc độ bốc, tăng delay giữa các lần bốc (`550..820ms`) | `design-taste-frontend`, `animate`, `improve-animations` | [x] | `modes/aura-dog/index.ts` | Hoa anh đào & lụa hồng quanh người rực rỡ rõ nét; nhịp bốc khoan thai có delay rõ ràng |
| **4M-07** | Chế độ Tsunami: Khi bật Chế độ TOKT thêm 12 ký hiệu toán học bơi lượn sóng cùng đàn cá + Rút ngắn thời gian nước rút (`520ms`) và bỏ delay thừa cuối hàm để hiện kết quả nhanh gọn ngay sau khi nước rút | `animate`, `improve-animations` | [x] | `modes/tsunami/index.ts`, `modes/tsunami/underwater.ts` | Chế độ TOKT có ký hiệu toán bơi cùng cá; nước vừa rút xong là hiện bảng kết quả ngay |
| **4M-08** | Viết bộ Unit Test kiểm định toàn diện Phase 4.M (`test/phase4m-creative-overhaul.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [x] | `test/phase4m-creative-overhaul.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |

---

## TỔNG KẾT NGHIỆM THU PHASE 4.M MASTER (100% HOÀN THÀNH)

- **Số hạng mục**: 8/8 hạng mục (`4M-01` đến `4M-08`) đạt trạng thái **`[x]` HOÀN THÀNH**.
- **Chất lượng mã nguồn & Kiểm thử**:
  - `npx tsc --noEmit`: **PASS** (Mã thoát 0, không có lỗi kiểu TypeScript).
  - `npm run lint -- --quiet`: **PASS** (Mã thoát 0, ESLint hoàn toàn sạch sẽ).
  - `npm run build`: **PASS** (Bản dựng production hoàn tất trong 3.83s, 831 modules transformed).
  - `npx vitest run`: **PASS 100%** (85/85 test files passed, 1059/1059 tests passed).
- **Bộ Unit Test mới**: `test/phase4m-creative-overhaul.test.ts` (18/18 tests pass).
