# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT HỢP NHẤT TOÀN DIỆN — TIẾN TRÌNH PHASE 4.H MASTER (SỬA DỨT ĐIỂM 8 LỖI HÌNH HỌA/GAMEPLAY SAU 4.G + TỐI ƯU HÓA HIỆU NĂNG PIXIJS V8)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4H_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4H.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4H.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 0: GIẢI ĐÁP CHIẾN LƯỢC — NÊN CHẠY FILE TỐI ƯU TRƯỚC HAY SỬA LỖI TRƯỚC?

### 1. Phân tích xung đột nếu chạy rời 2 file (File Sửa Lỗi vs. File Tối Ưu Cũ)

Qua kiểm toán trực tiếp từng dòng code của bản **Phase 4.G** hiện tại, **8 lỗi bạn vừa phát hiện qua ảnh chụp** và **các hạng mục trong file tối ưu trước đó** đang tác động trực tiếp lên **cùng 4 cụm file cốt lõi**:

| Cụm File Tác Động | Nội dung trong Bản Sửa 8 Lỗi Mới | Nội dung trong File Tối Ưu Cũ | Điều gì xảy ra nếu chạy riêng 2 file? |
| :--- | :--- | :--- | :--- |
| **`src/world/character-builder.ts` & `src/world/person-sprite.ts`** | • Sửa đứt lìa cơ thể (`torso`, `arms`, `hipY`, `legs`, `shadow`).<br>• Sửa lỗi miệng nhân vật nữ bị vạch ngang mặt do thiếu `.moveTo()` trước `.arc()`. | • Cũng sửa khoảng hở thân-chân (`4H-01`) nhưng giữ nguyên hàm `drawWideChibiHeadAndFace` cũ và vị trí tay cũ.<br>• Sửa lỗi thiếu `return;` cho thú Preset (`4H-02`). | **XUNG ĐỘT TRỰC TIẾP**: Nếu sửa trước rồi chạy file tối ưu cũ sau, Agent có nguy cơ chép đè code mẫu cũ làm mất bản vá miệng nữ hoặc lệch lại khớp vai/tay! |
| **`src/modes/claw/index.ts`** | • Thêm đầy đủ âm thanh WebAudio SFX (`ufo_arrive`, `claw_drop`, `claw_grip`, `claw_win`, `result_pop`) cho chế độ Máy Gắp Thú. | • Cũng chính là mục `4H-05` trong file tối ưu cũ (khôi phục SFX & dọn biến thừa cho `PortalClawActor`). | **TRÙNG LẶP 100%**: Không cần chạy 2 lần. |
| **`src/modes/aura-dog/index.ts`** | • Giảm tốc độ hút người vào giỏ của Cụ Chó (`singleCollectFlightMs` tăng từ `480ms` lên `920ms`, `collectStaggerMs` giãn ra nhịp nhàng). | • Đồng bộ hàm `expectedDurationMs()` theo công thức `computeAuraDogCollectTiming()`. | **PHỤ THUỘC THỨ TỰ**: Nếu chạy tối ưu cũ trước, thông số thời lượng vẫn là tốc độ nhanh (`480ms`). |
| **`src/modes/aura-dog/aura-dog-actor.ts`** | • Thiết kế lại **Bệ Mây Đứng Dưới Chân Cụ Chó** (`drawOrnateSwirlingCloud`) sang phong cách **Đài Vân Vũ Hoàng Gia 1 Đường Bao** (xóa sạch 12 nét vòng tròn đè lên nhau). | • Tối ưu `updateHover()` và tách phần tĩnh của Tráp Phong Ấn (`drawDemonHunterBackPack`). | **XUNG ĐỘT HÀM VẼ**: File tối ưu cũ vẫn giữ lời gọi `drawOrnateSwirlingCloud()` cũ bị chồng nét. |

### 2. Giải pháp Tốt Nhất cho bạn: **CHẠY DUY NHẤT BỘ FILE & PROMPT HỢP NHẤT NÀY (ALL-IN-ONE)**

