// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { findCityByName } from '@/data/citiesData';

export type RegionItem = RegionPriceInfo;

export interface FuelStore {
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

export const BRAND_ALIASES: Record<string, string[]> = {
  газпром: ['газпром', 'gazprom', 'газпромнефть'],
  лукойл: ['лукойл', 'lukoil'],
  роснефть: ['роснефть', 'rosneft'],
  татнефть: ['татнефть', 'tatneft'],
  башнефть: ['башнефть', 'bashneft'],
  teboil: ['teboil', 'тебойл', 'shell'],
  сургутнефтегаз: ['сургутнефтегаз', 'surgut'],
};

let activeAbortController: AbortController | null = null;

export const useFuelStore = create<FuelStore>()((set, get) => ({
  theme: 'dark',
  toggleTheme: () => {},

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

  setSelectedRegion: (regionId: string) => {
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }

    if (!regionId) {
      set({
        selectedRegionId: '',
        selectedRegion: '',
        selectedCity: '',
        stations: [],
        selectedStationId: null,
        selectedBrand: 'all',
        isLoadingStations: false,
      });
      return;
    }

    const defaultCityMap: Record<string, string> = {
      'RU-MOW': 'Москва',
      'RU-SPE': 'Санкт-Петербург',
      'RU-SEV': 'Севастополь',
    };
    const defaultCity = defaultCityMap[regionId] || '';

    set({
      selectedRegionId: regionId,
      selectedRegion: regionId,
      selectedCity: defaultCity,
      stations: [],
      selectedStationId: null,
      selectedBrand: 'all',
      isLoadingStations: Boolean(defaultCity),
    });

    if (defaultCity) {
      get().setSelectedCity(defaultCity);
    }
  },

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
    } catch {}

    get().fetchStations(city, currentRegion, lat, lon);
  },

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

      const res = await fetch(`/api/stations?${params.toString()}`, {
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
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        set({ stations: [], isLoadingStations: false });
      }
    }
  },

  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedStation: (stationId) => set({ selectedStationId: stationId }),

  getFilteredStations: () => {
    const { stations, selectedCity, selectedFuel, selectedBrand } = get();
    if (!selectedCity || !Array.isArray(stations)) return [];

    return stations.filter((station) => {
      // 1. Фильтр по сети АЗС с поддержкой синонимов и регистра
      if (selectedBrand && selectedBrand !== 'all') {
        const sBrand = (station.brand || '').toLowerCase();
        const fBrand = selectedBrand.toLowerCase();
        const aliases = BRAND_ALIASES[fBrand] || [fBrand];
        const isMatch = aliases.some((a) => sBrand.includes(a) || a.includes(sBrand));
        if (!isMatch) return false;
      }

      // 2. Фильтр по доступности топлива
      if (selectedFuel && Array.isArray(station.fuels)) {
        const fuelItem = station.fuels.find((f) => f.type === selectedFuel);
        if (!fuelItem || !fuelItem.isAvailable) return false;
      }

      return true;
    });
  },
}));