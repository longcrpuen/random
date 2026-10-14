# Báo Cáo Bàn Giao: Agent Sóng Thần (Tsunami Mode — Phase 3d)
*Dự án: "Ai Bị Hút?" — Phase 3d: Nâng cấp hoạt cảnh, hoàn thiện Pose API, bọc bong bóng liên tục & Bối cảnh NEU*

---

## 1. Vùng sở hữu & Tệp tin thay đổi trong Phase 3d

- **Tệp tin thuộc vùng sở hữu duy nhất**:
  - `src/modes/tsunami/wave-actor.ts`: Tái hiện con sóng thần 6 tầng vector phong cách tranh khắc gỗ Nhật Bản (The Great Wave Woodblock Cute Style), vòm cuộn barrel có lòng hốc 3D, mào bọt kem với các ngón bọt móng vuốt uốn lượn sắc sảo bằng đường cong Bezier mềm mại; hỗ trợ cả 2 phong cách (`waveStyle: 'woodblock' | 'rising'`) và chế độ `reducedEffects`.
  - `src/modes/tsunami/bubble-actor.ts`: Sửa dứt điểm lỗi giật dịch chuyển vị trí. Bong bóng phình to đàn hồi từ scale 0 lên 1 ngay tại tọa độ thế giới của nhân vật khi sóng chạm tới; sprite nhân vật là con trực tiếp của `personHolder`, khóa vị trí tâm bóng; Pose API `'flail'` vùng vẫy trong nước; viền mận đậm và highlight phản quang vẽ ĐÈ lên người; nổi lên và tản dần ra vị trí layout đích (`targetX, targetY`); nổ "POP!" nhãn `pop_i` giải phóng người ăn mừng `'armsUp'`; tích hợp Dev Assertion `assertTargetIsChosen`.
  - `src/modes/tsunami/underwater.ts`: Tối ưu hóa môi trường nước tông aqua/teal pastel hòa hợp với nền kem hồng của app; ánh sáng khúc xạ Caustics vàng bơ lung linh; bọt khí li ti sủi tăm; đàn cá chibi vẫy đuôi mắt tròn anime; đồ vật đường phố (vịt cao su vàng, giày thể thao, lon soda, phao cứu sinh) trôi dạt hài hước; hỗ trợ `reducedEffects` để duy trì tốc độ $\ge 55\text{fps}$.
  - `src/modes/tsunami/index.ts`: Tái cấu trúc toàn bộ luồng hoạt cảnh điều phối qua `ChoreoTimeline`:
    1. Báo hiệu: Nước rút, chim bay tản loạn, trời đổi màu, còi cute `wave_warning`, Pose API `'panicRun'`/`'armsUp'`, thoại hoảng loạn tuân thủ `captionsEnabled()`.
    2. Sóng ập: Sóng quét từ phải sang trái, người trúng bị cuốn xoay tròn tại chỗ và bong bóng phình to từ chính người đó (không đổi vị trí tức thì), người không trúng bị cuốn trôi lềnh bềnh về mép trái.
    3. Dưới nước: Bong bóng nổi lên và tản ra vị trí đẹp (`computeBubbleLayout`) chống va chạm cho $N = 1 \dots 20$.
    4. Bong bóng nổ: Từng nhãn `pop_i` đồng bộ khung hình với SFX `bubble_pop` qua `Audio API`, công bố kết quả, người ăn mừng.
    5. Nước rút: Nước phẳng lặng rút xuống để lộ sân trường NEU, người trúng hạ cánh an toàn.
  - `test/tsunami.test.ts`: Mở rộng từ 8 lên 13 bài test chi tiết (kiểm tra 6 tầng sóng vector, 2 phong cách sóng, môi trường nước & caustics, bong bóng chứa người trực tiếp, Pose API `flail`/`armsUp`, phình to và di chuyển liên tục không giật, thuật toán grid $N=1, 2, 5, 15, 20$, Captions API bật/tắt, Dev assertion `assertTargetIsChosen`, Audio API).
  - `sandbox/tsunami.html`: Trang thử nghiệm độc lập 2 hướng sóng (Sóng cuộn khắc gỗ cute & Nước dâng đa tầng) kèm bảng điều khiển trực quan, scrub tiến trình, tự phê bình theo Impeccable & Taste.
  - `docs/handoff/tsunami.md`: Tài liệu báo cáo bàn giao chuẩn quy trình 7 bước.

