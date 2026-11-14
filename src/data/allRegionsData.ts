// src/data/allRegionsData.ts
import latestOmt from './latest-omt.json';

export interface RegionPriceInfo {
  id: string;
  name: string;
  prices: {
    ai92: number;
    ai95: number;
    ai100?: number;
    dt: number;
    sug?: number | null;
    kpg?: number | null;
  };
}

// Дата среза индексов из парсера
export const OMT_DATE: string = latestOmt.date || '24.09.2026';

// 1. Официальный справочник всех 89 субъектов РФ
export const BASE_REGIONS: Record<string, string> = {
  // Республики (24)
  'RU-AD': 'Республика Адыгея',
  'RU-AL': 'Республика Алтай',
  'RU-BA': 'Республика Башкортостан',
  'RU-BU': 'Республика Бурятия',
  'RU-DA': 'Республика Дагестан',
  'RU-IN': 'Республика Ингушетия',
  'RU-KB': 'Кабардино-Балкарская Республика',
  'RU-KL': 'Республика Калмыкия',
  'RU-KC': 'Карачаево-Черкесская Республика',
  'RU-KR': 'Республика Карелия',
  'RU-KO': 'Республика Коми',
  'RU-CR': 'Республика Крым',
  'RU-ME': 'Республика Марий Эл',
  'RU-MO': 'Республика Мордовия',
  'RU-SA': 'Республика Саха (Якутия)',
  'RU-SE': 'Республика Северная Осетия-Алания',
  'RU-TA': 'Республика Татарстан',
  'RU-TY': 'Республика Тыва',
  'RU-UD': 'Удмуртская Республика',
  'RU-KK': 'Республика Хакасия',
  'RU-CE': 'Чеченская Республика',
  'RU-CU': 'Чувашская Республика',
  'RU-DNR': 'Донецкая Народная Республика',
  'RU-LNR': 'Луганская Народная Республика',

  // Края (9)
  'RU-ALT': 'Алтайский край',
  'RU-ZAB': 'Забайкальский край',
  'RU-KAM': 'Камчатский край',
  'RU-KDA': 'Краснодарский край',
  'RU-KYA': 'Красноярский край',
  'RU-PER': 'Пермский край',
  'RU-PRI': 'Приморский край',
  'RU-STA': 'Ставропольский край',
  'RU-KHA': 'Хабаровский край',

  // Области (48)
  'RU-AMU': 'Амурская область',
  'RU-ARK': 'Архангельская область',
  'RU-AST': 'Астраханская область',
  'RU-BEL': 'Белгородская область',
  'RU-BRY': 'Брянская область',
  'RU-VLA': 'Владимирская область',
  'RU-VGG': 'Волгоградская область',
  'RU-VLG': 'Вологодская область',
  'RU-VOR': 'Воронежская область',
  'RU-ZAP': 'Запорожская область',
  'RU-IVA': 'Ивановская область',
  'RU-IRK': 'Иркутская область',
  'RU-KGD': 'Калининградская область',
  'RU-KLU': 'Калужская область',
  'RU-KEM': 'Кемеровская область',
  'RU-KIR': 'Кировская область',
  'RU-KOS': 'Костромская область',
  'RU-KGN': 'Курганская область',
  'RU-KRS': 'Курская область',
  'RU-LEN': 'Ленинградская область',
  'RU-LIP': 'Липецкая область',
  'RU-MAG': 'Магаданская область',
  'RU-MOS': 'Московская область',
  'RU-MUR': 'Мурманская область',
  'RU-NIZ': 'Нижегородская область',
  'RU-NGR': 'Новгородская область',
  'RU-NVS': 'Новосибирская область',
  'RU-OMS': 'Омская область',
  'RU-ORE': 'Оренбургская область',
  'RU-ORL': 'Орловская область',
  'RU-PNZ': 'Пензенская область',
  'RU-PSK': 'Псковская область',
  'RU-ROS': 'Ростовская область',
  'RU-RYA': 'Рязанская область',
  'RU-SAM': 'Самарская область',
  'RU-SAR': 'Саратовская область',
  'RU-SAK': 'Сахалинская область',
  'RU-SVE': 'Свердловская область',
  'RU-SMO': 'Смоленская область',
  'RU-TAM': 'Тамбовская область',
  'RU-TVE': 'Тверская область',
  'RU-TOM': 'Томская область',
  'RU-TUL': 'Тульская область',
  'RU-TYU': 'Тюменская область',
  'RU-ULY': 'Ульяновская область',
  'RU-KHE': 'Херсонская область',
  'RU-CHE': 'Челябинская область',
  'RU-YAR': 'Ярославская область',

  // Города федерального значения (3)
  'RU-MOW': 'Москва',
  'RU-SPE': 'Санкт-Петербург',
  'RU-SEV': 'г. Севастополь',

  // Автономная область и округа (5)
  'RU-YEV': 'Еврейская автономная область',
  'RU-NEN': 'Ненецкий автономный округ',
  'RU-KHM': 'Ханты-Мансийский автономный округ',
  'RU-CHU': 'Чукотский автономный округ',
  'RU-YAN': 'Ямало-Ненецкий автономный округ',
};

