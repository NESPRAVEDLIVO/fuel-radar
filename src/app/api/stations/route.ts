// src/app/api/stations/route.ts
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import latestOmt from '@/data/latest-omt.json';
import { findCityByName, getCitiesForRegion } from '@/data/citiesData';
import { GasStation, FuelItem } from '@/types/fuel';

export const dynamic = 'force-dynamic';

function normalizeBrand(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes('сургутнефтегаз') || lower.includes('surgutneftegas')) return 'Сургутнефтегаз';
  if (lower.includes('газпромнефть') || lower.includes('gazpromneft')) return 'Газпромнефть';
  if (lower.includes('газпром') && !lower.includes('нефть')) return 'Газпром';
  if (lower.includes('лукойл') || lower.includes('lukoil')) return 'Лукойл';
  if (lower.includes('роснефть') || lower.includes('rosneft') || lower.includes('рн-восток') || lower.includes('башнефть')) return 'Роснефть';
  if (lower.includes('татнефть') || lower.includes('tatneft')) return 'Татнефть';
  if (lower.includes('тебойл') || lower.includes('teboil')) return 'Teboil';
  if (lower.includes('нефтьмагистраль')) return 'Нефтьмагистраль';
  if (lower.includes('опти') || lower.includes('opti')) return 'ОПТИ';
  if (lower.includes('ирбис') || lower.includes('irbis')) return 'IRBIS';

  return raw.replace(/,?\s*сеть\s+азс/gi, '').replace(/,?\s*азс/gi, '').trim() || 'АЗС';
}

function generatePricesFromOmt(regionId: string, brand: string): FuelItem[] {
  const omtItem = (latestOmt.regions as Record<string, any>)?.[regionId]?.prices || {
    ai92: 65.0, ai95: 70.0, ai100: 85.0, dt: 75.0,
  };

  let delta = 0;
  if (['Лукойл', 'Teboil'].includes(brand)) delta = 0.8;
  if (['Газпромнефть', 'Роснефть', 'Сургутнефтегаз'].includes(brand)) delta = 0.3;
  if (['Татнефть', 'Башнефть'].includes(brand)) delta = -0.4;

  const p92 = Number((omtItem.ai92 || 65.0) + delta);
  const p95 = Number((omtItem.ai95 || 70.0) + delta);
  const p100 = Number(((omtItem.ai100 || p95 * 1.18) + delta * 1.2));
  const pDt = Number((omtItem.dt || 75.0) + delta);

  return [
    { type: 'ai92', price: Number(p92.toFixed(2)), isAvailable: true },
    { type: 'ai95', price: Number(p95.toFixed(2)), isAvailable: true },
    { type: 'ai98', price: Number(((p95 + p100) / 2).toFixed(2)), isAvailable: true },
    { type: 'ai100', price: Number(p100.toFixed(2)), isAvailable: true },
    { type: 'dt', price: Number(pDt.toFixed(2)), isAvailable: true },
    { type: 'gas', price: Number((p92 * 0.48).toFixed(2)), isAvailable: true },
  ];
}

