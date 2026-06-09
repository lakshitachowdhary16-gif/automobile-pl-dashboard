import {
  BaseDataState,
  CalculatedCube,
  CommodityKey,
  DriverState,
  PnlLine,
  PnlStatement,
  PnlTableRow,
  Segment,
  SegmentSeed,
  SimScenario,
  Snapshot
} from '../types/dashboard';
import { baseCommodityPrices } from './seedData';
import { variancePct } from './formatters';

const pnlLines: PnlLine[] = [
  'grossRevenue',
  'salesPromotions',
  'netSales',
  'rawMaterials',
  'otherVariableCost',
  'grossProfit',
  'gmPct',
  'employeeCost',
  'sellingMarketing',
  'rnd',
  'royalty',
  'otherOpex',
  'ebitda',
  'ebitdaPct',
  'da',
  'ebit',
  'ebitPct',
  'otherIncome',
  'financeCosts',
  'pbt',
  'tax',
  'pat',
  'patPct'
];

export const pnlRowMeta: Array<{ key: PnlLine; label: string; isPercent?: boolean; highlight?: boolean }> = [
  { key: 'grossRevenue', label: 'Gross Revenue' },
  { key: 'salesPromotions', label: 'Sales Promotions' },
  { key: 'netSales', label: 'Net Sales', highlight: true },
  { key: 'rawMaterials', label: 'Raw Materials' },
  { key: 'otherVariableCost', label: 'Other Variable Cost' },
  { key: 'grossProfit', label: 'Gross Profit', highlight: true },
  { key: 'gmPct', label: 'GM%', isPercent: true },
  { key: 'employeeCost', label: 'Employee Cost' },
  { key: 'sellingMarketing', label: 'Selling & Marketing' },
  { key: 'rnd', label: 'R&D' },
  { key: 'royalty', label: 'Royalty' },
  { key: 'otherOpex', label: 'Other Opex' },
  { key: 'ebitda', label: 'EBITDA', highlight: true },
  { key: 'ebitdaPct', label: 'EBITDA%', isPercent: true },
  { key: 'da', label: 'D&A' },
  { key: 'ebit', label: 'EBIT', highlight: true },
  { key: 'ebitPct', label: 'EBIT%', isPercent: true },
  { key: 'otherIncome', label: 'Other Income' },
  { key: 'financeCosts', label: 'Finance Costs' },
  { key: 'pbt', label: 'PBT', highlight: true },
  { key: 'tax', label: 'Tax' },
  { key: 'pat', label: 'PAT', highlight: true },
  { key: 'patPct', label: 'PAT%', isPercent: true }
];

const emptyStatement = (): PnlStatement =>
  Object.fromEntries(pnlLines.map((line) => [line, 0])) as PnlStatement;

const toCr = (rupees: number) => rupees / 10_000_000;

const materialCostPerUnit = (
  seed: SegmentSeed,
  commodityPrices: Record<CommodityKey, number>,
  evShare: number,
  forexExposurePct: number
) => {
  const commodityCost = (Object.keys(seed.materialKgPerUnit) as CommodityKey[]).reduce((sum, key) => {
    const price = key === 'pgm' ? baseCommodityPrices.pgm * (commodityPrices.pgm / 100) : commodityPrices[key];
    return sum + seed.materialKgPerUnit[key] * price;
  }, 0);
  const evBatteryCost = seed.segment === 'PV' ? 340000 : seed.segment === '2W' ? 27000 : 520000;
  const nonEvEmissionCost = seed.segment === 'PV' ? 28000 : seed.segment === '2W' ? 2600 : 61000;
  const powertrainCost = evShare * evBatteryCost + (1 - evShare) * nonEvEmissionCost;
  const importLinked = (seed.materialOtherPerUnit + powertrainCost) * (forexExposurePct / 100) * 0.16;
  return commodityCost + seed.materialOtherPerUnit + powertrainCost + importLinked;
};

