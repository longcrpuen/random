Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/actors/\*, src/world/crowd/\*, src/world/speech/\*.



1\. ĐỒNG BỘ DIỄN VIÊN. Hiện NPC và thú (chó) dùng hệ vẽ/animation riêng nên nhìn khác hẳn nhân vật chính (khối cứng, chuyển động đơ, "như thiết kế bằng ngôn ngữ khác"), và KHÔNG bị UFO, sóng thần... tác động. Xây world.actors (registry) theo hợp đồng Actor. Chuyển TẤT CẢ sang đăng ký vào registry: người đặt tên, NPC/người qua đường, thú (chó/mèo/chim), props (cột đèn, thùng rác, xe đẩy "Bánh mì que", xe buýt, ghế...).

&#x20;  - NPC phải được dựng bằng CharacterBuilder của agent char (cùng bộ xương, cùng nét viền, cùng chu kỳ đi, cùng pose), chỉ khác biến thể ngoại hình. Xóa các renderer riêng cũ.

&#x20;  - Thú dựng bằng buildCreature của agent char. Dùng stub cho tới khi agent char nộp.

&#x20;  - Props thực hiện applyEffect hợp lý (lift bay lên/xoay, wind lắc, float nổi lềnh bềnh, shake rung).

&#x20;  - Tạo trang debug "Phòng trưng bày diễn viên" liệt kê mọi loại kèm nút "thử hiệu ứng" bắn lần lượt từng hiệu ứng vào toàn bộ registry; ghi log diễn viên nào KHÔNG phản ứng và sửa tới khi không còn.

2\. THOẠI CÓ VÒNG ĐỜI. Ảnh lỗi cho thấy 8 vi phạm INVALID\_BUBBLE: câu thoại của Cụ Chó ('Aura đỉnh nóc kịch trần!', 'Bái kiến tiền bối!', 'Hào quang chói lóa quá má ơi!'...) hiện ở bubble của người khác ngoài lượt diễn. Làm lại: speech.say(personId, text, {owner, ttl}); mỗi câu thuộc một owner (mode đang chạy), tự xóa khi hết ttl, khi mode cleanup, hoặc khi round kết thúc; bubble luôn quay về tên chuẩn khi hết thoại. Bộ kiểm tra bất thường kiểm theo owner đang hoạt động (không bắt nhầm thoại hợp lệ), chỉ chạy ở dev và tần suất thấp (\~2 lần/giây), nằm trong overlay debug gọn. Khi captionsEnabled() là false thì speech.say không làm gì.

3\. Tái hiện: chạy tự động 30 lượt qua mọi mode, không còn vi phạm; mọi diễn viên reset sạch sau mỗi lượt.



Tiêu chí: nhìn NPC, thú, người đặt tên là một họ; mọi hiệu ứng đều lan tới tất cả; không còn khung báo lỗi đỏ.

