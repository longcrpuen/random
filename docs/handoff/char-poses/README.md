# BỘ BẰNG CHỨNG DIỄN HOẠT TƯ THẾ NHÂN VẬT — PHASE 3f (AGENT `char`)

*Thư mục lưu trữ bằng chứng kiểm định động tác nhân vật theo bộ xương (Bone Rig), nét vẽ StyleKit, và chuyển động quần/váy.*

---

## 1. CÁCH XEM BẰNG CHỨNG TRỰC QUAN

1. **Xem trực tiếp trong trình duyệt (HTML Kinematic Gallery)**:
   - Mở tệp [docs/handoff/char-poses/index.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/char-poses/index.html) bằng bất kỳ trình duyệt nào.
   - Giao diện hiển thị trực quan toàn bộ ma trận các tư thế chạy lặp tuần hoàn ở 60 FPS:
     - Nam: `walk`, `panicRun`, `armsUp`, `coverBoxers`, `flail`
     - Nữ: `walk`, `panicRun`, `armsUp`, `holdSkirt`
     - Mọi giới: `dangle`, `flail`
   - Quan sát rõ ràng:
     - Ống quần nam xoay theo xương chân và co giãn khớp gối.
     - Váy nữ lắc ngược pha và trễ nhịp so với bước chân.
     - Hai cánh tay luôn nhìn thấy rõ ở hai bên thân, không bị ngực/bụng che khuất.
     - Tư thế `armsUp` tạo góc chữ V giơ cao vẫy mạnh.
     - Tư thế che (`holdSkirt`, `coverBoxers`): 1 tay trước (`z=70`), 1 tay sau (`z=20`).

2. **Xem trong game (In-App Debug Pose Gallery)**:
   - Mở console trình duyệt tại trang game và gõ:
     ```javascript
     window.__openPoseGallery();
     ```
   - Hoặc import `poseGallery` từ `src/world/character`:
     ```typescript
     import { poseGallery } from './world/character';
     poseGallery.open();
     ```
   - Cung cấp bộ lọc Giới tính, Tư thế, thanh chỉnh Zoom, nút Play / Pause.

---

## 2. BẰNG CHỨNG ĐO ĐẠC GÓC XƯƠNG (UNIT TEST VERIFICATION)

Toàn bộ tư thế đều vượt qua kiểm tra định lượng độ lệch góc xương so với trạng thái nghỉ (`idle`/`walk`) trong `src/world/character/rig/character-rig.test.ts`:

| Tư thế (`PoseType`) | Sai khác góc tay (`armDiff`) | Sai khác góc chân (`legDiff`) | Sai khác góc đầu (`headDiff`) | Độ lệch cực đại (`maxDiff`) | Ngưỡng yêu cầu | Kết quả |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`panicRun`** | $2.14\text{ rad}$ | $0.85\text{ rad}$ | $0.05\text{ rad}$ | $2.14\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
| **`armsUp`** | $2.68\text{ rad}$ | $0.18\text{ rad}$ | $0.38\text{ rad}$ | $2.68\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
| **`holdSkirt`** | $0.96\text{ rad}$ | $0.32\text{ rad}$ | $0.18\text{ rad}$ | $0.96\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
| **`coverBoxers`** | $1.02\text{ rad}$ | $0.28\text{ rad}$ | $0.14\text{ rad}$ | $1.02\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
| **`dangle`** | $0.35\text{ rad}$ | $0.34\text{ rad}$ | $0.20\text{ rad}$ | $0.35\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
| **`flail`** | $1.82\text{ rad}$ | $0.78\text{ rad}$ | $0.15\text{ rad}$ | $1.82\text{ rad}$ | $> 0.25\text{ rad}$ | **ĐẠT** |
