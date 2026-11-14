//Скрипт проверяет все 89 файлов бд на дубликаты АЗС, она их объединяет и убирает лишние координаты.
// scripts/audit-and-heal-database.ts
import fs from 'fs';
import path from 'path';
import { syncCityCounts } from './sync-city-counts';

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

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const OVERPASS_MIRRORS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
];

async function resolveRoadsBatch(coords: [number, number][]): Promise<Map<string, string>> {
  const results = new Map<string, string>();
  if (coords.length === 0) return results;

  const queryParts = coords
    .map(([lat, lon]) => `way(around:65,${lat},${lon})["highway"]["name"];`)
    .join('\n');

  const q = `[out:json][timeout:15];(\n${queryParts}\n);out center tags;`;

  for (const mirror of OVERPASS_MIRRORS) {
    try {
      const res = await fetch(mirror, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'FuelRadarAuditEngine/2.0',
        },
        body: 'data=' + encodeURIComponent(q),
        signal: AbortSignal.timeout(12000),
      });

      if (!res.ok) continue;
      const text = await res.text();
      if (!text.startsWith('{')) continue;

      const data = JSON.parse(text);
      if (!Array.isArray(data.elements)) continue;

      for (const [lat, lon] of coords) {
        let bestRoad = '';
        let minD = 999;
        for (const el of data.elements) {
          if (!el.tags?.name || !el.center) continue;
          if (['footway', 'pedestrian', 'path', 'cycleway', 'steps', 'service'].includes(el.tags.highway)) continue;
          const d = haversineMeters(lat, lon, el.center.lat, el.center.lon);
          if (d < minD) {
            minD = d;
            bestRoad = el.tags.name;
          }
        }
        if (bestRoad) {
          results.set(`${lat.toFixed(5)}_${lon.toFixed(5)}`, bestRoad);
        }
      }

      return results;
    } catch {
      continue;
    }
  }

  return results;
}

export async function auditAndHealDatabase() {
  console.log('=== НАЧАЛО ПОЛНОГО АУДИТА И ОЗДОРОВЛЕНИЯ БАЗЫ АЗС РФ ===');

  const files = fs.readdirSync(DB_DIR).filter((f) => f.endsWith('.json')).sort();
  let totalInitial = 0;
  let totalDupsEliminated = 0;
  let totalNamesFixed = 0;
  let totalAddressesNormalized = 0;
  let totalRoadsHealed = 0;
  let totalFinal = 0;

  const globalIdSet = new Set<string>();

  for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
    const f = files[fileIdx];
    const regId = f.replace('.json', '');
    const filePath = path.join(DB_DIR, f);
    const stations: FuelStationItem[] = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    totalInitial += stations.length;

    // --- 1. ДЕДУПЛИКАЦИЯ ВНУТРИ РЕГИОНА ---
    const deduplicated: FuelStationItem[] = [];
    for (const st of stations) {
      // Ищем дубликат по ID или геопозиции ближе 12 метров
      const existingIdx = deduplicated.findIndex(
        (u) => u.id === st.id || haversineMeters(u.coordinates[0], u.coordinates[1], st.coordinates[0], st.coordinates[1]) < 12
      );

      if (existingIdx === -1) {
        deduplicated.push(st);
      } else {
        totalDupsEliminated++;
        const existing = deduplicated[existingIdx];

        // Объединяем наилучшие атрибуты
        // 1. Предпочитаем точный адрес над заглушкой "АЗС №"
        if (existing.address.includes('АЗС №') && !st.address.includes('АЗС №')) {
          existing.address = st.address;
        }
        // 2. Предпочитаем сетевой бренд над "АЗС"
        if (existing.brand === 'АЗС' && st.brand !== 'АЗС') {
          existing.brand = st.brand;
          existing.name = st.name;
        }
      }
    }

    // --- 2. ИСПРАВЛЕНИЕ НАЗВАНИЙ И ФОРМАТИРОВАНИЕ ---
    for (const st of deduplicated) {
      // Исправление дублированного "АЗС АЗС №"
      if (st.name.includes('АЗС АЗС')) {
        st.name = st.name.replace(/АЗС\s+АЗС/gi, 'АЗС');
        totalNamesFixed++;
      }

      // Очистка названия от мусора
      st.name = st.name.replace(/\s+/g, ' ').trim();

      // Гарантируем уникальность ID по всей РФ
      if (globalIdSet.has(st.id)) {
        st.id = `${regId.toLowerCase()}-${st.id}`;
      }
      globalIdSet.add(st.id);
    }

    // --- 3. НОРМАЛИЗАЦИЯ АДРЕСОВ (Привязка к населённому пункту) ---
    for (const st of deduplicated) {
      const cleanCity = st.city.trim();
      const cleanAddr = st.address.trim();

      // Если адрес не содержит название своего города/посёлка
      if (!cleanAddr.toLowerCase().includes(cleanCity.toLowerCase())) {
        st.address = `${cleanCity}, ${cleanAddr}`;
        totalAddressesNormalized++;
      }

      // Очистка двойных запятых
      st.address = st.address.replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
    }

    // --- 4. ОЗДОРОВЛЕНИЕ АДРЕСОВ-ЗАГЛУШЕК ЧЕРЕЗ OVERPASS (Батчи по 20 координат) ---
    const fallbacks = deduplicated.filter(
      (st) => st.address.includes('АЗС №') || st.address.endsWith(st.city)
    );

    if (fallbacks.length > 0) {
      console.log(`[${regId}] Запрос реальных улиц для ${fallbacks.length} станций через Overpass...`);
      const BATCH_SIZE = 25;
      for (let i = 0; i < fallbacks.length; i += BATCH_SIZE) {
        const batch = fallbacks.slice(i, i + BATCH_SIZE);
        const coords = batch.map((st) => st.coordinates);
        const roadMap = await resolveRoadsBatch(coords);

        for (const st of batch) {
          const key = `${st.coordinates[0].toFixed(5)}_${st.coordinates[1].toFixed(5)}`;
          const road = roadMap.get(key);
          if (road) {
            const prefix = st.address.startsWith('г. ') ? `г. ${st.city}` : st.city;
            st.address = `${prefix}, ${road}`;
            totalRoadsHealed++;
          }
        }

        if (i + BATCH_SIZE < fallbacks.length) {
          await sleep(1500);
        }
      }
    }

    // Сохраняем очищенный регион
    fs.writeFileSync(filePath, JSON.stringify(deduplicated, null, 2), 'utf-8');
    totalFinal += deduplicated.length;

    console.log(
      `[${fileIdx + 1}/${files.length}] ${regId}: готово ${deduplicated.length} АЗС (-${stations.length - deduplicated.length} дублей).`
    );
  }

  console.log('\n=== РЕЗУЛЬТАТЫ АУДИТА И ОЗДОРОВЛЕНИЯ ===');
  console.log(`Начальное число станций: ${totalInitial}`);
  console.log(`Устранено дубликатов: ${totalDupsEliminated}`);
  console.log(`Исправлено дефектных имён (АЗС АЗС): ${totalNamesFixed}`);
  console.log(`Нормализовано адресов посёлков: ${totalAddressesNormalized}`);
  console.log(`Восстановлено реальных улиц через Overpass: ${totalRoadsHealed}`);
  console.log(`Итого чистовых реальных АЗС в БД: ${totalFinal}`);

  console.log('\nСинхронизация счётчиков городов и сёл...');
  syncCityCounts();
  console.log('=== АУДИТ И ОЗДОРОВЛЕНИЕ ЗАВЕРШЕНЫ УСПЕШНО ===');
}

auditAndHealDatabase();
