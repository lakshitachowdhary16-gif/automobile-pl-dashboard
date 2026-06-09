export type Segment = 'PV' | '2W' | 'CV';
export type Channel = 'Domestic' | 'Export' | 'Combined';
export type Scenario = 'Actual' | 'Base' | 'Optimistic' | 'Downside' | 'Custom';
export type SimScenario = 'Base' | 'Optimistic' | 'Downside';
export type Period = 'FY26' | 'FY25' | 'Quarterly';
export type Powertrain = 'EV' | 'Non-EV';

export type PnlLine =
  | 'grossRevenue'
  | 'salesPromotions'
  | 'netSales'
  | 'rawMaterials'
  | 'otherVariableCost'
  | 'grossProfit'
  | 'gmPct'
  | 'employeeCost'
  | 'sellingMarketing'
  | 'rnd'
  | 'royalty'
  | 'otherOpex'
  | 'ebitda'
  | 'ebitdaPct'
  | 'da'
  | 'ebit'
  | 'ebitPct'
  | 'otherIncome'
  | 'financeCosts'
  | 'pbt'
  | 'tax'
  | 'pat'
  | 'patPct';

export type PnlStatement = Record<PnlLine, number>;

export type CommodityKey = 'steel' | 'aluminium' | 'copper' | 'rubber' | 'polymers' | 'pgm';

export interface SegmentSeed {
  segment: Segment;
  volumeUnits: number;
  grossAsp: number;
  promoPerUnit: number;
  evShare: number;
  royaltyRate: number;
  fixedCosts: {
    employee: number;
    sellingMarketing: number;
    rnd: number;
    otherOpex: number;
    da: number;
    otherIncome: number;
    financeCosts: number;
  };
  materialKgPerUnit: Record<CommodityKey, number>;
  materialOtherPerUnit: number;
  variableCostPerUnit: number;
  subSegments: Record<string, number>;
}

export interface Snapshot {
  periodLabel: string;
  segments: Record<Segment, SegmentSeed>;
  taxRate: number;
}

export interface BaseDataState {
  actual: Snapshot;
  prevQuarter: Snapshot;
  sameQuarterLY: Snapshot;
}

export interface DriverState {
  volumeIndex: Record<Segment, number>;
  evShare: Record<Segment, number>;
  salesPromotion: Record<Segment, number>;
  commodities: Record<CommodityKey, number>;
  netForexExposurePct: number;
  royaltyOn: boolean;
  setVolumeIndex: (segment: Segment, value: number) => void;
  setEvShare: (segment: Segment, value: number) => void;
  setSalesPromotion: (segment: Segment, value: number) => void;
  setCommodity: (commodity: CommodityKey, value: number) => void;
  setNetForexExposurePct: (value: number) => void;
  setRoyaltyOn: (value: boolean) => void;
}

export interface CalculatedCube {
  actual: PnlStatement;
  prevQuarter: PnlStatement;
  sameQuarterLY: PnlStatement;
  scenarios: Record<SimScenario, PnlStatement>;
  bySegment: Record<Segment, Record<'Actual' | SimScenario, PnlStatement>>;
}

export interface PnlTableRow {
  key: PnlLine;
  label: string;
  actual: number;
  simBase: number;
  simOptimistic: number;
  simDownside: number;
  varBaseVsActual: number;
  prevQuarter: number;
  varVsPrevQ: number;
  sameQuarterLY: number;
  varVsSQLY: number;
  isPercent: boolean;
  highlight?: boolean;
}

export interface KpiCardData {
  label: string;
  value: number;
  delta: number;
  isPercent?: boolean;
  isBps?: boolean;
}
