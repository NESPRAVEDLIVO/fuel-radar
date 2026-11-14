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

// Нормализация ID регионов для обратной совместимости (GeoJSON / ISO)
const REGION_ID_NORM: Record<string, string> = {
  'RU-DON': 'RU-DNR',
  'RU-LUG': 'RU-LNR',
  'RU-ZO': 'RU-ZAP',
  'RU-HRS': 'RU-KHE',
};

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