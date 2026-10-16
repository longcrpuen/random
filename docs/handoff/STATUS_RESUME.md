# Trạng Thái Khôi Phục & Bàn Giao Dự Án (Phase 3g — Hoàn Tất Mốc 3)

## 1. Trạng Thái Hiện Tại
- **Nhánh:** `implement_phase_3g`
- **Tình trạng:** **HOÀN TẤT 100% MỐC 1 (ỔN ĐỊNH), MỐC 2 (LỖI HÌNH ẢNH) VÀ MỐC 3 (TÍNH NĂNG & NỀN)**:
  - **Mục 3.1 (Vòng quay chọn kiểu bốc - Chế độ "Bất ngờ"):** Module `src/ui/surprise-roulette.ts` cuộn slot qua các mode khả dụng, chậm dần dừng đúng mode chốt trước bằng RNG, âm thanh `playWheelTick`/`playFanfare`, banner to rõ cho máy chiếu. Test `test/phase3g-surprise-roulette.test.ts` (3/3 pass). (Commit `65e42af`).
  - **Mục 3.2 (Nền tone hồng & Mặt trời hoạt hình):** Module `src/world/scene/pink-theme.ts` tạo bầu trời gradient hồng đào-hồng phấn 16 dải siêu rộng, mặt trời hoạt hình chuyển động vòng cung/nhấp nhô và xoay tia sáng tỏa nắng phong cách StyleKit (tự giữ tĩnh khi `reducedEffects`), lớp phủ color grade ấm hồng mỏng nhẹ bảo toàn 100% màu vàng bơ Hội trường A & kính xanh Tòa A2, phối hợp hoàn hảo với `backdrop.setEffect` (dim/blackout làm dịu mặt trời, wind gia tốc mây trôi). Test `test/phase3g-pink-backdrop.test.ts` (6/6 pass). (Commit `5cc89f8`).
  - **Mục 3.3 (Cây anh đào tán hồng & cánh hoa rơi lay theo gió):** Thêm `createCherryBlossomTree` và `createCherryBlossomBranch` trong `src/world/props.ts` với tán hồng bồng bềnh nhiều tầng StyleKit xếp lớp chuẩn vỉa hè; cành anh đào tiền cảnh rủ 2 góc ngoài không che trung tâm; module `src/world/scene/sakura-petals.ts` quản lý cánh hoa rơi nhẹ dùng TypedArray Float32Array 1 draw call, tự bay cuốn theo gió `backdrop.setEffect('wind')`. Test `test/phase3g-cherry-trees.test.ts` (6/6 pass). (Commit `d0bd6bc`).
  - **Mục 3.4 (Chim bồ câu và gà đặc trưng NEU):** Bổ sung case `'pigeon'` trong `src/world/character/creature.ts` chuẩn StyleKit (lông xám/trắng, ngực cổ ánh tím sen, chân hồng, mỏ nhọn); tạo `src/world/scene/neu-fauna.ts` quản lý đàn bồ câu nhỏ (3 con) mổ đất gật gù, đi lạch bạch, bay vút lên khi hoảng rồi sà xuống đất; đàn gà (1 gà trống mào to vểnh cao, 1 gà mái tròn xinh) đi kiếm mồi; cả 5 con đăng ký vào `world.actors` chịu mọi hiệu ứng (`panic`, `lift`, `wind`...), đi đúng hướng (Mục 1.5), luôn nằm trong `stage.bounds`. Test `test/phase3g-neu-fauna.test.ts` (6/6 pass). (Commit `3aac020`).
- **Kiểm chứng toàn phiên 18 lượt (`scripts/verify-session.mjs`):**
  - 18/18 lượt PASS 100% (ufo, claw, tsunami, pelican, aura-dog, surprise x N=1, 5, 15).
  - 0 lỗi Timeout (0 lần kích hoạt chốt chặn watchdog).
  - 0 lỗi Console / Uncaught / Exception.
  - 18/18 cảnh khỏe hoàn hảo, FPS trung bình 95.7 FPS trên màn hình 141 Hz.
- **TypeScript:** 0 lỗi compilation (`npx tsc --noEmit` PASS).
- **Test Suite:** 663/663 tests PASS qua 37 tệp kiểm thử (`npm test` PASS 100%).
- **Production Build:** `npm run build` thành công sạch sẽ.

## 2. Việc Còn Lại
- **Mốc 4: UI kết quả** (4.1 Thẻ kết quả máy chiếu liền lạc, fit-text mận đậm có bóng nhẹ, lưới thẻ N>1, cute confetti/tim).
- **Mốc 5: Hiệu năng 120 FPS** (5.1-5.4 Đo tần số quét, Graphic Quality preset, Atlas/ParticleContainer/HashGrid, tài liệu perf.md).

## 3. Bước Kế Tiếp
- Bắt đầu triển khai **MỐC 4 — Mục 4.1: UI kết quả bố cục liền lạc**.
