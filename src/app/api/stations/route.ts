// src/app/api/stations/route.ts
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import latestOmt from '@/data/latest-omt.json';
import { findCityByName } from '@/data/citiesData';
import { CITY_STATION_COUNTS } from '@/data/cityStationCounts';
import { BASE_REGIONS } from '@/data/allRegionsData';
import { GasStation, FuelItem } from '@/types/fuel';
import { checkRateLimit, isValidRegionId, sanitizeCity } from '@/lib/security';

export const dynamic = 'force-dynamic';

interface OmtRegionPrices {
  ai92?: number;
  ai95?: number;
  ai100?: number;
  dt?: number;
  sug?: number | null;
  kpg?: number | null;
}

// Расчет расстояния по формуле Haversine (в километрах)
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// Формирование актуальных розничных цен на основе оптовых котировок ОМТ и бренда
function generatePricesFromOmt(regionId: string, brand: string): FuelItem[] {
  const omtRegions = (latestOmt.regions || {}) as Record<string, { prices?: OmtRegionPrices }>;
  const omtItem: OmtRegionPrices = omtRegions[regionId]?.prices || {
    ai92: 65.0,
    ai95: 70.0,
    ai100: 85.0,
    dt: 75.0,
  };

  let delta = 0;
  if (brand === 'Лукойл' || brand === 'Teboil') delta = 0.8;
  if (brand === 'Газпромнефть' || brand === 'Роснефть' || brand === 'Сургутнефтегаз') delta = 0.3;
  if (brand === 'Татнефть' || brand === 'Башнефть') delta = -0.4;

  const base92 = omtItem.ai92 && omtItem.ai92 > 0 ? omtItem.ai92 : 65.0;
  const base95 = omtItem.ai95 && omtItem.ai95 > 0 ? omtItem.ai95 : 70.0;
  const base100 = omtItem.ai100 && omtItem.ai100 > 0 ? omtItem.ai100 : base95 * 1.18;
  const baseDt = omtItem.dt && omtItem.dt > 0 ? omtItem.dt : 75.0;
  const baseSug = omtItem.sug && omtItem.sug > 0 ? omtItem.sug : Number((base92 * 0.48).toFixed(2));
  const baseKpg = omtItem.kpg && omtItem.kpg > 0 ? omtItem.kpg : Number((base92 * 0.42).toFixed(2));

  return [
    { type: 'ai92', price: Number((base92 + delta).toFixed(2)), isAvailable: true },
    { type: 'ai95', price: Number((base95 + delta).toFixed(2)), isAvailable: true },
    { type: 'ai98', price: Number(((base95 + base100) / 2).toFixed(2)), isAvailable: true },
    { type: 'ai100', price: Number((base100 + delta * 1.2).toFixed(2)), isAvailable: true },
    { type: 'dt', price: Number((baseDt + delta).toFixed(2)), isAvailable: true },
    { type: 'gas', price: Number(baseSug.toFixed(2)), isAvailable: true },
    { type: 'sug', price: Number(baseSug.toFixed(2)), isAvailable: typeof omtItem.sug === 'number' && omtItem.sug > 0 },
    { type: 'kpg', price: Number(baseKpg.toFixed(2)), isAvailable: typeof omtItem.kpg === 'number' && omtItem.kpg > 0 },
  ];
}

export async function GET(request: NextRequest) {
  // 1. Защита от спама и DoS (Rate Limiting: до 40 запросов в минуту с одного IP)
  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  const rateLimit = checkRateLimit(clientIp, 40, 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Слишком много запросов. Пожалуйста, повторите попытку через минуту.' },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
          'Content-Type': 'application/json',
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawCity = searchParams.get('city');
  const rawRegionId = searchParams.get('regionId');

  // 2. Санитизация и строгая проверка формата входных данных
  const city = sanitizeCity(rawCity);
  const regionId = rawRegionId && isValidRegionId(rawRegionId) ? rawRegionId.trim().toUpperCase() : '';

  const headers = {
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Content-Type': 'application/json',
  };

  if (!city) {
    return NextResponse.json(
      { error: 'Параметр city обязателен и не должен содержать недопустимых символов' },
      { status: 400, headers }
    );
  }

  // 3. Определение целевого региона и координат центра города
  const normCity = city.toLowerCase().trim().replace(/ё/g, 'е');
  let targetRegion = regionId;
  let cityLat: number | null = null;
  let cityLon: number | null = null;

  const foundMeta = findCityByName(city, regionId || undefined);
  if (foundMeta) {
    if (!targetRegion) targetRegion = (foundMeta as any).regionId || '';
    cityLat = foundMeta.lat;
    cityLon = foundMeta.lon;
  }

  // Если координаты переданы явно в query-параметрах
  const paramLat = parseFloat(searchParams.get('lat') || '');
  const paramLon = parseFloat(searchParams.get('lon') || '');
  if (!isNaN(paramLat) && !isNaN(paramLon)) {
    cityLat = paramLat;
    cityLon = paramLon;
  }

  // 4. Поиск в официальной базе данных региона (src/data/stations-database/RU-*.json)
  const verifiedRegionCode = Object.keys(BASE_REGIONS).find((k) => k === targetRegion);
  if (verifiedRegionCode) {
    const dbDir = path.resolve(process.cwd(), 'src/data/stations-database');
    const regionDbFile = path.join(dbDir, `${verifiedRegionCode}.json`);

    // Строгая проверка пути (защита от Path Traversal)
    if (regionDbFile.startsWith(dbDir) && fs.existsSync(regionDbFile)) {
      try {
        const allRegionStations = JSON.parse(fs.readFileSync(regionDbFile, 'utf-8'));
        if (Array.isArray(allRegionStations)) {
          const cityStations = allRegionStations.filter(
            (s: GasStation) => (s.city || '').toLowerCase().trim().replace(/ё/g, 'е') === normCity
          );

          if (cityStations.length > 0) {
            const enriched: GasStation[] = cityStations.map((s: GasStation) => {
              // Уточняем расстояние до центра города, если есть координаты
              let distanceKm = s.distanceKm;
              if (cityLat !== null && cityLon !== null && s.coordinates && s.coordinates.length >= 2) {
                distanceKm = getDistanceKm(cityLat, cityLon, s.coordinates[0], s.coordinates[1]);
              }

              return {
                ...s,
                distanceKm,
                fuels:
                  s.fuels && s.fuels.length > 0
                    ? s.fuels
                    : generatePricesFromOmt(verifiedRegionCode, s.brand),
              };
            });

            // Сортировка от центра города к окраинам
            enriched.sort((a, b) => a.distanceKm - b.distanceKm);

            // Синхронизация с эталонным реестром количества АЗС для города
            const targetCount = CITY_STATION_COUNTS[normCity];
            if (typeof targetCount === 'number' && targetCount > 0 && enriched.length > targetCount) {
              return NextResponse.json(enriched.slice(0, targetCount), { headers });
            }

            return NextResponse.json(enriched, { headers });
          }
        }
      } catch (err) {
        console.error('Ошибка чтения stations-database:', err);
      }
    }
  }

  // Если станций для данного города не найдено
  return NextResponse.json([], { headers });
}
