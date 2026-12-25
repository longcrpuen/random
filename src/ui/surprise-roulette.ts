import type { PickMode } from '../core/types';
import { soundEffects } from '../audio/sound-effects';

export interface SurpriseRouletteOptions {
  selectedMode: PickMode;
  eligibleModes: PickMode[];
  container?: HTMLElement;
  durationMs?: number;
  signal?: AbortSignal;
}

function waitAbortable(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export const MODE_ICONS: Record<string, string> = {
  ufo: '🛸',
  claw: '🕹️',
  tsunami: '🌊',
  pelican: '🦤',
  'aura-dog': '🐕',
};

/**
 * Hiệu ứng Vòng Quay Chọn Kiểu Bốc (Mục 3.1) cho Chế Độ "Bất Ngờ"
 * - Quay lướt qua các biểu tượng chế độ có trọng số > 0
 * - Chậm dần và dừng chính xác tại selectedMode đã chốt trước bằng RNG
 * - Thời lượng ~1.8s, to rõ cho máy chiếu, âm thanh sinh động, hiện "Hôm nay là: ...!"
 */
export async function showSurpriseRoulette(options: SurpriseRouletteOptions): Promise<void> {
  const { selectedMode, eligibleModes, container, durationMs = 1800, signal } = options;

  if (signal?.aborted) {
    return Promise.resolve();
  }

  // Fallback an toàn cho môi trường test hoặc không có DOM
  if (typeof document === 'undefined') {
    return Promise.resolve();
  }

  const rootParent = container || document.body;
  if (!rootParent) {
    return Promise.resolve();
  }

  // Danh sách các mode tham gia vòng quay (chế độ có hệ số > 0)
  const pool = eligibleModes.length > 0 ? eligibleModes : [selectedMode];

  // Tạo DOM banner vòng quay
  const banner = document.createElement('div');
  banner.className = 'surprise-intro-banner';
  banner.setAttribute('role', 'alert');
  banner.setAttribute('aria-live', 'assertive');

  const content = document.createElement('div');
  content.className = 'surprise-banner-content';

  const badge = document.createElement('span');
  badge.className = 'surprise-badge';
  badge.textContent = 'VÒNG QUAY BẤT NGỜ';

  const slotDisplay = document.createElement('div');
  slotDisplay.className = 'surprise-slot-display';

  const iconSpan = document.createElement('span');
  iconSpan.className = 'surprise-cycling-icon';
  iconSpan.textContent = MODE_ICONS[pool[0]!.id] || '';

  const titleSpan = document.createElement('span');
  titleSpan.className = 'surprise-mode-title';
  titleSpan.textContent = pool[0]!.name;

  slotDisplay.appendChild(iconSpan);
  slotDisplay.appendChild(titleSpan);

  content.appendChild(badge);
  content.appendChild(slotDisplay);
  banner.appendChild(content);

  rootParent.appendChild(banner);

  // Tạo chuỗi các bước nhảy (steps) chậm dần kết thúc đúng tại selectedMode
  const totalSteps = Math.max(12, Math.min(22, Math.floor(durationMs / 90)));
  const steps: PickMode[] = [];

  for (let i = 0; i < totalSteps - 1; i++) {
    // Luân chuyển đều qua các mode trong pool
    const cand = pool[i % pool.length]!;
    steps.push(cand);
  }
  // Bước cuối cùng bắt buộc là selectedMode đã chốt
  steps.push(selectedMode);

  // Tính toán thời gian delay cho từng bước theo hàm cubic ease-out
  // Bắt đầu nhanh (~35ms), chậm dần ở cuối (~260ms - 320ms)
  const delays: number[] = [];
  let accumulated = 0;

  for (let i = 0; i < totalSteps; i++) {
    const progress = i / (totalSteps - 1);
    // Hàm easing bậc 2.5
    const ease = Math.pow(progress, 2.5);
    const stepDelay = Math.round(35 + ease * 270);
    delays.push(stepDelay);
    accumulated += stepDelay;
  }

  // Chuẩn hóa thời gian tổng khớp với durationMs
  const scaleRatio = durationMs / (accumulated || 1);
  const normalizedDelays = delays.map((d) => Math.max(25, Math.round(d * scaleRatio)));

  try {
    // Bắt đầu âm thanh dạo đầu hồi hộp
    if (signal?.aborted) return;
    soundEffects.playSuspenseTension();

    // Thực thi animation vòng quay
    for (let idx = 0; idx < totalSteps; idx++) {
      if (signal?.aborted) return;
      const currentMode = steps[idx]!;
      const isFinalStep = idx === totalSteps - 1;

      iconSpan.textContent = MODE_ICONS[currentMode.id] || '';

      if (isFinalStep) {
        // Khi dừng lại ở mode đã chọn: Hiện to rõ "Hôm nay là: [Tên mode]!"
        titleSpan.textContent = `Hôm nay là: ${currentMode.name}!`;
        titleSpan.classList.add('surprise-revealed');
        banner.classList.add('surprise-banner-locked');

        // Phát âm thanh hân hoan chúc mừng
        soundEffects.playFanfare();
      } else {
        titleSpan.textContent = currentMode.name;
        // Phát âm thanh nhịp tick vòng quay tăng dần cao độ
        soundEffects.playWheelTick(idx / totalSteps);
      }

      await waitAbortable(normalizedDelays[idx] ?? 25, signal);
      if (signal?.aborted) return;
    }

    // Giữ lại 450ms để khán giả và máy chiếu đọc rõ chế độ đã chọn
    await waitAbortable(450, signal);
    if (signal?.aborted) return;

    // Fade out mượt mà
    banner.classList.add('fade-out');
    await waitAbortable(250, signal);
  } finally {
    // Dọn dẹp DOM node luôn chạy kể cả khi bị abort
    if (banner.parentElement) {
      banner.parentElement.removeChild(banner);
    }
  }
}
