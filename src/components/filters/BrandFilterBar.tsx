// src/components/filters/BrandFilterBar.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { StationsViewSwitcher } from '@/components/cards/StationsViewSwitcher';
import styles from './BrandFilterBar.module.css';

interface BrandOption {
  id: string;
  name: string;
  color?: string;
}

const BRAND_OPTIONS: BrandOption[] = [
  { id: 'all', name: 'Все бренды' },
  { id: 'газпром', name: 'Газпромнефть', color: '#0078d2' },
  { id: 'лукойл', name: 'Лукойл', color: '#ee1c25' },
  { id: 'роснефть', name: 'Роснефть', color: '#ffd000' },
  { id: 'татнефть', name: 'Татнефть', color: '#059669' },
  { id: 'башнефть', name: 'Башнефть', color: '#00985f' },
  { id: 'teboil', name: 'Teboil', color: '#0284c7' },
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
                {item.color && (
                  <span
                    className={styles.brandDot}
                    style={{ backgroundColor: item.color }}
                  />
                )}
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Тумблер Списком / На карте справа в одной линии */}
      <div className={styles.switcherWrap}>
        <StationsViewSwitcher />
      </div>
    </div>
  );
};

export default BrandFilterBar;