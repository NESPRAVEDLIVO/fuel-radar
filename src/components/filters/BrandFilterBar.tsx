// src/components/filters/BrandFilterBar.tsx
'use client';

import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import styles from './BrandFilterBar.module.css';

interface BrandOption {
  id: string;
  name: string;
  file?: string;
  fallbackColor?: string;
}

const BRAND_OPTIONS: BrandOption[] = [
  { id: 'all', name: 'Все бренды' },
  { id: 'газпром', name: 'Газпромнефть', file: 'gazprom', fallbackColor: '#0078d2' },
  { id: 'лукойл', name: 'Лукойл', file: 'lukoil', fallbackColor: '#ee1c25' },
  { id: 'роснефть', name: 'Роснефть', file: 'rosneft', fallbackColor: '#ffd000' },
  { id: 'татнефть', name: 'Татнефть', file: 'tatneft', fallbackColor: '#059669' },
  { id: 'башнефть', name: 'Башнефть', file: 'bashneft', fallbackColor: '#00985f' },
  { id: 'teboil', name: 'Teboil', file: 'teboil', fallbackColor: '#0284c7' },
];

const BRAND_ALIASES: Record<string, string[]> = {
  газпром: ['газпром', 'gazprom', 'газпромнефть'],
  лукойл: ['лукойл', 'lukoil'],
  роснефть: ['роснефть', 'rosneft'],
  татнефть: ['татнефть', 'tatneft'],
  башнефть: ['башнефть', 'bashneft'],
  teboil: ['teboil', 'тебойл', 'shell'],
  сургутнефтегаз: ['сургутнефтегаз', 'surgut'],
};

