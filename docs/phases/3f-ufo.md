Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/ufo/\*.



1\. LÀM LẠI UFO CHO XỊN: thân đĩa nhiều lớp (vỏ kim loại pastel có highlight, vòng đèn xoay, đáy có cửa nhỏ phát sáng, ăng-ten, bóng đổ xuống phố), mái kính nhìn thấy BÒ PHI CÔNG (buildCowPilot) biểu cảm theo giai đoạn: nhìn chăm chú lúc báo hiệu, kéo cần khi bật tia, reo mừng/cười khi bắt được, giơ móng khi chui vào đĩa; có tiếng "bò kêu" (thêm file src/audio/sfx/cow.ts procedural, báo orchestrator đăng ký 'cow\_moo'; thoại bò qua speech API, tôn trọng captionsEnabled).

2\. HÚT LÔI CẢ NGƯỜI (hiện chỉ thấy vòng năng lượng, không thấy người bị lôi theo): người trúng phải được KÉO DI CHUYỂN thấy rõ từ vị trí gốc theo đường cong tới cửa bụng đĩa, vừa xoay vừa giãn/co (squash \& stretch), quần áo và tóc bị gió hút bay ngược lên, tia sáng đậm quanh họ. Đặt lớp vẽ của người đang bị hút TRÊN tia sáng/khói tia và trên các diễn viên khác nhưng dưới thân đĩa (nguyên nhân hiện tượng không thấy người rất có thể là tia vẽ đè lên). Đến cửa thì chui vào có mask, không mờ dần; đĩa nhún và chớp sáng. Vẫn giữ làm nổi bật người bị hút (viền sáng, đèn pha, bubble tên phóng lớn).

3\. NGƯỜI VÙNG VẪY KHI BỊ HÚT (hiện đứng im): áp pose KHÓA của agent char mỗi frame cho tới khi vào đĩa: nam armsUp (hai tay đều thấy, giơ vẫy hoảng loạn, chân đạp) rồi coverBoxers khi quần bay mất; nữ holdSkirt (một tay trước một tay sau thân, váy tốc, chân đạp), không bao giờ mất quần; khác flail; thú lắc lư. Test tự động: lấy mẫu góc xương/chân trong lúc bị hút, khẳng định có chuyển động (không phải pose tĩnh).

4\. CAMERA: camera.focus nhẹ vào nhóm người bị hút (theo cameraFocus), camera.reset khi xong.

5\. Giữ: tác động mọi diễn viên (NPC, thú, props), hiệu ứng nền, SFX, thoại qua speech, choreo, nằm trong stage.bounds, hỗ trợ mode.abort(). Mỗi N = 1, 2, 5, 15 chạy đúng.



Tiêu chí: thấy rõ người bị lôi bay lên cùng gió, vùng vẫy đúng giới, bò phi công điều khiển.

