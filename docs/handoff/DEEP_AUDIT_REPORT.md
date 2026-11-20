# Báo Cáo Kiểm Toán Lỗi Ngầm (Deep Audit Report) — "Ai Bị Hút?"

- **Phạm vi kiểm toán**: Toàn bộ mã nguồn trong `src/` (~120 file, ~48.000 LOC) và `index.html` (chỉ đọc, không chỉnh sửa mã nguồn).
- **Mục tiêu**: Phát hiện toàn bộ lỗi ngầm, trạng thái bị khóa chết, rò rỉ tài nguyên, xung đột CSS/Layer, lỗi cache/render Canvas và mã chết từ các phase chồng lấp lên nhau.
- **Quy ước mức độ**:
  - `P0` (**Nghiêm trọng**): Gây treo/khóa lượt chơi, crash runtime, rò rỉ tài nguyên liên tục, hỏng tính năng cốt lõi hoặc làm sai kết quả hiển thị.
  - `P1` (**Nên sửa sớm**): Lệch trạng thái, rò rỉ listener/GPU tích tụ, tụt hiệu năng nặng, phá giao diện theo mùa hoặc nuốt lỗi che giấu hỏng dữ liệu.
  - `P2` (**Dọn dẹp**): Lệch nhẹ ở biên, mã trùng lặp, code chết cần dọn gọn sau khi xử lý `P0`/`P1`.

## Bảng Tổng Hợp Số Lượng Lỗi

| Nhóm kiểm toán | P0 (Nghiêm trọng) | P1 (Nên sửa sớm) | P2 (Dọn dẹp) | Tổng |
| :--- | :---: | :---: | :---: | :---: |
| 1. State & Storage Desync | 3 | 8 | 1 | **12** |
| 2. Event Listener, RAF & Timer Leaks | 5 | 4 | 1 | **10** |
| 3. Mode Lifecycle & Crowd/NPC Locks | 5 | 4 | 1 | **10** |
| 4. CSS Specificity Wars & Hardcoded Colors | 1 | 2 | 1 | **4** |
| 5. Canvas Rendering & Cache Bugs | 3 | 3 | 1 | **7** |
| 6. Dead Code, Unreachable Branches & Silent Catches | 0 | 3 | 1 | **4** |
| **TỔNG CỘNG** | **17** | **24** | **6** | **47** |

---

## 1. State & Storage Desync

