Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



Bạn là agent REVIEW ĐỘC LẬP, chưa từng thấy quá trình code. KHÔNG sửa code. Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/handoff/\*. Chạy bản production, quay clip/chụp ảnh từng mode với N = 1, 2, 5, 15, ở các khung nhìn trong BỘ TEST CHÉO (1920x1080, 2560x1080, 3440x1440, 1366x768, 1280x720, 390x844, zoom 50%/67%/125%), cả chế độ trình chiếu bằng P và F11.

Kiểm tra: không còn NPC lạ (chỉ người đặt tên + người qua đường + động vật); nét đồng bộ (trang Kiểm tra phong cách); có cây hoa hồng phấn và tông hồng ấm; nhân vật to rõ, tiểu tiết quần/váy nhìn thấy khi chiếu; panel thử nền ẩn/nhỏ; A2 đúng lớp, mọi chữ căn chuẩn; nền không thiếu và không có người ở xa khi zoom out/F11; popup kết quả đủ tên ở mọi N và cỡ chữ; thanh dưới là một khối gọn, chữ thẳng hàng; quần theo chân khi chạy, hai tay thấy rõ, pose ghì váy/che quần/túm cổ thật sự chạy; debug custom hiển thị đúng thú; UFO xịn, bò phi công, người bị lôi bay và vùng vẫy đúng giới; bồ nông không kẹt; máy gắp chậm; sóng thần bong bóng vỡ người rơi; mọi mode kết thúc trong ngân sách; FPS >= 60 ở bản production.

Chạy /impeccable critique + /impeccable audit và taste skill. Ghi docs/review/3f.md: bảng đạt/chưa đạt kèm ảnh/clip, 5 điểm giống slop nhất, danh sách sửa xếp theo ưu tiên.

