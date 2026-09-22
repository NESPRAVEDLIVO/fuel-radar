// src/data/mockStations.ts
import { GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS } from './allRegionsData';

interface BrandTemplate {
  brand: string;
  namePrefix: string;
}

const BRAND_TEMPLATES: BrandTemplate[] = [
  { brand: 'Газпромнефть', namePrefix: 'АЗС «Газпромнефть»' },
  { brand: 'Лукойл', namePrefix: 'АЗС «Лукойл»' },
  { brand: 'Роснефть', namePrefix: 'АЗС «Роснефть»' },
  { brand: 'Татнефть', namePrefix: 'АЗС «Татнефть»' },
  { brand: 'Башнефть', namePrefix: 'АЗС «Башнефть»' },
  { brand: 'Teboil', namePrefix: 'АЗС «Teboil»' },
];

const STREETS = [
  'ул. Ленина, 12',
  'пр-кт Мира, 45',
  'ул. Советская, 8',
  'Шоссе Космонавтов, 102',
  'ул. Гагарина, 31',
  'ул. Магистральная, 74',
  'Объездная дорога, 19',
  'ул. Промышленная, 5',
  'ул. Заводская, 22',
  'пр-кт Победы, 88',
  'ул. Энергетиков, 14',
  'Северное шоссе, 3',
];

// Хэш-функция для генерации уникальной топологии каждого города
function getCityHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateStationsForCity(
  regionId: string,
  cityName: string,
  cityLat: number = 56.0,
  cityLon: number = 60.0
): GasStation[] {
  const regionInfo = ALL_RUSSIA_REGIONS[regionId] || ALL_RUSSIA_REGIONS['RU-TYU'];
  const basePrices = regionInfo.prices;
  const citySeed = getCityHash(cityName);

  const result: GasStation[] = [];
  let stationIndex = 0;

  BRAND_TEMPLATES.forEach((tmpl) => {
    for (let variant = 0; variant < 2; variant++) {
      const idx = stationIndex;
      stationIndex++;

      // Уникальный угол и радиус разброса для каждой станции в конкретном городе
      const angle = ((citySeed % 360) + idx * 58.7) * (Math.PI / 180);
      const radiusKm = 1.4 + ((citySeed + idx * 11) % 48) / 10; // от 1.4 до 6.2 км

      const latOffset = (radiusKm / 111) * Math.sin(angle);
      const lonOffset =
        (radiusKm / (111 * Math.cos((cityLat * Math.PI) / 180))) * Math.cos(angle);

      const priceDelta = Number((variant === 0 ? -0.35 : 0.25 + (idx % 3) * 0.1).toFixed(2));
      const p98 = Number((basePrices.ai95 * 1.12 + priceDelta).toFixed(2));
      const p100 = Number(((basePrices.ai100 || basePrices.ai95 * 1.18) + priceDelta).toFixed(2));
      const pGas = Number(((basePrices.gas || 34.5) + priceDelta * 0.4).toFixed(2));

      const fuels: GasStation['fuels'] = [
        {
          type: 'ai92',
          price: Number((basePrices.ai92 + priceDelta).toFixed(2)),
          isAvailable: true,
        },
        {
          type: 'ai95',
          price: Number((basePrices.ai95 + priceDelta).toFixed(2)),
          isAvailable: true,
        },
        {
          type: 'ai98',
          price: p98,
          isAvailable: idx % 2 === 0, // на половине станций АИ-98 отсутствует
        },
        {
          type: 'ai100',
          price: p100,
          isAvailable: idx % 3 !== 0,
        },
        {
          type: 'dt',
          price: Number((basePrices.dt + priceDelta).toFixed(2)),
          isAvailable: true,
        },
        {
          type: 'gas',
          price: pGas,
          isAvailable: true,
        },
      ];

      const street = STREETS[(citySeed + idx) % STREETS.length];
      const distanceKm = Number(radiusKm.toFixed(1));

      result.push({
        id: `${regionId.toLowerCase()}-${cityName.toLowerCase()}-${tmpl.brand.toLowerCase()}-${variant}`,
        brand: tmpl.brand,
        name: `${tmpl.namePrefix} №${100 + ((citySeed + idx * 14) % 900)}`,
        address: street,
        city: cityName,
        regionId: regionId,
        coordinates: [cityLat + latOffset, cityLon + lonOffset],
        distanceKm,
        fuels,
        status: 'open',
      });
    }
  });

  return result;
}

export const mockStations: GasStation[] = [
  ...generateStationsForCity('RU-TYU', 'Тюмень', 57.153, 65.5343),
  ...generateStationsForCity('RU-KYA', 'Красноярск', 56.0153, 92.8932),
];