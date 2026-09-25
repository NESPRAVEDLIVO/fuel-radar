// scripts/import-stations.ts
import fs from 'fs';
import path from 'path';

interface CityTarget {
  name: string;
  regionId: string;
  lat: number;
  lon: number;
}

const TARGET_CITIES: CityTarget[] = [
  { name: 'Сургут', regionId: 'RU-KHM', lat: 61.25, lon: 73.4167 },
  { name: 'Нижневартовск', regionId: 'RU-KHM', lat: 60.9339, lon: 76.5811 },
  { name: 'Нефтеюганск', regionId: 'RU-KHM', lat: 61.09, lon: 72.6 },
  { name: 'Красноярск', regionId: 'RU-KYA', lat: 56.0153, lon: 92.8932 },
  { name: 'Тюмень', regionId: 'RU-TYU', lat: 57.1522, lon: 65.5272 },
  { name: 'Якутск', regionId: 'RU-SA', lat: 62.0355, lon: 129.6755 },
];

function normalizeBrand(raw: string, regionId: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('сургутнефтегаз')) return 'Сургутнефтегаз';
  if (lower.includes('газпромнефть')) return 'Газпромнефть';
  if (lower.includes('лукойл')) return 'Лукойл';
  if (lower.includes('роснефть') || lower.includes('кнп')) return 'Роснефть';
  if (lower.includes('татнефть')) return 'Татнефть';
  if (lower.includes('башнефть')) return 'Башнефть';
  if (lower.includes('тебойл') || lower.includes('teboil')) return 'Teboil';
  if (regionId === 'RU-KHM') return 'Сургутнефтегаз';
  return 'Роснефть';
}

function isClose(lat1: number, lon1: number, lat2: number, lon2: number): boolean {
  return Math.abs(lat1 - lat2) < 0.0008 && Math.abs(lon1 - lon2) < 0.0012;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function importCity(target: CityTarget) {
  console.log(' Загрузка данных OSM для: ' + target.name + '...');

  const dLat = 0.12;
  const dLon = 0.22;
  const south = (target.lat - dLat).toFixed(5);
  const north = (target.lat + dLat).toFixed(5);
  const west = (target.lon - dLon).toFixed(5);
  const east = (target.lon + dLon).toFixed(5);

  const query =
    '[out:json][timeout:15];(node["amenity"="fuel"](' +
    south +
    ',' +
    west +
    ',' +
    north +
    ',' +
    east +
    ');way["amenity"="fuel"](' +
    south +
    ',' +
    west +
    ',' +
    north +
    ',' +
    east +
    '););out center;';

  try {
    const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'FuelRadarImporter/2.0 (contact@fuelradar.local)',
      },
    });

    if (!res.ok) {
      console.error('❌ Ошибка сервера Overpass для ' + target.name + ': HTTP ' + res.status);
      return;
    }

    const data = await res.json();
    const elements = data.elements || [];
    const stations: any[] = [];

    elements.forEach((el: any) => {
      const lat = el.lat || el.center?.lat;
      const lon = el.lon || el.center?.lon;
      if (!lat || !lon) return;

      const tags = el.tags || {};
      if (tags.access === 'private' || tags.access === 'no') return;

      const brand = normalizeBrand(tags.brand || tags.operator || tags.name || '', target.regionId);

      const isDup = stations.some(
        (s) => s.brand === brand && isClose(s.coordinates[0], s.coordinates[1], lat, lon)
      );
      if (isDup) return;

      let num = tags.ref || tags['ref:ru'] || '';
      if (!num && tags.name) {
        const m = tags.name.match(/№\s*(\d+)/);
        if (m) num = m[1];
      }
      if (!num) num = String(stations.length + 1);

      const street = tags['addr:street'] || tags['contact:street'] || tags['street'] || '';
      const house = tags['addr:housenumber'] || tags['contact:housenumber'] || '';

      let address = '';
      if (street && house) address = 'г. ' + target.name + ', ' + street + ', ' + house;
      else if (street) address = 'г. ' + target.name + ', ' + street;
      else address = 'г. ' + target.name + ', АЗС №' + num;

      stations.push({
        id: 'osm-' + el.id,
        name: brand + ' №' + num,
        brand,
        address,
        city: target.name,
        regionId: target.regionId,
        coordinates: [lat, lon],
        distanceKm: 0,
        status: 'open',
        fuels: [],
      });
    });

    const cacheDir = path.resolve(process.cwd(), 'src/data/stations-cache');
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

    const safeName = target.name.toLowerCase().replace(/[^a-zа-я0-9]/gi, '_');
    fs.writeFileSync(path.join(cacheDir, safeName + '.json'), JSON.stringify(stations, null, 2), 'utf-8');
    console.log(' Сохранено ' + stations.length + ' уникальных АЗС в ' + safeName + '.json');
  } catch (err: any) {
    console.error('❌ Сбой импорта для ' + target.name + ': ' + err.message);
  }
}

async function run() {
  for (const city of TARGET_CITIES) {
    await importCity(city);
    await sleep(2000); // 2 секунды паузы между городами, чтобы Overpass не выдавал 429
  }
  console.log('🏁 Импорт городов завершен!');
}

run();