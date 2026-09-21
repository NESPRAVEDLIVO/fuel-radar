// src/store/useFuelStore.ts
import { create } from 'zustand';
import { FuelType, GasStation, RegionData, StationAmenities } from '../types/fuel';
import { mockRegions } from '../data/mockRegions';
import { mockStations } from '../data/mockStations';

interface FuelStoreState {
  // Данные
  regions: RegionData[];
  stations: GasStation[];

  // Навигация и фокус
  selectedRegionId: string;
  selectedCity: string;
  selectedStationId: string | null;

  // Фильтры
  selectedFuel: FuelType | 'all';
  onlyAvailable: boolean; // Показывать только где 100% есть топливо
  amenitiesFilter: Partial<Record<keyof StationAmenities, boolean>>;

  // Действия (Actions)
  setSelectedRegion: (regionId: string) => void;
  setSelectedCity: (city: string) => void;
  setSelectedStation: (stationId: string | null) => void;
  setSelectedFuel: (fuel: FuelType | 'all') => void;
  toggleOnlyAvailable: () => void;
  toggleAmenityFilter: (key: keyof StationAmenities) => void;
  resetFilters: () => void;

  // Селекторы (вычисляемые значения)
  getFilteredStations: () => GasStation[];
}

export const useFuelStore = create<FuelStoreState>((set, get) => ({
  regions: mockRegions,
  stations: mockStations,

  selectedRegionId: 'tyumen-obl',
  selectedCity: 'Тюмень',
  selectedStationId: null,

  selectedFuel: 'all',
  onlyAvailable: true, // По умолчанию отсекаем пустые АЗС ("Out of fuel")[cite: 15]
  amenitiesFilter: {},

  setSelectedRegion: (regionId) => {
    const region = get().regions.find((r) => r.id === regionId);
    set({
      selectedRegionId: regionId,
      selectedStationId: null, // Сбрасываем выбранную станцию при смене региона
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

  // Фильтрация заправок по всем заданным параметрам
  getFilteredStations: () => {
    const { stations, selectedRegionId, selectedCity, selectedFuel, onlyAvailable, amenitiesFilter } = get();

    return stations.filter((station) => {
      // 1. Фильтр по региону и городу
      if (station.regionId !== selectedRegionId) return false;
      if (selectedCity && station.city !== selectedCity) return false;

      // 2. Фильтр по марке топлива
      if (selectedFuel !== 'all') {
        const targetFuel = station.fuels.find((f) => f.type === selectedFuel);
        if (!targetFuel) return false;
        // Если включен режим 100% наличия, проверяем аппаратный статус
        if (onlyAvailable && !targetFuel.isAvailable) return false;
      } else if (onlyAvailable) {
        // Если выбрано "все топлива", должна быть доступна хотя бы одна колонка
        const hasAnyFuel = station.fuels.some((f) => f.isAvailable);
        if (!hasAnyFuel) return false;
      }

      // 3. Фильтры удобств (круглосуточно, туалет, оплата из машины и т.д.)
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