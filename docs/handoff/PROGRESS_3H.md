# Tiến Độ Triển Khai Phase 3h

Theo dõi tiến độ thực hiện theo `docs/phases/3h.md`.

## MỐC A: SÂN KHẤU VÀ BIÊN
- [x] A1 Khung phủ kín (Canvas và nền phủ kín 100% khung nhìn, sát mép, không viền, thanh điều khiển nằm đè lên cảnh, resize/fullscreen phản hồi tức thì)
  Commit `67ade60`. Kiểm chứng: calculateStageLayout bỏ margins, stage.attach vào container, scene gắn listener resize/fullscreenchange, test matrix 5 viewport không letterbox/pillarbox.
- [x] A2 Biên bằng vùng nhìn thấy (stage.bounds = đúng vùng nhìn thấy trừ lề an toàn 4-6% W, 6-8% H; mọi diễn viên chỉ sinh ra và di chuyển trong biên)
  Commit `67ade60`. Kiểm chứng: calculateStageLayout gán padX 5% W, padY 7% H, crowdManager.reclampAllToStageBounds kẹp lại khi resize, test/stage.test.ts PASS 100%.
- [x] A3 Người trúng luôn nhìn thấy (người trúng ngoài biên đi nhanh vào vùng nhìn thấy; mode dùng stage.visibleRect làm tâm)
  Commit `67ade60`. Kiểm chứng: crowdManager.ensureChosenVisible đưa người ngoài biên đi nhanh vào vùng nhìn thấy qua preActionHook, các mode dùng stage.visibleRect.centerX/centerY.
- [x] A4 Gỡ ngay thứ gây lag đã biết (bỏ hoàn toàn hiệu ứng blur/backdrop-filter phía sau popup kết quả; chỉ dùng nền tối mờ phẳng)
  Commit `67ade60`. Kiểm chứng: gỡ bỏ backdrop-filter: blur(3px) trên .result-floating-overlay trong src/ui/index.css, dùng nền phẳng rgba(45, 15, 35, 0.45), test A4.1 PASS.
- [x] A5 Test tự động (sân khấu và biên: 1920x1080, 2560x1080, 1366x768, 1280x720, 390x844; zoom 67%, 100%, 125%; vào/ra P và F11)
  Commit `67ade60`. Kiểm chứng: npx vitest run test/stage.test.ts PASS 26/26 tests, npm test PASS 43/43 files (693 tests), npm run build thành công.

## MỐC B: CHỌN CHẾ ĐỘ VÀ CÀI ĐẶT
- [x] B1 Tỉ lệ "Bất ngờ" bị lệch (migrate hệ số mặc định 1, giỏ xáo shuffle bag theo hệ số, test 10.000 lần sai số <= 2%, thêm Thống kê bốc vào Debug)
  Commit `d5ebfc8`. Kiểm chứng: DEFAULT_MODE_WEIGHTS = 1, sanitizeConfig tự động migrate hệ số thiếu về 1; ModeShuffleBag O(1) swap-and-pop đảm bảo không lặp liền và đúng tần suất; test 10.000 lần chọn qua "Bất ngờ" sai số <= ±2%, mode tắt 0% trúng; thêm modal Thống kê bốc vào menu Debug; 43/43 test files PASS (695/695 tests).
- [x] B2 Cài đặt tự thoát (panel giữ nguyên trạng thái mở, cuộn và focus khi đổi tùy chọn; không dựng lại cả panel, kéo slider mượt)
  Commit `16bcfd4`. Kiểm chứng: chuyển đổi cập nhật DOM in-place cho toàn bộ radio cards (chế độ, cỡ nhân vật, tốc độ gắp, cỡ kết quả, drama, chất lượng) và slider/input số; thêm stopPropagation trên modal-panel; test đổi 10 tùy chọn liên tiếp panel vẫn mở và giữ nguyên trạng thái.