### `AUDIT-01` [P0] — Nhạc nền tự tải lên (`custom-*`) bị `sanitizeConfig()` từ chối và tắt ngang khi đồng bộ
1. **Vị trí**: `src/core/config.ts:262-265`, `src/audio/bgm-manager.ts:152-167`, `src/main.ts:106`, `src/ui/settings-modal.ts:1614-1615`.
2. **Lỗi bị chôn vùi**: `sanitizeConfig()` chỉ chấp nhận `bgmTrackId` nằm trong mảng tĩnh `BGM_TRACKS`. Mọi bài nhạc người dùng tải lên có ID dạng `custom-...` đều bị reset về `'edcptk'`. Ngay khi `settings-modal` gọi `store.updateConfig({ bgmTrackId })` hoặc đổi bất kỳ cài đặt nào khác, `main.ts:106` gọi `bgmManager.syncWithConfig(cfg)` và lập tức cắt nhạc tự tải để quay về bài mặc định.
3. **Cách sửa an toàn**: Cho phép mọi `bgmTrackId` có tiền tố `custom-` (hoặc tồn tại trong danh sách custom tracks) đi qua `sanitizeConfig()`, và giữ nguyên `bgmManager.setTrack()` khi track ID khớp bài đang phát.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-02` [P0] — Lỗi 3 alias `showTributeBanner` / `tributeBanner` / `oct20BannerOn` nuốt cập nhật + trùng DOM ID `check-tribute-banner`
1. **Vị trí**: `src/core/config.ts:184-194`, `src/core/store.ts:717-745, 1213`, `src/world/neu-backdrop.ts:80-82`, `src/world/scene/backdrop/debug-modal.ts:332, 533-537`, `src/ui/settings-modal.ts:492, 1394`.
2. **Lỗi bị chôn vùi**: `store.updateConfig({ showTributeBanner: true })` trộn `{ ...prevCfg, ...partial }`, giữ lại `prevCfg.tributeBanner: false` vốn có độ ưu tiên cao hơn trong `sanitizeConfig()` nên thay đổi bị nuốt hoàn toàn. Đồng thời `neu-backdrop.ts:80-82` bật `_toktCelebrationRef.visible = Boolean(active)` mà không kiểm tra `toktMode`, còn `debug-modal.ts` tạo trùng `id="check-tribute-banner"` với `settings-modal.ts` và gọi thẳng `scene` bỏ qua `store`.
3. **Cách sửa an toàn**: Quy về một khóa chuẩn duy nhất `tributeBanner`, ánh xạ alias từ `partial` trước khi merge vào `prevCfg`; đổi ID checkbox trong `debug-modal.ts` (ví dụ `debug-check-tribute-banner`) và cập nhật thông qua `store.updateConfig()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-03` [P0] — Khóa alias cũ trong `campusHierarchyState.a2Details` tự ghi đè 7 công tắc lớp Tòa A2 về `true`
1. **Vị trí**: `src/world/neu-backdrop.ts:161-213, 269-274, 314-330`.
2. **Lỗi bị chôn vùi**: `campusHierarchyState.a2Details` chứa song song cả khóa mới (`greenGlass`, `glassFacade`...) lẫn khóa cũ (`a2_glassBridge`, `a2_verticalFins`...) đều mặc định `true`. Khi tắt `'greenGlass'`, khóa cũ vẫn là `true` và được `syncCampusHierarchyVisibility()` duyệt qua sau cùng nên tự bật ngược lại `'greenGlass'` về `true`.
3. **Cách sửa an toàn**: Bỏ các khóa alias thừa khỏi object state gốc, chỉ ánh xạ alias ở đầu vào của hàm setter (`setCampusHierarchyNode` / `toggleA2Detail`) sang khóa canonical duy nhất trước khi lưu và đồng bộ.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-04` [P1] — Xung đột schema `savedLists` (Dict vs Array), phình `localStorage` 8x–24x, snapshot chỉ so `.length` & đổ base64 từ IndexedDB vào `localStorage`
1. **Vị trí**: `src/core/roster-storage.ts:179-183, 219-252, 339-341, 380-395`, `src/core/store.ts:200-206, 306-327, 409-433, 695-713`.
2. **Lỗi bị chôn vùi**: `saveRosterState()` ghi `savedLists` dạng Dictionary vào `ai_bi_hut_config_v1` rồi `saveConfig()` lập tức ghi đè lại bằng dạng Array; `roster-storage.ts:388` khôi phục `KEY_ACTIVE_PEOPLE_SNAPSHOT` chỉ bằng so sánh `.length` (dễ ghi đè nhầm khi sửa cùng sĩ số); `syncCurrentPersonsToActiveSavedList()` sửa `localStorage` nhưng không cập nhật RAM `state.lists`; `members` đè `persons`; `initAvatarsFromDB()` chỉ nạp danh sách đang chọn rồi đổ chuỗi base64 ảnh vào tất cả 5 key `localStorage` (mỗi lần `setIsRunning` cũng serialize lặp 8–24 bản copy, rất dễ vượt quota 5MB).
3. **Cách sửa an toàn**: Gộp về một module persistence duy nhất: tách riêng `config` và `lists`, loại bỏ ghi `savedLists` vào key config, tách bỏ base64 `customAvatar` trước khi `JSON.stringify` xuống `localStorage` (giữ ảnh trong IndexedDB), và không persist `localStorage` trong `setIsRunning()`.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-05` [P1] — Trạng thái mùa (`SeasonTheme`) chẻ 3 nơi + 5 key `localStorage` mồ côi/trùng lặp
1. **Vị trí**: `src/main.ts:71-73, 126-129`, `src/world/style/season-themes.ts:7-8, 173-224`, `src/world/scene.ts:594-638, 659, 951`, `src/ui/settings-modal.ts:180-205, 1295, 1400, 1427, 1451, 1702`, `src/ui/result-modal.ts:168-170`, `src/world/neu-backdrop.ts:1461-1472`, `src/core/store.ts:396-401, 427-429`.
2. **Lỗi bị chôn vùi**: `main.ts:71` dùng `getSavedSeason()` (luôn trả `'spring'` nên `state.config.seasonTheme` bị bỏ qua); `main.ts:126` chỉ gọi `applySeasonThemeToDOM()` mà không cập nhật `SeasonThemeManager.currentSeason` khiến lần `resize`/`buildWorld()` tiếp theo tự bật bầu trời/mặt trời/cây về mùa Xuân trong khi cánh hoa (`sakura-petals.ts:111`) đọc `store`. Ngoài ra `scene.ts:619-634` đọc thuộc tính không tồn tại `(neuController as any).backdropRegistry`; `neu-backdrop.ts:1461-1472` bỏ sót ghế đá/trạm xe buýt; `settings-modal.ts` ghi thêm 5 key rời rạc (`ai_bi_hut_neu_bg` chỉ ghi không đọc, `ai_bi_hut_space_direct_next` không có trong `store`/JSON backup, và 3 key thừa `actor_scale`/`tribute_banner`/`camera_focus`).
3. **Cách sửa an toàn**: Dùng `store.config.seasonTheme` làm nguồn chân lý duy nhất, cho `SeasonThemeManager` đồng bộ hai chiều qua `setSeasonTheme()`; đưa `spaceDirectNext` vào `AppConfig` và bỏ 4 key `localStorage` thừa còn lại.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-06` [P1] — `eliminatePersons()` phát `person:eliminated` bằng state cũ và phát `lists:updated` xóa/vẽ lại toàn bộ đám đông làm nhảy `seed`
1. **Vị trí**: `src/core/store.ts:658-661, 682-685, 820-831`, `src/main.ts:76-82, 97-100, 180-182`, `src/world/crowd.ts:582, 596-617`, `src/world/character-builder.ts:1839-1840, 1883-1884`.
2. **Lỗi bị chôn vùi**: `eliminatePersons()` phát `'person:eliminated'` ngay bên trong `.map()` trước khi `this.state` được cập nhật; ngay sau đó `updateActivePersons()` phát `'lists:updated'` làm `main.ts` gọi `repopulateCrowd()` xóa sạch toàn bộ 45 sprite sau mỗi lượt bốc. Vì `repopulateCrowd()` gán `seed` tăng dần theo chỉ số vòng lặp, tóc/trang phục của người sống sót bị đảo ngẫu nhiên mỗi lượt và không khớp chân dung `getPersonSeed()` trong `ResultModal`. `setPersonAvatar()` cũng gây `repopulateCrowd()` 2 lần liên tiếp.
3. **Cách sửa an toàn**: Phát `'person:eliminated'` sau khi cập nhật `this.state`; tách sự kiện `'persons:status-changed'` (chỉ gọi `crowd.syncEliminatedStatus()`) khỏi `'lists:updated'` (thêm/xóa/đổi danh sách); tính `seed` ổn định theo `getPersonSeed(person.id)` thay vì chỉ số vòng lặp.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-07` [P1] — `sanitizeConfig()` ghi `localStorage` như side-effect, ép âm lượng BGM người mới về `0.15` & lệch RAM `BGMManager`
1. **Vị trí**: `src/core/config.ts:244-261`, `src/core/store.ts:388-395, 725-736`, `src/ui/settings-modal.ts:1603`.
2. **Lỗi bị chôn vùi**: `sanitizeConfig()` tự kiểm tra và ghi cờ `bgmVol15Migrated_v4y` vào `localStorage`; khi người dùng mới chưa có cờ này chọn `0.35` hoặc `0.5`, hàm lập tức bẻ về `0.15` ngay cả khi người dùng chủ động kéo thanh trượt, đồng thời làm lệch giá trị RAM giữ bên trong `BGMManager`.
3. **Cách sửa an toàn**: Chuyển logic migration một lần duy nhất ra lúc khởi tạo `store` (khi đọc `localStorage` ban đầu), giữ `sanitizeConfig()` là hàm thuần (pure function) không đụng `localStorage`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-08` [P1] — Xuất/nhập JSON & `cowDialogue` làm rơi mất `presetId`, `customAvatar`, `avatarUrl`, `eliminated`, `members`, `cowDialogue.tokt` + IndexedDB ghi fire-and-forget
1. **Vị trí**: `src/core/store.ts:481-528, 614-636, 663-668, 767-796, 939-983, 1093-1125, 1156-1176`, `src/core/db.ts:185-198, 235-247`.
2. **Lỗi bị chôn vùi**: Các nhánh import/export JSON và `cloneList` chỉ copy một tập con trường của `Person` và bỏ rơi `presetId` (loài thú), `customAvatar`, `avatarUrl`, `eliminated` cũng như nhánh `cowDialogue.tokt`. Ở `db.ts`, `saveAvatar()`/`deleteAvatar()` cập nhật `memoryCache` nhưng không `await` `tx.oncomplete`, khiến đóng tab sớm làm mất dữ liệu ảnh.
3. **Cách sửa an toàn**: Chuẩn hóa một hàm `serializePerson`/`deserializePerson` dùng chung cho export, import và clone; trả về Promise hoàn tất trong `tx.oncomplete`/`tx.onerror` tại `db.ts`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-09` [P1] — Hai listener `config:updated` chồng chéo không guard (`scene.ts` vs `main.ts`) + `clawMode` bỏ qua `dramaLevel`/`clawSpeed` + Dropdown không cập nhật trạng thái `disabled`
1. **Vị trí**: `src/world/scene.ts:532-551`, `src/main.ts:101-160`, `src/modes/claw/index.ts:611-620, 745-757, 808-810`, `src/ui/overlay.ts:1287-1295`.
2. **Lỗi bị chôn vùi**: `scene.ts:546,549` sửa `fillerCount`/`actorScale` ngay giữa lượt bốc đang chạy (không kiểm tra `isRunning`); `main.ts:126` không so sánh `lastSeasonTheme` nên chỉ cần kéo thanh âm lượng cũng kích hoạt vẽ lại toàn bộ canvas theo mùa; `clawMode.run()` bỏ qua `dramaLevel` (lệch với `expectedDurationMs`) và `clawSpeed`; `overlay.ts:1287-1295` chỉ gọi `setValue()` mà không cập nhật lại thuộc tính `disabled` của các mode vừa bị bật/tắt trong `modeWeights`.
3. **Cách sửa an toàn**: Gộp xử lý `config:updated` về một nơi có diff theo từng trường (hoãn đổi `fillerCount`/`actorScale` tới sau lượt bốc); nối `dramaLevel`/`clawSpeed` vào thời lượng pha của `clawMode`; gọi `setOptions()` khi `modeWeights` đổi ở `UIOverlay`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-10` [P1] — Race resize giữa `WorldScene` (sync) và `StageManager` (debounce 50ms) + clamp cứng `1920x1080` + `checkSceneInvariants()` đột biến chỉ ở DEV + nhân đôi `actorScale`
1. **Vị trí**: `src/world/scene.ts:188-189, 260-261, 510-520, 813`, `src/world/stage.ts:132-135, 550-560, 697-705`, `src/world/person-sprite.ts:128, 162, 593-597, 1186, 1287`, `src/world/crowd.ts:670, 1144-1148`, `src/modes/tsunami/underwater.ts:981-982, 994`.
2. **Lỗi bị chôn vùi**: `WorldScene` nghe `window.resize` đồng bộ và gọi `buildWorld()` bằng `stage.visibleRect` cũ trước khi `StageManager` kịp chạy debounce 50ms. Nhiều điểm clamp tọa độ (winner pills, `resetAfterRoundCleanup`, `underwater.ts`) vẫn đóng cứng `1920x1080` / `[296, 784]` thay vì viewport thực. `crowd.ts:1145` âm thầm chỉnh `sprite.y` bên trong hàm kiểm tra `checkSceneInvariants()` vốn chỉ chạy ở DEV. Ngoài ra `crowd.ts:670` và `person-sprite.ts:128,162,1186` đều áp `actorScale` gây rủi ro nhân bình phương tỉ lệ.
3. **Cách sửa an toàn**: Cho `WorldScene` phản hồi từ callback/sự kiện sau khi `StageManager.resize()` hoàn tất; thay mọi hằng số `1920`/`1080` bằng `stage.bounds`; giữ `checkSceneInvariants()` chỉ đọc (read-only); áp `actorScale` tập trung tại duy nhất một nơi (`PersonSprite`).
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-11` [P1] — Người chơi `weight === 0` mất `sprite.person` bị `setFillerCount()` xóa nhầm + `BackdropControllerImpl.activeEffects` không dọn hiệu ứng hết hạn
1. **Vị trí**: `src/world/crowd.ts:439, 620-636, 1021-1036, 1204`, `src/world/person-sprite.ts:122`, `src/world/neu-backdrop.ts:1708-1711`, `src/world/scene/backdrop/backdrop-controller.ts:18, 30-35, 135-147`.
2. **Lỗi bị chôn vùi**: Người chơi thật có `weight === 0` được xếp làm `'passerby'` nhưng bị tạo với `person === undefined`, khiến `setFillerCount()` nhận nhầm thành NPC quần chúng rồi xóa mất và `syncEliminatedStatus()` bỏ qua. Ở `backdrop-controller.ts`, các hiệu ứng tạm có thời hạn (`durationMs`) khi hết hạn không bao giờ bị xóa khỏi `activeEffects` Map, dẫn đến cảnh vật/mặt trời bị tối vĩnh viễn và mây/cánh hoa chạy nhanh mãi.
3. **Cách sửa an toàn**: Giữ nguyên `person` cho người chơi `weight === 0` và phân biệt NPC bằng cờ `sprite.kind === 'npc'`; trong vòng `update()` của `BackdropControllerImpl`, tự động `delete` các entry có `now >= expiresAt` khỏi `activeEffects`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-12` [P2] — Tách đôi `ModeRegistry` vs `PickEngine` ShuffleBag, `getCowPilotDialogue` đè cấu hình `false`, `soundOn=false` không ngắt vòng lặp âm thanh, nút Reset thống kê bỏ sót `history`
1. **Vị trí**: `src/core/engine.ts:222-226, 318-321, 504-534`, `src/modes/registry.ts:6-7, 52-84`, `src/custom/cow-dialogue.ts:122-143`, `src/audio/sound-effects.ts:99-100, 306-332`, `src/ui/stats-modal.ts:396-402`.
2. **Lỗi bị chôn vùi**: `ModeRegistry` và `PickEngine` giữ 2 `ShuffleBag`/history riêng rẽ dễ lệch thống kê; `getCowPilotDialogue()` dùng toán tử `||` nên khi người dùng tắt tường minh `false` vẫn tự bật lại mặc định; tắt `soundOn = false` không gọi dừng các loop âm thanh đang chạy; nút "Đặt lại thống kê" trong `PickStatsModal` chỉ gọi `PickEngine.resetSessionPickStats()` mà không xóa `store.history` nên bảng xếp hạng và lịch sử vòng vẫn y nguyên.
3. **Cách sửa an toàn**: Dùng chung một nguồn `ShuffleBag`; đổi kiểm tra boolean sang `!== false`; gọi `soundEffects.stopAll()` khi `soundOn` chuyển sang `false`; cho nút Reset thống kê xóa kèm `store.clearHistory()` (có xác nhận).
4. **Độ rủi ro khi sửa**: Thấp.

---

## 2. Event Listener, RAF & Timer Leaks

