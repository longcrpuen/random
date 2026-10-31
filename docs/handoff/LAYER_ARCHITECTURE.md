# KIẾN TRÚC PHÂN TẦNG LAYER TOÀN DIỆN — "AI BỊ HÚT?" (`LAYER_ARCHITECTURE.md`)

> **Quy tắc cốt lõi (Core Directive)**:
> Tuyệt đối không dùng các giá trị ma thuật như `999`, `9999`, `99999`, `999999` hay `9999999` trong bất kỳ mã TypeScript hay CSS nào.
> Mọi thứ tự hiển thị trên Canvas 2D / Pixi và DOM UI phải tuân thủ nghiêm ngặt Bảng Phân Tầng Chuẩn Hóa được định nghĩa tại `src/core/layer-registry.ts`.

---

## 1. BẢNG PHÂN TẦNG CANVAS 2D / PIXI (`CANVAS_LAYERS`)

| Band | Khoảng Z-Index | Tên Hằng Số | Giá Trị | Mô Tả & Quy Tắc Hiển Thị |
| :--- | :---: | :--- | :---: | :--- |
| **Band 0** | 0 – 99 | `SKY_GRADIENT` | 10 | Bầu trời chuyển sắc 4 mùa (`Spring`, `Summer`, `Autumn`, `Winter`). |
| | | `CELESTIAL_BODIES` | 20 | Mặt trời, mặt trăng, vầng dương, các chòm sao. |
| | | `DISTANT_CLOUDS` | 30 | Dải mây xa trôi bồng bềnh chân trời. |
| **Band 1** | 100 – 199 | `CITY_SILHOUETTE` | 110 | Silhouette thành phố phía xa. |
| | | `DREAMY_HORIZON_PROPS` | 140 | Chân trời mộng mơ: tháp đồng hồ pha lê, cầu tàu vượt biển mây (hiển thị khi tắt công trình NEU). |
| **Band 2** | 200 – 299 | `NEU_BUILDING_SHADOWS` | 205 | Bóng elip mềm dưới chân Hội trường A & Tòa A2 (Ẩn khi tắt BG NEU). |
| | | `NEU_HALL_A` | 210 | Tòa nhà văn hóa / Hội trường A NEU. |
| | | `NEU_A2_TOWER` | 220 | Tổ hợp công trình Tòa nhà A2 NEU. |
| | | `NEU_FORECOURT_PROPS` | 230 | Bồn hoa sảnh trước Hội trường A (Ẩn khi tắt BG NEU). |
| | | `MONUMENT_TOKT` | 250 | Đài tưởng niệm TOKT (Toán Kinh Tế). |
| | | `OCT20_MONUMENT_FX` | 260 | Hiệu ứng chúc mừng 20/10 trên đài TOKT. |
| **Band 3** | 300 – 399 | `ROAD_AND_SIDEWALK` | 310 | Lòng đường, vạch kẻ đường, gạch lát vỉa hè. |
| | | `BACK_ROW_TREES` | 340 | Hàng cây xanh / anh đào 4 mùa phía sau. |
| | | `SEASONAL_GROUND_COVER` | 360 | Đống lá rụng mùa thu, lớp tuyết phủ vỉa hè mùa đông. |
| **Band 4** | 400 – 699 | `Y_SORT_BASE` | 400 | Điểm tựa phân tầng theo tọa độ chân: `z = 400 + Math.round(footY * 0.4)`. |
| | | `Y_SORT_MAX` | 699 | Giới hạn đỉnh của đám đông & đạo cụ phố (ghế đá, trạm buýt, xe bánh mì, quầy Stanford, người tuyết NPC, chim bồ câu, gà). |
| **Band 5** | 700 – 899 | `MODE_UNDERLAY_FX` | 710 | Hiệu ứng đáy của chế độ bốc: khói rắm, nước dâng ngập, bóng UFO. |
| | | `MODE_MAIN_ACTOR` | 750 | Diễn viên chế độ: Đĩa bay UFO, Thân Bồ nông, Cụ Chó, Cổng Hư Không, Thân Sóng thần. |
| | | `MODE_CHOSEN_SPRITES` | 780 | Người được chọn: Luôn nổi trên thân Bồ nông, Cổng gắp thú và Sóng thần. |
| | | `MODE_FOREGROUND_FX` | 820 | Hiệu ứng mặt trước: Tia sét cổng Hư Không, bong bóng khí vỡ, bão hoa Cụ Chó. |
| **Band 6** | 900 – 999 | `FOREGROUND_BRANCHES` | 920 | 2 cành cây tiền cảnh góc trên màn hình đổi theo 4 mùa. |
| | | `AMBIENT_WEATHER_PARTICLES`| 950 | Cánh hoa rơi, lá thu bay, bông tuyết mùa đông rơi tiền cảnh. |
| | | `SCREEN_FLASH_AND_VIGNETTE`| 980 | Chớp sáng sấm sét, viền tối mờ điện ảnh. |
| | | `TOPMOST_SPEECH_LAYER` | 985 | Bong bóng thoại toàn cảnh. |
| | | `CAPTURED_NAME_OVERLAY` | 990 | Bảng tên người chơi bị bắt. |
| | | `TOPMOST_WINNER_PILL` | 995 | Huy hiệu tên người trúng thưởng ưu tiên tuyệt đối. |

---

## 2. BẢNG PHÂN TẦNG DOM UI Z-INDEX (`DOM_Z_INDEX`)

| Tên Hằng Số | Biến CSS Ánh Xạ | Giá Trị | Phạm Vi & Đối Tượng Sử Dụng |
| :--- | :--- | :---: | :--- |
| `CANVAS_STAGE` | `--z-canvas-stage` | 1 | Thẻ HTML5 Canvas hiển thị toàn bộ cảnh đồ họa PixiJS. |
| `FLOATING_HUD_DECOR` | `--z-floating-hud-decor`| 10 | Lớp tuyết đọng / lá rụng trang trí trên mép thanh UI. |
| `TOP_HEADER_BAR` | `--z-top-header-bar` | 100 | Thanh điều hướng trên cùng (logo, nút cài đặt, danh sách, debug). |
| `BOTTOM_CONTROL_DOCK`| `--z-bottom-control-dock`| 110 | Thanh điều khiển bốc ở đáy màn hình. |
| `DROPDOWN_POPOVER` | `--z-dropdown-popover` | 200 | Menu xổ xuống chọn chế độ, số lượng người, menu debug. |
| `TOAST_NOTIFICATION` | `--z-toast-notification`| 300 | Hộp thông báo nhỏ góc màn hình. |
| `MODAL_BACKDROP` | `--z-modal-backdrop` | 400 | Lớp nền tối mờ khi mở các hộp thoại. |
| `SETTINGS_MODAL` | `--z-settings-modal` | 410 | Bảng Cài đặt & Tùy chọn hệ thống. |
| `LIST_MODAL` | `--z-list-modal` | 420 | Bảng Danh sách người chơi. |
| `RESULT_MODAL` | `--z-result-modal` | 500 | Bảng Thông báo người trúng thưởng (ResultModal). |
| `DEBUG_INSPECTOR_MODAL`| `--z-debug-inspector-modal`| 600| Bảng Debug Nhân vật & Bảng Kiểm duyệt Layer. |
