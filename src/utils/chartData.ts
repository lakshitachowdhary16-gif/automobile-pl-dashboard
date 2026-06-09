import { CalculatedCube, CommodityKey, DriverState, Segment } from '../types/dashboard';
import { baseCommodityPrices, baseData } from './seedData';
import { calculateCube } from './pnlCalculator';

export const getEbitdaWaterfall = (cube: CalculatedCube, driver: DriverState) => {
  const actual = cube.actual.ebitda;
  const base = cube.scenarios.Base.ebitda;
  const impacts = [
    { name: 'Volume/Mix', value: (driver.volumeIndex.PV * 18 + driver.volumeIndex['2W'] * 6 + driver.volumeIndex.CV * 13) },
    { name: 'Promotions', value: -((driver.salesPromotion.PV - baseData.actual.segments.PV.promoPerUnit) * 0.035) },
    { name: 'Steel', value: -(driver.commodities.steel - baseCommodityPrices.steel) * 22 },
    { name: 'Aluminium', value: -(driver.commodities.aluminium - baseCommodityPrices.aluminium) * 4.5 },
    { name: 'Other Commodities', value: -(['copper', 'rubber', 'polymers', 'pgm'] as CommodityKey[]).reduce((sum, key) => sum + (driver.commodities[key] - baseCommodityPrices[key]) * 2.4, 0) },
    { name: 'Forex', value: -(driver.netForexExposurePct - 12) * 85 },
    { name: 'Royalty', value: driver.royaltyOn ? 0 : cube.actual.royalty },
    { name: 'Operating Leverage', value: base - actual }
  ];
  let cursor = actual;
  return [
    { name: 'Actual', start: 0, value: actual, fill: '#164a63' },
    ...impacts.map((item) => {
      const row = { name: item.name, start: cursor, value: item.value, fill: item.value >= 0 ? '#12805c' : '#b54708' };
      cursor += item.value;
      return row;
    }),
    { name: 'Sim Base', start: 0, value: base, fill: '#0f766e' }
  ];
};

export const getPatBridge = (cube: CalculatedCube) => {
  const items = [
    { name: 'Actual PAT', value: cube.actual.pat },
    { name: 'EBITDA Delta', value: cube.scenarios.Base.ebitda - cube.actual.ebitda },
    { name: 'D&A', value: -(cube.scenarios.Base.da - cube.actual.da) },
    { name: 'Other Income', value: cube.scenarios.Base.otherIncome - cube.actual.otherIncome },
    { name: 'Finance Cost', value: -(cube.scenarios.Base.financeCosts - cube.actual.financeCosts) },
    { name: 'Tax', value: -(cube.scenarios.Base.tax - cube.actual.tax) },
    { name: 'Sim PAT', value: cube.scenarios.Base.pat }
  ];
  let cursor = 0;
  return items.map((item, index) => {
    const terminal = index === 0 || index === items.length - 1;
    const row = { ...item, start: terminal ? 0 : cursor, fill: terminal ? '#164a63' : item.value >= 0 ? '#12805c' : '#b54708' };
    cursor = terminal && index === 0 ? item.value : cursor + item.value;
    return row;
  });
};

export const getTrendData = (cube: CalculatedCube) => [
  { period: 'Q2FY24', netSales: 54800, ebitdaPct: 11.7 },
  { period: 'Q3FY24', netSales: 57950, ebitdaPct: 12.4 },
  { period: 'Q4FY24', netSales: 60320, ebitdaPct: 12.9 },
  { period: 'Q1FY25', netSales: cube.sameQuarterLY.netSales, ebitdaPct: cube.sameQuarterLY.ebitdaPct },
  { period: 'Q2FY25', netSales: 64950, ebitdaPct: 13.2 },
  { period: 'Q3FY25', netSales: 67280, ebitdaPct: 13.8 },
  { period: 'Q4FY25', netSales: cube.prevQuarter.netSales, ebitdaPct: cube.prevQuarter.ebitdaPct },
  { period: 'Q1FY26 Sim', netSales: cube.scenarios.Base.netSales, ebitdaPct: cube.scenarios.Base.ebitdaPct }
];

export const getSegmentProfitPool = (cube: CalculatedCube) =>
  (['PV', '2W', 'CV'] as Segment[]).map((segment) => ({
    segment,
    Actual: cube.bySegment[segment].Actual.ebitda,
    Base: cube.bySegment[segment].Base.ebitda,
    Optimistic: cube.bySegment[segment].Optimistic.ebitda,
    Downside: cube.bySegment[segment].Downside.ebitda
  }));

export const getPowertrainMix = (cube: CalculatedCube, driver: DriverState) =>
  (['PV', '2W', 'CV'] as Segment[]).map((segment) => ({
    segment,
    EV: cube.bySegment[segment].Base.netSales * (driver.evShare[segment] / 100),
    'Non-EV': cube.bySegment[segment].Base.netSales * (1 - driver.evShare[segment] / 100)
  }));

export const getCommodityHeatmap = (driver: DriverState) => {
  const moves = [-20, -10, 10, 20];
  return (['steel', 'aluminium', 'copper', 'rubber', 'polymers'] as CommodityKey[]).flatMap((commodity) =>
    moves.map((move) => {
      const nextDriver = {
        ...driver,
        commodities: { ...driver.commodities, [commodity]: driver.commodities[commodity] * (1 + move / 100) }
      };
      const nextCube = calculateCube(baseData, nextDriver);
      return {
        commodity,
        move: `${move > 0 ? '+' : ''}${move}%`,
        impact: (nextCube.scenarios.Base.ebitdaPct - calculateCube(baseData, driver).scenarios.Base.ebitdaPct) * 100
      };
    })
  );
};
