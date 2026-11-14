// src/lib/security.ts

/**
 * Экранирование спецсимволов HTML для предотвращения XSS-инъекций в DOM/Leaflet-разметку.
 */
export function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Строгая валидация регионального кода формата ISO 3166-2:RU (например: RU-MOW, RU-SPE, RU-TA).
 * Защищает от Path Traversal при обращении к файловой системе.
 */
export function isValidRegionId(regionId: string | null | undefined): boolean {
  if (!regionId || typeof regionId !== 'string') return false;
  return /^RU-[A-Z0-9]{2,5}$/.test(regionId.trim().toUpperCase());
}

/**
 * Безопасная очистка наименования города от потенциально опасных символов файловой системы.
 */
export function sanitizeCity(city: string | null | undefined): string {
  if (!city || typeof city !== 'string') return '';
  return city
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .slice(0, 100);
}

/**
 * Простой in-memory Rate Limiter для ограничения частоты запросов к API.
 * Ограничивает количество обращений с одного IP за заданное окно времени.
 */
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

// Периодическая очистка устаревших записей памяти каждые 5 минут
if (typeof setInterval !== 'undefined') {
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of rateLimitMap.entries()) {
      if (now > record.resetAt) {
        rateLimitMap.delete(ip);
      }
    }
  }, 5 * 60 * 1000);
  if (cleanup.unref) cleanup.unref();
}

export function checkRateLimit(
  ip: string,
  limit: number = 40,
  windowMs: number = 60 * 1000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, {
      count: 1,
      resetAt: now + windowMs,
    });
    return { allowed: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: limit - record.count };
}
