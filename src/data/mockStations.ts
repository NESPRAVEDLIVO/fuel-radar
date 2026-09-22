// src/data/mockStations.ts
import { GasStation } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS } from './allRegionsData';

interface BrandTemplate {
  brand: string;
  namePrefix: string;
  hasAi100: boolean;
  hasGas: boolean;
  paymentInCar: boolean;
}

const BRAND_TEMPLATES: BrandTemplate[] = [
  {
    brand: 'Газпромнефть',
    namePrefix: 'АЗС «Газпромнефть»',
    hasAi100: true,
    hasGas: true,
    paymentInCar: true,
  },
  {
    brand: 'Лукойл',
    namePrefix: 'АЗС «Лукойл»',
    hasAi100: true,
    hasGas: false,
    paymentInCar: true,
  },
  {
    brand: 'Роснефть',
    namePrefix: 'АЗС «Роснефть»',
    hasAi100: true,
    hasGas: true,
    paymentInCar: false,
  },
  {
    brand: 'Татнефть',
    namePrefix: 'АЗС «Татнефть»',
    hasAi100: false,
    hasGas: true,
    paymentInCar: true,
  },
  {
    brand: 'Teboil',
    namePrefix: 'АЗС «Teboil»',
    hasAi100: true,
    hasGas: false,
    paymentInCar: true,
  },
  {
    brand: 'Башнефть',
    namePrefix: 'АЗС «Башнефть»',
    hasAi100: false,
    hasGas: true,
    paymentInCar: false,
  },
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

// Генератор станций: только цены, наличие бензина и оплата топлива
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

    // Проверяем наличие топлива: на некоторых колонках топлива временно нет
    const fuels: GasStation['fuels'] = [
      {
        type: 'ai92',
        price: Number((basePrices.ai92 + priceDelta).toFixed(2)),
        isAvailable: idx !== 4, // на 4-й заправке 92-й закончился
      },
      {
        type: 'ai95',
        price: Number((basePrices.ai95 + priceDelta).toFixed(2)),
        isAvailable: idx !== 1, // на 1-й заправке 95-й закончился
      },
      {
        type: 'dt',
        price: Number((basePrices.dt + priceDelta).toFixed(2)),
        isAvailable: idx !== 2, // на 2-й заправке ДТ нет
      },
    ];

    if (tmpl.hasAi100) {
      const p100 = basePrices.ai100 || basePrices.ai95 * 1.18;
      fuels.push({
        type: 'ai100',
        price: Number((p100 + priceDelta).toFixed(2)),
        isAvailable: idx % 2 === 0,
      });
    }

    if (tmpl.hasGas) {
      fuels.push({
        type: 'gas',
        price: Number(((basePrices.gas || 34.5) + priceDelta * 0.5).toFixed(2)),
        isAvailable: true,
      });
    }

    const hasAnyFuelAvailable = fuels.some((f) => f.isAvailable);
    const street = STREET_NAMES[idx % STREET_NAMES.length];
    const building = (idx * 7 + 12).toString();

    return {
      id: `${regionId.toLowerCase()}-${cityName.toLowerCase()}-${tmpl.brand.toLowerCase()}-${idx}`,
      brand: tmpl.brand,
      name: `${tmpl.namePrefix} №${100 + idx * 14}`,
      address: `${street}, ${building}`,
      city: cityName,
      regionId: regionId,
      coordinates: [cityLat + latOffset, cityLon + lonOffset],
      rating: Number((4.4 + ((idx * 0.1) % 0.5)).toFixed(1)),
      reviewsCount: 35 + idx * 19,
      fuels,
      amenities: {
        paymentInCar: tmpl.paymentInCar,
      },
      status: hasAnyFuelAvailable ? 'open' : 'closed',
    };
  });
}

export const mockStations: GasStation[] = [
  ...generateStationsForCity('RU-TYU', 'Тюмень', 57.153, 65.5343),
  ...generateStationsForCity('RU-KYA', 'Красноярск', 56.0153, 92.8932),
];