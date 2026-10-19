# THƯ MỤC TÙY BIẾN DỰ ÁN (CUSTOM FOLDER) — "AI BỊ HÚT?"

Thư mục `custom/` được tạo riêng để bạn có thể tự do chỉnh sửa, bổ sung nội dung trò chơi một cách nhanh chóng và dễ dàng nhất mà không cần can thiệp sâu vào logic hệ thống.

---

## 1. Tùy biến Thoại của Con Bò Điều Khiển UFO (`custom/cow-dialogue.ts`)

Chú Bò Sữa phi công ngồi trong buồng kính điều khiển đĩa bay UFO có 4 giai đoạn phát biểu chính:

1. **`lockTarget` (Khóa mục tiêu)**: Khi đĩa bay vừa hạ cánh, chú bò chăm chú quan sát mặt đất và nhắm vào người được chọn.
2. **`pull` (Kích hoạt máy hút)**: Khi đĩa bay bật cực đại chùm sáng và chú bò gạt cần điều khiển để hút người bay lên.
3. **`catch` (Bắt trúng)**: Khi nạn nhân đã bị hút vào đĩa bay thành công.
4. **`farewell` (Tạm biệt)**: Khi kết thúc lượt bốc, đĩa bay vút bay lên không trung tạm biệt mọi người.
5. **`extraQuips` (Thoại thêm)**: Các câu thoại ngẫu hứng vui nhộn.

### ⚓ ĐẶC BIỆT: Chế độ TOKT & Thoại Đất Cảng Hải Phòng
Khi người dùng bật **Chế độ TOKT** (Toán Kinh Tế NEU), Chú Bò lái đĩa bay sẽ tự động kích hoạt bộ thoại độc quyền mang đậm tinh thần và ẩm thực văn hóa thành phố Hải Phòng (`TOKT_HAIPHONG_COW_DIALOGUE`):
- **Lời rủ về Hải Phòng**: *"Cùng đi về Hải Phòng nào!"*, *"Về Đất Cảng thôi!"*, *"Lên đĩa bay về Hải Phòng quẩy tung nóc!"*
- **Slogan & Văn hóa Đất Cảng**: *"Hải Phòng là không lòng vòng!"*, *"Dân 16/15 chào anh em!"*, *"Thành phố Hoa Phượng Đỏ"*.
- **Danh lam thắng cảnh**: Bãi biển Đồ Sơn, Đảo Cát Bà, Vịnh Lan Hạ, Cầu Hoàng Văn Thụ, Cầu Bính, Nhà Hát Lớn Hải Phòng.
- **Đặc sản ẩm thực trứ danh**: Bánh đa cua bể chả lá lốt, bánh mì que cay chấm chí chương, trà cúc phố Phan Bội Châu, dừa dầm Lạch Tray, nem cua bể, bánh bèo Đất Cảng, bún cá cay.

### Cách chỉnh sửa:
- **Cách 1 (Sửa code file)**: Mở file `custom/cow-dialogue.ts`, tìm đến đối tượng `DEFAULT_COW_DIALOGUE` (chế độ thường) hoặc `TOKT_HAIPHONG_COW_DIALOGUE` (chế độ TOKT Hải Phòng) và thêm/bớt/sửa các câu văn theo ý thích của bạn trong từng mảng!
- **Cách 2 (Sửa trực tiếp trên Web)**:
  - Bấm nút **Cài Đặt** (biểu tượng bánh răng) trên thanh công cụ góc phải dưới.
  - Cuộn xuống mục **"Thoại Bò Phi Công UFO (Cow Pilot)"**.
  - Nhập các câu thoại theo từng giai đoạn hoặc sửa đổi nội dung, sau đó bấm **"Lưu thoại Bò"**.
  - Bạn cũng có thể bấm **"Khôi phục mặc định"** bất kỳ lúc nào để lấy lại các câu thoại gốc siêu cute.

---

## 2. Tùy biến Nhạc Nền Background (`custom/background-music.ts`)

Hệ thống nhạc nền BGM hỗ trợ cả nhạc tổng hợp Web Audio API (Lofi/Chill, Toán Kinh Tế, Chuông gió Anh Đào) lẫn các tệp nhạc `.mp3`, `.ogg` của riêng bạn.

### Cách thêm file nhạc của bạn:
1. Đặt tệp âm thanh vào thư mục `public/audio/bgm/` (ví dụ: `public/audio/bgm/bai-hat-cua-toi.mp3`).
2. Mở file `custom/background-music.ts`, thêm mục mới vào mảng `BGM_TRACKS`:
   ```typescript
   {
     id: 'bai-hat-cua-toi',
     title: 'Tên bài hát hiển thị',
     artist: 'Tên tác giả',
     type: 'file',
     url: '/audio/bgm/bai-hat-cua-toi.mp3',
     description: 'Mô tả ngắn gọn về giai điệu',
   }
   ```
3. Nếu muốn bài hát này tự động phát mặc định khi mở web, hãy sửa:
   ```typescript
   export const DEFAULT_BGM_TRACK_ID = 'bai-hat-cua-toi';
   ```
4. **Tải trực tiếp trên giao diện**: Bạn cũng có thể bấm nút **"+ Thêm file nhạc (.mp3/.ogg)"** trong menu Cài Đặt trên web để chọn file từ máy tính mà không cần cấu hình file mã nguồn.
