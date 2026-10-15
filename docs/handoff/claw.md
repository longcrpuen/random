# BÁO CÁO BÀN GIAO MODE MÁY GẮP THÚ (CLAW MACHINE) — PHASE 3f (AGENT `claw`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3f

Theo chỉ đạo tại `docs/phases/3f-claw.md`, hợp đồng dùng chung `docs/handoff/CONTRACTS.md` và phân vùng sở hữu `docs/handoff/OWNERSHIP.md`, Agent `claw` đã hoàn tất 100% các mục tiêu kỹ thuật được giao trong Phase 3f:

- **Vùng sở hữu duy nhất**:
  - `src/modes/claw/index.ts`
  - `src/modes/claw/claw-actor.ts`
  - `src/modes/claw/state-machine.ts`
  - `src/modes/claw/gags.ts`
  - `src/modes/claw/enclosure.ts`
  - `test/claw.test.ts`
  - `docs/handoff/claw.md`
- **Kết quả nghiệm thu kỹ thuật**:
  - `npx vitest run test/claw.test.ts` $\longrightarrow$ **25/25 tests PASS 100%** (bao gồm 7 bài kiểm thử chuyên sâu mới của Phase 3f và bài kiểm thử 30 lượt liên tục).
  - `npx tsc --noEmit` $\longrightarrow$ **0 lỗi TypeScript** trong toàn bộ các tệp tin thuộc vùng sở hữu `claw`.
  - Tuân thủ nghiêm ngặt ranh giới sở hữu: **TUYỆT ĐỐI KHÔNG** chỉnh sửa bất kỳ tệp tin nào ngoài vùng sở hữu, **KHÔNG** chạy `git checkout` / `git switch`.

---

## 2. CHI TIẾT CÁC CẢI TIẾN KỸ THUẬT THEO YÊU CẦU PHASE 3f

### 2.1. Điều Chỉnh Tốc Độ Theo Cấu Hình `clawSpeed`
1. **Đọc cấu hình linh hoạt**:
   - Tự động đọc giá trị `config.clawSpeed` từ `ctx.config` với fallback về `store.getState()?.config?.clawSpeed`:
     - `'cham'`: Hệ số tốc độ **$0.6\times$** (Mặc định).
     - `'vua'`: Hệ số tốc độ **$0.85\times$**.
     - `'nhanh'`: Hệ số tốc độ **$1.1\times$**.
   - Cung cấp tiện ích `getClawSpeedFactor(setting)` và từ điển `CLAW_SPEED_FACTORS`.
2. **Kéo giãn thời lượng giữ nhịp kịch tính (Suspense)**:
   - Toàn bộ thời lượng các bước di chuyển, quét ngắm, xòe càng đón đầu, thả càng, kẹp giữ, kéo bổng và vận chuyển về phễu đều được nhân với hệ số thời gian $\text{timeScale} = 1 / \text{speedFactor}$ (ví dụ: ở chế độ Chậm $0.6\times$, thời gian kéo dài $\approx 1.67\times$).
   - Giữ trọn vẹn cảm giác hồi hộp, gay cấn đặc trưng của máy gắp arcade:
     - Xe đẩy trượt chậm rãi rung lắc nhẹ con lắc quán tính (`addImpulse`).
     - Càng dừng lại trên đầu mục tiêu xòe hết cỡ $0.98$ rad tạo khoảnh khắc *"liệu có bấm nút thả không?!"*.
     - Lao xuống tăng tốc theo `easeInQuad`, kẹp sập chấu càng ôm chặt nạn nhân.
     - Vận tốc di chuyển tương ứng $S \times \text{baseVelocity}$ giúp nhịp điệu tự nhiên, không bị giật cục hay nhàm chán.

---

### 2.2. Dây Cáp & Nhịp Hoạt Ảnh Đồng Bộ SFX
1. **Dây cáp kim loại bám sát đầu càng mỗi frame**:
   - Dây cáp được vẽ lại mỗi frame từ ròng rọc xe đẩy `(carriageX, carriageY + 8)` tới khuyên móc cáp trên đỉnh đầu càng `(clawX + topOffset * sinθ, clawY - topOffset * cosθ)`.
   - Vị trí móc cáp tính toán chính xác theo góc con lắc `swingAngle` và kích thước phóng to `actorScaleMultiplier`. Dây cáp co giãn mượt mà ở mọi độ cao từ đỉnh màn hình xuống sát vỉa hè.
