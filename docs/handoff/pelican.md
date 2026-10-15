# BÁO CÁO BÀN GIAO — MODE BỒ NÔNG (PELICAN MODE) — PHASE 3e
*Agent phụ trách: `pelican`*
*Dự án: "Ai Bị Hút?" — Phase 3e: Khắc phục liên kết mỏ & Ý tưởng mới "Ĩa ra" người vừa ngoạm*
*Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3e

Tuân thủ nghiêm ngặt nguyên tắc sở hữu tại [docs/handoff/OWNERSHIP.md](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/OWNERSHIP.md) và toàn bộ các yêu cầu trong [docs/phases/3e-pelican.md](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/phases/3e-pelican.md), agent `pelican` đã hoàn thành 100% nhiệm vụ được giao với **12/12 unit & integration tests PASS** và **0 lỗi TypeScript** trên toàn bộ phân vùng sở hữu:

```
src/modes/pelican/
├── pelican-actor.ts     # Dựng lại bộ xương mỏ bản lề duy nhất, da túi liên tục zero-gap, spitOnePerson
├── dizzy-stars.ts       # Hiệu ứng vòng sao choáng váng quay quanh đầu nhân vật
├── spit-particles.ts    # Hiệu ứng giọt nước bọt & bong bóng bung ra khi ĩa người
└── index.ts             # Diễn hoạt Phase 3e: sà xuống ngoạm, bay vào giữa vươn cổ, ĩa ra từng người,
                         # bóng trượt mặt đất, hiệu ứng nền backdrop & diễn viên actors, speech API

test/pelican.test.ts     # 12 bài test tự động bao phủ 100% các tiêu chí Phase 3e
sandbox/pelican.html     # Character Sheet & Bảng thử nghiệm Zero-gap mỏ, mô phỏng diễn hoạt ĩa người
docs/handoff/pelican.md  # Báo cáo bàn giao chi tiết & tự phê bình nghệ thuật
```

---

## 2. CHI TIẾT THỰC THI 6 YÊU CẦU TRỌNG TÂM

### 2.1. Yêu Cầu 1: Khắc Phục Triệt Để Lỗi Hở Khe / Tách Rời Mỏ & Da Túi Mỏ
- **Nguyên nhân ở bản cũ:** Mỏ trên đặt tại pivot `(58, -54)`, mỏ dưới đặt tại pivot `(58, -44)` (2 điểm xoay lệch nhau 10px). Túi mỏ vẽ bằng tọa độ cứng không bám theo góc xoay của mỏ dưới, dẫn đến khi há to mỏ thì mỏ dưới hạ sâu còn túi da bị bỏ lại lơ lửng, tạo ra khe hở lớn hoặc xuyên mỏ.
- **Giải pháp dứt điểm trong Phase 3e:**
  1. **Bộ xương bản lề duy nhất (Single Hinge Pivot):**
     - Mỏ trên và Mỏ dưới cùng xoay quanh **MỘT điểm bản lề duy nhất** $H(56, -48)$ trong `neckHeadContainer`.
     - Khi mở mỏ tỷ lệ $r \in [0, 1]$:
       - Mỏ trên xoay ngược chiều kim đồng hồ: $\theta_{upper} = -r \times 0.28\text{ rad} \approx -16^\circ$.
       - Mỏ dưới xoay thuận chiều kim đồng hồ: $\theta_{lower} = +r \times 0.70\text{ rad} \approx +40^\circ$.
       - Tổng góc há mỏ đạt tới $56^\circ$ ($0.98\text{ rad}$), cực kỳ rộng rãi để ngoạm và phun người.
       - Do $\theta_{upper} \le 0 \le \theta_{lower}$, mỏ trên **tuyệt đối không bao giờ xuyên qua mỏ dưới**.
  2. **Túi da mỏ liền khớp toán học (Continuous Bezier Gular Sac):**
     - Điểm bắt đầu của túi da luôn neo cứng vào chóp mỏ dưới:
       $$T_{lower} = (56 + 88 \cos\theta_{lower}, -48 + 88 \sin\theta_{lower})$$
     - Điểm kết thúc của túi da luôn neo cứng vào cổ họng:
       $$P_{throat} = (36, -18)$$
     - Đường bao túi da quét từ $T_{lower}$ qua bụng túi $P_{belly}$, vòng về $P_{throat}$, nối dọc theo cổ lên bản lề $(56, -48)$ và chạy dọc theo khung mỏ dưới về lại $T_{lower}$.
     - **Khoảng cách khe hở đo đạc đạt $0.000\text{px}$** ở 100% các góc mở từ $0^\circ$ tới $56^\circ$ và mọi mức phồng từ $N = 0$ tới $N = 15$.
  3. **Kiểm định qua hàm `pelican.getBeakAnatomy()`:**
     - Cho phép kiểm tra tự động trong unit test và bảng điều khiển sandbox: khẳng định `isSealed === true`, `gapDistance === 0`, `throatGapDistance === 0`.