### `AUDIT-13` [P0] — `BGMManager.stop()` kích hoạt async `audioElement.onerror` sinh vòng `synthInterval` zombie & không kiểm tra `audioCtx.state`
1. **Vị trí**: `src/audio/bgm-manager.ts:244-259, 424-429, 464-532`, `src/custom/background-music.ts:48-54`.
2. **Lỗi bị chôn vùi**: `BGMManager.stop()` gán `audioElement.src = ''` nhưng không gỡ `audioElement.onerror = null`. Trình duyệt lập tức bắn `onerror` bất đồng bộ, gọi `playSynthTrack()` mà không kiểm tra `isEnabled` hay đặt `isPlaying = true`. Bên trong `synthInterval`, điều kiện `if (!this.isPlaying)` khiến timer chạy vĩnh viễn mà không phát tiếng (hoặc chồng nhiều timer nếu bật lại), và khi `audioCtx.state === 'suspended'` các node oscillator vẫn bị cấp phát dồn hàng đợi không giới hạn.
3. **Cách sửa an toàn**: Gán `onerror = null` và `onended = null` trước khi xóa `src` trong `stop()`; thêm guard `if (!this.isEnabled) return;` đầu `playSynthTrack()`, clear `synthInterval` cũ trước khi tạo mới, và bỏ qua nhịp nếu `audioCtx.state !== 'running'`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-14` [P0] — `PersonSprite.playBayMauEffect()` rò rỉ vòng RAF, crash trên sprite đã bị hủy & làm mồ côi `poofContainer`
1. **Vị trí**: `src/world/person-sprite.ts:1703-1785`.
2. **Lỗi bị chôn vùi**: Khi `person:eliminated` phát ra, `playBayMauEffect()` khởi chạy vòng `requestAnimationFrame(animatePoof)` không lưu `rafId`. Ngay cùng tick đó, `lists:updated` kích hoạt `repopulateCrowd()` gọi `sprite.destroy()`. 16ms sau, `animatePoof` truy cập `this.root` đã bị hủy gây lỗi runtime và để lại `poofContainer` mồ côi không bao giờ được dọn.
3. **Cách sửa an toàn**: Lưu `poofRafId` và tham chiếu `poofContainer` trên `PersonSprite`, kiểm tra `if (this.destroyed || this.root.destroyed)` ở đầu mỗi frame, và hủy RAF + `poofContainer.destroy({ children: true })` trong `PersonSprite.destroy()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-15` [P0] — `NEUFaunaController.destroy()` không gỡ/hủy container Pixi -> rò rỉ 5 chim bồ câu/gà đóng băng sau mỗi lần resize
1. **Vị trí**: `src/world/scene/neu-fauna.ts:64-92, 114-142, 392-395`, `src/world/scene.ts:1072-1086`.
2. **Lỗi bị chôn vùi**: `NEUFaunaController.destroy()` chỉ gán `this.pigeons = []; this.chickens = [];` mà không gỡ `actor.root` khỏi `charactersContainer` và không gọi `actor.destroy()`. Mỗi lần cửa sổ resize hoặc `buildWorld()` chạy lại, 5 con chim/gà đứng im bị bỏ lại vĩnh viễn trên sân khấu.
3. **Cách sửa an toàn**: Duyệt cả `this.pigeons` và `this.chickens` trong `destroy()`, gọi `actor.root.parent?.removeChild(actor.root)` và `actor.root.destroy({ children: true })` trước khi làm rỗng mảng.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-16` [P0] — Khởi tạo đúp `BackdropDebugModal` (singleton + `new` trong `scene.ts`) & rò rỉ listener `window.keydown`
1. **Vị trí**: `src/world/scene/backdrop/debug-modal.ts:35-64, 740-757`, `src/world/scene.ts:469`.
2. **Lỗi bị chôn vùi**: `debug-modal.ts` vừa tự export singleton `new BackdropDebugModal()`, vừa được `scene.ts:469` khởi tạo thêm bản thứ hai. Nhấn `F6` hoặc `Ctrl+Shift+B` mở đồng thời 2 bảng debug đè lên nhau với toàn bộ DOM ID trùng lặp; đồng thời `destroy()` không thể gỡ anonymous function đã gắn vào `window.addEventListener('keydown', ...)`.
3. **Cách sửa an toàn**: Chỉ giữ một instance duy nhất (ưu tiên quản lý vòng đời qua `WorldScene` thay vì tạo singleton tự chạy ở module top-level), lưu reference hàm `handleKeyDown` để gọi `window.removeEventListener` trong `destroy()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-17` [P0] — `clawMode` và `pelicanMode` không truyền `AbortSignal` vào `runSafeAnimationPhase` -> lượt đã hủy vẫn chạy đè lượt mới
1. **Vị trí**: `src/modes/claw/index.ts:207-220, 412, 625-665, 672, 1139-1184`, `src/modes/pelican/index.ts:451-457, 500-512, 799, 814, 966, 1057, 1111`.
2. **Lỗi bị chôn vùi**: Cả hai chế độ đều không tạo/truyền `AbortController.signal` cho `runSafeAnimationPhase()`. Khi `abort()` chạy, `pelicanMode` trả về ngay nhưng vòng RAF pha 3 và 4 vẫn tiếp tục chạy (thiếu check `isAborted` giữa pha 3 và 4); còn `clawMode` đặt lại `this.isAborted = false` ở đầu lượt mới khiến các callback RAF còn sót từ lượt cũ sống lại và phá hủy lượt mới.
3. **Cách sửa an toàn**: Dùng `AbortController` mới cho mỗi lượt (`const ac = new AbortController()`), truyền `ac.signal` vào mọi `runSafeAnimationPhase()` và `sleep()`, lưu `runToken` theo từng lượt để vô hiệu hóa vĩnh viễn mọi callback của lượt cũ khi `abort()` gọi `ac.abort()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-18` [P1] — 6 vòng RAF/`setTimeout` không hủy khi `destroy()`/`finishSurge()` gây crash ngầm
1. **Vị trí**: `src/modes/tsunami/bubble-actor.ts:692-735`, `src/modes/ufo/beam.ts:346-385`, `src/modes/pelican/pelican-actor.ts:870-878`, `src/world/crowd.ts:358-410`, `src/world/name-bubble.ts:153-264`, `src/world/scene/seasonal-surge.ts:572, 604-611, 679-711, 903-921`.
2. **Lỗi bị chôn vùi**: `AirBubbleActor.pop()`, `TractorBeam.fadeOut()`, `PelicanActor.triggerSnatchAndTossPulse()`, `CrowdManager.ensureChosenVisible()`, `NameBubble.triggerCaptureNameZoom()` đều tự chạy `requestAnimationFrame`/`setTimeout` không lưu ID và không hủy khi đối tượng bị `destroy()`. Đặc biệt `BottomUpSeasonalSurgeFX.finishSurge()` gán `this.rafId = null` mà quên gọi `cancelAnimationFrame(this.rafId)`.
3. **Cách sửa an toàn**: Lưu toàn bộ `rafId`/`timerId` vào trường private, gọi `cancelAnimationFrame`/`clearTimeout` trong `destroy()`/`finishSurge()` và thêm guard `if (this.destroyed) return;` đầu mỗi callback.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-19` [P1] — `createCherryBlossomTree()` rò rỉ 6 listener `'season:changed'` trên `globalEventBus` mỗi lần resize
1. **Vị trí**: `src/world/props.ts:1623-1626`, `src/world/scene/backdrop/a2-layers.ts:145-148`, `src/world/neu-backdrop.ts:133-136, 945-949, 1850-1938`, `src/world/scene.ts:700-701`.
2. **Lỗi bị chôn vùi**: Mỗi cây hoa anh đào đăng ký một listener `'season:changed'` và chỉ tự hủy khi nhận sự kiện `'destroyed'` của container. Tuy nhiên khi resize/rebuild, `scene.ts` và `neu-backdrop.ts` chỉ gọi `removeChildren()` chứ không gọi `.destroy({ children: true })`, khiến `'destroyed'` không bao giờ bắn và 6 subscriber (cùng tham chiếu cây cũ) rò rỉ vĩnh viễn sau mỗi lần resize.
3. **Cách sửa an toàn**: Chuyển toàn bộ `removeChildren()` dọn cảnh sang gọi `child.destroy({ children: true })` (hoặc lưu danh sách hàm `unsubscribe` trên controller và gọi trong `destroy()`).
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-20` [P1] — Chuỗi rò rỉ listener, portal, phím tắt đúp & WebGL context trên UI Overlay & các Modal
1. **Vị trí**: `src/ui/overlay.ts:104-119, 140-162, 178-195, 301-320, 371-379, 549, 1003-1047`, `src/world/stage.ts:543-594`, `src/world/scene.ts:365-411, 457-486, 1630-1700`, `src/ui/seasonal-hud-overlay.ts:56, 81-85, 149, 170-186, 443`, `src/ui/settings-modal.ts:46, 159-165, 1309-1371, 1877-1905`, `src/ui/character-matrix-modal.ts:64-78, 189-219`, `src/world/character/pose-gallery.ts:45-64, 153-184`, `src/world/actors/gallery-modal.ts:216-245`, `src/ui/result-modal.ts:50-101`.
2. **Lỗi bị chôn vùi**:
   - **Double-bind phím tắt**: Phím `P` gắn ở cả `overlay.ts` và `stage.ts` (bấm `P` bật rồi tắt ngay chế độ trình chiếu); phím `F4` gắn ở cả `overlay.ts` (mở StyleInspector) lẫn `scene.ts` (chuyển nền NEU/phố).
   - **Rò rỉ portal & kẹt modal**: `overlay.ts:376` chỉ ẩn `.custom-dropdown-portal` bằng `display: none` mà không gọi `.close()` (rò rỉ 3 listener `window`/`document` và phải bấm 2 lần để mở lại), còn `render()` tạo `CustomDropdown` mới mà không `.destroy()` bản cũ; dùng chung `#modal-host` khiến mở modal B xóa DOM modal A nhưng vẫn để `modalA.isOpen = true` khóa vĩnh viễn phím Space/Enter; `UIOverlay.destroy()` bỏ quên 5 subscription; `ResultModal.minimizeToChip()` quên gỡ class `modal-open` trên `body`.
   - **Modal/HUD/Scene**: `SeasonalHudOverlay` gắn chồng `mouseenter` mỗi lần `mount()`, có `window.resize` vô danh, `setInterval` mùa thu vẫn chạy khi tab ẩn; `SettingsModal` vứt bỏ unsub của `store.subscribe`, không hủy timer khi `close()`, kẹt `isDraggingSlider = true` nếu nhả chuột ngoài thanh trượt; `CharacterMatrixModal`/`PoseGallery` rò rỉ WebGL context nếu đóng giữa `await app.init()` và dùng `removeChildren()` không `destroy`; `ActorGalleryModal.testAllEffectsSequentially()` vẫn chạy sau khi đóng; `StageManager.attach()` rò rỉ `ResizeObserver` khi re-attach; `WorldScene.destroy()` bỏ quên `webglcontextlost`/`restored` và debug hooks trên `window`.