// 2. Синонимы и технические коды для SVG-карт
export const SVG_CODE_MAP: Record<string, string> = {
  // Херсонская область (все возможные коды и написания)
  'RU-KHE': 'RU-KHE', 'RUKHE': 'RU-KHE', 'RU_KHE': 'RU-KHE', 'KHE': 'RU-KHE',
  'RU-HRS': 'RU-KHE', 'RU_HRS': 'RU-KHE', 'HRS': 'RU-KHE',
  'RU-HER': 'RU-KHE', 'RU_HER': 'RU-KHE', 'HER': 'RU-KHE',
  'RU-KHS': 'RU-KHE', 'RU_KHS': 'RU-KHE', 'KHS': 'RU-KHE',
  'RU-KHO': 'RU-KHE', 'RU_KHO': 'RU-KHE', 'KHO': 'RU-KHE',
  'UA-65': 'RU-KHE', 'UA65': 'RU-KHE', 'UA_65': 'RU-KHE', 'UA.65': 'RU-KHE', '65': 'RU-KHE',
  'UA-KS': 'RU-KHE', 'UAKS': 'RU-KHE', 'UA_KS': 'RU-KHE', 'UA.KS': 'RU-KHE', 'KS': 'RU-KHE',
  'UA-KH': 'RU-KHE', 'UAKH': 'RU-KHE', 'UA_KH': 'RU-KHE', 'UA.KH': 'RU-KHE', 'KH': 'RU-KHE',
  'UA-HE': 'RU-KHE', 'UAHE': 'RU-KHE', 'UA_HE': 'RU-KHE', 'UA.HE': 'RU-KHE', 'HE': 'RU-KHE',
  'RU-84': 'RU-KHE', 'RU84': 'RU-KHE', '84': 'RU-KHE',
  'KHERSON': 'RU-KHE', 'HERSON': 'RU-KHE',
  'KHERSON_OBLAST': 'RU-KHE', 'HERSON_OBLAST': 'RU-KHE',
  'KHERSONSKA': 'RU-KHE', 'HERSONSKA': 'RU-KHE',
  'KHERSONSKAYA': 'RU-KHE', 'HERSONSKAYA': 'RU-KHE',

  // Запорожская область
  'RU-ZAP': 'RU-ZAP', 'RUZAP': 'RU-ZAP', 'RU_ZAP': 'RU-ZAP', 'ZAP': 'RU-ZAP',
  'RU-ZO': 'RU-ZAP', 'RU_ZO': 'RU-ZAP', 'ZO': 'RU-ZAP',
  'RU-ZP': 'RU-ZAP', 'RU_ZP': 'RU-ZAP', 'ZP': 'RU-ZAP',
  'UA-23': 'RU-ZAP', 'UA23': 'RU-ZAP', 'UA_23': 'RU-ZAP', 'UA.23': 'RU-ZAP', '23': 'RU-ZAP',
  'UA-ZP': 'RU-ZAP', 'UAZP': 'RU-ZAP', 'UA_ZP': 'RU-ZAP', 'UA.ZP': 'RU-ZAP',
  'RU-85': 'RU-ZAP', 'RU85': 'RU-ZAP', '85': 'RU-ZAP',
  'ZAPORIZHIA': 'RU-ZAP', 'ZAPORIZHZHYA': 'RU-ZAP', 'ZAPOROZHYE': 'RU-ZAP',

  // Донецкая Народная Республика
  'RU-DNR': 'RU-DNR', 'RUDNR': 'RU-DNR', 'RU_DNR': 'RU-DNR', 'DNR': 'RU-DNR',
  'RU-DPR': 'RU-DNR', 'RUDPR': 'RU-DNR', 'RU_DPR': 'RU-DNR', 'DPR': 'RU-DNR',
  'RU-DON': 'RU-DNR', 'RUDON': 'RU-DNR', 'RU_DON': 'RU-DNR', 'DON': 'RU-DNR',
  'RU-DN': 'RU-DNR', 'RU_DN': 'RU-DNR', 'DN': 'RU-DNR',
  'UA-14': 'RU-DNR', 'UA14': 'RU-DNR', 'UA_14': 'RU-DNR', 'UA.14': 'RU-DNR', '14': 'RU-DNR',
  'UA-DO': 'RU-DNR', 'UADO': 'RU-DNR', 'UA_DO': 'RU-DNR', 'UA.DO': 'RU-DNR',
  'RU-80': 'RU-DNR', 'RU80': 'RU-DNR', '80': 'RU-DNR',
  'DONETSK': 'RU-DNR', 'DONETSKAYA': 'RU-DNR',

  // Луганская Народная Республика
  'RU-LNR': 'RU-LNR', 'RULNR': 'RU-LNR', 'RU_LNR': 'RU-LNR', 'LNR': 'RU-LNR',
  'RU-LPR': 'RU-LNR', 'RULPR': 'RU-LNR', 'RU_LPR': 'RU-LNR', 'LPR': 'RU-LNR',
  'RU-LUG': 'RU-LNR', 'RULUG': 'RU-LNR', 'RU_LUG': 'RU-LNR', 'LUG': 'RU-LNR',
  'RU-LN': 'RU-LNR', 'RU_LN': 'RU-LNR', 'LN': 'RU-LNR',
  'UA-09': 'RU-LNR', 'UA09': 'RU-LNR', 'UA_09': 'RU-LNR', 'UA.09': 'RU-LNR', '09': 'RU-LNR', '9': 'RU-LNR',
  'UA-LH': 'RU-LNR', 'UALH': 'RU-LNR', 'UA_LH': 'RU-LNR', 'UA.LH': 'RU-LNR',
  'UA-LU': 'RU-LNR', 'UALU': 'RU-LNR',
  'RU-81': 'RU-LNR', 'RU81': 'RU-LNR', '81': 'RU-LNR',
  'LUHANSK': 'RU-LNR', 'LUGANSK': 'RU-LNR',

  // Крым и Севастополь
  'RU-CR': 'RU-CR', 'RUCR': 'RU-CR', 'RU_CR': 'RU-CR', 'CR': 'RU-CR',
  'RU-KRY': 'RU-CR', 'RUKRY': 'RU-CR', 'RU_KRY': 'RU-CR', 'KRY': 'RU-CR',
  'UA-43': 'RU-CR', 'UA43': 'RU-CR', 'UA_43': 'RU-CR', 'UA.43': 'RU-CR', '43': 'RU-CR',
  'UA-KR': 'RU-CR', 'UAKR': 'RU-CR', 'UA_KR': 'RU-CR', 'UA.KR': 'RU-CR',
  'RU-82': 'RU-CR', 'RU82': 'RU-CR', '82': 'RU-CR',
  'CRIMEA': 'RU-CR', 'KRYM': 'RU-CR',

  'RU-SEV': 'RU-SEV', 'RUSEV': 'RU-SEV', 'RU_SEV': 'RU-SEV', 'SEV': 'RU-SEV',
  'UA-40': 'RU-SEV', 'UA40': 'RU-SEV', 'UA_40': 'RU-SEV', 'UA.40': 'RU-SEV', '40': 'RU-SEV',
  'UA-SC': 'RU-SEV', 'UASC': 'RU-SEV', 'UA_SC': 'RU-SEV', 'UA.SC': 'RU-SEV',
  'RU-92': 'RU-SEV', 'RU92': 'RU-SEV', '92': 'RU-SEV',
  'SEVASTOPOL': 'RU-SEV',
};

