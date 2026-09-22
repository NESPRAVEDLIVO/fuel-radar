// src/components/filters/BrandFilterBar.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { StationsViewSwitcher } from '@/components/cards/StationsViewSwitcher';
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

export const BrandFilterBar: React.FC = () => {
  const { selectedBrand, setSelectedBrand } = useFuelStore();

  return (
    <div className={styles.container}>
      <div className={styles.leftGroup}>
        <span className={styles.label}>Сеть АЗС:</span>
        <div className={styles.chipsScroll}>
          {BRAND_OPTIONS.map((item) => {
            const isActive = selectedBrand === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedBrand(item.id)}
                className={`${styles.brandChip} ${
                  isActive ? styles.brandChipActive : ''
                }`}
              >
                {item.file ? (
                  <span className={styles.brandIconWrap}>
                    <img
                      src={`/brands/${item.file}.png`}
                      alt={item.name}
                      className={styles.brandImg}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </span>
                ) : item.fallbackColor ? (
                  <span
                    className={styles.brandDotFallback}
                    style={{ backgroundColor: item.fallbackColor }}
                  />
                ) : null}
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.switcherWrap}>
        <StationsViewSwitcher />
      </div>
    </div>
  );
};

export default BrandFilterBar;