3. **Cách sửa an toàn**: Tập trung quản lý phím tắt tại một router duy nhất; thêm `closeAllModals()` trước khi mở modal trên `#modal-host`; luôn `.destroy()` các `CustomDropdown` cũ trước `render()` và gọi `.close()` trong `closeAllPopoversAndBlur()`; thêm cờ `isClosed` sau `await app.init()` và lưu đầy đủ `AbortController`/unsub để dọn sạch trong `close()`/`destroy()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-21` [P1] — `BGMManager.setupUserUnlock()` gắn đúp 28 listener, `db.ts` mở `IDBDatabase` không đóng, `detectDisplayRefreshRate()` treo RAF trên tab ẩn, `ChoreoTimeline.play()` chồng vòng lặp
1. **Vị trí**: `src/audio/bgm-manager.ts:34, 215-218, 301-343, 362-409, 455`, `src/core/db.ts:11-31, 185-247`, `src/core/display-refresh-rate.ts:58-99`, `src/core/choreo.ts:312-372, 401-409`.
2. **Lỗi bị chôn vùi**: `setupUserUnlock()` bị gọi từ nhiều nhánh mà không đặt cờ `unlockBound`, gắn trùng tối đa 28 listener lên `window`/`document`; `openDB()` mở kết nối `IDBDatabase` mới ở mọi thao tác mà không cache singleton và không `.close()`; `detectDisplayRefreshRate()` chỉ dừng khi đủ số mẫu hợp lệ nên bị treo RAF vô hạn nếu người dùng mở tab ở nền (Chrome throttle xuống 1Hz); `ChoreoTimeline.play()` nếu gọi lại khi đang chạy sẽ chồng thêm vòng RAF thứ hai.
3. **Cách sửa an toàn**: Đặt cờ guard + `{ once: true }` cho `setupUserUnlock()`; cache một `Promise<IDBDatabase>` dùng chung trong `db.ts`; thêm timeout dự phòng (~1500ms) cho `detectDisplayRefreshRate()`; gọi `this.stop()` ở đầu `ChoreoTimeline.play()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-22` [P2] — `stopUfoBeamLoop()` rò rỉ 4 oscillator khi gặp `RangeError`, `setTimeout` không theo dõi & Service Worker Production không bao giờ đăng ký
1. **Vị trí**: `src/audio/sound-effects.ts:366-398, 1680-1687`, `src/world/tokt-monument.ts:562-564`, `src/world/style/font-sync.ts:56-69, 173-179`, `src/main.ts:31-62, 355-373`, `src/world/neu-backdrop.ts:336-343`.
2. **Lỗi bị chôn vùi**: Trong `stopUfoBeamLoop()`, nếu `exponentialRampToValueAtTime()` ném `RangeError` (giá trị `<= 0`), toàn bộ câu lệnh `.stop()` của 4 oscillator phía sau bị bỏ qua trong `catch {}` rỗng khiến chúng chạy vĩnh viễn; một số `setTimeout` trong `playOogwayAscensionChord`, `tokt-monument`, `font-sync` không được theo dõi để hủy; `main.ts:355` đăng ký `window.addEventListener('load', ...)` cho Service Worker sau chuỗi `await` dài khi sự kiện `load` đã qua từ lâu nên SW không bao giờ được đăng ký.
3. **Cách sửa an toàn**: Tách khối `.stop()`/`disconnect()` vào `finally` hoặc dừng từng oscillator an toàn; dùng `if (document.readyState === 'complete') registerSW(); else window.addEventListener('load', ...)` cho Service Worker; lưu `timerId` để dọn khi `destroy()`.
4. **Độ rủi ro khi sửa**: Thấp.

---

## 3. Mode Lifecycle & Crowd/NPC Locks

### `AUDIT-23` [P0] — `ChoreoTimeline.stop()` / `cancel()` KHÔNG resolve Promise của `play()` -> treo cứng và kích hoạt `finally` trễ 15–30s đè nát lượt mới
1. **Vị trí**: `src/core/choreo.ts:312-396`, `src/modes/ufo/index.ts:383-408, 1186-1297`, `src/modes/tsunami/index.ts:147-159, 920-932`, `src/modes/aura-dog/index.ts:531-559, 850-1324`.
2. **Lỗi bị chôn vùi**: `ChoreoTimeline.stop()` chỉ hủy RAF/timer mà không gọi `resolve()` cho Promise do `play()` trả về. Khi người dùng bỏ qua/hủy lượt ở UFO, Tsunami hoặc Aura-Dog, `await timeline.play()` treo cứng cho tới khi timeout `maxMs` (15–30 giây) nổ, rồi khối `finally` của lượt cũ chạy muộn giữa lúc lượt mới đang diễn ra — xóa sạch nạn nhân, tắt beam/nước và phá hủy trạng thái lượt mới.
3. **Cách sửa an toàn**: Lưu `private resolvePlay: (() => void) | null = null;` trong `ChoreoTimeline`, gọi `this.resolvePlay?.(); this.resolvePlay = null;` trong `stop()` và `cancel()`; kết hợp `runToken` trong khối `finally` của cả 3 chế độ để chỉ dọn nếu vẫn là lượt hiện hành.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-24` [P0] — Watchdog nổ ở `preActionHook` vẫn để `selectedMode.run()` chạy sau khi lượt kết thúc + `Engine` không tắt âm thanh vòng lặp + `round:end` bắn trước `setIsRunning(false)`
1. **Vị trí**: `src/core/engine.ts:96-101, 566-568, 586-753`, `src/ui/surprise-roulette.ts:25-142`, `src/modes/tsunami/index.ts:147-159, 444`, `src/modes/ufo/beam.ts:203`, `src/world/scene.ts:522-529`.
2. **Lỗi bị chôn vùi**: Nếu watchdog hết giờ trong lúc `showSurpriseRoulette` (`preActionHook`) đang chờ, `selectedMode.run()` vẫn được gọi ở dòng tiếp theo sau khi lượt đã kết thúc. `Engine` không bao giờ gọi `soundEffects.stopAll()` khi kết thúc/abort (làm `underwater_loop` của Tsunami phát mãi nếu abort giữa chừng), và `cleanupHandler` chưa từng được đăng ký. Thêm nữa: `ufo:beam-pulse` bắn 60Hz làm `globalEventBus.onAny` liên tục reset đồng hồ stall timer (vô hiệu hóa watchdog kẹt ở UFO); `round:end` và `pick:completed` phát TRƯỚC `finally { store.setIsRunning(false) }` khiến `applyBubbleFocus` bị chặn và `worldScene.resetAll()` bị gọi đúp 2 lần.
3. **Cách sửa an toàn**: Kiểm tra cờ `aborted`/`timedOut` ngay sau `await preActionHook()` trước khi gọi `selectedMode.run()`; gọi `soundEffects.stopAll()` trong `abortRound()` và `finally`; lọc bỏ sự kiện heartbeat 60Hz khỏi stall watchdog; gọi `store.setIsRunning(false)` trước khi phát `round:end`/`pick:completed` và chỉ gọi `worldScene.resetAll()` một lần.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-25` [P0] — Nhánh `return` sớm trong `PersonSprite.update()` giết chết `setFloating()`/`applyLandingBounce()` + lỗi gõ nhầm `customImageRig` làm nhân vật ảnh tự tải nhảy +44px
1. **Vị trí**: `src/world/person-sprite.ts:206, 889-921, 1192-1197, 1271-1279, 1290-1297, 1391-1422`, `src/world/character-builder.ts:147, 1186, 1407`.
2. **Lỗi bị chôn vùi**: Ở `person-sprite.ts:889`, nhánh `if (this.isControlledByMode || this.isCaptured)` `return` sớm trước toàn bộ phần cập nhật hiệu ứng `float`, `lift` và `landingBounce` — làm vô hiệu hóa mọi hiệu ứng lơ lửng/nảy đáp khi bị chế độ điều khiển. Đồng thời `person-sprite.ts` kiểm tra `this.built.customImageRig` nhưng `character-builder.ts` đặt tên trường là `customRig`, khiến nhánh chỉnh trục tâm ảnh tự tải không chạy và làm nhân vật có ảnh đại diện bị lệch +44px khi bị bắt/nâng.
3. **Cách sửa an toàn**: Tách khối cập nhật `floating`/`landingBounce`/`activeEffect` ra chạy trước hoặc bên trong nhánh `isControlledByMode`; đồng nhất tên thuộc tính `customRig` giữa `character-builder.ts` và `person-sprite.ts`.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-26` [P0] — Lệch đối xứng Player vs NPC Filler: `speech.say()` gắn vĩnh viễn bong bóng tên trống `NameBubble('')` lên NPC ở cả 5 chế độ
1. **Vị trí**: `src/world/speech/speech-manager.ts:132-137, 243-247`, `src/world/crowd.ts:729-731, 816, 1218-1222`, `src/world/person-sprite.ts:580-588, 1674-1677`, `src/modes/ufo/index.ts:452, 1041, 1171-1176`, `src/modes/claw/index.ts:820-825`, `src/modes/tsunami/index.ts:401-410`, `src/modes/pelican/index.ts:721-728`, `src/modes/aura-dog/index.ts:801-804, 1166-1168, 1402-1411`.
2. **Lỗi bị chôn vùi**: NPC filler ban đầu cố tình không có `nameBubble`. Nhưng khi bất kỳ chế độ nào gọi `speech.say()` lên NPC quần chúng, `speech-manager.ts` tự tạo `new NameBubble('')` rồi gắn lên `sprite.nameBubble`. Sau khi câu thoại tắt, `NameBubble('')` không bị tháo mà tồn tại vĩnh viễn thành các viên thuốc trắng rỗng lơ lửng trên đầu NPC và tăng chi phí render liên tục.
3. **Cách sửa an toàn**: Trong `SpeechManager`, tách bong bóng thoại tạm thời (chỉ hiện trong thời gian nói rồi ẩn/gỡ) khỏi `nameBubble` cố định của người chơi, hoặc chỉ khôi phục `nameBubble.visible = true` khi `sprite.kind === 'player' && Boolean(sprite.person?.name)`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-27` [P0] — `abort()` và `CrowdManager.resetAll()` bỏ sót cờ khóa trạng thái & làm hiện lại người đã bị loại ở cả 5 chế độ
1. **Vị trí**: `src/world/crowd.ts:1194-1275`, `src/world/person-sprite.ts:298-301, 456-481, 555-604, 674, 695, 924-996, 1443-1453, 1554-1678`, `src/modes/ufo/index.ts:383-408, 625, 1033, 1117, 1200-1297`, `src/modes/ufo/gags.ts:39, 153, 177`, `src/modes/claw/index.ts:625-665, 714-757, 817-818`, `src/modes/tsunami/index.ts:147-159, 738, 859-861, 923, 987-993`, `src/modes/pelican/index.ts:500-512, 1173, 1199-1203`, `src/modes/aura-dog/index.ts:531-559, 884-891, 1402-1411`.
2. **Lỗi bị chôn vùi**: Rất nhiều cờ bị kẹt sau lượt hoặc khi `abort()`:
   - `resetAfterRoundCleanup()` bật `root.visible = true` & `nameBubble.visible = true` bất chấp người chơi đã bị loại (`alive === false`) hoặc là NPC (bị kích hoạt bởi `tsunami/index.ts:987-993`), ép `scale(1,1)` xóa `actorScale`, đặt `speed = 0.45` (đi chậm vĩnh viễn), quên đặt lại `this.baseY = this.y` và `built.bodyContainer.tint`.
   - `crowd.ts:1225-1226` và `tsunami/index.ts:859-860` gọi `resetPose()` mà không gọi `unlockPose()` (cờ `isPoseLocked` chặn `setPanic(false)`), bỏ sót `isCaptured`, `isControlledByMode`, `isSpeechBlocked`, `isBottomsStripped`, `bubble.root.renderable = true`, `alpha = 1`.
   - **UFO**: gọi `clearPose()` TRƯỚC `restoreOuterBottomsAfterRound()` làm biến dạng chân váy nữ; `ufo/index.ts:625` & `gags.ts:177` tụt quần bất chấp `clothingGagAllowed === false` và gọi `stripOuterBottomsForRound()` trước `detachPants()` khiến `detachPants()` luôn trả về `null`; `gags.ts:39,153` coi mọi NPC nữ là nam vì đọc `sp.person?.gender`; gọi `setPanic(true)` sau `setPose(..., { lock: true })` (vô tác dụng).
   - **Claw**: `applyEffectToKind('panic')` bỏ sót `'npc'`.
   - **Tsunami**: gọi `onTargetCaptured([sp.id])` từng người trong vòng lặp làm ẩn các nạn nhân còn lại; cứng timeout 25s bị cắt giữa chừng khi bốc N=20.
   - **Pelican**: bỏ sót `unlockPose()`/`setPanic(false)` cho người đứng xem và NPC.
   - **Aura-Dog**: `L884-891` gọi `speech.say()` trên `chosenSprites.slice(0,3)` làm lộ người thắng sớm; `abort()` bỏ sót `resetAfterRoundCleanup`, bystanders và `WinnerNamePills`.
   - **Creature/CustomRig**: nhánh return sớm ở `person-sprite.ts:924-996` bỏ qua việc đếm ngược `calmingRunTimer`, `lockTimer`, `panicFlipTimer` và khôi phục bong bóng tên.
