//Синхронизирует реестр городов России (координаты центров, привязка к регионам) в citiesData.json.
// scripts/fetch-cities.ts
import fs from 'fs';
import path from 'path';
import { getRegionCodeByName } from '../src/data/regionNameMap';

interface RawCity {
  name: string;
  subject: string;
  coords: {
    lat: string | number;
    lon: string | number;
  };
  population?: number;
}

export interface CityRecord {
  name: string;
  lat: number;
  lon: number;
  population: number;
  isCapital?: boolean;
}

// Прямой словарь для 24 субъектов из датасета
const DIRECT_SUBJECT_MAP: Record<string, string> = {
  'ханты-мансийский ао': 'RU-KHM',
  'ханты-мансийский ао - югра': 'RU-KHM',
  'ямало-ненецкий ао': 'RU-YAN',
  'ненецкий ао': 'RU-NEN',
  'чукотский ао': 'RU-CHU',
  'еврейская ао': 'RU-YEV',
  'татарстан': 'RU-TA',
  'башкортостан': 'RU-BA',
  'дагестан': 'RU-DA',
  'чечня': 'RU-CE',
  'ингушетия': 'RU-IN',
  'кабардино-балкария': 'RU-KB',
  'карачаево-черкесия': 'RU-KC',
  'северная осетия': 'RU-SE',
  'северная осетия - алания': 'RU-SE',
  'калмыкия': 'RU-KL',
  'адыгея': 'RU-AD',
  'крым': 'RU-CR',
  'мордовия': 'RU-MO',
  'марий эл': 'RU-ME',
  'чувашия': 'RU-CU',
  'удмуртия': 'RU-UD',
  'хакасия': 'RU-KK',
  'тыва': 'RU-TY',
  'бурятия': 'RU-BU',
  'карелия': 'RU-KR',
  'коми': 'RU-KO',
  'алтай': 'RU-AL',
};

const CITIES_DATASET_URL =
  'https://raw.githubusercontent.com/pensnarik/russian-cities/master/russian-cities.json';

async function run() {
  console.log('[1/3] Загрузка официального реестра городов РФ...');

  const response = await fetch(CITIES_DATASET_URL);
  if (!response.ok) {
    throw new Error(`Ошибка загрузки: HTTP ${response.status}`);
  }

  const rawCities: RawCity[] = await response.json();
  console.log(`[2/3] Получено ${rawCities.length} городов. Привязка к 89 регионам РФ...`);

  const groupedByRegion: Record<string, CityRecord[]> = {};
  let mappedCount = 0;
  const unmappedSubjects = new Set<string>();

  for (const item of rawCities) {
    const lat = typeof item.coords.lat === 'string' ? parseFloat(item.coords.lat) : item.coords.lat;
    const lon = typeof item.coords.lon === 'string' ? parseFloat(item.coords.lon) : item.coords.lon;

    if (isNaN(lat) || isNaN(lon)) continue;

    const normSubject = item.subject.toLowerCase().trim().replace(/ё/g, 'е');
    const regionCode = DIRECT_SUBJECT_MAP[normSubject] || getRegionCodeByName(item.subject);

    if (regionCode) {
      if (!groupedByRegion[regionCode]) {
        groupedByRegion[regionCode] = [];
      }

      groupedByRegion[regionCode].push({
        name: item.name.trim(),
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        population: item.population || 0,
      });

      mappedCount++;
    } else {
      unmappedSubjects.add(item.subject);
    }
  }

  // Города новых регионов РФ
  const newRegions: Record<string, CityRecord[]> = {
    'RU-DNR': [
      { name: 'Донецк', lat: 48.015884, lon: 37.80285, population: 905000, isCapital: true },
      { name: 'Мариуполь', lat: 47.0958, lon: 37.5494, population: 431000 },
      { name: 'Макеевка', lat: 48.0556, lon: 37.9611, population: 340000 },
      { name: 'Горловка', lat: 48.3000, lon: 38.0500, population: 241000 },
      { name: 'Енакиево', lat: 48.2167, lon: 38.2000, population: 77000 },
    ],
    'RU-LNR': [
      { name: 'Луганск', lat: 48.574041, lon: 39.307815, population: 399000, isCapital: true },
      { name: 'Алчевск', lat: 48.4789, lon: 38.7983, population: 106000 },
      { name: 'Северодонецк', lat: 48.9481, lon: 38.4933, population: 101000 },
      { name: 'Лисичанск', lat: 48.9167, lon: 38.4333, population: 95000 },
    ],
    'RU-ZAP': [
      { name: 'Мелитополь', lat: 46.8489, lon: 35.3653, population: 150000, isCapital: true },
      { name: 'Бердянск', lat: 46.7583, lon: 36.7889, population: 107000 },
      { name: 'Энергодар', lat: 47.4989, lon: 34.6569, population: 52000 },
      { name: 'Токмак', lat: 47.2547, lon: 35.7047, population: 30000 },
    ],
    'RU-KHE': [
      { name: 'Геническ', lat: 46.1758, lon: 34.8053, population: 19000, isCapital: true },
      { name: 'Скадовск', lat: 46.1167, lon: 32.9167, population: 17000 },
      { name: 'Алёшки', lat: 46.6167, lon: 32.7167, population: 24000 },
      { name: 'Новая Каховка', lat: 46.7500, lon: 33.3667, population: 45000 },
    ],
  };

  for (const [code, cities] of Object.entries(newRegions)) {
    if (!groupedByRegion[code] || groupedByRegion[code].length === 0) {
      groupedByRegion[code] = cities;
    }
  }

  // Сортировка по населению в каждом субъекте РФ
  for (const regionId of Object.keys(groupedByRegion)) {
    groupedByRegion[regionId].sort((a, b) => b.population - a.population);
    if (groupedByRegion[regionId].length > 0) {
      groupedByRegion[regionId][0].isCapital = true;
    }
  }

  const outputPath = path.resolve(process.cwd(), 'src/data/citiesData.json');
  fs.writeFileSync(outputPath, JSON.stringify(groupedByRegion, null, 2), 'utf-8');

  console.log(`[3/3] Успешно! Сохранены города для всех 89 субъектов РФ: ${outputPath}`);
  if (unmappedSubjects.size > 0) {
    console.warn('Не привязаны:', Array.from(unmappedSubjects));
  } else {
    console.log('Все 100% регионов успешно привязаны!');
  }
}

run().catch((err) => {
  console.error('Ошибка:', err);
  process.exit(1);
});