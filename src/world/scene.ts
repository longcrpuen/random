import { Application, Container, Graphics } from 'pixi.js';
import { WORLD_COLORS, type GroundEntityContainer } from './types';
import {
  createTree,
  createLampPost,
  createTrashCan,
  createBicycle,
  createStreetSign,
  createSleepingCat,
  createCuteDog,
  createShopBuilding,
  createCloud,
} from './props';
import { CrowdManager } from './crowd';
import type { Person } from '../core/types';
import { store } from '../core/store';

/**
 * Quản lý toàn bộ thế giới phố đi bộ hoạt hình với 5 lớp Parallax và CrowdManager
 */
export class WorldScene {
  private app: Application | null = null;
  private container: HTMLElement | null = null;
  private resizeHandler: (() => void) | null = null;

  // Các lớp hiển thị theo thứ tự chiều sâu
  public skyLayer = new Container();
  public farHousesLayer = new Container();
  public nearShopsLayer = new Container();
  public streetLayer = new Container();
  public crowdManager = new CrowdManager();
  public ufoLayer = new Container();
  public debugLayer = new Graphics();

  // Danh sách các vật thể đường phố (Cây, đèn, xe đạp, chó, thùng rác)
  public propsList: Container[] = [];
  public get propsLayer(): { children: Container[] } {
    return { children: this.propsList };
  }

  // Chú chó nhỏ lon ton trên làn riêng
  public dogProp: Container | null = null;
  public dogDirection: number = 1;

  // Cờ hiển thị debug Z-order & đường chân (bật/tắt bằng phím F2)
  public showDebugZOrder: boolean = false;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  // Đám mây & chim nền chuyển động
  private clouds: { container: Container; speed: number }[] = [];
  private birdsGraphics: Graphics | null = null;
  private birdPhase: number = 0;

  // Hiệu ứng rung camera hoạt hình
  private shakeTimer: number = 0;
  private shakeDuration: number = 0;
  private shakeIntensity: number = 0;