3. **Cách sửa an toàn**: Chuẩn hóa một hàm `PersonSprite.hardResetToIdle(actorScale)` đặt lại đầy đủ 100% cờ (`unlockPose`, `restoreOuterBottomsAfterRound` trước `clearPose`, `isCaptured = false`, `isControlledByMode = false`, `isSpeechBlocked = false`, `isPaused = false`, `speed` mặc định, `baseY`, `tint = 0xFFFFFF`, giữ đúng `visible` theo `alive` và `kind`); gọi `crowd.resetAll()` thống nhất trong cả `abort()` và `finally` của 5 chế độ; sửa thứ tự `detachPants()` + kiểm tra `clothingGagAllowed` ở UFO và bỏ `speech.say` lộ tên ở Aura-Dog.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-28` [P1] — `assertSceneHealth()` kích hoạt `rebuildScene()` sau MỌI lượt ở nền `'street'` + `updateSpriteDepth()` ghi đè `alpha` nạn nhân đang bị bắt ở 120Hz
1. **Vị trí**: `src/world/scene.ts:927, 1568-1571`, `src/world/crowd.ts:667-673, 769`.
2. **Lỗi bị chôn vùi**: Ở chế độ nền `'street'`, `farHousesLayer.alpha` cố tình đặt là `0.85`, nhưng `assertSceneHealth()` yêu cầu tất cả layer có `alpha >= 0.99`, nên sau MỌI lượt bốc hệ thống báo lỗi giả và phá hủy/dựng lại toàn bộ scene (gây khựng khung hình và tích tụ rò rỉ tài nguyên). Trong khi đó `CrowdManager.updateSpriteDepth()` chạy 120Hz và ghi đè `sprite.root.alpha` ngay cả khi sprite đang ở trạng thái `isCaptured`/`isControlledByMode`.
3. **Cách sửa an toàn**: Lưu `expectedAlpha` (hoặc cho phép `farHousesLayer` có ngưỡng `0.8` ở chế độ `'street'`) trong `assertSceneHealth()`; thêm `if (sprite.isCaptured || sprite.isControlledByMode) continue;` trong `updateSpriteDepth()`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-29` [P1] — Trôi tọa độ Y vĩnh viễn ở `WaterSystem`, kẹt hoảng loạn/giật 6px ở `NEUFauna`, kẹt chữ O vỡ ở `TOKTMonument`, hiệu ứng `AtmosphereEffects` đè nhau & `BackdropReactiveRegistry` không xóa
1. **Vị trí**: `src/world/scene/backdrop/water-system.ts:159-186`, `src/world/scene/neu-fauna.ts:31, 54-62, 156-157, 223-248, 283-294`, `src/world/tokt-monument.ts:501-620`, `src/world/scene/backdrop/atmosphere-effects.ts:93-116, 346-385`, `src/world/scene/backdrop/reactive-registry.ts:83-116`, `src/world/scene/backdrop/backdrop-controller.ts:149-155`.
2. **Lỗi bị chôn vùi**: `WaterSystem.applyBuoyancy()` cộng dồn delta lên `y` mà không lưu `origY`, khiến ghế đá, xe bánh mì và xe buýt bị trôi vị trí vĩnh viễn sau mỗi lượt Tsunami. `NEUFaunaController` không reset trạng thái hoảng loạn khi lượt kết thúc và có bẫy kẹt 6px làm bồ câu rung giật tại chỗ. `TOKTMonument` không phục hồi chữ O nứt vỡ khi abort. `AtmosphereEffects` dùng chung biến alpha giữa các chế độ và vẫn vẽ quầng sáng Tòa A2/Nhà Văn Hóa ma ngay cả khi đã tắt nền NEU (`neuBgOn = false`). `BackdropReactiveRegistry` không được clear khi chuyển về nền `'street'`.
3. **Cách sửa an toàn**: Lưu `baseY` ban đầu trong `WeakMap` ở `WaterSystem` và khôi phục về `baseY` khi nước rút; bổ sung hàm `reset()` đầy đủ cho `NEUFaunaController`, `TOKTMonument` và `AtmosphereEffects`; kiểm tra `neuBgOn` trước khi vẽ quầng sáng tòa nhà; xóa registry khi chuyển nền.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-30` [P1] — Lời thoại `'catch'` của Bò Phi Công UFO bị xóa ngay sau 7 dòng + `VictimHighlightManager` tranh chấp scale/z-order + `AdaptiveQualityController` tự khóa vĩnh viễn
1. **Vị trí**: `src/modes/ufo/index.ts:758-765, 781, 815`, `src/modes/ufo/highlight.ts:196, 215-241, 300-317`, `src/core/adaptive-quality.ts:129-143, 180-204`.
2. **Lỗi bị chôn vùi**: `ufo/index.ts:758` cho Bò Phi Công nói câu `'catch'`, nhưng chỉ 7 dòng sau (`L765`) gọi `speech.clear()` xóa sạch ngay trong cùng frame nên người dùng không bao giờ thấy. `VictimHighlightManager` chỉnh `scale`/`zIndex` song song với `ufo/index.ts` gây giật khung hình nạn nhân. `AdaptiveQualityController` nghe mọi sự kiện `config:updated` rồi đánh dấu `userLockedQuality = true` ngay cả khi người dùng chỉ chỉnh âm lượng hay đổi mùa, khóa vĩnh viễn cơ chế tự điều chỉnh chất lượng.
3. **Cách sửa an toàn**: Gọi `speech.clear()` TRƯỚC khi phát câu `'catch'`; thống nhất quyền điều khiển `scale`/`zIndex` nạn nhân; chỉ đặt `userLockedQuality = true` khi `cfg.quality` thực sự khác giá trị cũ.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-31` [P1] — `NameBubble.drawWinnerBubble()` không xóa cache `lastDrawnState` (kẹt mãi bong bóng vàng) + xung đột lớp tay `bone-rig` + ngược hướng ảnh tự tải ở `locomotion.ts`
1. **Vị trí**: `src/world/name-bubble.ts:106-113, 293-331, 491-503`, `src/world/character/rig/bone-rig.ts:411-412, 451-452, 480-481`, `src/world/person-sprite.ts:1157-1158, 1298, 1331-1332`, `src/world/locomotion.ts:108-124`.
2. **Lỗi bị chôn vùi**: `drawWinnerBubble()` vẽ lại đồ họa thành khung vàng/hồng cỡ lớn nhưng không cập nhật hoặc xóa `this.lastDrawnState`. Sau lượt, khi gọi `setState('normal')`, cache tưởng trạng thái không đổi nên bỏ qua việc vẽ lại — khiến nhân vật sống sót kẹt vĩnh viễn khung vàng thắng cuộc. Ở `bone-rig.ts`, thứ tự `zIndex` tay trái/phải xung đột với `updateDirectionLayers()` gây nhấp nháy tay khi quay đầu. `locomotion.ts:108-124` đảo dấu `scale.x` làm ảnh tự tải quay ngược hướng bước đi.
3. **Cách sửa an toàn**: Gán `this.lastDrawnState = 'winner'` (hoặc `null`) bên trong `drawWinnerBubble()`; quy định một nguồn duy nhất quyết định `zIndex` tay theo hướng nhìn; giữ dương `scale.x` cho lớp mặt ảnh tự tải khi lật hướng thân.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-32` [P2] — `sleepUpdate()` bỏ qua `panicDirection`, lệch reset ở `CowPilot`/`Creature`/`PropActor` (xe buýt 207 dịch chuyển), `isUfoCowPilotSpeech()` cướp thoại người chơi mũ bò, `custom_quota` thiếu suất
1. **Vị trí**: `src/world/person-sprite.ts:851-860`, `src/world/character/pilot.ts:653-685`, `src/world/character/creature.ts:1070-1077, 1126-1160`, `src/world/actors/prop-actor.ts:35-44, 123-131`, `src/world/speech/speech-manager.ts:16-31, 189-196`, `src/core/rng.ts:55-86`.
2. **Lỗi bị chôn vùi**: `sleepUpdate()` không áp `panicDirection`; `PropActor.reset()` đặt xe buýt 207 nhảy thẳng về tọa độ khởi đầu thay vì giữ đúng tiến trình; `isUfoCowPilotSpeech()` nhận diện bằng chuỗi `'cow'` nên cướp style thoại của người chơi chọn loài bò (`presetId === 'cow'`); thuật toán `custom_quota` trong `rng.ts` có thể trả về ít hơn `pickCount` khi một giới tính không đủ người thay vì bù từ pool còn lại theo quy ước.
3. **Cách sửa an toàn**: Đọc `panicDirection` trong `sleepUpdate()`; nhận diện Bò Phi Công bằng ID riêng (`'ufo-cow-pilot'`) thay vì khớp chuỗi `'cow'`; chuẩn hóa lại `reset()` của `PropActor`/`CreatureActor` và bước lấp đầy suất dư của `custom_quota` trong `rng.ts`.
4. **Độ rủi ro khi sửa**: Thấp.

---

## 4. CSS Specificity Wars & Hardcoded Colors

### `AUDIT-33` [P0] — Cuộc chiến `!important` làm liệt thanh cuộn đa người thắng ở `ResultModal` + `.presentation-mode` ép hiển thị modal
1. **Vị trí**: `src/ui/index.css:854-861, 2696-2721, 4309-4325`, `src/world/stage.ts:712-735`.
2. **Lỗi bị chôn vùi**: Toàn file `index.css` chứa **198** quy tắc `!important` (cộng thêm 13 trong `<style>` tiêm bởi `stage.ts`). Cụ thể nhất: dòng 857 đặt `overflow: hidden !important;` cho thẻ `.result-compact-card` / `.result-modal`, đè chết dòng 2700 (`overflow-y: auto;`) khiến khi bốc 6–20 người cùng lúc, danh sách người thắng bị cắt mất phía dưới và không thể cuộn. Ngoài ra khối `.presentation-mode` dùng `!important` cưỡng ép `display: flex !important` cho `.result-modal` / `.surprise-intro-banner` gây xung đột trạng thái ẩn/hiện.
3. **Cách sửa an toàn**: Gỡ `overflow: hidden !important` ở dòng 857 (chỉ đặt `overflow-x: hidden; overflow-y: auto;` trên vùng thân thẻ danh sách người thắng) và bỏ các rule `!important` ép `display` trên `.presentation-mode` để JS/class `.hidden` điều khiển sạch sẽ.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-34` [P1] — Vi phạm nghiêm trọng quy chuẩn `LayerRegistry` (28 `z-index` cứng trong CSS, số ma thuật `99999`/`9999999` trong TS, đảo tầng & `dreamyHorizon` đè Tòa A2)
1. **Vị trí**: `src/core/layer-registry.ts:40, 48, 51-61, 65-77`, `src/ui/index.css` (28 quy tắc, nổi bật: `.result-modal-overlay: 150`, `.drawer-backdrop: 200`, `.presentation-dock: 500`, `.member-row.dropdown-active: 700 !important`, `.species-picker-popover`/`.photo-action-popover: 750 !important`, `.surprise-intro-banner: 1000`, `.debug-dropdown: 1000`, `.cute-toast-banner: 2000`, `.vertical-dropdown-menu: 10050`, `.preset-picker-popover: 10080`), `src/world/scene/backdrop/debug-modal.ts:116, 153, 616`, `src/world/actors/gallery-modal.ts:51`, `src/world/character/pose-gallery.ts:70`, `src/ui/custom-dropdown.ts:192`, `src/ui/list-modal.ts:918, 996`, `src/world/scene/seasonal-surge.ts:526`, `src/modes/pelican/index.ts:759`, `src/world/name-bubble.ts:167`, `src/world/speech/speech-manager.ts:192, 194`, `src/modes/ufo/index.ts:343-346`, `src/modes/claw/index.ts:249, 763`, `src/world/scene.ts:415-451`, `src/world/neu-backdrop.ts:1694-1697`, `src/world/scene/dreamy-horizon.ts:43`.
2. **Lỗi bị chôn vùi**:
   - **Lỗi ngay trong `LayerRegistry`**: `TOAST_NOTIFICATION (300) < MODAL_BACKDROP (400)` nên thông báo toast bị chìm sau modal; `SPEECH_LAYER_HIGH (960000) > CAPTURED_NAME_OVERLAY (990)`; tự vi phạm quy tắc "0 số ma thuật" bằng `TOPMOST_WINNER_PILL: 9999999`; trùng giá trị `950 === 950` và `960000 === 960000`; `PELICAN_FART_CLOUD: 35` nằm sai Band 5.
   - **Đảo tầng DOM**: `.result-modal-overlay` chỉ có `z-index: 150`, thấp hơn cả `.drawer-backdrop` (`200`) và `.presentation-dock` (`500`); nhiều debug modal/popover vẫn dùng cứng `99999`, `100000`, `10050`, `10080`; `seasonal-surge` dùng `620` thấp hơn `DROPDOWN_POPOVER (650)`.
   - **Đảo tầng Canvas**: `pelican/index.ts:759` ghi đè `945000` thành `250`; 12 layer chính trong `scene.ts:415-451` để `zIndex = 0` dù `sortableChildren = true`; `nearShopsLayer.sortableChildren` bằng `false` nên `dreamyHorizon` (vẽ sau) đè lên trên cả Nhà Văn Hóa và Tòa A2.
