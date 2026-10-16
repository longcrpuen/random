# QUY TẮC VẬN HÀNH & TIẾP QUẢN DỰ ÁN (OPS_RULES.md)

*Tài liệu bắt buộc cho mọi lần bàn giao, tiếp quản và phát triển dự án "Ai Bị Hút?".*

---

## 1. QUY TẮC CACHE VÀ PHIÊN BẢN BUILD (Mục 5)

Để đảm bảo sau khi chạy `npm run build` rồi `npm run preview` thì người dùng **LUÔN** thấy bản mới nhất, không bao giờ bị kẹt bản cũ do PWA / Service Worker giữ cache:

1. **Localhost & Preview Mode (`localhost`, `127.0.0.1`, cổng `4173`, `5173`):**
   - Ứng dụng **KHÔNG** đăng ký Service Worker mới trên môi trường này.
   - Khi khởi động, ứng dụng tự động kiểm tra, hủy đăng ký (`unregister()`) toàn bộ Service Worker đang chạy ngầm và xóa sạch (`caches.delete()`) toàn bộ CacheStorage cũ của trình duyệt.
2. **Production Mode:**
   - Cấu hình Service Worker tự cập nhật ngay khi phát hiện bản mới (`autoUpdate`, `skipWaiting`, `clients.claim()`).
   - Lắng nghe sự kiện `message` nhận lệnh `{ type: 'SKIP_WAITING' }`.
   - Khi Service Worker mới kích hoạt (`activate`), xóa sạch mọi phiên bản cache cũ khác `CACHE_NAME`.
   - Chiến lược tải trang chính (`navigate`): Network-first để luôn lấy mã nguồn mới nhất từ máy chủ khi có mạng.
3. **Dấu Phiên Bản Build (Build Version Badge):**
   - Vite inject thông tin `__BUILD_TIME__` (giờ build theo múi giờ VN) và `__BUILD_COMMIT__` (mã commit git ngắn) qua `define` trong `vite.config.ts`.
   - Module `src/core/build-info.ts` cung cấp đối tượng `BUILD_INFO`.
   - Hiển thị nhỏ gọn, trang nhã trong menu **Debug** (dropdown trên thanh tiêu đề) tại mục `#debug-build-badge`.
   - In banner màu nổi bật trong Developer Console ngay khi ứng dụng khởi chạy (`[BUILD VERSION] Mã commit: ... | Giờ build: ...`).

---

## 2. QUY TẮC SẴN SÀNG SAU MỖI MỐC (Mục 6)

1. **Build & Type-Check Luôn Xanh:**
   - Luôn chạy `npx tsc --noEmit` và `npm run build` thành công 100% trước khi hoàn thành một mục/mốc.
   - Nếu `package.json` hoặc `package-lock.json` thay đổi, tự động chạy `npm install` ngay tại thư mục chính.
2. **Tuyệt Đối Không Để Lại Build Đỏ Khi Dừng:**
   - Nếu một mục chưa xong hoặc gây lỗi build: phải sửa cho xong dứt điểm, hoặc hoàn tác phần đó, hoặc tắt sau một cờ cấu hình tạm thời để giữ trạng thái build xanh, ghi rõ vào sổ tiến độ `PROGRESS_3I.md`.
3. **Giải Phóng Cổng & Tắt Server Chạy Ngầm:**
   - Mọi server (dev `5173`, preview `4173`, CDP chrome) phục vụ chụp ảnh bằng chứng phải được tắt ngay sau khi hoàn thành tác vụ.
   - Không chạy dev/preview ở chế độ chặn lâu để người dùng chạy lệnh kiểm tra không bị lỗi chiếm dụng cổng.
4. **Quy Trình Git & Nhánh:**
   - Làm việc TRỰC TIẾP trên thư mục chính `random` tại nhánh hiện tại (`integration`).
   - Không tạo git worktree, không chạy lệnh merge phức tạp.
   - Commit thẳng trên nhánh hiện tại sau mỗi mục hoàn thành.
   - Tạo git tag sao lưu trước mỗi MỐC lớn (ví dụ `before-moc-I`, `before-moc-J`...).
5. **Cập Nhật Sổ Tiến Độ (`PROGRESS_3I.md`):**
   - Đánh dấu `[x]` sau khi hoàn thành mỗi mục kèm mã commit và bằng chứng kiểm chứng.
   - Nếu làm dở thì đánh dấu `[~]` kèm mô tả chi tiết phần việc còn lại.
6. **Báo Cáo Ngắn Gọn (Tối đa 5 dòng):**
   - Sau mỗi mốc báo cáo tối đa 5 dòng:
     1. Đã hoàn thành những việc gì.
     2. Lệnh người dùng cần chạy để kiểm tra: `npm run build` rồi `npm run preview`.
     3. Những điểm cần quan sát kiểm tra (kèm dấu phiên bản build).
     4. Danh sách các mục còn lại.
7. **Quy Tắc Bằng Chứng Hình Ảnh (Evidence Rule):**
   - Đối với mọi mục liên quan đến hình ảnh/giao diện:
     1. Khởi động server bản production (`npm run build && npm run preview`).
     2. Chụp ảnh/khung hình thật lưu vào thư mục `docs/handoff/evidence/`.
     3. **Bắt buộc dùng công cụ đọc ảnh (`view_file`) MỞ XEM ẢNH** và ghi nhận xét quan sát bằng lời vào sổ tiến độ.
     4. Tắt server preview ngay sau khi chụp.
8. **Phòng Ngừa Hết Quota:**
   - Khi sắp hết quota: lập tức đưa dự án về trạng thái build xanh, cập nhật đầy đủ sổ tiến độ `PROGRESS_3I.md`, commit git rồi mới dừng. Lần tiếp quản sau sẽ đọc sổ tiến độ và làm tiếp ngay mục dang dở đầu tiên.
