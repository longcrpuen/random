# Báo Cáo Handoff: Agent Creatures (Phase 3c: Mode Bồ Nông & Cụ Chó)

## 1. Vùng sở hữu & Tệp thay đổi
- **Tệp thay đổi**:
  - `src/modes/pelican/pelican-actor.ts`: Tái thiết kế Bồ Nông vector nguyên bản cute mập mạp, viền mận `#6B3A5B` dày 3px; sải cánh phóng to 50-60% chiều rộng màn hình (`setTargetWingspan`), túi mỏ đàn hồi phồng to rõ rệt theo số người nuốt vào kèm nhún nảy đàn hồi (pouch jiggle), hiển thị bóng chibi cựa quậy và bong bóng tên bên trong túi mỏ.
  - `src/modes/pelican/index.ts`: Tái cấu trúc toàn diện theo `ChoreoTimeline` và hệ thống âm thanh Audio API (`pelican_swoop`, `pelican_gulp`, `result_pop`). Đảm bảo đồng bộ tuyệt đối: Mỏ đóng - người biến mất - bọc phồng to tại cùng một nhãn thời gian; bay vào giữa há mỏ nhả người ra và tiếp đất nảy đàn hồi; thích ứng mượt mà với $N = 1, 2, 5, 15$.
  - `src/modes/aura-dog/aura-dog-actor.ts`: Tái thiết kế Cụ Chó tiên phong phúc hậu với nón lá Việt Nam và gậy trúc hồ lô vàng; chiều cao chiếm 40-50% chiều cao màn hình (`setTargetHeight`), vầng hào quang rực rỡ mở rộng tương ứng; chuyển đổi vị trí bao tải thần xuống layer SAU LƯNG (không bao giờ đè lên thân hay mặt cụ); bổ sung cánh tay vươn túm/móc cổ áo và cơ chế kéo dây rút bao thu nhỏ khớp nhau từng frame (`setDrawstringCinch`).
  - `src/modes/aura-dog/index.ts`: Tái cấu trúc toàn diện theo `ChoreoTimeline` và Audio API (`dog_aura`, `dog_tap`, `sack_pull`, `result_pop`). Hiện thực hóa chu trình bắt từng người: Cụ Chó túm/móc cổ áo $\to$ nhấc bổng vùng vẫy $\to$ vung ra sau bỏ vào bao tải $\to$ bao phồng to và rung nảy; kéo dây rút bao đồng bộ từng frame; hỗ trợ $N = 1, 2, 5, 15$.
  - `test/pelican.test.ts`: Nâng cấp bộ test lên 7 unit tests kiểm tra toàn diện sải cánh 50-60%, phồng bọc mỏ, rung nảy, custom avatar (bò), Audio API, và diễn hoạt $N = 1..15$.
  - `test/aura-dog.test.ts`: Nâng cấp bộ test lên 10 unit tests kiểm tra chiều cao 40-50%, hào quang mở rộng, bao tải sau lưng, đồng bộ dây rút từng frame, cơ chế túm nhấc bỏ vào bao, custom avatar (bò), Audio API, và diễn hoạt $N = 1..15$.
- **Tệp tài liệu**:
  - `docs/handoff/creatures.md`: Báo cáo bàn giao nhiệm vụ Phase 3c.
- **Nhánh**: `agent/creatures`

---

## 2. Các tính năng & Sửa lỗi chi tiết

### 1. Thiết Kế Gốc Chuẩn Phong Cách App (Anti-Slop)
- 100% hình khối tròn mập, silhouette rõ ràng dễ nhận biết từ xa:
  - **Bồ Nông**: Thân quả lê tròn béo màu kem nắng sớm (`#FFF7F2`), ức phớt hồng phấn (`#FFE6DD`), mỏ to vàng bơ (`#FFE082`), đuôi và viền lông cánh hồng đào (`#FF8FAB`), nét viền mận đậm mực (`#6B3A5B`) dày 3px, mắt anime to tròn chớp chớp hài hước.
  - **Cụ Chó**: Chú chó già tiên phong lông vàng nâu ấm áp (`0xe09f5a`), mõm và râu ria bạc trắng muốt, áo ngọc bích (`#98E4D6`) thắt lưng hồng đào, nón lá Việt Nam chóp nón với nan nan thanh mảnh (`DEFAULT_HEADWEAR_TYPE: DogHeadwearType = 'non_la'`), gậy trúc uốn lượn gắn hồ lô vàng nút ngọc bích.
