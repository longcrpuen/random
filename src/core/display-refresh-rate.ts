/**
 * MODULE ĐO TẦN SỐ QUÉT MÀN HÌNH VẬT LÝ & ĐỊNH HƯỚNG MỤC TIÊU FPS (Phase 3g - Mục 5.1)
 *
 * Đo khoảng cách thời gian giữa các khung hình requestAnimationFrame liên tiếp để xác định
 * chính xác tần số quét (Hz) của màn hình người dùng (60Hz, 75Hz, 90Hz, 120Hz, 144Hz, 165Hz, 240Hz).
 *
 * NGUYÊN LÝ BẤT BIẾN:
 * Vòng lặp render của trình duyệt qua requestAnimationFrame bị khóa cứng bởi V-Sync và tần số quét
 * vật lý của màn hình. Tốc độ khung hình (FPS) hiển thị KHÔNG THỂ vượt quá tần số quét màn hình.
 * - Màn hình 60Hz: Mục tiêu là 60 FPS ổn định tuyệt đối (không giật khung hình).
 * - Màn hình 120Hz+: Mục tiêu là 120 FPS mượt mà đỉnh cao.
 */

let cachedRefreshRate: number | null = null;
let detectionPromise: Promise<number> | null = null;
let highFpsStreak = 0;
let peakObservedFps = 0;

export interface RefreshRateReport {
  hz: number;
  targetStableFps: number;
  statement: string;
}

/**
 * Phân loại tần số quét về các mốc tiêu chuẩn phần cứng
 */
export function normalizeRefreshRate(rawHz: number): number {
  if (rawHz >= 225) return 240;
  if (rawHz >= 155) return 165;
  if (rawHz >= 135) return 144;
  if (rawHz >= 110) return 120;
  if (rawHz >= 85) return 90;
  if (rawHz >= 70) return 75;
  if (rawHz >= 50) return 60;
  if (rawHz >= 25) return 30;
  return Math.round(rawHz);
}

/**
 * Đo tần số quét màn hình thực tế qua chuỗi requestAnimationFrame
 */
export function detectDisplayRefreshRate(sampleCount: number = 30): Promise<number> {
  if (cachedRefreshRate !== null) {
    return Promise.resolve(cachedRefreshRate);
  }

  if (detectionPromise) {
    return detectionPromise;
  }

  detectionPromise = new Promise<number>((resolve) => {
    // Môi trường phi trình duyệt (Node.js/Unit tests khi không có requestAnimationFrame)
    if (typeof requestAnimationFrame === 'undefined') {
      cachedRefreshRate = 60;
      resolve(60);
      return;
    }

    const deltas: number[] = [];
    let lastTime = performance.now();
    let framesCollected = 0;
    let rafId: number | null = null;
    let settled = false;

    const finalize = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      let normalized = 60;
      let rawHz = 60;
      if (deltas.length > 0) {
        // Dùng phân vị thứ 20 (p20) để bỏ qua các khung hình giật nặng lúc khởi động
        deltas.sort((a, b) => a - b);
        const p20Index = Math.floor((deltas.length - 1) * 0.2);
        const p20Delta = deltas[p20Index]!;

        rawHz = 1000 / p20Delta;
        normalized = normalizeRefreshRate(rawHz);
      }
      cachedRefreshRate = normalized;

      if (typeof window !== 'undefined') {
        (window as unknown as Record<string, unknown>).__DISPLAY_REFRESH_RATE__ = normalized;
      }

      console.info(
        `[TẦN SỐ QUÉT MÀN HÌNH] Phát hiện phần cứng: ~${Math.round(rawHz)} Hz -> Chuẩn hóa: ${normalized} Hz.`
      );
      resolve(normalized);
    };

    // AUDIT-21: Timeout dự phòng (~1500ms) để không treo RAF vô hạn khi mở tab ở nền
    let fallbackTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      fallbackTimer = null;
      finalize();
    }, 1500);

    const measure = (now: number) => {
      if (settled) return;
      const delta = now - lastTime;
      lastTime = now;

      // Bỏ qua frame đầu tiên vì có thể bị trễ do khởi động
      if (framesCollected > 0 && delta > 2 && delta < 100) {
        deltas.push(delta);
      }
      framesCollected++;

      if (deltas.length < sampleCount) {
        rafId = requestAnimationFrame(measure);
      } else {
        finalize();
      }
    };

    rafId = requestAnimationFrame(measure);
  });

  return detectionPromise;
}

/**
 * Lấy tần số quét đã phát hiện (hoặc mặc định 60Hz nếu chưa đo)
 */
export function getDetectedRefreshRate(): number {
  return cachedRefreshRate ?? 60;
}

/**
 * Tự điều chỉnh tần số quét lên cao hơn nếu FPS thực tế liên tục vượt xa mốc đo lúc khởi động
 * (chỉ nâng lên, không bao giờ hạ xuống khi giật lag).
 */
export function observeMeasuredFps(fps: number): number {
  if (Number.isFinite(fps) && fps > 5 && cachedRefreshRate !== null) {
    if (fps > cachedRefreshRate * 1.12) {
      highFpsStreak += 1;
      if (fps > peakObservedFps) {
        peakObservedFps = fps;
      }
      if (highFpsStreak >= 3) {
        const promoted = normalizeRefreshRate(peakObservedFps);
        if (promoted > cachedRefreshRate) {
          cachedRefreshRate = promoted;
          if (typeof window !== 'undefined') {
            (window as unknown as Record<string, unknown>).__DISPLAY_REFRESH_RATE__ = promoted;
          }
        }
        highFpsStreak = 0;
        peakObservedFps = 0;
      }
    } else {
      highFpsStreak = 0;
      peakObservedFps = 0;
    }
  }
  return getDetectedRefreshRate();
}

/**
 * Đặt thủ công tần số quét (cho mục đích test/benchmark)
 */
export function setDetectedRefreshRateForTesting(hz: number): void {
  cachedRefreshRate = hz;
  detectionPromise = null;
  highFpsStreak = 0;
  peakObservedFps = 0;
  if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>).__DISPLAY_REFRESH_RATE__ = hz;
  }
}

export function resetRefreshRateDetectionForTesting(): void {
  cachedRefreshRate = null;
  detectionPromise = null;
  highFpsStreak = 0;
  peakObservedFps = 0;
}

/**
 * Tạo báo cáo tần số quét chính thức
 */
export function getRefreshRateReport(): RefreshRateReport {
  const hz = getDetectedRefreshRate();
  const statement =
    hz <= 60
      ? `Màn hình hiện tại hoạt động ở tần số quét ${hz} Hz. FPS thực tế không thể vượt quá tần số quét phần cứng của màn hình (V-Sync); mục tiêu tối đa là duy trì ${hz} FPS ổn định tuyệt đối (zero-drop).`
      : `Màn hình hiện tại hoạt động ở tần số quét cao ${hz} Hz. Mục tiêu đồ họa là duy trì ${Math.min(hz, 120)} - ${hz} FPS siêu mượt mà.`;

  return {
    hz,
    targetStableFps: hz,
    statement,
  };
}
