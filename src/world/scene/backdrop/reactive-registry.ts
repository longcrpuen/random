import type { Container } from 'pixi.js';

export interface ReactiveTree {
  container: Container;
  baseX: number;
  baseY: number;
  baseRotation: number;
  kind: 'phoenix' | 'terminalia' | 'palm' | 'regular' | 'cherry';
  flexibility: number;
}

export interface ReactiveWindowGrid {
  setFlicker(flickerRate: number, isBlackout: boolean): void;
  reset(): void;
}

export interface ReactiveBunting {
  setWind(windStrength: number, phase: number): void;
  reset(): void;
}

export interface ReactiveSign {
  container: Container;
  setFlicker(flickerRate: number, isBlackout: boolean): void;
  reset(): void;
}

export interface ReactiveBackdropRegistry {
  skyLayer?: Container;
  farHousesLayer?: Container;
  nearShopsLayer?: Container;
  streetLayer?: Container;
  nhaVanHoa?: Container;
  toaA2?: Container;
  stanfordStall?: Container;
  busStop?: Container;
  bus?: Container;
  bunting?: ReactiveBunting;
  windowsGrid?: ReactiveWindowGrid;
  neuSign?: ReactiveSign;
  stanfordSign?: ReactiveSign;
  trees: ReactiveTree[];
  lamps: Container[];
  benches: Container[];
}

export class BackdropReactiveRegistry {
  private registry: ReactiveBackdropRegistry = {
    trees: [],
    lamps: [],
    benches: [],
  };

  public setLayers(layers: {
    skyLayer?: Container;
    farHousesLayer?: Container;
    nearShopsLayer?: Container;
    streetLayer?: Container;
  }): void {
    this.registry.skyLayer = layers.skyLayer;
    this.registry.farHousesLayer = layers.farHousesLayer;
    this.registry.nearShopsLayer = layers.nearShopsLayer;
    this.registry.streetLayer = layers.streetLayer;
  }

  public registerLandmark(name: 'nhaVanHoa' | 'toaA2' | 'stanfordStall' | 'busStop' | 'bus', container: Container): void {
    this.registry[name] = container;
  }

  public registerBunting(bunting: ReactiveBunting): void {
    this.registry.bunting = bunting;
  }

  public registerWindowsGrid(grid: ReactiveWindowGrid): void {
    this.registry.windowsGrid = grid;
  }

  public registerSign(type: 'neu' | 'stanford', sign: ReactiveSign): void {
    if (type === 'neu') this.registry.neuSign = sign;
    if (type === 'stanford') this.registry.stanfordSign = sign;
  }

  public registerTree(tree: ReactiveTree): void {
    this.registry.trees.push(tree);
  }

  public registerLamp(lamp: Container): void {
    this.registry.lamps.push(lamp);
  }

  public registerBench(bench: Container): void {
    this.registry.benches.push(bench);
  }

  public getBenches(): Container[] {
    return this.registry.benches;
  }

  public getTrees(): ReactiveTree[] {
    return this.registry.trees;
  }

  public getRegistry(): ReactiveBackdropRegistry {
    return this.registry;
  }

  public clear(): void {
    this.registry = {
      trees: [],
      lamps: [],
      benches: [],
    };
  }
}

export const backdropRegistry = new BackdropReactiveRegistry();
