# Báo Cáo Handoff: Agent Audio (Phase 3c)

## 1. Vùng sở hữu & Tệp thay đổi
- **Tệp thay đổi**: `src/audio/sound-effects.ts`
- **Nhánh**: `agent/audio`

## 2. Các tính năng & Cải tiến đã thực hiện
1. **Master DynamicsCompressor (Bộ hạn chế clipping/limiter)**:
   - Thêm `DynamicsCompressorNode` (-2dB threshold, 16:1 ratio, 3ms attack, 120ms release) vào master audio chain trước `ctx.destination`.
   - Ngăn hoàn toàn hiện tượng vỡ âm, rè tiếng khi nhiều hiệu ứng âm thanh phát dồn dập trong cùng một frame (nhất là khi $N \ge 15$).

2. **Cơ chế giới hạn tần suất (Voice Throttling / Cooldown)**:
   - Thêm phương thức `canPlay(soundName, cooldownMs)` tránh phát lặp một loại âm trong khoảng thời gian cực ngắn (<35ms).

3. **UFO Beam Audio Loop đồng bộ nhịp thở**:
   - `startUfoBeamLoop()`: Tạo âm thanh dải tần kép với LFO 2.0Hz quét tần số thấp kèm BiquadFilter Q=3.0, ramp-in 0.3s mượt mà.
   - `pulseUfoBeam(intensity)`: Đồng bộ trực tiếp với sự kiện co giãn của tia tractor beam từ mode UFO, điều chỉnh cutoff frequency 480Hz - 1000Hz linh hoạt.
   - `stopUfoBeamLoop(fadeSeconds = 0.3)`: Exponential ramp-down và ngắt bộ dao động an toàn, không gây tiếng click/bụp khi dừng.

4. **Panic Scream (Tiếng la hoảng hốt cute)**:
   - `playPanicScream(pitchStep)`: 3 biến thể âm điệu cartoon tần số 580Hz - 1120Hz (dùng triangle wave + bandpass filter), âm lượng nhẹ nhàng (0.09 gain), vui nhộn, không chói tai. Tôn trọng cấu hình `reducedEffects`.

5. **Pitch Scalloped Vacuum Pop (Nuốt người)**:
   - `playPopVacuum(step)`: Bổ sung tham số `step` tăng tiến cao độ hài hòa theo thang âm ngũ cung/quãng tám ($base \times 1.07^{step}$), tạo cảm giác cuốn hút dồn dập khi từng người lần lượt bị hút vào UFO.

6. **Tôn trọng cấu hình âm thanh**:
   - Kiểm tra `store.getState().config.soundEnabled` và `soundVolume` trong mọi thao tác.

## 3. Kết quả kiểm tra
- **Type-check & Lint**: `npx eslint src/audio/sound-effects.ts` $\rightarrow$ 0 lỗi, 0 cảnh báo.
- **Unit test**: 15 test suites passed (88/88 tests pass).
- **Web Audio Context**: Tự khởi tạo sau tương tác người dùng, khôi phục `resume()` nếu bị suspended.

## 4. Gợi ý tích hợp cho các Agent khác
- `agent/ufo`: Lắng nghe sự kiện co giãn của tia (`ufo:beam-pulse`) để gọi `soundEffects.pulseUfoBeam(intensity)`. Khi bắt đầu hút, gọi `audio.loop('ufo_beam_loop')` hoặc `soundEffects.startUfoBeamLoop()`. Khi hút từng người, truyền chỉ số người vào `soundEffects.playPopVacuum(index)` để có âm sắc tăng dần.
- `src/audio/api.ts` đã kết nối với các tên SFX chuẩn xác.
