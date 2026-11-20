import { Container } from 'pixi.js';

export type ToaA2LayerId =
  | 'towerBase'            // 1. Khối tháp nền & Skybridge
  | 'cylindricalTower'     // 2. Tháp trụ cầu thang tròn bên sườn
  | 'greenGlass'           // 3. Mặt kính xanh + lưới ô kính + giếng trời
  | 'stepsLobby'           // 4. Bậc thềm & hàng cột sảnh đón tầng trệt
  | 'lakeAndReflection'    // 5. Hồ nước khuôn viên & phản chiếu Tòa A2
  | 'trees'                // 6. Cây xanh khuôn viên (cọ ven hồ & bồn hoa)
  | 'neuSign';             // 7. Biển hiệu "NEU" trên đỉnh tháp

export interface ToaA2LayerManifestItem {
  id: ToaA2LayerId;
  name: string;
  order: number; // 1 to 7 (từ dưới lên)
  description: string;
}

/**
 * MANIFEST THỨ TỰ LỚP TÒA NHÀ THẾ KỶ A2 (TỪ DƯỚI LÊN TRÊN)
 * Bắt buộc tuân thủ theo docs/phases/3f-backdrop.md
 */
export const TOA_A2_LAYER_MANIFEST: readonly ToaA2LayerManifestItem[] = [
  {
    id: 'towerBase',
    name: 'Khối tháp nền',
    order: 1,
    description: 'Thân hai khối tháp tường kem nắng sớm và cầu nối skybridge trên cao',
  },
  {
    id: 'cylindricalTower',
    name: 'Tháp trụ',
    order: 2,
    description: 'Tháp cầu thang hình trụ tròn bo cong bên sườn phải và mái vòm',
  },
  {
    id: 'greenGlass',
    name: 'Mặt kính xanh',
    order: 3,
    description: 'Mặt dựng kính xanh ngọc aqua, lưới khung chia ô kính mullion và ô giếng trời chữ U',
  },
  {
    id: 'stepsLobby',
    name: 'Bậc thềm',
    order: 4,
    description: 'Đại sảnh đón tầng trệt, hàng cột chịu lực và bậc thềm tam cấp vươn xuống sân',
  },
  {
    id: 'lakeAndReflection',
    name: 'Hồ nước + phản chiếu',
    order: 5,
    description: 'Bờ kè đá bo tròn, lòng hồ xanh ngọc mát mắt, mảng phản chiếu bóng tòa nhà và cụm hoa súng',
  },
  {
    id: 'trees',
    name: 'Cây xanh',
    order: 6,
    description: 'Hàng cây cọ vươn cao ven hồ và các cụm bồn hoa điểm xuyết',
  },
  {
    id: 'neuSign',
    name: 'Biển "NEU" trên đỉnh',
    order: 7,
    description: 'Hộp biển hiệu màu xanh thương hiệu và chữ NEU màu trắng trên đỉnh tháp',
  },
] as const;

/**
 * Quản lý các lớp đồ họa của Tòa A2 hỗ trợ debug xem từng lớp
 */
export class ToaA2LayerManager {
  private layers = new Map<ToaA2LayerId, Container>();
  public rootContainer = new Container();

  constructor() {
    this.rootContainer.label = 'ToaA2_Complex';
  }

  /**
   * Đăng ký một container lớp đồ họa
   */
  public registerLayer(id: ToaA2LayerId, container: Container): void {
    container.label = `A2_Layer_${id}`;
    this.layers.set(id, container);
  }

  /**
   * Lấy container của một lớp
   */
  public getLayer(id: ToaA2LayerId): Container | undefined {
    return this.layers.get(id);
  }

  /**
   * Bật / tắt hiển thị của một lớp cụ thể
   */
  public setLayerVisibility(id: ToaA2LayerId, visible: boolean): void {
    const layer = this.layers.get(id);
    if (layer) {
      layer.visible = visible;
    }
  }

  /**
   * Lấy trạng thái hiển thị của một lớp
   */
  public getLayerVisibility(id: ToaA2LayerId): boolean {
    const layer = this.layers.get(id);
    return layer ? layer.visible : false;
  }

  /**
   * Chế độ cô lập lớp (Solo / Isolate layer): Chỉ hiển thị duy nhất lớp được chỉ định để kiểm tra
   * Truyền null để hiển thị lại toàn bộ các lớp bình thường.
   */
  public isolateLayer(targetId: ToaA2LayerId | null): void {
    for (const [id, layer] of this.layers.entries()) {
      if (targetId === null) {
        layer.visible = true;
      } else {
        layer.visible = id === targetId;
      }
    }
  }

  /**
   * Khôi phục hiển thị toàn bộ 7 lớp
   */
  public showAllLayers(): void {
    for (const layer of this.layers.values()) {
      layer.visible = true;
    }
  }

  /**
   * Lấy danh sách toàn bộ manifest kèm trạng thái hiện tại
   */
  public getManifestWithState(): Array<ToaA2LayerManifestItem & { visible: boolean }> {
    return TOA_A2_LAYER_MANIFEST.map((item) => ({
      ...item,
      visible: this.getLayerVisibility(item.id),
    }));
  }

  public clear(): void {
    this.layers.clear();
    if ((this.rootContainer as any).destroyed) {
      this.rootContainer = new Container();
      this.rootContainer.label = 'ToaA2_Complex';
    } else {
      const oldChildren = this.rootContainer.removeChildren();
      for (const c of oldChildren) {
        if (c && !(c as any).destroyed) {
          c.destroy({ children: true });
        }
      }
    }
  }
}

export const toaA2LayerManager = new ToaA2LayerManager();
