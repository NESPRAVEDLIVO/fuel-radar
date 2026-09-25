// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS, RegionPriceInfo } from '@/data/allRegionsData';
import { getCitiesForRegion, findCityByName, REGION_CITIES_MAP } from '@/data/citiesData';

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

let activeAbortController: AbortController | null = null;

// Исправлено: добавлены () после , чтобы TS распознал типы
export const useFuelStore = create<FuelStore>()((set, get) => ({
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
  setStationsViewMode: (mode: 'list' | 'map') => set({ stationsViewMode: mode }),

  selectedStationId: null,
  selectedFuel: 'ai92',
  selectedBrand: 'all',

  setSelectedFuel: (fuel) => set({ selectedFuel: fuel }),
  setSelectedBrand: (brand) => set({ selectedBrand: brand }),

  // 1. КЛИК ПО КАРТЕ: Только меняем стейт региона. Запросы в сеть НЕ идут.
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

    set({
      selectedRegionId: regionId,
      selectedRegion: regionId,
      selectedCity: '', // Сбрасываем город
      stations: [], // Очищаем старые станции
      selectedStationId: null,
      selectedBrand: 'all',
      isLoadingStations: false,
    });
  },

  // 2. СЕТЕВОЙ ЗАПРОС: Убивает дубликаты от React, если они происходят
  fetchStations: async (city: string, regionId?: string, lat?: number, lon?: number) => {
    if (!city) return;

    // Если запрос уже идет, убиваем старый, чтобы не было дублей в Network
    if (activeAbortController) {
      activeAbortController.abort();
    }
    activeAbortController = new AbortController();

    set({ isLoadingStations: true });

    try {
      const state = get();
      const targetRegion = regionId || state.selectedRegionId || state.selectedRegion;
      
      let url = `/api/stations?city=${encodeURIComponent(city.trim())}&regionId=${encodeURIComponent(targetRegion)}`;
      if (lat !== undefined && lon !== undefined && !isNaN(lat) && !isNaN(lon)) {
        url += `&lat=${lat}&lon=${lon}`;
      }

      const res = await fetch(url, {
        cache: 'no-store',
        signal: activeAbortController.signal,
      });

      if (res.ok) {
        const data: GasStation[] = await res.json();
        set({ stations: data, isLoadingStations: false, selectedBrand: 'all' });
      } else {
        set({ stations: [], isLoadingStations: false });
      }
    } catch (err: any) {
      // Игнорируем ошибку отмены дублирующего запроса
      if (err.name === 'AbortError') return;
      set({ stations: [], isLoadingStations: false });
    }
  },

  // 3. ВЫБОР ГОРОДА (В чипсах или поиске)
  setSelectedCity: (cityName: string) => {
    if (!cityName) {
      if (activeAbortController) {
        activeAbortController.abort();
        activeAbortController = null;
      }
      set({
        selectedCity: '',
        stations: [],
        selectedStationId: null,
        selectedBrand: 'all',
        isLoadingStations: false,
      });
      return;
    }

    const state = get();
    let targetRegion = state.selectedRegionId || state.selectedRegion;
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
      selectedRegionId: targetRegion || state.selectedRegionId,
      selectedRegion: targetRegion || state.selectedRegion,
      selectedCity: cityName,
      selectedStationId: null,
      selectedBrand: 'all',
    });

    // Инициируем вызов
    get().fetchStations(cityName, targetRegion, cityObj?.lat, cityObj?.lon);
  },

  setViewMode: (mode: 'macro' | 'micro') => set({ viewMode: mode }),
  setSelectedStation: (stationId: string | null) => set({ selectedStationId: stationId }),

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