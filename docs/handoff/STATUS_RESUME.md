# TRẠNG THÁI HIỆN TẠI VÀ BÀN GIAO (STATUS_RESUME.md) — PHASE 4D

## 1. Trạng thái hiện tại
- **Nhánh git:** `feature/phase-4b-polish-and-features` (làm việc trực tiếp tại thư mục chính `random`, không worktree, không merge).
- **Trạng thái Codebase:**
  - Build production: **XANH** (`npm run build` thành công trong 3.92s).
  - TypeScript type-check: **XANH** (`npx tsc --noEmit` 0 lỗi).
  - Tag đã tạo: `before-4d`, `before-4d-moc1`, `before-4d-moc2`, `before-4d-moc3`, `before-4d-moc4`.
- **Tiến trình Phase 4D:**
  - **MỐC 1: ĐÃ HOÀN TẤT** (4D-1 bỏ qua theo chỉ đạo người dùng; 4D-2 hoàn tất nổ bong bóng tuần tự, người rơi tự do $t^2$, tiếp đất nảy nhẹ và delay > 1.5s trước bảng kết quả; 5 ảnh bằng chứng đã xem qua `view_file`; commit `8c09ce5`).
  - **MỐC 2: ĐÃ HOÀN TẤT** (4D-3 khống chế elip sáng cửa bụng `HATCH_RX = 86`, `HATCH_RY = 26`; 4D-4 loại bỏ triệt để quầng vàng `COLOR_GOLD` thay bằng hào quang trắng/hồng tĩnh dịu mắt; 4D-5 bảng tên thu nhỏ dần 1.65x -> 0.6x và cắt theo mask cửa bụng, thoại phụ <= 60% cỡ tên; 4 ảnh bằng chứng đã xem qua `view_file`; commit `229ba04`).
  - **MỐC 3: ĐÃ HOÀN TẤT** (4D-6 Cụ Chó bốc tuần tự từng người một, tại mọi thời điểm chỉ đúng 1 thòng lọng; 4D-7 Bồ Nông nhả toàn bộ 1 lần tỏa quạt parabol delta < 150ms; toàn bộ unit test và 2 ảnh bằng chứng đã xem qua `view_file`; commit `99d88e4`).
  - **MỐC 4: ĐANG THỰC HIỆN DỞ (CHECKPOINT AN TOÀN)**
    - Đã cập nhật `src/world/character-builder.ts`: Khai báo manifest `PERSON_LAYERS` chuẩn hóa 12 lớp; làm sạch quần bí nữ bloomers không có hình tròn lạ nào (4D-9); tách 2 ống quần nam gắn trực tiếp `bodyContainer` để phân lớp độc lập (4D-10); thêm vạt áo `shirtHemContainer` phủ qua cạp quần (4D-10).
    - Codebase đang ở trạng thái build xanh và typecheck sạch 100%.

## 2. Kế hoạch tiếp tục ngay khi người dùng yêu cầu
1. Cập nhật `src/world/person-sprite.ts` và `src/world/character/rig/bone-rig.ts`: Đồng bộ đối xứng gương đi trái (4D-8), giữ tay/chân gần ở front, xa ở back; cập nhật `resetPose()` và `detachPants()`.
2. Tạo test `test/phase4d-moc4.test.ts` (test đối xứng gương < 4%, test 0 hình tròn ở hông nữ, test thứ tự manifest `PERSON_LAYERS`).
3. Chạy script chụp ảnh bằng chứng `scripts/capture-moc4-evidence.mjs` (chụp `4D-walk-lr.png`, zoom 4x nam/nữ), mở xem qua `view_file` và cập nhật `docs/handoff/PROGRESS_PHASE_4D.md`.
4. Commit Mốc 4, thực hiện nghiệm thu cuối cùng (`FINAL_PHASE_4D.md`, tag `after-4d`).
