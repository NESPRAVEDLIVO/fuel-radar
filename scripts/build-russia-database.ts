//Срипт для сборки полной бд АЗС России по всем регионам для офлайн-работы и индексации.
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
  if (lower.includes('сургутнефтегаз') || lower.includes('surgutneftegas') || lower.includes('кириши')) return 'Сургутнефтегаз';
  if (lower.includes('газпромнефть') || lower.includes('gazpromneft')) return 'Газпромнефть';
  if (lower.includes('нефтьмагистраль')) return 'Нефтьмагистраль';
  if (lower.includes('трасса') && !lower.includes('автотрасса')) return 'Трасса';
  if (lower.includes('ека') || lower.includes('eka')) return 'ЕКА';
  if (lower.includes('колыма')) return 'Колыманефтепродукт';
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
  if (lower.includes('саханефтегаз') || lower.includes('снгс')) return 'Саханефтегазсбыт';
  if (lower.includes('туймаада')) return 'Туймаада-Нефть';
  if (lower.includes('сибойл')) return 'Сибойл';
  if (lower.includes('ннк') || lower.includes('альянс') || lower.includes('приморнефтепродукт') || lower.includes('камчатнефтепродукт')) return 'ННК';
  if (lower.includes('25 часов') || lower.includes('25 hours')) return '25 Часов';
  if (lower.includes('брк') || lower.includes('байкальская региональная')) return 'БРК';
  if (lower.includes('крайснефть')) return 'КрайсНефть';
  if (lower.includes('омни')) return 'Омни';
  if (lower.includes('движение')) return 'Движение';
  if (lower.includes('топлайн') || lower.includes('topline')) return 'Топлайн';
  if (lower.includes('прайм')) return 'Прайм';
  if (lower.includes('flash') || lower.includes('флэш')) return 'Flash';
  if (lower.includes('торэко') || lower.includes('toreko')) return 'Торэко';
  if (lower.includes('олви') || lower.includes('olvi')) return 'ОЛВИ';
  if (lower.includes('атан') || lower.includes('atan')) return 'ATAN';
  if (lower.includes('тэс') || lower.includes('tes')) return 'ТЭС';
  if (lower.includes('redpetrol') || lower.includes('редпетрол')) return 'RedPetrol';
  if (lower.includes('formula') || lower.includes('формула')) return 'Formula';
  if (lower.includes('новатэк') || lower.includes('novatek')) return 'НОВАТЭК';
  if (lower.includes('ртк') || lower.includes('республиканская топливная')) return 'РТК';

  if (regionId === 'RU-KHM' || regionId === 'RU-NGR' || regionId === 'RU-PSK' || regionId === 'RU-TVE') return 'Сургутнефтегаз';
  if (regionId === 'RU-TA' || regionId === 'RU-CU') return 'Татнефть';
  if (regionId === 'RU-BA' || regionId === 'RU-ORE') return 'Башнефть';
  if (regionId === 'RU-CR' || regionId === 'RU-SEV') return 'ATAN';
  if (regionId === 'RU-DNR' || regionId === 'RU-LNR') return 'РТК';
  if (
    regionId === 'RU-SVE' ||
    regionId === 'RU-TYU' ||
    regionId === 'RU-KEM' ||
    regionId === 'RU-MOS' ||
    regionId === 'RU-NVS' ||
    regionId === 'RU-OMS' ||
    regionId === 'RU-TOM' ||
    regionId === 'RU-YAR' ||
    regionId === 'RU-YAN'
  ) {
    return 'Газпромнефть';
  }
  if (
    regionId === 'RU-KO' ||
    regionId === 'RU-ME' ||
    regionId === 'RU-MO' ||
    regionId === 'RU-UD' ||
    regionId === 'RU-KDA' ||
    regionId === 'RU-ARK' ||
    regionId === 'RU-AST' ||
    regionId === 'RU-VGG' ||
    regionId === 'RU-VLG' ||
    regionId === 'RU-VLA' ||
    regionId === 'RU-KGD' ||
    regionId === 'RU-KIR' ||
    regionId === 'RU-KOS' ||
    regionId === 'RU-LEN' ||
    regionId === 'RU-NIZ' ||
    regionId === 'RU-PER' ||
    regionId === 'RU-ROS' ||
    regionId === 'RU-CHE' ||
    regionId === 'RU-NEN'
  ) {
    return 'Лукойл';
  }
  if (regionId === 'RU-SA') return 'Саханефтегазсбыт';
  if (regionId === 'RU-PRI' || regionId === 'RU-KHA' || regionId === 'RU-AMU' || regionId === 'RU-KAM' || regionId === 'RU-YEV') return 'ННК';
  if (regionId === 'RU-MAG') return 'Колыманефтепродукт';
  if (
    regionId === 'RU-BU' ||
    regionId === 'RU-AL' ||
    regionId === 'RU-IN' ||
    regionId === 'RU-KB' ||
    regionId === 'RU-KL' ||
    regionId === 'RU-KC' ||
    regionId === 'RU-KR' ||
    regionId === 'RU-SE' ||
    regionId === 'RU-TY' ||
    regionId === 'RU-KK' ||
    regionId === 'RU-CE' ||
    regionId === 'RU-ALT' ||
    regionId === 'RU-KYA' ||
    regionId === 'RU-STA' ||
    regionId === 'RU-BEL' ||
    regionId === 'RU-BRY' ||
    regionId === 'RU-VOR' ||
    regionId === 'RU-IRK' ||
    regionId === 'RU-KLU' ||
    regionId === 'RU-IVA' ||
    regionId === 'RU-KGN' ||
    regionId === 'RU-KRS' ||
    regionId === 'RU-LIP' ||
    regionId === 'RU-MUR' ||
    regionId === 'RU-ORL' ||
    regionId === 'RU-PNZ' ||
    regionId === 'RU-RYA' ||
    regionId === 'RU-SAM' ||
    regionId === 'RU-SAR' ||
    regionId === 'RU-SAK' ||
    regionId === 'RU-SMO' ||
    regionId === 'RU-TAM' ||
    regionId === 'RU-TUL' ||
    regionId === 'RU-ULY' ||
    regionId === 'RU-ZAB' ||
    regionId === 'RU-CHU' ||
    regionId === 'RU-ZAP' ||
    regionId === 'RU-KHE'
  ) {
    return 'Роснефть';
  }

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
  if (norm.includes('ульяновск')) return 16;
  if (norm.includes('челябинск')) return 18;
  if (norm.includes('магнитогорск')) return 14;
  if (norm.includes('ярославль')) return 14;
  if (norm.includes('севастополь')) return 14;
  if (norm.includes('симферополь')) return 12;
  if (norm.includes('чита')) return 12;
  if (norm.includes('донецк')) return 16;
  if (norm.includes('мариуполь')) return 14;
  if (norm.includes('луганск')) return 14;
  if (norm.includes('тверь')) return 12;
  if (norm.includes('тула')) return 12;
  if (norm.includes('ростов-на-дону')) return 20;
  if (norm.includes('самара')) return 18;
  if (norm.includes('тольятти')) return 15;
  if (norm.includes('саратов')) return 16;
  if (norm.includes('пермь')) return 18;
  if (norm.includes('волгоград')) return 22;
  if (norm.includes('воронеж')) return 18;
  if (norm.includes('новосибирск')) return 20;
  if (norm.includes('омск')) return 18;
  if (norm.includes('нижний новгород')) return 18;
  if (norm.includes('казань')) return 18;
  if (norm.includes('краснодар')) return 18;
  if (norm.includes('красноярск')) return 18;
  if (norm.includes('калининград')) return 12;
  if (norm.includes('петропавловск-камчатский')) return 10;
  if (norm.includes('владивосток')) return 15;
  if (norm.includes('челны')) return 16;
  if (norm.includes('волжск')) return 7.0;
  if (norm.includes('нерюнгри')) return 12;
  if (norm.includes('петрозаводск')) return 12;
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
    if (population >= 1_000_000) return 16;
    if (population >= 500_000) return 12;
    if (population >= 250_000) return 9.0;
    if (population >= 100_000) return 7.5;
    if (population >= 40_000) return 6.0;
  }
  return 5.5;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchCityStationsNominatim(city: CityInfo, regionId: string, radiusKm: number): Promise<FuelStationItem[]> {
  const dLat = radiusKm / 111.13;
  const dLon = radiusKm / (111.13 * Math.max(0.3, Math.cos((city.lat * Math.PI) / 180)));
  const left = (city.lon - dLon).toFixed(5);
  const right = (city.lon + dLon).toFixed(5);
  const top = (city.lat + dLat).toFixed(5);
  const bottom = (city.lat - dLat).toFixed(5);

  const url = `https://nominatim.openstreetmap.org/search?format=json&amenity=fuel&viewbox=${left},${top},${right},${bottom}&bounded=1&limit=50&addressdetails=1`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 (FuelRadarBuilder/2.0)',
        'Accept-Language': 'ru',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const items = await res.json();
    if (!Array.isArray(items)) return [];

    const stations: FuelStationItem[] = [];
    items.forEach((item: any, idx: number) => {
      const sLat = parseFloat(item.lat);
      const sLon = parseFloat(item.lon);
      if (isNaN(sLat) || isNaN(sLon)) return;

      const dist = Number(haversine(city.lat, city.lon, sLat, sLon).toFixed(1));
      if (dist > radiusKm) return;

      const rawBrand = item.name || item.display_name || '';
      const brand = normalizeBrand(rawBrand, regionId);

      if (stations.some((st) => st.brand === brand && isTooClose(st.coordinates[0], st.coordinates[1], sLat, sLon))) {
        return;
      }

      const num = String(idx + 1);
      const addr = item.address || {};
      const road = addr.road || addr.street || addr.highway || addr.industrial || '';
      const house = addr.house_number || '';

      let address = '';
      if (road && house) {
        address = `г. ${city.name}, ${road}, ${house}`;
      } else if (road) {
        address = `г. ${city.name}, ${road}`;
      } else {
        address = `г. ${city.name}, АЗС №${num}`;
      }

      stations.push({
        id: 'nom-' + (item.place_id || idx),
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
    return stations;
  } catch {
    return [];
  }
}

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
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter',
  ];

  let elements: any[] = [];
  for (let attempt = 0; attempt < 1; attempt++) {
    for (const mirror of mirrors) {
      try {
        const res = await fetch(mirror, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          },
          body: 'data=' + encodeURIComponent(query),
          signal: AbortSignal.timeout(7000),
        });

        if (!res.ok) continue;
        const text = await res.text();
        if (!text.startsWith('{')) continue;

        const data = JSON.parse(text);
        if (Array.isArray(data.elements) && data.elements.length > 0) {
          elements = data.elements;
          break;
        }
      } catch {
        continue;
      }
    }
    if (elements.length > 0) break;
  }

  // Если серверы Overpass недоступны или перегружены — надёжный резерв через Nominatim Viewbox
  if (elements.length === 0) {
    const fallbackStations = await fetchCityStationsNominatim(city, regionId, radiusKm);
    if (fallbackStations.length > 0) {
      return fallbackStations;
    }
    return [];
  }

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
      } catch { }
    }
  }

  // Если Overpass не вернул станций (или все отфильтровались) — надёжный резерв через Nominatim Viewbox
  if (stations.length === 0) {
    const fallbackStations = await fetchCityStationsNominatim(city, regionId, radiusKm);
    if (fallbackStations.length > 0) {
      return fallbackStations;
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
    await sleep(1500);
  }

  const safeId = regionId.replace(/[^A-Za-z0-9_-]/g, '');
  const outFile = path.join(DB_DIR, `${safeId}.json`);

  // Защита от потери данных: объединение с уже существующими городами
  let finalStations = allStations;
  if (fs.existsSync(outFile)) {
    try {
      const existing = JSON.parse(fs.readFileSync(outFile, 'utf-8'));
      if (Array.isArray(existing) && existing.length > 0) {
        if (allStations.length === 0) {
          console.log(`\n  [Защита] Новая выгрузка пуста (сетевой таймаут). Сохранён существующий ${regionId}.json (${existing.length} АЗС).`);
          return citySummary;
        }
        // Подмешиваем города, которые в этом запуске вернули 0 из-за таймаута
        const newCitiesWithStations = new Set(allStations.map((s) => s.city));
        const preservedFromOld = existing.filter((s: FuelStationItem) => !newCitiesWithStations.has(s.city));
        if (preservedFromOld.length > 0) {
          finalStations = [...allStations, ...preservedFromOld];
          console.log(`\n  [Защита] Сохранено ${preservedFromOld.length} АЗС из прошлых стабильных запросов.`);
        }
      }
    } catch { }
  }

  fs.writeFileSync(outFile, JSON.stringify(finalStations, null, 2), 'utf-8');

  console.log(`\n Сохранено в ${outFile}: всего ${finalStations.length} АЗС.`);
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
