// src/components/ui/BrandAvatar.tsx
'use client';

import React, { useState } from 'react';
import { Fuel } from 'lucide-react';

interface BrandAvatarProps {
  brand?: string;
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

const BRAND_COLOR_MAP: Record<string, string> = {
  газпром: '#0078d2',
  сургутнефтегаз: '#005596',
  лукойл: '#ee1c25',
  роснефть: '#ffd000',
  татнефть: '#059669',
  башнефть: '#00985f',
  teboil: '#0284c7',
  октан: '#f97316',
  ннк: '#0284c7',
  atan: '#2563eb',
  ртк: '#dc2626',
  сибнефть: '#0284c7',
};

export const BrandAvatar: React.FC<BrandAvatarProps> = ({ brand = 'АЗС', size = 52 }) => {
  const [imgError, setImgError] = useState(false);

  const cleanBrand = (brand || 'АЗС').trim();
  const norm = cleanBrand.toLowerCase();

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
          minWidth: size,
          minHeight: size,
          borderRadius: '9999px',
          overflow: 'hidden',
          flexShrink: 0,
          backgroundColor: '#ffffff',
          border: '1.5px solid rgba(255, 255, 255, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '6px',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
        }}
      >
        <img
          src={`/brands/${fileName}.png`}
          alt={cleanBrand}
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

  // Для всех остальных брендов (Сургутнефтегаз, Октан, СибНефтьСервис, АЗС и др.) — чистый бейдж без опасных scale-трансформаций
  let bg = '#1e293b';
  for (const [key, color] of Object.entries(BRAND_COLOR_MAP)) {
    if (norm.includes(key)) {
      bg = color;
      break;
    }
  }

  const initial = cleanBrand !== 'АЗС' && cleanBrand.length > 0 ? cleanBrand[0].toUpperCase() : '';

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderRadius: '9999px',
        overflow: 'hidden',
        flexShrink: 0,
        backgroundColor: bg,
        border: '1.5px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
        color: bg === '#ffd000' ? '#000000' : '#ffffff',
        fontWeight: 800,
        fontSize: Math.round(size * 0.42),
        userSelect: 'none',
      }}
    >
      {initial ? (
        <span>{initial}</span>
      ) : (
        <Fuel style={{ width: Math.round(size * 0.45), height: Math.round(size * 0.45) }} />
      )}
    </div>
  );
};

export default BrandAvatar;
