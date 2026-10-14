# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + TypeScript (strict) + PixiJS v8 + DOM overlay Vanilla CSS + Vitest

## Users

Nhóm bạn trẻ (chủ yếu là các bạn nữ) tụ tập chơi giải trí, họp mặt nhóm, lớp học hoặc chơi game online cùng nhau. Cần một công cụ bốc thăm ngẫu nhiên công bằng, vui vẻ, hài hước, dễ thương và mang lại tiếng cười sảng khoái.

## Product Purpose

"Ai Bị Hút?" là một web bốc người ngẫu nhiên mang phong cách hoạt hình đường phố cute, ấm áp. Khi người chơi bấm "Bốc!", một sự kiện hài hước xảy ra giữa đám đông đi bộ (ví dụ: bị đĩa bay hút, hố sụt, gió lốc cuốn, tay khổng lồ gắp...), những người được chọn sẽ bị "bắt", tên nổi bật lên, và tùy chọn loại khỏi danh sách cho các vòng sau. Thành công nghĩa là người chơi thấy hồi hộp, bật cười và hào hứng mỗi lần bấm bốc.

## Positioning

Khác với các vòng quay may mắn generic hình tròn cứng nhắc, bảng quay số nhàm chán hoặc công cụ bốc thăm đơn điệu: "Ai Bị Hút?" biến mỗi lượt bốc thăm thành một màn trình diễn hài kịch ngắn (gag cartoon) sống động giữa lòng thành phố, nơi từng người bạn được hóa thân thành nhân vật hoạt hình dễ thương.

## Operating Context

- Chạy trực tiếp trên trình duyệt máy tính (có phím tắt Space nhanh, chế độ toàn màn hình cho máy chiếu/ti vi tiệc tùng) và điện thoại di động (thao tác chạm 1 tay mượt mà).
- Hoạt động 100% offline/client-side, không cần đăng nhập, không máy chủ backend, dữ liệu lưu tự động vào localStorage.
- Giao diện 100% tiếng Việt chuẩn mực, có đầy đủ dấu thanh điệu, câu từ hóm hỉnh, gần gũi.

## Capabilities and Constraints

- Khả năng chọn từ 1 đến 20 người mỗi lượt (picksPerRound).
- Tự động giới hạn số người bốc theo số người còn lại trong danh sách còn sống (alive).
- Thuật toán RNG mật mã học `crypto.getRandomValues`, hỗ trợ trọng số cá nhân hóa, tuyệt đối không trùng lặp trong một lượt bốc.
- Kiến trúc plugin mở rộng: thêm màn bốc mới (`PickMode`) chỉ bằng cách thêm 1 thư mục riêng biệt. Mode chỉ nhận danh sách `chosen` từ lõi và diễn hoạt, không tự ý can thiệp kết quả.
- Tùy chọn luật chơi: loại người trúng (`removeAfterPick`), chế độ chọn mode (chỉ định hoặc Bất ngờ theo trọng số), số người qua đường (filler), mức độ drama, bật/tắt âm thanh, giảm hiệu ứng.
- Nhập danh sách nhanh dạng văn bản: mỗi dòng `Tên, giới tính` (nam/nữ/khác).

## Brand Commitments

- Phong cách: Hoạt hình vector đáng yêu, ấm áp, tone "buổi sáng nắng nhẹ" (hồng phấn, đào, kem, điểm xuyết mint/bơ/lavender).
- Nét vẽ: Đường viền dày bo tròn, dùng màu mận đậm `#6B3A5B`, cấm dùng viền đen thuần `#000000`.
- Chuyển động: Hoạt hình có gia tốc, đàn hồi (squash & stretch, anticipation, overshoot).
- Văn minh & Trong sáng: Các trò đùa trang phục (gag quần/váy) luôn có đồ bảo hộ bên trong (quần đùi chấm bi, short ngắn), không hở hang, có công tắc bật/tắt trong cài đặt.

## Evidence on Hand

- Tài liệu kiến trúc và định hướng chi tiết tại `PROJECT_BRIEF.md`.
- Kế hoạch triển khai tại `phase0_plan.md`.

## Product Principles

1. **Công bằng tuyệt đối ở lõi, bất ngờ hỗn loạn ở hoạt hình**: RNG là sự thật toán học không thể can thiệp; mode hoạt họa chỉ là sân khấu biểu diễn kết quả.
2. **Thân thiện và ấm áp**: Mọi màu sắc, nét vẽ và âm thanh đều hướng tới cảm giác dễ chịu, tươi tắn như một buổi sáng đẹp trời cùng bạn bè.
3. **Mượt mà và linh hoạt**: Tối ưu 60fps trên thiết bị phổ thông, không giật lag ngay cả khi chọn 20 người cùng lúc.
4. **Không slop**: Cấm giao diện khuôn mẫu SaaS, cấm hiệu ứng màu mè rẻ tiền, mọi chi tiết đều được thiết kế có chủ đích.

## Accessibility & Inclusion

- Hỗ trợ công tắc "giảm hiệu ứng" và tôn trọng `prefers-reduced-motion` của hệ điều hành.
- Phông chữ bo tròn rõ ràng, tương phản màu sắc đạt chuẩn, hỗ trợ đầy đủ bộ gõ và hiển thị dấu tiếng Việt.
- Điều khiển bằng cả bàn phím (Spacebar) lẫn cử chỉ chạm (Touch/Click).
