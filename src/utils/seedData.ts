import { BaseDataState, CommodityKey, Segment, SegmentSeed, Snapshot } from '../types/dashboard';

export const segmentLabels: Record<Segment, string> = {
  PV: 'Passenger Vehicles',
  '2W': 'Two-Wheelers',
  CV: 'Commercial Vehicles'
};

export const baseCommodityPrices: Record<CommodityKey, number> = {
  steel: 62,
  aluminium: 220,
  copper: 780,
  rubber: 170,
  polymers: 118,
  pgm: 100
};

const segment = (
  segmentName: Segment,
  volumeUnits: number,
  grossAsp: number,
  promoPerUnit: number,
  evShare: number,
  royaltyRate: number,
  fixedCosts: SegmentSeed['fixedCosts'],
  materialKgPerUnit: Record<CommodityKey, number>,
  materialOtherPerUnit: number,
  variableCostPerUnit: number,
  subSegments: Record<string, number>
): SegmentSeed => ({
  segment: segmentName,
  volumeUnits,
  grossAsp,
  promoPerUnit,
  evShare,
  royaltyRate,
  fixedCosts,
  materialKgPerUnit,
  materialOtherPerUnit,
  variableCostPerUnit,
  subSegments
});

const makeSnapshot = (label: string, scale: number, promoScale = 1, evBump = 0): Snapshot => ({
  periodLabel: label,
  taxRate: 0.252,
  segments: {
    PV: segment(
      'PV',
      Math.round(520000 * scale),
      920000,
      24000 * promoScale,
      0.075 + evBump,
      0.032,
      {
        employee: 2140 * scale,
        sellingMarketing: 1220 * scale,
        rnd: 760 * scale,
        otherOpex: 1320 * scale,
        da: 1110 * scale,
        otherIncome: 390 * scale,
        financeCosts: 280 * scale
      },
      { steel: 680, aluminium: 82, copper: 18, rubber: 38, polymers: 95, pgm: 0.22 },
      450000,
      65000,
      { Hatchback: 0.24, Sedan: 0.11, SUV: 0.43, MPV: 0.16, Luxury: 0.06 }
    ),
    '2W': segment(
      '2W',
      Math.round(1350000 * scale),
      95000,
      3800 * promoScale,
      0.045 + evBump,
      0.018,
      {
        employee: 670 * scale,
        sellingMarketing: 470 * scale,
        rnd: 260 * scale,
        otherOpex: 390 * scale,
        da: 310 * scale,
        otherIncome: 170 * scale,
        financeCosts: 95 * scale
      },
      { steel: 72, aluminium: 11, copper: 2.2, rubber: 9, polymers: 14, pgm: 0.035 },
      42000,
      9000,
      { Entry: 0.22, Executive: 0.39, Premium: 0.18, Scooter: 0.21 }
    ),
    CV: segment(
      'CV',
      Math.round(105000 * scale),
      1800000,
      55000 * promoScale,
      0.025 + evBump,
      0.024,
      {
        employee: 940 * scale,
        sellingMarketing: 460 * scale,
        rnd: 410 * scale,
        otherOpex: 650 * scale,
        da: 620 * scale,
        otherIncome: 140 * scale,
        financeCosts: 260 * scale
      },
      { steel: 2250, aluminium: 130, copper: 28, rubber: 155, polymers: 70, pgm: 0.48 },
      430000,
      110000,
      { LCV: 0.37, ICV: 0.16, 'M&HCV': 0.34, Bus: 0.13 }
    )
  }
});

export const baseData: BaseDataState = {
  actual: makeSnapshot('Q1FY26', 1, 1, 0),
  prevQuarter: makeSnapshot('Q4FY25', 0.94, 1.08, -0.006),
  sameQuarterLY: makeSnapshot('Q1FY25', 0.89, 0.93, -0.012)
};
