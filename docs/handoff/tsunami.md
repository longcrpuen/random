# BÁO CÁO BÀN GIAO CHẾ ĐỘ SÓNG THẦN — PHASE 3f (AGENT `tsunami`)
*Dự án: "Ai Bị Hút?" — Phase 3f: Đồng bộ ngôn ngữ thiết kế, làm to nhân vật trình chiếu, sân khấu & camera, sửa chế độ trình chiếu, thanh điều khiển, UFO và các mode*
*Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN NHIỆM VỤ PHASE 3f ĐƯỢC GIAO

Theo chỉ đạo chi tiết tại `docs/phases/3f-tsunami.md` và `docs/handoff/CONTRACTS.md`:
1. **Hoàn thiện giai đoạn nước rút & bong bóng vỡ**:
   - Khi nước bắt đầu rút xuống, từng quả bong bóng nổ vỡ (`pop_i`), người ở trong được nhả ra và **RƠI THẬT SỰ** theo cung gia tốc trọng trường rơi tự do ($g = 9.8$) xuống mặt đất (không biến mất hay dịch chuyển tức thời).
   - Tiếp đất (`fall_i`): Bắn nước tung tóe (`TsunamiWaterSplash`), nảy đàn hồi (`applyLandingBounce` squash & bounce), mắt hoa vòng sao quay trên đầu (`TsunamiDizzyStars`).
   - **CÔNG BỐ TÊN NGAY LẬP TỨC** khi nhân vật chạm đất (khớp 100% hình, tiếng và sự kiện kết quả).
   - Với $N > 1$: Nổ bóng và người rơi so le theo nhịp vui nhộn.
2. **Dọn sạch cảnh quan khi nước rút**:
   - Mọi actor khác (NPC, thú, props) hạ cánh an toàn về vị trí ban đầu.
   - Nền và hiệu ứng màu (`tint`) trở về bình thường, `backdrop.resetAllEffects()` dọn sạch.
3. **Kỹ thuật & Tích hợp**:
   - Kích thước bong bóng ôm vừa vặn nhân vật phóng to theo `actorScale` ('vua' 1.0 / 'lon' 1.35 mặc định / 'rat_lon' 1.7).
   - Toàn bộ đường nước và vị trí bong bóng tuân thủ nghiêm ngặt `stage.bounds` trên mọi tỷ lệ màn hình (16:9, siêu rộng 21:9, 32:9).
   - Bọc từng bước bằng `choreo.step(name, { maxMs, onTimeout })` và cài đặt `PickMode.abort(reason)`.
   - Gọi `camera.focus` vào nhóm bong bóng nổi lên giữa màn hình khi nổ; `camera.reset` khi xong.
   - Mọi nét vẽ viền tuân thủ tuyệt đối StyleKit (`src/world/style/stylekit.ts`): Viền mận `#6B3A5B`, bo tròn (`join: 'round'`, `cap: 'round'`).

---

## 2. TRÌNH TỰ 5 GIAI ĐOẠN HOẠT CẢNH PHASE 3f

