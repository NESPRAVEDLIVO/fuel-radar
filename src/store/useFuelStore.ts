// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { findCityByName } from '@/data/citiesData';

export type RegionItem = RegionPriceInfo;

export interface FuelStore {
  theme: string;
  toggleTheme: () => void;

  regions: RegionPriceInfo[];
  selectedRegionId: string;
  selectedRegion: string;
  selectedCity: string;
  viewMode: string;

  stationsViewMode: string;
  setStationsViewMode: (mode: any) => void;

  stations: GasStation[];
  isLoadingStations: boolean;
  selectedStationId: string | null;

  selectedFuel: FuelType;
  setSelectedFuel: (fuel: FuelType) => void;

  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;

  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  fetchStations: (city: string, regionId?: string, lat?: number, lon?: number) => any;
  setViewMode: (mode: any) => void;
  setSelectedStation: (stationId: any) => void;
  getFilteredStations: () => GasStation[];
}

let activeAbortController: AbortController | null = null;

export const useFuelStore: {
  (): FuelStore;
  getState: () => FuelStore;
  setState: (fn: any) => void;
  subscribe: (fn: any) => any;
} = create((set: any, get: any) => ({
  theme: 'dark',
  toggleTheme: () =>
    set((state: any) => {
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
  setStationsViewMode: (mode: any) => set({ stationsViewMode: mode }),

  selectedStationId: null,
  selectedFuel: 'ai92',
  selectedBrand: 'all',

  setSelectedFuel: (fuel: FuelType) => set({ selectedFuel: fuel }),
  setSelectedBrand: (brand: string) => set({ selectedBrand: brand }),

  // 1. Клик по региону карты: только переключает субъект, сетевые запросы НЕ идут
  setSelectedRegion: (regionId: string) => {
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }

    const reg = regionId || '';
    set({
      selectedRegionId: reg,
      selectedRegion: reg,
      selectedCity: '',
      stations: [],
      selectedStationId: null,
      selectedBrand: 'all',
      isLoadingStations: false,
    });
  },

  // 2. Выбор города: сброс фильтра бренда на 'all' и поиск координат
  setSelectedCity: (city: string) => {
    const currentRegion = get().selectedRegionId;
    set({
      selectedCity: city,
      selectedBrand: 'all',
    });

    if (!city) {
      set({ stations: [], isLoadingStations: false });
      return;
    }

    let lat: number | undefined = undefined;
    let lon: number | undefined = undefined;
    try {
      const cityItem = findCityByName(city, currentRegion);
      if (cityItem) {
        lat = cityItem.lat;
        lon = cityItem.lon;
      }
    } catch (e) {
      // Игнорируем ошибку поиска координат
    }

    get().fetchStations(city, currentRegion, lat, lon);
  },

  // 3. Сетевой запрос: ровно один вызов с защитой через AbortController
  fetchStations: async (city: string, regionId?: string, lat?: number, lon?: number) => {
    if (!city) return;

    if (activeAbortController) {
      activeAbortController.abort();
    }
    activeAbortController = new AbortController();

    set({ isLoadingStations: true });

    try {
      const params = new URLSearchParams();
      params.set('city', city.trim());
      if (regionId) params.set('regionId', regionId);
      if (typeof lat === 'number' && !isNaN(lat)) params.set('lat', String(lat));
      if (typeof lon === 'number' && !isNaN(lon)) params.set('lon', String(lon));

      const res = await fetch('/api/stations?' + params.toString(), {
        signal: activeAbortController.signal,
      });

      if (!res.ok) {
        set({ stations: [], isLoadingStations: false });
        return;
      }

      const data = await res.json();
      set({
        stations: Array.isArray(data) ? data : [],
        isLoadingStations: false,
      });
    } catch (err: any) {
      if (err && err.name !== 'AbortError') {
        set({ stations: [], isLoadingStations: false });
      }
    }
  },

  setViewMode: (mode: any) => set({ viewMode: mode }),
  setSelectedStation: (val: any) => {
    if (!val) {
      set({ selectedStationId: null });
    } else if (typeof val === 'string') {
      set({ selectedStationId: val });
    } else if (typeof val === 'object' && val.id) {
      set({ selectedStationId: val.id });
    }
  },

  // 4. Фильтрация заправок
  getFilteredStations: () => {
    const { stations, selectedCity, selectedFuel, selectedBrand } = get();
    if (!selectedCity || !Array.isArray(stations)) return [];

    return stations.filter((station: GasStation) => {
      if (selectedBrand && selectedBrand !== 'all' && station.brand !== selectedBrand) {
        return false;
      }

      if (selectedFuel && Array.isArray(station.fuels)) {
        const fuelItem = station.fuels.find((f: any) => f.type === selectedFuel);
        if (!fuelItem || !fuelItem.isAvailable) return false;
      }

      return true;
    });
  },
}) as any);