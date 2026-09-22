// src/types/fuel.ts

export type FuelType = 'ai92' | 'ai95' | 'ai98' | 'ai100' | 'dt' | 'gas';

export type RestrictionLevel = 'full' | 'partial' | 'none';

export interface FuelItem {
  type: FuelType;
  price: number;
  isAvailable: boolean;
}

export interface StationAmenities {
  paymentInCar?: boolean; // Оплата топлива прямо в приложении / из машины
}

export interface GasStation {
  id: string;
  brand: string;
  name: string;
  address: string;
  city: string;
  regionId: string;
  coordinates: [number, number];
  rating: number;
  reviewsCount: number;
  fuels: FuelItem[];
  amenities: StationAmenities;
  status: 'open' | 'limited' | 'closed';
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
  };
}