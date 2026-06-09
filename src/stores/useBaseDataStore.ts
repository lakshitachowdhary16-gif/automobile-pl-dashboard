import { create } from 'zustand';
import { BaseDataState } from '../types/dashboard';
import { baseData } from '../utils/seedData';

export const useBaseDataStore = create<BaseDataState>(() => baseData);
