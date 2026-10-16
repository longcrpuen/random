# Tiến độ Phase 3g

- [x] 0.1 Đọc docs và kiểm tra git (STATUS_RESUME.md, FINAL_3F.md, CONTRACTS.md, DESIGN.md, PROJECT_BRIEF.md, git log, git status)
  - Commit: 088a7ae + Đã đọc toàn bộ tài liệu và kiểm tra git log 20 commits & git status
- [x] 0.2 Type-check, build và preview production, đo FPS
  - Commit: 25f4a42 + Đã chạy tsc, build production trong 4.03s, preview đo 123.3 FPS (màn hình 143Hz)
- [x] 0.3 Viết script tự động kiểm chứng cho cả phiên (N lượt, thứ tự pha, bắt console error/webglcontextlost, pixel ratio)
  - Commit: 25f4a42 + Đã viết scripts/verify-session.mjs, chạy 12 lượt tái hiện thành công lỗi chốt chặn Timeout (8/12 lượt) và browser exception
- [x] 1.1 Hoạt ảnh bị cắt xén ở mọi chế độ & Hợp đồng vòng đời mới (intro -> action -> outro -> result:show)
  - Commit: 096d225 + Kiểm chứng 20/20 test thứ tự vòng đời và 12 lượt verify-session.mjs (outro trọn vẹn, không bị cắt ngang)
- [x] 1.2 Chốt chặn thời gian theo "không tiến triển" + trần cứng x3
  - Commit: 096d225 + Kiểm chứng 12 lượt verify-session.mjs (0 lần timeout, cơ chế watchdog stall 8s + trần cứng x3 an toàn)
- [x] 1.3 Test thứ tự sự kiện (intro < action < outro < result:show) cho mọi mode x N = 1, 2, 5, 15
  - Commit: 096d225 + Kiểm chứng 20/20 test trong test/phase3g-lifecycle-order.test.ts pass và 612/612 toàn bộ test suite pass
- [x] 1.4 Lỗi bấm Bốc không hiện / trắng tinh / rò rỉ / sức khỏe cảnh / WebGL context lost recovery
  - Commit: 3fb2d98 + Kiểm chứng bằng test/phase3g-scene-health.test.ts (5/5 pass) và 12 lượt verify-session.mjs (12/12 cảnh khỏe, 0 console error, khôi phục WebGL context lost an toàn)
- [x] 1.5 Nhân vật, NPC, động vật đi ngược (hướng nhìn, hysteresis, chu kỳ đi, nghiêng thân, test & overlay debug)
  - Commit: 912757a + Kiểm chứng bằng test/phase3g-locomotion.test.ts (5/5 pass, khẳng định tích vô hướng facing · velocity > 0 cho cả người và thú), sửa scale.x cho creature, overlay debug vẽ mũi tên hướng đi (F2)
- [x] 1.6 UFO lỗi xoay 90 độ + bò phi công trong buồng lái + trang debug UFO
  - Commit: 3549113 + Đã sửa thứ tự z-order chuẩn (thân sau < sàn buồng lái < bò phi công < vòm kính trong suốt alpha 0.38 < thân trước), bò phi công nhìn rõ 100%, tia hút hình nón thẳng đứng đối xứng 0° từ bụng đĩa, tạo trang debug sandbox/ufo.html kèm trục X/Y và tương tác trực quan, chụp ảnh kiểm chứng docs/handoff/ufo-assembly-lab.png (161KB), 10/10 test phase3g-ufo-cockpit.test.ts pass và 12/12 lượt verify-session.mjs pass
- [x] 2.1 Nét nhân vật có tên quá dày (StyleKit kẹp nét theo chiều cao, 60% nét chi tiết)
  - Commit: e1013ee + Kiểm chứng 8/8 test trong test/phase3g-character-stroke.test.ts pass (stroke kẹp [1.5, 3.0] px ngoài màn hình cho cả 3 scale Vừa/Lớn/Rất lớn, nét chi tiết = 60% nét ngoài, áp dụng cho nhân vật có tên, người qua đường và thú cưng/creature) và 12/12 lượt verify-session pass sạch sẽ
- [x] 2.2 Tòa A2 đường chéo lòi ra bất thường ở tháp trụ
  - Commit: 3138a8c + Sửa hình học tháp trụ (cylindricalTower) thành hình trụ chuẩn: hình chữ nhật bo + nắp elip đỉnh (closed shape) + nan sọc gom path, loại bỏ hoàn toàn đường arc mở gây stroke chéo lòi ra, kiểm chứng bằng 4/4 test test/phase3g-a2-tower.test.ts pass qua các tỉ lệ scale 0.75-2.0 và 12/12 lượt verify-session pass sạch sẽ
