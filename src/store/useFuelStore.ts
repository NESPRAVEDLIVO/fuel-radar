// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation, StationAmenities } from '@/types/fuel';
import { mockRegions } from '@/data/mockRegions';
import { mockStations, generateStationsForCity } from '@/data/mockStations';
import { getCitiesForRegion } from '@/data/citiesData';

export type RegionItem = typeof mockRegions[0];

interface FuelStore {
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  regions: typeof mockRegions;
  selectedRegionId: string;
  selectedCity: string;
  viewMode: 'macro' | 'micro';
  stations: GasStation[];
  selectedStationId: string | null;
  selectedFuel: FuelType | 'all';
  onlyAvailable: boolean;
  amenitiesFilter: Partial<StationAmenities>;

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
  selectedRegionId: 'RU-TYU',
  selectedCity: 'Тюмень',
  viewMode: 'macro',
  stations: mockStations,
  selectedStationId: null,
  selectedFuel: 'all',
  onlyAvailable: false,
  amenitiesFilter: {},

  // При смене региона — автоматически выставляем столицу и генерируем её станции
  setSelectedRegion: (regionId) => {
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
      stations: [...state.stations.filter((s) => s.city !== cityName), ...newStations],
    }));
  },

  // При выборе города — проверяем наличие станций и при необходимости догенерируем
  setSelectedCity: (city) => {
    const { stations, selectedRegionId } = get();
    const existing = stations.filter((s) => s.city === city);

    if (existing.length === 0) {
      const cities = getCitiesForRegion(selectedRegionId);
      const targetCity = cities.find((c) => c.name === city) || cities[0];
      const generated = generateStationsForCity(
        selectedRegionId,
        city,
        targetCity?.lat,
        targetCity?.lon
      );
      set({
        selectedCity: city,
        stations: [...stations, ...generated],
      });
    } else {
      set({ selectedCity: city });
    }
  },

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