// src/components/analytics/MacroRegionCard.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS, OMT_DATE } from '@/data/allRegionsData';
import styles from './MacroRegionCard.module.css';

export const MacroRegionCard: React.FC = () => {
  const { selectedRegionId, selectedRegion } = useFuelStore();
  const activeId = selectedRegionId || selectedRegion;

  const rawRegion = activeId ? ALL_RUSSIA_REGIONS[activeId] : null;

  // Адаптер: сопоставляет данные ОМТ со старой структурой карточки без ломки верстки
  const currentRegion = rawRegion
    ? {
        ...rawRegion,
        code: rawRegion.id,
        lastUpdated: OMT_DATE,
        restrictionLevel: 'none' as 'full' | 'partial' | 'none',
        restrictionDetails: undefined as string | undefined,
        averagePrices: {
          ai92: rawRegion.prices.ai92 || undefined,
          ai95: rawRegion.prices.ai95 || undefined,
          ai100: rawRegion.prices.ai100 || undefined,
          dt: rawRegion.prices.dt || undefined,
          gas: typeof rawRegion.prices.sug === 'number' && rawRegion.prices.sug > 0 ? rawRegion.prices.sug : undefined,
          sug: typeof rawRegion.prices.sug === 'number' && rawRegion.prices.sug > 0 ? rawRegion.prices.sug : undefined,
          kpg: typeof rawRegion.prices.kpg === 'number' && rawRegion.prices.kpg > 0 ? rawRegion.prices.kpg : undefined,
        },
      }
    : null;

  if (!currentRegion) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h3 className={styles.regionTitle}>{currentRegion.name}</h3>
          <span className={styles.codeBadge}>{currentRegion.code}</span>
        </div>
        <p className={styles.dateLabel}>
          Сводка розничных цен оптового рынка (ОМТ) на дату: {currentRegion.lastUpdated}
        </p>
      </div>

      <div className={styles.statusBlock}>
        {currentRegion.restrictionLevel === 'full' && (
          <span className={`${styles.badge} ${styles.badgeFull}`}>Полные ограничения</span>
        )}
        {currentRegion.restrictionLevel === 'partial' && (
          <span className={`${styles.badge} ${styles.badgePartial}`}>Частичные ограничения</span>
        )}
        {currentRegion.restrictionLevel === 'none' && (
          <span className={`${styles.badge} ${styles.badgeNone}`}>Без ограничений</span>
        )}
      </div>

      {currentRegion.restrictionDetails && (
        <div className={styles.memoBlock}>
          <p className={styles.memoText}>{currentRegion.restrictionDetails}</p>
        </div>
      )}

      <div className={styles.pricesSection}>
        <h4 className={styles.pricesHeading}>Средние розничные цены:</h4>
        <div className={styles.pricesGrid}>
          {currentRegion.averagePrices.ai92 && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>АИ-92</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai92.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.ai95 && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>АИ-95</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai95.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.ai100 && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>АИ-100</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai100.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.dt && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>ДТ</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.dt.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.sug && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>Пропан</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.sug.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.kpg && (
            <div className={styles.priceCard}>
              <span className={styles.fuelLabel}>Метан</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.kpg.toFixed(2)} ₽
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MacroRegionCard;