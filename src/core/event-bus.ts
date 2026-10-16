import type { CoreEventMap } from './types';

export type EventKey = keyof CoreEventMap;
export type EventHandler<K extends EventKey> = (
  payload: CoreEventMap[K]
) => void | Promise<void>;

export class EventBus {
  // Sử dụng Map để lưu trữ danh sách handler theo từng event
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private listeners = new Map<EventKey, Set<EventHandler<any>>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private wildcardListeners = new Set<(event: EventKey, payload: any) => void>();

  /**
   * Đăng ký lắng nghe MỌI sự kiện phát đi trên bus (phục vụ bộ đếm tiến triển).
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onAny(handler: (event: EventKey, payload: any) => void): () => void {
    this.wildcardListeners.add(handler);
    return () => {
      this.wildcardListeners.delete(handler);
    };
  }

  /**
   * Đăng ký lắng nghe một sự kiện. Trả về hàm hủy đăng ký (unsubscribe).
   */
  on<K extends EventKey>(event: K, handler: EventHandler<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler);

    return () => {
      this.off(event, handler);
    };
  }

  /**
   * Đăng ký lắng nghe sự kiện một lần duy nhất.
   */
  once<K extends EventKey>(event: K, handler: EventHandler<K>): () => void {
    const unsub = this.on(event, ((payload) => {
      unsub();
      handler(payload);
    }) as EventHandler<K>);
    return unsub;
  }

  /**
   * Hủy đăng ký lắng nghe sự kiện.
   */
  off<K extends EventKey>(event: K, handler: EventHandler<K>): void {
    const set = this.listeners.get(event);
    if (set) {
      set.delete(handler);
      if (set.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  /**
   * Phát đi một sự kiện tới tất cả các hàm lắng nghe đã đăng ký.
   */
  emit<K extends EventKey>(event: K, payload: CoreEventMap[K]): void {
    if (this.wildcardListeners.size > 0) {
      for (const wildcard of Array.from(this.wildcardListeners)) {
        try {
          wildcard(event, payload);
        } catch (err) {
          console.error(`Lỗi trong wildcard listener khi nhận sự kiện "${String(event)}":`, err);
        }
      }
    }

    const set = this.listeners.get(event);
    if (set) {
      // Sao chép sang mảng để tránh lỗi nếu listener bị xóa trong lúc chạy
      const handlers = Array.from(set);
      for (const handler of handlers) {
        try {
          handler(payload);
        } catch (err) {
          console.error(`Lỗi khi xử lý sự kiện "${String(event)}":`, err);
        }
      }
    }
  }

  /**
   * Đếm tổng số listeners đang hoạt động trên bus (phục vụ engine.metrics).
   */
  getActiveListenerCount(): number {
    let count = this.wildcardListeners.size;
    for (const set of this.listeners.values()) {
      count += set.size;
    }
    return count;
  }

  /**
   * Xóa toàn bộ listeners (dùng cho test hoặc cleanup).
   */
  clear(): void {
    this.listeners.clear();
    this.wildcardListeners.clear();
  }
}

// Singleton event bus dùng cho toàn bộ ứng dụng
export const globalEventBus = new EventBus();