3. **Cách sửa an toàn**: Chuẩn hóa lại thang `DOM_Z_INDEX` (đưa `TOAST_NOTIFICATION` lên cao hơn modal/popover, tách trùng `CANVAS_LAYERS` và loại bỏ `9999999`), thay toàn bộ 28 `z-index` cứng trong CSS bằng `var(--z-...)` và các số ma thuật trong TS bằng hằng số từ `LayerRegistry`; bật `nearShopsLayer.sortableChildren = true` và gán đúng `zIndex` cho 12 layer trong `scene.ts`.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-35` [P1] — Màu hồng/tím/mận chín hardcoded + `!important` phủ kín HTML, CSS, `stage.ts` và Canvas phá giao diện 4 mùa
1. **Vị trí**: `index.html:12`, `src/world/stage.ts:25-30, 707-738, 755`, `src/world/scene.ts:387, 594-638, 688-690`, `src/world/neu-backdrop.ts:1244-1342, 1639-1640`, `src/world/props.ts:407, 428`, `src/world/scene/dreamy-horizon.ts:308`, `src/modes/aura-dog/index.ts:903, 1077, 1184`, `src/modes/aura-dog/aura-dog-actor.ts:804-884, 1088`, `src/world/victim-tokt-overlay.ts:125`, `src/ui/index.css` (29 rule không dùng `var()`, tiêu biểu: `L749, 762, 800, 2670, 2863, 2875, 3313, 3985, 4157, 4174, 4977`).
2. **Lỗi bị chôn vùi**: Khi người dùng đổi sang mùa Hạ/Thu/Đông, nhiều vùng vẫn bị nhuộm hồng/tím cứng: `index.html:12` cứng `theme-color="#FF8FAB"`; `stage.ts` tiêm thẻ `<style>` với `background-color: #FFF0F3 !important` trên `.stage-pink-frame` và `body.presentation-mode`; `scene.ts` phủ song song 2 lớp hồng (`WarmPinkColorGrade` + `WarmPinkTributeOverlay` vẽ tim hồng ngay cả khi tắt `tributeBanner`); `aura-dog` quên truyền `currentSeason` ở Pha 2–4 nên vòng Mandala bật ngược về hồng mùa Xuân còn gậy/dải lụa cứng `0xFF8FAB`/`0xF72585`; 29 quy tắc CSS dùng thẳng `#4a154b !important`, `#6b3a5b !important`, `#FFF0EA !important`, `rgba(74,21,75,...)`.
3. **Cách sửa an toàn**: Đưa toàn bộ màu nền/viền/chữ về CSS custom properties (`var(--season-...)`, `var(--color-stroke-...)`) được `applySeasonThemeToDOM()` cập nhật (kèm `<meta name="theme-color">`); bỏ lớp phủ hồng cố định khi không ở mùa Xuân / tắt `tributeBanner`; truyền `currentSeason` xuyên suốt các pha của `aura-dog` và dùng palette mùa từ `SeasonThemeManager`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-36` [P2] — Lỗi toán tử dấu phẩy JS xóa style nút `debug-modal.ts`, typo hex `0x98E4E6`, và màu inline cứng ở các modal phụ
1. **Vị trí**: `src/world/scene/backdrop/debug-modal.ts:248`, `src/modes/claw/portal-claw-actor.ts:274`, `src/ui/stats-modal.ts:27, 110-142, 183-185, 218-383`, `src/world/actors/gallery-modal.ts`, `src/world/character/pose-gallery.ts`, `src/ui/export-canvas.ts:92-193`, `src/ui/perf-hud.ts:27-28`.
2. **Lỗi bị chôn vùi**: Ở `debug-modal.ts:248`, lỗi cú pháp dùng dấu phẩy trong biểu thức template làm rớt toàn bộ CSS inline trên nút "Mực nước ngập"; `portal-claw-actor.ts:274` gõ nhầm mã màu mint chuẩn `0x98E4D6` thành `0x98E4E6`; toàn bộ `PickStatsModal` và các modal debug/export/HUD viết cứng hàng trăm thuộc tính màu hồng/mận inline (`#FFF7F2`, `#6B3A5B`, `#FF8FAB`) bỏ qua hệ token CSS.
3. **Cách sửa an toàn**: Sửa biểu thức string tại `debug-modal.ts:248`, đổi `0x98E4E6` sang `0x98E4D6`, và chuyển dần style inline của các modal phụ sang class CSS sử dụng biến chủ đề.
4. **Độ rủi ro khi sửa**: Thấp.

---

## 5. Canvas Rendering & Cache Bugs