```
[ Giai đoạn A ] Báo hiệu ngắn (~1.5s)
  ├─ Mặt đất rung nhẹ: backdrop.setEffect('shake', { intensity: 0.5 })
  ├─ Nước rỉ ra từ cống và mép đường, đàn chim bay tán loạn
  ├─ Còi cảnh báo cute: audio.play('wave_warning')
  ├─ NPC & Thú & Người hoảng hốt: actors.applyEffectToKind('panic', { intensity: 0.8 })
  └─ Thoại hoảng loạn qua Speech API: speech.say(personId, quip, { owner: 'tsunami' })
       │
[ Giai đoạn B ] Nước dâng từ đáy màn hình lên (~2.2s)
  ├─ 4 lớp mặt nước dâng bao trọn stage.bounds (Deep Teal, Mid Teal, Aqua pastel, Foam Cream)
  ├─ Hạt nước bắn tung tóe ở mặt nước, ánh sáng Caustics khúc xạ lấp lánh StyleKit
  ├─ Hiệu ứng nền: backdrop.setEffect('waterLevel', 0.85) + 'tint' (0x4dd0e1) + 'lightRays'
  ├─ Lực nổi: Mọi actor bị nhấc bồng bềnh: actors.applyEffectToAll('float', { intensity, phase })
  └─ Bong bóng phình to đàn hồi (elastic overshoot) quanh chính người trúng theo actorScale
       │
[ Giai đoạn C ] Toàn cảnh chìm sâu dưới nước (~2.2s)
  ├─ NỀN TOÀN CÁ: Đàn 24 chú cá nhỏ Boids bơi lượn, Bé Sứa, Bé Rùa, Bé Cá Mập con hiền lành
  ├─ Cột bong bóng khí li ti sủi tăm liên tục từ đáy lên, đồ vật trôi dạt dí dỏm
  ├─ Người KHÔNG trúng: Trôi nổi mềm mại ở lớp sau (alpha 0.72)
  ├─ Người TRÚNG: Bong bóng nổi lên giữa và tản đều vị trí layout slots (computeBubbleLayout)
  └─ CAMERA DYNAMIC FOCUS: camera.focus(bubbleActors, { zoom: 1.3, duration: 0.8 })
       │
[ Giai đoạn D ] Nước rút, Bong bóng nổ & Rơi thật sự xuống đất (~2.8s)
  ├─ Nước bắt đầu rút dần: risingWater.updateWithdraw(t) phẳng lặng
  ├─ Trình tự so le cho từng người (nhãn 'pop_i' và 'fall_i'):
  │   ├─ Nhãn 'pop_i':
  │   │   * Bong bóng nổ vỡ thành giọt nước + sparkle StyleKit
  │   │   * Âm thanh: audio.play('bubble_pop')
  │   │   * bubble.releasePerson() nhả nhân vật về charactersContainer
  │   │   * Pose: 'flail' (vùng vẫy đạp chân trong không trung)
  │   ├─ Rơi tự do: Quỹ đạo gia tốc trọng trường g = 9.8 (y = y0 + 1/2 * g * t^2)
  │   │   * Phục hồi tỉ lệ nhân vật mượt mà từ scale trong bóng về actorScale chuẩn
  │   │   * Tuyệt đối không dịch chuyển tức thời
  │   └─ Nhãn 'fall_i' (Tiếp đất):
  │       * Âm thanh: audio.play('wave_crash')
  │       * TsunamiWaterSplash: Bắn nước tung tóe sang 2 bên và sóng gợn bọt kem nở trên mặt đất
  │       * TsunamiDizzyStars: 3 ngôi sao vàng bơ quay tròn trên đầu choáng váng
  │       * applyLandingBounce: Nảy đàn hồi squash & bounce (dẹt người chạm đất rồi tưng lên)
  │       * Pose: 'armsUp' (chiến thắng & choáng ngợp)
  │       * Phục hồi NameBubble xinh xắn trên đầu
  │       * CÔNG BỐ TÊN NGAY LẬP TỨC: speech.say(person.id, quip, { owner: 'tsunami' })
  └─ Các diễn viên khác (NPC, thú, props) hạ cánh an toàn về vị trí ban đầu
       │
[ Giai đoạn E ] Kết thúc & Dọn sạch cảnh quan (~0.6s)
  ├─ Nền và tint trở về bình thường, backdrop.resetAllEffects() dọn sạch
  ├─ camera.reset(0.6) đưa khung nhìn về toàn cảnh
  └─ Hoàn tất 100%: ctx.reportProgress?.('hoan_tat', 1.0)
```

---

## 3. CÁC TỆP TIN ĐÃ THỰC HIỆN TRONG VÙNG SỞ HỮU

### 3.1. `src/modes/tsunami/landing-effect.ts` (TỆP MỚI)
- **`TsunamiWaterSplash`**:
  - Diễn viên hiệu ứng bắn nước tung tóe tại chân nhân vật khi tiếp đất.
  - Tạo 16 hạt nước bắn vòng cung sang hai bên theo gia tốc trọng trường $g = 0.28$, phai mờ dần qua 32 frames.
  - Vòng sóng gợn bọt kem nở rộng đồng tâm trên mặt đường viền mận đậm StyleKit.
- **`TsunamiDizzyStars`**:
  - Diễn viên 3 ngôi sao hoạt hình màu vàng bơ `#FFE082` viền mận `#6B3A5B` quay tròn trên đầu nhân vật.
  - Hiệu ứng chiều sâu 3D giả lập: Ngôi sao ở phía trước to và rõ hơn, ở phía sau nhỏ hơn.
  - Kích thước vòng quay co giãn linh hoạt theo `actorScale`.

### 3.2. `src/modes/tsunami/bubble-actor.ts`
- **Tích hợp StyleKit**: 100% viền vỏ bóng ngoài, vành ngọc mint bên trong, nhãn thẻ tên đỉnh bóng và hạt vỡ sparkle đều sử dụng `StyleKit.getOuterStrokeOptions` và `StyleKit.getInnerStrokeOptions`.
- **Hỗ trợ `actorScale`**: Kích cỡ bóng tự thích ứng theo cài đặt `actorScale` ('vua' 1.0 / 'lon' 1.35 / 'rat_lon' 1.7), đảm bảo nhân vật phóng to vẫn nằm vừa vặn, không chật chội.
- **Phương thức `releasePerson()`**: Nhả trực tiếp sprite ra khỏi `personHolder` và trả về tọa độ world $(x, y)$ cùng scale để chuyển giao trơn tru sang chuyển động rơi tự do.
- **Thuật toán `computeBubbleLayout`**: Hỗ trợ nhận diện `stageBounds` và `actorScale`, phân bổ $N = 1, 2, 5, 15, 20$ bóng không bao giờ đè nhau và luôn nằm trong biên an toàn.

### 3.3. `src/modes/tsunami/wave-actor.ts`
- **Thích ứng `stage.bounds`**: Mở rộng bề ngang đường nước từ `minX - 40` tới `maxX + 40`, bao trọn toàn bộ khung hình trên các tỷ lệ siêu rộng (21:9, 32:9) và Chế độ Trình Chiếu.
- **Tích hợp StyleKit**: Toàn bộ viền bọt sóng kem, ánh sáng caustics, vũng nước rỉ cống, đàn chim bay và hạt bọt nước mặt sóng đều vẽ qua StyleKit viền mận `#6B3A5B` bo tròn.

