export type WaterCategory =
  | 'bron'
  | 'hemelwater'
  | 'grondwater'
  | 'oppervlaktewater'
  | 'drinkwater'
  | 'industriewater'
  | 'afvalwater'
  | 'riool'
  | 'zuivering'
  | 'hergebruik'
  | 'verlies'
  | 'slib'
  | 'overig';

export interface AppNode {
  id: string;
  name: string;
  category: WaterCategory;
  color: string;
  description?: string;
}

export interface AppLink {
  id: string;
  source: string;
  target: string;
  value: number;
  label?: string;
  color?: string;
}

export interface DiagramData {
  nodes: AppNode[];
  links: AppLink[];
  meta: {
    name: string;
    description: string;
    unit: string;
  };
}

export interface LayoutNode extends AppNode {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  value: number;
}

export interface LayoutLink {
  id: string;
  source: LayoutNode;
  target: LayoutNode;
  value: number;
  label?: string;
  color?: string;
  y0: number;
  y1: number;
  width: number;
  path: string;
}

export interface KPIData {
  totalInflow: number;
  totalOutflow: number;
  reuseVolume: number;
  lossVolume: number;
  treatmentVolume: number;
  reusePercentage: number;
  lossPercentage: number;
  circularityScore: number;
  effluentUtilization: number;
  warnings: string[];
}

export interface CategoryDef {
  label: string;
  color: string;
  icon: string;
  description: string;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  icon: string;
  data: DiagramData;
}