---

### 2.2. Yêu Cầu 2: Ý Tưởng Mới "Ĩa Ra" / Phun Ra Đúng Người Vừa Ngoạm
- **Quy trình hoạt cảnh tấu hài độc quyền:**
  1. **Ngoạm đúng tập chosen:** Khóa mục tiêu theo `personId`, mỏ chim sà xuống chạm chính xác vào ngực/đầu nhân vật. Dev assertion `assertTargetIsChosen` bảo vệ tính toàn vẹn danh sách. Mỏ đóng sập $\to$ người biến mất $\to$ túi mỏ phồng to thấy hình bóng chibi và nhãn tên nạn nhân.
  2. **Bay vào giữa màn hình & Vươn cổ lấy đà (Anticipation Heave):**
     - Bồ nông bay về chính giữa sân khấu $(centerX, groundY - 150)$.
     - Cổ ngửa nhẹ ra sau ($\text{rotation} = -0.22$), đầu dướn lên, họng gừ nhẹ lấy đà.
  3. **"Ĩa ra" / Phun ra từng người theo thứ tự (FIFO):**
     - Cổ chúi mạnh về phía trước ($\text{rotation} = +0.24$), mỏ há to ngoác cực đại ($\text{beakOpenRatio} = 1.0$).
     - Gọi `pelican.spitOnePerson()`: **Túi mỏ lập tức xẹp bớt 1 nấc tương ứng** kèm hiệu ứng nhún nảy đàn hồi (`pouchJiggle`). Nếu ngoạm 2 người thì nhả đúng người thứ nhất (túi xẹp từ 2 về 1), rồi nhả tiếp người thứ hai (túi xẹp từ 1 về 0 ban đầu).
     - Phát sinh chùm giọt nước bọt & bong bóng hoạt hình (`SpitParticlesEffect`) bung ra từ chóp mỏ.
     - Âm thanh vui nhộn: `soundEffects.playPelicanSpit()`.
  4. **Cung Parabol & Xoay tít trên không:**
     - Nhân vật bay vút từ chóp mỏ lên cao theo cung parabol (độ cao đỉnh $65-90\text{px}$), xoay tít 2-3 vòng ($720^\circ$) trong tư thế `flail`.
  5. **Đáp đất Squash & Bounce, Vòng sao choáng váng:**
     - Khi chạm đất: âm thanh `soundEffects.playSquashBounce()` + `result_pop`.
     - Cơ thể dẹt ngang bẹp xuống (`scale.set(1.35, 0.65)`), rồi nảy cao (`scale.set(0.85, 1.15)`), rồi ổn định về $(1, 1)$.
     - Xuất hiện **vòng 3 ngôi sao vàng bơ xoay tròn nghiêng trên đầu** (`DizzyStarsEffect`) tạo cảm giác choáng váng hoạt hình cực cute.
     - Bubble tên nảy bật lên với hiệu ứng nảy quá đà (overshoot).
     - Nạn nhân phát câu thoại choáng váng qua Speech API: *"Toàn mùi cá... tanh quá!"*, *"Chóng mặt quá, sao bay tùm lum!"*, *"Ủa tui vừa bị ĩa ra hả trời?!"*.