### `AUDIT-37` [P0] — `WindSystem.update()` vẽ lại cờ dây Nhà Văn Hóa ở 120Hz khi đứng yên -> phá cache `nhaVanHoa.isRenderGroup`
1. **Vị trí**: `src/world/scene/backdrop/wind-system.ts:84-88, 169-178`, `src/world/neu-backdrop.ts:593-636, 1656`.
2. **Lỗi bị chôn vùi**: Container `nhaVanHoa` được đánh dấu `isRenderGroup = true` để GPU cache tĩnh toàn bộ kiến trúc nặng. Tuy nhiên `WindSystem.update()` chạy liên tục 120Hz (ngay cả khi gió bằng 0/đứng yên) và gọi `.clear()` + vẽ lại đồ họa cờ dây nằm làm con trực tiếp của `nhaVanHoa`, liên tục làm mất hiệu lực (bust) cache render group của cả tòa nhà mỗi frame.
3. **Cách sửa an toàn**: Tách container cờ dây ra ngoài `nhaVanHoa` (đặt cùng cấp phía trên trong `nearShopsLayer`) và chỉ vẽ lại khi biên độ gió vượt ngưỡng khác 0 (hoặc xoay/nghiêng transform của sprite/geometry tĩnh thay vì gọi `.clear()` mỗi frame).
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-38` [P0] — `perfStats.beginFrame()` và `endFrame()` đều chạy TRƯỚC lúc PixiJS render -> `drawCalls` luôn bằng `0` + bọc đúp WebGL prototype
1. **Vị trí**: `src/main.ts:195-211`, `src/core/perf-stats.ts:42-152`.
2. **Lỗi bị chôn vùi**: Trong vòng ticker ở `main.ts`, cả `perfStats.beginFrame()` lẫn `perfStats.endFrame()` đều nằm trong cùng một callback chạy trước bước render của PixiJS (`app.renderer.render()`). Vì vậy bộ đếm WebGL draw call đo giữa hai mốc đó luôn bằng `0` trên `PerfHUD`. Đồng thời `installDrawCallHook()` có thể bọc đúp `WebGLRenderingContext.prototype.drawElements/drawArrays` nếu được gọi lại.
3. **Cách sửa an toàn**: Đưa `beginFrame()` vào priority trước render (`UPDATE_PRIORITY.HIGH`) và `endFrame()` vào priority sau render (`UPDATE_PRIORITY.UTILITY` / hook `postrender`), đồng thời thêm cờ `Symbol`/boolean chống bọc đúp prototype WebGL.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-39` [P0] — Sự kiện `'quality:adaptive-changed'` không có listener (DPR không bao giờ hạ) + ngưỡng `fps < 60` ép màn hình 60Hz tụt xuống `'thap'` sau 4.5s
1. **Vị trí**: `src/core/adaptive-quality.ts:9, 125, 175-205`, `src/main.ts:203`.
2. **Lỗi bị chôn vùi**: `AdaptiveQualityController` phát `'quality:adaptive-changed'` khi giảm chất lượng nhưng trong toàn dự án không có bất kỳ listener nào lắng nghe để hạ `renderer.resolution`/DPR. Tệ hơn, điều kiện đánh giá `fps < 60` quá chặt đối với màn hình 60Hz (vốn dao động tự nhiên `59.4–59.9 FPS`), khiến máy mượt vẫn bị tụt chất lượng từ `'cao'` xuống `'thap'` chỉ sau ~4.5 giây.
3. **Cách sửa an toàn**: Đăng ký listener `'quality:adaptive-changed'` trong `main.ts`/`stage.ts` để áp resolution + cấu hình hiệu ứng thực tế; đổi ngưỡng tụt chất lượng theo tỉ lệ refresh rate đo được (ví dụ `< Math.min(54, targetHz * 0.85)`) kèm hysteresis để tránh dao động.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-40` [P1] — Sai đơn vị `dt` gây chậm 60×–1000× ở UFO/Tsunami/Aura-Dog + đóng băng outro Claw + `ufo.update` xóa stretch + `suctionMaskG` chưa gắn vào stage
1. **Vị trí**: `src/modes/ufo/ufo-actor.ts:641-676, 944-947`, `src/modes/ufo/beam.ts:179, 296, 319`, `src/modes/ufo/index.ts:336-338, 462, 695, 927, 1034, 1121, 1162-1179`, `src/modes/aura-dog/index.ts:818, 900, 1074, 1181, 1309`, `src/modes/tsunami/index.ts:464, 559, 572`, `src/modes/claw/index.ts:1073-1114`.
2. **Lỗi bị chôn vùi**:
   - **UFO**: `ufo-actor.ts:641-676` chia `dt / 1000` dù caller đã truyền đơn vị giây (chậm 1000×); `ufo.update()` ghi đè hiệu ứng giãn outro ngay trong cùng frame; `suctionMaskG` (`L336-338`) được vẽ nhưng chưa bao giờ `addChild` lên stage; `buildUfo({ scale })` nhân bình phương `scale` (`L944-947`).
   - **Aura-Dog**: cộng `totalTime += dt * 0.016` trên `dt` đã tính bằng giây khiến chuyển động vòng sáng chậm 62.5×.
   - **Tsunami**: truyền `dt` (giây) vào `risingWater`/`underwater`/`bubble` vốn kỳ vọng đơn vị số frame (~1.0 ở 60fps), làm hạt/sóng chậm 60×.
   - **Claw**: pha Outro (`L1073-1114`) không gọi `slot.showcaseActor.renderClaw(elapsedSec)` khiến cổng dịch chuyển và càng gắp đứng hình hoàn toàn khi thu gọn.
3. **Cách sửa an toàn**: Quy ước thống nhất `dtSec` (giây) cho toàn bộ các hàm `update(dtSec)` của 5 chế độ; bỏ `dt / 1000` và `* 0.016` sai lệch; nhân `dtSec * 60` tại adapter của Tsunami nếu giữ công thức theo frame; thêm `renderClaw(elapsedSec)` trong outro Claw và bỏ nhân đôi `scale` trong `buildUfo()`.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-41` [P1] — Vẽ lại nặng không cache ở 120Hz (`stepFrame` lặp 2–6 lần/frame, `lakeRipples` lệch lên kính A2, `seasonal-surge` cứng `0.016s`, và `shadowBlur = 4` trong vòng lặp 29 lượt ở `db.ts`)
1. **Vị trí**: `src/world/scene.ts:1109-1124, 1175, 1194-1210, 1244`, `src/world/scene/sakura-petals.ts:111`, `src/world/neu-backdrop.ts:836-875, 921-927, 1414-1436, 1714-1718`, `src/world/scene/seasonal-props.ts:251-307, 446-469`, `src/world/scene/backdrop/water-system.ts:117-144`, `src/world/scene/backdrop/atmosphere-effects.ts:197-273`, `src/world/scene/seasonal-surge.ts:32-48, 548-561, 852, 930`, `src/world/scene/dreamy-horizon.ts:352-379`, `src/modes/aura-dog/aura-dog-actor.ts:1037-1064`, `src/world/character/pilot.ts:413-436, 629`, `src/core/db.ts:99-110`.
2. **Lỗi bị chôn vùi**:
   - `WorldScene.stepFrame` chạy vòng vật lý 120Hz (2×–6× mỗi render frame) nhưng nhét luôn các thao tác đồ họa nặng vào bên trong: `birdsGraphics.clear()`, vẽ lại 80 cánh hoa kèm gọi `store.getState()` 80 lần trong vòng lặp, và gọi `bodyContainer.sortChildren()` 3 lần/nhân vật (~270–810 lượt sort/frame), phá hủy `foregroundLayer.isRenderGroup` và `roadLayer.isRenderGroup`.
   - `lakeRipples` vẽ cao hơn mặt hồ 200px cắt ngang cửa kính Tòa A2 và vẫn vẽ lại 120Hz ngay cả khi ẩn -> phá `toaA2.isRenderGroup`.
   - `seasonal-props` gọi `Graphics.clear()` vẽ lại bướm/lá ở 120Hz (kể cả khi mảng lá rỗng) và không áp `rotation` lên lá; `water-system`/`atmosphere-effects`/`aura-dog-actor`/`pilot` vẽ lại hàng trăm stroke, hình chữ nhật toàn màn hình, râu/mây/túi/cần gạt mỗi frame.
   - `seasonal-surge` cứng `dtSec = 0.016` (chạy nhanh 2.3× ở màn 144Hz), cắt sớm `update()` tại `1000ms` dù `duration = 1300ms`, không xử lý resize giữa chừng; `dreamy-horizon.ts:352-379` `addChild(islandG)` 2 lần khiến khối đá vẽ đè lên lớp cỏ theo mùa và stencil mask phá `nearShopsLayer.isRenderGroup`.
   - `db.ts:99-110`: điểm duy nhất còn sót `ctx.shadowBlur = 4` ngay trước vòng lặp lồng nhau 29 lượt `drawImage()` rồi lập tức bị `source-in` tô trắng đè lên (lãng phí hoàn toàn chi phí blur).
3. **Cách sửa an toàn**: Tách phần dựng hình (chim, cánh hoa, gợn sóng, sắp xếp lớp) ra khỏi vòng fixed-step 120Hz để chỉ chạy 1 lần/render frame; cache cánh hoa/bướm thành `Texture` hoặc sprite pool; đọc `seasonTheme` một lần trước vòng lặp; di chuyển `lakeRipples` ra ngoài `toaA2` xuống đúng cao độ mặt hồ và bỏ qua khi ẩn; dùng `dtSec` thực cho `seasonal-surge`; bỏ `ctx.shadowBlur = 4` thừa ở `db.ts:100`.
4. **Độ rủi ro khi sửa**: Trung bình.

