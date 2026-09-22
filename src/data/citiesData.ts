// src/data/citiesData.ts

export interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  isCapital?: boolean;
}

// Связка кода субъекта РФ со списком городов и координатами
export const REGION_CITIES_MAP: Record<string, CityInfo[]> = {
  // Тюменская область
  'RU-TYU': [
    { name: 'Тюмень', lat: 57.153, lon: 65.5343, isCapital: true },
    { name: 'Тобольск', lat: 58.198, lon: 68.254 },
    { name: 'Ишим', lat: 56.112, lon: 69.497 },
    { name: 'Заводоуковск', lat: 56.503, lon: 66.552 },
    { name: 'Ялуторовск', lat: 56.653, lon: 66.311 },
  ],

  // Красноярский край
  'RU-KYA': [
    { name: 'Красноярск', lat: 56.0153, lon: 92.8932, isCapital: true },
    { name: 'Ачинск', lat: 56.2694, lon: 90.4993 },
    { name: 'Норильск', lat: 69.3535, lon: 88.2027 },
    { name: 'Канск', lat: 56.2046, lon: 95.7061 },
    { name: 'Минусинск', lat: 53.7088, lon: 91.6872 },
  ],

  // Москва и область
  'RU-MOW': [
    { name: 'Москва', lat: 55.7558, lon: 37.6173, isCapital: true },
    { name: 'Зеленоград', lat: 55.9875, lon: 37.1934 },
    { name: 'Троицк', lat: 55.4851, lon: 37.3061 },
  ],
  'RU-MOS': [
    { name: 'Химки', lat: 55.8893, lon: 37.4449, isCapital: true },
    { name: 'Подольск', lat: 55.4312, lon: 37.5457 },
    { name: 'Мытищи', lat: 55.9116, lon: 37.7308 },
    { name: 'Балашиха', lat: 55.7963, lon: 37.9381 },
    { name: 'Красногорск', lat: 55.8314, lon: 37.3297 },
  ],

  // Санкт-Петербург и Ленобласть
  'RU-SPE': [
    { name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, isCapital: true },
    { name: 'Петергоф', lat: 59.8837, lon: 29.9079 },
    { name: 'Пушкин', lat: 59.7188, lon: 30.4137 },
  ],
  'RU-LEN': [
    { name: 'Гатчина', lat: 59.5681, lon: 30.1319, isCapital: true },
    { name: 'Выборг', lat: 60.7107, lon: 28.7498 },
    { name: 'Всеволожск', lat: 60.0194, lon: 30.6542 },
  ],

  // Свердловская область
  'RU-SVE': [
    { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057, isCapital: true },
    { name: 'Нижний Тагил', lat: 57.9194, lon: 59.965 },
    { name: 'Каменск-Уральский', lat: 56.4185, lon: 61.9163 },
    { name: 'Первоуральск', lat: 56.9083, lon: 59.9431 },
  ],

  // Республика Саха (Якутия)
  'RU-SA': [
    { name: 'Якутск', lat: 62.0355, lon: 129.6755, isCapital: true },
    { name: 'Мирный', lat: 62.5353, lon: 113.961 },
    { name: 'Нерюнгри', lat: 56.6711, lon: 124.7214 },
    { name: 'Алдан', lat: 58.6033, lon: 125.3888 },
  ],

  // Ханты-Мансийский АО — Югра
  'RU-KHM': [
    { name: 'Сургут', lat: 61.254, lon: 73.3962, isCapital: true },
    { name: 'Ханты-Мансийск', lat: 61.0025, lon: 69.0186 },
    { name: 'Нижневартовск', lat: 60.9385, lon: 76.5589 },
    { name: 'Нефтеюганск', lat: 61.0998, lon: 72.6027 },
  ],

  // Ямало-Ненецкий АО
  'RU-YAN': [
    { name: 'Новый Уренгой', lat: 66.0843, lon: 76.6808, isCapital: true },
    { name: 'Салехард', lat: 66.5299, lon: 66.6145 },
    { name: 'Ноябрьск', lat: 63.1974, lon: 75.4509 },
  ],

  // Республика Татарстан
  'RU-TA': [
    { name: 'Казань', lat: 55.7887, lon: 49.1221, isCapital: true },
    { name: 'Набережные Челны', lat: 55.7437, lon: 52.4082 },
    { name: 'Альметьевск', lat: 54.9014, lon: 52.2974 },
    { name: 'Нижнекамск', lat: 55.6366, lon: 51.8219 },
  ],

  // Краснодарский край
  'RU-KDA': [
    { name: 'Краснодар', lat: 45.0355, lon: 38.9753, isCapital: true },
    { name: 'Сочи', lat: 43.6028, lon: 39.7342 },
    { name: 'Новороссийск', lat: 44.7154, lon: 37.7619 },
    { name: 'Анапа', lat: 44.8948, lon: 37.3163 },
  ],

  // Новосибирская область
  'RU-NVS': [
    { name: 'Новосибирск', lat: 55.0084, lon: 82.9357, isCapital: true },
    { name: 'Бердск', lat: 54.7578, lon: 83.1064 },
    { name: 'Искитим', lat: 54.6344, lon: 83.3056 },
  ],
};

// Хелпер: безопасное получение списка городов любого субъекта
export function getCitiesForRegion(regionId: string, defaultCityName?: string): CityInfo[] {
  const list = REGION_CITIES_MAP[regionId];
  if (list && list.length > 0) {
    return list;
  }

  // Если для редкого региона города не прописаны детально — берем дефолтный центр
  const fallbackName = defaultCityName || 'Главный город';
  return [
    {
      name: fallbackName,
      lat: 55.7558,
      lon: 37.6173,
      isCapital: true,
    },
  ];
}