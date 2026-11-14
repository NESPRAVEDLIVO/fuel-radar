//Пересчитывает точное количество заправок в городах
// scripts/sync-city-counts.ts
import fs from 'fs';
import path from 'path';

const DB_DIR = path.resolve(process.cwd(), 'src/data/stations-database');
const COUNTS_FILE = path.resolve(process.cwd(), 'src/data/cityStationCounts.ts');

export function syncCityCounts() {
  if (!fs.existsSync(DB_DIR)) {
    console.log('Папка stations-database не найдена.');
    return;
  }

  const files = fs.readdirSync(DB_DIR).filter((f) => f.endsWith('.json') && f.startsWith('RU-'));
  const dbCityCounts: Record<string, number> = {};

  for (const f of files) {
    const content = JSON.parse(fs.readFileSync(path.join(DB_DIR, f), 'utf-8'));
    if (Array.isArray(content)) {
      for (const item of content) {
        if (item.city) {
          const norm = item.city.toLowerCase().trim().replace(/ё/g, 'е');
          dbCityCounts[norm] = (dbCityCounts[norm] || 0) + 1;
        }
      }
    }
  }

  console.log(`Найдено ${Object.keys(dbCityCounts).length} уникальных городов в базе stations-database.`);

  const code = fs.readFileSync(COUNTS_FILE, 'utf-8');

  // Извлекаем существующий словарь
  const match = code.match(/export const CITY_STATION_COUNTS: Record<string, number> = \{([\s\S]*?)\};/);
  if (!match) {
    console.error('Не удалось найти CITY_STATION_COUNTS в файле');
    return;
  }

  const dictBody = match[1];
  const existingEntries: Record<string, number> = {};

  // Парсим построчно существующие записи
  dictBody.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) return;
    const m = trimmed.match(/^['"]?([^'":]+)['"]?\s*:\s*(\d+),?/);
    if (m) {
      const key = m[1].toLowerCase().trim().replace(/ё/g, 'е');
      existingEntries[key] = parseInt(m[2], 10);
    }
  });

  // Накатываем точные данные из базы поверх существующих
  for (const [city, count] of Object.entries(dbCityCounts)) {
    existingEntries[city] = count;
  }

  // Формируем чистый, отсортированный и дедуплицированный блок
  const sortedKeys = Object.keys(existingEntries).sort((a, b) => a.localeCompare(b, 'ru'));
  const formattedLines = sortedKeys.map((k) => `  '${k}': ${existingEntries[k]},`).join('\n');

  const newCode = code.replace(
    /export const CITY_STATION_COUNTS: Record<string, number> = \{[\s\S]*?\};/,
    `export const CITY_STATION_COUNTS: Record<string, number> = {\n${formattedLines}\n};`
  );

  fs.writeFileSync(COUNTS_FILE, newCode, 'utf-8');
  console.log(`src/data/cityStationCounts.ts успешно синхронизирован: ${sortedKeys.length} уникальных городов (0 дубликатов)!`);
}

if (require.main === module) {
  syncCityCounts();
}