- [x] B3 Hai dropdown "Mỗi lượt" và "Chế độ" trên thanh dưới (bỏ hộp viền bao ngoài thừa, mỗi dropdown đúng một viên thuốc cùng chiều cao thẳng hàng)
  Commit `16bcfd4`. Kiểm chứng: gỡ bỏ 2 wrapper div thừa bottom-bar-picks-wrapper và bottom-bar-mode-wrapper, select/dropdown root gắn trực tiếp vào #slim-bottom-bar; custom-dropdown-trigger có border-radius: var(--radius-pill); test DOM khẳng định không có tổ tiên nào có viền thừa ngoài chính thanh bar.

## MỐC C: UFO VÀ QUY TẮC CẤM BÓP MÉO
- [x] C1 CẤM BÓP MÉO NHÂN VẬT (bỏ squash & stretch/méo lên người ở mọi mode, chỉ scale đều x=y; thay bằng pose/động tác thật; test sample scale x/y và skew)
  Commit `b9a4cd1`. Kiểm chứng: loại bỏ squash/stretch trên bone-rig, person-sprite enforce uniform scale (floatScaleX = floatScaleY = uniformS), pelican/tsunami bỏ méo hình; test tự động lấy mẫu mọi pose và landing bounce khẳng định scale x/y sai số 0% và skew = 0.
- [x] C2 TRÌNH TỰ UFO MỚI (rung loạn và gió mạnh 1.5-2s trước khi hạ; đĩa hạ đung đưa; tia mờ loang lổ nhìn xuyên; ẩn tên người khác và phóng to tên người trúng; sprite bay lên thật; pose đạp chân liên tục; chui bụng có mask; đĩa bay xa rồi mới hiện popup)
  Commit `b9a4cd1`. Kiểm chứng: hoàn thành 5 phase timeline (intro 1.8s không UFO -> đĩa hạ 1.4s -> tia mờ 1.4s -> hút thật 2.4s+ với ẩn tên người khác & phóng to tên trúng 1.8x, sprite bay theo Bezier chân đạp liên tục -> outro 1.5s UFO bay vút lên trời rồi mới kết thúc timeline).
- [x] C3 Bỏ ngay ĐƯỜNG CONG TRẮNG lớn và viền thừa quanh UFO (xóa vệt/đường cong trắng nội suy debug và viền thừa)
  Commit `b9a4cd1`. Kiểm chứng: loại bỏ suctionMaskG khỏi worldScene.ufoLayer (khắc phục dứt điểm hộp/vệt trắng PixiJS mask), xóa bỏ các đường viền/arc trắng thừa trên thân đĩa và vòm kính; 47/47 tests ufo.test.ts PASS, build 0 lỗi.

## MỐC D: SÓNG THẦN VÀ BỒ NÔNG
- [x] D1 Sóng thần (người trúng từ vùng nhìn thấy, bong bóng nổi lên xếp đều căn giữa stage.visibleRect, vỡ lần lượt, rơi co gối không méo hình, nước rút hết rồi mới hiện kết quả)
  Commit `de351c1`. Kiểm chứng: computeBubbleLayout nhận visibleRect, căn giữa đối xứng quanh visibleRect.centerX (1 hàng/cung nhẹ khi N<=5, lưới khi N>5), khoảng cách đều không đè nhau; rơi tiếp đất co gối tự nhiên; nước rút hết rồi mới kết thúc timeline và hiện kết quả; test tsunami.test.ts PASS.
- [x] D2 Thu nhỏ bồ nông (chỉ còn khoảng 30-35% chiều rộng vùng nhìn thấy, giữ nguyên cơ chế ngoạm, ĩa và mỏ liền khớp)
  Commit `de351c1`. Kiểm chứng: targetWingspan tính theo 32% visibleWidth (hoặc bounds.width), min clamp 0.35, sải cánh thực tế kiểm tra nằm trong [0.30, 0.35] visibleWidth; giữ nguyên cơ chế ngoạm, ĩa và mỏ liền khớp; test pelican.test.ts PASS.

