# BÁO CÁO BÀN GIAO MODE MÁY GẮP THÚ (CLAW MACHINE) — PHASE 3e (AGENT `claw`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3e

Theo chỉ đạo tại `docs/phases/3e-claw.md`, hợp đồng dùng chung `docs/handoff/CONTRACTS.md` và phân vùng sở hữu `docs/handoff/OWNERSHIP.md`, Agent `claw` đã hoàn tất 100% các mục tiêu kỹ thuật được giao trong Phase 3e:

- **Vùng sở hữu duy nhất**:
  - `src/modes/claw/index.ts`
  - `src/modes/claw/claw-actor.ts`
  - `src/modes/claw/state-machine.ts`
  - `src/modes/claw/gags.ts`
  - `src/modes/claw/enclosure.ts`
  - `test/claw.test.ts`
  - `docs/handoff/claw.md`
- **Kết quả nghiệm thu**:
  - `npx vitest run test/claw.test.ts` $\longrightarrow$ **18/18 tests PASS 100%** (bao gồm bài test 30 lượt liên tiếp).
  - `npx tsc --noEmit` $\longrightarrow$ **0 lỗi TypeScript**.
  - Tuân thủ nghiêm ngặt ranh giới sở hữu: **KHÔNG** chỉnh sửa bất kỳ tệp tin nào ngoài vùng chỉ định, **KHÔNG** chạy `git checkout`.

---

## 2. CHI TIẾT CẢI TIẾN KỸ THUẬT THEO YÊU CẦU PHASE 3e

### 2.1. Tích Hợp Actor Registry & Pose API (`world.actors`)
1. **Phản ứng đồng bộ toàn cảnh**:
   - Khi càng gắp lao xuống đất (`claw_drop`), mọi thực thể trong cảnh đều phản ứng hoảng loạn:
     - Thú cưng (`kind: 'creature'`): `actors.applyEffectToKind('creature', 'panic', { intensity: 0.85 })`.
     - Người qua đường / NPC (`kind: 'npc'`): `actors.applyEffectToKind('npc', 'panic', { intensity: 0.85 })`.
     - Đạo cụ đường phố (`kind: 'prop'`): `actors.applyEffectToKind('prop', 'shake', { intensity: 0.3 })`.
2. **Drama vờn gắp hụt & Gắp nhầm NPC tuột ra**:
   - Khi máy trạng thái kích hoạt chu trình gắp hụt (`missCount > 0` theo `dramaLevel`), nếu có NPC qua đường đứng gần càng gắp trong bán kính $85\text{px}$:
     - Càng kẹp trúng NPC qua đường, nhấc lên với tư thế **`setPose('dangle')`**.
     - NPC hoảng hốt phát ngôn qua Speech API: *"Gắp nhầm người ùi!"*, *"Ủa tha tui ra!"*, *"Tuột rùi le le!"*.
     - Khi càng bắt đầu kéo lên (`missAscend`), càng nhả ra (`claw.release()`), NPC tuột rơi xuống đất, chuyển sang tư thế **`setPose('flail')`** rồi chạy tán loạn trong **`setPose('panicRun')`**.
   - Nếu không có NPC gần đó, nạn nhân chính hoặc thú cưng né hụt kèm câu quip vui nhộn.
3. **Tư thế kẹp nhấc bổng (Pose API)**:
   - Khi càng kẹp trúng nạn nhân chính (`gripLabel`):
     - Gọi **`victim.setPose?.('dangle')`**, kích hoạt cơ chế con lắc mềm (`limp pendulum`), chân tay buông thõng đung đưa tự nhiên theo góc lắc con lắc của càng gắp.
     - Dừng chuyển động bước đi mặt đất (`dangleHaltWalk = true`), cố định tọa độ theo gáy/cổ áo `victimOffsetY = 52px`.
4. **Tương thích toàn diện với Thú Preset**:
   - Hỗ trợ trơn tru các nhân vật thú preset (bò, gà, vịt, mèo, thỏ, gấu, chó) tạo bởi `buildCreature`:
     - Miễn trừ gag tuột quần dài (không bị lỗi lột đồ hay vỡ khối).
     - Hỗ trợ đầy đủ `setPose('dangle')` và `playFlail(delta)`.

---

