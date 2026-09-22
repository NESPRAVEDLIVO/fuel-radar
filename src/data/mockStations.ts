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

const STREET_NAMES = [
  'ул. Ленина',
  'пр-кт Мира',
  'ул. Советская',
  'Шоссе Космонавтов',
  'ул. Гагарина',
  'ул. Магистральная',
  'Объездная дорога',
  'ул. Промышленная',
];

export function generateStationsForCity(
  regionId: string,
  cityName: string,
  cityLat: number = 56.0,
  cityLon: number = 60.0
): GasStation[] {
  const regionInfo = ALL_RUSSIA_REGIONS[regionId] || ALL_RUSSIA_REGIONS['RU-TYU'];
  const basePrices = regionInfo.prices;

  return BRAND_TEMPLATES.map((tmpl, idx) => {
    const latOffset = Math.sin(idx * 1.7) * 0.035;
    const lonOffset = Math.cos(idx * 2.3) * 0.055;
    const priceDelta = Number(((idx % 3 === 0 ? 0.35 : -0.25) + idx * 0.05).toFixed(2));

    const p98 = Number((basePrices.ai95 * 1.12 + priceDelta).toFixed(2));
    const p100 = Number(((basePrices.ai100 || basePrices.ai95 * 1.18) + priceDelta).toFixed(2));
    const pGas = Number(((basePrices.gas || 34.5) + priceDelta * 0.4).toFixed(2));

    const fuels: GasStation['fuels'] = [
      {
        type: 'ai92',
        price: Number((basePrices.ai92 + priceDelta).toFixed(2)),
        isAvailable: idx !== 4,
      },
      {
        type: 'ai95',
        price: Number((basePrices.ai95 + priceDelta).toFixed(2)),
        isAvailable: idx !== 1,
      },
      {
        type: 'ai98',
        price: p98,
        isAvailable: idx % 2 === 0,
      },
      {
        type: 'ai100',
        price: p100,
        isAvailable: idx % 3 !== 0,
      },
      {
        type: 'dt',
        price: Number((basePrices.dt + priceDelta).toFixed(2)),
        isAvailable: idx !== 2,
      },
      {
        type: 'gas',
        price: pGas,
        isAvailable: true,
      },
    ];

    const hasAnyFuelAvailable = fuels.some((f) => f.isAvailable);
    const street = STREET_NAMES[idx % STREET_NAMES.length];
    const building = (idx * 7 + 12).toString();

    // Правдоподобный километраж от центра города (1.2 км, 2.4 км и т.д.)
    const distanceKm = Number((1.1 + idx * 0.65 + (idx % 2 === 0 ? 0.2 : 0)).toFixed(2));

    return {
      id: `${regionId.toLowerCase()}-${cityName.toLowerCase()}-${tmpl.brand.toLowerCase()}-${idx}`,
      brand: tmpl.brand,
      name: `${tmpl.namePrefix} №${100 + idx * 14}`,
      address: `${street}, ${building}`,
      city: cityName,
      regionId: regionId,
      coordinates: [cityLat + latOffset, cityLon + lonOffset],
      distanceKm,
      fuels,
      status: hasAnyFuelAvailable ? 'open' : 'closed',
    };
  });
}

export const mockStations: GasStation[] = [
  ...generateStationsForCity('RU-TYU', 'Тюмень', 57.153, 65.5343),
  ...generateStationsForCity('RU-KYA', 'Красноярск', 56.0153, 92.8932),
];