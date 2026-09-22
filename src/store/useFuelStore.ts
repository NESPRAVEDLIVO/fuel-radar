// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation, StationAmenities } from '@/types/fuel';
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

  // Конкретное выбранное топливо (по умолчанию АИ-95, без «Все виды»)
  selectedFuel: FuelType;
  setSelectedFuel: (fuel: FuelType) => void;

  // Фильтр по сетям АЗС
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;

  onlyAvailable: boolean;
  amenitiesFilter: Partial<StationAmenities>;

  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  setViewMode: (mode: 'macro' | 'micro') => void;
  setSelectedStation: (stationId: string | null) => void;
  toggleOnlyAvailable: () => void;
  toggleAmenityFilter: (amenity: keyof StationAmenities) => void;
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
  selectedFuel: 'ai95',
  selectedBrand: 'all',

  setSelectedFuel: (fuel) => set({ selectedFuel: fuel }),
  setSelectedBrand: (brand) => set({ selectedBrand: brand }),

  onlyAvailable: false,
  amenitiesFilter: {},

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
      selectedBrand,
      onlyAvailable,
      amenitiesFilter = {},
      selectedRegionId,
    } = get();

    if (!selectedCity) return [];

    // Базовая выборка станций города
    let list = stations.filter(
      (station) => station.city.toLowerCase() === selectedCity.toLowerCase()
    );

    // Защита от пустого первого рендера (генерируем станции сразу, если массив еще не наполнился)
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

    // 1. Фильтрация по бренду
    if (selectedBrand && selectedBrand !== 'all') {
      list = list.filter((station) =>
        station.brand.toLowerCase().includes(selectedBrand.toLowerCase())
      );
    }

    // 2. Фильтрация по топливу и наличию
    list = list.filter((station) => {
      const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
      if (!targetFuel) return false;
      if (onlyAvailable && !targetFuel.isAvailable) return false;
      return true;
    });

    // 3. Дополнительные фильтры
    for (const [key, value] of Object.entries(amenitiesFilter)) {
      if (value) {
        list = list.filter(
          (station) => station.amenities[key as keyof StationAmenities]
        );
      }
    }

    return list;
  },
}));