* **Bạn KHÔNG CẦN chạy file tối ưu cũ nữa!**
* Tài liệu này đã **HỢP NHẤT 100%** cả **8 yêu cầu sửa lỗi hình họa/gameplay của bạn** (`4H-01` đến `4H-08`) VÀ **4 hạng mục tối ưu hiệu năng/dọn rò rỉ bộ nhớ quan trọng nhất từ bản kiểm toán** (`4H-09` đến `4H-12`) thành **1 lộ trình 12 hạng mục đồng nhất, 0 xung đột**.
* Bạn chỉ cần lưu file này vào `docs/phases/PHASE_4H_SPEC_AND_PROMPT.md` và dán **Lệnh Prompt ở Phần 1** bên dưới cho Coding Agent chạy **1 lần duy nhất** là hoàn tất trọn vẹn cả sửa lỗi lẫn tối ưu!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.H MASTER (SỬA DỨT ĐIỂM 8 LỖI HÌNH HỌA & GAMEPLAY SAU 4.G + 4 TỐI ƯU HIỆU NĂNG PIXIJS V8 & TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4H_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4H.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4H.md` với bảng 12 hạng mục (`4H-01` đến `4H-12`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4H_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4H.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4H_SPEC_AND_PROMPT.md` cho cả 12 hạng mục:**
>    * **`4H-01` (`src/world/character-builder.ts`, `src/world/person-sprite.ts` — Sửa dứt điểm lỗi Tỷ lệ người & Đứt lìa cơ thể nhân vật):**
>      + Khắc phục lỗi ở `4G-01` làm thân áo bị thu ngắn ở `y = -3.8`, váy/quần treo ở ngực `y = -5.5`, hai tay rơi xuống `y = -2` và hai chân bị bỏ quên ở `y = +18` tạo khoảng hở đứt lìa cơ thể!
>      + Thiết lập lại trục giải phẫu Chibi liền mạch từ đỉnh đầu đến gót chân (`footY = y + 48`):
>        - `headContainer` & `backHairContainer` đặt tại `(0, -26)` (`rx = 14.8, ry = 12.6`, đáy cằm tại `y = -13.4`).
>        - `neckGfx` (`zIndex = 55`) vẽ tại `roundRect(-3.2, -16.0, 6.4, 7.0, 2.0)` (`y = -16.0 .. -9.0`, nằm kẹp dưới cả `head` `z=70` và `torso` `z=62`).
>        - `torsoGfx` (`zIndex = 62`) vẽ tại `roundRect(-9.2, -12.0, 18.4, 26.0, 5.2)` (nối liền mạch từ cổ `y = -12.0` xuống hông `y = +14.0`).
>        - Hai cánh tay `leftArm` và `rightArm` gắn đúng khớp vai tại **`(-10.2, -10.0)`** và **`(10.2, -10.0)`** (cập nhật đồng bộ trong cả `buildCharacter()` và `PersonSprite.update()`).
>        - Đặt hằng số khớp hông **`HIP_Y = 14.0`**: Vẽ `pelvisBridge`, `drawSymmetricalFemaleSkirt`, `drawMultiColorPolkaDotBoxerShorts`, `drawFemaleInnerSafetyShorts` tại `HIP_Y = 14.0`.
>        - Đặt khớp đùi `leftLeg` và `rightLeg` tại **`(-5.0, 16.0)`** và **`(5.0, 16.0)`** (chiều dài chân + giày `31px` chạm đúng mặt đất `y = 47`, bóng đổ `shadow` tại `y = 47`), đồng thời cập nhật `this.built.leftLeg.y = 16; this.built.rightLeg.y = 16;` trong `PersonSprite.update()` và xóa bỏ 2 container thừa `leftPantLeg` / `rightPantLeg` để không vẽ đúp ống quần Nam!
>    * **`4H-02` (`src/world/character-builder.ts` — Sửa lỗi Miệng nhân vật Nữ bị đường gạch ngang dài cắt qua mặt):**
>      + Trong `drawWideChibiHeadAndFace()`, sau khi vẽ lông mi cho nhân vật Nữ tại `(8.8, -4.2)`, lệnh `headGfx.arc(0, 2.6, 2.2, ...)` được gọi mà **không có `.moveTo()` trước đó**, khiến PixiJS v8 tự động nối một đường thẳng chéo dài từ lông mi mắt phải `(8.8, -4.2)` cắt ngang qua má xuống miệng `(1.96, 3.6)`!
>      + Thay thế lệnh `.arc()` của miệng bằng `.moveTo(-2.2, 2.3).quadraticCurveTo(0, 4.6, 2.2, 2.3).stroke({ color: 0x6B3A5B, width: 2.0, cap: 'round' })` để miệng cười độc lập, sạch bóng đường gạch ngang mặt!
>    * **`4H-03` (`src/world/neu-backdrop.ts`, `src/world/scene.ts`, `src/world/scene/sidewalk-slots.ts` — Bổ sung thêm các Cây Anh Đào nở rộ khắp khuôn viên phố):**
>      + Thêm các cây anh đào (`createCherryBlossomTree`) vào khuôn viên: thêm 2 cây anh đào ở tiền sảnh Tòa A2 & Nhà Văn Hóa (`neu-backdrop.ts`), thêm 2 vị trí cây anh đào trên vỉa hè (`cherryTreeLeftInner`, `cherryTreeRightInner`) trong `buildNEUBackdropLayers()`, và gắn thêm 2 cành hoa anh đào rủ ở góc trên bên trái & góc trên bên phải màn hình (`createCherryBlossomBranch`) để khung cảnh mùa hoa anh đào NEU dày dặn, rực rỡ.
>    * **`4H-04` (`src/world/props.ts` — Sửa lỗi Layer bánh xe sau, xóa đường gạch chéo lỗi & khớp khít nửa trên/dưới của Xe Buýt `207 NEU`):**
>      + Trong `createBusProp()` (`src/world/props.ts` dòng 35454–35558):
>        1. **Xóa đường gạch chéo lỗi ở bánh sau**: Lệnh `bodyG.arc(-36 * scale, 16 * scale, 12 * scale, Math.PI, 0, false)` đang thiếu `.moveTo()` trước `.arc()`, tạo ra đường kẻ chéo từ tâm `(0, 0)` xuống vòm bánh sau! Hãy vẽ hốc bánh xe (`wheelWellG`) bằng `.moveTo(wx - 13 * scale, 16 * scale).arc(wx, 16 * scale, 13 * scale, Math.PI, 0, false).closePath().fill(0x562B46).stroke(inner)` cho cả bánh sau (`x = -36 * scale`) và bánh trước (`x = 36 * scale`).
>        2. **Đưa cả 2 bánh xe (`rearWheelG` và `frontWheelG`) lên Layer trước thân xe**: Cả bánh sau và bánh trước đều là bánh xe bên hông gần camera, bắt buộc đặt cả `rearWheelG` và `frontWheelG` ở Layer trên `body` (nằm đè lên hốc bánh xe `wheelWellG`) để thân xe màu xanh mint không cắt mất nửa trên của bánh xe sau!
>        3. **Khớp khít 100% nửa trên (`butter`) và nửa dưới (`mint`) của thân xe**: Thay vì vẽ 2 `roundRect` rời có bán kính bo góc đáy `12px` làm thắt eo hở mép ở hai đầu xe, hãy vẽ thân xe liền khối (`unified bus hull`): phần mui trên màu vàng bơ `#FFE082` có đáy phẳng tại `y = -11 * scale` nối thẳng đứng 100% với thành xe dưới màu xanh bạc hà `#98E4D6` tại đúng `x = ±66 * scale`, ngăn cách bởi một nẹp chỉ ngang hồng đào `#FF8FAB` viền mận `#6B3A5B` sắc nét!
>    * **`4H-05` (`src/modes/claw/index.ts` — Thêm đầy đủ hiệu ứng âm thanh WebAudio SFX cho Mode Máy Gắp Thú):**
>      + Trong `src/modes/claw/index.ts`, bổ sung đầy đủ các lời gọi `audio.play(...)`: phát `audio.play('ufo_arrive')` khi nứt cổng không gian (Phase 1); phát `audio.play('claw_drop')` khi từng càng gắp bắt đầu phóng xuống và `audio.play('claw_grip')` ngay khi ngàm kẹp trúng mục tiêu (Phase 2); phát `audio.play('claw_win')` khi thu người vào cổng không gian và `audio.play('result_pop')` khi hoàn tất (Phase 4).
>    * **`4H-06` (`src/modes/aura-dog/index.ts` — Giảm tốc độ hút người của Mode Cụ Chó cho chậm rãi, mượt mà hơn):**
>      + Trong `computeAuraDogCollectTiming()` (`src/modes/aura-dog/index.ts`), tăng thời gian bay của mỗi nhân vật từ Đệm Mây Hồng vào giỏ sau lưng Cụ Chó từ `480ms` lên **`920ms`** (`singleCollectFlightMs = Math.round(920 * dramaFactor)`), và giãn khoảng cách lệch pha giữa 2 người liên tiếp lên **`collectStaggerMs = count <= 1 ? 0 : Math.round(Math.max(220, Math.min(380, Math.round(1650 / (count - 1)))) * dramaFactor)`**, đồng thời thêm `280ms` dừng ngắm trên Đệm Mây Hồng trước khi hút vào giỏ và cập nhật `expectedDurationMs` đồng bộ.
>    * **`4H-07` (`src/world/props.ts` — Thiết kế lại Đám Mây trên bầu trời `createCloud` chuẩn đẹp, không chồng nét):**
>      + Trong `createCloud()` (`src/world/props.ts`), xóa bỏ việc gọi `.circle().stroke()` 3 lần rời nhau làm lộ các vòng tròn cắt nhau bên trong đám mây. Vẽ đám mây bằng **1 đường bao Silhouette liền mạch duy nhất (`moveTo` + `bezierCurveTo` + `closePath()`)** tạo 3 múi mây phồng mềm mại và đáy phẳng bo tròn màu kem sáng `#FFF7F2`, bên dưới có lớp bóng chân mây màu hồng sương mai `#FFE5EC` không viền và 1 nét lúm mây cong nhẹ tinh tế.
>    * **`4H-08` (`src/modes/aura-dog/aura-dog-actor.ts` — Thiết kế lại Bệ Mây Đứng Dưới Chân Cụ Chó `drawOrnateSwirlingCloud` đẳng cấp, xóa sạch các nét đè chồng rối mắt):**
>      + Trong `drawOrnateSwirlingCloud()` (`src/modes/aura-dog/aura-dog-actor.ts`), xóa bỏ việc nối chuỗi `.circle().circle().ellipse().stroke()` tạo ra 12 vòng tròn đè chồng chéo lên nhau dưới chân Cụ Chó!
>      + Thiết kế lại thành **Đài Vân Vũ Hoàng Gia (`ImperialCelestialCloudThrone`)**:
>        1. **Đĩa Pháp Trận Ánh Kim Dưới Đáy**: Elip hào quang vàng bơ `#FFE082` (`alpha = 0.28`) và vòng nguyệt quế mảnh điểm 4 hạt kim cương phát sáng ở 4 góc.
>        2. **Đệm Mây Hồng Đào Lớp Dưới (`#FFC2D1`)**: Vẽ bằng 1 đường cong Bézier liền mạch tạo độ dày khối 3D.
>        3. **Thân Đài Mây Trắng Kem Chính (`#FFF7F2`) — 1 Đường Bao Duy Nhất (Zero Overlapping Lines)**: Dùng `moveTo` và `bezierCurveTo` vẽ 5 múi mây đối xứng uy nghi trong 1 path khép kín duy nhất (bên trong trắng trong trẻo 100%, không có bất kỳ vòng tròn cắt nhau nào!).
>        4. **Hoa Văn Điểm Nhấn Đẳng Cấp**: Chính giữa đài mây gắn **1 Ấn Ngọc Hoa Sen Vàng (`#FFE082` viền `#F72585`)**, hai bên tả hữu là **2 đường vân mây cuốn thư đối xứng thanh thoát** không chạm vào đường bao ngoài.
>    * **`4H-09` (`src/world/person-sprite.ts` — Thêm `return;` bị thiếu trong nhánh Creature khi bị bắt & sửa `actorScale` trong `pelican/index.ts`):**
>      + Thêm `return;` ở cuối khối `if (this.isCaptured || this.isControlledByMode || this.isControlled)` trong nhánh `if (this.built.creature)` của `PersonSprite.update()` để thú Preset không bị reset về dáng đi bộ khi đang bị bắt. Đổi `sprite.root.scale.set(stage.actorScale, ...)` về `sprite.root.scale.set(1, 1)` trong `src/modes/pelican/index.ts`.
>    * **`4H-10` (`src/modes/pelican/pelican-actor.ts`, `src/modes/aura-dog/aura-dog-actor.ts` — Tối ưu GPU/CPU PixiJS v8 Zero-Rebuild & Object Pooling):**
>      + Trong `PelicanActor`: Tái sử dụng pool `Graphics` và 1 `Text` duy nhất trong `renderVictimsInPouch()` (xóa lỗi rò rỉ VRAM do `removeChildren()` + `new Text()` mỗi frame), và chỉ vẽ hình học 2 cánh Bồ Nông 1 lần duy nhất (`initWingsGraphics()`).
>      + Trong `AuraDogActor`: Tách riêng phần tĩnh của Tráp Phong Ấn (`sackStaticG`) và phần lá bùa động (`sackDynamicG`) để không phải vẽ lại tráp gỗ mỗi frame.
>    * **`4H-11` (`src/audio/sound-effects.ts`, `src/audio/api.ts`, `src/modes/ufo/index.ts` — Tối ưu Zero-Allocation `getAudioContext()`, kết nối Continuous `ufo_beam_loop` & bỏ gọi đúp `triggerGagsForSprites`):**
>      + Cache `proxiedCtx` và `boundCtxMethods` 1 lần duy nhất trong `SoundEffectsManager.getAudioContext()`. Kết nối `audio.loop('ufo_beam_loop')` với `soundEffects.startUfoBeamLoop()` / `stopUfoBeamLoop(0.25)`. Xóa lệnh gọi lặp lần 2 của `gagManager.triggerGagsForSprites` ở `beam_mid_wind_cue` trong `src/modes/ufo/index.ts`.
>    * **`4H-12` (`src/world/scene.ts`, `src/world/scene/backdrop/water-system.ts`, `src/ui/result-modal.ts`, `src/ui/overlay.ts`, `src/ui/list-modal.ts` — Tối ưu $O(1)$ va chạm bảng tên, Zero-Allocation `WaterSystem` & dọn sạch rò rỉ Listener/Timer):**
>      + Lưu `__baseWidth` và `__baseHeight` trong `buildHighContrastWinnerPill()` để `resolveWinnerPillCollisions()` đọc trong $O(1)$. Dùng `Float32Array` tái sử dụng trong `WaterSystem.renderWater()`. Dọn sạch `resizeDebounce` trong `ResultModal`, `fullscreenchange` trong `UIOverlay` và `handleOutside` trong `ListModal`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 12/12 hạng mục trong `docs/handoff/PROGRESS_PHASE_4H.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 8 LỖI TỪ ẢNH CHỤP MÀN HÌNH & SOURCE CODE PHASE 4.G

1. **Lỗi 1 — Tỷ lệ người sai lệch hoàn toàn, đầu-thân-tay-chân đứt lìa nhau (Ảnh 1 & Ảnh 2)**:
   * **Nguyên nhân trong `src/world/character-builder.ts` & `src/world/person-sprite.ts`**:
     * Ở `4G-01`, hàm `drawCleanChibiNeckAndTorso()` thu nhỏ `torsoGfx` thành `roundRect(-8.8, -15.8, 17.6, 12.0)` (tức thân áo chỉ dài `12px`, kết thúc ngay tại **`y = -3.8`** dưới cằm!), và đặt `hipY = -5.5` khiến váy Nữ (`femaleSkirt`), quần đùi (`underwear`) và đũng quần (`pelvisBridge`) bị vẽ chồng lên ngay sát cổ!
     * Trong khi đó, hai cánh tay (`leftArm`, `rightArm`) lại đặt ở `y = -2` (thấp hơn cả đáy áo!), còn hai chân (`leftLeg`, `rightLeg`) bị bỏ quên ở tọa độ cũ **`y = +18`** (và trong `PersonSprite.update()` dòng 642 vẫn gán cứng `this.built.leftLeg.y = 18;`), tạo ra một **khoảng trống vô hình dài `19px` cắt đôi cơ thể nhân vật**, còn bóng đổ dưới đất (`shadow` tại `y = 48`) lại nằm cách gót chân (`y = 33`) tới `15px`!
2. **Lỗi 2 — Miệng của các nhân vật Nữ có một đường gạch ngang/chéo dài cắt qua mặt (Ảnh 1)**:
   * **Nguyên nhân trong `src/world/character-builder.ts` (dòng 635–646)**:
     * Trong `drawWideChibiHeadAndFace()`, đối với nhân vật Nữ (`if (isFemale)`), code vẽ lông mi phải kết thúc tại tọa độ `(8.8, -4.2)`:
       ```ts
       if (isFemale) {
         headGfx.moveTo(-7.5, -3.2).lineTo(-8.8, -4.2)
                .moveTo(7.5, -3.2).lineTo(8.8, -4.2)
                .stroke({ color: 0x562B46, width: 1.8, cap: 'round' });
       }
       // Ngay bên dưới gọi thẳng .arc() mà KHÔNG gọi .moveTo():
       headGfx.arc(0, 2.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI)
              .stroke({ color: 0x6B3A5B, width: 2.0, cap: 'round' });
       ```
     * Trong PixiJS v8, lệnh `.arc(cx, cy, r, startAngle, endAngle)` sẽ **nối thẳng từ điểm bút hiện tại `(8.8, -4.2)` tới điểm đầu của cung tròn `(1.96, 3.6)`**, tạo thành một vết sẹo gạch chéo dài từ đuôi mắt phải xuống miệng trên tất cả nhân vật Nữ!
3. **Lỗi 3 — Thiếu cây anh đào trong cảnh (Ảnh 1)**:
   * Hiện tại cả con phố dài `1920px` chỉ có 3 cây anh đào ở vỉa hè. Cần bổ sung thêm các cây anh đào nở rộ ở khu vực tiền sảnh Tòa nhà A2 / Hội trường A, thêm cây trên vỉa hè và các nhánh hoa anh đào vươn ra ở góc trên khung hình.
4. **Lỗi 4 — Xe buýt `207 NEU` bị lỗi layer bánh xe sau, có vạch chéo cắt ngang thân xe & nửa trên/dưới ghép chưa khớp (Ảnh 3 `image_a1f200.png`)**:
   * **Nguyên nhân trong `src/world/props.ts` (dòng 695–795)**:
     * Lệnh `bodyG.arc(-36 * scale, 16 * scale, 12 * scale, Math.PI, 0, false)` được gọi ngay sau `bodyG.clear()` mà không có `.moveTo(-48 * scale, 16 * scale)`, khiến PixiJS vẽ một đường thẳng chéo từ gốc `(0, 0)` xuyên qua thân xe màu xanh xuống mép trái vòm bánh xe sau!
     * `rearWheelG` (bánh sau) đang được xếp vào `wheelsBack` (Layer 1 — nằm **sau** `body` Layer 2), nên bị thân xe màu xanh đè lấp mất nửa trên, trong khi `frontWheelG` (bánh trước) lại ở Layer 5 (nằm **trước** `body`)!
     * Phần mui xe màu vàng (`roundRect(-66, -38, 132, 26, 12)`) có góc bo đáy `radius = 12px` quá lớn, khiến hai bên hông ở cao độ `y = -24..-12` bị thắt lõm vào trong trước khi chạm tới thân dưới màu xanh (`roundRect(-66, -14, 132, 30, 6)`), làm 2 nửa trên/dưới bị lệch khớp ở 2 đầu xe.
5. **Lỗi 5 — Chế độ Máy Gắp Thú (`claw`) bị mất hoàn toàn SFX**:
   * Trong `src/modes/claw/index.ts`, nhánh chạy `PortalClawActor` hiện không có bất kỳ lời gọi `audio.play(...)` nào.
6. **Lỗi 6 — Chế độ Cụ Chó (`aura-dog`) hút người vào giỏ quá nhanh**:
   * Ở `4G-08`, `singleCollectFlightMs` bị ép xuống `480ms` và `collectStaggerMs <= 150ms`, khiến các nhân vật vừa nâng lên Đệm Mây Hồng đã vèo một cái biến mất vào giỏ trong chưa đầy nửa giây.
7. **Lỗi 7 — Đám mây trên bầu trời (`createCloud`) nhìn chưa chuẩn (Ảnh 1)**:
   * Trong `src/world/props.ts` (dòng 377–391), `createCloud()` vẽ 3 lệnh `.circle(...).fill().stroke()` rời nhau làm lộ nguyên 3 vòng tròn viền tím cắt chồng lên nhau bên trong ruột đám mây, cộng thêm một gạch ngang cứng đờ ở đáy.
8. **Lỗi 8 — Bệ mây đứng dưới chân Cụ Chó (`drawOrnateSwirlingCloud`) bị quá nhiều nét đè chồng lên nhau (Ảnh 2 `image_a1ea5a.jpg`)**:
   * Trong `src/modes/aura-dog/aura-dog-actor.ts` (dòng 77–99), `drawOrnateSwirlingCloud()` nối chuỗi 4 hình tròn `.circle()` + 2 hình `.ellipse()` rồi gọi `.stroke()` chung, khiến PixiJS vẽ viền toàn bộ 6 hình tròn/elip đè chồng chằng chịt lên nhau cùng 6 cung xoắn ốc, tạo thành 12 đường line rối mắt ngay dưới chân Cụ Chó!

---

## PHẦN 3: CODE MẪU SỬA LỖI CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4H-01` & `4H-02`: Sửa Tỷ Lệ Giải Phẫu Chibi Liền Mạch & Xóa Đường Gạch Ngang Miệng Nữ (`src/world/character-builder.ts` & `src/world/person-sprite.ts`)

Thiết kế lại hệ tọa độ chuẩn (giữ nguyên mặt phẳng chân chạm đất tại `y = +47..48` để tương thích 100% với `getFootY() = this.y + 48`):
* **Đầu (`headContainer` & `backHairContainer`)**: Đặt tại `(0, -26)` (`rx = 14.8, ry = 12.6` $\rightarrow$ đỉnh đầu ở `y = -38.6`, đáy cằm ở `y = -13.4`).
* **Cổ (`neckGfx`, `zIndex = 55`)**: Từ `y = -16.0` đến `y = -9.0` (`width = 6.4px`), nằm kẹp dưới `head` (`z=70`) và `torso` (`z=62`).
* **Thân Áo (`torsoGfx`, `zIndex = 62`)**: Từ `y = -12.0` đến `y = +14.0` (`width = 18.4px`, `height = 26.0px`, bo góc `5.2px`).
* **Hai Tay (`leftArm`, `rightArm`)**: Khớp vai đặt tại `(-10.2, -10.0)` và `(10.2, -10.0)` (ngay sát mép vai trên của `torso`, dài `19px`).
* **Khớp Hông (`HIP_Y = 14.0`)**: Cạp quần/váy/quần đùi đều đặt tại `HIP_Y = 14.0` (`y = +11.5 .. +23.5`), nối kín với đáy áo `torso` (`y = +14.0`).
* **Hai Chân (`leftLeg`, `rightLeg`)**: Khớp đùi đặt tại `(-5.0, 16.0)` và `(5.0, 16.0)`, dài `31px` chạm đúng mặt đất `y = +47.0` (bóng đổ `shadow` đặt tại `y = 47.0`).

```typescript
// 1. Trong src/world/character-builder.ts:
export const HIP_Y = 14.0;
export const LEG_Y = 16.0;
export const ARM_Y = -10.0;
export const HEAD_Y = -26.0;

export function drawCleanChibiNeckAndTorso(
  neckGfx: Graphics,
  torsoGfx: Graphics,
  skinColor: number,
  shirtColor: number
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.4, join: 'round' as const, cap: 'round' as const };

  // A. CỔ (zIndex = 55 — Nằm DƯỚI cả head z=70 và torso z=62):
  neckGfx.clear();
  neckGfx
    .roundRect(-3.2, -16.0, 6.4, 7.0, 2.0)
    .fill({ color: skinColor })
    .stroke(strokeOpts);
  neckGfx.zIndex = 55;

  // B. THÂN ÁO (zIndex = 62 — Nối liền mạch từ cổ y = -12.0 xuống khớp hông y = +14.0):
  torsoGfx.clear();
  torsoGfx
    .roundRect(-9.2, -12.0, 18.4, 26.0, 5.2)
    .fill({ color: shirtColor })
    .stroke(strokeOpts);
  torsoGfx.zIndex = 62;
}

export function drawWideChibiHeadAndFace(
  headGfx: Graphics,
  skinColor: number,
  isFemale: boolean
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  headGfx.clear();

  // Hai tai nhỏ xinh ở rìa ngoài x = ±14.6, y = +0.5:
  headGfx
    .circle(-14.6, 0.5, 3.1)
    .circle(14.6, 0.5, 3.1)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Khuôn mặt bầu rộng cân đối (rx = 14.8, ry = 12.6):
  headGfx
    .ellipse(0, 0, 14.8, 12.6)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Hai má hồng đào (#FF8FAB) bầu bĩnh:
  headGfx
    .ellipse(-8.8, 2.2, 3.2, 1.8)
    .ellipse(8.8, 2.2, 3.2, 1.8)
    .fill({ color: 0xFF8FAB, alpha: 0.65 });

  // Đôi mắt Chibi to tròn long lanh:
  headGfx
    .ellipse(-5.2, -1.4, 2.2, 2.5)
    .ellipse(5.2, -1.4, 2.2, 2.5)
    .fill({ color: 0x562B46 });

  // Chấm sáng trắng (Eye Catchlight):
  headGfx
    .circle(-5.8, -2.3, 0.9)
    .circle(4.6, -2.3, 0.9)
    .fill({ color: 0xFFF7F2 });

  // Lông mi nhỏ bên ngoài cho nhân vật Nữ:
  if (isFemale) {
    headGfx
      .moveTo(-7.2, -3.0).lineTo(-8.5, -4.0)
      .moveTo(7.2, -3.0).lineTo(8.5, -4.0)
      .stroke({ color: 0x562B46, width: 1.8, cap: 'round' });
  }

  // [4H-02 FIX]: BẮT BUỘC dùng .moveTo() + .quadraticCurveTo() để KHÔNG bị nối nét gạch chéo từ lông mi xuống miệng!
  headGfx
    .moveTo(-2.2, 2.3)
    .quadraticCurveTo(0, 4.6, 2.2, 2.3)
    .stroke({ color: 0x6B3A5B, width: 2.0, cap: 'round' });
}

// Trong buildSymmetricalLeg() (src/world/character-builder.ts):
export function buildSymmetricalLeg(
  isMale: boolean,
  pantStyle: 'shorts' | 'pants' | 'skirt',
  skinColor: number,
  bottomColor: number,
  shoeColor: number
): { legContainer: Container; pantSleeveGfx: Graphics } {
  const legContainer = new Container();
  legContainer.pivot.set(0, 0);

  // Cẳng chân nối từ khớp đùi (0, 0) xuống cổ chân (y = 26):
  const limbGfx = new Graphics();
  limbGfx
    .roundRect(-3.6, 0, 7.2, 27.0, 3.5)
    .fill({ color: skinColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });

  // Giày chibi tròn ở đáy chân (y = 24.5 .. 30.5 -> chạm đất tại 16 + 30.5 = 46.5):
  limbGfx
    .roundRect(-4.5, 24.5, 9.0, 6.0, 2.8)
    .fill({ color: shoeColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
  legContainer.addChild(limbGfx);

  // Ống quần (pantSleeveGfx) gắn trực tiếp trên từng chân:
  const pantSleeveGfx = new Graphics();
  if (isMale || pantStyle !== 'skirt') {
    const sleeveHeight = pantStyle === 'pants' ? 23.5 : 12.5;
    pantSleeveGfx
      .roundRect(-4.3, -1.0, 8.6, sleeveHeight, 2.4)
      .fill({ color: bottomColor })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
  }
  legContainer.addChild(pantSleeveGfx);

  return { legContainer, pantSleeveGfx };
}
```

Trong `buildCharacter()` (`src/world/character-builder.ts`) và `PersonSprite.update()` (`src/world/person-sprite.ts`):
* Đặt `backHairContainer.position.set(0, HEAD_Y)` và `headContainer.position.set(0, HEAD_Y)` (`HEAD_Y = -26.0`).
* Đặt `leftLeg.position.set(-5.0, LEG_Y)` và `rightLeg.position.set(5.0, LEG_Y)` (`LEG_Y = 16.0`).
* Đặt `leftArm.position.set(-10.2, ARM_Y)` và `rightArm.position.set(10.2, ARM_Y)` (`ARM_Y = -10.0`).
* Truyền `HIP_Y = 14.0` vào `drawFemaleInnerSafetyShorts(underwearGraphics, HIP_Y)`, `drawMultiColorPolkaDotBoxerShorts(underwearGraphics, HIP_Y)` và `drawSymmetricalFemaleSkirt(bottomsGraphics, HIP_Y, config.bottomColor)`.
* Với quần thường (`pants`/`shorts`), vẽ `pelvisBridge` tại `roundRect(-6.8, HIP_Y - 3.0, 13.6, 6.5, 2.0)` và **XÓA BỎ 2 khối vẽ lặp `leftPantLeg` / `rightPantLeg`** ở dòng 709–745 của `character-builder.ts`.
* Trong `PersonSprite.update()` (`src/world/person-sprite.ts` dòng 642–653), thay `18` bằng `LEG_Y` (`16.0`) và thay `-2` của `leftArm.y`/`rightArm.y` bằng `ARM_Y` (`-10.0`).

---

### 3.2. Code mẫu `4H-03`: Thêm Cây Anh Đào & Cành Hoa Anh Đào Rủ (`src/world/neu-backdrop.ts` & `src/world/scene.ts`)

```typescript
// 1. Trong buildNEUBackdropLayers() (src/world/neu-backdrop.ts):
// Ngoài 3 cây hiện tại (cherryTreeLeft, cherryTreeMid, cherryTreeRight), thêm 2 cây anh đào trên vỉa hè:
const cherryTreeLeftInner = createCherryBlossomTree(1.05);
cherryTreeLeftInner.position.set(Math.round(width * 0.25), sidewalkTopY + 6);
propsLayer.addChild(cherryTreeLeftInner);

const cherryTreeRightInner = createCherryBlossomTree(1.08);
cherryTreeRightInner.position.set(Math.round(width * 0.72), sidewalkTopY + 6);
propsLayer.addChild(cherryTreeRightInner);

// Và trong createToaA2() Layer 6 (layerTrees):
// Thêm 1 cây anh đào nở rộ đứng bên sườn trái Tòa nhà A2:
const campusCherryTree = createCherryBlossomTree(0.92);
campusCherryTree.position.set(-w * 0.5 - 28 * s, 4 * s);
layerTrees.addChild(campusCherryTree);

// 2. Trong WorldScene.buildWorld() (src/world/scene.ts):
// Thêm 2 cành hoa anh đào rủ (createCherryBlossomBranch) ở góc trên trái & góc trên phải:
const branchLeft = createCherryBlossomBranch(false);
branchLeft.position.set(0, 18);
this.foregroundLayer.addChild(branchLeft);

const branchRight = createCherryBlossomBranch(true);
branchRight.position.set(width, 18);
this.foregroundLayer.addChild(branchRight);
```

---

### 3.3. Code mẫu `4H-04`: Sửa Xe Buýt `207 NEU` — Xóa Đường Chéo Lỗi, Đưa Bánh Xe Sau Lên Đúng Layer & Khớp Khít Thân Trên/Dưới (`src/world/props.ts`)

```typescript
// Trong src/world/props.ts — Thay thế hàm createBusProp(scale = 1):
export function createBusProp(scale = 1): Container {
  const c = new Container();
  const outer = StyleKit.getOuterStrokeOptions(130 * scale);
  const inner = StyleKit.getInnerStrokeOptions(130 * scale);

  // Layer 1: Bóng đổ mặt đất (groundShadow)
  const shadowG = new Graphics();
  shadowG
    .ellipse(0, 26 * scale, 68 * scale, 8 * scale)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
  c.addChild(shadowG);

  // Layer 2: Thân xe liền khối (Unified Bus Hull — Nửa trên vàng bơ #FFE082 & Nửa dưới xanh bạc hà #98E4D6 khớp khít 100%)
  const bodyG = new Graphics();

  // 2A. Khối thân dưới màu xanh bạc hà (#98E4D6) từ y = -11 đến y = +16 (rộng đúng 132*scale: từ -66 đến +66):
  bodyG
    .roundRect(-66 * scale, -13 * scale, 132 * scale, 29 * scale, 7 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // 2B. Khối mui trên màu vàng bơ (#FFE082) từ y = -38 đến y = -10:
  // Vẽ bo tròn vòm mui phía trên nhưng 2 cạnh bên thẳng đứng tại đúng x = ±66*scale nối khít với thân dưới!
  bodyG
    .moveTo(-66 * scale, -10 * scale)
    .lineTo(-66 * scale, -26 * scale)
    .quadraticCurveTo(-66 * scale, -38 * scale, -52 * scale, -38 * scale)
    .lineTo(52 * scale, -38 * scale)
    .quadraticCurveTo(66 * scale, -38 * scale, 66 * scale, -26 * scale)
    .lineTo(66 * scale, -10 * scale)
    .closePath()
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // 2C. Nẹp chỉ ngang phân tầng (Beltline Trim) chạy suốt từ -66 đến +66 che kín mối nối:
  bodyG
    .roundRect(-66.5 * scale, -12 * scale, 133 * scale, 4.2 * scale, 2 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(inner);

  // 2D. Hai hốc bánh xe tối màu (Wheel Wells) — BẮT BUỘC gọi .moveTo() trước .arc() để KHÔNG sinh đường gạch chéo!
  for (const wx of [-36 * scale, 36 * scale]) {
    bodyG
      .moveTo(wx - 13 * scale, 16 * scale)
      .arc(wx, 16 * scale, 13 * scale, Math.PI, 0, false)
      .closePath()
      .fill(WORLD_COLORS.textBody)
      .stroke(inner);
  }

  // Đèn pha vàng phía trước & đèn hậu đỏ phía sau:
  bodyG
    .circle(64 * scale, 5 * scale, 4.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  bodyG
    .roundRect(-67 * scale, 1 * scale, 3.5 * scale, 8 * scale, 1.5 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(inner);

  // Cản trước & cản sau:
  bodyG
    .roundRect(-69 * scale, 12 * scale, 6 * scale, 4.5 * scale, 2 * scale)
    .roundRect(63 * scale, 12 * scale, 6 * scale, 4.5 * scale, 2 * scale)
    .fill(WORLD_COLORS.strokePlum);

  c.addChild(bodyG);

  // Layer 3: Cửa sổ hành khách (windows)
  const windowsG = new Graphics();
  const winW = 22 * scale;
  const winH = 16 * scale;
  const winXList = [-52 * scale, -24 * scale, 4 * scale, 32 * scale];
  winXList.forEach((wx, idx) => {
    windowsG
      .roundRect(wx, -32 * scale, winW, winH, 4 * scale)
      .fill(0xe8f4f2)
      .stroke(inner);
    windowsG
      .moveTo(wx + 4 * scale, -29 * scale)
      .lineTo(wx + 9 * scale, -19 * scale)
      .stroke({ width: 1.5 * scale, color: 0xffffff, alpha: 0.7, cap: 'round' });

    if (idx === 1) {
      windowsG
        .circle(wx + 11 * scale, -22 * scale, 4.5 * scale)
        .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.45 });
      windowsG
        .roundRect(wx + 6 * scale, -18 * scale, 10 * scale, 2.5 * scale, 1 * scale)
        .fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
    }
  });
  c.addChild(windowsG);

  // Layer 4: Biển tuyến "207 NEU" trên nóc & Gương chiếu hậu
  const signContainer = new Container();
  const signG = new Graphics();
  signG
    .roundRect(10 * scale, -47 * scale, 42 * scale, 12 * scale, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(outer);
  signG
    .moveTo(64 * scale, -24 * scale)
    .lineTo(70 * scale, -24 * scale)
    .stroke(inner);
  signG
    .roundRect(69 * scale, -27 * scale, 3.5 * scale, 7 * scale, 1.5 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(inner);
  signContainer.addChild(signG);

  try {
    const routeText = new Text({
      text: '207 NEU',
      style: {
        fontFamily: "'Baloo 2', sans-serif",
        fontSize: Math.max(8, Math.round(7.5 * scale)),
        fontWeight: '800',
        fill: 0xffffff,
      },
    });
    routeText.anchor.set(0.5, 0.5);
    routeText.position.set(31 * scale, -41 * scale);
    signContainer.addChild(routeText);
  } catch {
    // fallback headless
  }
  c.addChild(signContainer);

  // Layer 5: CẢ 2 BÁNH XE TRƯỚC & SAU ĐỀU NẰM Ở LAYER TRƯỚC THÂN XE (Đè lên hốc bánh xe, không bị cắt!)
  const wheelsContainer = new Container();
  for (const wx of [-36 * scale, 36 * scale]) {
    const wheelG = new Graphics();
    wheelG
      .circle(wx, 16 * scale, 11 * scale)
      .fill(WORLD_COLORS.strokePlum)
      .stroke(outer);
    wheelG
      .circle(wx, 16 * scale, 5.5 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(inner);
    wheelG
      .circle(wx, 16 * scale, 2 * scale)
      .fill(WORLD_COLORS.strokePlum);
    wheelsContainer.addChild(wheelG);
  }
  c.addChild(wheelsContainer);

  return c;
}
```

---

### 3.4. Code mẫu `4H-05`: Thêm Đầy Đủ WebAudio SFX Cho Mode Máy Gắp Thú (`src/modes/claw/index.ts`)

```typescript
// Trong src/modes/claw/index.ts:
import { audio } from '../../audio/api';
import { captionsEnabled, getPanicLine } from '../../core/quips';

// 1. Khi bắt đầu Phase 1 (Mở Cổng Không Gian Đa Chiều - 1100ms):
audio.play('ufo_arrive');
actors.applyEffectToKind('person', 'panic', { intensity: 0.8 });
actors.applyEffectToKind('creature', 'panic', { intensity: 0.85 });
if (captionsEnabled(ctx.config)) {
  const bystander = allSprites.find((s) => !chosen.some((c) => c.id === s.id));
  if (bystander) {
    speech.say(bystander.id, getPanicLine('claw', ctx.config) || 'Cổng không gian nứt toạc trên đầu kìa!', {
      owner: 'claw',
      ttl: 2200,
    });
  }
}

// 2. Trong Phase 2 (Kéo tuần tự từng người một - Staggered Sequential Snatch & Lift):
// Thêm thuộc tính `dropSoundPlayed: false` khi tạo mỗi phần tử trong `portalSlots`:
// - Ngay khi càng bắt đầu phóng xuống (`slotElapsed >= 0 && !slot.dropSoundPlayed`):
if (!slot.dropSoundPlayed) {
  slot.dropSoundPlayed = true;
  audio.play('claw_drop');
}
// - Ngay khi càng kẹp trúng mục tiêu (`!slot.attached`):
if (!slot.attached) {
  slot.attached = true;
  audio.play('claw_grip');
  slot.actor.attachVictim(slot.victim);
  slot.victim.markCapturedByMode(true);
  slot.victim.setPose('dangle', { lock: true, force: true });
  slot.victim.root.scale.set(1, 1);
  stage.showWinnerNamePill(slot.victim);
  stage.syncWinnerNamePillPosition(slot.victim);
  stage.resolveWinnerPillCollisions();
}

// 3. Khi bắt đầu Phase 4 (Thu vào cổng không gian & khép cổng):
audio.play('claw_win');
// Và ngay khi kết thúc Phase 4:
audio.play('result_pop');
```

---

### 3.5. Code mẫu `4H-06`: Giảm Tốc Độ Hút Người Của Mode Cụ Chó Cho Nhịp Nhàng, Đẹp Mắt (`src/modes/aura-dog/index.ts`)

```typescript
// Trong src/modes/aura-dog/index.ts:
export function computeAuraDogCollectTiming(
  count: number,
  dramaFactor = 1.0
): {
  singleCollectFlightMs: number;
  collectStaggerMs: number;
  totalCollectPhaseMs: number;
} {
  // Tăng thời gian bay của mỗi nhân vật từ 480ms lên 920ms để nhìn rõ đường cong bay vào giỏ:
  const singleCollectFlightMs = Math.round(920 * dramaFactor);
  // Giãn khoảng cách giữa 2 người liên tiếp lên 220ms - 380ms:
  const collectStaggerMs =
    count <= 1
      ? 0
      : Math.round(Math.max(220, Math.min(380, Math.round(1650 / (count - 1)))) * dramaFactor);
  const totalCollectPhaseMs = singleCollectFlightMs + (count - 1) * collectStaggerMs;
  return {
    singleCollectFlightMs,
    collectStaggerMs,
    totalCollectPhaseMs,
  };
}

// Đồng thời trong expectedDurationMs(n, config) (cuối file src/modes/aura-dog/index.ts):
expectedDurationMs(n: number, config?: any): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.75;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const dur1Ms = Math.round((count <= 2 ? 1300 : 950) * dramaFactor);
  const dur2Ms = Math.round((count === 1 ? 1350 : 1150) * dramaFactor);
  const { totalCollectPhaseMs } = computeAuraDogCollectTiming(count, dramaFactor);
  const dur4Ms = Math.round(900 * dramaFactor);
  return dur1Ms + dur2Ms + totalCollectPhaseMs + dur4Ms;
}
```

---

### 3.6. Code mẫu `4H-07`: Thiết Kế Lại Đám Mây Bầu Trời `createCloud` Bằng 1 Đường Bao Liền Mạch (`src/world/props.ts`)

```typescript
// Trong src/world/props.ts — Thay thế hàm createCloud(scale = 1):
export function createCloud(scale = 1): Graphics {
  const g = new Graphics();
  const s = scale;
  const outer = StyleKit.getOuterStrokeOptions(110 * s);

  // 1. Lớp bóng mềm dưới đáy đám mây màu hồng phấn (#FFE5EC, không viền):
  g.moveTo(-34 * s, 9 * s)
    .bezierCurveTo(-20 * s, 15 * s, 24 * s, 15 * s, 40 * s, 9 * s)
    .bezierCurveTo(28 * s, 4 * s, -22 * s, 4 * s, -34 * s, 9 * s)
    .closePath()
    .fill({ color: 0xFFE5EC, alpha: 0.85 });

  // 2. Thân đám mây kẹo bông 3 múi phồng — VẼ BẰNG 1 ĐƯỜNG BAO DUY NHẤT (0 vòng tròn cắt nhau bên trong!):
  g.moveTo(-34 * s, 8 * s)
    // Múi mây bên trái:
    .bezierCurveTo(-46 * s, 8 * s, -48 * s, -12 * s, -28 * s, -13 * s)
    // Múi mây đỉnh giữa (cao và tròn trịa nhất):
    .bezierCurveTo(-24 * s, -32 * s, 12 * s, -32 * s, 18 * s, -14 * s)
    // Múi mây bên phải:
    .bezierCurveTo(38 * s, -16 * s, 48 * s, 8 * s, 34 * s, 8 * s)
    // Đáy đám mây bo phẳng êm ái:
    .bezierCurveTo(14 * s, 12 * s, -14 * s, 12 * s, -34 * s, 8 * s)
    .closePath()
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // 3. Điểm nhấn lúm mây cong nhẹ bên trong (1 nét cong nhỏ thanh thoát tạo chiều sâu):
  g.moveTo(-18 * s, -6 * s)
    .quadraticCurveTo(-8 * s, -13 * s, 2 * s, -6 * s)
    .stroke({
      width: Math.max(1.5, 2.0 * s),
      color: WORLD_COLORS.accentPink,
      alpha: 0.65,
      cap: 'round',
    });

  return g;
}
```

---

### 3.7. Code mẫu `4H-08`: Thiết Kế Lại Bệ Mây Đứng Dưới Chân Cụ Chó (`drawOrnateSwirlingCloud`) Đẳng Cấp, Không Chồng Nét (`src/modes/aura-dog/aura-dog-actor.ts`)

```typescript
// Trong src/modes/aura-dog/aura-dog-actor.ts — Thay thế hàm drawOrnateSwirlingCloud:
/**
 * 4H-08: Đài Vân Vũ Hoàng Gia (Imperial Celestial Cloud Throne) dưới chân Cụ Chó
 * - Vẽ bằng 1 đường bao Silhouette liền mạch duy nhất (0 vòng tròn đè chồng lên nhau!)
 * - Kết hợp Đĩa Pháp Trận Ánh Kim (#FFE082), Đệm Mây Hồng Đào (#FFC2D1) và Ấn Ngọc Hoa Sen ở tâm
 */
export function drawOrnateSwirlingCloud(gfx: Graphics, elapsed: number, baseY: number = 38): void {
  const breath = Math.sin(elapsed * 3.2) * 2.5;
  const cy = baseY + breath * 0.45;
  const strokeMain = { color: 0x6B3A5B, width: 2.8, join: 'round' as const, cap: 'round' as const };

  // 1. Đĩa Pháp Trận Ánh Kim (Golden Celestial Halo Disk) tỏa sáng dưới đáy mây (không chồng nét):
  const pulse = 1 + Math.sin(elapsed * 4) * 0.04;
  gfx.ellipse(0, cy + 12, 72 * pulse, 16 * pulse)
    .fill({ color: 0xFFE082, alpha: 0.26 });
  gfx.ellipse(0, cy + 11, 64 * pulse, 13 * pulse)
    .stroke({ color: 0xFFE082, width: 2.0, alpha: 0.85 });

  // 2. Lớp đệm mây hồng đào (#FFC2D1) đỡ phía dưới tạo khối dày 3D sang trọng:
  gfx.moveTo(-52, cy + 7)
    .bezierCurveTo(-62, cy + 15, -24, cy + 20, 0, cy + 18)
    .bezierCurveTo(24, cy + 20, 62, cy + 15, 52, cy + 7)
    .closePath()
    .fill({ color: 0xFFC2D1 })
    .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });

  // 3. Thân Đài Mây Trắng Kem Chính (#FFF7F2) — 1 ĐƯỜNG BAO SILHOUETTE DUY NHẤT (5 múi mây đối xứng, 0 nét cắt bên trong!):
  gfx.moveTo(-54, cy + 6)
    // Múi cánh mây ngoài cùng bên trái:
    .bezierCurveTo(-68, cy + 4, -66, cy - 12, -46, cy - 11)
    // Múi mây tả hộ vệ:
    .bezierCurveTo(-44, cy - 24, -22, cy - 25, -16, cy - 15)
    // Múi mây trung tâm đỡ chân Cụ Chó:
    .bezierCurveTo(-10, cy - 28, 10, cy - 28, 16, cy - 15)
    // Múi mây hữu hộ vệ:
    .bezierCurveTo(22, cy - 25, 44, cy - 24, 46, cy - 11)
    // Múi cánh mây ngoài cùng bên phải:
    .bezierCurveTo(66, cy - 12, 68, cy + 4, 54, cy + 6)
    // Đáy mây uốn lượn 3 nhịp mềm mại khép kín:
    .bezierCurveTo(36, cy + 14, 16, cy + 12, 0, cy + 14)
    .bezierCurveTo(-16, cy + 12, -36, cy + 14, -54, cy + 6)
    .closePath()
    .fill({ color: 0xFFF7F2 })
    .stroke(strokeMain);

  // 4. Hai đường vân mây cuốn thư ( Imperial Cloud Volutes ) đối xứng 2 bên, tách biệt hoàn toàn không đè nhau:
  gfx.moveTo(-42, cy + 2)
    .bezierCurveTo(-34, cy + 6, -24, cy + 2, -26, cy - 5)
    .quadraticCurveTo(-28, cy - 9, -33, cy - 6)
    .stroke({ color: 0xFF8FAB, width: 2.4, cap: 'round' });

  gfx.moveTo(42, cy + 2)
    .bezierCurveTo(34, cy + 6, 24, cy + 2, 26, cy - 5)
    .quadraticCurveTo(28, cy - 9, 33, cy - 6)
    .stroke({ color: 0xFF8FAB, width: 2.4, cap: 'round' });

  // 5. Ấn Ngọc Hoa Sen Vàng (Golden Lotus Crest Gem) chính giữa mặt trước đài mây tạo điểm nhấn đẳng cấp:
  gfx.moveTo(0, cy - 9)
    .lineTo(6.5, cy - 1)
    .lineTo(0, cy + 7)
    .lineTo(-6.5, cy - 1)
    .closePath()
    .fill({ color: 0xFFE082 })
    .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
  gfx.circle(0, cy - 1, 2.2).fill({ color: 0xF72585 });
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4H.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.H MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4H.md` | Đặc tả gốc: `docs/phases/PHASE_4H_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4H-01** | Sửa dứt điểm Tỷ lệ người & Đứt lìa cơ thể Chibi: nối liền mạch `head` (`-26`), `neck` (`-16..-9`), `torso` (`-12..+14`), `arms` (`-10`), `HIP_Y` (`+14`), `legs` (`+16..+47`) & xóa ống quần vẽ đúp | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `character-builder.ts`, `person-sprite.ts` | Cơ thể Chibi cân đối liền mạch 100%, 0 còn khoảng hở bụng hay tay/chân rời |
| **4H-02** | Sửa lỗi miệng nhân vật Nữ bị đường gạch ngang/chéo dài cắt qua mặt (dùng `.moveTo()` + `.quadraticCurveTo()` thay cho `.arc()` không có `.moveTo()`) | `impeccable` | [ ] | `character-builder.ts` | 100% nhân vật Nữ mặt sạch đẹp, 0 còn đường gạch chéo qua má |
| **4H-03** | Bổ sung thêm các Cây Anh Đào nở rộ trên vỉa hè, khuôn viên Tòa A2 và 2 cành hoa anh đào rủ ở góc trên màn hình | `design-taste-frontend`, `impeccable` | [ ] | `neu-backdrop.ts`, `scene.ts` | Khung cảnh nhiều cây anh đào rực rỡ, hài hòa |
| **4H-04** | Sửa Xe Buýt `207 NEU`: xóa đường chéo lỗi ở bánh sau, đưa cả 2 bánh xe lên layer trước thân xe, và khớp khít 100% nửa trên (`butter`) với nửa dưới (`mint`) | `impeccable`, `emil-design-eng` | [ ] | `props.ts` | Bánh sau tròn nguyên vẹn không bị cắt, thân trên/dưới liền khối sắc nét |
| **4H-05** | Thêm đầy đủ âm thanh WebAudio SFX (`ufo_arrive`, `claw_drop`, `claw_grip`, `claw_win`, `result_pop`) cho Mode Máy Gắp Thú (`PortalClawActor`) | `animate`, `improve-animations` | [ ] | `modes/claw/index.ts` | Mode Máy Gắp phát đầy đủ âm thanh sống động ở từng pha |
| **4H-06** | Giảm tốc độ hút người của Mode Cụ Chó (`singleCollectFlightMs = 920ms`, `collectStaggerMs = 220..380ms`) & đồng bộ `expectedDurationMs` | `improve-animations`, `review-animations` | [ ] | `modes/aura-dog/index.ts` | Cụ Chó thu người vào giỏ nhịp nhàng, nhìn rõ đường bay từng người |
| **4H-07** | Thiết kế lại Đám Mây bầu trời (`createCloud`) bằng 1 đường bao Silhouette liền mạch duy nhất, xóa sạch các vòng tròn cắt nhau bên trong | `design-taste-frontend`, `impeccable` | [ ] | `props.ts` | Đám mây bầu trời bồng bềnh, trong trẻo, 0 có nét tròn chồng chéo |
| **4H-08** | Thiết kế lại Bệ Mây Đứng Dưới Chân Cụ Chó (`drawOrnateSwirlingCloud`) thành **Đài Vân Vũ Hoàng Gia** 1 đường bao + Ấn Ngọc Hoa Sen, xóa sạch 12 nét đè nhau | `design-taste-frontend`, `impeccable` | [ ] | `aura-dog-actor.ts` | Bệ mây dưới chân Cụ Chó sang trọng, đẳng cấp, 0 rối mắt |
| **4H-09** | Thêm `return;` bị thiếu trong nhánh `creature` khi `isCaptured = true` (`person-sprite.ts`) & sửa nhân đôi `actorScale` trong `pelican/index.ts` | `animate`, `review-animations` | [ ] | `person-sprite.ts`, `pelican/index.ts` | Thú Preset vùng vẫy chuẩn khi bị bắt; nhân vật không bị phình to |
| **4H-10** | Tối ưu GPU/CPU PixiJS v8: Object Pooling cho `PelicanActor.renderVictimsInPouch()`, vẽ tĩnh cánh Bồ Nông & tách phần tĩnh Tráp Phong Ấn Cụ Chó | `animation-performance` | [ ] | `pelican-actor.ts`, `aura-dog-actor.ts` | 0 rò rỉ VRAM mỗi frame, giảm >80% lệnh `.clear()` vẽ lại |
| **4H-11** | Cache `proxiedCtx` trong `SoundEffectsManager`, kết nối Continuous `ufo_beam_loop` & xóa lệnh gọi đúp `triggerGagsForSprites` trong `ufo/index.ts` | `animation-performance`, `improve-animations` | [ ] | `sound-effects.ts`, `audio/api.ts`, `ufo/index.ts` | Âm thanh mượt, 0 cấp phát Proxy thừa, không bắn đúp mũ bay |
| **4H-12** | Tối ưu $O(1)$ đọc kích thước bảng tên trong `resolveWinnerPillCollisions()`, `Float32Array` cho `WaterSystem` & dọn sạch rò rỉ Listener/Timer | `animation-performance`, `break-ui` | [ ] | `scene.ts`, `water-system.ts`, `result-modal.ts`, `overlay.ts`, `list-modal.ts` | `tsc`, `lint`, `build`, `vitest run` PASS 100% (PowerShell-safe) |
```
