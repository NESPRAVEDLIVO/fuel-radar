// scripts/enrich-settlements.ts
import fs from 'fs';
import path from 'path';
import { syncCityCounts } from './sync-city-counts';

interface SettlementCandidate {
  name: string;
  type: string;
  pop: number;
  lat: number;
  lon: number;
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

const DB_DIR = path.resolve(process.cwd(), 'src/data/stations-database');
const CITIES_DATA_PATH = path.resolve(process.cwd(), 'src/data/citiesData.json');
const CANDIDATES_PATH = path.resolve(process.cwd(), 'src/data/settlement-candidates-all.json');

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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
    regionId === 'RU-NEN' ||
    regionId === 'RU-AD' ||
    regionId === 'RU-STA' ||
    regionId === 'RU-KL'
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
    regionId === 'RU-KC' ||
    regionId === 'RU-KR' ||
    regionId === 'RU-SE' ||
    regionId === 'RU-TY' ||
    regionId === 'RU-KK' ||
    regionId === 'RU-CE' ||
    regionId === 'RU-ALT' ||
    regionId === 'RU-KYA' ||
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
    regionId === 'RU-KHE' ||
    regionId === 'RU-DA'
  ) {
    return 'Роснефть';
  }

  return 'АЗС';
}

async function fetchSettlementStations(settlement: SettlementCandidate, regionId: string): Promise<FuelStationItem[]> {
  let radiusKm = 2.8;
  if (settlement.pop >= 20000) radiusKm = 4.5;
  else if (settlement.pop >= 8000) radiusKm = 3.5;

  const dLat = radiusKm / 111.13;
  const dLon = radiusKm / (111.13 * Math.max(0.3, Math.cos((settlement.lat * Math.PI) / 180)));

  const south = (settlement.lat - dLat).toFixed(5);
  const north = (settlement.lat + dLat).toFixed(5);
  const west = (settlement.lon - dLon).toFixed(5);
  const east = (settlement.lon + dLon).toFixed(5);

  const query = `[out:json][timeout:12];(node["amenity"="fuel"](${south},${west},${north},${east});way["amenity"="fuel"](${south},${west},${north},${east}););out center qt;`;
  const mirrors = [
    'https://overpass.openstreetmap.fr/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  ];

  let elements: any[] = [];
  let overpassSuccess = false;
  for (const mirror of mirrors) {
    try {
      const res = await fetch(mirror, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'FuelRadarApp/1.0',
        },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      const text = await res.text();
      if (!text.startsWith('{')) continue;
      const data = JSON.parse(text);
      if (Array.isArray(data.elements)) {
        elements = data.elements;
        overpassSuccess = true;
        break;
      }
    } catch {
      continue;
    }
  }

  // Fallback к Nominatim ТОЛЬКО если ни один Overpass mirror не ответил
  if (!overpassSuccess) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?amenity=fuel&viewbox=${west},${north},${east},${south}&bounded=1&format=json&addressdetails=1&limit=50`;
      const res = await fetch(nomUrl, {
        headers: {
          'User-Agent': 'FuelRadarSettlementsEnricher/2.0 (fuel-radar@local)',
          'Accept-Language': 'ru-RU,ru;q=0.9',
        },
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const nomData = await res.json();
        if (Array.isArray(nomData) && nomData.length > 0) {
          const stations: FuelStationItem[] = [];
          const seen = new Set<string>();

          for (const item of nomData) {
            const sLat = parseFloat(item.lat);
            const sLon = parseFloat(item.lon);
            if (isNaN(sLat) || isNaN(sLon)) continue;

            const dist = haversine(settlement.lat, settlement.lon, sLat, sLon);
            if (dist > radiusKm) continue;

            const coordKey = `${sLat.toFixed(4)}_${sLon.toFixed(4)}`;
            if (seen.has(coordKey)) continue;
            seen.add(coordKey);

            const addr = item.address || {};
            const rawBrand = item.name || addr.fuel || addr.operator || '';
            const brand = normalizeBrand(rawBrand, regionId);

            const street = addr.road || addr.street || addr.place || '';
            const house = addr.house_number || '';
            let address = '';
            if (street) {
              address = house ? `${street}, ${house}` : street;
            } else {
              address = item.display_name?.split(',').slice(0, 3).join(',').trim() || `${settlement.name}, ${brand}`;
            }

            stations.push({
              id: `${regionId.toLowerCase()}-${settlement.name.toLowerCase().replace(/[^a-zа-я0-9]/gi, '_')}-${item.osm_id || Math.round(sLat * 10000)}`,
              name: `${brand} (${settlement.name})`,
              brand,
              address,
              city: settlement.name,
              regionId,
              coordinates: [sLat, sLon],
              distanceKm: dist,
              status: 'open',
              priceSource: 'omt_index',
              fuels: [],
            });
          }

          if (stations.length > 0) return stations;
        }
      }
    } catch {}
  }

  const stations: FuelStationItem[] = [];
  const seenCoords = new Set<string>();

  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (!lat || !lon) continue;

    const dist = haversine(settlement.lat, settlement.lon, lat, lon);
    if (dist > radiusKm) continue;

    const coordKey = `${lat.toFixed(4)}_${lon.toFixed(4)}`;
    if (seenCoords.has(coordKey)) continue;
    seenCoords.add(coordKey);

    const tags = el.tags || {};
    const rawBrand = tags.brand || tags.operator || tags.name || tags['operator:en'] || '';
    const brand = normalizeBrand(rawBrand, regionId);

    const street = tags['addr:street'] || tags['addr:place'] || '';
    const housenumber = tags['addr:housenumber'] || '';
    let address = '';
    if (street) {
      address = housenumber ? `${street}, ${housenumber}` : street;
    } else {
      address = `${settlement.name}, ${brand}`;
    }

    stations.push({
      id: `${regionId.toLowerCase()}-${settlement.name.toLowerCase().replace(/[^a-zа-я0-9]/gi, '_')}-${el.id}`,
      name: `${brand} (${settlement.name})`,
      brand,
      address,
      city: settlement.name,
      regionId,
      coordinates: [lat, lon],
      distanceKm: dist,
      status: 'open',
      priceSource: 'omt_index',
      fuels: [],
    });
  }

  return stations;
}

export async function enrichRegion(regionId: string) {
  const candidatesAll: Record<string, SettlementCandidate[]> = JSON.parse(fs.readFileSync(CANDIDATES_PATH, 'utf8'));
  const candidatesRaw = candidatesAll[regionId] || [];
  const isSouthDense = regionId === 'RU-DA' || regionId === 'RU-CE' || regionId === 'RU-KDA' || regionId === 'RU-STA';
  const minPop = isSouthDense ? 2500 : 1200;
  const candidates = candidatesRaw.filter(
    (c) => c.pop >= minPop || ['пгт', 'рп', 'ст-ца', 'кп'].includes(c.type.toLowerCase())
  );

  if (candidates.length === 0) {
    console.log(`[${regionId}] Нет кандидатов населённых пунктов.`);
    return;
  }

  const safeId = regionId.replace(/[^A-Za-z0-9_-]/g, '');
  const regionDbFile = path.join(DB_DIR, `${safeId}.json`);
  let existingStations: FuelStationItem[] = [];
  if (fs.existsSync(regionDbFile)) {
    try {
      existingStations = JSON.parse(fs.readFileSync(regionDbFile, 'utf8'));
    } catch {}
  }

  const citiesData: Record<string, any[]> = JSON.parse(fs.readFileSync(CITIES_DATA_PATH, 'utf8'));
  const regionCities = citiesData[regionId] || [];
  const existingCityNames = new Set(regionCities.map((c) => c.name.toLowerCase().trim().replace(/ё/g, 'е')));

  console.log(`\n========================================`);
  console.log(`Обогащение региона ${regionId}: ${candidates.length} кандидатов посёлков/станиц...`);
  console.log(`Текущих АЗС в базе: ${existingStations.length}`);
  console.log(`========================================`);

  const newStations: FuelStationItem[] = [];
  const addedCities: any[] = [];

  for (const cand of candidates) {
    process.stdout.write(`  [${cand.name} (${cand.type}, pop ${cand.pop})]... `);
    const stations = await fetchSettlementStations(cand, regionId);

    // Дедупликация с уже имеющимися станциями в базе (порог 300 метров)
    const trulyNew = stations.filter((st) => {
      return (
        !existingStations.some((ex) => haversine(ex.coordinates[0], ex.coordinates[1], st.coordinates[0], st.coordinates[1]) < 0.3) &&
        !newStations.some((ns) => haversine(ns.coordinates[0], ns.coordinates[1], st.coordinates[0], st.coordinates[1]) < 0.3)
      );
    });

    if (trulyNew.length > 0) {
      console.log(`+${trulyNew.length} АЗС`);
      newStations.push(...trulyNew);

      const normName = cand.name.toLowerCase().trim().replace(/ё/g, 'е');
      if (!existingCityNames.has(normName)) {
        existingCityNames.add(normName);
        addedCities.push({
          name: cand.name,
          lat: cand.lat,
          lon: cand.lon,
          population: cand.pop,
        });
      }
    } else {
      console.log(`0`);
    }

    await sleep(400);
  }

  if (newStations.length > 0) {
    const updatedStations = [...existingStations, ...newStations];
    fs.writeFileSync(regionDbFile, JSON.stringify(updatedStations, null, 2), 'utf8');
    console.log(`\n Сохранено в ${regionDbFile}: добавлено ${newStations.length} новых АЗС (всего стало: ${updatedStations.length} АЗС)!`);

    if (addedCities.length > 0) {
      citiesData[regionId] = [...regionCities, ...addedCities];
      fs.writeFileSync(CITIES_DATA_PATH, JSON.stringify(citiesData, null, 2), 'utf8');
      console.log(` Обновлён citiesData.json: добавлено ${addedCities.length} новых населённых пунктов (всего в регионе: ${citiesData[regionId].length})!`);
    }
  } else {
    console.log(`\n[${regionId}] Новых АЗС в посёлках не найдено.`);
  }
}

async function main() {
  const regions = process.argv.slice(2);
  const targetRegions = regions.length > 0 ? regions : ['RU-AD'];

  for (const reg of targetRegions) {
    await enrichRegion(reg);
  }

  console.log('\nСинхронизация счётчиков городов...');
  syncCityCounts();
}

if (require.main === module) {
  main().catch(console.error);
}