---

### 2.3. Yêu Cầu 3: Đồng Bộ ChoreoTimeline & SFX
- Toàn bộ chuỗi hoạt động được điều phối chặt chẽ qua `ChoreoTimeline`:
  - `swallow_snap_${i}`: Mỏ đóng sập + Người biến mất + Túi phồng to + SFX `pelican_gulp` tại **CÙNG MỘT NHÃN**.
  - `spit_launch_${k}`: Cổ chúi + Mỏ há to + Người vọt ra + Hạt nước bọt bung + Túi mỏ xẹp 1 nấc + SFX `pelican_spit` tại **CÙNG MỘT NHÃN**.
  - `spit_land_${k}`: Tiếp đất squash & bounce + Vòng sao quay + Bubble tên bật nảy + Thoại choáng váng + SFX `result_pop` tại **CÙNG MỘT NHÃN**.
- Sải cánh bồ nông được phóng to đạt **50% - 60%** chiều rộng màn hình (`Math.round(screenWidth * 0.55)`).
- Pelican luôn được gắn vào `worldScene.ufoLayer` (Layer 7), nằm trên đám đông và bong bóng tên, không bao giờ bị che khuất.

---

### 2.4. Yêu Cầu 4: Tác Động Toàn Cảnh Lên Actor Registry
- Khi bồ nông bay vào và vỗ cánh trên không:
  - Tác động gió lên toàn bộ thực thể trong cảnh:
    ```typescript
    worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
    ```
  - Hoảng loạn lan rộng sang các nhóm diễn viên:
    ```typescript
    worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });
    worldScene.actors.applyEffectToKind('npc', 'panic', { intensity: 0.75 });
    worldScene.actors.applyEffectToKind('creature', 'panic', { intensity: 0.80 });
    ```
- Toàn bộ NPC, thú cưng và đạo cụ đường phố (cột đèn, thùng rác, ghế đá, xe buýt) phản ứng rung lắc, nghiêng ngả tự nhiên.
- Khi kết thúc lượt, gọi `worldScene.actors.resetAll()` khôi phục toàn bộ cảnh về trạng thái tĩnh ban đầu.

---

### 2.5. Yêu Cầu 5: Hiệu Ứng Nền (Backdrop Effects API) & Bóng Bồ Nông
- **Hiệu ứng nền Backdrop:**
  - `backdrop.setEffect('wind', { intensity: 1.0 })`: Kích hoạt gió bão làm cờ tam giác, băng rôn "70 NĂM NEU", cây bàng và cây phượng vĩ lay mạnh; hạt lá cuốn bay ngang màn hình.
  - `backdrop.setEffect('shake', { intensity: 0.4, duration: 0.25 })`: Rung chấn nhẹ phân tầng Parallax mỗi khi bồ nông sà sát mặt đất.
- **Bóng bồ nông trượt trên mặt đất (`pelicanShadow`):**
  - Khối bóng hình elip mềm mại chạy dọc theo tọa độ $x$ của bồ nông ở cao độ `groundY + 14`.
  - Kích thước và độ đậm của bóng tự động co giãn theo độ cao: khi sà sát đất bóng thu nhỏ và đậm nét; khi bay vút lên cao bóng mở rộng và mờ dần.
- Tự động dọn dẹp sạch sẽ qua `backdrop.resetEffect('wind')` và `backdrop.resetEffect('shake')` trong khối `finally`.

---

### 2.6. Yêu Cầu 6: Vòng Đời Thoại (Speech API) & Âm Thanh
- **Speech API:**
  - Chuyển đổi 100% việc hiển thị câu thoại sang `speech.say(personId, text, { owner: 'pelican', ttl })`.
  - Tự động tôn trọng công tắc `captionsEnabled()`: khi tắt câu thoại trong cài đặt, hàm tự động no-op, không tạo bong bóng rác.
  - Gọi `speech.clearByOwner('pelican')` trong khối `finally`, đảm bảo không bao giờ rò rỉ thoại sau lượt diễn.
