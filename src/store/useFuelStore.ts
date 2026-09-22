// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { mockRegions } from '@/data/mockRegions';
import { generateStationsForCity } from '@/data/mockStations';
import { getCitiesForRegion, REGION_CITIES_MAP } from '@/data/citiesData';

export type RegionItem = (typeof mockRegions)[0];

interface FuelStore {
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  regions: typeof mockRegions;
  selectedRegionId: string;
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
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

  regions: mockRegions,
  selectedRegionId: '',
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
      set({ selectedRegionId: '', selectedCity: '', stations: [] });
      return;
    }

    const cities = getCitiesForRegion(regionId);
    const capital = cities[0];
    const cityName = capital ? capital.name : 'Главный город';
    const newStations = generateStationsForCity(
      regionId,
      cityName,
      capital?.lat,
      capital?.lon
    );

    set((state) => ({
      selectedRegionId: regionId,
      selectedCity: cityName,
      stations: [
        ...state.stations.filter((s) => s.city.toLowerCase() !== cityName.toLowerCase()),
        ...newStations,
      ],
    }));
  },

  setSelectedCity: (city) => {
    if (!city) {
      set({ selectedCity: '' });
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

    const existing = stations.filter((s) => s.city.toLowerCase() === city.toLowerCase());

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
        selectedCity: city,
        stations: [...stations, ...generated],
      });
    } else {
      set({
        selectedRegionId: targetRegionId || selectedRegionId,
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

    // Фильтр по бренду
    if (selectedBrand && selectedBrand !== 'all') {
      list = list.filter((station) =>
        station.brand.toLowerCase().includes(selectedBrand.toLowerCase())
      );
    }

    // Фильтр по топливу: скрываем заправки, где топлива нет или нет данных
    list = list.filter((station) => {
      const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
      return Boolean(targetFuel && targetFuel.isAvailable);
    });

    return list;
  },
}));