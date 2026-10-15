Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/pelican/\*.



1\. LIÊN KẾT MỎ VÀ DA TÚI MỎ: hiện lúc mở/đóng mỏ, phần da túi phía dưới KHÔNG nối với mỏ. Dựng lại bộ xương mỏ: mỏ trên và mỏ dưới cùng xoay quanh MỘT điểm bản lề duy nhất; túi da là mesh/bezier nối liên tục từ mép mỏ dưới tới cổ họng, căng ra theo góc mở và theo số người bên trong (không bao giờ hở khe, không bao giờ xuyên mỏ). Tạo trang sandbox kiểm tra mỏ ở nhiều góc mở và nhiều mức phồng, chụp ảnh chứng minh.

2\. Ý TƯỞNG MỚI: sau khi ngoạm, bồ nông bay vào giữa rồi "ĨA RA" đúng những người vừa ngoạm (nếu ngoạm 2 người thì ĩa ra đúng 2 người đó, theo thứ tự): mỏ vươn cổ rồi phun ra từng người theo cung parabol hài hước, kèm giọt nước bọt/bong bóng, người xoay tít rồi đáp xuống đất squash \& bounce, choáng váng với vòng sao quay trên đầu, bubble tên nảy lên, rồi vào popup kết quả. Túi mỏ xẹp dần theo mỗi người được ĩa ra.

3\. Giữ: bồ nông to \~50-60% chiều rộng màn hình, ngoạm ĐÚNG người trúng (khóa theo personId, assertTargetIsChosen), túi phồng thấy hình người, mọi chuỗi qua choreo (mỏ đóng - người biến - túi phồng cùng nhãn; ĩa ra - túi xẹp cùng nhãn), pelican nằm trên đám đông.

4\. TÁC ĐỘNG LÊN TẤT CẢ DIỄN VIÊN: gió từ cánh làm NPC, thú, props phía dưới lung lay (wind/lift nhẹ); hoảng loạn lan ra các diễn viên khác.

5\. HIỆU ỨNG NỀN: backdrop.setEffect wind mạnh (cờ, băng rôn, cây lay), shake nhẹ khi sà xuống, bóng bồ nông trượt trên mặt đất và các lớp nền.

6\. Thoại qua speech API (owner = 'pelican').



Tiêu chí: mỏ và túi da liền khớp ở mọi góc, cảnh ĩa ra đúng người vừa ngoạm, hài và đồng bộ; N = 1, 2, 5, 15.

