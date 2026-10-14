Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/pelican/\*. ĐƯỢC PHÉP làm lại toàn bộ hình ảnh con bồ nông (hiện tại xấu: thân là khối bầu dục thô, đuôi hồng răng cưa lạc quẻ, mỏ mảnh và rời rạc, không có chi tiết).



Thiết kế GỐC theo style guide, KHÔNG mô phỏng nhân vật của game hay tác phẩm nào khác.



BƯỚC 1 - Tạo "character sheet" trước khi gắn animation (trang sandbox/pelican.html): ảnh nhìn nghiêng + nhìn chéo + 3 biểu cảm (bình thường, ngoạm, nhả). Thiết kế: bồ nông trắng-hồng cute, thân hình giọt nước tròn mập, cổ cong chữ S, mỏ dài với túi mỏ màu hồng đào phồng ra bên dưới (có thể căng phồng khi chứa người), đầu có mào/lông xù nhỏ, mắt tròn to có đồng tử và highlight, má hồng, cánh lớn với các lớp lông có đầu lông rõ, đuôi bằng lông chứ không phải tam giác, chân vịt cam/vàng có màng. Dựng bằng nhiều bộ phận SVG/path tách lớp (thân, cổ, đầu, mỏ trên, túi mỏ, cánh gần, cánh xa, chân, đuôi) có điểm xoay riêng cho animation; nét viền mận thống nhất độ dày, các mối nối bo tròn, bóng đổ 1 tông mềm, không có góc nhọn lạ. Tự phê bình bằng impeccable + taste và sửa tới khi đẹp RỒI mới sang bước 2.



BƯỚC 2 - Gắn vào mode:

&#x20;  - Kích thước: sải cánh khoảng 50-60% chiều rộng màn hình.

&#x20;  - Bay vào, sà xuống, NGOẠM ĐÚNG người trúng (khóa mục tiêu theo personId, mỏ chạm đúng vị trí người đó, người đó là người biến mất khỏi mặt đất), thấy hình người phồng trong túi mỏ kèm bubble tên đúng người, túi phồng dần theo số người, vỗ cánh bay vào giữa, há mỏ nhả ra để công bố. Người khác la hoảng/né (chỉ khi captionsEnabled()).

&#x20;  - Mọi chuỗi dùng choreo.ts với nhãn: mỏ đóng - người biến khỏi mặt đất - túi phồng cùng một nhãn; SFX pelican\_swoop/pelican\_gulp trùng khung hình.

&#x20;  - Pelican luôn nằm trên đám đông (layer đúng). Dev assertion: người bị ngoạm là chosen.

&#x20;  - Hoạt động với nhân vật custom (bò), N = 1, 2, 5, 15.



Tiêu chí: character sheet đẹp trước, sau đó animation ngoạm đúng người, đồng bộ.