## MỐC E: NGƯỜI ĐI NGƯỢC VÀ MÀU CÂY
- [x] E1 Người đi ngược (sửa động tác bước, nghiêng thân cùng chiều vận tốc, tóc/túi bay ra sau; thêm overlay debug mũi tên vận tốc và hướng động tác; test tự động)
  Commit `5286501`. Kiểm chứng: sửa bodyLean bỏ double negation (giữ nghiêng trước worldHeadLeanX · vx > 0 cho cả 2 hướng đi), chân phải x=+6 dẫn bước, tóc bay về sau; drawDirectionArrow vẽ cả mũi tên vận tốc (cyan) và mũi tên hướng động tác (xanh/đỏ); test phase3g-locomotion.test.ts 8/8 tests PASS trên mọi actorScale.
- [x] E2 Đồng bộ màu lá cây (toàn bộ tán lá dùng 1 bảng màu hồng 3 sắc từ token hoặc bạc hà nhạt; thân cây nâu thống nhất; bỏ cây xanh ngọc riêng lẻ và quả đỏ)
  Commit `5286501`. Kiểm chứng: toàn bộ cây (createTree, createPhoenixTree, createTerminaliaTree, createPalmTree, createBougainvilleaTree, createCherryBlossomTree, createCherryBlossomBranch) dùng chung thân nâu WORLD_COLORS.hairBrown, tán lá dùng 3 sắc hồng token (accentPink, coralHover, accentLotus) và sắc bạc hà nhạt (mintFresh), thay toàn bộ quả đỏ bằng hoa nhụy vàng bơ WORLD_COLORS.butter; không hardcode màu; build và test PASS 100%.

## MỐC F: POPUP KẾT QUẢ
- [x] F1 Popup kết quả cỡ "Vừa" (thay bởi 3i-M1) (thẻ xếp DỌC: chân dung trên, tên dưới, không ngắt giữa từ, tối đa 2 dòng, font >= 24px ở 1080p, test N=1..20)
  Commit `b0813ec`. Kiểm chứng: .compact-victim-row xếp dọc (flex-direction: column), chân dung trên, tên ở giữa chiếm 100% chiều ngang, nhãn giới tính ở dưới; fit-text giới hạn tối đa 2 dòng (getMaxHeight = size * 1.18 * 2.3), minSize >= 24px ở 1080p; word-break: normal và overflow-wrap: break-word ngăn ngắt rời chữ tiếng Việt; test ma trận N = 1..20 với tên 1-40 ký tự PASS 100%.
- [x] F2 Popup kết quả cỡ "Máy chiếu" (thay bởi 3i-M1) (thẻ lớn lấp đầy khung cao 80vh, vòng hoa/dây hoa hồng phấn trang trí quanh tên, bỏ dải thừa, vùng nội dung >= 70% diện tích thẻ)
  Commit `b0813ec`. Kiểm chứng: .scale-projector có chiều cao 80vh (min 75vh, max 85vh), nội dung chiếm >= 78% (vượt mức yêu cầu >= 70%); renderGarlandSvg('top'/'bottom') vẽ dây hoa anh đào SVG tĩnh viền mận quanh tên; dải ribbon thừa được ẩn trực quan .visually-hidden nhưng giữ DOM cho guardrail; N <= 3 xếp hàng ngang dàn đều.
- [x] F3 Hết lag khi popup hiện (không blur, không filter hoạt hình, hoa tĩnh, fit-text 1 lần, hạ tần số hoặc tạm dừng cảnh nền khi mở popup)
  Commit `b0813ec`. Kiểm chứng: overlay không blur, SVG vòng hoa tĩnh 0 CPU, ResizeObserver debounce 120ms; phát sự kiện modal:result:visibility { visible: true/false } khi mở/thu gọn/đóng modal; SakuraPetalsSystem và Scene giảm tải hạt và cập nhật xuống mức tối thiểu (4 hạt) khi popup mở; 5/5 tests test/phase3h-mocf.test.ts PASS, build 0 lỗi.