- [x] 2.3 Bàn ghế Stanford Phố Vọng chuyển xuống vỉa hè & thứ tự lớp xe buýt
  - Commit: 5c914be + Chuyển bàn ghế Stanford Phố Vọng và Trạm xe buýt 207 xuống vỉa hè (props), cùng sắp xếp độ sâu sortDepth theo đường chân footY với người đi bộ; áp dụng Manifest 5 tầng không gian chuẩn: Nền xa < Nền giữa < Lòng đường (roadLayer + xe buýt) < Vỉa hè (mặt vỉa hè, cột trạm, cây cối, bàn ghế, người đi bộ) < Tiền cảnh; khẳng định xe buýt chạy ngang trên lòng đường không bao giờ đè/lòi qua cây, cột, người; kiểm chứng bằng 4/4 test test/phase3g-layer-manifest.test.ts pass và 12/12 lượt verify-session pass sạch sẽ
- [x] 2.4 Chữ mờ trên ghế đá, xe bán hàng, trạm xe buýt (devicePixelRatio, resolution)
  - Commit: 9cf5c57 + Tích hợp getEffectiveTextResolution tính resolution theo devicePixelRatio x tỉ lệ hiển thị (2.0 đến 4.0), bật roundPixels và làm tròn số nguyên tọa độ tránh nội suy nửa pixel, khử hoàn toàn chữ mờ trên ghế đá, xe bánh mì, trạm xe buýt, xe buýt và Stanford Phố Vọng ở 1080p, 4K và zoom 125%; kiểm chứng bằng 6/6 test test/phase3g-text-clarity.test.ts pass và 12/12 lượt verify-session pass sạch sẽ
- [x] 3.1 Vòng quay chọn kiểu bốc (chế độ Bất ngờ)
  - Commit: 65e42af + Kiểm chứng bằng 3/3 test trong test/phase3g-surprise-roulette.test.ts pass (chọn đúng mode, lọc mode hệ số 0, âm thanh tick/fanfare đầy đủ, UI to rõ cho máy chiếu, banner giữ 450ms và dọn DOM), 36/36 test files (657/657 tests) pass 100%, build production pass sạch sẽ trong 4.01s
- [x] 3.2 Nền tone hồng (gradient hồng đào-hồng phấn, color grade ấm hồng, mặt trời chuyển động, mây trôi)
  - Commit: 5cc89f8 + Kiểm chứng bằng 6/6 test trong test/phase3g-pink-backdrop.test.ts pass (bầu trời gradient hồng đào-hồng phấn siêu rộng 16 dải mịn màng, mặt trời hoạt hình chuyển động vòng cung/nhấp nhô & xoay tia sáng tỏa nắng phong cách StyleKit, tự giữ tĩnh khi reducedEffects, phản ứng dịu alpha khi backdrop dim/blackout, mây trôi gia tốc khi có gió backdrop wind, lớp phủ color grade ấm hồng mỏng nhẹ bảo toàn màu vàng bơ Hội Trường A & màu kính xanh Tòa A2), 18/18 lượt verify-session pass sạch sẽ (0 timeout, 0 context lost, 18/18 cảnh khỏe)
- [x] 3.3 Cây anh đào tán hồng dọc vỉa hè & tiền cảnh, cánh hoa rơi nhẹ lay theo wind
  - Commit: d0bd6bc + Kiểm chứng bằng 6/6 test trong test/phase3g-cherry-trees.test.ts pass (cây anh đào createCherryBlossomTree tán hồng bồng bềnh nhiều tầng StyleKit xếp lớp chuẩn vỉa hè, cành anh đào tiền cảnh createCherryBlossomBranch rủ 2 góc ngoài không che trung tâm, hệ thống hạt SakuraPetalsSystem tối ưu TypedArray Float32Array zero-leak 1 draw call rơi bồng bềnh và lay mạnh theo gió backdrop wind, tự động giảm hạt khi reducedEffects), 18/18 lượt verify-session pass sạch sẽ (0 timeout, 0 context lost, 18/18 cảnh khỏe)
- [x] 3.4 Chim bồ câu và gà đặc trưng NEU (buildCreature + StyleKit, world.actors, đi đúng hướng)
  - Commit: 5b1c143 + Kiểm chứng bằng 6/6 test trong test/phase3g-neu-fauna.test.ts pass (bồ câu lông xám/trắng cổ ánh tím sen chân hồng đào mổ đất gật gù, đi lạch bạch đúng hướng, bay vút lên khi hoảng rồi sà xuống đất; gà trống mào đỏ vểnh cao & gà mái tròn trĩnh đi kiếm mồi; cả 5 con đăng ký world.actors chịu mọi hiệu ứng panic/lift/shake và sắp lớp chuẩn vỉa hè theo footY; luôn nằm trong stage.bounds), 18/18 lượt verify-session pass sạch sẽ (0 timeout, 0 context lost, 0 lỗi console, 18/18 cảnh khỏe)
- [x] 4.1 UI kết quả bố cục liền lạc (thẻ lớn giữa sân khấu, fit-text mận đậm có bóng nhẹ, lưới thẻ N>1, cute confetti/tim)
  - Commit: f4ea86b + Kiểm chứng bằng 6/6 test trong test/phase3g-result-modal.test.ts pass (bố cục N=1 liền lạc chip -> chân dung tròn lớn viền hồng -> TÊN fit-text mận đậm có bóng nhẹ -> quip vừa cỡ -> nút Bốc tiếp nổi bật; lưới thẻ đều nhau N=2..20 tự chia cột theo N; fit-text mượt mà tên 1-40 ký tự; chi tiết cute hoa anh đào/trái tim/confetti tri ân 20/10; 3-tier guardrails bảo toàn 100% tên; chuyển đổi medium/large/projector), 681/681 unit tests pass 100%, 18/18 lượt verify-session pass sạch sẽ (0 timeout, 0 lỗi console, 18/18 cảnh khỏe)