### 3.4. `src/modes/tsunami/underwater.ts`
- **Thích ứng `stage.bounds`**: Nền nước chính `resize(...)` nhận diện `stageBounds`, phủ kín toàn cảnh không hở viền.
- **Tích hợp StyleKit**: 24 chú cá Boids, bộ ba sinh vật biển (Bé Sứa, Bé Rùa, Bé Cá Mập con), đồ vật trôi dạt và 50 bong bóng khí đều sử dụng StyleKit.

### 3.5. `src/modes/tsunami/index.ts`
- **Điều phối chuỗi hoạt ảnh Phase 3f**:
  - Bổ sung nhãn `fall_i` cho từng người trúng sau nhãn `pop_i`.
  - Quỹ đạo rơi tự do gia tốc trọng trường $g = 9.8$ ($y = y_0 + \frac{1}{2}gt^2$), phục hồi scale nhân vật mượt mà.
  - Kích hoạt `TsunamiWaterSplash`, `applyLandingBounce`, `TsunamiDizzyStars`.
  - **Công bố tên ngay lập tức** khi nhân vật chạm đất qua `speech.say(person.id, quip)`.
  - Gọi `camera.focus(bubbleActors, { zoom: 1.3, duration: 0.8 })` và `camera.reset(0.6)`.
  - Bọc bảo vệ bằng `choreo.step('tsunami_choreo_run', { maxMs: 22000, onTimeout })`.
  - Hiện thực phương thức `tsunamiMode.abort(reason?: string)`.

### 3.6. `test/tsunami.test.ts`
- Nâng cấp bộ kiểm thử từ 14 lên **21 test cases**, kiểm thử toàn diện:
  1. Đăng ký plugin tsunamiMode hợp chuẩn PickMode có `run` và `abort`.
  2. Diễn viên RisingWaterActor với 4 tầng sin, bọt kem, caustics.
  3. Môi trường dưới nước UnderwaterEnvironment nền toàn cá Boids.
  4. Quả bong bóng khí AirBubbleActor phân lớp nghiêm ngặt.
  5. AirBubbleActor hỗ trợ Avatar Custom và Preset Creature.
  6. computeBubbleLayout sắp xếp không đè nhau cho $N = 1, 2, 5, 15, 20$.
  7. Diễn hoạt lượt bốc hoàn tất với đầy đủ nhãn `pop_i` và `fall_i`.
  8. Hiệu ứng âm thanh Audio API an toàn.
  9. Dev assertion xác thực target là chosen.
  10. Pose API chuẩn hóa flail và armsUp.
  11. Phình to đàn hồi tại chỗ và tản ra vị trí đích.
  12. Hiệu ứng nền Backdrop API và Actor Registry.
  13. Vòng đời thoại Speech API có owner và clearByOwner.
  14. Captions API tuân thủ bật/tắt thoại.
  15. **Hiệu ứng tiếp đất Phase 3f**: TsunamiWaterSplash bắn nước tung tóe & TsunamiDizzyStars vòng sao.
  16. **Phương thức releasePerson()**: Nhả nhân vật an toàn để rơi tự do $g = 9.8$.
  17. **computeBubbleLayout hỗ trợ actorScale và stage.bounds**: Đảm bảo không đè nhau ở mọi kích thước.
  18. **Camera Dynamic Focus**: Tích hợp camera.focus và camera.reset.
  19. **Chốt chặn an toàn**: tsunamiMode.abort("TIMEOUT") hủy tức thì và dọn sạch hiện trường.
  20. **Đồng bộ StyleKit**: 100% tuân thủ viền mận `#6B3A5B` và bo tròn round join/cap.
  21. **Mở rộng stage.bounds**: Phủ trọn màn hình siêu rộng 21:9 và 32:9.

---

## 4. KẾT QUẢ KIỂM THỬ & CHỈ SỐ CHẤT LƯỢNG

1. **Kiểm thử Vitest**:
   - Lệnh: `npx vitest run test/tsunami.test.ts`
   - Kết quả: **21/21 tests PASS (100%)**.
2. **Kiểm tra TypeScript**:
   - Lệnh: `npx tsc --noEmit`
   - Kết quả: **0 lỗi trong toàn bộ vùng sở hữu của tsunami** (`src/modes/tsunami/*`, `test/tsunami.test.ts`).
3. **Quy chuẩn StyleKit**:
   - Màu viền duy nhất: Mận chín `#6B3A5B` (`0x6B3A5B`).
   - Mối nối và đầu nét: `join: 'round'`, `cap: 'round'`.
   - Độ dày nét: Tính toán đồng bộ qua `StyleKit.strokeFor`.
4. **Vùng an toàn & An toàn thời gian**:
   - Tuân thủ nghiêm ngặt `stage.bounds` và `stage.clamp`.
   - An toàn tuyệt đối không treo bước nhờ `choreo.step` và `abort('TIMEOUT')`.
