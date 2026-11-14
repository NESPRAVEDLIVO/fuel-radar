// scripts/enrich-database.ts
import fs from 'fs';
import path from 'path';

const DB_DIR = path.resolve(process.cwd(), 'src/data/stations-database');
const CACHE_FILE = path.join(DB_DIR, 'address-cache.json');

let addressCache: Record<string, string> = {};
if (fs.existsSync(CACHE_FILE)) {
  try {
    addressCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
  } catch {
    addressCache = {};
  }
}

function saveCache() {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(addressCache, null, 2), 'utf-8');
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchStreetFromNominatim(lat: number, lon: number): Promise<string | null> {
  const coordKey = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  if (addressCache[coordKey]) {
    return addressCache[coordKey];
  }

  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'FuelRadarApp/3.0 (contact: support@fuelradar.local)',
        'Accept-Language': 'ru',
      },
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) {
      if (res.status === 429) {
        console.log(' (429 Rate limited, cooling down 2s)...');
        await sleep(2000);
      }
      return null;
    }

    const data = await res.json();
    const addr = data.address || {};
    const road = addr.road || addr.street || addr.highway || addr.industrial || addr.suburb || '';
    const house = addr.house_number || '';

    if (road) {
      const fullStreet = house ? `${road}, ${house}` : road;
      addressCache[coordKey] = fullStreet;
      return fullStreet;
    }
  } catch {
    // network timeout
  }
  return null;
}

export async function enrichRegionFile(regionId: string) {
  const safeId = regionId.replace(/[^A-Za-z0-9_-]/g, '');
  const filePath = path.join(DB_DIR, `${safeId}.json`);
  if (!fs.existsSync(filePath)) {
    console.log(`Файл ${filePath} не существует.`);
    return;
  }

  const stations = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`\n========================================`);
  console.log(`Обогащение адресов для ${regionId} (всего ${stations.length} АЗС)...`);
  console.log(`========================================`);

  let enrichedCount = 0;
  let alreadyHasStreet = 0;

  for (let i = 0; i < stations.length; i++) {
    const s = stations[i];
    // Если в адресе уже есть конкретная улица (не просто "АЗС №..."):
    if (s.address && !s.address.includes('АЗС №')) {
      alreadyHasStreet++;
      continue;
    }

    const [lat, lon] = s.coordinates;
    const coordKey = `${lat.toFixed(5)},${lon.toFixed(5)}`;
    let street = addressCache[coordKey];

    if (!street) {
      process.stdout.write(`[${i + 1}/${stations.length}] ${s.city} -> поиск улицы для [${lat}, ${lon}]... `);
      street = (await fetchStreetFromNominatim(lat, lon)) || undefined;
      await sleep(650); // Бережное соблюдение 1 req/sec лимита Nominatim
    }

    if (street) {
      s.address = `г. ${s.city}, ${street}`;
      enrichedCount++;
      if (!addressCache[coordKey]) {
        console.log(`найдено: ${street}`);
      }
    } else {
      if (!addressCache[coordKey]) {
        console.log(`не найдено (оставляем текущий)`);
      }
    }

    // Периодическое сохранение кэша
    if (i % 10 === 0) {
      saveCache();
      fs.writeFileSync(filePath, JSON.stringify(stations, null, 2), 'utf-8');
    }
  }

  saveCache();
  fs.writeFileSync(filePath, JSON.stringify(stations, null, 2), 'utf-8');

  console.log(`\n Завершено для ${regionId}:`);
  console.log(`  - Уже имели улицу: ${alreadyHasStreet}`);
  console.log(`  - Обогащено новых адресов: ${enrichedCount}`);
  console.log(`  - Сохранено в: ${filePath}`);
}

async function main() {
  const targetRegion = process.argv[2] || 'RU-KHM';
  await enrichRegionFile(targetRegion);
}

if (require.main === module) {
  main().catch(console.error);
}