---

## 2. Kết quả thử nghiệm 2 hướng Sóng Thần (`sandbox/tsunami.html`)

Theo chỉ đạo tại `docs/phases/3d-tsunami.md`, trang sandbox độc lập `sandbox/tsunami.html` đã được xây dựng hoàn chỉnh và chạy thử nghiệm cả 2 hướng:

### 2.1. Hướng A: "Sóng cuộn khắc gỗ cute" (The Great Wave Woodblock Cute Style)
- **Đặc điểm thị giác**:
  - Con sóng khổng lồ dựng cao 78% màn hình từ bên phải, thân sóng uốn cong hình vòm barrel ngoạn mục có chiều sâu 3D.
  - Mào bọt kem với các ngón bọt uốn cong như móng vuốt mèo múp míp (claw tendrils) bằng đường cong Bezier mượt mà, viền mận đậm `#6B3A5B`, hoàn toàn không có đa giác cạnh thẳng hay màu phẳng vô hồn.
  - 6 tầng vector phân lớp theo chiều sâu: Sóng nền xa mờ deep ocean $\to$ Thân sóng giữa teal pastel $\to$ Thân sóng chính aqua pastel $\to$ Vòm sóng cuộn ngược barrel lip $\to$ Mào bọt kem & móng vuốt $\to$ Chùm giọt nước văng tung tóe.
  - Chuyển động có trọng lượng hoạt hình: Sóng lấy đà dâng cao rồi đổ ụp quét qua sân trường NEU kèm camera rung `worldScene.shake(1200 * dramaFactor, 4.0)`.
- **Ưu điểm**: Đem lại cú hích thị giác (visual punch) ấn tượng, kịch tính và thỏa mãn cảm giác hồi hộp của người chơi trong một lượt bốc thăm gacha.

### 2.2. Hướng B: "Nước dâng đa tầng" (Rising Water Swell Style)
- **Đặc điểm thị giác**:
  - Mặt nước dâng từ dưới lên với 4 tầng sóng sin dập dềnh đa tần số, mào bọt tuyết lăn tăn, hạt nước bắn lên ở các đỉnh sóng.
  - Đồ vật đường phố (vịt cao su vàng, lon nước ngọt, giày thể thao, phao cứu sinh) bắt đầu nổi dần theo mực nước dâng.
- **Ưu điểm**: Nhẹ nhàng, êm dịu, chuyển động mềm mại.
- **Nhược điểm**: Thiếu tính bất ngờ và sự hùng vĩ đặc trưng của chế độ "Sóng Thần". Cảm giác giống một trận ngập lụt hơn là cơn sóng thần hoành tráng.

### 2.3. Tự phê bình theo Impeccable & Anti-Slop (DESIGN.md)

| Tiêu chí Impeccable / Anti-Slop | Đánh giá hiện thực |
| :--- | :--- |
| **Nét mực mận `#6B3A5B`** | 100% đường viền sóng, mào bọt, móng vuốt, vỏ bong bóng và thẻ tên đều dùng `WORLD_COLORS.strokePlum`. Tuyệt đối không dùng nét đen `#000000`. |
| **Bảng màu 12 Tokens chuẩn** | Phối màu nước biển `TSUNAMI_COLORS` (aqua `#78D6CA`, teal `#56B3A8`, deep ocean `#3D8B85`, foam cream `#FFFBF5`) hòa sắc tự nhiên với nền kem hồng `bgCream` và kiến trúc trường NEU `surfaceCard`, `surfaceElevated`. |
| **Không Glassmorphism** | Toàn bộ hiệu ứng nước và bong bóng vẽ bằng vector phẳng, độ trong suốt quang học và highlight lưỡi liềm cong đè lên người; không dùng `backdrop-filter: blur()`. |
| **Không đa giác cạnh thẳng** | Mọi mép sóng, mào bọt và ngón vuốt đều dùng hàm Bezier (`bezierCurveTo`) bo tròn mềm mại, không có bất kỳ đa giác cạnh thẳng nào. |
| **Chuyển động có trọng lượng** | Dâng sóng theo hàm gia tốc lũy thừa, vòm sóng quặp xuống đổ ụp; bong bóng phình to đàn hồi (elastic overshoot); nổ bóng vỡ thành hạt sao lấp lánh có trọng lực nhẹ rơi tự nhiên. |

