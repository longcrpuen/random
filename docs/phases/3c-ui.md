Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/ui/\*.



1\. Popup kết quả: to hơn rõ rệt để trình chiếu trên máy chiếu. Tên người trúng chữ rất lớn (cỡ chữ tính theo vw/clamp, tối thiểu khoảng 72px ở 1080p, người trúng nhiều thì tự co giãn nhưng vẫn lớn), tương phản cao, chân dung to, câu quip to dễ đọc ở khoảng cách xa; bố cục gọn, không che UFO/cảnh quan trọng. Thêm cài đặt "Cỡ hiển thị kết quả: vừa / lớn / rất lớn (máy chiếu)" và nhớ lựa chọn.

2\. Phím Space: khi popup kết quả đang hiện, bấm Space đóng popup VÀ bắt đầu lượt mới ngay trong một lần bấm (thêm công tắc cài đặt để đổi thành "Space chỉ đóng popup"). Esc cũng đóng popup. Không để popup treo khi lượt mới bắt đầu.

3\. Dropdown: bỏ <select> mặc định của trình duyệt, tự làm component dropdown/listbox khớp UI hiện tại (bo tròn, viền mận dày, hover/focus hồng, mũi tên đúng style, bật bằng phím mũi tên/Enter/Esc, hoạt động trên điện thoại). Thay MỌI dropdown trong app (Mỗi lượt, chọn mode, danh sách...).

4\. Danh sách người: thêm nút "ảnh riêng" cho từng người (tải/dán ảnh, xóa) gọi API setAvatar/clearAvatar của char-art, và chọn nhân vật dựng sẵn (bò, mèo...) qua listPresets()/setPreset(). Hiện thumbnail nhỏ cạnh tên. Nếu API chưa có thì dùng stub và ghi vào docs/handoff/ui.md.



Tiêu chí: nhìn từ cuối phòng vẫn đọc được tên; Space hoạt động đúng; mọi dropdown nhìn thống nhất.

