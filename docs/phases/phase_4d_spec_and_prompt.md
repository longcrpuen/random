\# PHASE 4D: sửa tận gốc kết thúc lượt, UFO, tên nổi bật, Cụ Chó, bồ nông, nhân vật



\## Bối cảnh

Dự án "Ai Bị Hút?" (Vite + TypeScript + PixiJS, tiếng Việt, cute hồng, tri ân phụ nữ, trình chiếu máy chiếu). Toàn bộ test hiện xanh nhưng người dùng vẫn thấy lỗi ở máy thật (FPS 34-60), nghĩa là các test chưa bắt đúng. Phase này yêu cầu BẰNG CHỨNG QUAN SÁT THẬT, không chỉ test xanh.



\## Cách làm

\- MỘT agent, không tạo agent con, làm tuần tự theo thứ tự mục. Làm TRỰC TIẾP ở thư mục chính trên nhánh hiện tại; KHÔNG dùng worktree (bỏ qua worktree implement\_phase\_3g), KHÔNG merge; commit thẳng sau mỗi mục, tạo tag sao lưu trước mỗi MỐC (before-4d-moc1...).

\- BƯỚC 0 (bắt buộc, trước khi sửa): (1) đọc PROJECT\_BRIEF.md, DESIGN.md, docs/handoff/CONTRACTS.md, OPS\_RULES.md (chỗ nhắc nhánh `integration` đã cũ, dùng nhánh hiện tại), PROGRESS\_PHASE\_4A/4B/4C và docs/phases/phase\_4a/4b/4c\_spec\_and\_prompt.md; (2) chạy git status: nếu còn thay đổi chưa commit thì commit checkpoint rồi tag before-4d (nếu tag đã có thì bỏ qua); (3) xác định việc nào của 4B/4C đang dở và có giao với phase này (Cụ Chó, bồ nông, sóng thần, UFO), ghi vào PROGRESS, không làm hỏng việc dở; khi mâu thuẫn thì ưu tiên 4D > 4C > 4B > 4A > 3i; (4) cập nhật docs/handoff/STATUS\_RESUME.md cho đúng hiện trạng.

\- Sổ tiến độ: tạo docs/handoff/PROGRESS\_PHASE\_4D.md ở lần chạy đầu với các mục 4D-1 đến 4D-10 dạng "- \[ ] mã tên"; KHÔNG tạo bản sao ở thư mục gốc. Xong mục thì \[x] kèm commit + bằng chứng; dở thì \[\~] ghi còn thiếu gì. KHÔNG sửa file đặc tả này.

\- QUY TẮC BẰNG CHỨNG: với mọi mục có hình ảnh/animation: chụp từ bản production (npm run build \&\& npm run preview), MỞ ẢNH RA XEM bằng công cụ đọc ảnh, ghi vào PROGRESS một dòng quan sát bằng lời; không đánh \[x] nếu chưa làm vậy. Ảnh lưu docs/handoff/evidence/ (tiền tố 4D-). Các mục liên quan thời gian/kết thúc lượt phải chạy thêm với CPU bị làm chậm 4x (CDP Emulation.setCPUThrottlingRate) để giống máy thật.

\- Giữ quy tắc dự án: không đổi interface PickMode (mode chỉ diễn animation cho `chosen` đã chốt), StyleKit, choreo, speech API, stage.bounds/visibleRect, pose khóa, KHÔNG bóp méo nhân vật người (chỉ scale đều), KHÔNG blur. Tuân OPS\_RULES: build/type-check xanh sau mỗi mục, tự npm install nếu package đổi, tắt mọi server đã bật, báo tối đa 5 dòng sau mỗi MỐC (kèm: tôi chạy "npm run build" rồi "npm run preview" và xem gì).

\- Tiết kiệm quota: không đọc lại toàn bộ code, chỉ mở đúng chỗ; chạy test mục tiêu khi phát triển, test đầy đủ cuối mỗi mốc. Sắp hết quota: đưa build về xanh, cập nhật PROGRESS và STATUS\_RESUME, commit rồi mới dừng.



\## MỐC 1: KẾT THÚC LƯỢT (nặng nhất, nhắc nhiều lần)

4D-1. CẮT XÉN HOẠT ẢNH Ở MỌI MODE: bảng kết quả hiện khi animation chưa xong (UFO hút xong là hiện kết quả, không có cảnh đĩa bay đi; sóng thần bong bóng đứng im rồi nhảy sang kết quả).