2. **Bảo vệ chống treo bước bằng `choreo.step(name, { maxMs, onTimeout })`**:
   - Từng đợt gắp (batch) được bọc kín bằng `choreo.step`:
     ```typescript
     const maxStepMs = Math.round((timeline.totalDuration * 1000 + 2000) / speedMultiplier);
     await choreo.step(stepName, {
       maxMs: maxStepMs,
       onTimeout: (sName) => {
         console.warn(`[clawMode] Bước "${sName}" vượt quá ngân sách, tiếp tục an toàn.`);
         timeline.stop();
       },
     }, async () => {
       await timeline.play(...);
     });
     ```
   - Đảm bảo nếu có sự cố rớt frame hoặc tween bị kẹt, hệ thống tự động giải phóng và kết thúc an toàn, không bao giờ làm treo ứng dụng.
3. **Âm thanh SFX khớp nhịp**:
   - Các điểm kích hoạt SFX (`claw_move`, `claw_drop`, `claw_grip`, `claw_miss`, `claw_win`, `result_pop`) gắn chặt vào các nhãn timeline tích lũy theo thời gian giãn tốc, phát ra đúng thời điểm càng chạm, kẹp và nhả.

---

### 2.3. Kích Thước Càng Thích Ứng `actorScale` & Khóa Pose `dangle`
1. **Co giãn kích thước càng theo `actorScale` (1.0 / 1.35 / 1.7)**:
   - Phương thức `claw.setActorScale(scale)` điều chỉnh:
     - `clawHeadContainer.scale.set(actorScaleMultiplier)`: 3 chấu càng kim loại, lõi piston trung tâm và ốc vít phóng to tương ứng với nhân vật lớn.
     - `victimOffsetY = 52 * actorScaleMultiplier`: Điểm kẹp sau gáy/lưng vừa vặn với cổ áo nhân vật phóng to.
     - Khối xe đẩy trên ray và độ rộng chùm tia sáng rọi xuống (`lightRayG`) mở rộng cân đối.
2. **Khóa tư thế Pose `dangle` (`lock: true`)**:
   - Khi càng kẹp trúng nhân vật chính hoặc NPC:
     ```typescript
     victim.setPose?.('dangle', { lock: true });
     ```
   - Nhờ cờ `lock: true`, vòng lặp đi bộ (`walk cycle`) hay thuật toán né tránh của đám đông **TUYỆT ĐỐI KHÔNG THỂ** ghi đè tư thế trong suốt quá trình nhấc bổng và vận chuyển trên không.
   - Khi thả vào miệng phễu giải thưởng (`release`), hàm `victim.unlockPose?.()` được kích hoạt để mở khóa tư thế, cho phép nhân vật chuyển sang trạng thái rơi hoặc tiếp đất bình thường.
3. **Hỗ trợ `abort(reason)` an toàn**:
   - Interface `PickMode.abort(reason)` được cài đặt hoàn chỉnh trên `clawMode`:
     - Ngắt ngay lập tức timeline đang chạy (`activeTimeline?.stop()`).
     - Thả và mở khóa mọi nạn nhân đang bị kẹp.
     - Hủy toàn bộ đối tượng đồ họa (`claws`, `enclosure`, `capsule`, `gagManager`).
     - Thu hồi toàn bộ câu thoại (`speech.clearByOwner('claw')`).
     - Trả camera về toàn cảnh (`camera.reset(0.2)`).
     - Khôi phục nguyên vẹn hiệu ứng nền (`backdrop.resetAllEffects()`) và đám đông (`actors.resetAll()`).

---

### 2.4. Khung Nhìn An Toàn `stage.bounds` & Điều Khiển Camera Focus
1. **Biên an toàn `stage.bounds`**:
   - Vị trí ngắm mục tiêu `aimTargetX`, vị trí xuất phát trên ray `initialX` và làn trả giải `chuteSlotX` đều được kẹp trong khoảng an toàn `[stage.bounds.xMin + 70, stage.bounds.xMax - 70]`.
   - Đảm bảo trên các tỷ lệ màn hình siêu rộng (21:9, 32:9), laptop phổ thông (1366x768) hay điện thoại (390x844), càng gắp không bao giờ chạy lọt ra ngoài mép màn hình.
