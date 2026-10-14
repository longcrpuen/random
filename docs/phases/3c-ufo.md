Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/ufo/\*.



1\. Đường hút: người bị hút KHÔNG kéo thẳng lên theo phương đứng. Mọi người trúng, dù đứng ở góc xa, phải bị kéo theo đường cong mượt (spline/ease) hội tụ về ĐIỂM CỬA Ở BỤNG ĐĨA, vừa lên vừa xoay nhẹ, vẫn đạp chân vùng vẫy, rồi chui vào đĩa. Tia sáng làm bán kính hút theo vị trí mục tiêu.

2\. Tia sáng: luôn bám thẳng đứng từ bụng UFO (không nghiêng chéo, không lệch; nếu UFO di chuyển thì tia di chuyển theo, vẫn thẳng đứng). Sửa lỗi lúc thì chéo lúc thì không (nguyên nhân thường do cập nhật transform không đồng bộ giữa UFO và tia; kiểm tra cả khi N>1 và khi tia mở rộng). Tia co giãn theo nhịp thở: co hẹp rồi nở rộng đều, có thể mở rộng mạnh hơn lúc có người được kéo lên; độ rộng tia và độ sáng đi cùng nhịp. Phát sự kiện nhịp (vd. 'beam\_pulse') để agent audio/lập trình viên khác đồng bộ âm thanh.

3\. Gắn SFX qua audio.play: ufo\_arrive, ufo\_beam\_loop (loop trong suốt lúc hút), ufo\_pull mỗi người được kéo, ufo\_swallow lúc chui vào đĩa, panic\_scream lúc mọi người hoảng. Dùng choreo.ts để mọi âm thanh trùng khớp khung hình với hoạt ảnh.

4\. Giữ nguyên các phần đã có: hoảng loạn, gag, UFO to, tia rộng (nếu hiện tại chưa đạt thì sửa nhẹ cho đạt theo docs/phases/3b.md).



Tiêu chí: mọi hướng hút (góc trái, góc phải, giữa) đều thấy đường kéo cong về bụng đĩa; tia không còn chéo; nhịp co giãn rõ và khớp âm thanh; chạy tốt với N = 1, 2, 5, 15.