&#x20;Giả thuyết cần kiểm tra TRƯỚC khi sửa: (a) chốt chặn watchdog đang cắt: engine.modeBudget(N) = 4500 + N×850 ms (trần cứng ×3 hoặc "đứng im 8 giây không có nhãn choreo") NGẮN hơn thời lượng thật của mode (nhất là sóng thần, UFO có pha rà/hút/outro), nên engine gọi mode.abort rồi hiện kết quả; (b) watchdog đo bằng đồng hồ thực trong khi animation chạy theo delta bị kẹp khi máy lag, nên máy chậm càng dễ bị cắt; (c) pha giữ lâu không phát nhãn (ví dụ bubble\_float) bị coi là kẹt; (d) kết quả bị kích từ một sự kiện sớm.

&#x20;Việc phải làm: (1) thêm NHẬT KÝ LƯỢT (round trace, chỉ dev, xem trong menu Debug và qua window.\_\_roundTrace): mỗi nhãn choreo kèm thời gian animation và thời gian thực, lý do abort nếu có, và nhãn cuối cùng ngay trước result:show; (2) tái hiện trên production ở CPU throttle 1x, 2x, 4x cho từng mode (đặc biệt sóng thần, UFO) với N = 1, 2, 5, 15 và ghi bảng: thời lượng thật so với ngân sách, có abort không; (3) sửa tận gốc: mỗi mode khai báo expectedDurationMs(N, cài đặt); watchdog chỉ là LƯỚI AN TOÀN: đo theo thời gian animation (đồng hồ choreo) thay vì đồng hồ thực, coi mọi tiến triển (nhãn, sự kiện, chuyển động diễn viên) là nhịp tim, ngưỡng đứng im >= 15 giây, trần cứng = max(60 giây, 4 × expected), KHÔNG BAO GIỜ kích hoạt khi animation đang chạy bình thường kể cả máy 20-30 FPS; (4) engine chỉ hiện kết quả khi mode.run() resolve (đã qua outro) hoặc khi abort thật sự; abort thì hiện cảnh báo trong overlay Debug; (5) mọi mode phát nhãn outro\_done khi dọn xong.

&#x20;Test: mọi mode x N (1, 2, 5, 15) x throttle (1x, 4x): watchdog\_fired = 0; nhãn cuối cùng trước result:show luôn là outro\_done; thứ tự intro < action < outro < result. Test ngược: một mode giả treo thật (không tiến triển) vẫn bị watchdog xử lý đúng hạn và vẫn hiện kết quả.

4D-2. SÓNG THẦN: BONG BÓNG PHẢI NỔ, NGƯỜI RƠI, RỒI MỚI HIỆN KẾT QUẢ. Sau 4D-1 phải xác nhận bằng mắt: chụp ảnh ở throttle 4x tại 5 thời điểm: bubble\_float, pop\_0 (+0.15 giây), fall\_0 (giữa đường rơi), landed\_0, result:show; MỞ XEM từng ảnh và ghi nhận xét. Yêu cầu: bong bóng nổ thấy rõ (vỡ thành giọt nước + sparkle + âm bubble\_pop), mỗi bong bóng nổ cách nhau 0.35-0.5 giây; người rơi theo trọng lực (tay chân vùng vẫy, không méo hình), chạm đất co gối, bắn nước nhỏ; nước rút hết; giữa pop cuối và result:show tối thiểu 1.5 giây. Bất biến dev: trước result:show số nhãn pop\_i = N, mọi bong bóng ở trạng thái popped (không còn visible), mọi người ở trạng thái landed; vi phạm thì ghi log và hiện trong overlay Debug.

Xong mốc: type-check/build xanh, commit, báo 5 dòng.



\## MỐC 2: UFO VÀ TÊN NỔI BẬT

4D-3. ELIP TRẮNG SAU KHI HÚT QUÁ TO: sau khi hút xong có một elip màu trắng (nghi: quầng sáng cửa bụng, vòng nuốt, lớp ánh chớp) lớn hơn cửa bụng. Tìm đúng đối tượng (chụp khung hình ngay sau nuốt, liệt kê các Graphics elip ở lớp hatch/beam/highlight/chớp kèm hộp bao) rồi bảo đảm mọi elip sáng/trắng gắn với cửa bụng đều có hộp bao nằm trong hộp bao vành cửa (cùng nguồn kích thước, một hằng số HATCH\_RX/HATCH\_RY dùng chung, hoặc cắt bằng mask theo elip cửa). Test: ở khoảnh khắc nuốt, chớp và đóng cửa, hộp bao mọi elip hiệu ứng ở cửa không vượt hộp bao vành cửa quá 2%. Chụp ảnh ngay sau nuốt và sau khi cửa đóng.

