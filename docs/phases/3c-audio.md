Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/audio/\* (trừ src/audio/api.ts, chỉ bạn điều phối được sửa; hiện thực nằm trong file khác).



1\. Hiện thực hệ SFX dựa trên WebAudio với tên SFX đã chốt trong api.ts (sinh âm thanh thủ tục là chính, dùng file CC0 nếu cần và ghi nguồn vào CREDITS.md). Có master volume, bật/tắt, mix hợp lý, tránh clipping, hỗ trợ loop có fade in/out, giới hạn số tiếng chồng nhau.

2\. Làm kỹ bộ SFX UFO: ufo\_arrive (tiếng bay tới, kiểu vo vo hài hước), ufo\_beam\_loop (tiếng hum của tia, tần số và độ to lên xuống đúng theo nhịp co giãn của tia, nhận nhịp từ sự kiện của mode UFO), ufo\_pull (tiếng hút từng người, có thể cao độ tăng dần), ufo\_swallow (tiếng "ực/pop" khi người chui vào đĩa), panic\_scream (tiếng la hoảng nhỏ, ngẫu nhiên nhiều kiểu cute, không chói tai).

3\. Hiện thực luôn các tên SFX còn lại với phiên bản tạm đủ dùng để các agent mode sau này gọi được (claw\_\*, wave\_\*, bubble\_pop, pelican\_\*, dog\_\*, sack\_pull, result\_pop).

4\. Tôn trọng cài đặt âm thanh bật/tắt và "giảm hiệu ứng".



Tiêu chí: nghe UFO hút có cảm giác thật, âm lượng cân bằng, không giật khi loop, không lỗi autoplay (khởi tạo AudioContext sau lần tương tác đầu).

