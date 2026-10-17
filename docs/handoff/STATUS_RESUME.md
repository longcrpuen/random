# TRẠNG THÁI HIỆN TẠI VÀ BÀN GIAO (STATUS_RESUME.md) — PHASE 4D

## 1. Trạng thái hiện tại
- **Nhánh git:** `feature/phase-4b-polish-and-features` (làm việc trực tiếp tại thư mục chính `random`, không worktree, không merge).
- **Trạng thái Codebase:**
  - Đã hoàn tất Phase 4A, 4B, 4C. Toàn bộ 871/871 tests xanh, build production xanh, typecheck xanh.
  - Tag checkpoint: `before-4d` đã tồn tại.
- **Tiến trình hiện tại:** Đang bắt đầu thực hiện **PHASE 4D** (`docs/phases/phase_4d_spec_and_prompt.md`).
- **Giao thoa và kế thừa từ Phase 4B/4C:**
  - Sóng Thần (Tsunami): Chuyển tiếp từ 4C-04 sang 4D-1 và 4D-2 (sửa watchdog cắt xén, nổ tuần tự thấy rõ, người rơi tự do $t^2$, landed rồi mới hiện kết quả).
  - UFO: Kế thừa 4C-03..4C-08; thực hiện 4D-3 (khống chế elip trắng cửa bụng), 4D-4 (loại bỏ triệt để tint/halo vàng), 4D-5 (bảng tên thu nhỏ dần dưới đĩa bay).
  - Cụ Chó (Aura Dog): Kế thừa tạo hình 4C-11; thực hiện 4D-6 (bốc tuần tự từng người một: chỉ gậy -> thòng lọng -> kéo -> giỏ nhún -> người kế).
  - Bồ Nông (Pelican): Kế thừa tạo hình 4C-10; thực hiện 4D-7 (nhả một lần toàn bộ N người hình quạt parabol).
  - Nhân vật: Thực hiện 4D-8 (đối xứng gương đi trái/phải), 4D-9 (xóa 2 chấm tròn lạ ở hông nữ), 4D-10 (manifest `PERSON_LAYERS` cho nam).
  - Thứ tự ưu tiên khi mâu thuẫn: **4D > 4C > 4B > 4A > 3i**.

## 2. Kế hoạch hành động Phase 4D
- MỐC 1: KẾT THÚC LƯỢT (4D-1, 4D-2) — Nhật ký lượt round trace, sửa watchdog engine theo đồng hồ animation + expectedDurationMs, Sóng Thần nổ & rơi tuần tự.
- MỐC 2: UFO VÀ TÊN NỔI BẬT (4D-3, 4D-4, 4D-5) — Khống chế elip cửa bụng, xóa quầng vàng, ưu tiên tuyệt đối bảng tên.
- MỐC 3: CƠ CHẾ CỤ CHÓ VÀ BỒ NÔNG (4D-6, 4D-7) — Cụ Chó bốc từng người một, Bồ Nông nhả toàn bộ 1 lần.
- MỐC 4: NHÂN VẬT (4D-8, 4D-9, 4D-10) — Đi trái đối xứng gương, xóa chấm tròn hông nữ, manifest layer quần nam.
- KẾT THÚC: Verify tests, throttle 4x, chụp ảnh bằng chứng MỞ XEM, tạo FINAL_PHASE_4D.md và tag `after-4d`.