const BrandIcon: React.FC<{ file?: string; fallbackColor?: string; brandName: string }> = ({
  file,
  fallbackColor,
  brandName,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [currentSrc, setCurrentSrc] = useState<string>(() => {
    if (!file) return '';
    return file.includes('.') ? `/brands/${file}` : `/brands/${file}.png`;
  });

  useEffect(() => {
    if (file) {
      setCurrentSrc(file.includes('.') ? `/brands/${file}` : `/brands/${file}.png`);
      setImgFailed(false);
    }
  }, [file]);

  const handleError = () => {
    if (currentSrc.endsWith('.png')) {
      setCurrentSrc(currentSrc.replace(/\.png$/, '.jpg'));
    } else {
      setImgFailed(true);
    }
  };

  if (file && !imgFailed) {
    return (
      <span className={styles.brandIconWrap}>
        <img
          src={currentSrc}
          alt={brandName}
          className={styles.brandImg}
          onError={handleError}
        />
      </span>
    );
  }

  if (fallbackColor) {
    return (
      <span className={styles.brandIconWrap}>
        <span
          className={styles.brandDotFallback}
          style={{ backgroundColor: fallbackColor }}
          aria-hidden="true"
        />
      </span>
    );
  }

  return null;
};

export const BrandFilterBar: React.FC = () => {
  const { selectedBrand, setSelectedBrand, stations, selectedCity, selectedFuel } = useFuelStore();

  const currentCityStations = useMemo(() => {
    if (!stations || stations.length === 0) return [];
    if (!selectedCity) return stations;

    const normSelected = selectedCity.replace(/^г\.\s*/i, '').trim().toLowerCase();

    const filtered = stations.filter((station) => {
      const normCity = (station.city || '').replace(/^г\.\s*/i, '').trim().toLowerCase();
      return normCity === normSelected;
    });

    return filtered.length > 0 ? filtered : stations;
  }, [stations, selectedCity]);

  const availableBrands = useMemo<BrandOption[]>(() => {
    const brandMap = new Map<string, number>();
    currentCityStations.forEach((station) => {
      const b = (station.brand || 'АЗС').trim();
      brandMap.set(b, (brandMap.get(b) || 0) + 1);
    });

    const list: BrandOption[] = [{ id: 'all', name: 'Все бренды' }];

    const sorted = Array.from(brandMap.entries()).sort((a, b) => b[1] - a[1]);

    for (const [name] of sorted) {
      const norm = name.toLowerCase();
      let file: string | undefined;
      let fallbackColor = '#3b82f6';

      if (norm.includes('газпром')) {
        file = 'gazprom';
        fallbackColor = '#0078d2';
      } else if (norm.includes('лукойл')) {
        file = 'lukoil';
        fallbackColor = '#ee1c25';
      } else if (norm.includes('роснефть')) {
        file = 'rosneft';
        fallbackColor = '#ffd000';
      } else if (norm.includes('татнефть')) {
        file = 'tatneft';
        fallbackColor = '#059669';
      } else if (norm.includes('башнефть')) {
        file = 'bashneft';
        fallbackColor = '#00985f';
      } else if (norm.includes('teboil') || norm.includes('тебойл')) {
        file = 'teboil';
        fallbackColor = '#0284c7';
      } else if (norm.includes('сургут')) {
        file = 'surgutneftegas';
        fallbackColor = '#005596';
      } else if (norm.includes('октан')) {
        file = 'oktan';
        fallbackColor = '#f97316';
      } else if (norm.includes('ннк')) {
        file = 'nnk';
        fallbackColor = '#0284c7';
      } else if (norm.includes('атан') || norm.includes('atan')) {
        file = 'atan';
        fallbackColor = '#2563eb';
      } else if (norm.includes('ртк')) {
        file = 'rtk';
        fallbackColor = '#dc2626';
      } else if (norm.includes('опти')) {
        file = 'opti';
        fallbackColor = '#0078d2';
      } else if (norm.includes('нефтьмагистраль')) {
        file = 'neftmagistral';
        fallbackColor = '#e11d48';
      } else if (norm.includes('irbis') || norm.includes('ирбис')) {
        file = 'irbis';
        fallbackColor = '#dc2626';
      } else if (norm.includes('тэс')) {
        file = 'tes';
        fallbackColor = '#ea580c';
      } else if (norm.includes('трасса')) {
        file = 'trassa';
        fallbackColor = '#16a34a';
      } else if (norm.includes('брк')) {
        file = 'brk.jpg';
        fallbackColor = '#dc2626';
      } else if (norm.includes('движение')) {
        file = 'dvizhenie';
        fallbackColor = '#10b981';
      } else if (norm.includes('крайснефть')) {
        file = 'kraisneft.jpg';
        fallbackColor = '#005596';
      } else if (norm.includes('саханефтегазсбыт')) {
        file = 'sakhaneft.jpg';
        fallbackColor = '#0078d2';
      }

      list.push({
        id: norm,
        name,
        file,
        fallbackColor,
      });
    }

    return list;
  }, [currentCityStations]);

  const getBrandCount = useCallback(
    (brandId: string) => {
      if (brandId === 'all') return currentCityStations.length;

      const fBrand = brandId.toLowerCase();
      const aliases = BRAND_ALIASES[fBrand] || [fBrand];

      return currentCityStations.filter((station) => {
        const sBrand = (station.brand || '').toLowerCase();
        const brandMatches = aliases.some((a) => sBrand.includes(a) || a.includes(sBrand));
        const fuelMatches =
          station.fuels && station.fuels.some((fuel) => fuel.type === selectedFuel && fuel.isAvailable);

        return Boolean(brandMatches && fuelMatches);
      }).length;
    },
    [currentCityStations, selectedFuel]
  );

  useEffect(() => {
    if (selectedBrand !== 'all' && stations.length > 0 && getBrandCount(selectedBrand) === 0) {
      setSelectedBrand('all');
    }
  }, [selectedBrand, stations, getBrandCount, setSelectedBrand]);

  return (
    <div className={styles.container}>
      <div className={styles.leftGroup}>
        <span className={styles.label}>Сеть АЗС:</span>
        <div className={styles.chipsScroll}>
          {availableBrands.map((item) => {
            const isActive = selectedBrand === item.id;
            const count = getBrandCount(item.id);
            const isDisabled = stations.length > 0 && item.id !== 'all' && count === 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!isDisabled) setSelectedBrand(item.id);
                }}
                className={`${styles.brandChip} ${isActive ? styles.brandChipActive : ''}`}
                style={
                  isDisabled
                    ? {
                        opacity: 0.35,
                        cursor: 'not-allowed',
                        filter: 'grayscale(1)',
                        pointerEvents: 'none',
                      }
                    : undefined
                }
                aria-pressed={isActive}
                disabled={isDisabled}
              >
                {item.file || item.fallbackColor ? (
                  <BrandIcon file={item.file} fallbackColor={item.fallbackColor} brandName={item.name} />
                ) : null}
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BrandFilterBar;
