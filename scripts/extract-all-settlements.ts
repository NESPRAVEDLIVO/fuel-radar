import fs from 'fs';
import path from 'path';
import { BENZUP_TO_SVG_CODE } from '../src/data/regionNameMap';

interface SettlementRecord {
  name: string;
  type: string;
  pop: number;
  lat: number;
  lon: number;
  regionId: string;
}

const NORM_SUBJECT_CUSTOM: Record<string, string> = {
  'республика адыгея (адыгея)': 'RU-AD',
  'республика татарстан (татарстан)': 'RU-TA',
  'чувашская республика - чувашия': 'RU-CU',
  'чувашская республика': 'RU-CU',
  'чувашия': 'RU-CU',
  'удмуртская республика': 'RU-UD',
  'удмуртия': 'RU-UD',
  'республика башкортостан': 'RU-BA',
  'башкортостан': 'RU-BA',
  'башкирия': 'RU-BA',
  'ханты-мансийский автономный округ - югра': 'RU-KHM',
  'ханты-мансийский ао - югра': 'RU-KHM',
  'ханты-мансийский ао': 'RU-KHM',
  'хмао': 'RU-KHM',
  'ямало-ненецкий ао': 'RU-YAN',
  'ямало-ненецкий автономный округ': 'RU-YAN',
  'ненецкий ао': 'RU-NEN',
  'ненецкий автономный округ': 'RU-NEN',
  'чукотский ао': 'RU-CHU',
  'чукотский автономный округ': 'RU-CHU',
  'еврейская ао': 'RU-YEV',
  'еврейская автономная область': 'RU-YEV',
  'республика саха (якутия)': 'RU-SA',
  'саха (якутия)': 'RU-SA',
  'якутия': 'RU-SA',
  'северная осетия - алания': 'RU-SE',
  'республика северная осетия-алания': 'RU-SE',
  'республика алтай': 'RU-AL',
  'алтайский край': 'RU-ALT',
  'краснодарский край': 'RU-KDA',
  'красноярский край': 'RU-KYA',
  'приморский край': 'RU-PRI',
  'ставропольский край': 'RU-STA',
  'хабаровский край': 'RU-KHA',
  'пермский край': 'RU-PER',
  'забайкальский край': 'RU-ZAB',
  'камчатский край': 'RU-KAM',
  'москва': 'RU-MOW',
  'санкт-петербург': 'RU-SPE',
  'севастополь': 'RU-SEV',
};

function getRegionCode(rawSubject: string): string | null {
  const norm = (rawSubject || '').toLowerCase().trim().replace(/ё/g, 'е');
  if (NORM_SUBJECT_CUSTOM[norm]) return NORM_SUBJECT_CUSTOM[norm];
  if (BENZUP_TO_SVG_CODE[norm]) return BENZUP_TO_SVG_CODE[norm];

  for (const [k, v] of Object.entries(NORM_SUBJECT_CUSTOM)) {
    if (norm.includes(k) || k.includes(norm)) return v;
  }
  for (const [k, v] of Object.entries(BENZUP_TO_SVG_CODE)) {
    if (norm.includes(k) || k.includes(norm)) return v;
  }
  return null;
}

async function run() {
  console.log('Загрузка settlements.csv...');
  const res = await fetch('https://raw.githubusercontent.com/NickyX3/russia_settlements/master/settlements.csv');
  if (!res.ok) throw new Error('HTTP ' + res.status);

  const text = await res.text();
  const lines = text.split('\n');
  console.log(`Всего строк в базе: ${lines.length}`);

  const citiesJson = JSON.parse(fs.readFileSync('src/data/citiesData.json', 'utf8'));
  const validTypes = new Set(['пгт', 'рп', 'ст-ца', 'с', 'п', 'аул', 'кп', 'д', 'г', 'слобода']);

  const grouped: Record<string, Map<string, SettlementRecord>> = {};
  let unmapped = 0;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const parts = line.split(';').map((p) => p.replace(/^"|"$/g, ''));
    if (parts.length < 12) continue;

    const rawRegion = parts[1] || '';
    const name = (parts[3] || '').trim();
    const type = (parts[4] || '').trim();
    const pop = parseInt(parts[5]) || 0;
    const lat = parseFloat(parts[9]);
    const lon = parseFloat(parts[10]);

    if (!name || isNaN(lat) || isNaN(lon)) continue;
    if (!validTypes.has(type.toLowerCase())) continue;

    const regionCode = getRegionCode(rawRegion);
    if (!regionCode) {
      unmapped++;
      continue;
    }

    const normName = name.toLowerCase().trim().replace(/ё/g, 'е');
    if (normName.includes('район') || normName.includes('округ') || normName.includes('поселение')) continue;

    // Проверяем существующие города в citiesData.json
    const existingInRegion = (citiesJson[regionCode] || []).some(
      (c: any) => c.name.toLowerCase().trim().replace(/ё/g, 'е') === normName
    );
    if (existingInRegion) continue;

    // Фильтр по значимости: население от 1000 или статус пгт/ст-ца/рп
    const isSpecialType = ['пгт', 'рп', 'ст-ца', 'кп'].includes(type.toLowerCase());
    const minPop = isSpecialType ? 500 : 1200;
    if (pop < minPop && !isSpecialType) continue;

    if (!grouped[regionCode]) {
      grouped[regionCode] = new Map();
    }

    const existing = grouped[regionCode].get(normName);
    if (!existing || pop > existing.pop) {
      grouped[regionCode].set(normName, {
        name,
        type,
        pop,
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        regionId: regionCode,
      });
    }
  }

  const out: Record<string, SettlementRecord[]> = {};
  let totalCandidates = 0;

  for (const [reg, map] of Object.entries(grouped)) {
    const list = Array.from(map.values()).sort((a, b) => b.pop - a.pop);
    out[reg] = list;
    totalCandidates += list.length;
  }

  fs.writeFileSync('src/data/settlement-candidates-all.json', JSON.stringify(out, null, 2), 'utf8');
  console.log(`Успешно обработано: ${Object.keys(out).length} регионов.`);
  console.log(`Всего уникальных кандидатов посёлков/станиц: ${totalCandidates}`);
  console.log('Сохранено в src/data/settlement-candidates-all.json');
}

run().catch(console.error);