2. **Camera Focus**:
   - Khi càng gắp kẹp trúng người trúng giải (`cameraFocus !== false`), camera tự động tween zoom cận cảnh nhẹ $1.25\times$ vào nhóm mục tiêu để tăng cảm xúc hồi hộp.
   - Khi hoàn thành thả quà vào phễu hoặc trong khối `finally`, `camera.reset(0.4)` đưa khung nhìn mượt mà về toàn cảnh $1.0\times$.

---

### 2.5. Đồng Bộ Nét Vẽ 100% Qua StyleKit (`src/world/style/stylekit.ts`)
- Toàn bộ các Graphics trong `ClawActor`, `ArcadeEnclosure`, `PrizeCapsuleActor`, `ClawGagManager` được chuyển đổi sang gọi qua StyleKit:
  - Nét ngoài: `StyleKit.getOuterStrokeOptions(displayedHeight)`.
  - Nét trong: `StyleKit.getInnerStrokeOptions(displayedHeight)`.
  - Màu viền chuẩn: `#6B3A5B` (`0x6b3a5b`).
  - Đầu nét và khớp nối: Luôn bo tròn (`cap: 'round'`, `join: 'round'`).
  - Tuyệt đối không hardcode độ dày nét hay màu stroke tự do.

---

## 3. BẢNG KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Lệnh thực thi kiểm thử:
```bash
npx vitest run test/claw.test.ts
```

**Chi tiết 25 bài kiểm thử chạy thành công:**
```
 ✓ test/claw.test.ts (25 tests) 3677ms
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
   ✓ 19. Phase 3f: Tốc độ di chuyển và thời lượng hoạt cảnh thích ứng theo cấu hình clawSpeed (cham 0.6x mặc định, vua 0.85x, nhanh 1.1x)
   ✓ 20. Phase 3f: Kích thước càng gắp, độ mở và vị trí móc cáp thích ứng theo actorScale (1.0 / 1.35 / 1.7)
   ✓ 21. Phase 3f: Khóa tư thế Pose dangle khi kẹp nhấc lên (lock: true) và mở khóa an toàn khi thả ra
   ✓ 22. Phase 3f: Cơ chế bảo vệ từng bước hoạt cảnh choreo.step chống treo và tuân thủ ngân sách thời gian
   ✓ 23. Phase 3f: Chức năng dừng khẩn cấp clawMode.abort(reason) dọn dẹp sạch sẽ toàn bộ tài nguyên
   ✓ 24. Phase 3f: Đồng bộ chuẩn StyleKit cho toàn bộ nét vẽ viền mận #6B3A5B bo tròn
   ✓ 25. Phase 3f: Camera focus zoom nhẹ cận cảnh nhóm nạn nhân khi gắp trúng và tự động reset toàn cảnh

Test Files: 1 passed (1)
     Tests: 25 passed (25) (100% GREEN)
```

**Kiểm tra TypeScript (`npx tsc --noEmit`):**
- 0 lỗi trong `src/modes/claw/*` và `test/claw.test.ts`.

---

## 4. KẾT LUẬN & ĐỀ XUẤT CHO CÁC BƯỚC TIẾP THEO

- Agent `claw` đã hoàn thành xuất sắc mọi nhiệm vụ trong Phase 3f:
  1. Tốc độ gắp chậm lại rõ rệt theo `clawSpeed: 'cham'` ($0.6\times$) tạo cảm giác kịch tính, hồi hộp đặc trưng của máy gắp arcade.
  2. Dây cáp bám chặt đầu càng ở mọi cao độ, các bước bọc an toàn qua `choreo.step`.
  3. Kích thước càng thích ứng hoàn hảo với nhân vật lớn `actorScale` ($1.0$, $1.35$, $1.7$).
  4. Khóa cứng tư thế `dangle` khi kẹp nhấc lên, hai chân đung đưa không bị walk cycle hay né va chạm ghi đè.
  5. Đồng bộ $100\%$ nét vẽ bo tròn chuẩn StyleKit viền mận `#6B3A5B`.
  6. Tích hợp `abort(reason)` và điều khiển `camera.focus` / `camera.reset`.
- Sẵn sàng bàn giao cho Agent Review và Orchestrator để tích hợp Đợt 2 của Phase 3f.
