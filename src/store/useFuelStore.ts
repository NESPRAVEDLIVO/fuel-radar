// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { getCitiesForRegion, findCityByName, REGION_CITIES_MAP } from '@/data/citiesData';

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
  isLoadingStations: boolean;
  selectedStationId: string | null;

  selectedFuel: FuelType;
  setSelectedFuel: (fuel: FuelType) => void;

  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;

  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  fetchStations: (city: string, regionId?: string, lat?: number, lon?: number) => Promise<void>;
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

  regions: Object.values(ALL_RUSSIA_REGIONS),
  selectedRegionId: '',
  selectedRegion: '',
  selectedCity: '',
  stations: [],
  isLoadingStations: false,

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
        selectedBrand: 'all',
      });
      return;
    }

    const cities = getCitiesForRegion(regionId, 30);
    const defaultCity = cities[0]?.name || '';

    set({
      selectedRegionId: regionId,
      selectedRegion: regionId,
      selectedCity: defaultCity,
      selectedStationId: null,
      selectedBrand: 'all',
    });

    if (defaultCity) {
      get().fetchStations(defaultCity, regionId, cities[0]?.lat, cities[0]?.lon);
    }
  },

  fetchStations: async (city: string, regionId?: string, lat?: number, lon?: number) => {
    if (!city) return;
    set({ isLoadingStations: true });

    try {
      const targetRegion = regionId || get().selectedRegionId || get().selectedRegion;
      let url = `/api/stations?city=${encodeURIComponent(city)}&regionId=${encodeURIComponent(targetRegion)}`;
      if (lat && lon) {
        url += `&lat=${lat}&lon=${lon}`;
      }

      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const data: GasStation[] = await res.json();
        set({ stations: data, isLoadingStations: false, selectedBrand: 'all' });
      } else {
        set({ stations: [], isLoadingStations: false });
      }
    } catch {
      set({ stations: [], isLoadingStations: false });
    }
  },

  setSelectedCity: (cityName) => {
    if (!cityName) {
      set({ selectedCity: '', stations: [], selectedStationId: null, selectedBrand: 'all' });
      return;
    }

    const { selectedRegionId, selectedRegion } = get();
    let targetRegion = selectedRegionId || selectedRegion;
    const cityObj = findCityByName(cityName, targetRegion);

    if (!targetRegion) {
      for (const [rId, cList] of Object.entries(REGION_CITIES_MAP)) {
        if (cList.some((c) => c.name.toLowerCase() === cityName.toLowerCase())) {
          targetRegion = rId;
          break;
        }
      }
    }

    set({
      selectedRegionId: targetRegion || selectedRegionId,
      selectedRegion: targetRegion || selectedRegion,
      selectedCity: cityName,
      selectedStationId: null,
      selectedBrand: 'all',
    });

    get().fetchStations(cityName, targetRegion, cityObj?.lat, cityObj?.lon);
  },

  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedStation: (stationId) => set({ selectedStationId: stationId }),

  getFilteredStations: () => {
    const { stations = [], selectedCity, selectedFuel, selectedBrand } = get();
    if (!stations || stations.length === 0) return [];

    let list = stations;

    if (selectedCity) {
      const cityFiltered = list.filter(
        (s) => s.city.toLowerCase().trim() === selectedCity.toLowerCase().trim()
      );
      if (cityFiltered.length > 0) {
        list = cityFiltered;
      }
    }

    if (selectedBrand && selectedBrand !== 'all') {
      list = list.filter((s) =>
        s.brand.toLowerCase().includes(selectedBrand.toLowerCase())
      );
    }

    list = list.filter((s) => {
      const targetFuel = s.fuels.find((f) => f.type === selectedFuel);
      return Boolean(targetFuel && targetFuel.isAvailable);
    });

    return list;
  },
}));