
// Все виды топлива, которые поддерживаются на станциях
export type FuelType = 'ai92' | 'ai95' | 'ai98' | 'ai100' | 'dt' | 'gas'; //[cite: 13, 14, 15]

// Уровни региональных ограничений в стране
export type RestrictionLevel = 'full' | 'partial' | 'none'; //[cite: 16]

// Описание региона для макро-карты
export interface RegionData {
  id: string;
  name: string;
  code: string;
  restrictionLevel: RestrictionLevel; // 36 полных или 40 частичных[cite: 16]
  restrictionDetails?: string;
  // Средние цены по индексам ОМТ с сайта benzup.ru[cite: 16]
  averagePrices: Partial<Record<FuelType, number>>;
  lastUpdated: string; // Фиксация даты среза данных[cite: 16]
  sourceUrl: string;   // Ссылка на первоисточник индексов[cite: 16]
  centerCoordinates: [number, number]; // [долгота, широта]
  zoom: number;
}

// Позиция конкретного топлива на колонке
export interface FuelItem {
  type: FuelType;
  price: number;        // Кассовая цена (например, 63.61 руб)[cite: 13]
  isAvailable: boolean; // Аппаратный статус: если false — колонка заблокирована ("Out of fuel")[cite: 15]
}

// Инфраструктура и удобства на АЗС
export interface StationAmenities {
  toilet: boolean;              // Туалет[cite: 15]
  shop: boolean;                // Магазин[cite: 15]
  cafe: boolean;                // Кафе[cite: 15]
  wheelchairAccessible: boolean;// Доступно для инвалидов[cite: 15]
  paymentFromCar: boolean;      // Оплата из машины прямо в приложении[cite: 13, 15]
  hasAttendant: boolean;        // Есть живой заправщик[cite: 13]
  isAutoStation: boolean;       // Автоматическая АЗС робот без кассира[cite: 13]
  is24Hours: boolean;           // Работает 24 часа[cite: 13, 15]
}

// Полная модель конкретной АЗС на карте улиц
export interface GasStation {
  id: string;
  brand: 'Газпромнефть' | 'Лукойл' | 'Роснефть' | 'Татнефть' | 'Teboil' | 'Нефтьмагистраль' | 'Tamic' | 'Нео' | string; //[cite: 13, 14, 15]
  regionId: string;
  city: string;
  address: string;
  coordinates: [number, number]; // [долгота, широта]
  rating: number;                // Оценка пользователей (например, 4.8 или 4.9)[cite: 13]
  reviewsCount: number;
  amenities: StationAmenities;   // Удобства на точке[cite: 15]
  fuels: FuelItem[];             // Список всех колонок и марок топлива[cite: 13, 15]
}