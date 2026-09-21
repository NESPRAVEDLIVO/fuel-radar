// src/data/mockStations.ts
import { GasStation } from '../types/fuel';

export const mockStations: GasStation[] = [
  // --- ТЮМЕНЬ ---
  {
    id: 'gpn-tmn-1',
    brand: 'Газпромнефть', //[cite: 13]
    regionId: 'tyumen-obl',
    city: 'Тюмень',
    address: 'Авторемонтная улица, 15', //[cite: 13]
    coordinates: [65.468563, 57.154814], //[cite: 13]
    rating: 4.9, //[cite: 13]
    reviewsCount: 471, //[cite: 13]
 
    amenities: {
      toilet: true,
      shop: true,
      cafe: true,
      wheelchairAccessible: true,
      paymentFromCar: true,
      hasAttendant: true, // Заправщик на месте[cite: 13]
      isAutoStation: false,
      is24Hours: true, //[cite: 13]
    },
    fuels: [
      { type: 'ai92', price: 63.61, isAvailable: true }, //[cite: 13]
      { type: 'ai95', price: 69.07, isAvailable: true }, //[cite: 13]
      { type: 'dt', price: 80.83, isAvailable: true },   //[cite: 13]
    ],
  },
  {
    id: 'gpn-tmn-2',
    brand: 'Газпромнефть', //[cite: 13]
    regionId: 'tyumen-obl',
    city: 'Тюмень',
    address: 'Широтная улица, 6 ст1', //[cite: 13]
    coordinates: [65.550544, 57.119405], //[cite: 13]
    rating: 4.8, //[cite: 13]
    reviewsCount: 952, //[cite: 13]
    amenities: {
      toilet: true,
      shop: true,
      cafe: true,
      wheelchairAccessible: true,
      paymentFromCar: true,
      hasAttendant: true,
      isAutoStation: false,
      is24Hours: true, //[cite: 13]
    },
    fuels: [
      { type: 'ai92', price: 63.61, isAvailable: true },  //[cite: 13]
      { type: 'ai95', price: 69.07, isAvailable: true },  //[cite: 13]
      { type: 'ai100', price: 96.20, isAvailable: true }, //[cite: 13]
      { type: 'dt', price: 80.83, isAvailable: true },    //[cite: 13]
    ],
  },
  {
    id: 'gpn-tmn-3',
    brand: 'Газпромнефть', //[cite: 13]
    regionId: 'tyumen-obl',
    city: 'Тюмень',
    address: 'Улица Мельникайте, 12', //[cite: 13]
    coordinates: [65.599153, 57.164276], //[cite: 13]
    rating: 4.9, //[cite: 13]
    reviewsCount: 573, //[cite: 13]
    amenities: {
      toilet: true,
      shop: true,
      cafe: false,
      wheelchairAccessible: true,
      paymentFromCar: true,
      hasAttendant: false,
      isAutoStation: false,
      is24Hours: true, //[cite: 13]
    },
    fuels: [
      { type: 'ai92', price: 63.61, isAvailable: true }, //[cite: 13]
      { type: 'ai95', price: 69.07, isAvailable: true }, //[cite: 13]
      { type: 'dt', price: 80.83, isAvailable: true },   //[cite: 13]
      { type: 'gas', price: 37.39, isAvailable: true },  //[cite: 13]
    ],
  },
  {
    id: 'neo-tmn-1',
    brand: 'Нео', //[cite: 13]
    regionId: 'tyumen-obl',
    city: 'Тюмень',
    address: 'Улица Восстания, 59 ст1', //[cite: 13]
    coordinates: [65.46456, 57.13602], //[cite: 13]
    rating: 4.8, //[cite: 13]
    reviewsCount: 200, //[cite: 13]
    amenities: {
      toilet: false,
      shop: false,
      cafe: false,
      wheelchairAccessible: false,
      paymentFromCar: true,
      hasAttendant: false,
      isAutoStation: true, // Автоматическая АЗС без очередей и кассиров[cite: 13]
      is24Hours: true, //[cite: 13]
    },
    fuels: [
      { type: 'ai95', price: 68.50, isAvailable: true }, //[cite: 13]
    ],
  },

  // --- ЕКАТЕРИНБУРГ ---
  {
    id: 'gpn-ekb-out',
    brand: 'Газпромнефть', //[cite: 14, 15]
    regionId: 'sverdlovsk-obl',
    city: 'Екатеринбург',
    address: 'Blyukhera Street, 1', //[cite: 15]
    coordinates: [60.6450, 56.8520],
    rating: 4.7,
    reviewsCount: 310,
    amenities: {
      toilet: true,
      shop: true,
      cafe: false,
      wheelchairAccessible: false,
      paymentFromCar: true, //[cite: 15]
      hasAttendant: false,
      isAutoStation: false,
      is24Hours: true, //[cite: 15]
    },
    // Внимание: все резервуары сухие! Статус Out of fuel[cite: 15]
    fuels: [
      { type: 'ai92', price: 64.00, isAvailable: false }, // Out of fuel[cite: 15]
      { type: 'ai95', price: 69.80, isAvailable: false }, // Out of fuel[cite: 15]
      { type: 'dt', price: 81.20, isAvailable: false },   // Out of fuel[cite: 15]
    ],
  },
  {
    id: 'rosneft-ekb-1',
    brand: 'Роснефть', //[cite: 14, 15]
    regionId: 'sverdlovsk-obl',
    city: 'Екатеринбург',
    address: 'Malysheva Street, 124', //[cite: 15]
    coordinates: [60.6380, 56.8410],
    rating: 4.6,
    reviewsCount: 185,
    amenities: {
      toilet: true,
      shop: true,
      cafe: true,
      wheelchairAccessible: true,
      paymentFromCar: false,
      hasAttendant: true,
      isAutoStation: false,
      is24Hours: true, //[cite: 15]
    },
    fuels: [
      { type: 'ai92', price: 63.90, isAvailable: true }, //[cite: 15]
      { type: 'dt', price: 81.00, isAvailable: true },   // Дизель есть[cite: 15]
    ],
  },
  {
    id: 'tamic-ekb-1',
    brand: 'Tamic', //[cite: 14, 15]
    regionId: 'sverdlovsk-obl',
    city: 'Екатеринбург',
    address: 'Vostochnaya Street, 5В', //[cite: 15]
    coordinates: [60.6310, 56.8450],
    rating: 4.5,
    reviewsCount: 94,
    amenities: {
      toilet: false,
      shop: false,
      cafe: false,
      wheelchairAccessible: false,
      paymentFromCar: false,
      hasAttendant: false,
      isAutoStation: true,
      is24Hours: true, //[cite: 15]
    },
    fuels: [
      { type: 'dt', price: 79.90, isAvailable: true }, // Спецпредложение на дизель[cite: 15]
    ],
  },
];