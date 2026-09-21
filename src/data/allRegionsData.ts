// src/data/allRegionsData.ts
import { RestrictionLevel } from '../types/fuel';

export interface RegionPriceInfo {
  id: string;         // Код data-code из SVG карты Atuin
  name: string;       // Название региона
  city: string;       // Город для зума в карту АЗС
  restriction: RestrictionLevel; // 'full' (36) | 'partial' (40) | 'none'
  prices: {
    ai92: number;
    ai95: number;
    ai98?: number;
    ai100?: number;
    dt: number;
    gas?: number;
  };
}

export const ALL_RUSSIA_REGIONS: Record<string, RegionPriceInfo> = {
  // === 36 СУБЪЕКТОВ С ПОЛНЫМИ ОГРАНИЧЕНИЯМИ ===
  'RU-KHM': { id: 'RU-KHM', name: 'Ханты-Мансийский АО - Югра', city: 'Сургут', restriction: 'full', prices: { ai92: 78.44, ai95: 78.58, dt: 96.56 } },
  'RU-SVE': { id: 'RU-SVE', name: 'Свердловская область', city: 'Екатеринбург', restriction: 'full', prices: { ai92: 64.20, ai95: 70.15, dt: 81.90 } },
  'RU-KDA': { id: 'RU-KDA', name: 'Краснодарский край', city: 'Краснодар', restriction: 'full', prices: { ai92: 65.10, ai95: 71.80, dt: 82.40 } },
  'RU-ROS': { id: 'RU-ROS', name: 'Ростовская область', city: 'Ростов-на-Дону', restriction: 'full', prices: { ai92: 64.90, ai95: 71.20, dt: 81.90 } },
  'RU-CR':  { id: 'RU-CR',  name: 'Республика Крым', city: 'Симферополь', restriction: 'full', prices: { ai92: 67.80, ai95: 74.50, dt: 85.20 } },
  'RU-SEV': { id: 'RU-SEV', name: 'Севастополь', city: 'Севастополь', restriction: 'full', prices: { ai92: 67.90, ai95: 74.60, dt: 85.40 } },
  'RU-BEL': { id: 'RU-BEL', name: 'Белгородская область', city: 'Белгород', restriction: 'full', prices: { ai92: 63.80, ai95: 69.90, dt: 80.50 } },
  'RU-KRS': { id: 'RU-KRS', name: 'Курская область', city: 'Курск', restriction: 'full', prices: { ai92: 63.90, ai95: 70.10, dt: 80.70 } },
  'RU-VOR': { id: 'RU-VOR', name: 'Воронежская область', city: 'Воронеж', restriction: 'full', prices: { ai92: 64.10, ai95: 70.40, dt: 81.10 } },
  'RU-STA': { id: 'RU-STA', name: 'Ставропольский край', city: 'Ставрополь', restriction: 'full', prices: { ai92: 64.50, ai95: 71.00, dt: 81.50 } },
  'RU-VGG': { id: 'RU-VGG', name: 'Волгоградская область', city: 'Волгоград', restriction: 'full', prices: { ai92: 64.20, ai95: 70.30, dt: 80.90 } },
  'RU-AST': { id: 'RU-AST', name: 'Астраханская область', city: 'Астрахань', restriction: 'full', prices: { ai92: 64.70, ai95: 70.80, dt: 81.60 } },
  'RU-SAR': { id: 'RU-SAR', name: 'Саратовская область', city: 'Саратов', restriction: 'full', prices: { ai92: 63.90, ai95: 69.80, dt: 80.40 } },
  'RU-SAM': { id: 'RU-SAM', name: 'Самарская область', city: 'Самара', restriction: 'full', prices: { ai92: 63.50, ai95: 69.40, dt: 80.20 } },
  'RU-ORE': { id: 'RU-ORE', name: 'Оренбургская область', city: 'Оренбург', restriction: 'full', prices: { ai92: 63.40, ai95: 69.20, dt: 80.10 } },
  'RU-CHE': { id: 'RU-CHE', name: 'Челябинская область', city: 'Челябинск', restriction: 'full', prices: { ai92: 63.70, ai95: 69.60, dt: 80.50 } },
  'RU-KGN': { id: 'RU-KGN', name: 'Курганская область', city: 'Курган', restriction: 'full', prices: { ai92: 63.90, ai95: 69.80, dt: 80.70 } },
  'RU-OMS': { id: 'RU-OMS', name: 'Омская область', city: 'Омск', restriction: 'full', prices: { ai92: 63.20, ai95: 68.90, dt: 79.90 } },
  'RU-NVS': { id: 'RU-NVS', name: 'Новосибирская область', city: 'Новосибирск', restriction: 'full', prices: { ai92: 63.80, ai95: 69.50, dt: 80.60 } },
  'RU-TOM': { id: 'RU-TOM', name: 'Томская область', city: 'Томск', restriction: 'full', prices: { ai92: 63.70, ai95: 69.40, dt: 80.40 } },
  'RU-KEM': { id: 'RU-KEM', name: 'Кемеровская область', city: 'Кемерово', restriction: 'full', prices: { ai92: 63.50, ai95: 69.10, dt: 80.30 } },
  'RU-ALT': { id: 'RU-ALT', name: 'Алтайский край', city: 'Барнаул', restriction: 'full', prices: { ai92: 63.60, ai95: 69.30, dt: 80.50 } },
  'RU-AL':  { id: 'RU-AL',  name: 'Республика Алтай', city: 'Горно-Алтайск', restriction: 'full', prices: { ai92: 65.40, ai95: 71.20, dt: 82.60 } },
  'RU-TY':  { id: 'RU-TY',  name: 'Республика Тыва', city: 'Кызыл', restriction: 'full', prices: { ai92: 66.80, ai95: 72.90, dt: 84.10 } },
  'RU-KK':  { id: 'RU-KK',  name: 'Республика Хакасия', city: 'Абакан', restriction: 'full', prices: { ai92: 64.10, ai95: 69.80, dt: 80.90 } },
  'RU-KYA': { id: 'RU-KYA', name: 'Красноярский край', city: 'Красноярск', restriction: 'full', prices: { ai92: 64.30, ai95: 70.20, dt: 81.30 } },
  'RU-IRK': { id: 'RU-IRK', name: 'Иркутская область', city: 'Иркутск', restriction: 'full', prices: { ai92: 64.80, ai95: 70.90, dt: 82.10 } },
  'RU-BU':  { id: 'RU-BU',  name: 'Республика Бурятия', city: 'Улан-Удэ', restriction: 'full', prices: { ai92: 65.20, ai95: 71.40, dt: 82.80 } },
  'RU-ZAB': { id: 'RU-ZAB', name: 'Забайкальский край', city: 'Чита', restriction: 'full', prices: { ai92: 66.10, ai95: 72.30, dt: 83.90 } },
  'RU-PRI': { id: 'RU-PRI', name: 'Приморский край', city: 'Владивосток', restriction: 'full', prices: { ai92: 66.90, ai95: 73.10, dt: 84.50 } },
  'RU-KHA': { id: 'RU-KHA', name: 'Хабаровский край', city: 'Хабаровск', restriction: 'full', prices: { ai92: 66.40, ai95: 72.80, dt: 84.10 } },
  'RU-AMU': { id: 'RU-AMU', name: 'Амурская область', city: 'Благовещенск', restriction: 'full', prices: { ai92: 66.20, ai95: 72.50, dt: 83.80 } },
  'RU-SAK': { id: 'RU-SAK', name: 'Сахалинская область', city: 'Южно-Сахалинск', restriction: 'full', prices: { ai92: 68.90, ai95: 75.80, dt: 87.20 } },
  'RU-MAG': { id: 'RU-MAG', name: 'Магаданская область', city: 'Магадан', restriction: 'full', prices: { ai92: 71.20, ai95: 77.90, dt: 89.50 } },
  'RU-KAM': { id: 'RU-KAM', name: 'Камчатский край', city: 'Петропавловск-Камчатский', restriction: 'full', prices: { ai92: 72.50, ai95: 79.10, dt: 91.00 } },
  'RU-CHU': { id: 'RU-CHU', name: 'Чукотский АО', city: 'Анадырь', restriction: 'full', prices: { ai92: 76.00, ai95: 82.50, dt: 95.00 } },

  // === 40 СУБЪЕКТОВ С ЧАСТИЧНЫМИ ОГРАНИЧЕНИЯМИ ===
  'RU-TYU': { id: 'RU-TYU', name: 'Тюменская область', city: 'Тюмень', restriction: 'partial', prices: { ai92: 63.61, ai95: 69.07, ai100: 96.20, dt: 80.83, gas: 37.39 } },
  'RU-YAN': { id: 'RU-YAN', name: 'Ямало-Ненецкий АО', city: 'Новый Уренгой', restriction: 'partial', prices: { ai92: 65.10, ai95: 70.80, dt: 82.50 } },
  'RU-PER': { id: 'RU-PER', name: 'Пермский край', city: 'Пермь', restriction: 'partial', prices: { ai92: 63.80, ai95: 69.70, dt: 80.60 } },
  'RU-BA':  { id: 'RU-BA',  name: 'Республика Башкортостан', city: 'Уфа', restriction: 'partial', prices: { ai92: 63.30, ai95: 69.10, dt: 79.90 } },
  'RU-TA':  { id: 'RU-TA',  name: 'Республика Татарстан', city: 'Казань', restriction: 'partial', prices: { ai92: 63.20, ai95: 68.90, dt: 79.80 } },
  'RU-UD':  { id: 'RU-UD',  name: 'Удмуртская Республика', city: 'Ижевск', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.50, dt: 80.40 } },
  'RU-CU':  { id: 'RU-CU',  name: 'Чувашская Республика', city: 'Чебоксары', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.30, dt: 80.10 } },
  'RU-ME':  { id: 'RU-ME',  name: 'Республика Марий Эл', city: 'Йошкар-Ола', restriction: 'partial', prices: { ai92: 63.40, ai95: 69.20, dt: 80.00 } },
  'RU-MO':  { id: 'RU-MO',  name: 'Республика Мордовия', city: 'Саранск', restriction: 'partial', prices: { ai92: 63.60, ai95: 69.40, dt: 80.20 } },
  'RU-NIZ': { id: 'RU-NIZ', name: 'Нижегородская область', city: 'Нижний Новгород', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.50, dt: 80.30 } },
  'RU-KIR': { id: 'RU-KIR', name: 'Кировская область', city: 'Киров', restriction: 'partial', prices: { ai92: 63.90, ai95: 69.80, dt: 80.60 } },
  'RU-ULY': { id: 'RU-ULY', name: 'Ульяновская область', city: 'Ульяновск', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.30, dt: 80.10 } },
  'RU-PNZ': { id: 'RU-PNZ', name: 'Пензенская область', city: 'Пенза', restriction: 'partial', prices: { ai92: 63.60, ai95: 69.40, dt: 80.30 } },
  'RU-TAM': { id: 'RU-TAM', name: 'Тамбовская область', city: 'Тамбов', restriction: 'partial', prices: { ai92: 63.80, ai95: 69.70, dt: 80.50 } },
  'RU-LIP': { id: 'RU-LIP', name: 'Липецкая область', city: 'Липецк', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.60, dt: 80.40 } },
  'RU-RYA': { id: 'RU-RYA', name: 'Рязанская область', city: 'Рязань', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.30, dt: 80.20 } },
  'RU-TUL': { id: 'RU-TUL', name: 'Тульская область', city: 'Тула', restriction: 'partial', prices: { ai92: 63.60, ai95: 69.40, dt: 80.30 } },
  'RU-KLU': { id: 'RU-KLU', name: 'Калужская область', city: 'Калуга', restriction: 'partial', prices: { ai92: 63.40, ai95: 69.10, dt: 80.10 } },
  'RU-ORL': { id: 'RU-ORL', name: 'Орловская область', city: 'Орёл', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.50, dt: 80.40 } },
  'RU-BRY': { id: 'RU-BRY', name: 'Брянская область', city: 'Брянск', restriction: 'partial', prices: { ai92: 63.80, ai95: 69.70, dt: 80.60 } },
  'RU-SMO': { id: 'RU-SMO', name: 'Смоленская область', city: 'Смоленск', restriction: 'partial', prices: { ai92: 63.60, ai95: 69.30, dt: 80.30 } },
  'RU-TVE': { id: 'RU-TVE', name: 'Тверская область', city: 'Тверь', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.20, dt: 80.20 } },
  'RU-YAR': { id: 'RU-YAR', name: 'Ярославская область', city: 'Ярославль', restriction: 'partial', prices: { ai92: 63.40, ai95: 69.10, dt: 80.00 } },
  'RU-KOS': { id: 'RU-KOS', name: 'Костромская область', city: 'Кострома', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.50, dt: 80.40 } },
  'RU-IVA': { id: 'RU-IVA', name: 'Ивановская область', city: 'Иваново', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.30, dt: 80.20 } },
  'RU-VLA': { id: 'RU-VLA', name: 'Владимирская область', city: 'Владимир', restriction: 'partial', prices: { ai92: 63.60, ai95: 69.40, dt: 80.30 } },
  'RU-NGR': { id: 'RU-NGR', name: 'Новгородская область', city: 'Великий Новгород', restriction: 'partial', prices: { ai92: 63.50, ai95: 69.20, dt: 80.20 } },
  'RU-PSK': { id: 'RU-PSK', name: 'Псковская область', city: 'Псков', restriction: 'partial', prices: { ai92: 63.70, ai95: 69.50, dt: 80.50 } },
  'RU-VLG': { id: 'RU-VLG', name: 'Вологодская область', city: 'Вологда', restriction: 'partial', prices: { ai92: 63.80, ai95: 69.60, dt: 80.60 } },
  'RU-ARK': { id: 'RU-ARK', name: 'Архангельская область', city: 'Архангельск', restriction: 'partial', prices: { ai92: 64.20, ai95: 70.10, dt: 81.20 } },
  'RU-MUR': { id: 'RU-MUR', name: 'Мурманская область', city: 'Мурманск', restriction: 'partial', prices: { ai92: 64.90, ai95: 71.00, dt: 82.10 } },
  'RU-KR':  { id: 'RU-KR',  name: 'Республика Карелия', city: 'Петрозаводск', restriction: 'partial', prices: { ai92: 63.90, ai95: 69.80, dt: 80.80 } },
  'RU-KO':  { id: 'RU-KO',  name: 'Республика Коми', city: 'Сыктывкар', restriction: 'partial', prices: { ai92: 64.40, ai95: 70.30, dt: 81.50 } },
  'RU-NEN': { id: 'RU-NEN', name: 'Ненецкий АО', city: 'Нарьян-Мар', restriction: 'partial', prices: { ai92: 67.50, ai95: 73.80, dt: 85.00 } },
  'RU-SA':  { id: 'RU-SA',  name: 'Республика Саха (Якутия)', city: 'Якутск', restriction: 'partial', prices: { ai92: 69.80, ai95: 76.50, dt: 88.00 } },
  'RU-YEV': { id: 'RU-YEV', name: 'Еврейская автономная область', city: 'Биробиджан', restriction: 'partial', prices: { ai92: 66.50, ai95: 72.90, dt: 84.20 } },
  'RU-AD':  { id: 'RU-AD',  name: 'Республика Адыгея', city: 'Майкоп', restriction: 'partial', prices: { ai92: 64.80, ai95: 71.30, dt: 82.00 } },
  'RU-KL':  { id: 'RU-KL',  name: 'Республика Калмыкия', city: 'Элиста', restriction: 'partial', prices: { ai92: 64.90, ai95: 71.40, dt: 82.10 } },
  'RU-DA':  { id: 'RU-DA',  name: 'Республика Дагестан', city: 'Махачкала', restriction: 'partial', prices: { ai92: 65.20, ai95: 71.80, dt: 82.50 } },
  'RU-IN':  { id: 'RU-IN',  name: 'Республика Ингушетия', city: 'Магас', restriction: 'partial', prices: { ai92: 65.00, ai95: 71.50, dt: 82.30 } },

  // === СВОБОДНЫЙ ОТПУСК БЕЗ ОГРАНИЧЕНИЙ ===
  'RU-MOW': { id: 'RU-MOW', name: 'Москва', city: 'Москва', restriction: 'none', prices: { ai92: 62.90, ai95: 68.40, ai100: 94.80, dt: 79.50 } },
  'RU-MOS': { id: 'RU-MOS', name: 'Московская область', city: 'Химки', restriction: 'none', prices: { ai92: 62.80, ai95: 68.30, ai100: 94.70, dt: 79.40 } },
  'RU-SPE': { id: 'RU-SPE', name: 'Санкт-Петербург', city: 'Санкт-Петербург', restriction: 'none', prices: { ai92: 63.10, ai95: 68.80, ai100: 95.10, dt: 79.90 } },
  'RU-LEN': { id: 'RU-LEN', name: 'Ленинградская область', city: 'Гатчина', restriction: 'none', prices: { ai92: 63.00, ai95: 68.70, dt: 79.80 } },
  'RU-KGD': { id: 'RU-KGD', name: 'Калининградская область', city: 'Калининград', restriction: 'none', prices: { ai92: 64.10, ai95: 69.90, dt: 81.00 } },
  'RU-KB':  { id: 'RU-KB',  name: 'Кабардино-Балкарская Республика', city: 'Нальчик', restriction: 'none', prices: { ai92: 64.70, ai95: 71.20, dt: 81.90 } },
  'RU-KC':  { id: 'RU-KC',  name: 'Карачаево-Черкесская Республика', city: 'Черкесск', restriction: 'none', prices: { ai92: 64.80, ai95: 71.30, dt: 82.00 } },
  'RU-SE':  { id: 'RU-SE',  name: 'Республика Северная Осетия — Алания', city: 'Владикавказ', restriction: 'none', prices: { ai92: 64.60, ai95: 71.10, dt: 81.80 } },
  'RU-CE':  { id: 'RU-CE',  name: 'Чеченская Республика', city: 'Грозный', restriction: 'none', prices: { ai92: 65.00, ai95: 71.60, dt: 82.20 } },

  // Новые регионы
  'RU-HR':  { id: 'RU-HR',  name: 'Херсонская область', city: 'Геническ', restriction: 'full', prices: { ai92: 66.50, ai95: 72.80, dt: 83.90 } },
  'RU-ZP':  { id: 'RU-ZP',  name: 'Запорожская область', city: 'Мелитополь', restriction: 'full', prices: { ai92: 66.40, ai95: 72.60, dt: 83.70 } },
  'RU-DON': { id: 'RU-DON', name: 'Донецкая Народная Республика', city: 'Донецк', restriction: 'full', prices: { ai92: 66.20, ai95: 72.40, dt: 83.50 } },
  'RU-LUG': { id: 'RU-LUG', name: 'Луганская Народная Республика', city: 'Луганск', restriction: 'full', prices: { ai92: 66.10, ai95: 72.30, dt: 83.40 } },
};