Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/character/\* (CharacterBuilder, pose, creature, preset, bảng debug).



1\. QUẦN NAM: hiện là một khối liền trông dị. Làm 2 ống quần riêng (trái/phải) với đường đũng quần rõ ràng, đi bộ thì hai chân bước lệch nhau đúng. KHÔI PHỤC tính năng quần sịp chấm bi nhiều màu: khi quần dài bay mất thì lộ quần đùi chấm bi, mỗi người một màu khác nhau trong cùng lượt (màu từ tokens); thêm test hồi quy để tính năng này không biến mất lần nữa.

2\. TAY TRƯỚC/SAU THÂN: mỗi nhân vật có tay phía trước thân (z trên thân) và tay phía sau thân (z dưới thân), với thứ tự layer đúng. Mọi pose chỉ định từng tay thuộc lớp nào.

3\. BỘ TƯ THẾ phải CHẠY ĐƯỢC (hiện holdSkirt, coverBoxers, dangle không hoạt động):

&#x20;  - holdSkirt (nữ): 1 tay trước thân ghì váy phía trước, 1 tay sau thân ghì váy phía sau, váy vẫn phấp phới, chân đạp. Không bao giờ mất quần.

&#x20;  - coverBoxers (nam): 1 tay trước, 1 tay sau che quần đùi chấm bi, hơi khom, ngại ngùng.

&#x20;  - dangle: bị túm cổ áo, tay buông, chân đung đưa; điểm túm là cổ áo/gáy.

&#x20;  - armsUp, panicRun, flail như hợp đồng. Chuyển pose mượt.

&#x20;  Tạo trang debug "Phòng trưng bày tư thế": mọi pose x 3 giới x vài ngoại hình, có nhãn.

4\. THÚ PRESET: khi chọn bò/gà/vịt... nhân vật hiện ra chỉ là một khối trắng bo góc (preset chỉ hoạt động ở icon khi bị bắt). Tìm nguyên nhân (texture chưa tải/placeholder, generateTexture lỗi, mask cắt hết, async chưa await) và làm lại: buildCreature(kind, variant) vẽ bằng code theo style guide cho bò (đốm, sừng, mũi hồng), gà, vịt, mèo, thỏ, gấu, chó; mỗi con có thân/đầu/chân/đuôi tách bộ phận, đi bộ nhún dễ thương, viền mận, bóng đổ mềm, có pose lắc/vùng vẫy khi bị bắt. Cả thú preset lẫn thú nền (chó/mèo/chim) dùng chung hàm này để cùng một họ hình ảnh. Kiểm tra cả ảnh tải lên của người dùng.

5\. Rà lại bảng debug người: nam/nữ/khác khác nhau rõ ràng, không còn khe đầu-thân, tóc nữ không bờm.



Tiêu chí: quần nam đúng 2 ống, sịp chấm bi trở lại; mọi pose chạy; chọn bò/gà/vịt thấy đúng con vật đi trong cảnh.

