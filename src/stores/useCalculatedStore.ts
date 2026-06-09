import { create } from 'zustand';
import { CalculatedCube, KpiCardData, PnlTableRow } from '../types/dashboard';
import { calculateCube, makePnlTableRows } from '../utils/pnlCalculator';
import { useBaseDataStore } from './useBaseDataStore';
import { useDriverStore } from './useDriverStore';

interface CalculatedStore {
  getCube: () => CalculatedCube;
  getPnLTableRows: () => PnlTableRow[];
  getKpiCards: () => KpiCardData[];
}

export const useCalculatedStore = create<CalculatedStore>(() => ({
  getCube: () => calculateCube(useBaseDataStore.getState(), useDriverStore.getState()),
  getPnLTableRows: () => makePnlTableRows(calculateCube(useBaseDataStore.getState(), useDriverStore.getState())),
  getKpiCards: () => {
    const cube = calculateCube(useBaseDataStore.getState(), useDriverStore.getState());
    const base = cube.scenarios.Base;
    const actual = cube.actual;
    return [
      { label: 'Net Sales', value: base.netSales, delta: ((base.netSales - actual.netSales) / actual.netSales) * 100 },
      { label: 'Gross Margin %', value: base.gmPct, delta: (base.gmPct - actual.gmPct) * 100, isPercent: true, isBps: true },
      { label: 'EBITDA', value: base.ebitda, delta: ((base.ebitda - actual.ebitda) / actual.ebitda) * 100 },
      { label: 'EBITDA %', value: base.ebitdaPct, delta: (base.ebitdaPct - actual.ebitdaPct) * 100, isPercent: true, isBps: true },
      { label: 'PAT', value: base.pat, delta: ((base.pat - actual.pat) / actual.pat) * 100 },
      { label: 'PAT %', value: base.patPct, delta: (base.patPct - actual.patPct) * 100, isPercent: true, isBps: true }
    ];
  }
}));