// 1. Поиск через структурированный запрос Nominatim (по категории amenity=fuel)
async function fetchFromNominatimStructured(city: string, regionId: string): Promise<GasStation[]> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?amenity=fuel&city=${encodeURIComponent(city)}&country=Russia&format=json&addressdetails=1&limit=50`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'FuelRadarApplication/1.0 (contact@fuelradar.local)',
        'Accept-Language': 'ru',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return [];
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) return [];

    return items
      .map((item: any, idx: number) => {
        const sLat = parseFloat(item.lat);
        const sLon = parseFloat(item.lon);
        if (isNaN(sLat) || isNaN(sLon)) return null;

        const addr = item.address || {};
        const rawName = item.name || addr.fuel || item.display_name?.split(',')[0] || 'АЗС';
        const brand = normalizeBrand(rawName);

        const road = addr.road || addr.street || addr.suburb || '';
        const house = addr.house_number || '';

        let cleanAddress = '';
        if (road && house) {
          cleanAddress = `г. ${city}, ${road}, ${house}`;
        } else if (road) {
          cleanAddress = `г. ${city}, ${road}`;
        } else {
          cleanAddress = `г. ${city}, АЗС «${brand}»`;
        }

        return {
          id: `nom-${item.place_id || idx}`,
          name: rawName ? rawName.trim() : `${brand} АЗС №${idx + 1}`,
          brand,
          address: cleanAddress,
          city,
          regionId: regionId || 'RU-UNKNOWN',
          coordinates: [sLat, sLon] as [number, number],
          distanceKm: 0,
          status: 'open',
          fuels: generatePricesFromOmt(regionId, brand),
        } as GasStation;
      })
      .filter((s): s is GasStation => s !== null);
  } catch {
    return [];
  }
}

// 2. Резервный Overpass BBox с адекватным таймаутом и только живыми зеркалами
async function fetchFromOverpassLive(city: string, lat: number, lon: number, regionId: string): Promise<GasStation[]> {
  const dLat = 0.14;
  const dLon = 0.14 / Math.max(0.3, Math.cos((lat * Math.PI) / 180));
  const s = (lat - dLat).toFixed(5);
  const n = (lat + dLat).toFixed(5);
  const w = (lon - dLon).toFixed(5);
  const e = (lon + dLon).toFixed(5);

  const query = `[out:json][timeout:15];(node["amenity"="fuel"](${s},${w},${n},${e});way["amenity"="fuel"](${s},${w},${n},${e}););out center tags;`;
  const postBody = `data=${encodeURIComponent(query)}`;

  const mirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  for (const mirror of mirrors) {
    try {
      const res = await fetch(mirror, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'FuelRadar/1.0 (Windows NT 10.0; Win64; x64)',
        },
        body: postBody,
        signal: AbortSignal.timeout(12000),
      });

      if (!res.ok) continue;

      const data = await res.json();
      if (Array.isArray(data.elements) && data.elements.length > 0) {
        return data.elements
          .map((el: any, idx: number) => {
            const sLat = el.lat || el.center?.lat;
            const sLon = el.lon || el.center?.lon;
            if (!sLat || !sLon) return null;

            const tags = el.tags || {};
            const raw = `${tags.brand || ''} ${tags.operator || ''} ${tags.name || ''}`;
            const brand = normalizeBrand(raw || 'АЗС');

            const street = tags['addr:street'] || tags['contact:street'] || tags['street'] || '';
            const house = tags['addr:housenumber'] || tags['contact:housenumber'] || tags['housenumber'] || '';

            let address = '';
            if (street && house) {
              address = `г. ${city}, ${street}, ${house}`;
            } else if (street) {
              address = `г. ${city}, ${street}`;
            } else {
              address = `г. ${city}, АЗС «${brand}»`;
            }

            return {
              id: `osm-${el.id}`,
              name: tags.name || `${brand} АЗС №${idx + 1}`,
              brand,
              address,
              city,
              regionId: regionId || 'RU-UNKNOWN',
              coordinates: [sLat, sLon] as [number, number],
              distanceKm: 0,
              status: 'open',
              fuels: generatePricesFromOmt(regionId, brand),
            } as GasStation;
          })
          .filter((s: any): s is GasStation => s !== null);
      }
    } catch {
      // Переход к следующему зеркалу
    }
  }

  return [];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city')?.trim();
  const regionId = searchParams.get('regionId')?.trim() || '';

  const headers = {
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Pragma': 'no-cache',
  };

  if (!city) {
    return NextResponse.json({ error: 'Параметр city обязателен' }, { status: 400, headers });
  }

  // 1. Проверяем локальный дисковый кэш
  const cacheDir = path.resolve(process.cwd(), 'src/data/stations-cache');
  const cacheFile = path.join(cacheDir, `${city.toLowerCase().replace(/[^a-zа-я0-9]/gi, '_')}.json`);

  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  if (fs.existsSync(cacheFile)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      if (Array.isArray(cached) && cached.length > 0) {
        // Обновляем цены из ОМТ и отдаем моментально
        const refreshed = cached.map((s: GasStation) => ({
          ...s,
          fuels: generatePricesFromOmt(regionId || s.regionId, s.brand),
        }));
        return NextResponse.json(refreshed, { headers });
      }
    } catch {
      try { fs.unlinkSync(cacheFile); } catch {}
    }
  }

  // 2. Координаты центра города
  let lat = parseFloat(searchParams.get('lat') || '');
  let lon = parseFloat(searchParams.get('lon') || '');

  if (isNaN(lat) || isNaN(lon)) {
    const found = findCityByName(city, regionId);
    if (found) {
      lat = found.lat;
      lon = found.lon;
    } else if (regionId) {
      const regionCities = getCitiesForRegion(regionId);
      if (regionCities.length > 0) {
        lat = regionCities[0].lat;
        lon = regionCities[0].lon;
      }
    }
  }

  if (!lat || !lon) {
    return NextResponse.json([], { headers });
  }

  // 3. Запрос настоящих данных из сети
  let stations = await fetchFromNominatimStructured(city, regionId);

  if (stations.length === 0) {
    stations = await fetchFromOverpassLive(city, lat, lon, regionId);
  }

  // 4. Если скачали данные — сохраняем в кэш
  if (stations.length > 0) {
    try {
      fs.writeFileSync(cacheFile, JSON.stringify(stations, null, 2), 'utf-8');
    } catch (e) {
      console.error('Ошибка записи кэша:', e);
    }
    return NextResponse.json(stations, { headers });
  }

  return NextResponse.json([], { headers });
}