### 2.2. Tích Hợp Hiệu Ứng Nền (BackdropController)
Chế độ Máy Gắp Thú đã kết nối sâu sắc với `BackdropController` mang lại không khí trung tâm giải trí arcade rực rỡ:
1. **Ánh sáng Arcade chập chờn**:
   - `backdrop.setEffect('flicker', { intensity: 0.8 })`: Biển hiệu NEU, biển Stanford Phố Vọng và các ô cửa sổ nhấp nháy ánh đèn arcade sống động.
2. **Tông màu hồng neon dịu**:
   - `backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 })`: Phủ tông màu hồng neon ấm áp, nữ tính và bắt mắt theo bảng màu token `DESIGN.md`.
3. **Tia sáng rọi từ càng xuống đất (Light Rays)**:
   - `backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 })`: Chùm tia sáng thần thánh từ trên cao rọi thẳng xuống quảng trường.
   - Bổ sung chùm tia spotlight hình nón mềm (`lightRayG`) tích hợp trực tiếp trên từng `ClawActor`, soi sáng khu vực mục tiêu khi càng di chuyển và ngắm bắn.
4. **Rung chấn va chạm & Hạt bụi hoạt hình**:
   - Khi càng đập chạm đất (`missImpactLabel` và `gripLabel`):
     - Kích hoạt rung chấn nền: `backdrop.setEffect('shake', { intensity: 0.4, duration: 0.25 })`.
     - Kích hoạt hệ thống hạt bụi hoạt hình `claw.spawnDust(groundY)`: 6 hạt bụi màu kem bo viền mận tím nở to và tan dần sang 2 bên chân càng.
5. **Phục hồi sạch sẽ tuyệt đối**:
   - Trong khối `finally` của `clawMode.run`: Gọi `backdrop.resetAllEffects()`, đảm bảo toàn bộ bầu trời và bối cảnh quay về nguyên trạng ban đầu khi kết thúc lượt.

---

### 2.3. Vòng Đời Thoại Chuẩn Hóa (Speech API Lifecycle)
1. **Triệt tiêu hoàn toàn truy cập trực tiếp `bubble.setPanicText`**:
   - Toàn bộ lời thoại trong mode được chuyển giao 100% sang singleton `speech`:
     ```typescript
     speech.say(personId, text, {
       owner: 'claw',
       ttl: 2500,
     });
     ```
2. **Tuân thủ công tắc câu thoại**:
   - `speech.say` tự động kiểm tra `captionsEnabled()`. Khi người dùng tắt câu thoại vui nhộn trong Cài đặt, không sinh bất kỳ bóng thoại nào.
3. **Dọn sạch rò rỉ thoại**:
   - Tại khối `finally` của `clawMode.run`, gọi:
     ```typescript
     speech.clearByOwner('claw');
     ```
   - Xóa bỏ triệt để nguy cơ xuất hiện lỗi bất biến cảnh `INVALID_BUBBLE` sau khi lượt bốc hoàn thành.

---

### 2.4. Cơ Chế Đa Càng Độc Lập & Khả Năng Mở Rộng ($N = 1, 2, 3, 5, 15$)
1. **Dây cáp luôn khớp đầu càng ở mọi cao độ**:
   - Chiều dài và vị trí dây cáp kim loại `cableG` được tính toán trực tiếp từ ròng rọc xe đẩy `(carriageX, carriageY + 8)` tới tâm móc khuyên kim loại của đầu càng `(clawX + 22*sinθ, clawY - 22*cosθ)` ở **MỖI FRAME**.
   - Dây cáp bám chặt đầu càng không bao giờ bị lệch hay đứt đoạn dù ở độ cao thả sâu hay khi con lắc đu đưa biên độ lớn.
2. **Chia đợt thông minh (Batching)**:
   - Khống chế tối đa 4 càng hoạt động đồng thời trên màn hình (`BATCH_SIZE = 4`) với khoảng cách an toàn `MIN_CLAW_SEPARATION = 68px`.
   - Với quy mô $N = 15$, hệ thống chia thành 4 đợt gắp nhịp nhàng ($4 + 4 + 4 + 3$), mỗi đợt có làn trả giải riêng biệt tại phễu nhận quà mica, quả cầu capsule nảy mở nắp cùng nhịp với SFX `result_pop`.
