Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/claw/\*.



Vấn đề: hiện cơ chế mặc định "lần đầu hụt, lần hai mới trúng" nên gắp 2 người bị lỗi. Làm lại bằng cơ chế mới:

1\. Mỗi người trúng có MỘT CÀNG RIÊNG chạy theo máy trạng thái độc lập: lắc lư quét -> ngắm -> hạ -> (hụt -> nhấc lên thử lại | gắp trúng) -> kéo lên -> thả vào ống trả giải. Không còn "lần đầu luôn hụt". Mỗi càng quyết định hụt hay không NGẪU NHIÊN theo dramaLevel (thấp: 0 lần hụt chủ yếu, vừa: 0-1, cao: 0-2) nhưng LUÔN kết thúc là gắp trúng đúng người đã chốt; chặn vòng lặp vô hạn.

2\. Các càng bắt đầu so le (stagger) vài trăm ms, tối đa 4 càng cùng lúc, N lớn hơn thì chia đợt có nhịp; hai càng không được cùng nhắm một người và không đâm xuyên nhau (tránh va chạm bằng làn riêng hoặc khoảng cách tối thiểu).

3\. "Hụt" nên hài: càng chụp trượt, người né, hoặc kẹp nhầm người qua đường rồi họ tuột ra.

4\. Dây cáp: độ dài dây tính từ vị trí càng ở mỗi frame (không tween riêng), để dây kéo về luôn khớp càng. Mọi chuỗi (hạ, gắp, kéo, thả, capsule mở) đi qua choreo.ts với nhãn; SFX (claw\_move, claw\_drop, claw\_grip, claw\_miss, claw\_win) bắn ở cùng nhãn.

5\. Reveal: viên capsule có tên rơi ra, mở ra cùng nhịp với result\_pop, rồi vào màn hình kết quả dùng chung.



Tiêu chí: N = 1, 2, 3, 5 đều chạy đúng, đủ người, không càng nào kẹt, không còn lệch dây/càng, kịch tính nhưng không dài dòng quá 12 giây cho N=1.

