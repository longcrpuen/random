import { Container, Graphics } from 'pixi.js';
import { store } from '../core/store';
import { WORLD_COLORS, type GroundEntityContainer } from './types';
import { backdropRegistry } from './scene/backdrop/reactive-registry';
export { backdrop } from './scene/backdrop';
export type { BackdropController, BackdropEffectName, BackdropEffectOptions } from './scene/backdrop';
import { StyleKit, STROKE_COLOR } from './style/stylekit';
import { createAutoFitText } from './scene/backdrop/text-autofit';
import {
  toaA2LayerManager,
  TOA_A2_LAYER_MANIFEST,
  type ToaA2LayerId,
} from './scene/backdrop/a2-layers';
export { toaA2LayerManager, TOA_A2_LAYER_MANIFEST };
export type { ToaA2LayerId };

import {
  allocateSidewalkSlots,
  computeAABBOverlapRatio,
  extractContainerWorldBounds,
  measureMaxSidewalkPropsOverlap,
  type SidewalkSlotItem,
  type SidewalkLayoutOptions,
  type SidewalkPlacedResult,
} from './scene/sidewalk-slots';
export {
  allocateSidewalkSlots,
  computeAABBOverlapRatio,
  extractContainerWorldBounds,
  measureMaxSidewalkPropsOverlap,
};
export type { SidewalkSlotItem, SidewalkLayoutOptions, SidewalkPlacedResult };

import {
  createStoneBench,
  createTeaStand,
  createCuteBus,
  createFlowerBed,
  createFlowerPot,
  createCherryBlossomTree,
} from './props';
import { createTOKTSignatureMonument, type TOKTMonumentController } from './tokt-monument';
import { SeasonThemeManager, type SeasonThemeId } from './style/season-themes';
import { createDreamyPoeticHorizon, type DreamyPoeticHorizonController } from './scene/dreamy-horizon';
import { CANVAS_LAYERS } from '../core/layer-registry';

/**
 * HẰNG SỐ DẤU ẤN VĂN HÓA & LỊCH SỬ ĐẠI HỌC KINH TẾ QUỐC DÂN (NEU)
 * VÀ LỄ HỘI TRI ÂN NGÀY PHỤ NỮ VIỆT NAM 20/10
 */
export const NEU_ANNIVERSARY_TEXT = '70 NĂM NEU 1956-2026';
export const NEU_BUS_STOP_TEXT = '207 GIẢI PHÓNG';
export const STANFORD_SIGN_TEXT = 'Stanford Phố Vọng';
export const HALL_A_NAME = 'HỘI TRƯỜNG A';
export const TRIBUTE_TEXT = 'Chúc mừng 20/10';

/**
 * Biến toàn cục và hàm chuyển đổi Băng rôn Tri ân 20/10
 */
let _tributeBannerActive: boolean = false;
let _tributeBannerContainerRef: Container | null = null;
let _toktCelebrationRef: Container | null = null;
let _warmPinkTributeOverlayRef: Container | null = null;

export function isTributeBannerActive(): boolean {
  return _tributeBannerActive;
}

export function registerToktCelebrationRef(c: Container | null): void {
  _toktCelebrationRef = c;
  if (_toktCelebrationRef) {
    const isTokt = typeof store !== 'undefined' ? Boolean(store.getState()?.config?.toktMode) : true;
    _toktCelebrationRef.visible = Boolean(_tributeBannerActive && isTokt);
  }
}

export function setTributeBanner(active: boolean): void {
  _tributeBannerActive = active;
  if (_tributeBannerContainerRef) {
    _tributeBannerContainerRef.visible = active;
  }
  if (_toktCelebrationRef) {
    const isTokt = typeof store !== 'undefined' ? Boolean(store.getState()?.config?.toktMode) : true;
    _toktCelebrationRef.visible = Boolean(active && isTokt);
  }
  if (_warmPinkTributeOverlayRef) {
    _warmPinkTributeOverlayRef.visible = active;
    const tributeOverlay = _warmPinkTributeOverlayRef as Container & {
      syncTributeVisibility?: (visible: boolean) => void;
    };
    if (typeof tributeOverlay.syncTributeVisibility === 'function') {
      tributeOverlay.syncTributeVisibility(active);
    }
  }
  if (typeof window !== 'undefined' && window.dispatchEvent) {
    window.dispatchEvent(new CustomEvent('tribute-banner:changed', { detail: { active } }));
  }
}

/**
 * Điều khiển bật / tắt từng lớp của Tòa A2 để debug
 */
export function setToaA2LayerVisibility(id: ToaA2LayerId, visible: boolean): void {
  toaA2LayerManager.setLayerVisibility(id, visible);
}

export function isolateToaA2Layer(id: ToaA2LayerId | null): void {
  toaA2LayerManager.isolateLayer(id);
}

export function showAllToaA2Layers(): void {
  toaA2LayerManager.showAllLayers();
}

/**
 * 4V-10: CẤU TRÚC PHÂN CẤP CHA - CON 3 CẤP CHO BACKGROUND NEU (BG NEU):
 * - Cấp 1 (Root): neuCampusRoot (BG NEU - Bật/Tắt Tất Cả)
 * - Cấp 2 (2 Nhánh Tòa Nhà):
 *   + toaA2Root: Toàn bộ Tòa A2
 *   + nhaVanHoaRoot: Toàn bộ Nhà Văn Hóa / Hội trường A
 * - Cấp 3 (Chi tiết từng tòa nhà):
 *   + Tòa A2: 7 lớp theo manifest (towerBase, cylindricalTower, greenGlass, stepsLobby, lakeAndReflection, trees, neuSign)
 *   + Nhà Văn Hóa: 6 lớp (nvh_shadow, nvh_wallsPillars, nvh_redRoof, nvh_bannersSigns, nvh_stairsDoors, nvh_buntingFlags)
 */
export interface NhaVanHoaLayerManifestItem {
  id: string;
  name: string;
  order: number;
  description: string;
}

export const NHA_VAN_HOA_LAYER_MANIFEST: readonly NhaVanHoaLayerManifestItem[] = [
  { id: 'nvh_shadow', name: 'Bóng đổ nền', order: 1, description: 'Bóng đổ mềm mại chân Nhà Văn Hóa' },
  { id: 'nvh_wallsPillars', name: 'Tường vàng & Cột trụ', order: 2, description: 'Khối tường vàng bơ ấm áp và hàng đại cột Ionic' },
  { id: 'nvh_redRoof', name: 'Mái tam giác & Phù điêu', order: 3, description: 'Khối trán tường mái tam giác và huy hiệu phù điêu' },
  { id: 'nvh_bannersSigns', name: 'Biển hiệu & Băng rôn', order: 4, description: 'Biển Hội Trường A và dải băng rôn kỉ niệm' },
  { id: 'nvh_stairsDoors', name: 'Cửa chính & Bậc thềm', order: 5, description: 'Cửa vòm đại sảnh và bậc thềm tam cấp' },
  { id: 'nvh_buntingFlags', name: 'Cờ dây trang trí', order: 6, description: 'Dây cờ tam giác đỏ - vàng chăng ngang mặt tiền' },
];

export class NhaVanHoaLayerManager {
  public rootContainer = new Container();
  private layers = new Map<string, Container>();

  public clear(): void {
    this.layers.clear();
    if (this.rootContainer.destroyed) {
      this.rootContainer = new Container();
    } else {
      const oldChildren = this.rootContainer.removeChildren();
      for (const c of oldChildren) {
        if (c && !c.destroyed) {
          c.destroy({ children: true });
        }
      }
    }
  }

  public registerLayer(id: string, container: Container): void {
    this.layers.set(id, container);
  }

  public getLayer(id: string): Container | undefined {
    return this.layers.get(id);
  }

  public setLayerVisibility(id: string, visible: boolean): void {
    const l = this.layers.get(id);
    if (l) l.visible = visible;
  }
}
export const nhaVanHoaLayerManager = new NhaVanHoaLayerManager();

export interface NEUCampusHierarchyState {
  bgNeuEnabled: boolean;
  toaA2Enabled: boolean;
  nhaVanHoaEnabled: boolean;
  a2Details: Record<string, boolean>;
  nvhDetails: Record<string, boolean>;
}

const A2_KEY_MAP: Record<string, ToaA2LayerId[]> = {
  a2_shadow: ['lakeAndReflection'],
  a2_mainBody: ['towerBase', 'cylindricalTower'],
  a2_glassBridge: ['greenGlass'],
  a2_roofSign: ['neuSign'],
  a2_entrance: ['stepsLobby'],
  a2_treesLights: ['trees'],
  towerBase: ['towerBase'],
  cylindricalTower: ['cylindricalTower'],
  greenGlass: ['greenGlass'],
  stepsLobby: ['stepsLobby'],
  lakeAndReflection: ['lakeAndReflection'],
  trees: ['trees'],
  neuSign: ['neuSign'],
};

const NVH_KEY_MAP: Record<string, string[]> = {
  nvh_shadow: ['nvh_shadow'],
  nvh_wallsPillars: ['nvh_wallsPillars'],
  nvh_redRoof: ['nvh_redRoof'],
  nvh_bannersSigns: ['nvh_bannersSigns'],
  nvh_stairsDoors: ['nvh_stairsDoors'],
  nvh_buntingFlags: ['nvh_buntingFlags'],
};

export const campusHierarchyState: NEUCampusHierarchyState = {
  bgNeuEnabled: true,
  toaA2Enabled: true,
  nhaVanHoaEnabled: true,
  a2Details: {
    towerBase: true,
    cylindricalTower: true,
    greenGlass: true,
    stepsLobby: true,
    lakeAndReflection: true,
    trees: true,
    neuSign: true,
  },
  nvhDetails: {
    nvh_shadow: true,
    nvh_wallsPillars: true,
    nvh_redRoof: true,
    nvh_bannersSigns: true,
    nvh_stairsDoors: true,
    nvh_buntingFlags: true,
  },
};

let activeNeuCampusRoot: Container | null = null;
let activeToaA2Root: Container | null = null;
let activeNhaVanHoaRoot: Container | null = null;
let activeNvhForecourt: Container | null = null;
let activeA2Forecourt: Container | null = null;
let activeDreamyHorizonController: DreamyPoeticHorizonController | null = null;
let activeLakeRipplesRef: Graphics | null = null;
let activeSkylineRedraw: (() => void) | null = null;

export function registerCampusHierarchyRoots(
  campusRoot: Container | null,
  toaA2Root: Container | null,
  nhaVanHoaRoot: Container | null,
  nvhForecourt: Container | null = null,
  a2Forecourt: Container | null = null,
  dreamyHorizon: DreamyPoeticHorizonController | null = null,
  lakeRipples: Graphics | null = null
): void {
  activeNeuCampusRoot = campusRoot;
  activeToaA2Root = toaA2Root;
  activeNhaVanHoaRoot = nhaVanHoaRoot;
  activeNvhForecourt = nvhForecourt;
  activeA2Forecourt = a2Forecourt;
  activeDreamyHorizonController = dreamyHorizon;
  activeLakeRipplesRef = lakeRipples;
  syncCampusHierarchyVisibility();
}