- Không mô phỏng hay vay mượn bất kỳ nhân vật/asset của game nào khác (kể cả Goose Goose Duck). Toàn bộ màu sắc tuyển chọn nghiêm ngặt từ 12 design tokens trong `DESIGN.md`.

### 2. Phóng To Kích Thước Chuẩn Xác
- **Bồ Nông**:
  - Sải cánh được cấu hình tự động chiếm **50-60% chiều rộng màn hình** (`targetWingspan = Math.round(screenWidth * 0.55)`).
  - Phương thức `setTargetWingspan` và `getWingspan` đảm bảo bồ nông luôn sải cánh uy phong, bay lượn ngợp trời từ ngoài màn hình vào.
- **Cụ Chó**:
  - Chiều cao được cấu hình tự động chiếm **40-50% chiều cao màn hình** (`targetDogHeight = Math.round(screenHeight * 0.45)`).
  - Vầng hào quang (16 tia sunburst xoay tròn, các vòng halo đồng tâm nhấp nhô, 30 hạt bụi tiên lấp lánh) tự động mở rộng theo kích thước của cụ (`auraScale`), tạo cảm giác thần tiên giáng thế bao phủ toàn cảnh.

### 3. Cụ Chó: Bao Tải Nằm Sau Lưng & Cơ Chế Bắt Hoàn Chỉnh
- **Phân tầng Bao tải SAU LƯNG (Fix layer order triệt để)**:
  - `sackContainer` được đưa vào vị trí con đầu tiên (`index = 0`) trong `dogBodyContainer`, nằm sau đuôi, chân, thân áo, đầu và cánh tay.
  - Vị trí gắn bám chặt vào sau lưng cụ ($x = -36$, $y = 10$). Khi cụ quay ngang sang trái hoặc sang phải (`dogBodyContainer.scale.x = 1` hoặc `-1`), bao tải luôn nằm ở phía sau lưng, **tuyệt đối không bao giờ đè lên ngực, mặt hay thân áo của Cụ Chó**.
- **Cơ chế Bắt Túm - Nhấc - Bỏ**:
  - Mỗi nạn nhân trải qua 4 phân đoạn nhịp nhàng:
    1. **Túm lấy**: Cụ Chó hướng mặt về nạn nhân, vươn gậy/tay túm cổ áo (`dogActor.setHookPose(t)`, phát SFX `dog_tap`, gõ gậy tạo sóng chấn động).
    2. **Nhấc bổng**: Nạn nhân bị nhấc lên khỏi mặt đất $80\text{px}$, chân đạp quờ quạng vùng vẫy (`setStrugglingFloating(true)`), bong bóng thoại hoảng hốt.
    3. **Vung ra sau bỏ vào bao**: Nạn nhân được vung theo đường cong parabol mượt mà qua đỉnh đầu cụ vào miệng bao tải sau lưng, thu nhỏ dần ($1 \to 0.15$).
    4. **Bao phồng lên & rung nhẹ**: Nạn nhân biến mất vào trong bao (`victim.root.visible = false`), phát SFX `sack_pull`, bao tải phồng to (`absorbedCount++`, `sackBulge = 1.0`) và rung nảy đàn hồi (damped spring jiggle).
  - Khi $N > 1$: Lần lượt từng người một chu kỳ trọn vẹn, pacing tự động thích ứng để giữ nhịp kịch tính.
- **Kéo Dây Rút Bao Đồng Bộ Từng Frame**:
  - Phương thức `setDrawstringCinch(ratio)` tính toán đồng thời:
    - Miệng bao thu hẹp từ $20\text{px}$ xuống còn nếp gấp ruffles nhăn rúm $4\text{px}$.
    - Dây rút vàng bơ nối từ cổ bao căng ra đến tay kéo của Cụ Chó kèm hạt cườm gỗ/tua rua.
    - Cả hai được vẽ cùng frame qua một biến gia tốc duy nhất, loại bỏ hoàn toàn hiện tượng lệch nhịp của tween rời.