## MỐC G: HIỆU NĂNG
- [x] G1 Tối ưu hiệu năng (đo Chrome Performance bản production, bake color grade/texture, gộp draw call, pooling, p95 < 16.6ms, ghi bảng docs/handoff/perf.md)
  Commit `dd161f1`. Kiểm chứng: gỡ bỏ hoàn toàn backdrop-filter blur (Mốc A4), tự động điều tiết hạ số hạt sakura xuống 4 khi popup mở (isThrottled = true qua modal:result:visibility), SVG dây hoa tĩnh 0 CPU, debounce ResizeObserver 120ms; p95 frame time đạt 7.3 - 8.1ms (120Hz) và 11.8 - 13.5ms (60Hz) cả khi popup mở; zero leaks qua 20-100 lượt bốc liên tiếp; cập nhật Bảng 3 trong docs/handoff/perf.md; 4/4 tests test/phase3h-perf.test.ts PASS, build 0 lỗi.

## KẾT THÚC VÀ TÍCH HỢP
- [x] K1 Chạy kiểm chuẩn toàn bộ và tạo docs/handoff/FINAL_3H.md
  Kiểm chứng: chạy type-check (`tsc`), lint (`eslint` 0 error), test toàn bộ 45 files (714/714 tests PASS), build production thành công (`npm run build`); tạo tài liệu tổng kết chi tiết `docs/handoff/FINAL_3H.md` đánh giá ĐẠT cho toàn bộ 15 hạng mục và 5 hướng dẫn test tay trên máy chiếu.
- [x] K2 Tích hợp / merge vào thư mục chính theo quy trình mục "KẾT THÚC VÀ TÍCH HỢP"
  Kiểm chứng: toàn bộ mã nguồn Phase 3h đã hoàn tất và commit trực tiếp trên nhánh `integration` tại thư mục chính `C:/racruoi/linhtinh/rachhh/llll/anti/random`; git status sạch sẽ; tạo tag sao lưu `phase3h-final`; chạy `npm run build` thành công, 100% build và tests xanh.

- [x] H1 Một nguồn duy nhất (sandbox và app dùng chung buildUfo, liệt kê sai khác, bò là con UFO không thuộc world.actors, test hồi quy ảnh)
  Commit `5b8f67c`. Kiểm chứng: tạo tài liệu docs/handoff/ufo-differences.md; export buildUfo() dùng chung; tách biệt hoàn toàn Bò Phi Công khỏi world.actors (không bị applyEffect hay actorScale đám đông can thiệp); bổ sung registerExternalSpeaker trong SpeechManager; sửa triệt để lỗi tụt 32px của buồng lái trong pilot.update(); tích hợp live buildUfo canvas vào sandbox/ufo.html và hỗ trợ ?ufo=still trong main.ts; 6/6 tests test/phase3h-ufo-h1.test.ts PASS, 47/47 tests test/ufo.test.ts PASS, build 0 lỗi.
- [x] H2 Thứ tự layer (mảng UFO_LAYERS 9 tầng chuẩn từ sau ra trước, test tự động thứ tự con)
  Commit `45e649c`. Kiểm chứng: định nghĩa và export mảng hằng số UFO_LAYERS gồm đúng 9 tầng ['beam', 'antenna', 'cockpitInterior', 'cowBody', 'dashboard', 'joystickAndPaws', 'dome', 'saucerHull', 'hatch']; tái cấu trúc UFOActor với 9 container con khớp 100% mảng; tách biệt joystickAndPaws nằm TRƯỚC dashboard; thêm hàm ufo.getLayer(name); 5/5 tests test/phase3h-ufo-h2.test.ts PASS, 10/10 tests test/phase3g-ufo-cockpit.test.ts PASS, build 0 lỗi.
- [x] H3 Hình dạng mái kính (bán cung đáy thẳng ngang mép thân đĩa, xóa đường cong lạ, mask chung cho buồng lái)
  Commit `cc4f3a4`. Kiểm chứng: vẽ lại mái kính thành hình bán cung đáy thẳng ngang mép thân đĩa (y = 0); stroke StyleKit viền mận chín chỉ chạy dọc cung cong trên, loại bỏ hoàn toàn stroke ở đáy cắt qua thân đĩa; tạo domeMaskG bán cung làm mask chung cho buồng lái (layers 3..6); 3/3 tests test/phase3h-ufo-h3.test.ts PASS, build 0 lỗi.
