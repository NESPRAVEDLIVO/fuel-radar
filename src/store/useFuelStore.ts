// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation, StationAmenities } from '@/types/fuel';
import { mockRegions } from '@/data/mockRegions';
import { mockStations } from '@/data/mockStations';

export type RegionItem = typeof mockRegions[0];

interface FuelStore {
  // Тема сайта
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Данные и фильтры
  regions: typeof mockRegions;
  selectedRegionId: string;
  selectedCity: string;
  viewMode: 'macro' | 'micro';
  stations: GasStation[];
  selectedStationId: string | null;
  selectedFuel: FuelType | 'all';
  onlyAvailable: boolean;
  amenitiesFilter: Partial<StationAmenities>;

  // Экшены
  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  setViewMode: (mode: 'macro' | 'micro') => void;
  setSelectedStation: (stationId: string | null) => void;
  setSelectedFuel: (fuel: FuelType | 'all') => void;
  toggleOnlyAvailable: () => void;
  toggleAmenityFilter: (amenity: keyof StationAmenities) => void;
  getFilteredStations: () => GasStation[];
}

export const useFuelStore = create<FuelStore>((set, get) => ({
  theme: 'dark',
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

  regions: mockRegions,
  selectedRegionId: 'tyumen-obl',
  selectedCity: 'Тюмень',
  viewMode: 'macro',
  stations: mockStations,
  selectedStationId: null,
  selectedFuel: 'all',
  onlyAvailable: false,
  amenitiesFilter: {},

  setSelectedRegion: (regionId) => {
    set({ selectedRegionId: regionId });
  },

  setSelectedCity: (city) => set({ selectedCity: city }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedStation: (stationId) => set({ selectedStationId: stationId }),
  setSelectedFuel: (fuel) => set({ selectedFuel: fuel }),
  toggleOnlyAvailable: () =>
    set((state) => ({ onlyAvailable: !state.onlyAvailable })),
  toggleAmenityFilter: (amenity) =>
    set((state) => ({
      amenitiesFilter: {
        ...state.amenitiesFilter,
        [amenity]: !state.amenitiesFilter[amenity],
      },
    })),

  getFilteredStations: () => {
    const {
      stations = [],
      selectedCity,
      selectedFuel,
      onlyAvailable,
      amenitiesFilter = {},
    } = get();

    if (!stations || !Array.isArray(stations)) return [];

    return stations.filter((station) => {
      if (selectedCity && station.city !== selectedCity) return false;

      if (selectedFuel !== 'all') {
        const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
        if (!targetFuel) return false;
        if (onlyAvailable && !targetFuel.isAvailable) return false;
      } else if (onlyAvailable) {
        const hasAnyFuel = station.fuels.some((f) => f.isAvailable);
        if (!hasAnyFuel) return false;
      }

      for (const [key, value] of Object.entries(amenitiesFilter)) {
        if (value && !station.amenities[key as keyof StationAmenities]) {
          return false;
        }
      }

      return true;
    });
  },
}));