export function syncCampusHierarchyVisibility(): void {
  const isMasterOn = campusHierarchyState.bgNeuEnabled;

  if (activeNeuCampusRoot) {
    activeNeuCampusRoot.visible = isMasterOn;
  }
  if (activeToaA2Root) {
    activeToaA2Root.visible = isMasterOn && campusHierarchyState.toaA2Enabled;
  }
  if (activeNhaVanHoaRoot) {
    activeNhaVanHoaRoot.visible = isMasterOn && campusHierarchyState.nhaVanHoaEnabled;
  }
  if (activeNvhForecourt) {
    activeNvhForecourt.visible = isMasterOn && campusHierarchyState.nhaVanHoaEnabled;
  }
  if (activeA2Forecourt) {
    activeA2Forecourt.visible = isMasterOn && campusHierarchyState.toaA2Enabled;
  }
  if (activeLakeRipplesRef) {
    activeLakeRipplesRef.visible =
      isMasterOn &&
      campusHierarchyState.toaA2Enabled &&
      campusHierarchyState.a2Details.lakeAndReflection !== false;
  }
  if (activeDreamyHorizonController) {
    activeDreamyHorizonController.syncVisibility(
      isMasterOn,
      campusHierarchyState.nhaVanHoaEnabled,
      campusHierarchyState.toaA2Enabled
    );
  }
  if (activeSkylineRedraw) {
    activeSkylineRedraw();
  }

  for (const [k, v] of Object.entries(campusHierarchyState.a2Details)) {
    const layerIds = A2_KEY_MAP[k] || [k as ToaA2LayerId];
    for (const lid of layerIds) {
      toaA2LayerManager.setLayerVisibility(lid, isMasterOn && campusHierarchyState.toaA2Enabled && v);
    }
  }

  for (const [k, v] of Object.entries(campusHierarchyState.nvhDetails)) {
    const layerIds = NVH_KEY_MAP[k] || [k];
    for (const lid of layerIds) {
      nhaVanHoaLayerManager.setLayerVisibility(lid, isMasterOn && campusHierarchyState.nhaVanHoaEnabled && v);
    }
  }
}

export function setBgNeuMasterVisible(visible: boolean): void {
  campusHierarchyState.bgNeuEnabled = visible;
  campusHierarchyState.toaA2Enabled = visible;
  campusHierarchyState.nhaVanHoaEnabled = visible;
  for (const k of Object.keys(campusHierarchyState.a2Details)) {
    campusHierarchyState.a2Details[k] = visible;
  }
  for (const k of Object.keys(campusHierarchyState.nvhDetails)) {
    campusHierarchyState.nvhDetails[k] = visible;
  }
  syncCampusHierarchyVisibility();
}

export function setBuildingGroupVisible(building: 'toaA2' | 'nhaVanHoa', visible: boolean): void {
  if (building === 'toaA2') {
    campusHierarchyState.toaA2Enabled = visible;
    for (const k of Object.keys(campusHierarchyState.a2Details)) {
      campusHierarchyState.a2Details[k] = visible;
    }
  } else {
    campusHierarchyState.nhaVanHoaEnabled = visible;
    for (const k of Object.keys(campusHierarchyState.nvhDetails)) {
      campusHierarchyState.nvhDetails[k] = visible;
    }
  }
  campusHierarchyState.bgNeuEnabled =
    campusHierarchyState.toaA2Enabled || campusHierarchyState.nhaVanHoaEnabled;
  syncCampusHierarchyVisibility();
}

export function setBuildingDetailLayerVisible(
  building: 'toaA2' | 'nhaVanHoa',
  detailKey: string,
  visible: boolean
): void {
  if (building === 'toaA2') {
    // AUDIT-03: ánh xạ alias ở đầu vào setter sang khóa chuẩn.
    const canonicalKeys = A2_KEY_MAP[detailKey] || [detailKey];
    for (const ck of canonicalKeys) campusHierarchyState.a2Details[ck] = visible;
    const a2Keys = ['towerBase', 'cylindricalTower', 'greenGlass', 'stepsLobby', 'lakeAndReflection', 'trees', 'neuSign'];
    campusHierarchyState.toaA2Enabled = a2Keys.some((k) => campusHierarchyState.a2Details[k]);
  } else {
    campusHierarchyState.nvhDetails[detailKey] = visible;
    campusHierarchyState.nhaVanHoaEnabled = Object.values(campusHierarchyState.nvhDetails).some(Boolean);
  }
  campusHierarchyState.bgNeuEnabled =
    campusHierarchyState.toaA2Enabled || campusHierarchyState.nhaVanHoaEnabled;
  syncCampusHierarchyVisibility();
}

export function getCampusHierarchyState(): NEUCampusHierarchyState {
  return campusHierarchyState;
}

if (typeof window !== 'undefined') {
  window.addEventListener('app:toggle-bg-neu', (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail && typeof detail.enabled === 'boolean') {
      setBgNeuMasterVisible(detail.enabled);
    }
  });
}

/**
 * 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Đại học Kinh tế Quốc dân)
 * Phong cách Pháp cổ điển đặc trưng: tường vàng bơ, hàng cột lớn, mái tam giác,
 * ban công vòm tròn, bậc thềm tam cấp, cờ đỏ và băng rôn kỷ niệm 70 năm & 20/10.
 * 100% đường nét chuẩn StyleKit với viền mận #6B3A5B.
 * 4V-10: Chia 6 lớp con qua nhaVanHoaLayerManager.
 */
