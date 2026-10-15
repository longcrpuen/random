Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/character/creatures/\* và src/world/character/avatar/\*, chế độ "Custom/Thú" của trang debug.



1\. LỖI DEBUG: trong trang "Soi nhân vật", chế độ xem nhân vật custom vẫn chỉ ra một khối trắng bo góc dù ở ngoài cảnh người đã hóa thành động vật rồi. Nguyên nhân thường là đường code riêng/texture chưa sẵn sàng ở trang debug. Sửa để debug gọi ĐÚNG hàm buildCreature/avatar mà cảnh dùng (một đường duy nhất), hiển thị thú preset, ảnh tải lên, và cả pose (lắc, vùng vẫy, bị túm).

2\. THÚ NỀN (chó, mèo, chim): dựng lại bằng buildCreature + StyleKit, cute, nét thống nhất, có chu kỳ đi (chân, đuôi, tai), phản ứng với mọi hiệu ứng. Giữ động vật, đây là thứ duy nhất được giữ từ nhóm NPC cũ.

3\. THÚ PRESET (bò, gà, vịt, mèo, thỏ, gấu, chó): từng bộ phận tách, chuyển động dễ thương, sticker avatar dùng StyleKit.

4\. BÒ PHI CÔNG: buildCowPilot(): nửa thân trên của bò trong buồng lái kính của UFO: đầu, tai, sừng nhỏ, mũ/kính phi công, hai chân trước (móng) cầm cần điều khiển; mặt có chớp mắt, miệng; setMood(...): idle, nhìn chăm chú, kéo cần, reo mừng, cười, chỉ tay, ngạc nhiên. Vẽ qua StyleKit, cute, dễ nhận ra là bò.



Tiêu chí: debug custom hiển thị đúng con vật; mọi thú cùng một họ hình ảnh; bò phi công biểu cảm rõ.

