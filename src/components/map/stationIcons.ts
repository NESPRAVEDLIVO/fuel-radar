// src/components/map/stationIcons.ts

export function getBrandIconSvg(brand: string, isAvailable: boolean): string {
  const norm = brand.toLowerCase();

  // Если топлива нет — нейтральный темный кругляш
  if (!isAvailable) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #262c36; border: 1.5px solid #475569; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 22h12"></path>
          <path d="M4 9h10"></path>
          <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path>
        </svg>
      </div>
    `;
  }

  // 1. Газпромнефть — ярко-синий круг с белым пламенем G (как на фото Т-Банка)
  if (norm.includes('газпром')) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #0078d2; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0, 120, 210, 0.6);">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path d="M12 3C8.5 7.5 7 10.5 7 13.5C7 16.5 9.2 19 12 19C14.8 19 17 16.5 17 13.5C17 11.5 15.5 8.5 12 3Z" fill="#ffffff" />
          <path d="M12 10C10.5 12 10 13.5 10 15C10 16.1 10.9 17 12 17C13.1 17 14 16.1 14 15C14 14 13 12 12 10Z" fill="#0078d2" />
        </svg>
      </div>
    `;
  }

  // 2. Лукойл — красный круг с каплей
  if (norm.includes('лукойл') || norm.includes('lukoil')) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #ee1c25; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(238, 28, 37, 0.6);">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      </div>
    `;
  }

  // 3. Роснефть / Varta — желтый круг с черной эмблемой (как на фото Т-Банка)
  if (norm.includes('роснефть') || norm.includes('varta')) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #ffd000; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(255, 208, 0, 0.5);">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="#18181b">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2v2.8m0 14.4v2.8M2 12h2.8m14.4 0h2.8M4.93 4.93l2 2m10.14 10.14l2 2M4.93 19.07l2-2m10.14-10.14l2-2" stroke="#18181b" stroke-width="2.2" stroke-linecap="round" />
        </svg>
      </div>
    `;
  }

  // 4. Татнефть — бело-зеленый круг
  if (norm.includes('татнефть')) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #ffffff; border: 1.5px solid #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(5, 150, 105, 0.4);">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="#059669">
          <path d="M12 2L4 12l8 10 8-10z" />
        </svg>
      </div>
    `;
  }

  // 5. Башнефть — насыщенный изумрудный
  if (norm.includes('башнефть')) {
    return `
      <div style="width: 28px; height: 28px; border-radius: 9999px; background: #00985f; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0, 152, 95, 0.5);">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
          <circle cx="12" cy="12" r="4" />
        </svg>
      </div>
    `;
  }

  // 6. Teboil / Прочие сети
  return `
    <div style="width: 28px; height: 28px; border-radius: 9999px; background: #0284c7; border: 1.5px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(2, 132, 199, 0.5);">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 22h12"></path>
        <path d="M4 9h10"></path>
        <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path>
        <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path>
      </svg>
    </div>
  `;
}