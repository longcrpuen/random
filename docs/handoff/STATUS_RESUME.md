# Trạng Thái Khôi Phục & Bàn Giao Dự Án (Phase 3g — Hoàn Tất Mốc 2)

## 1. Trạng Thái Hiện Tại
- **Nhánh:** `implement_phase_3g`
- **Tình trạng:** **HOÀN TẤT 100% MỐC 1 (ỔN ĐỊNH) VÀ MỐC 2 (LỖI HÌNH ẢNH)**:
  - **Mục 2.1:** Công thức StyleKit nét nhân vật và động vật kẹp theo chiều cao hiển thị `[1.5, 3.0]` px ở 1080p, nét chi tiết 60%, bù trừ phóng to ở cả 3 cỡ Vừa (1.0x), Lớn (1.35x), Rất lớn (1.7x). (Commit `e1013ee`, test 8/8 pass).
  - **Mục 2.2:** Sửa triệt để lỗi đường chéo tháp trụ Tòa A2 (`cylindricalTower`) thành hình trụ chuẩn: hình chữ nhật bo + nắp elip đỉnh (closed shape) + nan sọc gom path, loại bỏ hoàn toàn đường arc mở gây stroke chéo lòi ra. (Commit `3138a8c`, test 4/4 pass).
  - **Mục 2.3:** Bàn ghế quán nước "Stanford Phố Vọng" và Trạm xe buýt 207 chuyển xuống vỉa hè (`props`), cùng sắp xếp độ sâu `sortDepth` theo đường chân `footY` với người đi bộ; áp dụng Manifest 5 tầng không gian chuẩn: Nền xa < Nền giữa < Lòng đường (`roadLayer` + xe buýt) < Vỉa hè (`streetLayer` + `charactersContainer`) < Tiền cảnh (`foregroundLayer`); khẳng định xe buýt chạy ngang trên lòng đường không bao giờ đè/lòi qua cây, cột, người. (Commit `a9cf3fa`, test 4/4 pass).
  - **Mục 2.4:** Khử triệt để chữ mờ trên ghế đá, xe bán hàng, trạm xe buýt, xe buýt và Stanford Phố Vọng: tích hợp `getEffectiveTextResolution` tính `resolution` theo `devicePixelRatio` x tỉ lệ hiển thị (2.0 đến 4.0), bật `roundPixels = true` và làm tròn số nguyên tọa độ tránh nội suy nửa pixel ở 1080p, 4K và zoom 125%. (Commit `0533ad6`, test 6/6 pass).
- **TypeScript:** 0 lỗi compilation (`npx tsc --noEmit` PASS).
- **Test Suite:** 654/654 tests PASS qua 35 tệp kiểm thử (`npm test` PASS 100%).
- **Production Build:** `npm run build` thành công trong 3.57s sạch sẽ.
- **FPS Thực Tế:** 86-123 FPS ổn định trên bản production preview, 0 lỗi timeout, 0 lỗi console, sức khỏe cảnh 12/12 hoàn hảo.

## 2. Việc Còn Lại
- **Mốc 3: Tính năng & nền** (3.1 Vòng quay chọn kiểu bốc; 3.2 Nền tone hồng ấm, mặt trời chuyển động, mây trôi; 3.3 Cây anh đào tán hồng & cánh hoa rơi lay theo gió; 3.4 Bồ câu và gà đặc trưng NEU).
- **Mốc 4: UI kết quả** (4.1 Thẻ kết quả máy chiếu liền lạc, fit-text, lưới N>1, cute confetti/tim).
- **Mốc 5: Hiệu năng** (5.1-5.4 Đo tần số quét, Graphic Quality preset, Atlas/ParticleContainer/HashGrid, tài liệu perf.md).

## 3. Bước Kế Tiếp
- Bắt đầu triển khai **MỐC 3 — Mục 3.1: Vòng quay chọn kiểu bốc (chế độ Bất ngờ)**.
