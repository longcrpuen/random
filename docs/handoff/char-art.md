# Báo Cáo Handoff: Agent Character Art (Phase 3c)

## 1. Vùng sở hữu & Tệp thay đổi
- **Tệp thay đổi**:
  - `src/world/character-builder.ts`: Tách lớp tóc sau (`backHairContainer`), tạo 5 nhân vật dựng sẵn (`cow`, `cat`, `rabbit`, `duck`, `bear`), viền sticker die-cut, API `listPresets`, `setPreset`, `setAvatar`, `clearAvatar`.
  - `src/world/person-sprite.ts`: Đồng bộ `backHairContainer.rotation` theo `headContainer.rotation` trong `update()` và `resetPose()`.
  - `test/world.test.ts`: Bổ sung bộ test kiểm tra layer tóc sau thân, 5 preset vector tokens, và custom sticker.
- **Nhánh**: `agent/char-art`

## 2. Các tính năng & Sửa lỗi chi tiết
1. **Khắc phục lỗi tóc nữ như bờm sư tử (Layer z-ordering)**:
   - Tách mảng tóc sau gáy ra `backHairContainer`, đặt ở z-index thấp nhất trong `bodyContainer` (nằm hoàn toàn sau thân áo, vai và cổ).
   - Tóc suôn dài (`long_straight`) và hai bím (`pigtails`) rủ sau lưng mà không che khuất mặt trước áo hay thân hình.
   - Các lọn tóc trước (`frontHair`) ôm sát viền mặt, hai bên má và chấm dứt tại cằm, không còn tràn xuống ngực áo.
   - Đồng bộ hoàn hảo góc xoay `backHairContainer.rotation = headContainer.rotation` khi nhân vật lắc đầu bước đi, ngẩng đầu hay hoảng loạn.

2. **Thư viện 5 nhân vật dựng sẵn (Presets)**:
   - Vẽ hoàn toàn bằng mã vector theo bảng 12 tokens màu chuẩn của DESIGN.md (viền mận `#6B3A5B`, vàng bơ `#FFE066`, hồng `#FF6B8B`, kem `#FFF7F2`...):
     - **Bò Sữa Siêu Cute (`cow`)**: Đốm mận đặc trưng, sừng vàng bơ nhỏ xinh, mũi hồng phớt phúng phính, tai vểnh dễ thương.
     - **Mèo Mướp Dễ Thương (`cat`)**: Mắt to long lanh, tai nhọn lót hồng, ria mép tinh nghịch, chuông vàng bơ.
     - **Thỏ Trắng Tai Dài (`rabbit`)**: Đôi tai dài vểnh cao lót hồng, má hồng tròn xoe, nụ cười rạng rỡ.
     - **Vịt Vàng Ngố (`duck`)**: Mỏ dẹt cam san hô tròn trĩnh, chỏm lông ngố trên đỉnh đầu.
     - **Gấu Nâu Mũm Mĩm (`bear`)**: Tai tròn ấm áp, mõm kem tròn trĩnh và nụ cười hiền.
   - Cung cấp API sẵn sàng cho UI: `listPresets()`, `getPresetById(presetId)`, `setPreset(personId, presetId)`.

3. **Nhân vật Custom Avatar & Die-cut Sticker**:
   - Sticker có tấm đệm nền trắng bo góc mềm mại với đường viền mận đậm 3px (chuẩn phong cách sticker die-cut hoạt hình).
   - Bóng đổ hoạt hình mận đậm dưới chân.
   - Hiệu ứng bước đi nhún nhảy (squash & stretch) đặc trưng theo nhịp chân.
   - Luôn an toàn tuyệt đối: không áp dụng trò đùa cởi đồ / tuột quần váy lên sticker.
   - Cung cấp API async: `setAvatar(personId, file: File | string)` và `clearAvatar(personId: string)` tự động lưu vào IndexedDB và bắn event cập nhật Scene.

## 3. Kết quả kiểm tra
- **Type-check & Lint**: `npm run lint` $\rightarrow$ 0 lỗi, 0 cảnh báo.
- **Unit test**: 15 test suites passed (91/91 tests pass).
- Đã kiểm tra tổ hợp tóc nữ và nhân vật sticker với các trạng thái chuyển động.
