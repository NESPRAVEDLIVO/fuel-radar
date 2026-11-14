// src/components/map/stationIcons.ts
import { escapeHtml } from '@/lib/security';

const BRAND_FILE_MAP: Record<string, string> = {
  газпром: 'gazprom',
  лукойл: 'lukoil',
  роснефть: 'rosneft',
  татнефть: 'tatneft',
  башнефть: 'bashneft',
  teboil: 'teboil',
};

export function getBrandIconSvg(brand: string, isAvailable: boolean): string {
  const norm = brand.toLowerCase();
  let fileName = '';

  for (const [key, val] of Object.entries(BRAND_FILE_MAP)) {
    if (norm.includes(key)) {
      fileName = val;
      break;
    }
  }

  // Если есть PNG-логотип — выводим его в круглом бейдже 36px с белым фоном
  if (fileName) {
    const safeBrand = escapeHtml(brand);
    return `
      <div style="width: 36px; height: 36px; border-radius: 9999px; background: #ffffff; border: 1.5px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
        <img src="/brands/${fileName}.png" alt="${safeBrand}" style="width: 100%; height: 100%; object-fit: contain;" />
      </div>
    `;
  }

  if (!isAvailable) {
    return `
      <div style="width: 36px; height: 36px; border-radius: 9999px; background: #262c36; border: 1.5px solid #475569; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 22h12"></path>
          <path d="M4 9h10"></path>
          <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path>
        </svg>
      </div>
    `;
  }

  return `
    <div style="width: 36px; height: 36px; border-radius: 9999px; background: #0078d2; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0, 120, 210, 0.6);">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="#ffffff">
        <path d="M12 2L4 12l8 10 8-10z" />
      </svg>
    </div>
  `;
}