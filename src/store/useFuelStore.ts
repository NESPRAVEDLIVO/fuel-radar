// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { generateStationsForCity } from '@/data/mockStations';
import { getCitiesForRegion, REGION_CITIES_MAP } from '@/data/citiesData';

export type RegionItem = RegionPriceInfo;

interface FuelStore {
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  regions: RegionPriceInfo[];
  selectedRegionId: string;
  selectedRegion: string;
  selectedCity: string;
  viewMode: 'macro' | 'micro';

  stationsViewMode: 'list' | 'map';
  setStationsViewMode: (mode: 'list' | 'map') => void;

  stations: GasStation[];
  selectedStationId: string | null;

  selectedFuel: FuelType;
  setSelectedFuel: (fuel: FuelType) => void;

  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;

  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  setViewMode: (mode: 'macro' | 'micro') => void;
  setSelectedStation: (stationId: string | null) => void;
  getFilteredStations: () => GasStation[];
}

export const useFuelStore = create<FuelStore>((set, get) => ({
  theme: 'dark',
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', nextTheme);
      }
      return { theme: nextTheme };
    }),

  // Список всех субъектов РФ с актуальными ценами ОМТ
  regions: Object.values(ALL_RUSSIA_REGIONS),
  selectedRegionId: '',
  selectedRegion: '',
  selectedCity: '',
  stations: [],

  viewMode: 'macro',
  stationsViewMode: 'list',
  setStationsViewMode: (mode) => set({ stationsViewMode: mode }),

  selectedStationId: null,
  selectedFuel: 'ai92',
  selectedBrand: 'all',

  setSelectedFuel: (fuel) => set({ selectedFuel: fuel }),
  setSelectedBrand: (brand) => set({ selectedBrand: brand }),

  setSelectedRegion: (regionId) => {
    if (!regionId) {
      set({
        selectedRegionId: '',
        selectedRegion: '',
        selectedCity: '',
        stations: [],
        selectedStationId: null,
      });
      return;
    }

    set({
      selectedRegionId: regionId,
      selectedRegion: regionId,
      selectedCity: '',
      selectedStationId: null,
    });
  },

  setSelectedCity: (city) => {
    if (!city) {
      set({ selectedCity: '', selectedStationId: null });
      return;
    }

    const { stations, selectedRegionId } = get();

    let targetRegionId = selectedRegionId;
    if (!targetRegionId) {
      for (const [regId, cityList] of Object.entries(REGION_CITIES_MAP)) {
        if (cityList.some((c) => c.name.toLowerCase() === city.toLowerCase())) {
          targetRegionId = regId;
          break;
        }
      }
    }

    const existing = stations.filter(
      (s) => s.city.toLowerCase() === city.toLowerCase()
    );

    if (existing.length === 0 && targetRegionId) {
      const cities = getCitiesForRegion(targetRegionId);
      const targetCity =
        cities.find((c) => c.name.toLowerCase() === city.toLowerCase()) || cities[0];
      const generated = generateStationsForCity(
        targetRegionId,
        city,
        targetCity?.lat,
        targetCity?.lon
      );
      set({
        selectedRegionId: targetRegionId,
        selectedRegion: targetRegionId,
        selectedCity: city,
        stations: [...stations, ...generated],
      });
    } else {
      set({
        selectedRegionId: targetRegionId || selectedRegionId,
        selectedRegion: targetRegionId || selectedRegionId,
        selectedCity: city,
      });
    }
  },

  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedStation: (stationId) => set({ selectedStationId: stationId }),

  getFilteredStations: () => {
    const {
      stations = [],
      selectedCity,
      selectedFuel,
      selectedBrand,
      selectedRegionId,
    } = get();

    if (!selectedCity) return [];

    let list = stations.filter(
      (station) => station.city.toLowerCase() === selectedCity.toLowerCase()
    );

    if (list.length === 0 && selectedRegionId) {
      const cities = getCitiesForRegion(selectedRegionId);
      const targetCity =
        cities.find((c) => c.name.toLowerCase() === selectedCity.toLowerCase()) ||
        cities[0];
      list = generateStationsForCity(
        selectedRegionId,
        selectedCity,
        targetCity?.lat,
        targetCity?.lon
      );
    }

    if (selectedBrand && selectedBrand !== 'all') {
      list = list.filter((station) =>
        station.brand.toLowerCase().includes(selectedBrand.toLowerCase())
      );
    }

    list = list.filter((station) => {
      const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
      return Boolean(targetFuel && targetFuel.isAvailable);
    });

    return list;
  },
}));