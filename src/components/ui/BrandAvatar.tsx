// src/components/ui/BrandAvatar.tsx
'use client';

import React, { useState, useEffect } from 'react';

interface BrandAvatarProps {
  brand?: string;
  size?: number;
  className?: string;
}

export const BRAND_FILE_MAP: Record<string, string> = {
  газпром: 'gazprom.png',
  газпромнефть: 'gazprom.png',
  лукойл: 'lukoil.png',
  роснефть: 'rosneft.png',
  татнефть: 'tatneft.png',
  башнефть: 'bashneft.png',
  teboil: 'teboil.png',
  тебойл: 'teboil.png',
  сургутнефтегаз: 'surgutneftegas.png',
  сургут: 'surgutneftegas.png',
  ннк: 'nnk.png',
  atan: 'atan.png',
  атан: 'atan.png',
  опти: 'opti.png',
  opti: 'opti.png',
  нефтьмагистраль: 'neftmagistral.png',
  октан: 'oktan.png',
  irbis: 'irbis.png',
  ирбис: 'irbis.png',
  тэс: 'tes.png',
  тес: 'tes.png',
  движение: 'dvizhenie.png',
  брк: 'brk.png',
  крайснефть: 'kraisneft.png',
  крайс: 'kraisneft.png',
  трасса: 'trassa.png',
  новатэк: 'novatek.png',
  новатек: 'novatek.png',
  novatek: 'novatek.png',
  топлайн: 'topline.png',
  topline: 'topline.png',
  сибойл: 'siboil.png',
  siboil: 'siboil.png',
  саханефтегазсбыт: 'sakhaneft.png',
  саханефть: 'sakhaneft.png',
  flash: 'flash.png',
  флэш: 'flash.png',
  флеш: 'flash.png',
  formula: 'formula.png',
  формула: 'formula.png',
  нефтемаркет: 'neftemarket.png',
  олви: 'olvi.png',
  olvi: 'olvi.png',
  омни: 'omni.png',
  omni: 'omni.png',
  прайм: 'prime.png',
  prime: 'prime.png',
};

// Извлечение первой буквы для безымянных, частных и региональных АЗС без логотипа
export function getBrandInitial(brand: string): string {
  const clean = (brand || '').trim();
  if (!clean) return 'А';
  return clean[0].toUpperCase();
}

export const BrandAvatar: React.FC<BrandAvatarProps> = ({ brand = 'АЗС', size = 46, className }) => {
  const cleanBrand = (brand || 'АЗС').trim();
  const norm = cleanBrand.toLowerCase();

  let fileName = '';
  for (const [key, val] of Object.entries(BRAND_FILE_MAP)) {
    if (norm.includes(key)) {
      fileName = val;
      break;
    }
  }

  const [currentSrc, setCurrentSrc] = useState<string>(() => {
    return fileName ? `/brands/${fileName}` : '';
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setCurrentSrc(fileName ? `/brands/${fileName}` : '');
    setImgError(false);
  }, [fileName]);

  const handleImgError = () => {
    setImgError(true);
  };

  // 1. Если для бренда есть PNG-файл логотипа в public/brands/ и он успешно загружен
  if (fileName && !imgError && currentSrc) {
    return (
      <div
        className={className}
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
          padding: '4px',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
        }}
      >
        <img
          src={currentSrc}
          alt={cleanBrand}
          width={size}
          height={size}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          onError={handleImgError}
        />
      </div>
    );
  }

  // 2. Для всех остальных частных и безымянных АЗС — аккуратный круглый бейдж с первой буквой названия
  const initial = getBrandInitial(cleanBrand);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderRadius: '9999px',
        overflow: 'hidden',
        flexShrink: 0,
        backgroundColor: '#1e293b',
        border: '1.5px solid rgba(255, 255, 255, 0.16)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: Math.round(size * 0.44),
        fontFamily: 'inherit',
        userSelect: 'none',
        lineHeight: 1,
      }}
      aria-label={cleanBrand}
    >
      <span>{initial}</span>
    </div>
  );
};

export default BrandAvatar;