  public async init(container: HTMLElement): Promise<Application> {
    this.container = container;

    const app = new Application();
    await app.init({
      resizeTo: container,
      backgroundColor: WORLD_COLORS.bgCream, // Tone kem nắng sớm ấm áp theo DESIGN.md
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      clearBeforeRender: true,
    });

    this.app = app;
    container.innerHTML = '';
    container.appendChild(app.canvas);

    // Xây dựng cây phân cấp các lớp hiển thị theo chuẩn A2:
    // 1. Trời & Mây
    app.stage.addChild(this.skyLayer);
    // 2. Nhà xa
    app.stage.addChild(this.farHousesLayer);
    // 3. Tiệm phố gần
    app.stage.addChild(this.nearShopsLayer);
    // 4. Lòng đường
    app.stage.addChild(this.streetLayer);
    // 5. TOÀN BỘ VẬT THỂ & NGƯỜI TRÊN MẶT ĐẤT (Sắp xếp theo đường chân footY)
    app.stage.addChild(this.crowdManager.charactersContainer);
    // 6. BONG BÓNG TÊN (Luôn nằm trên cùng, không bị che bởi cột đèn / cây / người)
    app.stage.addChild(this.crowdManager.bubblesContainer);
    // 7. Lớp Đĩa bay UFO
    app.stage.addChild(this.ufoLayer);
    // 8. Lớp Debug Z-Order (Đường chân)
    app.stage.addChild(this.debugLayer);

    // Lắng nghe phím F2 để bật/tắt Debug Z-Order
    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        this.showDebugZOrder = !this.showDebugZOrder;
        console.log(`[DEBUG Z-ORDER] ${this.showDebugZOrder ? 'BẬT' : 'TẮT'}`);
      }
    };
    window.addEventListener('keydown', this.keydownHandler);

    // Khởi tạo cảnh quan thế giới
    this.buildWorld();

    // Vòng lặp cập nhật chuyển động 60fps
    app.ticker.add((ticker) => {
      const delta = ticker.deltaTime;
      this.update(delta);
    });

    // Lắng nghe resize
    this.resizeHandler = () => {
      if (this.app) {
        this.app.resize();
        this.buildWorld();
      }
    };
    window.addEventListener('resize', this.resizeHandler);

    return app;
  }

  /**
   * Dựng cảnh nền: Mặt trời, mây, nhà xa, tiệm phố, vỉa hè, đồ vật
   */
  public buildWorld(): void {
    if (!this.app) return;

    const width = this.app.screen.width;
    const height = this.app.screen.height;
    const groundY = Math.max(320, height * 0.60);

    // 1. SKY LAYER
    this.skyLayer.removeChildren();
    this.clouds = [];

    // Mặt trời buổi sáng dịu nắng
    const sun = new Graphics();
    sun.circle(width * 0.85, 90, 48)
      .fill({ color: WORLD_COLORS.butter, alpha: 0.65 });
    sun.circle(width * 0.85, 90, 32)
      .fill(WORLD_COLORS.butter)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
    this.skyLayer.addChild(sun);

    // Đám mây trôi bồng bềnh
    const cloudConfigs = [
      { x: width * 0.15, y: 70, scale: 0.9, speed: 0.25 },
      { x: width * 0.45, y: 110, scale: 0.75, speed: 0.18 },
      { x: width * 0.75, y: 55, scale: 1.1, speed: 0.3 },
    ];
    for (const cfg of cloudConfigs) {
      const c = createCloud(cfg.scale);
      c.x = cfg.x;
      c.y = cfg.y;
      this.skyLayer.addChild(c);
      this.clouds.push({ container: c, speed: cfg.speed });
    }

    // Đàn chim xa bay lượn
    this.birdsGraphics = new Graphics();
    this.skyLayer.addChild(this.birdsGraphics);

    // 2. FAR HOUSES LAYER (Dãy nhà xa mờ nhẹ)
    this.farHousesLayer.removeChildren();
    const farG = new Graphics();
    const farStroke = { width: 1.5, color: WORLD_COLORS.strokePlum };
    const houseW = 100;
    const numFarHouses = Math.ceil(width / houseW) + 2;

    for (let i = 0; i < numFarHouses; i++) {
      const hX = (i - 1) * houseW;
      const hHeight = 80 + ((i * 47) % 60);
      const hColor = i % 2 === 0 ? 0xf5e8dd : 0xf2dfd7;

      // Thân nhà xa
      farG.roundRect(hX, groundY - 140 - hHeight, houseW - 12, hHeight + 40, 6)
        .fill(hColor)
        .stroke(farStroke);

      // Mái nhà tam giác hoặc phẳng
      if (i % 3 === 0) {
        farG.poly([
          hX - 4,
          groundY - 140 - hHeight,
          hX + (houseW - 12) / 2,
          groundY - 140 - hHeight - 24,
          hX + houseW - 8,
          groundY - 140 - hHeight,
        ])
          .fill(0xe8d0c5)
          .stroke(farStroke);
      }
    }
    this.farHousesLayer.addChild(farG);
    this.farHousesLayer.alpha = 0.85;

    // 3. NEAR SHOPS LAYER (Cửa tiệm & phố gần)
    this.nearShopsLayer.removeChildren();
    const shopThemes: ('bakery' | 'cafe' | 'flowers')[] = ['cafe', 'bakery', 'flowers'];
    const shopInterval = Math.max(340, width / 3.5);

    for (let i = 0; i < 4; i++) {
      const shopX = 60 + i * shopInterval;
      if (shopX < width + 100) {
        const theme = shopThemes[i % shopThemes.length]!;
        const shop = createShopBuilding(theme, 200, 160);
        shop.x = shopX;
        shop.y = groundY - 170;
        this.nearShopsLayer.addChild(shop);

        // Đặt chú mèo ngủ trên mái hiên tiệm bánh
        if (theme === 'bakery') {
          const cat = createSleepingCat(0.9);
          cat.x = shopX + 160;
          cat.y = groundY - 150;
          this.nearShopsLayer.addChild(cat);
        }
      }
    }

    // 4. STREET & SIDEWALK LAYER
    this.streetLayer.removeChildren();
    const streetG = new Graphics();
    const mainStroke = { width: 3, color: WORLD_COLORS.strokePlum };

    // Vỉa hè (Sidewalk)
    streetG
      .roundRect(-20, groundY - 60, width + 40, 110, 8)
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(mainStroke);

    // Kẻ vạch gạch đi bộ lát đá bo tròn
    const tileW = 50;
    for (let x = 0; x < width; x += tileW) {
      streetG.moveTo(x, groundY - 60).lineTo(x, groundY + 50).stroke({ width: 1.5, color: 0xead9cf });
    }
    streetG.moveTo(0, groundY).lineTo(width, groundY).stroke({ width: 1.5, color: 0xead9cf });

    // Lòng đường (Roadway) phía dưới
    streetG
      .rect(-20, groundY + 50, width + 40, height - (groundY + 50) + 20)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(mainStroke);

    this.streetLayer.addChild(streetG);

    // 5. PROPS (Cây xanh, đèn đường, xe đạp, biển báo, thùng rác, chó)
    for (const prop of this.propsList) {
      if (prop.parent === this.crowdManager.charactersContainer) {
        this.crowdManager.charactersContainer.removeChild(prop);
      }
      prop.destroy();
    }
    this.propsList = [];

    const assignEntity = (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet: boolean = false) => {
      const ent = c as unknown as GroundEntityContainer;
      ent.getFootY = getFootY;
      ent.entityType = type;
      ent.isPet = isPet;
      return c;
    };

    // Cây xanh lớn hai bên (điểm chân tại đáy gốc cây y + 85 * scale)
    const tree1 = createTree(1.1);
    tree1.x = 40;
    tree1.y = groundY - 30;
    assignEntity(tree1, () => tree1.y + 85 * 1.1, 'prop');

    const tree2 = createTree(1.05);
    tree2.x = width - 70;
    tree2.y = groundY - 20;
    assignEntity(tree2, () => tree2.y + 85 * 1.05, 'prop');

    // Cột đèn (điểm chân tại đế cột y + 34 * scale)
    const lamp1 = createLampPost(1.0);
    lamp1.x = width * 0.28;
    lamp1.y = groundY + 10;
    assignEntity(lamp1, () => lamp1.y + 34 * 1.0, 'prop');

    const lamp2 = createLampPost(1.0);
    lamp2.x = width * 0.72;
    lamp2.y = groundY + 15;
    assignEntity(lamp2, () => lamp2.y + 34 * 1.0, 'prop');

    // Xe đạp (điểm chân tại đáy bánh xe y + 14 * scale)
    const bicycle = createBicycle(1.0);
    bicycle.x = width * 0.28 + 36;
    bicycle.y = groundY + 16;
    assignEntity(bicycle, () => bicycle.y + 14 * 1.0, 'prop');

    // Thùng rác (điểm chân tại đáy thùng y + 16 * scale)
    const trash = createTrashCan(1.0);
    trash.x = width * 0.52;
    trash.y = groundY + 24;
    assignEntity(trash, () => trash.y + 16 * 1.0, 'prop');

    // Biển báo (điểm chân tại đáy cột y + 20 * scale)
    const sign = createStreetSign(1.0);
    sign.x = width * 0.88;
    sign.y = groundY + 12;
    assignEntity(sign, () => sign.y + 20 * 1.0, 'prop');

    // Chú chó nhỏ lon ton — đi ở làn riêng sát mép ngoài vỉa hè
    // Điểm chân y + 14 * scale. isPet = true đảm bảo luôn vẽ DƯỚI người khi đi qua cùng vị trí
    const dog = createCuteDog(0.95);
    dog.x = width * 0.58;
    dog.y = groundY + 48; // Làn riêng sát mép vỉa hè
    assignEntity(dog, () => dog.y + 14 * 0.95, 'pet', true);
    this.dogProp = dog;
    this.dogDirection = 1;

    this.propsList = [tree1, tree2, lamp1, lamp2, bicycle, trash, sign, dog];

    // Thêm toàn bộ vật thể vào charactersContainer để tham gia sắp xếp độ sâu Y-sorting
    for (const p of this.propsList) {
      this.crowdManager.charactersContainer.addChild(p);
    }

    // Cập nhật tọa độ vỉa hè cho CrowdManager
    this.crowdManager.resize(groundY, width);
  }

  /**
   * Cập nhật chuyển động từng frame (60fps)
   */
  public update(delta: number): void {
    if (!this.app) return;
    const width = this.app.screen.width;
    const height = this.app.screen.height;
    const groundY = Math.max(320, height * 0.60);

    // 1. Cập nhật mây trôi
    for (const cloud of this.clouds) {
      cloud.container.x += cloud.speed * delta;
      if (cloud.container.x > width + 100) {
        cloud.container.x = -100;
      }
    }

    // 2. Cập nhật chim lượn
    this.birdPhase += 0.04 * delta;
    if (this.birdsGraphics) {
      this.birdsGraphics.clear();
      const bx = ((this.birdPhase * 30) % (width + 200)) - 100;
      const by = 80 + Math.sin(this.birdPhase) * 15;

      const drawBird = (x: number, y: number) => {
        this.birdsGraphics!
          .moveTo(x - 8, y)
          .quadraticCurveTo(x - 4, y - 6, x, y)
          .quadraticCurveTo(x + 4, y - 6, x + 8, y)
          .stroke({ width: 2, color: WORLD_COLORS.strokePlum });
      };

      drawBird(bx, by);
      drawBird(bx - 22, by + 12);
      drawBird(bx + 18, by + 8);
    }

    // 3. Cập nhật chú chó lon ton trên làn riêng sát vỉa hè
    if (this.dogProp) {
      this.dogProp.x += this.dogDirection * 0.75 * delta;
      this.dogProp.scale.x = this.dogDirection * 0.95;
      // Nhún nhảy chân sáo khi đi
      this.dogProp.y = groundY + 48 + Math.sin(performance.now() * 0.008) * 1.8;
      if (this.dogProp.x > width * 0.88) {
        this.dogDirection = -1;
      } else if (this.dogProp.x < width * 0.12) {
        this.dogDirection = 1;
      }
    }

    // 4. Cập nhật đám đông (bước đi, bobbing, Y-sorting đường chân)
    this.crowdManager.update(delta, width);

    // 5. Cập nhật debug overlay hiển thị đường chân & Z-order
    this.updateDebugOverlay();

    // 6. Cập nhật camera shake nhẹ (nếu có)
    if (this.shakeTimer > 0) {
      this.shakeTimer -= delta * 16.6;
      if (this.shakeTimer <= 0) {
        this.app.stage.position.set(0, 0);
      } else {
        const decay = this.shakeTimer / this.shakeDuration;
        const currentAmp = this.shakeIntensity * decay;
        this.app.stage.position.set(
          (Math.random() - 0.5) * currentAmp * 2,
          (Math.random() - 0.5) * currentAmp * 2
        );
      }
    }
  }

  /**
   * Vẽ lớp debug hiển thị đường chân và thứ tự Z (bật bằng F2)
   */
  private updateDebugOverlay(): void {
    this.debugLayer.clear();
    if (!this.showDebugZOrder) return;

    const children = this.crowdManager.charactersContainer.children;
    children.forEach((child) => {
      const entity = child as unknown as GroundEntityContainer;
      const footY = entity.getFootY ? entity.getFootY() : entity.footY ?? child.y;
      const x = child.x;
      const entityType = entity.entityType || 'unknown';

      let color: number = WORLD_COLORS.mint;
      if (entityType === 'prop') color = WORLD_COLORS.butter;
      if (entityType === 'pet') color = WORLD_COLORS.accentPink;

      // Đường chân ngang
      this.debugLayer
        .moveTo(x - 22, footY)
        .lineTo(x + 22, footY)
        .stroke({ width: 2.5, color });
      this.debugLayer.circle(x, footY, 3.5).fill(color).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });

      // Nhãn số thứ tự Z
      this.debugLayer
        .roundRect(x - 14, footY - 14, 28, 12, 3)
        .fill(WORLD_COLORS.strokePlum);
    });
  }

  /**
   * Kích hoạt rung lắc camera hoạt hình có độ tắt dần tự nhiên
   */
  public shake(durationMs: number = 300, intensity: number = 4): void {
    if (!this.app) return;
    if (store.getState().config.reducedEffects) return;
    this.shakeDuration = durationMs;
    this.shakeTimer = durationMs;
    this.shakeIntensity = intensity;
  }

  /**
   * Nạp danh sách người chơi vào đám đông
   */
  public populateCrowd(persons: readonly Person[], fillerCount: number = 15): void {
    if (!this.app) return;
    const width = this.app.screen.width;
    const height = this.app.screen.height;
    const groundY = Math.max(320, height * 0.60);
    this.crowdManager.setupCrowd(persons, fillerCount, width, groundY);
  }

  public getApp(): Application | null {
    return this.app;
  }

  public destroy(): void {
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = null;
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    this.crowdManager.clear();
    if (this.app) {
      this.app.destroy(true, { children: true, texture: true });
      this.app = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
      this.container = null;
    }
  }
}

export const worldScene = new WorldScene();
