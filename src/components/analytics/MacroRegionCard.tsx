'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import styles from './MacroRegionCard.module.css';

export const MacroRegionCard: React.FC = () => {
  const { regions, selectedRegionId } = useFuelStore();

  const currentRegion =
    regions.find((r) => r.id === selectedRegionId) || regions[0];

  if (!currentRegion) return null;

  return (
    <section className={styles.card}>
      {/* Шапка карточки */}
      <div className={styles.headerRow}>
        <div>
          <div className={styles.titleArea}>
            <h2 className={styles.regionName}>{currentRegion.name}</h2>
            <span className={styles.codeBadge}>{currentRegion.code}</span>
          </div>
          <div className={styles.subDate}>
            Сводка розничных цен оптового рынка (ОМТ) на дату: {currentRegion.lastUpdated}
          </div>
        </div>

        {/* Бейдж ограничения */}
        <div>
          {currentRegion.restrictionLevel === 'full' && (
            <span className={styles.statusBadgeFull}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              Полное ограничение отпуска
            </span>
          )}
          {currentRegion.restrictionLevel === 'partial' && (
            <span className={styles.statusBadgePartial}>
              <Info className="w-4 h-4 shrink-0" />
              Частичные лимиты отпуска
            </span>
          )}
          {currentRegion.restrictionLevel === 'none' && (
            <span className={styles.statusBadgeNone}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Свободный отпуск топлива
            </span>
          )}
        </div>
      </div>

      {/* Оперативная сводка ограничений */}
      {currentRegion.restrictionDetails && (
        <div className={styles.memoBox}>
          <div className={styles.memoLabel}>Оперативная сводка СМИ:</div>
          <p className={styles.memoText}>{currentRegion.restrictionDetails}</p>
        </div>
      )}

      {/* Розничная стоимость топлива */}
      <div className={styles.pricesBlock}>
        <div className={styles.pricesLabel}>
          Средняя розничная стоимость топлива:
        </div>
        <div className={styles.priceGrid}>
          {currentRegion.averagePrices.ai92 && (
            <div className={styles.priceItem}>
              <span className={styles.fuelName}>АИ-92</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai92.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.ai95 && (
            <div className={styles.priceItem}>
              <span className={styles.fuelName}>АИ-95</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai95.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.ai100 && (
            <div className={styles.priceItem}>
              <span className={styles.fuelName}>АИ-100</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.ai100.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.dt && (
            <div className={styles.priceItem}>
              <span className={styles.fuelName}>Дизель (ДТ)</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.dt.toFixed(2)} ₽
              </span>
            </div>
          )}
          {currentRegion.averagePrices.gas && (
            <div className={styles.priceItem}>
              <span className={styles.fuelName}>Газ (LPG)</span>
              <span className={styles.fuelPrice}>
                {currentRegion.averagePrices.gas.toFixed(2)} ₽
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};