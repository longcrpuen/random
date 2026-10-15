Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/pelican/\*.



LỖI: bồ nông bắt người nhưng trễ rất lâu mới công bố; khi zoom out thấy nó kẹt ở góc, mãi không xong.

1\. Tìm nguyên nhân gốc (đoán: đích bay nằm ngoài biên hoặc tính theo kích thước khung nhìn sai, vector NaN, điều kiện "đã tới nơi" không bao giờ thỏa, mục tiêu bị bỏ lại). Sửa tận gốc: đường bay luôn nằm trong stage.bounds, điều kiện tới đích có ngưỡng + hết thời gian thì snap.

2\. Bọc từng bước bằng choreo.step(name,{maxMs,onTimeout}) với phương án dự phòng, và cài mode.abort(): kể cả kẹt vẫn kết thúc trong ngân sách và công bố. Ngân sách đề xuất: <= 12 giây cho N=1, cộng \~2.5 giây mỗi người thêm.

3\. Giữ ý "ĨA RA đúng những người vừa ngoạm", mỏ và túi da liền khớp, ngoạm đúng người trúng, tác động mọi diễn viên, hiệu ứng nền, thoại qua speech, nét StyleKit, to theo actorScale.

4\. Test: 30 lượt liên tiếp ở nhiều khung nhìn và zoom, không lượt nào kẹt; log thời lượng từng lượt.



Tiêu chí: bồ nông không bao giờ kẹt, công bố ngay sau khi ĩa ra.