4D-4. NGƯỜI BỊ HÚT KHÔNG ĐƯỢC NGẢ MÀU VÀNG: bỏ quầng/halo vàng và mọi tint vàng (hoặc màu bất kỳ) lên sprite người được chọn, ở UFO và mọi mode khác; giữ màu tự nhiên của nhân vật. Nhấn mạnh bằng bảng tên (4D-5) và chùm tia trắng mềm; nếu cần quầng thì trắng/hồng nhạt rất nhẹ, tĩnh, nằm SAU người, không dao động alpha. Test: lấy mẫu màu điểm ảnh vùng áo/tóc người bị hút lúc đang bay lên so với lúc đứng yên trên đất: chênh lệch màu trung bình dưới ngưỡng nhỏ; không còn Graphics halo vàng trong container hút.

4D-5. TÊN LÀ THỨ NỔI BẬT NHẤT, KHÔNG PHẢI THOẠI (mọi chế độ bốc): với người được chọn, bảng tên là chữ to và nổi nhất trong cảnh suốt pha action. Câu thoại (thoại hoảng loạn, thoại của bò phi công, quip, thoại Cụ Chó...) chỉ là phụ: cỡ chữ không lớn hơn 60% cỡ chữ bảng tên, không che hay thay thế bảng tên, không đặt đè lên UFO/thú lớn/mặt người; thoại của người được chọn nằm DƯỚI hoặc cạnh tên và nhỏ hơn; thoại bò phi công nhỏ, đặt cạnh mái kính, không che UFO. Đặt quy tắc ở một nơi chung (BubbleController/SpeechManager): bảng tên là phần tử ưu tiên số 1 trong nhóm chữ, speech.say cho người được chọn bị hạ cỡ/ưu tiên.

&#x20;UFO riêng: khi người bị hút đến gần cửa bụng, bảng tên THU NHỎ DẦN (từ khoảng 1.65x về khoảng 0.6x theo tiến trình) và nằm DƯỚI thân đĩa (z thấp hơn container UFO) hoặc bị cắt cùng mask với người, KHÔNG được chèn lên mặt trước thân UFO, mái kính hay bò; khi người đã vào đĩa thì bảng tên ẩn hẳn; sau outro khôi phục bình thường. Test: mọi mode, pha action: bảng tên người trúng có cỡ chữ lớn nhất trong cảnh; mọi bubble thoại của người trúng <= 0.6 cỡ tên; UFO: nametag nằm dưới container UFO, scale giảm đơn điệu khi tiến gần cửa, khi người ở trong đĩa nametag.visible = false. Chụp ảnh: UFO lúc người đến sát cửa, và một ảnh ở mỗi mode còn lại.

Xong mốc: build xanh, commit, báo 5 dòng.



\## MỐC 3: CƠ CHẾ CỤ CHÓ VÀ BỒ NÔNG

4D-6. CỤ CHÓ BỐC TỪNG NGƯỜI MỘT (hiện bốc nhiều người cùng lúc): mỗi người một chu kỳ: chỉ gậy -> quăng thòng lọng móc đúng người -> kéo -> túm -> bỏ vào giỏ -> giỏ nhún -> rồi mới sang người kế. Tại mọi thời điểm CHỈ MỘT người bị thòng lọng/kéo; những người chọn còn lại chờ bình thường (không dây, không bị kéo; bảng tên theo 4D-5: người đang được bốc phóng to, người chờ giữ cỡ vừa, người đã vào giỏ thì tên thu nhỏ biến mất vào giỏ). Nhãn choreo: target\_i, lasso\_i, pull\_i, grab\_i, basket\_i. Mỗi người khoảng 2.2-3 giây; N lớn cho phép nhịp nhanh dần (khoảng 1.0x lên 1.6x) để tổng không quá \~40 giây nhưng vẫn từng người một. Khai báo expectedDurationMs theo N cho 4D-1. Test: tại mọi thời điểm số dây hoạt động <= 1; thứ tự người bị bắt đúng thứ tự chosen; N = 1, 2, 5, 15.

