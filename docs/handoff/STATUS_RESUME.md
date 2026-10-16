# Trạng Thái Khôi Phục & Bàn Giao Dự Án (Phase 3g — Hoàn Tất Mốc 1)

## 1. Trạng Thái Hiện Tại
- **Nhánh:** `implement_phase_3g`
- **Tình trạng:** **HOÀN TẤT TOÀN BỘ MỐC 1 (ỔN ĐỊNH)**:
  - 1.1: Hợp đồng vòng đời mới `intro -> action -> outro -> result:show` (outro >= 0.8s) trọn vẹn ở cả 5 mode.
  - 1.2: Chốt chặn thời gian theo "không tiến triển" (8s stall watchdog) + trần cứng x3 an toàn.
  - 1.3: Bộ test thứ tự sự kiện cho mọi mode x N = 1, 2, 5, 15 (20/20 test pass, 0 rò rỉ ticker/tween).
  - 1.4: Tự phục hồi WebGL Context Lost và kiểm tra sức khỏe cảnh `assertSceneHealth` (12/12 lượt sạch sẽ, 0 console error).
  - 1.5: Module `locomotion.ts` đồng nhất hướng nhìn, hysteresis chống rung, chu kỳ đi và độ nghiêng thân về trước, test dot product > 0 và overlay F2.
  - 1.6: Tách z-order UFO chuẩn xác: thân sau < sàn buồng lái < Bò Phi Công < vòm kính trong suốt alpha 0.38 < thân trước ôm mép; Bò phi công to rõ 100%, tia hút hình nón thẳng đứng đối xứng 0°, trang debug `sandbox/ufo.html` kèm trục X/Y, ảnh chụp kiểm chứng `docs/handoff/ufo-assembly-lab.png` (161KB).
- **TypeScript:** 0 lỗi compilation (`npx tsc --noEmit` PASS).
- **Test Suite:** 632/632 tests PASS qua 31 tệp kiểm thử (`npm test` PASS).
- **Production Build:** `npm run build` thành công trong 5.24s sạch sẽ.
- **FPS Thực Tế:** 123.3 FPS ổn định trên bản production preview.

## 2. Việc Còn Lại
- **Mốc 2: Lỗi hình ảnh** (2.1 Nét nhân vật theo chiều cao hiển thị; 2.2 Tháp trụ tòa A2; 2.3 Bàn ghế Stanford vỉa hè & xe buýt; 2.4 Khử chữ mờ).
- **Mốc 3: Tính năng & nền** (3.1 Vòng quay chọn kiểu bốc; 3.2 Bầu trời hồng, mặt trời trôi; 3.3 Cây anh đào & cánh hoa; 3.4 Bồ câu và gà NEU).
- **Mốc 4: UI kết quả** (4.1 Thẻ kết quả máy chiếu liền lạc, fit-text, lưới N>1).
- **Mốc 5: Hiệu năng** (5.1-5.4 FPS 120Hz, Graphic Quality preset, Atlas/ParticleContainer/HashGrid, tài liệu perf.md).

## 3. Bước Kế Tiếp
- Bắt đầu triển khai **MỐC 2 — Mục 2.1: Nét nhân vật có tên quá dày (StyleKit kẹp nét theo chiều cao hiển thị, 60% nét chi tiết)**.
