# DỰ ÁN: "Ai Bị Hút?" (tên tạm, đổi được) — web bốc người ngẫu nhiên kiểu hoạt hình

## Mục đích
Web giải trí chill cho nhóm bạn (chủ yếu các bạn nữ). Một người bấm "Bốc!", một sự kiện hài hước xảy ra trong cảnh phố đầy người đi bộ, vài người bị "bắt", tên hiện ra, (tùy chọn) bị loại khỏi danh sách, rồi bốc tiếp.
Toàn bộ giao diện bằng TIẾNG VIỆT (đầy đủ dấu). Chạy hoàn toàn phía client, không backend, không tài khoản. Dữ liệu lưu localStorage/IndexedDB.

## Tech
Vite + TypeScript (strict) + PixiJS (bản ổn định mới nhất) cho cảnh. UI điều khiển (panel cấu hình, danh sách, kết quả) là DOM overlay + CSS thuần với design tokens. Animation: GSAP hoặc tween tự viết. Âm thanh: WebAudio. Không thêm thư viện nặng nếu không cần, mỗi dependency phải có lý do.

## Kiến trúc (bắt buộc, để thêm mode mới chỉ cần thêm 1 thư mục)
- src/core: rng, store (state + persist), config schema, event bus.
- src/world: Scene (các lớp parallax), Crowd, Person, CharacterBuilder, NameBubble.
- src/modes/<tên-mode>/: mỗi mode là 1 plugin theo interface PickMode:
  { id, name (tiếng Việt), description, weight, run(ctx, chosen): Promise<void> }
  Mode CHỈ diễn animation cho danh sách `chosen` đã được chốt sẵn, KHÔNG được tự quyết ai trúng.
- src/ui: DOM overlay. src/audio. src/assets.
- Luồng một lượt: Engine lấy pool những người còn sống -> chốt `chosen` bằng crypto.getRandomValues (có hỗ trợ trọng số, không trùng, N = min(picksPerRound, số người còn lại)) -> chọn mode (cụ thể hoặc "Bất ngờ" theo trọng số) -> mode.run -> màn hình kết quả -> loại người trúng (nếu bật) -> sẵn sàng lượt tiếp.
- MỌI mode, kể cả mode thêm sau, phải tôn trọng cấu hình "số người mỗi lượt" (1-20), diễn đúng N người, và chạy mượt với N lớn (đồng loạt hoặc lần lượt có nhịp).

## Dữ liệu
Person: { id, name, gender: 'nam'|'nu'|'khac', avatar?: ảnh tùy chỉnh, weight (mặc định 1), alive }.
Config: picksPerRound, removeAfterPick, modeSelection (cụ thể | Bất ngờ + trọng số từng mode), fillerCount (người qua đường không tên), dramaLevel (thấp/vừa/cao), soundOn, reducedEffects, showFunnyCaptions.
Có nhiều danh sách lưu được; nhập nhanh bằng cách dán text, mỗi dòng "Tên, nam/nữ/khác" (giới tính tùy chọn).

## Phong cách hình ảnh (style guide, ghi vào DESIGN.md)
- Vector hoạt hình cute, nét viền dày bo tròn, KHÔNG viền đen thuần: dùng màu mận đậm (khoảng #6B3A5B).
- Tone hồng sáng, ấm, "buổi sáng nắng nhẹ": nền kem-hồng phấn, hồng đào, hồng cánh sen làm điểm nhấn, xen xanh bạc hà/vàng bơ/tím lavender. Bảng 10-12 màu cố định, định nghĩa thành tokens, không dùng màu ngoài bảng.
- Nhân vật tự vẽ bằng code (ghép bộ phận: đầu, tóc, thân, áo, quần/váy, giày), đổi màu được, nhiều kiểu tóc/áo/dáng. KHÔNG dùng emoji làm nhân vật, KHÔNG dùng ảnh AI gen lung tung.
- Font: chọn font bo tròn hỗ trợ tiếng Việt đầy đủ (ví dụ Baloo 2 cho tên/tiêu đề, Nunito cho UI). Không dùng Inter/Roboto/system font mặc định.
- Chuyển động có "trọng lượng": anticipation, overshoot, squash & stretch, chậm vào nhanh ra; mỗi hiệu ứng lớn có camera shake nhẹ + particles + âm thanh. Tránh tween đều đều.
- Hài hước, dễ thương, KHÔNG phản cảm: gag quần/váy luôn có đồ bên trong (quần đùi chấm bi, quần bí/short dưới váy), không hở hang, không khiêu gợi. Có công tắc "gag quần áo" trong cấu hình.

## Chống slop (nghiêm ngặt)
- Trước khi viết UI hoặc animation, đọc và áp dụng skill design-taste-frontend và skill impeccable; ghi các quyết định thiết kế vào DESIGN.md.
- Cấm: gradient tím-xanh mặc định, glassmorphism, glow neon, card bo góc đồng loạt không có chủ đích, bố cục "template SaaS", lưới nền trang trí, emoji thay icon, text lorem/placeholder tiếng Anh, copy chung chung kiểu "Khám phá ngay".
- Mọi chữ hiển thị là tiếng Việt tự nhiên, vui, đúng giọng nhóm bạn.
- Mọi hiệu ứng phải phục vụ gag hoặc cảm giác; không thêm hiệu ứng cho có.

## Hiệu năng & truy cập
- Mục tiêu >= 55fps với ~80 nhân vật + 20 người qua đường trên laptop tầm trung. Dùng object pooling, spritesheet/texture cache, giới hạn filter nặng, cắt cảnh ngoài màn hình.
- Tôn trọng prefers-reduced-motion và công tắc "giảm hiệu ứng".
- Dùng được trên điện thoại và máy tính; chế độ trình chiếu toàn màn hình; phím tắt (Space = Bốc).

## Quy trình làm việc cho MỖI phase
1. Đọc PROJECT_BRIEF.md + DESIGN.md. Lập kế hoạch ngắn (liệt kê file sẽ tạo/sửa, rủi ro), rồi mới code.
2. Code theo đúng kiến trúc trên; không làm trước phase sau.
3. Chạy build + lint + type-check, sửa đến khi sạch.
4. Mở app trong trình duyệt, chụp ảnh/quay clip các trạng thái chính, kiểm tra console không lỗi, kiểm tra FPS.
5. Tự phê bình hình ảnh bằng impeccable (critique/audit) và taste skill, đối chiếu style guide; liệt kê điểm chưa đạt và sửa.
6. Viết walkthrough: đã làm gì, cách tự kiểm tra, ảnh/clip, vấn đề còn tồn đọng, đề xuất tinh chỉnh.
7. DỪNG và chờ tôi duyệt. Không tự qua phase kế.