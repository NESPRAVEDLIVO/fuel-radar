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
  dt: 'Дизель (ДТ)',
  gas: 'Газ',
  sug: 'СУГ',
  kpg: 'КПГ',
};

export const StationCard: React.FC<StationCardProps> = ({
  station,
  onClick,
  isBestPrice = false,
}) => {
  const { selectedFuel } = useFuelStore();

  const activeFuelItem = station.fuels.find((f) => f.type === selectedFuel);
  const fuelName = FUEL_LABELS[selectedFuel] || selectedFuel.toUpperCase();

  return (
    <div className={styles.card} onClick={onClick}>
      {/* Левая часть: крупная аватарка (увеличена в 2.5 раза) + название и адрес */}
      <div className={styles.leftBlock}>
        <BrandAvatar brand={station.brand} size={68} />

        <div className={styles.metaInfo}>
          <span className={styles.brandName}>{station.name || station.brand}</span>
          <span className={styles.address}>{station.address}</span>
        </div>
      </div>

      {/* Правая часть: крупная цена + «Лучшая цена · Топливо» (как в Т-Банке) */}
      <div className={styles.priceBlock}>
        {activeFuelItem && activeFuelItem.isAvailable ? (
          <>
            <span className={styles.mainPrice}>
              {activeFuelItem.price.toFixed(2)} ₽
            </span>
            <div className={styles.subPriceRow}>
              {isBestPrice ? (
                <>
                  <span className={styles.bestPriceText}>Лучшая цена</span>
                  <span className={styles.dotSeparator}>·</span>
                </>
              ) : null}
              <span className={styles.fuelLabel}>{fuelName}</span>
            </div>
          </>
        ) : (
          <>
            <span className={styles.priceUnavailable}>Нет данных</span>
            <div className={styles.subPriceRow}>
              <span className={styles.fuelLabel}>{fuelName}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StationCard;