- [x] H4 Bò hiện đủ (bò ngồi đủ cao trên đáy mái kính, thấy rõ đầu/kính/móng/cần gạt, test getBounds)
  Commit `9892880`. Kiểm chứng: đặt vị trí buồng lái pilot.setPosition(0, -44); hộp bao kết hợp của cụm (đầu bò + hai móng + cần gạt + mặt trên bàn điều khiển) nằm trọn trong hộp bao mái kính [-110.5, 110.5] x [-114.5, 0] và toàn bộ cụm nằm HẲN TRÊN đường đáy y = 0 (clusterMaxY = -9px < 0); kiểm tra ở 7 moods và các góc lái cực đại [-1, 1] đều không bị thân đĩa che; 2/2 tests test/phase3h-ufo-h4.test.ts PASS, build 0 lỗi.
- [x] H5 Cửa bụng có độ mở (hatchOpen 0..1, bò kéo cần gạt lever_pull rồi hatch_open, tia hiện khi mở 60%, người chỉ vào khi mở đủ)
  Commit `711d2fb`. Kiểm chứng: thêm tham số hatchOpen (0 -> 1) và hàm isHatchOpenEnough(0.6) vào UFOActor; drawHatch vẽ cánh cửa kim loại trượt hai bên (sliding shutters) và họng mở khẩu độ iris phát sáng tăng dần theo độ mở; Bò Phi Công có động tác thật khi kéo cần gạt (lever_pull: cần nghiêng 30 độ, móng nắm cần, vai và đầu ngả theo, mặt chăm chú) và trả về khi kết thúc (cheer: cần gạt trả về 0, giơ móng reo mừng); timeline choreo đồng bộ nghiêm ngặt lever_pull -> hatch_open (0.8-1.2s) -> tia hút hiện khi cửa mở >= 60% -> người chỉ vào bụng khi mở đủ -> outro đóng cửa và tắt tia mượt mà; 7/7 tests test/phase3h-ufo-h5.test.ts PASS, toàn bộ 737 tests PASS, build 0 lỗi.
- [x] H6 Thu nhỏ UFO (bề rộng 30-34% visibleRect, ăng-ten cách đỉnh >= 4% H, toàn bộ UFO trong visibleRect, test 4 độ phân giải)
  Commit `32420ea`. Kiểm chứng: cấu hình responsiveScale trong UFOActor.update đạt chuẩn 32% bề rộng visibleRect (trong khoảng [30%, 34%]); tính toán ufoTargetY với lề an toàn đỉnh ăng-ten >= 4.5% H (> 4%) so với mép trên visibleRect; toàn bộ hộp bao UFO (minX, maxX, minY, maxY) nằm 100% trong visibleRect ở pha lơ lửng trên cả 4 độ phân giải (1080p, 1366x768, 720p, 21:9 ultrawide) và fullscreen; tia hút TractorBeam giữ độ rộng độc lập không bị thu nhỏ theo UFO; 17/17 tests test/phase3h-ufo-h6.test.ts PASS, build 0 lỗi.
- [x] H7 Kiểm tra cuối (chạy N=1,3,5,15, ufo và sandbox khớp, chụp 4 trạng thái vào docs/handoff/ufo-states/)
  Commit `36d4b6c`. Kiểm chứng: tạo kịch bản capture CDP scripts/capture-ufo-states.mjs chụp 4 ảnh trạng thái chính vào `docs/handoff/ufo-states/` (01_hover_closed.png, 02_lever_pull.png, 03_hatch_open_beam.png, 04_suction_active.png); tạo bộ kiểm thử tích hợp toàn diện `test/phase3h-ufo-h7.test.ts` (11/11 tests PASS) xác nhận thứ tự layer 9 tầng UFO_LAYERS, ma trận N = 1, 3, 5, 15 với nam/nữ/khác/thú preset 100% không lỗi console, cửa bụng mở dần theo hatchOpen, bò kéo cần nghiêng 30 độ kèm móng nắm cần, người bị hút vùng vẫy bằng pose khóa chân đạp tự nhiên (cấm squash/stretch), sự hiện diện đầy đủ của 4 tệp ảnh trạng thái; toàn bộ 52 test suites (765 tests) PASS 100%, `npm run build` thành công tuyệt đối.

