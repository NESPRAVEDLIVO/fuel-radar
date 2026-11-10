// src/types/fuel.ts

export type FuelType = 'ai92' | 'ai95' | 'ai98' | 'ai100' | 'dt' | 'gas' | 'sug' | 'kpg';

export type RestrictionLevel = 'full' | 'partial' | 'none';

export interface FuelItem {
  type: FuelType;
  price: number;
  isAvailable: boolean;
}

export interface GasStation {
  id: string;
  brand: string;
  name: string;
  address: string;
  city: string;
  regionId: string;
  coordinates: [number, number];
  distanceKm: number; // Расстояние до заправки (как в Т-Банке)
  fuels: FuelItem[];
  status: 'open' | 'limited' | 'closed';
  priceSource?: 'omt_index' | 'direct';
}

export interface RegionAnalytics {
  id: string;
  name: string;
  city: string;
  restriction: RestrictionLevel;
  prices: {
    ai92: number;
    ai95: number;
    ai100?: number;
    dt: number;
    gas?: number;
    sug?: number | null;
    kpg?: number | null;
  };
}