// 3. Формируем справочник цен на основе выгрузки ОМТ
interface OmtRegionEntry {
  name: string;
  prices: {
    ai92: number;
    ai95: number;
    ai100: number;
    dt: number;
    sug: number | null;
    kpg: number | null;
  };
}

export const ALL_RUSSIA_REGIONS: Record<string, RegionPriceInfo> = Object.entries(BASE_REGIONS).reduce(
  (acc, [id, defaultName]) => {
    const omtItem = (latestOmt.regions as Record<string, OmtRegionEntry>)?.[id];
    acc[id] = {
      id,
      name: omtItem?.name || defaultName,
      prices: {
        ai92: omtItem?.prices?.ai92 || 0,
        ai95: omtItem?.prices?.ai95 || 0,
        ai100: omtItem?.prices?.ai100 || 0,
        dt: omtItem?.prices?.dt || 0,
        sug: omtItem?.prices?.sug !== undefined ? omtItem.prices.sug : null,
        kpg: omtItem?.prices?.kpg !== undefined ? omtItem.prices.kpg : null,
      },
    };
    return acc;
  },
  {} as Record<string, RegionPriceInfo>
);

// 89 официальных субъектов РФ без дубликатов и технических SVG-алиасов
export const OFFICIAL_REGIONS_LIST: RegionPriceInfo[] = Object.keys(BASE_REGIONS).map(
  (id) => ALL_RUSSIA_REGIONS[id]
);

// Дублируем алиасы для мгновенного доступа к SVG-путям
Object.entries(SVG_CODE_MAP).forEach(([alias, targetId]) => {
  if (ALL_RUSSIA_REGIONS[targetId] && !ALL_RUSSIA_REGIONS[alias]) {
    ALL_RUSSIA_REGIONS[alias] = ALL_RUSSIA_REGIONS[targetId];
  }
});