export function createNhaVanHoa(scale: number = 1): Container {
  nhaVanHoaLayerManager.clear();
  const root = nhaVanHoaLayerManager.rootContainer;
  root.label = 'nhaVanHoaRoot';

  const h = 210 * scale;
  const w = 340 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // LỚP 1: BÓNG ĐỔ NỀN (nvh_shadow)
  const layerShadow = new Container();
  layerShadow.label = 'nvh_shadow';
  const gShadow = new Graphics();
  gShadow.ellipse(w / 2, h + 3 * scale, w * 0.48, 7 * scale)
    .fill({ color: 0x562B46, alpha: 0.18 });
  layerShadow.addChild(gShadow);
  nhaVanHoaLayerManager.registerLayer('nvh_shadow', layerShadow);
  root.addChild(layerShadow);

  // LỚP 2: TƯỜNG VÀNG & CỘT TRỤ (nvh_wallsPillars)
  const layerWallsPillars = new Container();
  layerWallsPillars.label = 'nvh_wallsPillars';
  const gWalls = new Graphics();
  gWalls.roundRect(0, 40 * scale, w, h - 40 * scale, 8 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Tầng 2: Ban công vòm tròn (4 vòm cửa kiểu Pháp)
  const archW = 44 * scale;
  const archH = 50 * scale;
  const archStartX = 38 * scale;
  const archSpacing = 68 * scale;

  for (let i = 0; i < 4; i++) {
    const ax = archStartX + i * archSpacing;
    const ay = 52 * scale;
    gWalls.roundRect(ax, ay, archW, archH, 8 * scale)
      .fill(0xf4ce66)
      .stroke(inner);
    gWalls.roundRect(ax + 6 * scale, ay + 12 * scale, archW - 12 * scale, archH - 12 * scale, 4 * scale)
      .fill(0x562b46)
      .stroke(inner);
  }

  // Lan can ban công sắt mỹ thuật màu mận đậm
  gWalls.roundRect(24 * scale, 98 * scale, w - 48 * scale, 12 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);
  for (let x = 32 * scale; x < w - 36 * scale; x += 10 * scale) {
    gWalls.moveTo(x, 100 * scale).lineTo(x, 110 * scale).stroke(inner);
  }

  // Hàng đại cột Ionic bề thế
  const colW = 16 * scale;
  const colBaseW = 24 * scale;
  const colStartY = 42 * scale;
  const colEndY = 175 * scale;
  const colPositions = [
    30 * scale,
    102 * scale,
    174 * scale,
    246 * scale,
  ];

  for (const cx of colPositions) {
    gWalls.roundRect(cx - 3 * scale, colStartY, colW + 6 * scale, 10 * scale, 3 * scale)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(inner);
    gWalls.rect(cx, colStartY + 10 * scale, colW, colEndY - colStartY - 24 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(inner);
    gWalls.moveTo(cx + colW / 2, colStartY + 12 * scale)
      .lineTo(cx + colW / 2, colEndY - 16 * scale)
      .stroke({ ...inner, color: 0xe6bf55, width: 1.5 * scale });
    gWalls.roundRect(cx - (colBaseW - colW) / 2, colEndY - 14 * scale, colBaseW, 14 * scale, 3 * scale)
      .fill(0x8c4a6e)
      .stroke(inner);
  }
  layerWallsPillars.addChild(gWalls);
  nhaVanHoaLayerManager.registerLayer('nvh_wallsPillars', layerWallsPillars);
  root.addChild(layerWallsPillars);

  // LỚP 3: MÁI NGÓI ĐỎ & PHÙ ĐIÊU (nvh_redRoof)
  const layerRedRoof = new Container();
  layerRedRoof.label = 'nvh_redRoof';
  const gRoof = new Graphics();
  const pedTopX = w / 2;
  const pedTopY = 4 * scale;
  const pedLeftX = 10 * scale;
  const pedRightX = w - 10 * scale;
  const pedBaseY = 42 * scale;

  gRoof.poly([
    pedLeftX, pedBaseY,
    pedTopX, pedTopY,
    pedRightX, pedBaseY,
  ])
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  gRoof.poly([
    pedLeftX + 16 * scale, pedBaseY - 4 * scale,
    pedTopX, pedTopY + 12 * scale,
    pedRightX - 16 * scale, pedBaseY - 4 * scale,
  ])
    .stroke(inner);

  gRoof.circle(pedTopX, pedTopY + 22 * scale, 10 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);
  gRoof.circle(pedTopX, pedTopY + 22 * scale, 6 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke({ ...inner, width: 1.2 * scale });
  layerRedRoof.addChild(gRoof);
  nhaVanHoaLayerManager.registerLayer('nvh_redRoof', layerRedRoof);
  root.addChild(layerRedRoof);

  // LỚP 4: CỬA CHÍNH & BẬC THỀM (nvh_stairsDoors)
  const layerStairsDoors = new Container();
  layerStairsDoors.label = 'nvh_stairsDoors';
  const gStairs = new Graphics();
  for (let i = 0; i < 3; i++) {
    const dx = 58 * scale + i * 72 * scale;
    const dy = 120 * scale;
    gStairs.roundRect(dx, dy, 48 * scale, 55 * scale, 6 * scale)
      .fill(0x4a233e)
      .stroke(outer);
  }

  const steps = 4;
  for (let s = 0; s < steps; s++) {
    const stepW = w + 16 * scale + s * 16 * scale;
    const stepH = 8 * scale;
    const stepX = (w - stepW) / 2;
    const stepY = h - 35 * scale + s * stepH;

    gStairs.roundRect(stepX, stepY, stepW, stepH + 2 * scale, 3 * scale)
      .fill(s % 2 === 0 ? 0x9c5b40 : 0xb57052)
      .stroke(inner);
  }
  layerStairsDoors.addChild(gStairs);
  nhaVanHoaLayerManager.registerLayer('nvh_stairsDoors', layerStairsDoors);
  root.addChild(layerStairsDoors);

  // LỚP 5: BIỂN HIỆU & BĂNG RÔN (nvh_bannersSigns)
  const layerBannersSigns = new Container();
  layerBannersSigns.label = 'nvh_bannersSigns';

  const hallABoxW = 44 * scale;
  const hallABoxH = 22 * scale;
  const hallABoxX = 14 * scale;
  const hallABoxY = 115 * scale;
  const hallAG = new Graphics();
  hallAG.roundRect(hallABoxX, hallABoxY, hallABoxW, hallABoxH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(inner);
  layerBannersSigns.addChild(hallAG);

  const labelHallA = createAutoFitText(HALL_A_NAME, {
    maxWidth: hallABoxW - 6 * scale,
    maxHeight: hallABoxH - 4 * scale,
    initialFontSize: 7.5 * scale,
    minFontSize: 5 * scale,
    fill: WORLD_COLORS.butter,
    fontWeight: '800',
  });
  labelHallA.x = hallABoxX + hallABoxW / 2;
  labelHallA.y = hallABoxY + hallABoxH / 2;
  layerBannersSigns.addChild(labelHallA);

  const bannerContainer = new Container();
  const bannerW = 200 * scale;
  const bannerH = 24 * scale;
  const bannerX = (w - bannerW) / 2;
  const bannerY = 86 * scale;
  const bannerG = new Graphics();

  bannerG.roundRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(outer);
  bannerG.roundRect(-bannerW / 2 + 3 * scale, -bannerH / 2 + 2.5 * scale, bannerW - 6 * scale, bannerH - 5 * scale, 2 * scale)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.butter });

  bannerContainer.addChild(bannerG);
  bannerContainer.x = bannerX + bannerW / 2;
  bannerContainer.y = bannerY + bannerH / 2;

  const labelAnniversary = createAutoFitText(NEU_ANNIVERSARY_TEXT, {
    maxWidth: bannerW - 14 * scale,
    maxHeight: bannerH - 4 * scale,
    initialFontSize: 10 * scale,
    minFontSize: 6 * scale,
    fill: WORLD_COLORS.butter,
    fontWeight: '800',
    letterSpacing: 0.5 * scale,
  });
  bannerContainer.addChild(labelAnniversary);
  layerBannersSigns.addChild(bannerContainer);

  const tributeBannerContainer = new Container();
  const tributeW = 160 * scale;
  const tributeH = 20 * scale;
  const tributeG = new Graphics();

  tributeG.roundRect(-tributeW / 2, -tributeH / 2, tributeW, tributeH, 4 * scale)
    .fill(WORLD_COLORS.accentLotus)
    .stroke(outer);
  tributeG.roundRect(-tributeW / 2 + 2 * scale, -tributeH / 2 + 2 * scale, tributeW - 4 * scale, tributeH - 4 * scale, 2 * scale)
    .stroke({ width: 1.2 * scale, color: 0xffffff });

  tributeG.circle(-tributeW / 2 + 6 * scale, 0, 3 * scale).fill(WORLD_COLORS.butter);
  tributeG.circle(tributeW / 2 - 6 * scale, 0, 3 * scale).fill(WORLD_COLORS.butter);

  tributeBannerContainer.addChild(tributeG);
  tributeBannerContainer.x = bannerX + bannerW / 2;
  tributeBannerContainer.y = bannerY + bannerH + 14 * scale;
  tributeBannerContainer.visible = _tributeBannerActive;
  _tributeBannerContainerRef = tributeBannerContainer;

  const tributeLabel = createAutoFitText(TRIBUTE_TEXT, {
    maxWidth: tributeW - 24 * scale,
    maxHeight: tributeH - 4 * scale,
    initialFontSize: 9.5 * scale,
    minFontSize: 6 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  tributeBannerContainer.addChild(tributeLabel);
  layerBannersSigns.addChild(tributeBannerContainer);

  nhaVanHoaLayerManager.registerLayer('nvh_bannersSigns', layerBannersSigns);
  root.addChild(layerBannersSigns);

  // LỚP 6: CỜ DÂY TRANG TRÍ (nvh_buntingFlags)
  const layerBunting = new Container();
  layerBunting.label = 'nvh_buntingFlags';
  const buntingG = new Graphics();
  const numFlags = 12;
  const flagSpan = (w - 30 * scale) / numFlags;

  let lastWindStrength = -1;
  let lastWindPhase = -1;

  const renderBunting = (windStrength: number = 0, phase: number = 0) => {
    if (windStrength === 0 && lastWindStrength === 0) {
      return;
    }
    if (Math.abs(windStrength - lastWindStrength) < 0.001 && Math.abs(phase - lastWindPhase) < 0.001) {
      return;
    }
    lastWindStrength = windStrength;
    lastWindPhase = phase;
    buntingG.clear();
    const sagBase = 11 * scale;
    const windLift = Math.sin(phase * 3.5) * 6 * scale * windStrength;

    buntingG.moveTo(15 * scale, 48 * scale)
      .quadraticCurveTo(w / 2, 60 * scale + windLift, w - 15 * scale, 48 * scale)
      .stroke({ width: 2 * scale, color: STROKE_COLOR });

    for (let f = 0; f < numFlags; f++) {
      const fx = 18 * scale + f * flagSpan;
      const t = f / numFlags;
      const baseFy = 48 * scale + Math.sin(t * Math.PI) * sagBase;
      const flagFlutterY = Math.sin(phase * 4.2 + f * 0.9) * 5 * scale * windStrength;
      const flagFlutterX = Math.cos(phase * 3.0 + f * 0.7) * 4 * scale * windStrength;
      const fy = baseFy + flagFlutterY;
      const fColor = f % 2 === 0 ? WORLD_COLORS.dangerSoft : WORLD_COLORS.butter;

      buntingG.poly([
        fx, fy,
        fx + flagSpan * 0.8, fy + 1 * scale,
        fx + flagSpan * 0.4 + flagFlutterX, fy + 14 * scale + flagFlutterY,
      ])
        .fill(fColor)
        .stroke(inner);
    }
  };
  renderBunting(0, 0);
  layerBunting.addChild(buntingG);
  nhaVanHoaLayerManager.registerLayer('nvh_buntingFlags', layerBunting);
  root.addChild(layerBunting);
  (root as Container & { buntingContainer?: Container }).buntingContainer = layerBunting;

  backdropRegistry.registerBunting({
    setWind: (windStrength, phase) => {
      if (Math.abs(windStrength) <= 0.001) {
        if (lastWindStrength !== 0) {
          renderBunting(0, 0);
          bannerContainer.rotation = 0;
          tributeBannerContainer.rotation = 0;
        }
        return;
      }
      renderBunting(windStrength, phase);
      bannerContainer.rotation = Math.sin(phase * 2.2) * 0.035 * windStrength;
      tributeBannerContainer.rotation = Math.cos(phase * 2.0) * 0.04 * windStrength;
    },
    reset: () => {
      if (lastWindStrength === 0) return;
      renderBunting(0, 0);
      bannerContainer.rotation = 0;
      tributeBannerContainer.rotation = 0;
    },
  });

  backdropRegistry.registerLandmark('nhaVanHoa', root);
  return root;
}

/**
 * 2. TÒA NHÀ THẾ KỶ A2 (Đại học Kinh tế Quốc dân)
 * Kiến trúc hiện đại hoành tráng: phân chia 7 lớp rõ ràng theo đúng Manifest từ dưới lên:
 * 1. Khối tháp nền & Skybridge
 * 2. Tháp trụ cầu thang tròn
 * 3. Mặt kính xanh + lưới ô kính + giếng trời + đèn phản ứng
 * 4. Bậc thềm & hàng cột sảnh đón tầng trệt
 * 5. Hồ nước khuôn viên & phản chiếu Tòa A2
 * 6. Cây xanh (cọ ven hồ & bồn hoa)
 * 7. Biển hiệu "NEU" trên đỉnh tháp
 */
export function createToaA2(scale: number = 1): Container {
  toaA2LayerManager.clear();
  const root = toaA2LayerManager.rootContainer;
  const h = 260 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // --- THÔNG SỐ KHỐI THÁP 1 & 2 ---
  const t1W = 145 * scale;
  const t1H = 240 * scale;
  const t1X = 20 * scale;
  const t1Y = 15 * scale;

  const bridgeX = t1X + t1W - 6 * scale;
  const bridgeY = t1Y + 80 * scale;
  const bridgeW = 48 * scale;
  const bridgeH = 36 * scale;

  const t2W = 210 * scale;
  const t2H = 225 * scale;
  const t2X = bridgeX + bridgeW - 6 * scale;
  const t2Y = 30 * scale;

  // =========================================================================
  // LỚP 1: KHỐI THÁP NỀN (TOWER BASE & SKYBRIDGE)
  // =========================================================================
  const layerTowerBase = new Container();
  const gBase = new Graphics();

  // Thân tháp 1 tường kem nắng sớm
  gBase.roundRect(t1X, t1Y, t1W, t1H, 6 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // Skybridge cầu nối thư viện trên cao
  gBase.roundRect(bridgeX, bridgeY, bridgeW, bridgeH, 3 * scale)
    .fill(0xa7ece0)
    .stroke(outer);
  // Khung giằng chéo chịu lực của cầu nối (Truss)
  gBase.moveTo(bridgeX, bridgeY).lineTo(bridgeX + bridgeW, bridgeY + bridgeH).stroke(inner);
  gBase.moveTo(bridgeX, bridgeY + bridgeH).lineTo(bridgeX + bridgeW, bridgeY).stroke(inner);

  // Thân tháp 2 tường kem nắng sớm
  gBase.roundRect(t2X, t2Y, t2W, t2H, 8 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // Mái che vòm cong nhẹ hiện đại trên đỉnh tháp 2
  gBase.poly([
    t2X - 8 * scale, t2Y,
    t2X + t2W * 0.45, t2Y - 14 * scale,
    t2X + t2W + 6 * scale, t2Y - 4 * scale,
    t2X + t2W, t2Y + 8 * scale,
    t2X, t2Y + 8 * scale,
  ])
    .fill(0x562b46)
    .stroke(outer);

  layerTowerBase.addChild(gBase);
  toaA2LayerManager.registerLayer('towerBase', layerTowerBase);
  root.addChild(layerTowerBase);

  // =========================================================================
  // LỚP 2: THÁP TRỤ CẦU THANG TRÒN BÊN SƯỜN PHẢI (CYLINDRICAL TOWER)
  // Sửa hình học bằng hình trụ chuẩn: hình chữ nhật bo + elip đỉnh,
  // loại bỏ hoàn toàn đường arc hở gây stroke chéo lòi ra bất thường.
  // =========================================================================
  const layerCylindrical = new Container();
  const gCyl = new Graphics();

  const cylX = t2X + t2W - 24 * scale;
  const cylY = 22 * scale;
  const cylW = 55 * scale;
  const cylH = 235 * scale;

  const capRx = cylW / 2 - 1 * scale;
  const capRy = 9 * scale;
  const capCx = cylX + cylW / 2;
  const capCy = cylY + capRy;

  // 1. Thân hình trụ chữ nhật bo đáy và sườn
  gCyl.roundRect(cylX, cylY + capRy, cylW, cylH - capRy, 10 * scale)
    .fill(0xf4eae3)
    .stroke(outer);

  // 2. Mái vòm nắp elip đỉnh tháp chuẩn xác (closed shape, không gây đường chéo)
  gCyl.ellipse(capCx, capCy, capRx, capRy)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Gờ nắp trang trí elip tầng trong
  gCyl.ellipse(capCx, capCy, capRx - 3 * scale, capRy * 0.65)
    .fill(0xede0d8)
    .stroke(inner);

  // 3. Đai chia tầng bo cong theo hình trụ (tạo chiều sâu 2.5D)
  const band1Y = cylY + cylH * 0.38;
  const band2Y = cylY + cylH * 0.70;
  gCyl.ellipse(capCx, band1Y, capRx, capRy * 0.5).stroke(inner);
  gCyl.ellipse(capCx, band2Y, capRx, capRy * 0.5).stroke(inner);

  // 4. Nan sọc đứng thông gió chạy dài theo thân trụ (vẽ trong một path duy nhất)
  const startY = capCy + capRy + 4 * scale;
  const endY = cylY + cylH - 12 * scale;
  for (let lx = cylX + 10 * scale; lx < cylX + cylW - 8 * scale; lx += 9 * scale) {
    gCyl.moveTo(lx, startY)
      .lineTo(lx, endY);
  }
  gCyl.stroke(inner);

  layerCylindrical.addChild(gCyl);
  toaA2LayerManager.registerLayer('cylindricalTower', layerCylindrical);
  root.addChild(layerCylindrical);

  // =========================================================================
  // LỚP 3: MẶT KÍNH XANH AQUA & CỬA SỔ PHẢN ỨNG (GREEN GLASS & WINDOWS)
  // =========================================================================
  const layerGreenGlass = new Container();
  const gGlass = new Graphics();

  // Kính tháp 1
  const glass1W = t1W - 36 * scale;
  const glass1H = t1H - 50 * scale;
  const glass1X = t1X + 18 * scale;
  const glass1Y = t1Y + 36 * scale;

  gGlass.roundRect(glass1X, glass1Y, glass1W, glass1H, 4 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Lưới khung kính tháp 1 (Mullion grid)
  const cols1 = 4;
  const rows1 = 8;
  const cellW1 = glass1W / cols1;
  const cellH1 = glass1H / rows1;

  for (let col = 1; col < cols1; col++) {
    gGlass.moveTo(glass1X + col * cellW1, glass1Y)
      .lineTo(glass1X + col * cellW1, glass1Y + glass1H)
      .stroke(inner);
  }
  for (let row = 1; row < rows1; row++) {
    gGlass.moveTo(glass1X, glass1Y + row * cellH1)
      .lineTo(glass1X + glass1W, glass1Y + row * cellH1)
      .stroke(inner);
  }

  // Kính tháp 2
  const glass2W = t2W - 46 * scale;
  const glass2H = t2H - 56 * scale;
  const glass2X = t2X + 16 * scale;
  const glass2Y = t2Y + 28 * scale;

  gGlass.roundRect(glass2X, glass2Y, glass2W, glass2H, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Ô giếng trời / vòm kính chữ U khoét lõm đặc trưng của Tòa A2
  gGlass.roundRect(glass2X + glass2W * 0.28, glass2Y + 12 * scale, glass2W * 0.44, glass2H * 0.42, 6 * scale)
    .fill(0x75d8ca)
    .stroke(inner);

  // Lưới ô cửa kính tháp 2
  const cols2 = 6;
  const rows2 = 7;
  const cellW2 = glass2W / cols2;
  const cellH2 = glass2H / rows2;

  for (let cIdx = 1; cIdx < cols2; cIdx++) {
    gGlass.moveTo(glass2X + cIdx * cellW2, glass2Y)
      .lineTo(glass2X + cIdx * cellW2, glass2Y + glass2H)
      .stroke(inner);
  }
  for (let rIdx = 1; rIdx < rows2; rIdx++) {
    gGlass.moveTo(glass2X, glass2Y + rIdx * cellH2)
      .lineTo(glass2X + glass2W, glass2Y + rIdx * cellH2)
      .stroke(inner);
  }

  layerGreenGlass.addChild(gGlass);

  // Cửa sổ hoạt hình phát sáng (sáng/tối từng ô khi blackout / flicker)
  const windowsG = new Graphics();
  const renderWindows = (flickerRate: number = 0, isBlackout: boolean = false) => {
    windowsG.clear();
    if (isBlackout && flickerRate <= 0.1) return;

    for (let col = 0; col < cols1; col++) {
      for (let row = 0; row < rows1; row++) {
        const seed = (col * 17 + row * 23) % 10;
        let lit = false;
        if (flickerRate > 0) {
          lit = Math.sin(col * 3 + row * 7 + Date.now() * 0.01) > (0.6 - flickerRate * 0.8);
        } else {
          lit = seed === 2 || seed === 6 || seed === 8;
        }
        if (lit) {
          const wx = glass1X + col * cellW1 + 2 * scale;
          const wy = glass1Y + row * cellH1 + 2 * scale;
          windowsG.roundRect(wx, wy, cellW1 - 4 * scale, cellH1 - 4 * scale, 2 * scale)
            .fill({ color: flickerRate > 0 ? 0xffea8a : 0xbdf5ea, alpha: flickerRate > 0 ? 0.85 : 0.45 });
        }
      }
    }

    for (let cIdx = 0; cIdx < cols2; cIdx++) {
      for (let rIdx = 0; rIdx < rows2; rIdx++) {
        const seed = (cIdx * 19 + rIdx * 31) % 11;
        let lit = false;
        if (flickerRate > 0) {
          lit = Math.cos(cIdx * 5 + rIdx * 11 + Date.now() * 0.01) > (0.6 - flickerRate * 0.8);
        } else {
          lit = seed === 1 || seed === 5 || seed === 9;
        }
        if (lit) {
          const wx = glass2X + cIdx * cellW2 + 2 * scale;
          const wy = glass2Y + rIdx * cellH2 + 2 * scale;
          windowsG.roundRect(wx, wy, cellW2 - 4 * scale, cellH2 - 4 * scale, 2 * scale)
            .fill({ color: flickerRate > 0 ? 0xffea8a : 0xbdf5ea, alpha: flickerRate > 0 ? 0.85 : 0.45 });
        }
      }
    }
  };
  renderWindows(0, false);
  layerGreenGlass.addChild(windowsG);

  toaA2LayerManager.registerLayer('greenGlass', layerGreenGlass);
  root.addChild(layerGreenGlass);

  // =========================================================================
  // LỚP 4: BẬC THỀM & HÀNG CỘT SẢNH ĐÓN TẦNG TRỆT (STEPS & LOBBY)
  // =========================================================================
  const layerStepsLobby = new Container();
  const gSteps = new Graphics();

  // Hàng cột đại sảnh đón tầng trệt
  const lobbyH = 32 * scale;
  const lobbyY = t2Y + t2H - lobbyH;
  for (let colIdx = 0; colIdx < 5; colIdx++) {
    const lcx = glass2X + 10 * scale + colIdx * 30 * scale;
    gSteps.roundRect(lcx, lobbyY, 8 * scale, lobbyH, 2 * scale)
      .fill(0xffffff)
      .stroke(inner);
  }

  // Bậc thềm tam cấp vươn xuống sân
  const numA2Steps = 3;
  const stepBaseW = t2W * 0.75;
  const stepBaseX = t2X + 10 * scale;
  const stepBaseY = t2Y + t2H - 4 * scale;

  for (let s = 0; s < numA2Steps; s++) {
    const sw = stepBaseW + s * 14 * scale;
    const sh = 5 * scale;
    const sx = stepBaseX - s * 7 * scale;
    const sy = stepBaseY + s * sh;
    gSteps.roundRect(sx, sy, sw, sh + 2 * scale, 2.5 * scale)
      .fill(s % 2 === 0 ? 0xd6c2b4 : 0xe8dbcf)
      .stroke(inner);
  }

  layerStepsLobby.addChild(gSteps);
  toaA2LayerManager.registerLayer('stepsLobby', layerStepsLobby);
  root.addChild(layerStepsLobby);

  // =========================================================================
  // LỚP 5: HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU A2 (LAKE & REFLECTION)
  // =========================================================================
  const layerLake = new Container();
  const lakeW = 340 * scale;
  const lakeH = 28 * scale;
  const lakeContainer = createCampusLake(lakeW, lakeH);
  lakeContainer.x = t1X + 10 * scale;
  lakeContainer.y = t2Y + t2H + 4 * scale;
  layerLake.addChild(lakeContainer);

  toaA2LayerManager.registerLayer('lakeAndReflection', layerLake);
  root.addChild(layerLake);

  // =========================================================================
  // LỚP 6: CÂY XANH VEN HỒ (TREES & FLOWER BEDS)
  // =========================================================================
  const layerTrees = new Container();
  layerTrees.label = 'trees';
  // Bồn hoa ven bờ kè hồ
  const flowerBed = createFlowerBed(lakeW * 0.5, scale);
  flowerBed.x = lakeContainer.x + lakeW * 0.25;
  flowerBed.y = lakeContainer.y + 6 * scale;
  layerTrees.addChild(flowerBed);

  // 4I-02: campusCherryTree ẩn hoàn toàn khỏi view để không bay lơ lửng ngang tầng 4 Tòa A2,
  // nhưng bảo toàn cấu trúc layerTrees cho các module tham chiếu:
  const campusCherryTree = createCherryBlossomTree(scale * 0.92, 'young', undefined, 6);
  campusCherryTree.label = 'campusCherryTree';
  campusCherryTree.visible = false;
  campusCherryTree.renderable = false;
  layerTrees.addChild(campusCherryTree);

  toaA2LayerManager.registerLayer('trees', layerTrees);
  root.addChild(layerTrees);

  // =========================================================================
  // LỚP 7: BIỂN HIỆU "NEU" TRÊN ĐỈNH THÁP (NEU SIGN CONTAINER)
  // =========================================================================
  const layerNeuSign = new Container();
  const signBoxW = 60 * scale;
  const signBoxH = 18 * scale;
  const signBoxX = t1X + (t1W - signBoxW) / 2;
  const signBoxY = t1Y + 6 * scale;

  const neuSignBox = new Graphics();
  neuSignBox.roundRect(signBoxX, signBoxY, signBoxW, signBoxH, 4 * scale)
    .fill(0x3d70b2) // Xanh thương hiệu NEU
    .stroke(inner);
  layerNeuSign.addChild(neuSignBox);

  // Auto-fit text "NEU"
  const neuText = createAutoFitText('NEU', {
    maxWidth: signBoxW - 8 * scale,
    maxHeight: signBoxH - 4 * scale,
    initialFontSize: 12 * scale,
    fill: 0xffffff,
    fontWeight: '800',
    letterSpacing: 2 * scale,
  });
  neuText.x = signBoxX + signBoxW / 2;
  neuText.y = signBoxY + signBoxH / 2;
  layerNeuSign.addChild(neuText);

  toaA2LayerManager.registerLayer('neuSign', layerNeuSign);
  root.addChild(layerNeuSign);

  // --- ĐĂNG KÝ VỚI BACKDROP REGISTRY ---
  backdropRegistry.registerLandmark('toaA2', root);
  backdropRegistry.registerWindowsGrid({
    setFlicker: (flickerRate, isBlackout) => renderWindows(flickerRate, isBlackout),
    reset: () => renderWindows(0, false),
  });
  backdropRegistry.registerSign('neu', {
    container: layerNeuSign,
    setFlicker: (flickerRate, isBlackout) => {
      layerNeuSign.alpha = isBlackout ? (flickerRate > 0.3 ? 0.75 : 0.15) : (1.0 - flickerRate * 0.45);
    },
    reset: () => {
      layerNeuSign.alpha = 1.0;
    },
  });

  return root;
}

/**
 * 3. HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU XANH (Campus Reflecting Lake)
 */
export function createCampusLake(width: number = 380, height: number = 70): Container {
  const c = new Container();
  const g = new Graphics();
  const outer = StyleKit.getOuterStrokeOptions(height);
  const inner = StyleKit.getInnerStrokeOptions(height);

  // Bờ kè đá bo tròn bao quanh hồ
  g.roundRect(0, 0, width, height, 16)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Lòng hồ nước xanh bạc hà mát rượi
  const lakePadding = 5;
  g.roundRect(lakePadding, lakePadding, width - lakePadding * 2, height - lakePadding * 2, 12)
    .fill(0x82ded1)
    .stroke(inner);

  // Mảng phản chiếu mờ ảo của Tòa A2 trên mặt nước
  g.roundRect(width * 0.2, lakePadding + 3, width * 0.55, height * 0.48, 6)
    .fill({ color: 0x99e8dc, alpha: 0.65 });

  // Vài lá sen / súng bập bềnh & bông hoa sen hồng đào tri ân
  const drawLilyPad = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(0x56a699).stroke({ width: 1, color: STROKE_COLOR });
    g.circle(x - 2, y - 2, r * 0.45).fill(WORLD_COLORS.accentPink);
  };

  drawLilyPad(width * 0.12, height * 0.55, 6.5);
  drawLilyPad(width * 0.16, height * 0.42, 5);
  drawLilyPad(width * 0.85, height * 0.48, 6);
  drawLilyPad(width * 0.89, height * 0.62, 4.5);

  c.addChild(g);
  return c;
}

/**
 * 4. QUÁN NƯỚC "STANFORD PHỐ VỌNG" VỈA HÈ (TEXT AUTO-FIT)
 */
export function createStanfordPhoVongStall(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 75 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Mái bạt sọc hồng đào & kem
  const awW = 100 * scale;
  const awH = 24 * scale;
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);
  for (let sx = -awW / 2; sx < awW / 2; sx += 20 * scale) {
    g.rect(sx, -50 * scale, 10 * scale, awH).fill(WORLD_COLORS.bgCream);
  }
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale).stroke(outer);

  // Biển hiệu gỗ "Stanford Phố Vọng" (mở rộng width: 96*scale, height: 20*scale)
  const signW = 96 * scale;
  const signH = 20 * scale;
  const signX = -signW / 2;
  const signY = -22 * scale;

  g.roundRect(signX, signY, signW, signH, 5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Chiếc bàn trà đá thấp
  g.roundRect(-22 * scale, 4 * scale, 44 * scale, 12 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(outer);
  g.roundRect(-18 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(STROKE_COLOR);
  g.roundRect(12 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(STROKE_COLOR);

  // Ấm tích trà xanh & đĩa hướng dương
  g.roundRect(-14 * scale, -2 * scale, 10 * scale, 8 * scale, 3 * scale).fill(WORLD_COLORS.mint).stroke(inner);
  g.circle(8 * scale, 2 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke(inner);

  // 2 Chiếc ghế nhựa lùn vỉa hè
  const drawStool = (x: number, y: number, color: number) => {
    g.roundRect(x - 9 * scale, y, 18 * scale, 6 * scale, 2 * scale).fill(color).stroke(inner);
    g.rect(x - 7 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(inner);
    g.rect(x + 4 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(inner);
  };
  drawStool(-36 * scale, 14 * scale, WORLD_COLORS.mint);
  drawStool(36 * scale, 14 * scale, WORLD_COLORS.accentPink);

  c.addChild(g);

  // Chữ trên biển hiệu dùng Text Auto-Fit căn chính giữa tâm
  const signText = createAutoFitText(STANFORD_SIGN_TEXT, {
    maxWidth: signW - 10 * scale,
    maxHeight: signH - 4 * scale,
    initialFontSize: 9.5 * scale,
    minFontSize: 5 * scale,
    fontFamily: '"Be Vietnam Pro", sans-serif',
    fill: STROKE_COLOR,
    fontWeight: '700',
  });
  signText.x = Math.round(signX + signW / 2);
  signText.y = Math.round(signY + signH / 2 + 0.5 * scale);
  c.addChild(signText);

  backdropRegistry.registerLandmark('stanfordStall', c);
  backdropRegistry.registerSign('stanford', {
    container: c,
    setFlicker: (flickerRate, isBlackout) => {
      c.alpha = isBlackout ? (flickerRate > 0.3 ? 0.75 : 0.25) : (1.0 - flickerRate * 0.4);
    },
    reset: () => {
      c.alpha = 1.0;
    },
  });

  return c;
}

/**
 * 5. TRẠM XE BUÝT "207 GIẢI PHÓNG" (TEXT AUTO-FIT)
 */
export function createBusStopShelter(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 85 * scale;
  const w = 110 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Cột đỡ khung thép
  g.rect(12 * scale, 0, 6 * scale, h).fill(STROKE_COLOR);
  g.rect(w - 18 * scale, 6 * scale, 6 * scale, h - 6 * scale).fill(STROKE_COLOR);

  // Mái che cong nhẹ màu xanh mint
  g.roundRect(0, -10 * scale, w, 14 * scale, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // 4Z-13: Khung pano / bảng tên trạm xe buýt viền gọn gàng ngay dưới mái che
  const panelW = w - 24 * scale;
  const panelH = 15 * scale;
  const panelX = 12 * scale;
  const panelY = 5 * scale;
  g.roundRect(panelX, panelY, panelW, panelH, 3.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);

  // Vách kính sau trong suốt (bắt đầu dưới bảng tên)
  const glassY = panelY + panelH + 2 * scale;
  const glassH = h - glassY - 6 * scale;
  g.roundRect(14 * scale, glassY, w - 28 * scale, glassH, 4 * scale)
    .fill({ color: 0xffffff, alpha: 0.6 })
    .stroke(inner);

  // Ghế chờ bằng gỗ
  g.roundRect(20 * scale, h - 28 * scale, w - 40 * scale, 8 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(inner);

  // Biển tròn cắm bên cạnh trạm xe buýt
  const poleX = w + 12 * scale;
  const signCircleY = -24 * scale;
  g.rect(poleX - 2 * scale, signCircleY, 4 * scale, h - signCircleY).fill(STROKE_COLOR);
  g.circle(poleX, signCircleY, 15 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);
  g.circle(poleX, signCircleY, 12 * scale)
    .fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);

  // Auto-fit text "207" trên biển tròn: căn chính giữa tâm hình tròn + 0.5px
  const busText = createAutoFitText('207', {
    maxWidth: 20 * scale,
    maxHeight: 18 * scale,
    initialFontSize: 9.5 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  busText.x = Math.round(poleX);
  busText.y = Math.round(signCircleY + 0.5 * scale);
  c.addChild(busText);

  // Auto-fit text "207 GIẢI PHÓNG" chính giữa pano bảng tên trạm
  const stopText = createAutoFitText(NEU_BUS_STOP_TEXT, {
    maxWidth: panelW - 10 * scale,
    maxHeight: panelH - 3 * scale,
    initialFontSize: 8.0 * scale,
    minFontSize: 5 * scale,
    fill: STROKE_COLOR,
    fontWeight: '800',
  });
  stopText.x = Math.round(panelX + panelW / 2);
  stopText.y = Math.round(panelY + panelH / 2 + 0.5 * scale);
  c.addChild(stopText);

  // 4Z-04: Lớp tuyết đọng trên mái trạm xe buýt 207 khi mùa đông
  const snowRoofG = new Graphics();
  snowRoofG.label = 'snowRoofG';
  snowRoofG
    .roundRect(-2 * scale, -13 * scale, w + 4 * scale, 7 * scale, 3.5 * scale)
    .fill(0xffffff)
    .stroke({ color: 0x90caf9, width: 1.2 * scale });
  c.addChild(snowRoofG);

  const updateSeasonBusStop = (season?: SeasonThemeId) => {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');
    snowRoofG.visible = sId === 'winter';
  };
  (c as Container & { updateSeason?: typeof updateSeasonBusStop }).updateSeason = updateSeasonBusStop;
  updateSeasonBusStop();

  backdropRegistry.registerLandmark('busStop', c);
  return c;
}

/**
 * 6. DÃY NHÀ XA & ĐƯỜNG CHÂN TRỜI HÀ NỘI (MỞ RỘNG VÔ TẬN CHO 21:9 & 32:9)
 */
export function createDistantHanoiSkyline(width: number, plazaTopY: number): Container {
  const c = new Container();
  c.label = 'distantHanoiSkyline';
  const g = new Graphics();
  c.addChild(g);

  const redrawSkyline = () => {
    g.clear();
    const isMasterOn = campusHierarchyState.bgNeuEnabled;
    const isHallAOn = isMasterOn && campusHierarchyState.nhaVanHoaEnabled;
    const isA2On = isMasterOn && campusHierarchyState.toaA2Enabled;

    const inner = StyleKit.getInnerStrokeOptions(60);
    const houseW = 85;
    const startX = -500;
    const endX = Math.max(width + 600, 4500);

    // 5A-04: Nếu cả 2 công trình NEU đều ẩn (bgNeu === false):
    // Thay thế toàn bộ các khối chữ nhật thô cứng bằng Dải Núi Mờ Sương & Biển Mây Đa Lớp
    if (!isHallAOn && !isA2On) {
      // 1. Dãy núi mờ sương (Pastel Misty Horizon Hills)
      const mountainH = 65;
      g.moveTo(startX, plazaTopY - 105)
        .bezierCurveTo(startX + 300, plazaTopY - 105 - mountainH, startX + 700, plazaTopY - 80 - mountainH, startX + 1100, plazaTopY - 105);
      for (let mx = startX + 1100; mx < endX; mx += 800) {
        g.bezierCurveTo(mx + 250, plazaTopY - 105 - mountainH * 0.9, mx + 550, plazaTopY - 95 - mountainH * 1.1, mx + 800, plazaTopY - 105);
      }
      g.lineTo(endX, plazaTopY - 50)
        .lineTo(startX, plazaTopY - 50)
        .closePath()
        .fill({ color: 0xe8eaf6, alpha: 0.75 })
        .stroke({ color: 0xc5cae9, width: 1.5 });

      // 2. Biển mây bồng bềnh chân trời (Cloud Sea)
      g.moveTo(startX, plazaTopY - 90);
      for (let cx = startX; cx < endX; cx += 220) {
        g.bezierCurveTo(cx + 60, plazaTopY - 108, cx + 160, plazaTopY - 108, cx + 220, plazaTopY - 90);
      }
      g.lineTo(endX, plazaTopY - 50)
        .lineTo(startX, plazaTopY - 50)
        .closePath()
        .fill({ color: 0xfdf7f4, alpha: 0.85 })
        .stroke({ color: 0xf3e5f5, width: 1.2 });

      return;
    }

    // 5A-04: Khi có ít nhất 1 tòa nhà NEU bật:
    // Vẽ các khối nhà cao tầng xa mờ, nhưng KHÔNG vẽ đè lên vùng Tháp Đồng Hồ (x < width * 0.36 khi Hall A ẩn)
    // hay Đảo Mây / Cầu Tàu (x > width * 0.64 khi A2 ẩn)
    const totalSpan = endX - startX;
    const numBlocks = Math.ceil(totalSpan / houseW) + 2;

    for (let i = 0; i < numBlocks; i++) {
      const hx = startX + i * houseW;
      if (!isHallAOn && hx < width * 0.36) continue;
      if (!isA2On && hx > width * 0.64) continue;

      const hHeight = 55 + ((i * 37) % 50);
      const hColor = i % 2 === 0 ? 0xf7ede6 : 0xf2ded6;

      g.roundRect(hx, plazaTopY - 105 - hHeight, houseW - 10, hHeight + 45, 5)
        .fill(hColor)
        .stroke(inner);

      if (i % 2 === 1) {
        g.moveTo(hx + houseW / 2, plazaTopY - 105 - hHeight)
          .lineTo(hx + houseW / 2, plazaTopY - 117 - hHeight)
          .stroke(inner);
      }
    }
  };

  activeSkylineRedraw = redrawSkyline;
  redrawSkyline();

  c.alpha = 0.78;
  c.isRenderGroup = true;
  return c;
}

/**
 * LỚP PHỦ HỒNG ẤM TRI ÂN PHỤ NỮ (WARM PINK TRIBUTE OVERLAY)
 * Tạo tông màu hồng phấn nhẹ nhàng tinh tế phủ lên cảnh quan,
 * tôn vinh ngày 20/10 mà vẫn giữ nguyên màu vàng bơ của Hội trường A và kính xanh A2.
 */
export function createWarmPinkTributeOverlay(
  width: number,
  height: number,
  tributeActive: boolean = _tributeBannerActive || Boolean(store.getState()?.config?.tributeBanner)
): Container {
  const c = new Container();
  c.label = 'WarmPinkTributeOverlay';
  const g = new Graphics();
  c.addChild(g);

  // Mở rộng vô tận cho 21:9 và siêu rộng
  const minX = -600;
  const maxX = Math.max(width + 600, 4500);
  const w = maxX - minX;

  const drawTributeHearts = (active: boolean) => {
    g.clear();
    c.visible = Boolean(active);
    if (!active) return;

    // Lớp tint hồng kem ấm áp rất nhẹ
    g.rect(minX, 0, w, height)
      .fill({ color: 0xffeaf2, alpha: 0.07 });

    // Vài trái tim nhỏ xinh xắn bay bổng nhẹ nhàng trong không trung
    const drawFloatingHeart = (x: number, y: number, s: number) => {
      g.circle(x - 3 * s, y - 2 * s, 3 * s).fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
      g.circle(x + 3 * s, y - 2 * s, 3 * s).fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
      g.moveTo(x - 6 * s, y - 1 * s)
        .lineTo(x, y + 6 * s)
        .lineTo(x + 6 * s, y - 1 * s)
        .fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
    };

    const heartStep = 320;
    for (let x = minX + 80; x < maxX; x += heartStep) {
      drawFloatingHeart(x, 140 + ((x * 13) % 180), 1.1);
    }
  };

  (c as Container & { syncTributeVisibility?: typeof drawTributeHearts }).syncTributeVisibility = drawTributeHearts;
  _warmPinkTributeOverlayRef = c;
  drawTributeHearts(tributeActive);

  return c;
}

/**
 * 7. BỘ ĐIỀU KHIỂN HOẠT HỌA CẢNH QUAN NEU (NEUBackdropController)
 */
export class NEUBackdropController {
  public bus: Container | null = null;
  public busBaseY: number = 0;
  public busActive: boolean = false;
  public busProgress: number = 0;
  public busSpeed: number = 2.4;
  public busIntervalTimer: number = 6000;
  public busIntervalDuration: number = 22000;

  public lakeRipples: Graphics | null = null;
  public ripplePhase: number = 0;
  public dreamyHorizon: DreamyPoeticHorizonController | null = null;

  public studentSprites: { container: Container; baseFootY: number; bobPhase: number; strollSpeed: number }[] = [];

  constructor(options: {
    bus?: Container;
    busBaseY?: number;
    lakeRipples?: Graphics;
    students?: Container[];
    dreamyHorizon?: DreamyPoeticHorizonController;
  }) {
    if (options.bus) {
      this.bus = options.bus;
      this.busBaseY = options.busBaseY ?? options.bus.y;
    }
    if (options.lakeRipples) this.lakeRipples = options.lakeRipples;
    if (options.dreamyHorizon) this.dreamyHorizon = options.dreamyHorizon;
    if (options.students) {
      this.studentSprites = options.students.map((st, idx) => ({
        container: st,
        baseFootY: (st as unknown as GroundEntityContainer).footY ?? st.y,
        bobPhase: idx * 1.5,
        strollSpeed: (idx % 2 === 0 ? 0.22 : -0.18),
      }));
    }
  }

  public update(delta: number, screenWidth: number): void {
    const dt = delta * 16.66;

    // 1. Xe buýt lăn bánh nhún nhảy trên lòng đường Giải Phóng
    if (this.bus) {
      if (!this.busActive) {
        this.busIntervalTimer -= dt;
        if (this.busIntervalTimer <= 0) {
          this.busActive = true;
          this.bus.x = -200;
          this.bus.y = this.busBaseY;
          this.bus.visible = true;
          this.busProgress = 0;
        }
      } else {
        this.busProgress += 0.08 * delta;
        this.bus.x += this.busSpeed * delta;
        // Nhún nhẹ dạng sóng sin quanh busBaseY cố định, KHÔNG cộng dồn tích lũy
        this.bus.y = this.busBaseY + Math.sin(this.busProgress) * 1.2;

        if (this.bus.x > screenWidth + 200) {
          this.busActive = false;
          this.bus.visible = false;
          this.busIntervalTimer = this.busIntervalDuration;
        }
      }
    }

    // 2. Gợn sóng lăn tăn hồ nước Tòa A2 (AUDIT-41: bỏ qua khi hồ/Tòa A2 đang ẩn và vẽ đúng cao độ mặt hồ 28px)
    if (this.lakeRipples) {
      const lakeVisible =
        campusHierarchyState.bgNeuEnabled &&
        campusHierarchyState.toaA2Enabled &&
        campusHierarchyState.a2Details.lakeAndReflection !== false;
      this.lakeRipples.visible = lakeVisible;
      if (lakeVisible) {
        this.ripplePhase += 0.04 * delta;
        this.lakeRipples.clear();

        const rx1 = 45 + Math.sin(this.ripplePhase) * 12;
        const rx2 = 135 + Math.cos(this.ripplePhase * 0.8) * 16;
        const rx3 = 210 + Math.sin(this.ripplePhase * 1.2) * 12;

        this.lakeRipples
          .moveTo(rx1, 8)
          .lineTo(rx1 + 26, 8)
          .stroke({ width: 1.5, color: 0xffffff, alpha: 0.65 });

        this.lakeRipples
          .moveTo(rx2, 14)
          .lineTo(rx2 + 34, 14)
          .stroke({ width: 1.5, color: 0xffffff, alpha: 0.65 });

        this.lakeRipples
          .moveTo(rx3, 19)
          .lineTo(rx3 + 22, 19)
          .stroke({ width: 1.5, color: 0xffffff, alpha: 0.65 });
      }
    }

    // 3. Sinh viên dạo bước trong khuôn viên
    for (const st of this.studentSprites) {
      st.bobPhase += 0.06 * delta;
      st.container.x += st.strollSpeed * delta;

      const bob = Math.sin(st.bobPhase) * 1.2;
      st.container.y += bob * 0.08;

      if (st.container.x > screenWidth * 0.85) {
        st.strollSpeed = -Math.abs(st.strollSpeed);
        st.container.scale.x = -Math.abs(st.container.scale.x);
      } else if (st.container.x < screenWidth * 0.15) {
        st.strollSpeed = Math.abs(st.strollSpeed);
        st.container.scale.x = Math.abs(st.container.scale.x);
      }
    }

    // 4. Chân Trời Mộng Mơ (Dreamy Poetic Horizon khi ẩn công trình)
    if (this.dreamyHorizon && this.dreamyHorizon.container.visible) {
      this.dreamyHorizon.update(dt);
    }
  }

  public updateSeason(season?: SeasonThemeId): void {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');
    if (this.dreamyHorizon) {
      this.dreamyHorizon.updateSeason(sId);
    }
    const regTrees = backdropRegistry.getTrees();
    for (const t of regTrees) {
      const treeContainer = t.container as (Container & { redrawCanopy?: (season: SeasonThemeId) => void }) | undefined;
      if (typeof treeContainer?.redrawCanopy === 'function') {
        treeContainer.redrawCanopy(sId);
      }
    }
  }

  public destroy(): void {
    this.bus = null;
    this.lakeRipples = null;
    this.studentSprites = [];
    this.dreamyHorizon = null;
    backdropRegistry.clear();
  }
}

export interface NEUBackdropBuildResult {
  skyline: Container;
  nearLandmarks: Container[];
  lakeRipples: Graphics;
  props: Container[];
  propsLayer?: Container;
  farSidewalkTreesLayer?: Container;
  toktMonument?: TOKTMonumentController;
  controller: NEUBackdropController;
  dreamyHorizon?: DreamyPoeticHorizonController;
  pinkOverlay?: Container;
  sidewalkBounds?: Map<string, { minX: number; maxX: number; minY: number; maxY: number; width: number; height: number }>;
  buildingMetrics?: {
    roadTopY: number;
    nhaVanHoaBottom: number;
    toaA2Bottom: number;
    nhaVanHoaClearance: number;
    toaA2Clearance: number;
    minRequiredClearance: number;
  };
}

/**
 * 23. SÂN TRƯỚC KHUÔN VIÊN NEU (FORECOURT PLAZA - MỤC L4)
 * Bố cục dọc hoàn chỉnh giữa đáy công trình và lòng đường Giải Phóng:
 * - Mặt sân lát đá granite kem ấm, đường ron chỉ đá thanh lịch
 * - Bậc thềm tam cấp vươn rộng từ sảnh công trình xuống sân
 * - Bồn cây hoa thấp (flowerbed) trang trí
 * - Hàng rào/cột đá thấp trang trí viền mận chuẩn StyleKit
 * - Bóng đổ tiếp xúc (contact shadow) chân tòa nhà
 */
export function createForecourtPlaza(
  width: number,
  forecourtTopY: number,
  roadTopY: number,
  baseScale: number,
  nhaVanHoaX: number,
  nhaVanHoaW: number,
  toaA2X: number,
  toaA2W: number
): Container {
  const c = new Container();
  c.label = 'CampusForecourtPlaza';
  const g = new Graphics();
  const plazaH = Math.max(16, roadTopY - forecourtTopY);

  // 1. Mặt sân lát đá granite kem ấm
  g.rect(-40, forecourtTopY, width + 80, plazaH + 4)
    .fill(0xebe2d8);

  // Các đường ron chỉ đá lát sân nằm ngang
  const numJoints = Math.max(2, Math.floor(plazaH / (10 * baseScale)));
  const jointSpacing = plazaH / numJoints;
  for (let j = 1; j <= numJoints; j++) {
    const jy = forecourtTopY + j * jointSpacing;
    g.moveTo(-40, jy).lineTo(width + 40, jy).stroke({ width: 1, color: 0xd8cbbe });
  }

  // 4Z-14: BÓNG ĐỔ & BẬC THỀM & BỒN HOA CỦA NHÀ VĂN HÓA (HỘI TRƯỜNG A)
  // Tách vào container riêng để chỉ hiển thị khi bgNeu && showHallA
  const nvhForecourt = new Container();
  nvhForecourt.label = 'nvhForecourt';

  const nvhG = new Graphics();
  // Bóng đổ chân Hội trường A (Ambient Contact Shadow)
  nvhG.ellipse(nhaVanHoaX + nhaVanHoaW * 0.5, forecourtTopY + 2, nhaVanHoaW * 0.52, 5 * baseScale)
    .fill({ color: 0x562b46, alpha: 0.22 });

  // Bậc thềm tam cấp sân trước Nhà Văn hóa (vươn xuống sân)
  const nvhSteps = 3;
  for (let s = 0; s < nvhSteps; s++) {
    const stepW = nhaVanHoaW * 0.7 + s * 14 * baseScale;
    const stepH = 4 * baseScale;
    const sx = nhaVanHoaX + (nhaVanHoaW - stepW) / 2;
    const sy = forecourtTopY + s * stepH;
    nvhG.roundRect(sx, sy, stepW, stepH + 1.5 * baseScale, 2 * baseScale)
      .fill(s % 2 === 0 ? 0xb57052 : 0xc78265)
      .stroke({ width: 1.2 * baseScale, color: STROKE_COLOR });
  }
  nvhForecourt.addChild(nvhG);

  // Bồn hoa thấp hai bên sân trước Nhà Văn hóa
  const fb1 = createFlowerBed(75 * baseScale, baseScale * 0.85);
  fb1.x = nhaVanHoaX + 10 * baseScale;
  fb1.y = forecourtTopY + plazaH * 0.40;
  nvhForecourt.addChild(fb1);

  const fb2 = createFlowerBed(75 * baseScale, baseScale * 0.85);
  fb2.x = nhaVanHoaX + nhaVanHoaW - 85 * baseScale;
  fb2.y = forecourtTopY + plazaH * 0.40;
  nvhForecourt.addChild(fb2);

  c.addChild(nvhForecourt);

  // 4Z-14: BÓNG ĐỔ CỦA TÒA NHÀ A2
  // Tách vào container riêng để chỉ hiển thị khi bgNeu && showA2Tower
  const a2Forecourt = new Container();
  a2Forecourt.label = 'a2Forecourt';

  const a2G = new Graphics();
  a2G.ellipse(toaA2X + toaA2W * 0.5, forecourtTopY + 2, toaA2W * 0.52, 6 * baseScale)
    .fill({ color: 0x562b46, alpha: 0.22 });
  a2Forecourt.addChild(a2G);

  c.addChild(a2Forecourt);

  // 5. Cột đá và hàng rào thấp trang trí ven sân trước
  const postSpacing = 38 * baseScale;
  const numPosts = Math.floor((width - 80) / postSpacing);
  for (let p = 0; p < numPosts; p++) {
    const px = 40 + p * postSpacing;
    const inNvhEntrance = px > nhaVanHoaX + 110 * baseScale && px < nhaVanHoaX + nhaVanHoaW - 110 * baseScale;
    const inA2Entrance = px > toaA2X + 140 * baseScale && px < toaA2X + toaA2W - 140 * baseScale;
    if (!inNvhEntrance && !inA2Entrance) {
      g.roundRect(px - 3 * baseScale, roadTopY - 10 * baseScale, 6 * baseScale, 10 * baseScale, 1.5 * baseScale)
        .fill(0xa89382)
        .stroke({ width: 1 * baseScale, color: STROKE_COLOR });
      g.circle(px, roadTopY - 11 * baseScale, 2.5 * baseScale)
        .fill(WORLD_COLORS.butter);
      if (p > 0) {
        const prevPx = px - postSpacing;
        const prevInNvh = prevPx > nhaVanHoaX + 110 * baseScale && prevPx < nhaVanHoaX + nhaVanHoaW - 110 * baseScale;
        const prevInA2 = prevPx > toaA2X + 140 * baseScale && prevPx < toaA2X + toaA2W - 140 * baseScale;
        if (!prevInNvh && !prevInA2) {
          g.moveTo(prevPx + 3 * baseScale, roadTopY - 6 * baseScale)
            .lineTo(px - 3 * baseScale, roadTopY - 6 * baseScale)
            .stroke({ width: 1.2 * baseScale, color: STROKE_COLOR });
        }
      }
    }
  }

  c.addChildAt(g, 0);
  const forecourtContainer = c as Container & {
    nvhForecourt?: Container;
    a2Forecourt?: Container;
  };
  forecourtContainer.nvhForecourt = nvhForecourt;
  forecourtContainer.a2Forecourt = a2Forecourt;
  return forecourtContainer;
}

/**
 * XÂY DỰNG TOÀN BỘ CÁC LỚP CẢNH QUAN TRƯỜNG ĐẠI HỌC KINH TẾ QUỐC DÂN (NEU)
 * Hỗ trợ mở rộng không tì vết cho khung hình 16:9, 21:9 và 32:9
 */
export function buildNEUBackdropLayers(
  width: number,
  height: number,
  plazaTopY: number = 720,
  promenadeH: number = 180,
  assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container = (c) => c,
  dogProp: Container | null = null,
  visibleRect?: { x: number; y: number; width: number; height: number }
): NEUBackdropBuildResult {
  const skyline = createDistantHanoiSkyline(width, plazaTopY);
  const nearLandmarks: Container[] = [];
  const props: Container[] = [];

  // Lớp phủ hồng ấm tri ân phụ nữ 20/10
  const pinkOverlay = createWarmPinkTributeOverlay(width, height);
  skyline.addChild(pinkOverlay);

  // Tính toán scale thích ứng theo chiều rộng màn hình
  const baseScale = Math.min(1.0, Math.max(0.75, width / 1150));
  const vRect = visibleRect ?? { x: 0, y: 0, width, height };

  // --- MỐC L4: BỐ CỤC DỌC KHÔNG BỊ CỤT CHÂN CÔNG TRÌNH ---
  // Lòng đường Giải Phóng bắt đầu từ roadTopY = plazaTopY - 36
  const roadTopY = plazaTopY - 36;
  // Khoảng đệm an toàn giữa đáy công trình và mép trên lòng đường: tối thiểu >= 2% chiều cao khung (chọn 2.5%)
  const buildingBottomMargin = Math.max(22, Math.round(height * 0.025));
  const targetBuildingBottom = roadTopY - buildingBottomMargin;

  // 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Nằm nổi bật bên trái)
  const nvhScale = baseScale * 0.78;
  const nhaVanHoa = createNhaVanHoa(nvhScale);
  nhaVanHoa.isRenderGroup = true;
  nhaVanHoa.x = Math.max(16, width * 0.02);
  const nvhW = 340 * nvhScale;
  const nvhLocalBottom = 210 * nvhScale;
  nhaVanHoa.y = targetBuildingBottom - nvhLocalBottom;

  // AUDIT-37: Tách container cờ dây ra ngoài nhaVanHoa (cùng cấp phía trên trong nearShopsLayer)
  // để khi gió thổi vẽ lại cờ dây không làm bust cache nhaVanHoa.isRenderGroup
  const nvhBuntingLayer = nhaVanHoaLayerManager.getLayer('nvh_buntingFlags');
  if (nvhBuntingLayer) {
    if (nvhBuntingLayer.parent === nhaVanHoa) {
      nhaVanHoa.removeChild(nvhBuntingLayer);
    }
    nvhBuntingLayer.x = nhaVanHoa.x;
    nvhBuntingLayer.y = nhaVanHoa.y;
  }

  // 2. TÒA THẾ KỶ A2 (Phân 7 lớp chuẩn manifest, tích hợp hồ nước, phản chiếu và cây ven hồ)
  const a2Scale = baseScale * 0.75;
  const toaA2 = createToaA2(a2Scale);
  toaA2.isRenderGroup = true;
  const a2Width = 440 * a2Scale;
  toaA2.x = Math.max(width * 0.52, width - a2Width - 10);
  const a2LocalBottom = 290 * a2Scale;
  toaA2.y = targetBuildingBottom - a2LocalBottom;

  // 3. SÂN TRƯỚC (Bậc thềm, bồn cây thấp, hàng rào thấp, bóng đổ chân tòa nhà) (Mục L4)
  const forecourt = createForecourtPlaza(
    width,
    targetBuildingBottom,
    roadTopY,
    baseScale,
    nhaVanHoa.x,
    nvhW,
    toaA2.x,
    a2Width
  );

  // 4Z-14: Cảnh quan Chân Trời Mộng Mơ (Dreamy Poetic Horizon) khi ẩn công trình NEU
  const dreamyHorizon = createDreamyPoeticHorizon(
    width,
    height,
    targetBuildingBottom,
    baseScale,
    nhaVanHoa.x + nvhW * 0.5,
    toaA2.x + a2Width * 0.5
  );

  // AUDIT-41: Di chuyển lakeRipples ra ngoài toaA2 (đặt cùng cấp phía trên trong nearShopsLayer)
  // xuống đúng cao độ mặt hồ để không cắt ngang cửa kính A2 và không phá cache toaA2.isRenderGroup
  const lakeLayer = toaA2LayerManager.getLayer('lakeAndReflection');
  const lakeChild = lakeLayer?.children[0];
  const lakeRipples = new Graphics();
  lakeRipples.label = 'a2_lakeRipples';
  lakeRipples.x = toaA2.x + (lakeChild?.x ?? 10 * a2Scale);
  lakeRipples.y = toaA2.y + (lakeChild?.y ?? 254 * a2Scale);

  // 4V-10: CẤP 1 (Root) Quần thể kiến trúc NEU (Gán zIndex theo CANVAS_LAYERS để dreamyHorizon zIndex=140 không đè lên Nhà Văn Hóa / Tòa A2)
  forecourt.zIndex = CANVAS_LAYERS.NEU_BUILDING_SHADOWS;
  nhaVanHoa.zIndex = CANVAS_LAYERS.NEU_HALL_A;
  if (nvhBuntingLayer) {
    nvhBuntingLayer.zIndex = CANVAS_LAYERS.NEU_HALL_A + 1;
  }
  toaA2.zIndex = CANVAS_LAYERS.NEU_A2_TOWER;
  lakeRipples.zIndex = CANVAS_LAYERS.NEU_A2_TOWER + 1;

  nearLandmarks.push(forecourt);
  nearLandmarks.push(nhaVanHoa);
  if (nvhBuntingLayer) {
    nearLandmarks.push(nvhBuntingLayer);
  }
  nearLandmarks.push(toaA2);
  nearLandmarks.push(lakeRipples);
  nearLandmarks.push(dreamyHorizon.container);

  const typedForecourt = forecourt as Container & {
    nvhForecourt?: Container;
    a2Forecourt?: Container;
  };
  registerCampusHierarchyRoots(
    null,
    toaA2,
    nhaVanHoa,
    typedForecourt.nvhForecourt ?? null,
    typedForecourt.a2Forecourt ?? null,
    dreamyHorizon,
    lakeRipples
  );

  const initialNeuBgOn = store.getState()?.config?.neuBgOn;
  if (initialNeuBgOn === false) {
    setBgNeuMasterVisible(false);
  }

  // 3. XE BUÝT CUTE CHẠY NGANG ĐƯỜNG GIẢI PHÓNG (Chạy trên lòng đường, sau vỉa hè/cột/cây/người)
  const busScale = baseScale * 0.98;
  const cuteBus = createCuteBus(busScale);
  cuteBus.x = -200;
  // Bánh xe tiếp xúc mặt đường Giải Phóng (roadY: plazaTopY - 36 đến plazaTopY + 4, làn xe chạy ở y = plazaTopY - 8)
  const busWheelBottomOffset = 26.5 * busScale;
  cuteBus.y = (plazaTopY - 8) - busWheelBottomOffset;
  cuteBus.visible = false;
  backdropRegistry.registerLandmark('bus', cuteBus);

  // 4. BỐ TRÍ VẬT THỂ NỀN DỌC VỈA HÈ THEO SLOT KHÔNG ĐÈ NHAU (MỐC L2)
  const stanfordStall = createStanfordPhoVongStall(baseScale * 0.95);
  stanfordStall.isRenderGroup = true;

  const busStop = createBusStopShelter(baseScale * 0.95);
  busStop.isRenderGroup = true;

  const bench1 = createStoneBench(baseScale * 0.98, 'KÍNH TẶNG NEU');
  const bench2 = createStoneBench(baseScale * 0.98, 'NEU 1956');
  const teaStand = createTeaStand(baseScale * 0.95);

  // 4Z-12: Xóa bỏ hoàn toàn vật thể "cốc kem" (chậu hoa sứ 3 viên tròn hồng-vàng) cạnh gốc cây
  const pot1 = createFlowerPot(baseScale * 0.95);
  pot1.label = 'prop-pot-left';
  pot1.visible = false;
  pot1.renderable = false;
  const pot2 = createFlowerPot(baseScale * 0.95);
  pot2.label = 'prop-pot-right';
  pot2.visible = false;
  pot2.renderable = false;

  const sidewalkSlotItems: SidewalkSlotItem[] = [
    {
      id: 'prop-pot-left',
      name: 'Chậu hoa sứ trái',
      container: pot1,
      nominalWidth: 26,
      nominalHeight: 30,
      tier: 'mid',
      localBounds: { minX: -13, maxX: 13, minY: -18, maxY: 12 },
      getFootY: () => pot1.y + 12 * baseScale * 0.95,
    },
    {
      id: 'prop-stanford',
      name: 'Quán Stanford Phố Vọng',
      container: stanfordStall,
      nominalWidth: 104,
      nominalHeight: 78,
      tier: 'back',
      localBounds: { minX: -52, maxX: 52, minY: -50, maxY: 26 },
      getFootY: () => stanfordStall.y + 26 * baseScale * 0.95,
    },
    {
      id: 'prop-bench-1',
      name: 'Ghế đá NEU 1',
      container: bench1,
      nominalWidth: 72,
      nominalHeight: 48,
      tier: 'mid',
      localBounds: { minX: -36, maxX: 36, minY: -19, maxY: 29 },
      getFootY: () => bench1.y + 24 * baseScale * 0.98,
    },
    {
      id: 'prop-bus-stop',
      name: 'Trạm xe buýt 207 Giải Phóng',
      container: busStop,
      nominalWidth: 140,
      nominalHeight: 124,
      centerXOffset: 70,
      tier: 'back',
      localBounds: { minX: 0, maxX: 140, minY: -36, maxY: 85 },
      getFootY: () => busStop.y + 85 * baseScale * 0.95,
    },
    {
      id: 'prop-tea-stand',
      name: 'Xe đẩy bánh mì que',
      container: teaStand,
      nominalWidth: 78,
      nominalHeight: 46,
      tier: 'front',
      localBounds: { minX: -39, maxX: 39, minY: -20, maxY: 25 },
      getFootY: () => teaStand.y + 24 * baseScale * 0.95,
    },
    {
      id: 'prop-bench-2',
      name: 'Ghế đá NEU 2',
      container: bench2,
      nominalWidth: 72,
      nominalHeight: 48,
      tier: 'mid',
      localBounds: { minX: -36, maxX: 36, minY: -19, maxY: 29 },
      getFootY: () => bench2.y + 24 * baseScale * 0.98,
    },
    {
      id: 'prop-pot-right',
      name: 'Chậu hoa sứ phải',
      container: pot2,
      nominalWidth: 26,
      nominalHeight: 30,
      tier: 'mid',
      localBounds: { minX: -13, maxX: 13, minY: -18, maxY: 12 },
      getFootY: () => pot2.y + 12 * baseScale * 0.95,
    },
  ];

  // Phân bổ các khe không đè nhau dọc vỉa hè
  const slotResult = allocateSidewalkSlots(sidewalkSlotItems, {
    visibleRect: vRect,
    plazaTopY,
    promenadeH,
    baseScale,
  });

  // Đăng ký vào props array và entities
  for (const item of sidewalkSlotItems) {
    assignEntity(item.container, item.getFootY!, 'prop');
    props.push(item.container);
  }

  // 4M-03: Hàng cây bên kia đường (farSidewalkTreesLayer) tuân thủ quy luật xa gần (Perspective Law)
  // Gốc cây đặt trên lề đường phía xa (farTreeBaseY = roadTopY - 2), nằm DƯỚI mặt đường nhựa roadG
  // Scale tăng lên 0.90..0.94 để cây cao ráo nổi bật, phân bổ cách xa nhau đều đặn (xRatio = 0.17, 0.34, 0.66, 0.83)
  const farSidewalkTreesLayer = new Container();
  farSidewalkTreesLayer.label = 'farSidewalkTreesLayer';
  const farTreeBaseY = roadTopY - 2;

  const farTreesConfig = [
    { id: 'prop-cherry-left', xRatio: 0.17, scale: 0.94, variant: 'bloom' as const },
    { id: 'prop-cherry-mid-left', xRatio: 0.34, scale: 0.90, variant: 'medium' as const },
    { id: 'prop-cherry-mid-right', xRatio: 0.66, scale: 0.90, variant: 'young' as const },
    { id: 'far-cherry-tree-4', xRatio: 0.83, scale: 0.94, variant: 'bloom' as const },
  ];

  const currentSeason =
    typeof SeasonThemeManager !== 'undefined'
      ? SeasonThemeManager.getSeason()
      : 'spring';

  for (let idx = 0; idx < farTreesConfig.length; idx++) {
    const ft = farTreesConfig[idx]!;
    const tree = createCherryBlossomTree(
      ft.scale * baseScale,
      ft.variant,
      currentSeason,
      idx
    );
    tree.label = ft.id;
    (tree as Container & { treeScale?: number }).treeScale = ft.scale;
    tree.position.set(Math.round(width * ft.xRatio), farTreeBaseY);
    farSidewalkTreesLayer.addChild(tree);

    assignEntity(tree, () => farTreeBaseY + 46 * (ft.scale * baseScale), 'prop');
    if (ft.id.startsWith('prop-cherry')) {
      props.push(tree);
      const treeScale = ft.scale * baseScale;
      const treeW = 85 * treeScale;
      slotResult.allocatedBounds.set(ft.id, {
        minX: tree.x - treeW / 2,
        maxX: tree.x + treeW / 2,
        minY: farTreeBaseY - 110 * treeScale,
        maxY: roadTopY - 10,
        width: treeW,
        height: 110 * treeScale,
      });
    }

    backdropRegistry.registerTree({
      container: tree,
      baseX: tree.x,
      baseY: tree.y,
      baseRotation: 0,
      kind: 'cherry',
      flexibility: 1.15,
    });
  }

  // 4M-03: Khôi phục 2 Cây Anh Đào Lớn ở Vỉa Hè Phía Gần (nearSidewalkTrees) trong propsLayer
  // Đặt trên vỉa hè lát gạch trắng phía gần tại nearSidewalkTreeY = plazaTopY + 24
  // ở 2 đầu thoáng đãng (xRatio = 0.105 và 0.895, scale = 1.08)
  // và đặt DƯỚI dimOverlay để khi background tối đi thì toàn bộ đạo cụ đều tối đồng bộ 100%!
  const propsLayer = new Container();
  propsLayer.label = 'propsLayer';
  const nearSidewalkTreeY = plazaTopY + 24;
  const nearSidewalkTreesConfig = [
    { xRatio: 0.105, scale: 1.08 },
    { xRatio: 0.895, scale: 1.08 },
  ];

  for (let idx = 0; idx < nearSidewalkTreesConfig.length; idx++) {
    const nt = nearSidewalkTreesConfig[idx]!;
    const nearTree = createCherryBlossomTree(
      nt.scale * baseScale,
      'bloom',
      currentSeason,
      4 + idx
    );
    nearTree.position.set(Math.round(width * nt.xRatio), nearSidewalkTreeY);
    propsLayer.addChild(nearTree);
    assignEntity(nearTree, () => nearSidewalkTreeY + 46 * (nt.scale * baseScale), 'prop');
    backdropRegistry.registerTree({
      container: nearTree,
      baseX: nearTree.x,
      baseY: nearTree.y,
      baseRotation: 0,
      kind: 'cherry',
      flexibility: 1.0,
    });
  }

  // Hỗ trợ kiểm thử tương thích ngược (4H-03)
  const treeP1 = createCherryBlossomTree(baseScale * 0.76, 'bloom');
  treeP1.position.set(Math.round(width * 0.25), farTreeBaseY);
  treeP1.visible = false;
  treeP1.renderable = false;
  const treeP2 = createCherryBlossomTree(baseScale * 0.76, 'bloom');
  treeP2.position.set(Math.round(width * 0.72), farTreeBaseY);
  treeP2.visible = false;
  treeP2.renderable = false;
  propsLayer.addChild(treeP1, treeP2);

  // Đăng ký ghế đá và xe đẩy vào registry
  backdropRegistry.registerBench(bench1);
  backdropRegistry.registerBench(bench2);
  backdropRegistry.registerBench(teaStand);

  // Chú chó nhỏ lon ton nếu có
  if (dogProp) {
    props.push(dogProp);
  }

  const controller = new NEUBackdropController({
    bus: cuteBus,
    busBaseY: cuteBus.y,
    lakeRipples,
    students: [],
    dreamyHorizon,
  });

  // 4K-02: Đài biểu tượng chữ ký "T O K T" Toán Kinh Tế NEU ở chính giữa background
  const toktMonument = createTOKTSignatureMonument(baseScale);
  toktMonument.root.position.set(Math.round(width * 0.5), roadTopY - 4);
  registerToktCelebrationRef(toktMonument.oct20CelebrationFX.container);

  return {
    skyline,
    nearLandmarks,
    lakeRipples,
    props,
    propsLayer,
    farSidewalkTreesLayer,
    toktMonument,
    controller,
    dreamyHorizon,
    pinkOverlay,
    sidewalkBounds: slotResult.allocatedBounds,
    buildingMetrics: {
      roadTopY,
      nhaVanHoaBottom: nhaVanHoa.y + nvhLocalBottom,
      toaA2Bottom: toaA2.y + a2LocalBottom,
      nhaVanHoaClearance: roadTopY - (nhaVanHoa.y + nvhLocalBottom),
      toaA2Clearance: roadTopY - (toaA2.y + a2LocalBottom),
      minRequiredClearance: height * 0.02,
    },
  };
}
