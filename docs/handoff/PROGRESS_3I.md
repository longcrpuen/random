# TIẾN ĐỘ TRIỂN KHAI PHASE 3i

Theo dõi tiến độ thực hiện theo `docs/phases/3i.md` và quy tắc `docs/handoff/OPS_RULES.md`.

## KHỞI TẠO & VẬN HÀNH (MỤC O0)
- [x] O0 Cache-busting Service Worker, Dấu phiên bản build & OPS_RULES.md
  Commit `243e7b4`. Kiểm chứng: cấu hình Vite define inject __BUILD_TIME__ và __BUILD_COMMIT__ qua child_process; tạo module src/core/build-info.ts; src/main.ts tự động hủy đăng ký Service Worker và xóa toàn bộ CacheStorage trên localhost/preview để luôn thấy bản build mới ngay khi chạy preview; public/sw.js lắng nghe SKIP_WAITING và dọn sạch cache cũ; hiển thị dấu phiên bản build (#debug-build-badge) trong menu Debug và console log; tạo quy tắc vận hành docs/handoff/OPS_RULES.md; 5/5 tests test/phase3i-o0.test.ts PASS, build 100% xanh.

## MỐC I: UFO, NGƯỜI BỊ HÚT, BẢNG TÊN
- [x] I1 Làm lại UFO trong app theo đúng sandbox/ufo.html (10 tầng layer, SVG chuẩn id assembled-svg, bò phi công, cửa elip vàng, 10 bóng đèn, ăng-ten gấp khúc)
  Commit `f3c27e4`. Kiểm chứng: tạo sandbox/ufo-compare.html đối chiếu trực quan SVG và canvas; ufo-actor.ts cấu trúc đúng 10 layer khớp 100% mảng UFO_LAYERS từ sau ra trước; buồng lái đặt tại (0, -32) thấy trọn vẹn đầu, sừng vàng, kính aviator, 2 móng, bàn điều khiển và cần gạt; vòm kính elip rx=108 ry=70; thân đĩa trước che đáy vòm kính tại y=0; ăng-ten gấp khúc 3 đoạn chóp cầu sen; cửa bụng elip vàng rx=86 ry=26 có iris mở dần theo hatchOpen (0..1); đúng 10 bóng neon đổi màu neon quanh thân đĩa; test tự động test/phase3i-i1.test.ts PASS 11/11 tests, toàn bộ 54 test files (780 tests) PASS 100%, build production thành công.
  Quan sát bằng lời qua view_file từ 4 ảnh evidence:
  - ảnh docs/handoff/evidence/01_hover_closed.png: đĩa bay lơ lửng, đỉnh ăng-ten cách mép trên > 4% an toàn, vòm kính elip trong suốt có 2 vệt highlight, bò phi công ngồi vững chãi lộ rõ toàn bộ đầu/sừng/kính/móng/cần gạt và bàn điều khiển trên mép thân đĩa trước, vòng 10 bóng đèn neon sáng rõ 5 màu, cửa bụng elip vàng đóng kín có dấu thập và vòng tròn tâm, bóng đổ vỉa hè chuẩn.
  - ảnh docs/handoff/evidence/02_lever_pull.png: bò phi công đổi mood 'pull', mắt chăm chú, hai móng ghì cần gạt nghiêng 30 độ về phía trước (động tác thật lever_pull), cửa bụng vẫn đóng trước khi phát tia.
  - ảnh docs/handoff/evidence/03_hatch_open_beam.png: cửa bụng mở khẩu độ iris 85% phát sáng các tầng mint/vàng/trắng, nón plasma tia hút thẳng đứng đối xứng tâm rọi xuống đất có các vòng năng lượng xoáy, bò nắm cần, 10 bóng đèn neon sáng rực.
  - ảnh docs/handoff/evidence/04_suction_active.png: cửa bụng mở 100%, bò đổi mood 'cheer' giơ 2 móng reo mừng, tia hút rọi đất, nhân vật người bị hút lên bằng sprite thật duy nhất trong tư thế pose khóa holdSkirt đạp chân tự nhiên (cấm squash/stretch), bubble tên phóng to nổi bật.
- [x] I2 Người bị hút lên đúng là chính người đó (1 sprite duy nhất bay lên, không bản sao/nhấp nháy, halo tĩnh phía sau, giữ pose khóa)
  Commit `dc0abe8`. Kiểm chứng: gán triệt để `sprite.isControlled = true` ngay khi vào pha hút để CrowdManager không clamp tọa độ xuống đất (nguyên nhân gốc gây tranh chấp vị trí và nhấp nháy bóng ma); chuyển chính sprite thật vào suctionContainer; ẩn bóng chân gắn liền và thay bằng bóng đổ trên mặt đất `victimGroundShadows` thu nhỏ dần theo tiến trình `(1 - progress)`; halo tĩnh ánh vàng ấm (`alpha: 0.45`) viền hồng mềm (`alpha: 0.60`) nằm SAU người, không dao động alpha sine wave; giữ pose khóa (`holdSkirt` cho nữ, `armsUp`/`coverBoxers` cho nam, `flail` cho khác/thú); độ trong suốt sprite duy trì ổn định 1.0; dọn sạch và hoàn trả `isControlled = false` khi nuốt hoặc kết thúc/abort; 10/10 tests test/phase3i-i2.test.ts PASS, toàn bộ 55 test files (790 tests) PASS 100%, build production thành công.
  Quan sát bằng lời qua view_file từ ảnh docs/handoff/evidence/I2-single-sprite-suction.png:
  - ảnh docs/handoff/evidence/I2-single-sprite-suction.png: thấy đúng 1 sprite nạn nhân duy nhất đang bay lên giữa nón tia hút hướng về cửa bụng đĩa mở toang, nhân vật giữ pose khóa holdSkirt đạp chân tự nhiên (tỷ lệ chuẩn, không méo hình), quầng sáng halo vàng viền hồng dịu tỏa tĩnh phía sau người; tại vị trí đứng cũ dưới mặt đất không còn bất kỳ bản sao nào ngoài bóng đổ nhỏ dần và mờ đi; bò phi công trong buồng lái giơ 2 móng reo mừng cheer, 10 bóng đèn neon và ăng-ten đỉnh sắc nét.
- [x] I3 Bảng tên tập trung (áp dụng mọi chế độ: bubbles.focus(chosenIds) / clearFocus(), chỉ hiện tên người trúng trong pha action)
  Commit `76ebbba`. Kiểm chứng: tạo BubbleController tại src/world/bubble-controller.ts quản lý tập trung bảng tên toàn cục với API bubbles.focus(chosenIds) và bubbles.clearFocus(); tự động lắng nghe pick:chosen từ Engine để kích hoạt focus và round:end / modal:result:close để khôi phục; tích hợp CrowdManager.applyBubbleFocus và clearBubbleFocus; cập nhật CrowdManager.updateBubbles bám theo tọa độ global của người bị điều khiển kể cả khi reparented; tích hợp SpeechManager dọn sạch và chặn thoại người ngoài danh sách chosen trong lúc focus; sửa lỗi PersonSprite.update ghi đè tọa độ root khi isControlled=true; 13/13 tests test/phase3i-i3.test.ts PASS, toàn bộ 56 test files (803 tests) PASS 100%, build production thành công.
  Quan sát bằng lời qua view_file từ ảnh docs/handoff/evidence/I3-bubble-focus.png:
  - ảnh docs/handoff/evidence/I3-bubble-focus.png: chụp từ bản production ở độ phân giải 1920x1080 với N = 2 người trúng (Ngọc Mai và Khánh Linh); trong khi toàn bộ 43 người/NPC khác trên vỉa hè và lòng đường đều bị ẩn sạch bảng tên, chỉ đúng 2 người được chọn hiển thị NameBubble nổi bật phóng to 1.65x viền sáng mận/hồng; bảng tên của người bị hút bay theo vị trí nhân vật trên không trung; phân cấp thị giác rõ ràng, không còn hiện tượng rối rắm chữ trên đầu đám đông.

## MỐC J: SÓNG THẦN VÀ MÁY GẮP
- [x] J1 Sóng thần phủ kín hai bên (mở rộng >= 15% bề rộng thực, không lộ nền gốc ở 1080p, 2560x1080, 1366x768 và fullscreen)
  Commit `2a0825e`. Kiểm chứng: tạo module src/modes/tsunami/coverage.ts tính toán bounds phủ an toàn getTsunamiCoverageBounds mở rộng >= 15% (bleed thực tế 22%, mở rộng sang trái minX: -288 và sang phải maxX: 2208 ở 1920x1080); cập nhật RisingWaterActor vẽ các đa giác mặt nước dâng từ minX đến maxX và khép kín đáy màn hình (screenHeight + 100); cập nhật UnderwaterEnvironment áp dụng getTsunamiCoverageBounds cho toàn bộ caustics, tint và boids đàn cá; kết nối onStageResize và fullscreenchange trong TsunamiMode tự động cập nhật lại kích thước nước khi đổi khung nhìn; 5/5 tests test/phase3i-j1.test.ts PASS, build production thành công.
  Quan sát bằng lời qua view_file từ ảnh docs/handoff/evidence/J1-tsunami-coverage.png:
  - ảnh docs/handoff/evidence/J1-tsunami-coverage.png: chụp từ bản production ở độ phân giải 1920x1080; mặt nước dâng màu xanh ngọc aqua/teal pastel phủ kín hoàn toàn chiều ngang màn hình không để lộ bất kỳ mảng trống viền trắng hay nền gốc hai bên mép; biên mặt nước mở rộng vượt lề an toàn 22% sang hai bên (-288 đến 2208); đáy nước khép kín quá đáy màn hình; hiệu ứng caustics và đàn cá boids bơi lượn trong lòng nước phủ trọn vẹn toàn bộ khung cảnh.
- [x] J2 Sóng thần: bong bóng có người, nổ và người rơi thật (mỗi bong bóng có 1 người con, nổ pop_i rồi người rơi fall_i tiếp đất có co gối)
  Commit `2a0825e`. Kiểm chứng: sửa lỗi CrowdManager culling tự động ẩn sprite khi ra ngoài lề (guard !sprite.isControlled); sửa lỗi AirBubbleActor.updatePhysics kiểm tra cha người (chấp nhận cả personHolder và bubble root), đồng bộ world/local transform của nạn nhân; tích hợp bubbles.isFocused(sprite.id) giữ NameBubble phóng to nổi bật trong khi namePlateContainer nội bộ ẩn để tránh trùng chữ; nối nhịp ChoreoTimeline chuẩn: bubble_float -> pop_i -> fall_i -> landed_i -> outro -> result:show; person-sprite tiếp đất áp dụng độ nhún khớp gối floatOffsetY (chấn động tiếp đất) với floatScaleY = 1.0 (tuân thủ nghiêm ngặt cấm squash/stretch biến dạng nhân vật); 4/4 tests test/phase3i-j2.test.ts PASS, toàn bộ 58 test files (812 tests) PASS 100%, build production thành công.
  Quan sát bằng lời qua view_file từ 3 ảnh evidence:
  - ảnh docs/handoff/evidence/J2-bubble-with-person.png: 2 quả bong bóng khí nổi lên giữa làn nước, bên trong mỗi bong bóng hiển thị trọn vẹn 1 sprite nạn nhân thật (Ngọc Mai và Khánh Linh) với tư thế vùng vẫy 'flail', quầng sáng halo vàng ấm viền hồng dịu phía sau, đường viền stroke highlight sắc nét, phía trên đầu là NameBubble tập trung phóng to 1.65x viền mận, không có bong bóng rỗng hay người sinh ra từ hư không.
  - ảnh docs/handoff/evidence/J2-bubble-pop-fall.png: thời điểm bong bóng nổ (nhãn pop_i), màng bong bóng vỡ bung thành các hạt nước và sao lấp lánh (sparkles) tỏa ra xung quanh, nạn nhân được thả tự do giữa không trung và rơi xuống theo gia tốc trọng trường g hướng về mặt đất trong tư thế 'flail'.
  - ảnh docs/handoff/evidence/J2-person-landed.png: nạn nhân chạm đất (nhãn landed_i), chân tiếp đất với hiệu ứng nhún co gối (floatOffsetY > 0, floatScaleY = 1.0 giữ nguyên tỷ lệ cơ thể), nước bắn tung tóe quanh chân, vòng sao choáng váng hoa mắt quay trên đầu, hai tay giơ cao mừng thoát nạn ('armsUp'), bong bóng thoại thốt lên biểu cảm dí dỏm, sẵn sàng mở bảng kết quả.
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
