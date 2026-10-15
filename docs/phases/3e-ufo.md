Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/ufo/\*.



1\. HÚT DẦN, NỔI BẬT NGƯỜI BỊ HÚT: người trúng được kéo DẦN từ vị trí gốc về phía tàu bay theo đường cong, rồi chui vào bụng đĩa và biến mất BÊN TRONG đĩa (mask theo mép bụng đĩa, KHÔNG mờ dần, KHÔNG nhạt nhòa). Khi bị hút, nhân vật đó phải NỔI BẬT: viền sáng/rim light màu rực, hơi phóng to, vệt sao lấp lánh theo sau, bubble tên phóng lớn nảy lên, chùm tia sáng đậm hơn quanh người đó, nền xung quanh tối nhẹ như đèn pha. Người không trúng không bị làm nổi bật.

2\. Giữ: UFO to, bụng đĩa nhìn rõ (ufo.hatchPoint), tia thẳng co giãn, đường cong, pose theo giới của agent char: nam armsUp rồi coverBoxers khi quần bay (quần sịp chấm bi nhiều màu đã khôi phục), nữ holdSkirt (1 tay trước, 1 tay sau thân), không bao giờ mất quần.

3\. TÁC ĐỘNG LÊN TẤT CẢ DIỄN VIÊN: mọi actor trong world.actors (người đặt tên, NPC, thú, props như cột đèn/thùng rác/xe đẩy/xe buýt) bị ảnh hưởng bởi lực hút/gió (lift, wind, panic); NPC và chó cũng hoảng loạn, bay lơ lửng như người khác.

4\. HIỆU ỨNG NỀN: backdrop.setEffect: tint tím nhạt, dim/blackout chớp, shake nhẹ, wind (cờ phướn bay), lightRays từ UFO, flicker đèn/biển hiệu; phục hồi sạch khi kết thúc.

5\. Thoại chỉ qua speech API (owner = 'ufo'); âm thanh/hình khớp khung hình qua choreo.



Tiêu chí: người bị hút nổi bật và rõ hành trình từ gốc tới bụng đĩa, không có hiện tượng mờ dần; toàn bộ cảnh (kể cả NPC, chó, nền) phản ứng.

