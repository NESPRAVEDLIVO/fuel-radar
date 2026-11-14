// src/components/filters/BrandFilterBar.tsx
'use client';

import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { useFuelStore, BRAND_ALIASES } from '@/store/useFuelStore';
import { BRAND_FILE_MAP } from '@/components/ui/BrandAvatar';
import styles from './BrandFilterBar.module.css';

interface BrandOption {
  id: string;
  name: string;
  file?: string;
}

const BrandIcon: React.FC<{ file?: string; brandName: string }> = ({
  file,
  brandName,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [currentSrc, setCurrentSrc] = useState<string>(() => {
    return file ? `/brands/${file}` : '';
  });

  useEffect(() => {
    setCurrentSrc(file ? `/brands/${file}` : '');
    setImgFailed(false);
  }, [file]);

  const handleError = () => {
    setImgFailed(true);
  };

  if (file && !imgFailed && currentSrc) {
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

  // Если логотипа нет — аккуратная первая буква названия сети/АЗС
  const initial = (brandName || 'А').trim()[0].toUpperCase();
  return (
    <span className={styles.brandIconWrap}>
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: '9999px',
          backgroundColor: '#1e293b',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.625rem',
          fontWeight: 800,
          color: '#ffffff',
          lineHeight: 1,
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}
        aria-hidden="true"
      >
        {initial}
      </span>
    </span>
  );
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

      for (const [key, f] of Object.entries(BRAND_FILE_MAP)) {
        if (norm.includes(key)) {
          file = f;
          break;
        }
      }

      list.push({
        id: norm,
        name,
        file,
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
                {item.id !== 'all' ? (
                  <BrandIcon file={item.file} brandName={item.name} />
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
