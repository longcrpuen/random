Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/crowd/\*, src/world/actors/\*, src/world/speech/\*.



1\. XÓA NPC MỒ CÔI: có những NPC không thuộc bộ sinh "người qua đường" (cái chỉnh được bằng số lượng người đi dạo): người đứng gần xe đẩy, người ngồi ghế đá, người trang trí... Tìm toàn bộ thực thể người như vậy (kể cả trong props/backdrop, báo handoff cho agent chủ sở hữu nếu nằm ngoài vùng của bạn) và XÓA. Quy tắc cứng: mọi người trong cảnh chỉ là (a) người đặt tên hoặc (b) người qua đường do bộ sinh tạo. Chỉ giữ động vật. Thêm khẳng định dev: assertOnlySpawnedHumans().

2\. Spawn và di chuyển tôn trọng stage.bounds và actorScale của agent stage; mật độ thích nghi; né chồng lấn bubble với kích thước mới.

3\. NPC và người đặt tên cùng dựng bằng CharacterBuilder (cùng bộ xương, nét StyleKit, chu kỳ đi, pose). fillerCount chạy đúng và đổi tức thì.

4\. Giữ registry diễn viên, speech API; mọi diễn viên (người, thú, props) phản ứng với mọi hiệu ứng; trang Phòng trưng bày diễn viên cập nhật.



Tiêu chí: đếm người trong cảnh = người đặt tên + người qua đường; không còn NPC lạ; mọi thứ nằm trong biên.