### `AUDIT-42` [P1] — Rò rỉ bộ nhớ GPU (`removeChildren()` không `.destroy()`, `PortalClawActor`, `img.onload` Texture) + cache kích thước `NameBubble`/`text-autofit` không làm mới khi đổi font/DPR
1. **Vị trí**: `src/world/scene.ts:651, 688, 698-702, 1056, 1435-1436, 1458-1480`, `src/modes/claw/index.ts:633, 1152-1153`, `src/world/character-builder.ts:1244-1289`, `src/world/victim-tokt-overlay.ts:15`, `src/world/name-bubble.ts:52, 58-73, 266-272`, `src/world/scene/backdrop/text-autofit.ts:79-95`.
2. **Lỗi bị chôn vùi**: Nhiều điểm dọn layer chỉ gọi `removeChildren()` mà không `.destroy({ children: true })`, làm rò rỉ geometry/buffer trên GPU sau mỗi lần resize/lượt bốc (`rebuildScene()` cũng quên dọn `colorGradeLayer` và `topmostWinnerNameHUD`); `PortalClawActor.destroy()` thiếu `{ children: true }` làm rò rỉ 6 đối tượng `Graphics` mỗi nạn nhân; `character-builder.ts` tạo `Texture.from(img)` trong callback bất đồng bộ `img.onload` mà không kiểm tra sprite đã bị hủy hay chưa; `victim-tokt-overlay.ts:15` cấp phát `backGlowGfx` không bao giờ dùng/hủy. Ở tầng chữ: `NameBubble` và `text-autofit` cache `cachedTextWidth`/`__baseWidth` vĩnh viễn, không vô hiệu hóa khi web font tải xong, khi DPR đổi, hoặc khi gọi `setText()`, còn việc bật `isRenderGroup = true` trên từng `NameBubble` xé nhỏ batch thành 30–70 GPU render group.
3. **Cách sửa an toàn**: Thay `removeChildren()` bằng helper `clearContainer(c)` gọi `child.destroy({ children: true })`; thêm `{ children: true }` cho `PortalClawActor.destroy()`; kiểm tra `destroyed` trong `img.onload` và hủy texture nếu sprite đã mất; tắt `isRenderGroup` trên từng `NameBubble`, xóa cache `cachedTextWidth`/`lastDrawnState` trong `setText()` và khi có sự kiện `fonts:ready`/đổi DPR.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-43` [P2] — Tạo mảng distortion 44.100 mẫu không cache trên main thread, `ufo-actor` tráo layer `'hatch'`/`'lights'` & vẽ lại 30 bóng tĩnh, `claw` render đúp/tick, `stylekit` sai cú pháp Pixi v7
1. **Vị trí**: `src/audio/sound-effects.ts:1320-1330, 1364-1379, 1747-1755`, `src/modes/ufo/ufo-actor.ts:241-292, 577-604`, `src/modes/claw/index.ts:848, 857`, `src/modes/ufo/index.ts:358-372, 1050-1063`, `src/world/props.ts:539`, `src/world/neu-backdrop.ts:1794-1802`, `src/world/style/stylekit.ts:179-198`.
2. **Lỗi bị chôn vùi**: `sound-effects.ts` khởi tạo `new Float32Array(44100)` tính đường cong méo tiếng trực tiếp trên main thread mỗi lần phát SFX và để lọt đuôi noise 2.5s không dừng; `ufo-actor.ts` trả tráo tên layer `'hatch'` và `'lights'` trong `getLayer()` đồng thời vẽ lại 30 vòng tròn tĩnh mỗi frame trong `updateLights()`; `claw/index.ts` gọi `renderClaw` 2 lần trong cùng một tick (`L848` & `L857`); `ufo/index.ts:1050-1063` truy cập `propsStates` không kiểm tra `.destroyed` gây crash nếu resize giữa lượt; xe bánh mì đặt scale `1.12x` lệch slot bounds ở `neu-backdrop.ts`; `stylekit.ts:179-198` gọi `.fill()` trước khi định nghĩa path (cú pháp cũ Pixi v7, không vẽ được gì trên v8).
3. **Cách sửa an toàn**: Cache mảng `Float32Array` distortion theo mức độ méo; sửa `getLayer()` và chỉ cập nhật `alpha`/`tint` của các bóng đèn UFO đã dựng sẵn; bỏ lời gọi `renderClaw` trùng; thêm guard `!prop.destroyed` trong `ufo/index.ts`; sửa thứ tự path-trước-`fill()` trong `stylekit.ts`.
4. **Độ rủi ro khi sửa**: Thấp.

---

## 6. Dead Code, Unreachable Branches & Silent Catches

### `AUDIT-44` [P1] — Toàn bộ bộ cache nền 144 FPS (`background-renderer.ts`) cùng 8 file TS và ~1.625 dòng hệ thống Arcade Claw cũ hoàn toàn không được dùng
1. **Vị trí**:
   - **9 file không thể tới từ `src/main.ts`** (xác minh bằng BFS đồ thị import kể cả side-effect import): `src/rendering/background-renderer.ts` (567 dòng — đồng thời có bug bỏ qua tham số `scale` ở `drawCornerBranchToContext`/`drawTreeToContext` và bỏ qua DPR/`neuBgOn`), `src/world/background-renderer.ts`, `src/world/character/pose-gallery.ts` (446 dòng), `src/core/perf-monitor.ts`, `src/core/index.ts`, `src/custom/index.ts`, `src/world/character/index.ts`, `src/world/creatures.ts`, `src/world/speech-manager.ts`.
   - **~1.625 dòng Arcade Claw legacy**: `src/modes/claw/claw-actor.ts`, `src/modes/claw/enclosure.ts`, `src/modes/claw/gags.ts`, `src/modes/claw/state-machine.ts` và biến/nhánh chết trong `src/modes/claw/index.ts:223-227, 637-657` (không bao giờ được khởi tạo ở runtime chính; chỉ còn export cho `?claw=still` và test cũ).
   - **Hàm/lớp chết trong file sống**: `AutoQualityGovernor` (`src/core/adaptive-quality.ts:11-65`), `processAvatarImage` (`src/core/db.ts:37-180`).
2. **Lỗi bị chôn vùi**: Phase sau đã viết lại hệ thống nền PixiJS và chuyển Claw sang `PortalClawActor` nhưng bỏ lại hàng nghìn dòng code cũ không còn ai gọi, gây hiểu nhầm rằng ứng dụng đã có bộ cache nền 144 FPS và tăng gánh nặng bảo trì/kiểm thử.
3. **Cách sửa an toàn**: Rà soát các file test trong `test/` đang import các symbol trên; quyết định rõ hoặc tích hợp lại có chủ đích, hoặc xóa sạch các file/class không còn sử dụng kèm cập nhật/gỡ test tương ứng.
4. **Độ rủi ro khi sửa**: Trung bình (cần kiểm tra phụ thuộc từ `test/` trước khi xóa).

### `AUDIT-45` [P1] — Nhánh không thể tới, 10 sự kiện `globalEventBus` phát không người nghe, file BGM thiếu, sai icon chế độ & báo cáo kiểm định giả 100% pass
1. **Vị trí**: `src/world/scene.ts:1089-1092`, `src/world/scene/backdrop/debug-modal.ts:523-530`, `src/world/neu-backdrop.ts:945-949, 1742-1749, 1930-1938`, `src/modes/pelican/pelican-actor.ts:799-810`, `src/custom/background-music.ts:48-54`, `src/ui/settings-modal.ts:211-226`, `src/main.ts:168`, `src/ui/stats-modal.ts:9, 198, 447`, `src/ui/style-inspector-modal.ts:92-98`.
2. **Lỗi bị chôn vùi**:
   - `scene.ts:1089-1092` viết `if (this.seasonalSidewalkCtrl)` ngay sau khi gán nó bằng `null` (nhánh dọn chết hoàn toàn); `debug-modal.ts:523-530` gắn listener cho `#btn-a2-show-all` không tồn tại trong HTML; `neu-backdrop.ts` và `pelican-actor.ts` dựng sẵn các khối hình học ẩn (`visible = false`) không bao giờ bật lên mỗi lần resize.
   - `custom/background-music.ts:48-54` trỏ tới `/audio/bgm/campus-lofi.mp3` không tồn tại trong `public/`; `settings-modal.ts:211-226` so sánh `id === 'dog'` thay vì `'aura-dog'` và thiếu `'tsunami'` nên hiển thị sai icon; `main.ts:168` nghe sự kiện `'round:finished'` không ai phát trong khi 10 sự kiện khác được phát ra mà không có bất kỳ listener nào.
   - `stats-modal.ts:198` luôn in cứng `"✓ Phân Phối Chuẩn & Công Bằng"` mà không hề kiểm tra `this.simSummary.isFair`; `style-inspector-modal.ts:93-95` cứng `strokeCompliance: true` và `checked || 15` nên kể cả khi không quét được phần tử nào vẫn báo 100% đạt chuẩn.
3. **Cách sửa an toàn**: Gỡ các nhánh chết và hình học ẩn vô dụng; sửa kiểm tra `isFair` trong `PickStatsModal` và bỏ giá trị giả `|| 15` ở `StyleInspectorModal`; sửa map icon mode (`'aura-dog'`, `'tsunami'`), bổ sung hoặc bỏ đường dẫn file BGM thiếu, và đồng bộ hóa tên sự kiện `'round:end'` thay cho `'round:finished'`.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-46` [P1] — 117 khối `catch {}` rỗng nuốt lỗi im lặng (gây mất dữ liệu cấu hình, lệch quỹ đạo về `{0,0}` & che giấu rò rỉ audio/IDB)
1. **Vị trí**: Tổng cộng **117** khối `catch {}` rỗng toàn `src/`, nghiêm trọng nhất tại: `src/core/roster-storage.ts:247` (7 khối), `src/core/store.ts:333, 417, 1098` (5 khối), `src/core/db.ts:26-29, 225-228`, `src/modes/ufo/index.ts:792-794, 845-847`, `src/world/style/season-themes.ts:213, 219`, `src/audio/sound-effects.ts` (40 khối), `src/audio/bgm-manager.ts` (7 khối), `src/ui/settings-modal.ts` (9 khối), `src/core/choreo.ts:634, 667`.
2. **Lỗi bị chôn vùi**:
   - `roster-storage.ts:247` & `store.ts:417` nuốt lỗi `JSON.parse` trên key cấu hình rồi lập tức ghi đè `{}` lên `localStorage`, phá hủy toàn bộ dữ liệu gốc thay vì sao lưu/cảnh báo.
   - `ufo/index.ts:792-794, 845-847` nuốt lỗi tính tọa độ và rơi về `{ x: 0, y: 0 }` khiến nạn nhân bị kéo giật về góc trên-trái màn hình.
   - `season-themes.ts:213, 219` nuốt lỗi từ HUD và toàn bộ listener `'season:changed'`; `sound-effects.ts` có tới 40 `catch {}` rỗng che giấu lỗi `RangeError` gây rò rỉ oscillator; `choreo.ts:634, 667` nuốt ngoại lệ trong pha tick cuối.
3. **Cách sửa an toàn**: Ghi log có phân mức (`console.warn` ở DEV hoặc qua logger tập trung) cho mọi nhánh `catch` xử lý dữ liệu/render/audio; riêng lỗi `JSON.parse` `localStorage` phải sao lưu chuỗi thô sang key `*_corrupt_backup` trước khi khởi tạo mặc định; bỏ fallback `{ x: 0, y: 0 }` ở UFO và dùng vị trí hiện tại của sprite.
4. **Độ rủi ro khi sửa**: Thấp.

### `AUDIT-47` [P2] — Mã nguồn trùng lặp giữa các module + lỗi regex offset âm `finish-1` & gọi đúp `onTick(1)` ở `choreo.ts`
1. **Vị trí**: `src/core/roster-storage.ts` vs `src/core/store.ts` (`normalizeGender`, `sanitizeWeight`, `DEFAULT_ROSTER_PERSONS`/`DEFAULT_PERSONS`, `KEY_ACTIVE_LIST_ID === STORAGE_KEY_ACTIVE_LIST_ID`), `src/modes/claw/index.ts:872-912`, `src/world/scene/backdrop/debug-modal.ts:605-738` vs `src/ui/style-inspector-modal.ts`, `src/core/choreo.ts:130, 656, 666`.
2. **Lỗi bị chôn vùi**: Nhiều hàm chuẩn hóa và hằng số danh sách mặc định bị nhân bản nguyên văn giữa `roster-storage.ts` và `store.ts` (dễ sửa một bên quên bên kia); `claw/index.ts:872-912` lặp lại y hệt khối 16 dòng gắn nạn nhân; `debug-modal.ts` tự xây lại một bản sao thu nhỏ của `StyleInspectorModal`. Tại `choreo.ts:130`, regex tách offset không khớp đúng số nguyên âm (ví dụ `finish-1`), còn `runSafeAnimationPhase()` gọi `onTick(1)` hai lần liên tiếp ở dòng 656 và 666.
3. **Cách sửa an toàn**: Tách các hàm chuẩn hóa/dữ liệu mặc định sang một file tiện ích chung (`src/core/roster-utils.ts`); gom khối gắn nạn nhân trong `claw/index.ts` thành helper; bỏ phần trùng lặp ở `debug-modal.ts`; sửa regex offset trong `choreo.ts:130` và đặt cờ `finalTickSent` tránh gọi đúp `onTick(1)`.
4. **Độ rủi ro khi sửa**: Thấp.
