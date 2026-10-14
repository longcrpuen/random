Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/scene/\*, src/world/crowd/\*.



1\. Nhân vật đang chỉ tập trung ở dải ngang giữa màn hình. Mở rộng "mặt đất" thành khu đi bộ sâu hơn (vỉa hè + quảng trường/đường, chiếm khoảng 55-65% chiều cao màn hình phía dưới), có chiều sâu phối cảnh: người ở xa nhỏ/nhạt hơn, ở gần to hơn, nhiều làn đi.

2\. Rải nhân vật đều trên toàn bộ khu đi bộ bằng lấy mẫu kiểu Poisson-disk (khoảng cách tối thiểu theo kích cỡ bubble), đi theo quỹ đạo khác nhau (không chỉ đi ngang một đường thẳng): lang thang, dừng lại, đổi hướng, đổi làn nhẹ. Bubble tên không chồng lên nhau nhiều (giải quyết chồng lấn cơ bản, ưu tiên người ở gần camera hơn).

3\. Giữ quy tắc z-order theo đường chân: vật nào chân thấp hơn thì vẽ trước mặt; thú nhỏ luôn dưới người; bubble luôn trên cùng. Thêm lại props (cột đèn, thùng rác, cây, xe đạp) rải ra cùng khu vực mới cho hợp bố cục.

4\. Hiệu năng: giữ >= 55fps với 80 nhân vật + 20 người qua đường; culling ngoài màn hình.



Tiêu chí: nhìn tổng thể cảnh đông vui, lấp đầy khung hình, không có vùng trống lớn hoặc người đứng chồng lên nhau lộ liễu; với danh sách 5 người và 60 người đều đẹp.

