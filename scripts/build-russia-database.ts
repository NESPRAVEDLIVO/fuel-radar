// scripts/build-russia-database.ts
import fs from 'fs';
import path from 'path';
import citiesJson from '../src/data/citiesData.json';

interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  population?: number;
  isCapital?: boolean;
}

interface FuelStationItem {
  id: string;
  name: string;
  brand: string;
  address: string;
  city: string;
  regionId: string;
  coordinates: [number, number];
  distanceKm: number;
  status: 'open' | 'closed';
  priceSource: 'omt_index' | 'direct';
  fuels: {
    type: string;
    price: number;
    isAvailable: boolean;
  }[];
}

const REGION_CITIES_MAP = citiesJson as Record<string, CityInfo[]>;

const DB_DIR = path.resolve(process.cwd(), 'src/data/stations-database');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeBrand(raw: string, regionId: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('сургутнефтегаз') || lower.includes('surgutneftegas')) return 'Сургутнефтегаз';
  if (lower.includes('газпромнефть') || lower.includes('gazpromneft')) return 'Газпромнефть';
  if (lower.includes('газпром') && !lower.includes('нефть')) return 'Газпром';
  if (lower.includes('лукойл') || lower.includes('lukoil')) return 'Лукойл';
  if (
    lower.includes('роснефть') ||
    lower.includes('rosneft') ||
    lower.includes('рн-') ||
    lower.includes('подсолнух') ||
    lower.includes('кнп') ||
    lower.includes('красноярскнефтепродукт')
  ) {
    return 'Роснефть';
  }
  if (lower.includes('татнефть') || lower.includes('tatneft')) return 'Татнефть';
  if (lower.includes('башнефть') || lower.includes('bashneft')) return 'Башнефть';
  if (lower.includes('тебойл') || lower.includes('teboil')) return 'Teboil';
  if (lower.includes('нефтемаркет')) return 'Нефтемаркет';
  if (lower.includes('ирбис') || lower.includes('irbis')) return 'IRBIS';
  if (lower.includes('опти') || lower.includes('opti')) return 'ОПТИ';
  if (lower.includes('октан')) return 'Октан';
  if (lower.includes('простор')) return 'Простор';
  if (lower.includes('юганскнефтепродукт') || lower.includes('юнгс')) return 'ЮганскНефтеПродукт';

  if (regionId === 'RU-KHM') return 'Сургутнефтегаз';
  if (regionId === 'RU-TA') return 'Татнефть';
  if (regionId === 'RU-BA') return 'Башнефть';
  if (regionId === 'RU-SVE' || regionId === 'RU-TYU') return 'Газпромнефть';
  if (regionId === 'RU-BU' || regionId === 'RU-AL' || regionId === 'RU-IN') return 'Роснефть';

  return 'АЗС';
}

function isTooClose(lat1: number, lon1: number, lat2: number, lon2: number): boolean {
  return Math.abs(lat1 - lat2) < 0.0008 && Math.abs(lon1 - lon2) < 0.0012;
}