// 4. Универсальная функция сопоставления контура SVG с регионом РФ
export function getRegionInfoFromSvgPath(path: SVGPathElement): RegionPriceInfo {
  // Сбор цепочки элементов от path к корню <svg>
  const elements: Element[] = [];
  let cur: Element | null = path;
  while (cur && cur.tagName.toLowerCase() !== 'svg') {
    elements.push(cur);
    cur = cur.parentElement;
  }

  // Сбор всех возможных текстовых и идентификационных атрибутов
  const allAttributes: string[] = [];

  for (const el of elements) {
    const attrs = [
      el.getAttribute('id'),
      el.getAttribute('data-code'),
      el.getAttribute('data-id'),
      el.getAttribute('code'),
      el.getAttribute('class'),
      el.getAttribute('name'),
      el.getAttribute('data-name'),
      el.getAttribute('title'),
      el.getAttribute('data-title'),
      el.getAttribute('aria-label'),
      el.getAttribute('inkscape:label'),
      el.getAttribute('label'),
      el.querySelector('title')?.textContent,
    ];

    attrs.forEach((val) => {
      if (val && val.trim()) {
        allAttributes.push(val.trim());
      }
    });
  }

  const fullText = allAttributes.join(' ').toLowerCase();

  // Приоритетная проверка ключевых регионов по любым совпадениям в атрибутах
  let matchedCode = '';

  if (
    fullText.includes('херсон') ||
    fullText.includes('kherson') ||
    fullText.includes('herson') ||
    fullText.includes('ua-65') ||
    fullText.includes('ua65') ||
    fullText.includes('ru-khe')
  ) {
    matchedCode = 'RU-KHE';
  } else if (
    fullText.includes('запорож') ||
    fullText.includes('zaporizh') ||
    fullText.includes('zaporozh') ||
    fullText.includes('ua-23') ||
    fullText.includes('ua23') ||
    fullText.includes('ru-zap')
  ) {
    matchedCode = 'RU-ZAP';
  } else if (
    fullText.includes('донецк') ||
    fullText.includes('днр') ||
    fullText.includes('donetsk') ||
    fullText.includes('ua-14') ||
    fullText.includes('ru-dnr')
  ) {
    matchedCode = 'RU-DNR';
  } else if (
    fullText.includes('луганск') ||
    fullText.includes('лнр') ||
    fullText.includes('luhansk') ||
    fullText.includes('lugansk') ||
    fullText.includes('ua-09') ||
    fullText.includes('ru-lnr')
  ) {
    matchedCode = 'RU-LNR';
  } else if (fullText.includes('севастопол') || fullText.includes('sevastopol')) {
    matchedCode = 'RU-SEV';
  } else if (fullText.includes('крым') || fullText.includes('crimea')) {
    matchedCode = 'RU-CR';
  }

  // Если специфичный поиск не сработал — проверяем коды из словаря
  if (!matchedCode) {
    for (const attr of allAttributes) {
      const upper = attr.toUpperCase().trim();
      const clean = upper.replace(/^(PATH|REGION|SVG|JQVMAP\d*)[_-]?/i, '').replace(/_/g, '-').trim();

      if (SVG_CODE_MAP[upper]) { matchedCode = SVG_CODE_MAP[upper]; break; }
      if (SVG_CODE_MAP[clean]) { matchedCode = SVG_CODE_MAP[clean]; break; }
      if (BASE_REGIONS[upper]) { matchedCode = upper; break; }
      if (BASE_REGIONS[clean]) { matchedCode = clean; break; }
    }
  }

  // Проверка по вхождению названий остальных субъектов
  if (!matchedCode) {
    for (const [code, name] of Object.entries(BASE_REGIONS)) {
      const cleanName = name
        .toLowerCase()
        .replace(/(республика|область|край|автономный округ|автономная|г\.)/g, '')
        .trim();

      if (cleanName.length > 3 && fullText.includes(cleanName)) {
        matchedCode = code;
        break;
      }
    }
  }

  const canonicalCode = SVG_CODE_MAP[matchedCode] || matchedCode || 'RU-UNKNOWN';
  const officialName = BASE_REGIONS[canonicalCode] || 'Субъект РФ';
  const dataItem = ALL_RUSSIA_REGIONS[canonicalCode];

  return {
    id: canonicalCode,
    name: officialName,
    prices: {
      ai92: dataItem?.prices?.ai92 || 0,
      ai95: dataItem?.prices?.ai95 || 0,
      ai100: dataItem?.prices?.ai100 || 0,
      dt: dataItem?.prices?.dt || 0,
      sug: dataItem?.prices?.sug ?? null,
      kpg: dataItem?.prices?.kpg ?? null,
    },
  };
}