// src/components/cards/StationCard.tsx
'use client';

import React from 'react';
import { GasStation, FuelType } from '@/types/fuel';
import { useFuelStore } from '@/store/useFuelStore';
import { BrandAvatar } from '@/components/ui/BrandAvatar';
import styles from './StationCard.module.css';

interface StationCardProps {
  station: GasStation;
  onClick?: () => void;
  isBestPrice?: boolean;
}

const FUEL_LABELS: Record<FuelType, string> = {
  ai92: 'АИ-92',
  ai95: 'АИ-95',
  ai98: 'АИ-98',
  ai100: 'АИ-100',
  dt: 'ДТ',
  gas: 'Газ',
};

export const StationCard: React.FC<StationCardProps> = ({
  station,
  onClick,
  isBestPrice = false,
}) => {
  const { selectedFuel } = useFuelStore();

  // Находим выбранное в верхнем фильтре топливо
  const activeFuelItem = station.fuels.find((f) => f.type === selectedFuel);
  const fuelName = FUEL_LABELS[selectedFuel] || selectedFuel.toUpperCase();

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.mainRow}>
        {/* Аватарка бренда слева (46px) + Инфо */}
        <div className={styles.leftBlock}>
          <BrandAvatar brand={station.brand} size={46} />

          <div className={styles.metaInfo}>
            <span className={styles.brandName}>{station.brand}</span>
            <div className={styles.subRow}>
              <span className={styles.distance}>{station.distanceKm} км</span>
              <span className={styles.bullet}>•</span>
              <span className={styles.address}>{station.address}</span>
            </div>
          </div>
        </div>

        {/* Цена выбранного топлива справа (как на фото Т-Банка) */}
        <div className={styles.priceBlock}>
          {activeFuelItem && activeFuelItem.isAvailable ? (
            <>
              <span className={styles.mainPrice}>
                {activeFuelItem.price.toFixed(2)} ₽
              </span>
              <div className={styles.fuelBadgeSubtitle}>
                {isBestPrice && (
                  <span className={styles.bestPriceTag}>Лучшая цена</span>
                )}
                <span>{fuelName}</span>
              </div>
            </>
          ) : (
            <>
              <span className={styles.priceUnavailable}>Нет данных</span>
              <span className={styles.fuelBadgeSubtitle}>{fuelName}</span>
            </>
          )}
        </div>
      </div>

      {/* Компактный ряд остальных видов топлива */}
      <div className={styles.fuelsStrip}>
        {station.fuels.map((fuel) => {
          const isSelected = fuel.type === selectedFuel;
          const label = FUEL_LABELS[fuel.type] || fuel.type.toUpperCase();

          return (
            <div
              key={fuel.type}
              className={`${styles.miniFuelPill} ${
                isSelected ? styles.miniFuelPillActive : ''
              } ${!fuel.isAvailable ? styles.miniFuelDisabled : ''}`}
            >
              <span className={styles.miniFuelType}>{label}:</span>
              <span className={styles.miniFuelPrice}>
                {fuel.isAvailable ? `${fuel.price.toFixed(2)} ₽` : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StationCard;