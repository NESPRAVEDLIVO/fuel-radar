// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation, RegionData, StationAmenities } from '../types/fuel';
import { mockRegions } from '../data/mockRegions';
import { mockStations } from '../data/mockStations';

export type MapViewMode = 'macro' | 'micro';

interface FuelStoreState {
  regions: RegionData[];
  stations: GasStation[];

  // Режим отображения карты
  viewMode: MapViewMode;
  selectedRegionId: string;
  selectedCity: string;
  selectedStationId: string | null;

  // Фильтры колонок
  selectedFuel: FuelType | 'all';
  onlyAvailable: boolean;
  amenitiesFilter: Partial<Record<keyof StationAmenities, boolean>>;

  // Действия
  setViewMode: (mode: MapViewMode) => void;
  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  setSelectedStation: (stationId: string | null) => void;
  setSelectedFuel: (fuel: FuelType | 'all') => void;
  toggleOnlyAvailable: () => void;
  toggleAmenityFilter: (key: keyof StationAmenities) => void;
  resetFilters: () => void;

  getFilteredStations: () => GasStation[];
}

export const useFuelStore = create<FuelStoreState>((set, get) => ({
  regions: mockRegions,
  stations: mockStations,

  viewMode: 'macro', // Старт с интерактивной карты РФ (стиль NoFuel)
  selectedRegionId: 'tyumen-obl',
  selectedCity: 'Тюмень',
  selectedStationId: null,

  selectedFuel: 'all',
  onlyAvailable: true,
  amenitiesFilter: {},

  setViewMode: (mode) => set({ viewMode: mode }),

  setSelectedRegion: (regionId) => {
    set({
      selectedRegionId: regionId,
      selectedStationId: null,
    });
  },

  setSelectedCity: (city) => set({ selectedCity: city, selectedStationId: null }),

  setSelectedStation: (stationId) => set({ selectedStationId: stationId }),

  setSelectedFuel: (fuel) => set({ selectedFuel: fuel }),

  toggleOnlyAvailable: () => set((state) => ({ onlyAvailable: !state.onlyAvailable })),

  toggleAmenityFilter: (key) =>
    set((state) => ({
      amenitiesFilter: {
        ...state.amenitiesFilter,
        [key]: !state.amenitiesFilter[key],
      },
    })),

  resetFilters: () =>
    set({
      selectedFuel: 'all',
      onlyAvailable: true,
      amenitiesFilter: {},
    }),

  getFilteredStations: () => {
    const { stations, selectedRegionId, selectedCity, selectedFuel, onlyAvailable, amenitiesFilter } = get();

    return stations.filter((station) => {
      if (station.regionId !== selectedRegionId) return false;
      if (selectedCity && station.city !== selectedCity) return false;

      if (selectedFuel !== 'all') {
        const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
        if (!targetFuel) return false;
        if (onlyAvailable && !targetFuel.isAvailable) return false;
      } else if (onlyAvailable) {
        const hasAnyFuel = station.fuels.some((f) => f.isAvailable);
        if (!hasAnyFuel) return false;
      }

      for (const [key, isRequired] of Object.entries(amenitiesFilter)) {
        if (isRequired) {
          const amenityKey = key as keyof StationAmenities;
          if (!station.amenities[amenityKey]) return false;
        }
      }

      return true;
    });
  },
}));