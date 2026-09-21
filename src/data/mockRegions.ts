// src/data/mockRegions.ts
import { RegionData } from '../types/fuel';

// База макро-аналитики по состоянию на 21.09.2026[cite: 16]
export const mockRegions: RegionData[] = [
  {
    id: 'tyumen-obl',
    name: 'Тюменская область',
    code: 'TYU',
    restrictionLevel: 'partial', // Входит в список 40 регионов с частичными лимитами[cite: 16]
    restrictionDetails: 'Продажа топлива на части АЗС ограничена лимитом 30 литров в один бак',
    averagePrices: {
      ai92: 63.61,  // Индексы ОМТ benzup.ru[cite: 13, 16]
      ai95: 69.07,  //[cite: 13]
      ai100: 96.20, //[cite: 13]
      dt: 80.83,    //[cite: 13]
      gas: 37.39,   //[cite: 13]
    },
    lastUpdated: '21.09.2026', //[cite: 16]
    sourceUrl: 'https://benzup.ru/index-region', //[cite: 16]
    centerCoordinates: [65.5343, 57.153],
    zoom: 11,
  },
  {
    id: 'sverdlovsk-obl',
    name: 'Свердловская область',
    code: 'SVE',
    restrictionLevel: 'full', // Входит в список 36 регионов с полными ограничениями[cite: 16]
    restrictionDetails: 'Временный отпуск топлива только для спецтранспорта и по корпоративным картам',
    averagePrices: {
      ai92: 64.20,
      ai95: 70.15,
      ai100: 97.50,
      dt: 81.90,
      gas: 38.10,
    },
    lastUpdated: '21.09.2026', //[cite: 16]
    sourceUrl: 'https://benzup.ru/index-region', //[cite: 16]
    centerCoordinates: [60.6057, 56.8389],
    zoom: 11,
  },
  {
    id: 'moscow-region',
    name: 'Москва и область',
    code: 'MOW',
    restrictionLevel: 'none', // Без ограничений отпуска[cite: 16]
    restrictionDetails: 'Свободная продажа топлива на всех сетях в штатном режиме',
    averagePrices: {
      ai92: 62.90,
      ai95: 68.40,
      ai100: 94.80,
      dt: 79.50,
      gas: 36.80,
    },
    lastUpdated: '21.09.2026', //[cite: 16]
    sourceUrl: 'https://benzup.ru/index-region', //[cite: 16]
    centerCoordinates: [37.6173, 55.7558],
    zoom: 10,
  },
];