// src/components/cards/StationCard.tsx
'use client';

import React from 'react';
import { GasStation } from '@/types/fuel';
import { Star, Smartphone, CheckCircle2, XCircle } from 'lucide-react';
import styles from './StationCard.module.css';

interface StationCardProps {
  station: GasStation;
  onClick?: () => void;
}

const FUEL_NAMES: Record<string, string> = {
  ai92: 'AI-92',
  ai95: 'AI-95',
  ai98: 'AI-98',
  ai100: 'AI-100',
  dt: 'DT',
  gas: 'GAS',
};

export const StationCard: React.FC<StationCardProps> = ({ station, onClick }) => {
  const isOpen = station.status !== 'closed';

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.header}>
        <div>
          <span className={styles.brandBadge}>{station.brand}</span>
          <h4 className={styles.address}>{station.address}</h4>
        </div>
        <div
          className={`${styles.statusBadge} ${
            !isOpen ? styles.statusClosed : ''
          }`}
        >
          {isOpen ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Есть</span>
            </>
          ) : (
            <>
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>Закрыто</span>
            </>
          )}
        </div>
      </div>

      <div className={styles.fuelsGrid}>
        {station.fuels.map((fuel) => {
          const isAvail = fuel.isAvailable;
          const label = FUEL_NAMES[fuel.type] || fuel.type.toUpperCase();

          return (
            <div
              key={fuel.type}
              className={`${styles.fuelChip} ${
                !isAvail ? styles.fuelChipDisabled : ''
              }`}
            >
              <span className={styles.fuelType}>{label}:</span>
              <span className={styles.fuelPrice}>
                {isAvail ? `${fuel.price.toFixed(2)} ₽` : '—'}
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.footer}>
        <div className={styles.rating}>
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{station.rating}</span>
          <span className={styles.reviewsCount}>({station.reviewsCount})</span>
        </div>

        {station.amenities?.paymentInCar && (
          <div className={styles.amenityTag} title="Оплата из машины">
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            <span>Оплата в авто</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StationCard;