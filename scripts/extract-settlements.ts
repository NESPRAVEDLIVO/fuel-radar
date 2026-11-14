import fs from 'fs';
import path from 'path';

const REGION_NAME_KEYWORDS: Record<string, string[]> = {
  'RU-AD': ['Адыгея'],
  'RU-BA': ['Башкортостан', 'Башкирия'],
  'RU-BU': ['Бурятия'],
  'RU-AL': ['Алтай'], // важно отличать от Алтайский край
  'RU-DA': ['Дагестан'],
  'RU-IN': ['Ингушетия'],
  'RU-KB': ['Кабардино-Балкар'],
  'RU-KL': ['Калмыкия'],
  'RU-KC': ['Карачаево-Черкес'],
  'RU-KR': ['Карелия'],
};

async function run() {
  console.log('Загрузка settlements.csv...');
  const res = await fetch('https://raw.githubusercontent.com/NickyX3/russia_settlements/master/settlements.csv');
  if (!res.ok) throw new Error('HTTP ' + res.status);
  
  const text = await res.text();
  const lines = text.split('\n');
  console.log(`Всего строк в базе: ${lines.length}`);

  const results: Record<string, { name: string; type: string; pop: number; lat: number; lon: number }[]> = {};
  for (const k of Object.keys(REGION_NAME_KEYWORDS)) {
    results[k] = [];
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const parts = line.split(';').map(p => p.replace(/^"|"$/g, ''));
    if (parts.length < 12) continue;

    const regionStr = parts[1] || '';
    const name = (parts[3] || '').trim();
    const type = (parts[4] || '').trim();
    const pop = parseInt(parts[5]) || 0;
    const lat = parseFloat(parts[9]);
    const lon = parseFloat(parts[10]);

    if (!name || isNaN(lat) || isNaN(lon)) continue;

    for (const [code, kwList] of Object.entries(REGION_NAME_KEYWORDS)) {
      if (code === 'RU-AL') {
        // Республика Алтай (не Алтайский край!)
        if (regionStr.includes('Республика Алтай') || (regionStr.includes('Алтай') && !regionStr.includes('край'))) {
          if (pop >= 500 || type === 'пгт' || type === 'с' || type === 'поселок') {
            results[code].push({ name, type, pop, lat, lon });
          }
        }
      } else {
        const matches = kwList.some(kw => regionStr.includes(kw));
        if (matches) {
          if (pop >= 800 || type === 'пгт' || type === 'рп' || type === 'ст-ца') {
            results[code].push({ name, type, pop, lat, lon });
          }
        }
      }
    }
  }

  const validTypes = new Set(['пгт', 'рп', 'ст-ца', 'с', 'п', 'аул', 'кп', 'д', 'г']);
  const citiesJson = JSON.parse(fs.readFileSync('src/data/citiesData.json', 'utf8'));

  const candidateMap: Record<string, { name: string; type: string; pop: number; lat: number; lon: number }[]> = {};

  for (const [code, list] of Object.entries(results)) {
    const existingCityNames = new Set((citiesJson[code] || []).map((c: any) => c.name.toLowerCase().trim().replace(/ё/g, 'е')));
    const map = new Map<string, typeof list[0]>();

    for (const item of list) {
      if (!validTypes.has(item.type.toLowerCase())) continue;
      const norm = item.name.toLowerCase().trim().replace(/ё/g, 'е');
      if (existingCityNames.has(norm)) continue;
      if (norm.includes('район') || norm.includes('округ') || norm.includes('поселение')) continue;

      const existing = map.get(norm);
      if (!existing || item.pop > existing.pop) {
        map.set(norm, item);
      }
    }
    const filtered = Array.from(map.values()).sort((a, b) => b.pop - a.pop);
    candidateMap[code] = filtered;
    const top5Str = filtered.slice(0, 5).map(x => `${x.name} (${x.type}, ${x.pop})`).join(', ');
    console.log('[%s] Кандидатов новых населённых пунктов (ПГТ/станицы/сёла): %d. Топ-5: %s', code, filtered.length, top5Str);
  }

  fs.writeFileSync('src/data/settlement-candidates-01-10.json', JSON.stringify(candidateMap, null, 2), 'utf8');
  console.log('Сохранено в src/data/settlement-candidates-01-10.json');
}

run().catch(console.error);