function getCityRadiusKm(cityName: string, population?: number): number {
  const norm = cityName.toLowerCase().trim().replace(/ё/g, 'е');
  if (norm.includes('москва')) return 22;
  if (norm.includes('санкт-петербург') || norm.includes('питер')) return 18;
  if (norm.includes('сочи') || norm.includes('адлер')) return 25;
  if (norm.includes('волгоград')) return 22;
  if (norm.includes('сургут')) return 3.6;
  if (norm.includes('нижневартовск')) return 4.4;
  if (norm.includes('нефтеюганск')) return 5.3;
  if (norm.includes('ханты-мансийск')) return 6.0;
  if (norm.includes('нягань')) return 4.5;
  if (norm.includes('когалым')) return 4.0;
  if (norm.includes('мегион') || norm.includes('радужный') || norm.includes('лангепас')) return 3.5;
  if (norm.includes('урай') || norm.includes('пыть-ях') || norm.includes('югорск') || norm.includes('советский')) return 4.0;
  if (norm.includes('нефтекамск')) return 7.5;

  if (typeof population === 'number' && population > 0) {
    if (population >= 1_000_000) return 15;
    if (population >= 500_000) return 11;
    if (population >= 250_000) return 8.0;
    if (population >= 100_000) return 6.5;
    if (population >= 40_000) return 4.5;
  }
  return 3.5;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchCityStationsOverpass(city: CityInfo, regionId: string): Promise<FuelStationItem[]> {
  const radiusKm = getCityRadiusKm(city.name, city.population);
  const dLat = radiusKm / 111.13;
  const dLon = radiusKm / (111.13 * Math.max(0.3, Math.cos((city.lat * Math.PI) / 180)));

  const south = (city.lat - dLat).toFixed(5);
  const north = (city.lat + dLat).toFixed(5);
  const west = (city.lon - dLon).toFixed(5);
  const east = (city.lon + dLon).toFixed(5);

  const query = `[out:json][timeout:15];(node["amenity"="fuel"](${south},${west},${north},${east});way["amenity"="fuel"](${south},${west},${north},${east}););out center qt;`;

  const mirrors = [
    'https://overpass.openstreetmap.fr/api/interpreter',
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  let elements: any[] = [];
  for (const mirror of mirrors) {
    try {
      const res = await fetch(mirror, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'FuelRadarDatabaseBuilder/1.0',
        },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(9000),
      });

      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data.elements) && data.elements.length > 0) {
        elements = data.elements;
        break;
      }
    } catch {
      continue;
    }
  }

  if (elements.length === 0) return [];

  const stations: FuelStationItem[] = [];

  elements.forEach((el) => {
    const sLat = el.lat || el.center?.lat;
    const sLon = el.lon || el.center?.lon;
    if (!sLat || !sLon) return;

    const dist = Number(haversine(city.lat, city.lon, sLat, sLon).toFixed(1));
    if (dist > radiusKm) return;

    const tags = el.tags || {};
    if (tags.access === 'private' || tags.access === 'no') return;

    const rawBrand = tags.brand || tags['brand:ru'] || tags.operator || tags.name || '';
    const brand = normalizeBrand(rawBrand, regionId);

    if (stations.some((st) => st.brand === brand && isTooClose(st.coordinates[0], st.coordinates[1], sLat, sLon))) {
      return;
    }

    let num = tags.ref || tags['ref:ru'] || tags['operator:ref'] || '';
    if (!num && tags.name) {
      const m = tags.name.match(/№\s*(\d+)/);
      if (m) num = m[1];
    }
    if (!num) num = String(stations.length + 1);

    const street = tags['addr:street'] || tags['contact:street'] || tags['street'] || tags['highway'] || '';
    const house = tags['addr:housenumber'] || tags['contact:housenumber'] || '';

    let address = '';
    if (street && house) {
      address = `г. ${city.name}, ${street}, ${house}`;
    } else if (street) {
      address = `г. ${city.name}, ${street}`;
    } else {
      address = `г. ${city.name}, АЗС №${num}`;
    }

    stations.push({
      id: 'osm-' + el.id,
      name: `${brand} АЗС №${num}`,
      brand,
      address,
      city: city.name,
      regionId,
      coordinates: [sLat, sLon],
      distanceKm: dist,
      status: 'open',
      priceSource: 'omt_index',
      fuels: [],
    });
  });

  stations.sort((a, b) => a.distanceKm - b.distanceKm);

  // Обогащение отсутствующих улиц через Nominatim reverse lookup
  const missing = stations.filter((s) => s.address.includes('АЗС №'));
  if (missing.length > 0) {
    for (const s of missing.slice(0, 15)) {
      try {
        const [lat, lon] = s.coordinates;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
          {
            headers: { 'User-Agent': 'FuelRadarApp/1.0', 'Accept-Language': 'ru' },
            signal: AbortSignal.timeout(2000),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const addr = data.address || {};
          const road = addr.road || addr.street || addr.highway || addr.suburb || addr.industrial || '';
          const house = addr.house_number || '';
          if (road) {
            s.address = house ? `г. ${city.name}, ${road}, ${house}` : `г. ${city.name}, ${road}`;
          }
        }
        await sleep(300);
      } catch {}
    }
  }

  return stations;
}

export async function buildRegion(regionId: string) {
  const cities = REGION_CITIES_MAP[regionId] || [];
  if (cities.length === 0) {
    console.log(`Регион ${regionId} не найден в citiesData.json`);
    return;
  }

  console.log(`\n========================================`);
  console.log(`Сборка базы АЗС для региона ${regionId} (${cities.length} городов)...`);
  console.log(`========================================`);

  const allStations: FuelStationItem[] = [];
  const citySummary: Record<string, number> = {};

  for (const city of cities) {
    process.stdout.write(`  [${city.name}] сборка... `);
    const stations = await fetchCityStationsOverpass(city, regionId);
    console.log(`найдено: ${stations.length} АЗС`);
    citySummary[city.name] = stations.length;
    allStations.push(...stations);
    await sleep(600);
  }

  const outFile = path.join(DB_DIR, `${regionId}.json`);
  fs.writeFileSync(outFile, JSON.stringify(allStations, null, 2), 'utf-8');

  console.log(`\n Сохранено в ${outFile}: всего ${allStations.length} АЗС.`);
  return citySummary;
}

// Запуск напрямую через CLI: npx tsx scripts/build-russia-database.ts [regionId1] [regionId2] ...
async function main() {
  const regions = process.argv.slice(2);
  const targetRegions = regions.length > 0 ? regions : ['RU-KHM'];

  for (const reg of targetRegions) {
    await buildRegion(reg);
  }
}

if (require.main === module) {
  main().catch(console.error);
}
