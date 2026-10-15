Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



Bạn là agent REVIEW ĐỘC LẬP, chưa từng thấy quá trình code. KHÔNG sửa code. Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/handoff/\*. Chạy bản production, quay clip/chụp ảnh từng mode với N = 1, 2, 5, 15, có nam/nữ/khác/thú preset, ở 1920x1080, 1366x768, 1280x720, 390x844.

Kiểm tra lần lượt: hệ số chế độ = 0 không bao giờ xuất hiện (chạy 200 lượt "Bất ngờ"); Cài đặt dạng dọc dễ nhìn; bấm Bốc từ mọi nút đều đóng popup; thời lượng lượt không tăng qua 30 lượt, metrics không rò; chọn bò/gà/vịt thấy đúng con vật đi trong cảnh; NPC/thú/props cùng họ hình ảnh với nhân vật chính và bị MỌI hiệu ứng tác động; quần nam đúng 2 ống, sịp chấm bi nhiều màu hoạt động; pose nữ ghì váy, nam che quần (1 tay trước, 1 tay sau), túm cổ; UFO hút dần, nhân vật bị hút nổi bật, chui vào đĩa không mờ nhạt; bồ nông mỏ và túi da liền khớp, ĩa ra đúng người vừa ngoạm; sóng thần nước dâng từ dưới, nền toàn cá và người trôi nổi, chỉ chosen trong bong bóng ở phía trước; Cụ Chó bắt đúng người và không còn thoại rò; hiệu ứng nền hiện rõ ở từng mode; khung báo lỗi đỏ không xuất hiện; FPS >= 60 trên bản production.

Chạy /impeccable critique + /impeccable audit và taste skill. Ghi docs/review/3e.md: bảng đạt/chưa đạt kèm ảnh/clip, 5 điểm giống slop nhất, danh sách sửa xếp theo ưu tiên.

