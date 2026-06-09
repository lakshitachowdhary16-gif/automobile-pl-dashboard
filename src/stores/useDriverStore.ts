import { create } from 'zustand';
import { CommodityKey, DriverState, Segment } from '../types/dashboard';
import { baseCommodityPrices, baseData } from '../utils/seedData';

const initialPromotions = {
  PV: baseData.actual.segments.PV.promoPerUnit,
  '2W': baseData.actual.segments['2W'].promoPerUnit,
  CV: baseData.actual.segments.CV.promoPerUnit
};

export const useDriverStore = create<DriverState>((set) => ({
  volumeIndex: { PV: 0, '2W': 0, CV: 0 },
  evShare: {
    PV: Math.round(baseData.actual.segments.PV.evShare * 100),
    '2W': Math.round(baseData.actual.segments['2W'].evShare * 100),
    CV: Math.round(baseData.actual.segments.CV.evShare * 100)
  },
  salesPromotion: initialPromotions,
  commodities: baseCommodityPrices,
  netForexExposurePct: 12,
  royaltyOn: true,
  setVolumeIndex: (segment: Segment, value: number) =>
    set((state) => ({ volumeIndex: { ...state.volumeIndex, [segment]: value } })),
  setEvShare: (segment: Segment, value: number) => set((state) => ({ evShare: { ...state.evShare, [segment]: value } })),
  setSalesPromotion: (segment: Segment, value: number) =>
    set((state) => ({ salesPromotion: { ...state.salesPromotion, [segment]: value } })),
  setCommodity: (commodity: CommodityKey, value: number) =>
    set((state) => ({ commodities: { ...state.commodities, [commodity]: value } })),
  setNetForexExposurePct: (value: number) => set({ netForexExposurePct: value }),
  setRoyaltyOn: (value: boolean) => set({ royaltyOn: value })
}));
