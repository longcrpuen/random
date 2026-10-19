# THEO DÕI TIẾN ĐỘ PHASE 4.U MASTER (KIỂM TOÁN CUỐI CÙNG & ĐÓNG GÓI LÊN WEB) — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4U.md` | Đặc tả gốc: `docs/phases/PHASE_4U_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4U-01** | Hợp nhất 2 thư mục `custom/` (gốc) và `src/custom/` thành 1 nguồn dữ liệu duy nhất (Single Source of Truth) cho Thoại Con Bò và Nhạc Nền BGM (`edcptk.m4a`) | `break-ui` | [x] | `custom/*`, `src/custom/*` | Sửa thoại con bò hoặc nhạc ở `custom/` đồng bộ 100% vào app |
| **4U-02** | Chống treo vòng lặp `requestAnimationFrame` khi ẩn tab (`document.hidden` fallback sang `setTimeout` + watchdog timer) & Kẹp `delta <= 2.5` trong `scene.ts`/`person-sprite.ts` | `animation-performance`, `review-animations` | [x] | `modes/*`, `scene.ts`, `person-sprite.ts` | Đang bốc mà `Alt+Tab` ra ngoài rồi quay lại không bị treo lượt bốc hay văng nhân vật |
| **4U-03** | Khóa an toàn thuật toán bốc theo điều kiện giới tính (`pickRandomPersons` trong `rng.ts`) bằng phân nhóm 1 lượt + tự động bù suất khi cạn người 1 giới tính (0 dùng vòng lặp `while` gây nguy cơ treo máy) | `break-ui` | [x] | `src/core/rng.ts`, `character-builder.ts` | Bốc `Chỉ Nữ` / `1 Nam - 1 Nữ` khi danh sách chỉ còn 0 Nữ vẫn trả kết quả mượt trong `< 5ms` |
| **4U-04** | Sửa Service Worker `public/sw.js`: bỏ qua stream audio `.m4a`/`.mp3`/`Range`/`blob:` và áp dụng `Network-First` cho `index.html` để không bao giờ bị kẹt cache cũ khi cập nhật web trên Netlify | `break-ui` | [x] | `public/sw.js` | Nhạc `edcptk.m4a` phát mượt trên mọi trình duyệt; đẩy bản mới lên web nhận ngay không cần xóa cache |
| **4U-05** | Tạo file cấu hình `netlify.toml` chuẩn Production (build command, publish `dist`, cache headers, MIME `.m4a`, SPA redirect) & tối ưu tách chunk `vendor-pixi` trong `vite.config.ts` | `animation-performance` | [x] | `netlify.toml`, `vite.config.ts` | Chạy `npm run build` tạo thư mục `dist/` sạch gọn, sẵn sàng kéo thả hoặc auto-deploy lên Netlify |
| **4U-06** | Viết bộ Unit Test Tổng Kiểm Toán Trước Khi Lên Web (`test/phase4u-final-audit-loop-and-deploy.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [x] | `test/phase4u-final-audit-loop-and-deploy.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
