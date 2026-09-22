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

export function generateStationsForCity(
  regionId: string,
  cityName: string,
  cityLat: number = 56.0,
  cityLon: number = 60.0
): GasStation[] {
  const regionInfo = ALL_RUSSIA_REGIONS[regionId] || ALL_RUSSIA_REGIONS['RU-TYU'];
  const basePrices = regionInfo.prices;

  const result: GasStation[] = [];
  let stationIndex = 0;

  // Генерируем по 2 станции на каждый бренд (итого 12 станций в городе с разницей в цене)
  BRAND_TEMPLATES.forEach((tmpl) => {
    for (let variant = 0; variant < 2; variant++) {
      const idx = stationIndex;
      stationIndex++;

      const latOffset = Math.sin(idx * 1.5) * 0.038;
      const lonOffset = Math.cos(idx * 2.1) * 0.058;

      // Дельта цены: первая станция бренда чуть дешевле (-0.35 ₽), вторая чуть дороже (+0.25 ₽)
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
          isAvailable: idx % 2 === 0,
        },
        {
          type: 'ai100',
          price: p100,
          isAvailable: true,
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

      const street = STREETS[idx % STREETS.length];
      const distanceKm = Number((1.2 + idx * 0.7).toFixed(1));

      result.push({
        id: `${regionId.toLowerCase()}-${cityName.toLowerCase()}-${tmpl.brand.toLowerCase()}-${variant}`,
        brand: tmpl.brand,
        name: `${tmpl.namePrefix} №${100 + idx * 12}`,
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