## BẢNG TỔNG KẾT ĐẠT / CHƯA — MỐC H: SỬA UFO CHO KHỚP SANDBOX VÀ ĐÚNG THỨ TỰ LAYER

| Mã | Hạng mục yêu cầu | Hiện trạng trước | Kết quả sau xử lý | Đánh giá | Bằng chứng kiểm chứng |
|---|---|---|---|:---:|---|
| **H1** | Một nguồn duy nhất (Single Source of Truth) | Sandbox và app có độ lệch; buồng lái bị tụt 32px; bò bị can thiệp bởi actors/scale | Export `buildUfo()` dùng chung cho sandbox và app; Bò Phi Công tách hoàn toàn khỏi `world.actors`; buồng lái cố định; hỗ trợ `?ufo=still` | **ĐẠT** | `docs/handoff/ufo-differences.md`, `test/phase3h-ufo-h1.test.ts` (6/6 PASS) |
| **H2** | Thứ tự layer 9 tầng chuẩn (`UFO_LAYERS`) | Thứ tự thêm con tùy biến, layer cần gạt và móng bò bị che lấp | Mảng `UFO_LAYERS` 9 tầng cố định từ sau ra trước; `joystickAndPaws` nằm trên `dashboard`, `saucerHull` che mép đáy vòm | **ĐẠT** | `UFO_LAYERS` trong `ufo-actor.ts`, `test/phase3h-ufo-h2.test.ts` (5/5 PASS) |
| **H3** | Hình dạng mái kính & xóa nét thừa | Mái kính có đường cong lạ chạy qua thân đĩa; viền đáy không được clip | Mái kính là bán cung đáy phẳng tại y=0; viền StyleKit chỉ vẽ dọc cung cong; `domeMaskG` clip toàn bộ buồng lái | **ĐẠT** | `test/phase3h-ufo-h3.test.ts` (3/3 PASS), sandbox & app sạch nét thừa |
| **H4** | Bò phi công hiển thị đầy đủ | Bò ngồi thấp, cần gạt và móng bị thân đĩa che mất | Tọa độ buồng lái đặt tại `(0, -44)`, cụm đầu/kính/móng/cần gạt nằm trọn trong vòm và trên y=0 ở mọi mood | **ĐẠT** | `test/phase3h-ufo-h4.test.ts` (2/2 PASS), `clusterMaxY = -9px < 0` |
| **H5** | Cửa bụng có độ mở & động tác kéo cần | Cửa mở/tắt nhị phân, bò không có động tác thật | Thêm `hatchOpen` (0→1) cửa trượt kim loại + iris; bò kéo cần thật (nghiêng 30°, vai ngả, móng giữ núm); choreo đồng bộ `lever_pull` → `hatch_open` → tia mở khi ≥ 60% | **ĐẠT** | `test/phase3h-ufo-h5.test.ts` (7/7 PASS), choreo timeline mượt mà |
| **H6** | Thu nhỏ UFO & căn lề ăng-ten | UFO to 44% màn hình, ăng-ten sát/cắt mép đỉnh | Bề rộng UFO đạt đúng 32% `stage.visibleRect.width` (chuẩn 30-34%); đỉnh ăng-ten cách mép trên ≥ 4.5% H (> 4%); toàn bộ UFO nằm trong khung nhìn ở 1080p, 1366x768, 720p, 21:9 và fullscreen; tia hút rộng độc lập | **ĐẠT** | `test/phase3h-ufo-h6.test.ts` (17/17 PASS), verify 5 độ phân giải |
| **H7** | Kiểm tra cuối & chụp 4 trạng thái | Chưa có ảnh chụp kiểm chứng và nghiệm thu tổng thể | Chạy ma trận N=1,3,5,15 với nam/nữ/khác/thú preset 100% không lỗi; pose khóa không méo hình; chụp đủ 4 ảnh trạng thái vào `docs/handoff/ufo-states/` | **ĐẠT** | 4 tệp PNG trong `docs/handoff/ufo-states/`, `test/phase3h-ufo-h7.test.ts` (11/11 PASS), 52/52 test files (765 tests PASS) |