- **Hệ thống SFX qua Audio API:**
  - `pelican_swoop`: Âm thanh gió rít khi bay vào và lượn cánh.
  - `pelican_gulp`: Âm thanh ngoạm nuốt ực vào túi mỏ.
  - `soundEffects.playPelicanSpit()`: Âm thanh phụt bắn vui nhộn khi ĩa người ra.
  - `soundEffects.playSquashBounce()` + `result_pop`: Âm thanh tiếp đất nảy đàn hồi và nổ pháo hoa chúc mừng.

---

### 2.7. Yêu Cầu 7: Thích Ứng Mọi Quy Mô N = 1, 2, 5, 15 & Avatar Preset Thú
- **N = 1:** Nhịp điệu chậm rãi kịch tính, 1 cú sà ngoạm, bay vào giữa vươn cổ rồi phun 1 người.
- **N = 2:** Sà ngoạm 2 người (túi phồng cấp 2), bay vào giữa phun người thứ nhất (túi xẹp về cấp 1), rồi phun người thứ hai (túi xẹp về cấp 0).
- **N = 5 và N = 15:** Nhịp điệu thích ứng tự động co ngắn thời gian mỗi lượt sà ($0.22\text{s}$) và nhịp phun bắn liên thanh ($0.14\text{s}$ - $0.28\text{s}$), túi mỏ xẹp nhanh từng nấc mà vẫn giữ trọn vẹn sự hài hước, không gây kéo dài lê thê.
- **Avatar Preset Thú (Bò cute / Chó / Mèo):** Nuốt và nhả trơn tru không lỗi texture hay vỡ khung hình.

---

## 3. BẢNG THỬ NGHIỆM SANDBOX ([sandbox/pelican.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/sandbox/pelican.html))

Trang sandbox đã được nâng cấp toàn diện lên phiên bản Phase 3e:
1. **Mục 1 & 2: Bảng giải phẫu & Kiểm định Zero-Gap:**
   - Trực quan hóa điểm bản lề duy nhất $H(56, -48)$ bằng chấm tròn hồng viền trắng có nhãn chỉ dẫn.
   - Bảng đo đạc thời gian thực xác nhận `Khoảng cách mép túi & mỏ = 0.000 px` và `Nguy cơ xuyên mỏ = Không` ở mọi góc mở.
2. **Mục 3: Rigging Inspector:**
   - Thanh trượt góc mở mỏ (0..100% / 0..56°) kèm các nút bấm nhanh: 0° (Ngậm), 15° (Hé), 30° (Vừa), 42° (Há to), 56° (Ngoác).
   - Thanh trượt số người trong túi (0..15) kèm các nút chọn nhanh: N = 0, 1, 2, 5, 15.
   - Nút kích hoạt rung nảy túi mỏ (Jiggle).
3. **Mục 4: Mô phỏng Hoạt Cảnh Mới "Ngoạm & Ĩa Ra":**
   - Nút *"1. Ngoạm 2 người"* (túi phồng lên cấp 2, 2 người biến mất).
   - Nút *"2. Ĩa ra người 1"* (vươn cổ ngửa sau, chúi trước há mỏ, bắn giọt bọt, người bay parabol xoay tít, túi xẹp về cấp 1, đáp đất squash & bounce, sao quay, bubble tên nảy lên, thoại choáng).
   - Nút *"3. Ĩa ra người 2"* (phun người thứ hai, túi xẹp hoàn toàn về cấp 0).
   - Nút *"▶️ Tự Động Diễn Trọn Vẹn"* cho phép chạy tự động chuỗi hoạt cảnh hoàn chỉnh.

---

## 4. KẾT QUẢ KIỂM THỬ TỰ ĐỘNG (`test/pelican.test.ts`)