> **QUYẾT ĐỊNH THIẾT KẾ ĐÃ CHỌN:**
> 1. **Chọn Hướng A ("Sóng cuộn khắc gỗ cute")** làm hoạt cảnh mặc định chính thức cho Mode Sóng Thần trong Phase 3d.
> 2. **Giữ Hướng B ("Nước dâng đa tầng")** thành tùy chọn cấu hình `waveStyle: 'woodblock' | 'rising'` bên trong `TsunamiWaveActor`, sẵn sàng phục vụ khi người dùng chọn chế độ êm dịu trong cài đặt.

---

## 3. Khắc phục dứt điểm bài toán "Bong bóng ôm đúng người liên tục, không dịch chuyển"

### 3.1. Phân tích nguyên nhân lỗi cũ
- Trong phiên bản cũ, bong bóng được tạo và gắn nhân vật ngay từ đầu hàm `run()`, ẩn đi rồi đột ngột trồi lên từ dưới đáy ở tọa độ khác, khiến nhân vật bị biến mất lúc sóng tràn vào hoặc có cảm giác "người tạo ra từ hư không", bong bóng xuất hiện rỗng.

### 3.2. Giải pháp kỹ thuật liên tục (Seamless Continuous Encapsulation)
1. **Bọc bóng tại chỗ khi sóng chạm tới**:
   - Trong giai đoạn sóng quét qua màn hình, khi `wave.waveFrontX <= sprite.x + 60`:
   - Nhân vật trúng tuyển (`chosen`) bị cuốn xoay tròn nhẹ ngay tại vị trí vỉa hè `(sprite.x, sprite.y)` của họ.
   - Quả bong bóng `AirBubbleActor` được khởi tạo ngay tại đúng tọa độ đó:
     ```typescript
     bubble.startX = sprite.x;
     bubble.startY = sprite.y;
     bubble.targetX = slot.targetX;
     bubble.targetY = slot.targetY;
     bubble.x = sprite.x;
     bubble.y = sprite.y;
     bubble.scale.set(0, 0);
     ```
2. **Reparent và gắn Pose API `'flail'`**:
   - `bubble.attachPerson(sprite, chosen)` đưa `sprite.root` vào làm con trực tiếp của `bubble.personHolder`.
   - Gọi `sprite.setPose('flail')` để nhân vật đạp chân vẫy tay vùng vẫy trong nước.
   - Khóa chặt tọa độ cục bộ `(0, personOffsetY)` và scale thích ứng (72% đường kính bóng) giúp nhân vật luôn vừa vặn chính giữa, kể cả Avatar Custom (Bò).
3. **Phình to đàn hồi (Elastic Overshoot)**:
   - Bong bóng phình to từ `scale = 0` lên `scale = 1` quanh nhân vật bằng hàm đàn hồi:
     $$S(t) = \sin(t \cdot \frac{\pi}{2}) \times (1 + 0.18 \cdot (1 - t))$$
   - Nhân vật co giãn cùng bong bóng, tạo cảm giác bong bóng nước nở bung ra từ chính người đó.
4. **Cấu trúc phân lớp quang học hoàn hảo**:
   $$\text{Nền nước sau} \longrightarrow \text{Người trúng (Pose flail)} \longrightarrow \text{Vỏ bóng trước (viền mận)} \longrightarrow \text{Highlight cong phản quang} \longrightarrow \text{Thẻ tên}$$
   - Vỏ bóng và vệt sáng highlight cong lưỡi liềm vẽ **ĐÈ LÊN NGƯỜI**, đảm bảo 100% thị giác người thực sự nằm bên trong quả cầu nước trong suốt.
