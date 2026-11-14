//Парсит свежие цены на бензин и обновляет файл latest-omt.json
// scripts/fetch-omt.ts
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { getRegionCodeByName } from '../src/data/regionNameMap';

interface LatestOmtData {
  date: string;
  fetchedAt: string;
  totalRegions: number;
  regions: Record<
    string,
    {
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
  >;
}

const WIDGET_URL = 'https://api.omt-consult.ru/widget/index';

function cleanPrice(raw: string): number {
  if (!raw) return 0;
  const str = raw
    .replace(/\u00a0/g, '')
    .replace(/&nbsp;/g, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
  const val = parseFloat(str);
  return isNaN(val) ? 0 : Number(val.toFixed(2));
}

function cleanNullablePrice(raw: string): number | null {
  if (!raw) return null;
  const str = raw
    .replace(/\u00a0/g, '')
    .replace(/&nbsp;/g, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (!str || str === '-' || str === '—') return null;
  const val = parseFloat(str);
  return isNaN(val) || val <= 0 ? null : Number(val.toFixed(2));
}

async function run() {
  console.log(`[1/4] Запрос HTML-виджета: ${WIDGET_URL}...`);

  const response = await fetch(WIDGET_URL, {
    method: 'GET',
    headers: {
      Accept: 'text/html, */*',
      'Accept-Language': 'ru,en;q=0.9',
      Connection: 'keep-alive',
      Origin: 'https://benzup.ru',
      Referer: 'https://benzup.ru/',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
    },
  });

  if (!response.ok) {
    throw new Error(`Ошибка запроса: HTTP ${response.status} ${response.statusText}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  console.log('[2/4] Извлечение даты и таблицы...');

  // Извлечение даты из h2: "Региональные индексы розничных цен на АЗС на 24.09.2026"
  const headingText = $('h2').text();
  const dateMatch = headingText.match(/(\d{2}\.\d{2}\.\d{4})/);
  const releaseDate = dateMatch ? dateMatch[1] : new Date().toLocaleDateString('ru-RU');

  const regionsMap: LatestOmtData['regions'] = {};
  let matchedCount = 0;
  const unmappedList: string[] = [];

  // Парсинг строк таблицы
  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    if (cells.length < 5) return;

    // Структура ячеек: [0] ID, [1] Регион, [2] АИ-92, [3] АИ-95, [4] ДТ, [5] СУГ, [6] КПГ
    const rawName = $(cells[1]).text().trim();
    if (!rawName || rawName.toLowerCase() === 'регион') return;

    const p92 = cleanPrice($(cells[2]).text());
    const p95 = cleanPrice($(cells[3]).text());
    const pDt = cleanPrice($(cells[4]).text());
    const pSug = cells.length > 5 ? cleanNullablePrice($(cells[5]).text()) : null;
    const pKpg = cells.length > 6 ? cleanNullablePrice($(cells[6]).text()) : null;
    const p100 = p95 > 0 ? Number((p95 * 1.18).toFixed(2)) : 0;

    const svgCode = getRegionCodeByName(rawName);

    if (svgCode) {
      regionsMap[svgCode] = {
        name: rawName,
        prices: {
          ai92: p92,
          ai95: p95,
          ai100: p100,
          dt: pDt,
          sug: pSug,
          kpg: pKpg,
        },
      };
      matchedCount++;
    } else {
      unmappedList.push(rawName);
    }
  });

  console.log(`[3/4] Успешно обработано субъектов РФ: ${matchedCount}`);
  if (unmappedList.length > 0) {
    console.warn('Не сопоставлены в словаре:', unmappedList);
  }

  const result: LatestOmtData = {
    date: releaseDate,
    fetchedAt: new Date().toISOString(),
    totalRegions: matchedCount,
    regions: regionsMap,
  };

  const outputDir = path.resolve(process.cwd(), 'src/data');
  const outputPath = path.join(outputDir, 'latest-omt.json');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');
  console.log(`[4/4] Готово! Записано в: ${outputPath}`);
  console.log(`Дата среза индексов: ${releaseDate}`);
}

run().catch((err) => {
  console.error('Ошибка:', err);
  process.exit(1);
});