const computeSegment = (
  seed: SegmentSeed,
  snapshot: Snapshot,
  driver?: DriverState,
  scenario: SimScenario = 'Base'
): PnlStatement => {
  const scenarioConfig: Record<SimScenario, { volume: number; asp: number; fixed: number; commodity: number; promo: number }> = {
    Base: { volume: 1.02, asp: 1.015, fixed: 1.01, commodity: 1, promo: 1 },
    Optimistic: { volume: 1.08, asp: 1.028, fixed: 1.015, commodity: 0.965, promo: 0.92 },
    Downside: { volume: 0.93, asp: 0.99, fixed: 1.005, commodity: 1.055, promo: 1.18 }
  };
  const cfg = scenarioConfig[scenario];
  const volumeDriver = driver ? 1 + driver.volumeIndex[seed.segment] / 100 : 1;
  const evShare = driver ? driver.evShare[seed.segment] / 100 : seed.evShare;
  const promo = driver ? driver.salesPromotion[seed.segment] * cfg.promo : seed.promoPerUnit;
  const commodityPrices = driver
    ? (Object.fromEntries(
        (Object.keys(driver.commodities) as CommodityKey[]).map((key) => [key, driver.commodities[key] * cfg.commodity])
      ) as Record<CommodityKey, number>)
    : baseCommodityPrices;
  const forex = driver ? driver.netForexExposurePct : 12;
  const volume = seed.volumeUnits * cfg.volume * volumeDriver;
  const grossAsp = seed.grossAsp * cfg.asp * (1 + (evShare - seed.evShare) * 0.18);
  const grossRevenue = toCr(volume * grossAsp);
  const salesPromotions = toCr(volume * promo);
  const netSales = grossRevenue - salesPromotions;
  const rawMaterials = toCr(volume * materialCostPerUnit(seed, commodityPrices, evShare, forex));
  const otherVariableCost = toCr(volume * seed.variableCostPerUnit * (1 + (volume / seed.volumeUnits - 1) * 0.12));
  const fixedScale = cfg.fixed * (0.92 + 0.08 * volumeDriver);
  const royalty = driver?.royaltyOn === false ? 0 : netSales * seed.royaltyRate;
  const employeeCost = seed.fixedCosts.employee * fixedScale;
  const sellingMarketing = seed.fixedCosts.sellingMarketing * fixedScale + salesPromotions * 0.08;
  const rnd = seed.fixedCosts.rnd * fixedScale;
  const otherOpex = seed.fixedCosts.otherOpex * fixedScale;
  const da = seed.fixedCosts.da * cfg.fixed;
  const otherIncome = seed.fixedCosts.otherIncome * (scenario === 'Optimistic' ? 1.08 : scenario === 'Downside' ? 0.92 : 1);
  const financeCosts = seed.fixedCosts.financeCosts * (scenario === 'Downside' ? 1.12 : scenario === 'Optimistic' ? 0.94 : 1);
  const grossProfit = netSales - rawMaterials - otherVariableCost;
  const ebitda = grossProfit - employeeCost - sellingMarketing - rnd - royalty - otherOpex;
  const ebit = ebitda - da;
  const pbt = ebit + otherIncome - financeCosts;
  const tax = Math.max(0, pbt * snapshot.taxRate);
  const pat = pbt - tax;

  return {
    grossRevenue,
    salesPromotions,
    netSales,
    rawMaterials,
    otherVariableCost,
    grossProfit,
    gmPct: (grossProfit / netSales) * 100,
    employeeCost,
    sellingMarketing,
    rnd,
    royalty,
    otherOpex,
    ebitda,
    ebitdaPct: (ebitda / netSales) * 100,
    da,
    ebit,
    ebitPct: (ebit / netSales) * 100,
    otherIncome,
    financeCosts,
    pbt,
    tax,
    pat,
    patPct: (pat / netSales) * 100
  };
};

const addStatements = (items: PnlStatement[]) => {
  const result = emptyStatement();
  items.forEach((item) => {
    pnlLines.forEach((line) => {
      if (!line.endsWith('Pct') && line !== 'gmPct') result[line] += item[line];
    });
  });
  result.gmPct = (result.grossProfit / result.netSales) * 100;
  result.ebitdaPct = (result.ebitda / result.netSales) * 100;
  result.ebitPct = (result.ebit / result.netSales) * 100;
  result.patPct = (result.pat / result.netSales) * 100;
  return result;
};

const computeSnapshotActual = (snapshot: Snapshot) => {
  const bySegment = Object.values(snapshot.segments).map((seed) => computeSegment(seed, snapshot));
  return addStatements(bySegment);
};

export const calculateCube = (baseData: BaseDataState, driver: DriverState): CalculatedCube => {
  const scenarioNames: SimScenario[] = ['Base', 'Optimistic', 'Downside'];
  const bySegment = Object.fromEntries(
    (Object.keys(baseData.actual.segments) as Segment[]).map((segment) => {
      const actual = computeSegment(baseData.actual.segments[segment], baseData.actual);
      const sim = Object.fromEntries(
        scenarioNames.map((scenario) => [scenario, computeSegment(baseData.actual.segments[segment], baseData.actual, driver, scenario)])
      ) as Record<SimScenario, PnlStatement>;
      return [segment, { Actual: actual, ...sim }];
    })
  ) as CalculatedCube['bySegment'];

  return {
    actual: computeSnapshotActual(baseData.actual),
    prevQuarter: computeSnapshotActual(baseData.prevQuarter),
    sameQuarterLY: computeSnapshotActual(baseData.sameQuarterLY),
    scenarios: Object.fromEntries(
      scenarioNames.map((scenario) => [scenario, addStatements(Object.values(bySegment).map((item) => item[scenario]))])
    ) as Record<SimScenario, PnlStatement>,
    bySegment
  };
};

export const makePnlTableRows = (cube: CalculatedCube): PnlTableRow[] =>
  pnlRowMeta.map((meta) => {
    const actual = cube.actual[meta.key];
    const simBase = cube.scenarios.Base[meta.key];
    const prevQuarter = cube.prevQuarter[meta.key];
    const sameQuarterLY = cube.sameQuarterLY[meta.key];
    const pctLine = Boolean(meta.isPercent);
    return {
      key: meta.key,
      label: meta.label,
      actual,
      simBase,
      simOptimistic: cube.scenarios.Optimistic[meta.key],
      simDownside: cube.scenarios.Downside[meta.key],
      varBaseVsActual: pctLine ? (simBase - actual) * 100 : variancePct(simBase, actual),
      prevQuarter,
      varVsPrevQ: pctLine ? (actual - prevQuarter) * 100 : variancePct(actual, prevQuarter),
      sameQuarterLY,
      varVsSQLY: pctLine ? (actual - sameQuarterLY) * 100 : variancePct(actual, sameQuarterLY),
      isPercent: pctLine,
      highlight: meta.highlight
    };
  });
