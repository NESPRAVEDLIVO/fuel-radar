'use client';

import React, { useState } from 'react';
import { getBrandIconSvg } from '@/components/map/stationIcons';

interface BrandAvatarProps {
  brand: string;
  size?: number;
}

// Соответствие названий сетей именам PNG файлов в public/brands/
const BRAND_FILE_MAP: Record<string, string> = {
  газпром: 'gazprom',
  лукойл: 'lukoil',
  роснефть: 'rosneft',
  татнефть: 'tatneft',
  башнефть: 'bashneft',
  teboil: 'teboil',
};

export const BrandAvatar: React.FC<BrandAvatarProps> = ({ brand, size = 48 }) => {
  const [imgError, setImgError] = useState(false);

  const norm = brand.toLowerCase();
  let fileName = '';
  for (const [key, val] of Object.entries(BRAND_FILE_MAP)) {
    if (norm.includes(key)) {
      fileName = val;
      break;
    }
  }

  // Если файл загружен в public/brands/gazprom.png — используем его
  // Если файла нет или ошибка загрузки — плавно отображаем фирменный векторный круг
  if (fileName && !imgError) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '9999px',
          overflow: 'hidden',
          flexShrink: 0,
          backgroundColor: '#1a222d',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
        }}
      >
        <img
          src={`/brands/${fileName}.png`}
          alt={brand}
          width={size}
          height={size}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // Векторный фоллбек из stationIcons
  const svgHtml = getBrandIconSvg(brand, true);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '9999px',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export default BrandAvatar;