4D-7. BỒ NÔNG NHẢ MỘT LẦN TOÀN BỘ (hiện nhả từng người): ngoạm vẫn đúng người; sau đó bay vào giữa, ngửa cổ há mỏ rộng, MỘT cú phun mạnh: tất cả N người bị nhả cùng lúc, bay theo các cung parabol khác nhau (tỏa hình quạt, góc và quãng khác nhau, không đè nhau, đáp trong stage.bounds, cách nhau tối thiểu một bề rộng người), túi mỏ xẹp ngay trong một nhịp, giọt nước bọt/bong bóng văng; mỗi người tiếp đất co gối (không méo hình), choáng váng với vòng sao; công bố kết quả sau khi người cuối tiếp đất. Nhãn: spit\_all, landed\_i, outro\_done. Test: chênh lệch thời điểm bắt đầu bay giữa các người < 150 ms; điểm đáp không giao nhau; đều trong stage.bounds; N = 1, 2, 5, 15.

Xong mốc: build xanh, commit, báo 5 dòng.



\## MỐC 4: NHÂN VẬT

4D-8. ĐI SANG TRÁI: LỚP TAY PHẢI ĐẢO CHO ĐÚNG HƯỚNG ĐI: đi sang phải đã đúng, đi sang trái chưa. Kết quả đi trái phải là ĐỐI XỨNG GƯƠNG hoàn toàn với đi phải, kể cả thứ tự lớp tay và chân (tay/chân phía gần camera luôn nằm trên thân, phía xa nằm sau thân; sang trái thì tay trước/sau đổi bên tương ứng). Tìm nguyên nhân (thứ tự lớp tay đặt cố định theo tên trái/phải thay vì theo "gần/xa camera", dấu hướng nhìn). Test chuẩn: với mỗi giới (nam, nữ, khác) và pha bước bất kỳ, kết xuất khung đi trái, lật ngang ảnh rồi so với khung đi phải cùng pha: khác biệt điểm ảnh dưới 4%. Tạo dải ảnh 8 khung đi trái và đi phải cho nam và nữ (docs/handoff/evidence/4D-walk-lr.png), MỞ XEM và ghi nhận xét (tay nào ở trước thân ở mỗi hướng).

4D-9. HAI CHẤM TRÒN LẠ Ở VÙNG QUẦN/HÔNG NHÂN VẬT NỮ (ảnh người dùng: hai chấm nhỏ hai bên hông): nghi: đầu bàn tay của pose ghì váy không được đặt lại, quần bí chấm bi lòi ra ngoài váy, hoặc nắp khớp hông. Xác định bằng cách kết xuất nữ ở idle/đi/ghì váy phóng 4x, liệt kê mọi con ở vùng hông kèm hộp bao, tắt từng lớp để tìm. Sửa tận gốc cho sạch: bàn tay chỉ hiện đúng chỗ theo pose, không có hình tròn nhỏ thừa, quần bí bên trong chỉ hiện khi váy tốc và dùng màu trơn gọn. Test: đếm các Graphics tròn nhỏ (bán kính dưới 5px) ở vùng hông của nữ ở idle và đi = 0; ở ghì váy chỉ có đúng 2 bàn tay. Ảnh trước/sau phóng to.

4D-10. THỨ TỰ LỚP QUẦN CỦA NHÂN VẬT NAM (ảnh người dùng: quần nhìn "ngáo"): kiểm tra và dựng MỘT manifest PERSON\_LAYERS (từ sau ra trước) có tên và chỉ số, test thứ tự con, ví dụ: tay xa, chân xa (ống quần + giày), thân, cạp quần/hông, vạt áo phủ cạp quần, chân gần (ống quần + giày), đầu và tóc, tay gần. Đảm bảo: hai ống quần tách riêng, đũng quần đúng, giày nằm trên ống quần, vạt áo đè lên cạp quần nhất quán, không có mảng quần thò ra trước/sau áo sai chỗ, đúng cả khi đi trái và đi phải (kết hợp bài kiểm tra gương 4D-8) và khi quần bay mất (quần đùi chấm bi nhiều màu vẫn đúng lớp). Chụp nam phóng 4x ở idle, đi phải, đi trái trước/sau; MỞ XEM và ghi nhận xét.

Xong mốc: build xanh, commit, báo 5 dòng.



\## KẾT THÚC

Chạy type-check, lint, test đầy đủ, build production và scripts/verify-session.mjs (mở rộng để chạy thêm ở CPU throttle 4x và kiểm nhật ký lượt: không abort, nhãn outro\_done đúng). Ghi docs/handoff/FINAL\_PHASE\_4D.md: từng mục ĐẠT / MỘT PHẦN / CHƯA kèm bằng chứng, lỗi còn tồn, và 5 thứ tôi nên kiểm tra tay trên máy chiếu. Commit và tag after-4d. KHÔNG merge, KHÔNG dùng worktree.

