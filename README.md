# Ai Bị Hút?

[![CI](https://github.com/longcrpuen/random/actions/workflows/ci.yml/badge.svg)](https://github.com/longcrpuen/random/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![PixiJS v8](https://img.shields.io/badge/PixiJS-v8-E72264)
![Vitest 3](https://img.shields.io/badge/Vitest-3-6E9F18?logo=vitest&logoColor=white)

Ứng dụng chọn ngẫu nhiên có hoạt ảnh 100% client-side (PWA) dành cho lớp học, đội nhóm và sự kiện trực tiếp — không backend, không tracking, mọi dữ liệu chỉ lưu trên trình duyệt của bạn.

## Tính năng nổi bật

- **5 chế độ chọn hoạt ảnh:** **Đĩa Bay UFO**, **Cần Gắp (Claw)**, **Sóng Thần (Tsunami)**, **Bồ Nông (Pelican)**, **Cụ Chó Hào Quang (Aura Dog)** kèm chế độ **Bất Ngờ (Surprise mix)** và bỏ qua nhanh trong lượt (`Esc`).
- **Chủ đề 4 mùa chuyển tiếp mượt (Xuân / Hạ / Thu / Đông):** Thanh trượt 4 quý căn chỉnh chính xác, cảnh nền, hạt hiệu ứng và bảng màu giao diện đồng bộ theo từng mùa.
- **Hiển thị thích ứng 60–144 Hz:** Tự động nhận diện tần số quét qua `p20` và hạ bậc chất lượng thích ứng để giữ chuyển động mượt mà.
- **Hệ thống âm thanh:** Dual-deck smoothstep crossfade cho nhạc nền (BGM), tự động giảm âm lượng (ducking) trong lượt chọn, hiệu ứng âm thanh (SFX) tổng hợp bằng Web Audio API và hỗ trợ tải nhạc nền tùy chỉnh.
- **PWA & dùng ngoại tuyến:** Service Worker tự động gắn mã build vào cache (bỏ qua range-stream cho file âm thanh), lưu trạng thái bằng `localStorage`, xuất kết quả PNG và hỗ trợ luật chọn theo nhóm/giới tính.

## Bắt đầu nhanh

Yêu cầu: **Node.js >= 20**

```bash
npm ci
npm run dev      # Chạy server phát triển (Vite)
npm test         # Chạy toàn bộ test suite (Vitest)
npm run lint     # Kiểm tra ESLint (src & test)
npm run build    # Kiểm tra TypeScript và build production vào dist/
npm run preview  # Xem thử bản build production
```

## Cấu trúc dự án

```text
├── src/
│   ├── core/       # Logic chọn ngẫu nhiên, luật lọc, trạng thái & lưu trữ
│   ├── modes/      # 5 chế độ hoạt ảnh (UFO, Claw, Tsunami, Pelican, Aura Dog)
│   ├── world/      # Cảnh nền, kiến trúc, xe cộ và nhân vật
│   ├── ui/         # Giao diện điều khiển, HUD, cài đặt & chủ đề 4 mùa
│   └── audio/      # Web Audio SFX & trình phát BGM dual-deck
├── public/         # Tài nguyên tĩnh (audio, icons, manifest.webmanifest, sw.js)
└── test/           # Unit & integration tests (Vitest)
```

## Triển khai (Deploy)

Dự án đi kèm cấu hình [`netlify.toml`](netlify.toml) sẵn sàng triển khai trên Netlify: chuyển hướng SPA về `/index.html`, cấu hình cache headers tối ưu (`no-cache` cho `index.html`/`sw.js`, `immutable` cho `/assets/*`, range streaming cho audio) và các header bảo mật cơ bản.

## Giấy phép & Ghi nhận

- Phát hành theo [MIT License](LICENSE).
- Chi tiết về SFX, phông chữ và tài nguyên xem tại [CREDITS.md](CREDITS.md).