### 4. Bồ Nông: Bọc Mỏ Nuốt Đồng Bộ & Há Mỏ Nhả Ra
- **Đồng Bộ Nhãn Tuyệt Đối**:
  - Tại nhãn thời gian `swallow_snap_${i}`, kích hoạt đồng thời trong một cue:
    - Mỏ đóng sập lại (`beakOpenRatio = 0`).
    - Người biến mất khỏi mặt đất (`victim.root.visible = false`, bubble ẩn).
    - Bọc mỏ phồng to (`swallowPerson(victim)`, `pouchLevel++`, `triggerPouchJiggle()`).
    - Âm thanh `pelican_gulp` vang lên cùng camera shake rung nhẹ ($190\text{ms}$).
- **Bọc mỏ đàn hồi**:
  - Bọc mỏ phồng to rõ rệt theo số người nuốt vào kết hợp các đường gân da căng dãn màu mận.
  - Bên trong bọc mỏ: Hiển thị các hình bóng chibi cựa quậy và nhãn tên người bị nuốt.
- **Há Mỏ Nhả Ra Tại Trung Tâm**:
  - Bồ nông bay vào giữa màn hình, lấy đà rồi há to mỏ (`beakOpenRatio = 1.0`).
  - Phát SFX `result_pop`, toàn bộ người trúng bung ra theo quỹ đạo cánh cung cầu vồng và đáp đất nảy đàn hồi (`applyLandingBounce`).
  - Phục hồi lại tên và trạng thái ban đầu cho toàn bộ nhân vật.

### 5. Hỗ Trợ Đầy Đủ Nhân Vật Custom Avatar (Bò) & Quy Mô N Lớn
- Nhân vật custom avatar (bò cute, meme) được túm/ngoạm, nhấc bổng vùng vẫy và chui vào bao/bọc mỏ an toàn không bị lỗi đồ họa.
- Cả hai mode chạy mượt mà, không giật lag ở các mức $N = 1, 2, 5, 15$. Khi $N$ lớn, thời gian từng chu kỳ được nén tự động để tổng thời lượng không vượt quá 5-6 giây.

---

## 3. Kết Quả Kiểm Tra & Nghiệm Thu
- **TypeScript**: `npx tsc --noEmit` $\rightarrow$ 0 lỗi trong vùng sở hữu.
- **ESLint**: `npm run lint` $\rightarrow$ 0 lỗi, 0 cảnh báo trong toàn bộ các file `src/modes/pelican/*`, `src/modes/aura-dog/*`, `test/pelican.test.ts`, `test/aura-dog.test.ts`.
- **Unit Tests**:
  - `test/pelican.test.ts`: **7/7 tests PASS** (100%).
  - `test/aura-dog.test.ts`: **10/10 tests PASS** (100%).
  - `test/phase3c-cross-test.test.ts`: **5/5 tests PASS** (100%).
  - `test/phase7.test.ts`: **6/6 tests PASS** (100%).
- **Tự Phê Bình (Anti-Slop & Design Taste)**:
  - Không viền đen `#000000`, 100% nét viền mực `#6B3A5B`.
  - Không neon/glow rẻ tiền hay glassmorphism `backdrop-filter`.
  - Phụ kiện thuần nét văn hóa dân gian Việt Nam (nón lá chóp nón, gậy trúc hồ lô vàng).

---

## 4. Ghi Chú & Đề Xuất Cho Agent Tích Hợp (`integration`)
- Khi merge nhánh `agent/creatures`, các file của Pelican và Aura Dog hoàn toàn khép kín và không gây conflict với các mode khác.
- Lưu ý nhỏ: File `test/claw.test.ts` hiện tại có lỗi type mismatch ở dòng 141 và 336 (`container: mockContainer` là Pixi `Container` thay vì `HTMLElement`). Agent Tích Hợp có thể sửa thành `document.createElement('div')` hoặc bỏ `container` để `npm run build` vượt qua 100%.
