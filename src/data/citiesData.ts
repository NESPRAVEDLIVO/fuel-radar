import citiesJson from './citiesData.json';
import { getStationCountForCity } from './cityStationCounts';

export interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  population?: number;
  isCapital?: boolean;
  stationCount?: number;
}

// База всех городов РФ
export const REGION_CITIES_MAP: Record<string, CityInfo[]> = citiesJson as Record<
  string,
  CityInfo[]
>;

// Нормализация ID регионов для обратной совместимости
const REGION_ID_NORM: Record<string, string> = {
  'khmao-yugra': 'RU-KHM',
  'tyumen-obl': 'RU-TYU',
  'sverdlovsk-obl': 'RU-SVE',
  'moscow-region': 'RU-MOW',
  'RU-DON': 'RU-DNR',
  'RU-LUG': 'RU-LNR',
  'RU-ZO': 'RU-ZAP',
  'RU-HRS': 'RU-KHE',
};

// Топ-10 мегаполисов России
export const CITIES_TOP10: CityInfo[] = [
  { name: 'Москва', lat: 55.7558, lon: 37.6173, isCapital: true },
  { name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, isCapital: true },
  { name: 'Новосибирск', lat: 55.0084, lon: 82.9357, isCapital: true },
  { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057, isCapital: true },
  { name: 'Казань', lat: 55.7887, lon: 49.1221, isCapital: true },
  { name: 'Нижний Новгород', lat: 56.3269, lon: 44.0059, isCapital: true },
  { name: 'Челябинск', lat: 55.1644, lon: 61.4368, isCapital: true },
  { name: 'Красноярск', lat: 56.0153, lon: 92.8932, isCapital: true },
  { name: 'Самара', lat: 53.1959, lon: 50.1002, isCapital: true },
  { name: 'Уфа', lat: 54.7388, lon: 55.9721, isCapital: true },
];

// Получить города конкретного региона
export function getCitiesForRegion(regionId: string, limit: number = 30): CityInfo[] {
  if (!regionId) return [];
  const canonical = REGION_ID_NORM[regionId] || regionId;
  const list = REGION_CITIES_MAP[canonical] || REGION_CITIES_MAP[regionId] || [];
  return list.slice(0, limit).map((c) => ({
    ...c,
    stationCount: c.stationCount ?? getStationCountForCity(c.name, c.population),
  }));
}

// Быстрый поиск координат города
export function findCityByName(cityName: string, targetRegionId?: string): CityInfo | null {
  if (!cityName) return null;
  const clean = cityName.toLowerCase().trim();

  const enrich = (city: CityInfo): CityInfo => ({
    ...city,
    stationCount: city.stationCount ?? getStationCountForCity(city.name, city.population),
  });

  if (targetRegionId) {
    const canonical = REGION_ID_NORM[targetRegionId] || targetRegionId;
    const list = REGION_CITIES_MAP[canonical] || [];
    const inRegion = list.find((c) => c.name.toLowerCase() === clean);
    if (inRegion) return enrich(inRegion);
  }

  for (const list of Object.values(REGION_CITIES_MAP)) {
    const found = list.find((c) => c.name.toLowerCase() === clean);
    if (found) return enrich(found);
  }

  return null;
}