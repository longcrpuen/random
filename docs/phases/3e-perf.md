Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



Mục tiêu: máy người dùng KHÔNG yếu nhưng FPS chỉ 34-39 khi diễn hiệu ứng. Đạt >= 60fps ổn định (hoặc bằng tần số quét màn hình), p95 frame time < 16.6ms, không giật do GC, ở mọi mode với N = 1, 5, 15, có 30 người đặt tên + 20 NPC + thú.



QUY TRÌNH: ĐO TRƯỚC, RỒI MỚI SỬA.

1\. Đo trên bản PRODUCTION (npm run build \&\& npm run preview), không đo ở dev server, đóng DevTools. Ghi frame time (CPU/GPU), số draw call, số texture/bộ nhớ, số object, GC. Bắt đầu bằng profiler của Chrome (Performance) + Spector.js/PixiJS devtools. Xác định CPU-bound hay GPU-bound rồi mới chọn cách. Xác nhận các bộ kiểm tra/overlay dev (bất thường cảnh, overflow audit, assertion) bị loại khỏi bản production.

2\. Danh sách kỹ thuật (làm theo thứ tự lợi ích/đo được, báo trước/sau từng bước):

&#x20;  - Gộp draw call: atlas texture cho toàn bộ bộ phận nhân vật/thú/props/backdrop; ParticleContainer cho hạt (lá, bụi, bong bóng khí, bọt, sparkle); typed array cho hạt, không cấp phát mỗi frame.

&#x20;  - Cache tĩnh: các lớp backdrop render một lần thành texture (cacheAsTexture/RenderTexture), parallax chỉ dịch chuyển sprite; chỉ tách động phần có hiệu ứng.

&#x20;  - Chữ: bubble tên render một lần thành texture (hoặc BitmapText), không dựng lại chữ mỗi frame.

&#x20;  - Filter: bỏ filter trên từng sprite/diện tích lớn; nếu cần thì filter độ phân giải thấp (0.5) trên vùng giới hạn (filterArea); nước/ánh sáng dùng shader trên một quad duy nhất.

&#x20;  - Độ phân giải thích ứng: giới hạn devicePixelRatio (tối đa \~1.5), tự hạ resolution khi frame time vượt ngưỡng và nâng lại khi dư.

&#x20;  - Logic: bước thời gian cố định cho mô phỏng, render mỗi frame; chỉ cập nhật diễn viên đang hiển thị/đang hoạt động (ngủ diễn viên ngoài màn hình); sắp xếp z/depth chỉ khi y thay đổi và giới hạn \~15Hz; né bubble chồng lấn bằng lưới băm không gian ở \~10Hz thay vì O(n^2) mỗi frame.

&#x20;  - Không rò rỉ: mỗi mode cleanup phải kill mọi tween/ticker/listener (rò rỉ khiến app chậm dần qua các lượt và là nghi vấn của lỗi tốc độ); dùng engine.metrics để chứng minh số lượng không tăng sau 50 lượt.

&#x20;  - GSAP/choreo: một timeline chủ cho mỗi mode, tránh hàng trăm tween nhỏ rời; dùng transform/opacity trong DOM overlay, contain: layout paint, tránh layout thrash, popup chỉ cập nhật khi cần.

&#x20;  - Renderer: antialias tắt (bù bằng resolution), powerPreference 'high-performance', thử WebGL và WebGPU (nếu Pixi hỗ trợ ổn định) rồi chọn cái nhanh hơn trên máy này, giữ WebGL làm mặc định.

&#x20;  - Build: code-splitting tải lười các mode khi cần, nén ảnh/atlas vừa kích thước (không texture khổng lồ), preload atlas.

&#x20;  - Nâng cao (chỉ làm nếu vẫn chưa đạt): đưa mô phỏng đám đông vào Web Worker; OffscreenCanvas.

3\. Thêm HUD hiệu năng (dev): frame time, FPS, draw call, texture memory, tween/listener đang chạy. Thêm cài đặt "Chất lượng: Tự động / Cao / Vừa / Thấp" (Tự động hạ hiệu ứng khi FPS < 45 liên tục 2 giây, báo nhỏ, có thể bật lại).

4\. Không đổi hành vi hay giao diện đã được duyệt. Ghi bảng trước/sau từng bước vào docs/handoff/perf.md, kèm 3 hướng dẫn cho người dùng (chạy production, đồng bộ GPU rời, đóng DevTools).



Tiêu chí: số liệu trước/sau rõ ràng, >= 60fps ổn định ở mọi mode, không giảm chất lượng hình ảnh đáng kể.

