Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/character/\* (CharacterBuilder, bộ phận, hoạt ảnh nhân vật).



1\. Tóc nhân vật nữ đang lòi ra phía trước thân, nhìn như bờm sư tử. Sửa theo lớp: mảng tóc sau gáy nằm SAU thân (z thấp nhất), mái và tóc hai bên nằm sau đầu một phần và ôm theo khuôn mặt, tóc không bao giờ che phần thân/áo phía trước ngoài phần xõa vai hợp lý. Mọi kiểu tóc nữ (ngắn, dài, búi, đuôi ngựa, xoăn...) phải qua kiểm tra bằng bảng debug "tổ hợp nhân vật" (tóc x áo x giới tính x trạng thái đi/chạy/bị hút/chỉ còn quần đùi), chụp ảnh chứng minh không còn kiểu nào bị bờm.

2\. Nhân vật custom: kiểm tra tính năng "ảnh riêng" (Phase 2). Nếu đã có, đảm bảo hoạt động tốt với ảnh con bò: viền sticker, bóng, đi bộ nhún nhảy, không dùng gag quần/váy, hiển thị đúng trong mọi mode (UFO, máy gắp, bong bóng, bao của Cụ Chó, bọc mỏ bồ nông). Nếu chưa có hoặc lỗi, hiện thực đầy đủ (phần xử lý ảnh, lưu IndexedDB, render sticker; nút tải ảnh do agent ui làm, bạn cung cấp API: setAvatar(personId, file), clearAvatar(personId)).

3\. Thư viện nhân vật dựng sẵn vẽ bằng code theo style guide (không cần ảnh): bò, mèo, thỏ, vịt, gấu, mỗi con có dáng đi nhún dễ thương, màu từ tokens. Cung cấp API listPresets() và setPreset(personId, presetId) để agent ui gắn vào giao diện. Bò dựng sẵn phải thật dễ thương, nhận ra ngay là bò (đốm, sừng nhỏ, mũi hồng).



Tiêu chí: bảng debug sạch, ảnh bò thật và bò dựng sẵn đều đi bộ đẹp, không xuyên layer.

