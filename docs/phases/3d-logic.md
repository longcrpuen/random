Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/core/\* (ủy quyền tạm).



1\. HỆ SỐ: Person.weight là số >= 0 (khoảng 0-10, bước 0.5, mặc định 1). weight = 0 nghĩa là KHÔNG BAO GIỜ được bốc. Pool hợp lệ = còn sống VÀ weight > 0. N thực tế = min(picksPerRound, số người hợp lệ). Bốc có trọng số không hoàn lại (không trùng người). Nếu không còn ai hợp lệ, Engine trả trạng thái NO\_ELIGIBLE để UI báo thân thiện, không chạy mode. Thêm cài đặt showZeroWeightInScene (mặc định false): người hệ số 0 hoặc bị ẩn khỏi cảnh, hoặc hiện làm người qua đường KHÔNG tên. Cung cấp isEligible(person) và scenePresence(person) cho UI/world dùng. Unit test: hệ số 0 không bao giờ trúng trong 100.000 lần bốc; tỉ lệ theo trọng số đúng xấp xỉ; không trùng; tất cả bằng 0 thì NO\_ELIGIBLE.

2\. GIỚI TÍNH: chuẩn hóa khi nhập (không phân biệt hoa thường, dấu, khoảng trắng): nam/nữ/nu/khác/khac/male/female/m/f... về 'nam'|'nu'|'khac'. Giá trị lạ -> 'khac' (KHÔNG âm thầm thành 'nam') và đánh dấu để UI cảnh báo. Migrate dữ liệu cũ trong localStorage. Test với danh sách mẫu 30 người: giới tính giữ đúng sau khi lưu/tải lại. (Có nghi vấn lỗi "nam nữ hiển thị giống nhau" bắt nguồn từ đây: tìm và sửa tận gốc, ghi nguyên nhân vào handoff.)

3\. KIỂM TOÀN BỘ CÀI ĐẶT: với MỖI cài đặt trong config (picksPerRound, removeAfterPick, modeSelection/trọng số mode, fillerCount, dramaLevel, soundOn, reducedEffects, gag quần áo, showFunnyCaptions, cỡ kết quả, Space behavior...) chứng minh nó thực sự có hiệu lực: test hoặc kiểm tra runtime, và áp dụng ngay không cần tải lại trang. Ghi bảng "cài đặt -> nơi được dùng -> đã kiểm" vào docs/handoff/logic.md. ĐẶC BIỆT showFunnyCaptions đang KHÔNG hoạt động: tạo một nguồn duy nhất captionsEnabled(), getPanicLine(), getQuip() (trả null khi tắt, kể cả các bubble "???"). Khi tắt: bubble chỉ hiện tên, không câu hoảng loạn, popup không có quip. Tìm mọi chỗ đang hard-code câu thoại và chuyển qua các hàm này (nếu chỗ đó ngoài vùng của bạn, ghi handoff chỉ rõ file:dòng cho agent chủ sở hữu).

4\. Engine: chosen là danh sách bất biến mang theo personId; cung cấp ctx.chosenIds và util assertTargetIsChosen(personId) (chỉ chạy ở dev) để các mode kiểm tra "đang tác động đúng người".



Tiêu chí: test xanh; hệ số 0 đúng; giới tính bền vững; công tắc thoại có tác dụng thật.

