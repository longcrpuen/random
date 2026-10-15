Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/claw/\*.



1\. Tích hợp registry: mọi actor (người, NPC, thú, props) bị ảnh hưởng hợp lý (thú và NPC cũng né/hoảng, người bị kẹp nhầm có thể là NPC rồi tuột ra); dùng pose của agent char (dangle khi bị kẹp).

2\. HIỆU ỨNG NỀN: backdrop.setEffect shake nhẹ khi càng đập xuống, flicker đèn như máy arcade, tint hồng/neon dịu, ray sáng từ càng; bụi bay khi càng chạm đất; phục hồi sạch.

3\. Thoại qua speech API (owner = 'claw'); không để lại thoại sau lượt.

4\. Giữ cơ chế nhiều càng độc lập đã làm; chạy ổn N = 1, 2, 3, 5, 15; dây luôn khớp càng.



Tiêu chí: mode máy gắp cùng "họ" với các mode khác (diễn viên + nền phản ứng), không lỗi thoại/layer.