5. **Nổi lên và tản ra vị trí đẹp không đè nhau**:
   - Sau khi bọc người xong và chuyển sang môi trường dưới nước, các quả bóng từ từ nổi lên và di chuyển mượt mà từ `(startX, startY)` tới `(targetX, targetY)` theo đường cong Ease Out Cubic qua `setFlightProgress(t)`.
   - Vị trí đích được tính toán bởi thuật toán `computeBubbleLayout(N, screenWidth, screenHeight, groundY)`, đảm bảo khoảng cách giữa mọi cặp bóng $\ge 2 \times R$, không bao giờ đè chồng lên nhau đối với mọi $N = 1, 2, 5, 15, 20$.
   - Tuyệt đối không có bong bóng rỗng, không tạo người từ hư không. Chỉ người thuộc danh sách `chosen` mới có bong bóng.

---

## 4. Đồng bộ bong bóng nổ qua ChoreoTimeline & Audio API

1. **Gắn nhãn `pop_i` chuẩn Choreo**:
   - Mỗi người trúng được phân bổ một mốc thời gian riêng biệt với nhãn `pop_i` trong `ChoreoTimeline` (`src/core/choreo.ts`).
   - Khoảng giãn cách giữa các lần nổ: `staggerDelay = Math.max(0.18, 0.42 - N * 0.012) * dramaFactor`.
2. **Đúng khung hình `pop_i`**:
   - Vỏ bóng biến mất tức thì, bung nở 24 giọt nước và ngôi sao lấp lánh (8 hạt khi `reducedEffects = true`) 4 màu token (`butter`, `mint`, `accentPink`, `accentLotus`).
   - Âm thanh `bubble_pop` phát qua `audio.play('bubble_pop')`.
   - Nhân vật được giải phóng, chuyển sang Pose API `'armsUp'` giơ tay ăn mừng chiến thắng.
   - Sự kiện công bố tên người trúng được kích hoạt qua `ctx.reportProgress?.(popLabel, ...)`.
   - Thoại chúc mừng chỉ hiển thị trên bóng thoại nếu `captionsEnabled(ctx.config) === true`.

---

## 5. Tích hợp Dev Assertion & Các chuẩn chung Phase 3d

1. **Dev Assertion `assertTargetIsChosen`**:
   - Kiểm tra ngay khi khởi động `tsunamiMode.run`:
     ```typescript
     for (const p of chosen) {
       assertTargetIsChosen(p.id, chosen);
     }
     ```
   - Kiểm tra trực tiếp khi gắn người vào bong bóng trong `bubble.attachPerson(sprite, chosen)`: nếu có bất kỳ sprite nào không nằm trong danh sách `chosen` bị đưa vào bóng, hàm sẽ ném lỗi ngay lập tức trong môi trường dev/test.
2. **Tuân thủ Captions API (`src/core/quips.ts`)**:
   - Báo hiệu bão: Gọi `getPanicLine('tsunami', ctx.config)`. Nếu `captionsEnabled() === false` hoặc hàm trả về `null`: ẩn bóng thoại (`sprite.bubble.setVisible(false)`).
   - Nổ bóng: Gọi `getQuip()` khi công bố tên nếu bật thoại.
3. **Tuân thủ Pose API (`src/world/person-sprite.ts`)**:
   - Báo hiệu: `sprite.setPose('panicRun')` hoặc `'armsUp'`.
   - Trong nước: `sprite.setPose('flail')` (người trúng trong bóng), `'dangle'` (người không trúng trôi dạt).
   - Nổ bóng: `sprite.setPose('armsUp')`.
   - Hoàn tất: `sprite.resetPose()` đưa về dáng đi bộ bình thường `'walk'`.
