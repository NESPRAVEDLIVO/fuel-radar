// src/components/ui/BrandAvatar.tsx
'use client';

import React, { useState } from 'react';
import { getBrandIconSvg } from '@/components/map/stationIcons';

interface BrandAvatarProps {
  brand: string;
  size?: number;
}

const BRAND_FILE_MAP: Record<string, string> = {
  газпром: 'gazprom',
  лукойл: 'lukoil',
  роснефть: 'rosneft',
  татнефть: 'tatneft',
  башнефть: 'bashneft',
  teboil: 'teboil',
};

// Базовый размер увеличен в 2.5 раза (до 68px)
export const BrandAvatar: React.FC<BrandAvatarProps> = ({ brand, size = 68 }) => {
  const [imgError, setImgError] = useState(false);

  const norm = brand.toLowerCase();
  let fileName = '';
  for (const [key, val] of Object.entries(BRAND_FILE_MAP)) {
    if (norm.includes(key)) {
      fileName = val;
      break;
    }
  }

  // Если файл загружен в public/brands/
  if (fileName && !imgError) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '9999px',
          overflow: 'hidden',
          flexShrink: 0,
          backgroundColor: '#ffffff',
          border: '1.5px solid rgba(255, 255, 255, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '6px',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.5)',
        }}
      >
        <img
          src={`/brands/${fileName}.png`}
          alt={brand}
          width={size}
          height={size}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // Векторный фоллбек с увеличенным масштабом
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
        transform: `scale(${size / 28})`,
        transformOrigin: 'center center',
      }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export default BrandAvatar;