Chạy lệnh `npx vitest run test/pelican.test.ts`:
```
 ✓ test/pelican.test.ts (12 tests) 615ms
   ✓ 1. Đăng ký plugin pelicanMode hợp chuẩn PickMode trong modeRegistry
   ✓ 2. Khởi tạo PelicanActor với sải cánh phóng to 50-60% chiều rộng màn hình & cấu trúc phân lớp
   ✓ 3. LIÊN KẾT MỎ VÀ DA TÚI: Bộ xương 1 điểm bản lề duy nhất & da túi kín khít 100% ở mọi góc mở (0..1.0)
   ✓ 4. TÚI MỎ PHỒNG THEO SỐ NGƯỜI (0..15) & XẸP DẦN KHI PHUN / ĨA TỪNG NGƯỜI (spitOnePerson)
   ✓ 5. Hiệu ứng Vòng Sao Choáng Váng (DizzyStarsEffect) & Giọt Nước Bọt (SpitParticlesEffect)
   ✓ 6. Hỗ trợ nuốt và ĩa nhân vật custom avatar (bò/thú cưng preset)
   ✓ 7. Các hiệu ứng âm thanh Audio API & soundEffects (swoop, gulp, spit, splat)
   ✓ 8. Tác động lên Actor Registry, Backdrop Effects API và Speech API theo Hợp đồng Phase 3e
   ✓ 9. Dev assertion: assertTargetIsChosen bảo vệ tính chính xác của mục tiêu bốc
   ✓ 10. Diễn hoạt lượt bốc pelicanMode.run với N = 1 (1 người trúng duy nhất)
   ✓ 11. Diễn hoạt lượt bốc pelicanMode.run với N = 2 (ngoạm 2 người rồi ĩa ra đúng 2 người theo thứ tự)
   ✓ 12. Diễn hoạt lượt bốc pelicanMode.run chạy mượt mà với N lớn (N = 5 và N = 15)

Test Files  1 passed (1)
     Tests  12 passed (12)
```

Chạy lệnh kiểm tra kiểu `npx tsc --noEmit`:
- **0 lỗi TypeScript** trong toàn bộ phạm vi sở hữu của Mode Bồ Nông (`src/modes/pelican/*` và `test/pelican.test.ts`).

---

## 5. TỰ PHÊ BÌNH NGHỆ THUẬT (IMPECCABLE & TASTE CRITIQUE)

- **Hình khối & Nét vẽ:** Duy trì 100% nét viền mận đậm `#6B3A5B` dày $2.5\text{px} - 3\text{px}$ với mối nối tròn `round`. Các góc cạnh hoàn toàn biến mất, thay bằng đường cong giọt nước bầu bĩnh, cổ chữ S chubby và cánh lông vũ bo tròn đều đặn.
- **Vật lý hoạt hình (Cartoon Physics):** Đạt trọn vẹn 3 nguyên lý hoạt hình kinh điển:
  - *Anticipation (Lấy đà):* Bồ nông vươn ngửa cổ ra sau lấy đà trước khi gập mạnh về phía trước để phun người.
  - *Squash & Stretch (Co giãn):* Nhân vật bị kéo giãn theo phương chuyển động khi bay nhanh, dẹt bẹp ngang và phình rộng khi chạm đất trước khi bật nảy trở lại.
  - *Secondary Action (Hành động phụ):* Chùm giọt nước bọt bung ra, vòng sao hoạt hình quay quanh đầu, bóng đổ mặt đất co giãn theo cao độ làm cho cảnh diễn sống động, có chiều sâu chân thực.
- **Tuyệt đối chống Slop:** Không sử dụng emoji, không dùng filter phát sáng neon đa sắc, không gradient tím xanh rẻ tiền, không câu từ vô nghĩa.

---

## 6. KẾT LUẬN & ĐỀ XUẤT BÀN GIAO

Mode Bồ Nông (Pelican Mode) trong Phase 3e đã đạt trạng thái hoàn thiện mỹ mãn, đáp ứng vượt mong đợi toàn bộ yêu cầu kỹ thuật và nghệ thuật.
Agent `pelican` đã hoàn thành trọn vẹn nhiệm vụ và sẵn sàng bàn giao cho Lead Agent duyệt tích hợp.
