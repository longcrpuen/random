# TIẾN ĐỘ TRIỂN KHAI PHASE 3i

Theo dõi tiến độ thực hiện theo `docs/phases/3i.md` và quy tắc `docs/handoff/OPS_RULES.md`.

## KHỞI TẠO & VẬN HÀNH (MỤC O0)
- [x] O0 Cache-busting Service Worker, Dấu phiên bản build & OPS_RULES.md
  Commit `243e7b4`. Kiểm chứng: cấu hình Vite define inject __BUILD_TIME__ và __BUILD_COMMIT__ qua child_process; tạo module src/core/build-info.ts; src/main.ts tự động hủy đăng ký Service Worker và xóa toàn bộ CacheStorage trên localhost/preview để luôn thấy bản build mới ngay khi chạy preview; public/sw.js lắng nghe SKIP_WAITING và dọn sạch cache cũ; hiển thị dấu phiên bản build (#debug-build-badge) trong menu Debug và console log; tạo quy tắc vận hành docs/handoff/OPS_RULES.md; 5/5 tests test/phase3i-o0.test.ts PASS, build 100% xanh.

## MỐC I: UFO, NGƯỜI BỊ HÚT, BẢNG TÊN
- [ ] I1 Làm lại UFO trong app theo đúng sandbox/ufo.html (10 tầng layer, SVG chuẩn id assembled-svg, bò phi công, cửa elip vàng, 10 bóng đèn, ăng-ten gấp khúc)
- [ ] I2 Người bị hút lên đúng là chính người đó (1 sprite duy nhất bay lên, không bản sao/nhấp nháy, halo tĩnh phía sau, giữ pose khóa)
- [ ] I3 Bảng tên tập trung (áp dụng mọi chế độ: bubbles.focus(chosenIds) / clearFocus(), chỉ hiện tên người trúng trong pha action)

## MỐC J: SÓNG THẦN VÀ MÁY GẮP
- [ ] J1 Sóng thần phủ kín hai bên (mở rộng >= 15% bề rộng thực, không lộ nền gốc ở 1080p, 2560x1080, 1366x768 và fullscreen)
- [ ] J2 Sóng thần: bong bóng có người, nổ và người rơi thật (mỗi bong bóng có 1 người con, nổ pop_i rồi người rơi fall_i tiếp đất có co gối)
- [ ] J3 Máy gắp: không trượt quá 1 lần (càng bám theo mục tiêu đứng yên, hụt có chủ ý tối đa 1 lần theo dramaLevel, gắp thật luôn trúng)

## MỐC K: NGƯỜI ĐI NGƯỢC
- [ ] K1 Người đi ngược (kiểm tra hình học không gian thế giới: chân chạm đất trượt ngược chiều đi, đầu nghiêng cùng chiều đi, tay đối xứng, tóc bay ra sau; walk-strip.png)

## MỐC L: XE BUÝT VÀ NỀN
- [ ] L1 Xe buýt không bị lòi / sai lớp (phòng xem xe buýt, cắt mask, chạy trên lòng đường sau vỉa hè)
- [ ] L2 Bố trí vật thể nền theo slot, không đè nhau (slot trên vỉa hè, diện tích giao nhau <= 5% ở mọi khung nhìn)
- [ ] L3 Tất cả cây đồng bộ hoa anh đào (3 biến thể StyleKit vector cute, cùng thân nâu mận, bảng màu hồng tokens)
- [ ] L4 Chân Nhà Văn hóa và Tòa A2 không bị cụt (sân trước bậc thềm/bồn cây, đáy công trình cao hơn lòng đường >= 2% H)

## MỐC M: BẢNG KẾT QUẢ MỘT CHẾ ĐỘ
- [ ] M1 Bảng kết quả một chế độ (bỏ Máy chiếu và Lớn, chỉ dùng bố cục Vừa tự thích nghi cỡ chữ và lưới theo N, không ngắt giữa từ, font >= 24px)

## KẾT THÚC
- [ ] K1 Kiểm chuẩn toàn diện và FINAL_3I.md