3. **Đồng bộ âm thanh SFX qua `audio` API**:
   - Đồng bộ hoàn hảo các mốc hoạt cảnh qua `ChoreoTimeline`:
     - `claw_move`: Xe đẩy di chuyển ngắm bắn và di chuyển về ống quà.
     - `claw_drop`: Càng lao nhanh xuống mặt đất.
     - `claw_grip`: Càng kẹp chặt mục tiêu kèm rung màn hình.
     - `claw_miss`: Càng kẹp hụt vào không khí.
     - `claw_win`: Thả người trúng rơi vào phễu giải thưởng.
     - `result_pop`: Quả cầu capsule nảy lên và bung mở vé trúng thưởng.

---

## 3. BẢNG KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Lệnh thực thi kiểm thử:
```bash
npx vitest run test/claw.test.ts
```

**Kết quả kiểm thử:**
```
 ✓ test/claw.test.ts (18 tests) 3586ms
   ✓ 1. Đăng ký plugin clawMode hợp chuẩn PickMode trong modeRegistry
   ✓ 2. Cấu tạo cơ khí & vật lý lắc con lắc của ClawActor và dây cáp luôn khớp đầu càng
   ✓ 3. Khung máy ArcadeEnclosure và Quả cầu phần thưởng PrizeCapsuleActor
   ✓ 4. Trò đùa trang phục (Gags) riêng theo giới tính trong ngữ cảnh máy gắp
   ✓ 5. Diễn hoạt lượt bốc clawMode.run hoàn tất mượt mà không lỗi
   ✓ 6. Module âm thanh WebAudio hoạt động an toàn không ném lỗi
   ✓ 7. Tỉ lệ hụt ngẫu nhiên theo config.dramaLevel (thấp: 0, vừa: 0-1, cao: 0-2) và chặn lặp vô hạn
   ✓ 8. Lập kế hoạch đợt gắp planClawBatch: phân bổ 1:1, so le stagger, chống đâm xuyên nhau & làn trả giải riêng
   ✓ 9. ChoreoTimeline đồng bộ toàn diện chuỗi hoạt cảnh với các nhãn đồng bộ và âm thanh SFX chuẩn
   ✓ 10. Quả cầu Capsule nảy và mở nắp cùng nhịp với SFX result_pop
   ✓ 11. Chạy clawMode.run an toàn qua nhiều quy mô N = 1, 2, 3, 5, 15 và danh sách rỗng
   ✓ 12. Danh sách câu quip CLAW_PANIC_QUIPS đầy đủ tiếng Việt tự nhiên
   ✓ 13. Phase 3e: Tích hợp Actor Registry — Diễn viên phản ứng hoảng loạn, Pose dangle & drama kẹp nhầm NPC tuột ra
   ✓ 14. Phase 3e: Tích hợp BackdropController — Hiệu ứng flicker, tint hồng neon, light rays, shake khi va chạm và phục hồi sạch
   ✓ 15. Phase 3e: Vòng đời thoại Speech API — Phát ngôn qua speech.say với owner="claw" và thu hồi sạch sẽ qua clearByOwner
   ✓ 16. Phase 3e: Tương thích hoàn hảo với nhân vật thú Preset (bò, gà, vịt, chó...) không lỗi đồ họa
   ✓ 17. Phase 3e: Hiệu ứng tia sáng rọi xuống (Light Ray) và hạt bụi tung lên (Dust Puffs) của ClawActor
   ✓ 18. Phase 3e: Chạy thử nghiệm 30 lượt liên tiếp Mode Claw — Không rò rỉ thoại, không rò rỉ hiệu ứng nền

Test Files: 1 passed (1)
     Tests: 18 passed (18) (100% GREEN)
```

**Kiểm tra TypeScript (`npx tsc --noEmit`):**
```
Code: 0 errors
Stdout: clean
Stderr: clean
```

---

## 4. KẾT LUẬN

Agent `claw` đã hoàn tất trọn vẹn và hoàn hảo mọi yêu cầu của Phase 3e cho Mode Máy Gắp Thú:
- Đã đồng bộ với cùng "họ" với các mode khác (diễn viên phản ứng hoảng loạn, nền đổi hiệu ứng arcade sống động).
- Đã ứng dụng chuẩn hóa Pose API (`dangle`, `flail`).
- Đã loại bỏ hoàn toàn lỗi rò rỉ thoại qua `speech.say` và `speech.clearByOwner('claw')`.
- Đã hoàn thiện tia sáng light rays, hạt bụi dust puffs và kiểm thử thành công qua ma trận $N = 1, 2, 3, 5, 15$ cùng 30 lượt liên tục không tì vết.