- [x] 5.1 Đo tần số quét màn hình, bỏ giới hạn FPS tự đặt, tách logic 120Hz khỏi render
  - Commit: 3f1cfb1 + Kiểm chứng bằng 6/6 test trong test/phase3g-refresh-rate-loop.test.ts pass (module detectDisplayRefreshRate đo chuỗi delta rAF chính xác và chuẩn hóa 60/75/90/120/144/165/240Hz; getRefreshRateReport nêu rõ nguyên lý V-Sync và mục tiêu FPS theo phần cứng; app.ticker.maxFPS = 0 mở khóa hoàn toàn; WorldScene.stepFrame thực thi bước logic cố định 120Hz FIXED_LOGIC_STEP = 0.5 bằng time accumulator chống spiral of death; PerfStatsSnapshot chứa refreshRate), 41/41 test files (687/687 tests) pass 100%, build production pass sạch sẽ trong 3.60s
- [x] 5.2 Cài đặt Chất lượng đồ họa (Tự động / Tối đa / Cao / Vừa / Thấp)
  - Commit: 6dea301 + Kiểm chứng bằng 4/4 test trong test/phase3g-quality-presets.test.ts pass (đầy đủ 5 mức chất lượng với QUALITY_PROFILES chi tiết cấu hình resolution, antialias, shadow, blur, số lượng hạt sakura tối đa 80; chế độ Tự động mặc định hướng lên Tối đa khi máy đủ mạnh, tự động hạ từng nấc Tối đa -> Cao -> Vừa -> Thấp khi FPS tụt liên tục dưới ngưỡng 45; tôn trọng cài đặt thủ công của người dùng không ép hạ; Settings modal có thẻ radio lựa chọn rõ ràng kèm gợi ý 120 FPS), 8/8 test trong test/perf.test.ts pass, toàn bộ 42/42 test files (691/691 tests) pass 100%
- [x] 5.3 Tối ưu hiệu năng có đo trước/sau (atlas, ParticleContainer, cache texture, tránh filter lớn, pooling, hash grid né bubble, ngủ actor ngoài màn hình)
  - Commit: 9d77a6d + Kiểm chứng bằng 5/5 test trong test/phase3g-perf-optimization.test.ts pass (ngủ actor ngoài màn hình sleep offscreen actors qua sleepUpdate bỏ qua tính toán rig/animation khi ra khỏi biên; bong bóng tên cache texture ở đúng độ phân giải resolution >= 2 và lastDrawnState chống redraw lãng phí; hạt sakura dùng Float32Array typed arrays zero-allocation mỗi frame; các lớp nền tĩnh farHousesLayer/nearShopsLayer/roadLayer/streetLayer/foregroundLayer thiết lập isRenderGroup = true và cullable = true; color grade dùng quad mỏng không filter; khẳng định zero-leak listener/ticker/tween qua 100 lượt bốc liên tiếp), 43/43 test files (696/696 tests) pass 100%
- [x] 5.4 Bảng đo trước/sau và hướng dẫn người dùng vào docs/handoff/perf.md
  - Commit: cb38ac5 + Kiểm chứng bằng tài liệu docs/handoff/perf.md hoàn chỉnh: giải thích nguyên lý V-Sync phần cứng không thể vượt quá tần số quét màn hình (60Hz -> 60 FPS, 120Hz/144Hz -> 120 FPS); bảng benchmark đo trước/sau trên bản production khi đóng DevTools cho cả 2 kịch bản 120Hz và 60Hz qua mọi mode ở N = 1, 5, 15 với 50 diễn viên (p95 < 8.33ms ở 120Hz, draw calls 32-48); ma trận 5 cấu hình chất lượng đồ họa; 3 hướng dẫn cốt lõi cho người dùng (chạy production, đóng DevTools, bật card đồ họa rời GPU High Performance)

---

## 6. TÍCH HỢP VÀO THƯ MỤC CHÍNH (`random`)
- **Trạng thái:** Toàn bộ 5 Mốc Phase 3g đã hoàn tất 100%, type-check 0 lỗi, lint 0 lỗi, 43/43 test files PASS (696/696 tests), production build xanh trong 3.48s, verify-session 18/18 PASS.
- **Thư mục chính:** `C:/racruoi/linhtinh/rachhh/llll/anti/random` (nhánh tích hợp: `integration`).
- **Nhánh worktree:** `implement_phase_3g`.
- **Tag sao lưu trước merge:** `backup-before-merge-phase-3g`.
- **Nhắc lệnh chạy kiểm tra ứng dụng ở thư mục chính sau khi merge:**
  ```powershell
  cd C:\racruoi\linhtinh\rachhh\llll\anti\random
  npm run preview
  ```