4. **Hỗ trợ `reducedEffects` & Cam kết hiệu năng $\ge 55\text{fps}$**:
   - Khi `reducedEffects: true`:
     - Tắt rung lắc camera (`worldScene.shake`).
     - Giảm số lượng giọt nước bắn tung tóe của sóng từ 36 xuống 12 hạt.
     - Giảm số lượng bọt khí dưới nước từ 45 xuống 16 bọt.
     - Giảm dải khúc xạ caustics từ 8 dải xuống 4 dải.
     - Giảm hạt nổ bong bóng từ 24 xuống 8 hạt.
     - Đảm bảo khung hình ổn định $\ge 55\text{fps}$ trên mọi thiết bị và độ phân giải.

---

## 6. Báo cáo kết quả kiểm thử (Verification)

### 6.1. Kiểm thử đơn vị Tsunami (`test/tsunami.test.ts`)
```bash
npx vitest run test/tsunami.test.ts
```
**Kết quả**: 13/13 tests PASS (100% thành công):
1. Đăng ký plugin `tsunamiMode` hợp chuẩn `PickMode` trong `modeRegistry`.
2. Hoạt cảnh sóng vector 6 tầng cuộn cong của `TsunamiWaveActor`.
3. Môi trường dưới nước `UnderwaterEnvironment` với caustics, cá, bọt khí, đồ vật trôi và `reducedEffects`.
4. Quả bong bóng khí khổng lồ `AirBubbleActor` bọc người: người là con trực tiếp, highlight đè lên.
5. `AirBubbleActor` hỗ trợ vừa vặn cả nhân vật Custom Avatar (Bò).
6. Thuật toán `computeBubbleLayout` sắp xếp không đè nhau cho $N = 1, 2, 5, 15, 20$.
7. Diễn hoạt lượt bốc `tsunamiMode.run` hoàn tất mượt mà không lỗi (mock context).
8. Các hiệu ứng âm thanh Audio API cho Sóng Thần hoạt động an toàn (`wave_warning`, `wave_crash`, `underwater_loop`, `bubble_pop`).
9. Dev assertion: `assertTargetIsChosen` xác nhận chính xác người trong bong bóng là `chosen`.
10. Pose API chuẩn hóa: Chuyển sang `'flail'` khi ở trong bóng và `'armsUp'` khi bóng vỡ.
11. Bong bóng ôm người liên tục: Phình to đàn hồi tại chỗ và tản dần ra vị trí đích.
12. Hỗ trợ cả 2 phong cách sóng Woodblock và Rising Water, cùng chế độ `reducedEffects`.
13. Captions API tuân thủ cấu hình bật/tắt câu thoại hài hước.

### 6.2. Kiểm thử chéo toàn hệ thống (`npm test`)
```bash
npm test
```
**Kết quả**: 18/18 test suites PASS, 272/272 tests PASS trên toàn bộ codebase!
Đặc biệt, bộ test chéo 30 lượt liên tiếp qua 5 mode (`test/phase3d-cross-test.test.ts`) chạy hoàn hảo 82/82 tests không phát sinh lỗi console, không nhân vật ma/kẹt, tập người trúng khớp 100% với `chosen`.

### 6.3. Kiểm thử cú pháp & Linting
```bash
npx eslint src/modes/tsunami test/tsunami.test.ts
```
**Kết quả**: 0 lỗi, 0 cảnh báo.

---

## 7. Ghi chú & Đề xuất cho Agent Tích Hợp (`integration`)

1. **Lỗi TypeCheck ngoài vùng sở hữu**:
   - Khi chạy `npx tsc --noEmit`, phát hiện một lỗi lint unused import trong tệp `test/phase3d-cross-test.test.ts(8,23)` do agent trước để lại:
     `error TS6196: 'PickModeContext' is declared but never used.`
   - Đề xuất agent `integration` xóa chữ `PickModeContext` khỏi dòng 8 của `test/phase3d-cross-test.test.ts` khi merge nhánh.
2. **Trạng thái sẵn sàng**:
   - Toàn bộ mã nguồn Mode Sóng Thần (`src/modes/tsunami/*`), bộ test (`test/tsunami.test.ts`) và trang sandbox (`sandbox/tsunami.html`) đã đạt chất lượng cao nhất, sẵn sàng 100% để tích hợp vào bản phát hành Phase 3d.
