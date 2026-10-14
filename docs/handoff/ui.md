# Báo Cáo Handoff Track UI (agent/ui) — Phase 3c

## 1. Tóm Tắt Nhiệm Vụ & Kết Quả
Theo yêu cầu trong `docs/phases/3c-ui.md`:
1. **Popup kết quả to chuẩn máy chiếu**: Tích hợp 3 chế độ cỡ hiển thị (`medium`, `large`, `projector`). Ở chế độ `projector`, tên người trúng sử dụng font chữ cực lớn (`clamp(2.4rem, 5.2vw, 4.2rem)`, tối thiểu $\ge 72$px ở màn hình 1080p), chân dung/avatar to rõ, câu quip sắc nét có thể đọc rõ từ cuối hội trường. Lưu lựa chọn vào `localStorage ('ai_bi_hut_result_scale')`.
2. **Phím tắt Space & Escape**: Khi popup kết quả hiển thị, bấm Space sẽ đóng popup và tự động bắt đầu lượt bốc mới ngay lập tức trong đúng một thao tác. Hỗ trợ công tắc cài đặt `ai_bi_hut_space_direct_next` trong Settings ("Space đóng & bốc tiếp ngay" vs "Space chỉ đóng popup"). Phím Esc đóng popup an toàn, không bao giờ để popup bị kẹt.
3. **Dropdown hoạt hình thay thế toàn bộ `<select>` mặc định**: Xây dựng component `CustomDropdown` và helper `replaceSelectWithDropdown()`. Thiết kế chuẩn cartoon theo DESIGN.md: bo góc 12px, viền mận `#6B3A5B`, bóng cứng `0 3px 0 #6B3A5B`, hiệu ứng hover/focus nền hồng `#FFE5EC`, mũi tên tam giác xoay mượt mà, hỗ trợ bàn phím đầy đủ (Mũi tên Lên/Xuống, Enter, Space, Escape) và chạm cảm ứng trên mobile. Thay thế toàn bộ dropdown trong app (số người mỗi lượt trên thanh điều khiển, chọn mode, chọn cỡ hiển thị kết quả, chọn danh sách, chọn giới tính thành viên).
4. **Quản lý ảnh đại diện & nhân vật dựng sẵn (Presets)**:
   - Thêm nút `🎨` chọn nhanh 5 nhân vật dựng sẵn siêu cute: Bò sữa (`cow`), Mèo mướp (`cat`), Thỏ trắng (`rabbit`), Vịt vàng (`duck`), Gấu nâu (`bear`) qua popover trực quan.
   - Hỗ trợ tải tệp ảnh riêng (`📷`), dán ảnh/Data URL (`📋`), và xóa ảnh (`✕`).
   - Hiển thị thumbnail nhỏ gọn, đẹp mắt ngay cạnh tên thành viên trong bảng.

---

## 2. Danh Sách Tệp Đã Thay Đổi / Tạo Mới
- `src/ui/custom-dropdown.ts`: Component Dropdown hoạt hình và helper thay thế `<select>`.
- `src/ui/avatar-presets.ts`: Định nghĩa và helper quản lý 5 vector preset characters và API avatar (`listPresets`, `setPreset`, `setAvatar`, `clearAvatar`).
- `src/ui/result-modal.ts`: Bổ sung tỉ lệ máy chiếu `scale-projector`, quản lý phím Space/Esc và nút chuyển cỡ hiển thị.
- `src/ui/settings-modal.ts`: Sử dụng `CustomDropdown`, thêm cài đặt cỡ popup kết quả và công tắc phím Space.
- `src/ui/list-modal.ts`: Sử dụng `CustomDropdown`, thêm nút popover chọn preset `🎨`, tích hợp `setAvatar`/`clearAvatar`.
- `src/ui/overlay.ts`: Sử dụng `replaceSelectWithDropdown` cho ô chọn số người mỗi lượt trên thanh điều khiển.
- `src/ui/index.css`: Bổ sung CSS styles cho custom dropdowns, scale-projector modal classes, và preset picker popover.

---

## 3. Kết Quả Kiểm Thử & Tiêu Chuẩn Kỹ Thuật
- `npm run lint`: **0 lỗi** (0 errors, 30 warnings kế thừa từ test mocks cũ).
- `npm test`: **88/88 test cases PASSED** trên toàn bộ 15 test suites (bao gồm `world`, `ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`, `phase3b-group-d`, `core`, `phase7`).
- `npm run build`: Hoàn tất thành công trong 3.80s, bundle TypeScript strict sạch sẽ.
