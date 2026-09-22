'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { GasStation } from '@/types/fuel';
import { CheckCircle2, AlertOctagon } from 'lucide-react';
import styles from './StationCard.module.css';

interface StationCardProps {
  station: GasStation;
  onClick: () => void;
}

export const StationCard: React.FC<StationCardProps> = ({ station, onClick }) => {
  const hasFuel = station.fuels.some((f) => f.isAvailable);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={styles.card}
    >
      <div className={styles.cardHeader}>
        <div>
          <span className={styles.brandBadge}>{station.brand}</span>
          <h4 className={styles.address}>{station.address}</h4>
        </div>
        {hasFuel ? (
          <span className={styles.statusAvailable}>
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Есть
          </span>
        ) : (
          <span className={styles.statusUnavailable}>
            <AlertOctagon className="w-3 h-3 text-red-400" />
            Out of fuel
          </span>
        )}
      </div>

      <div className={styles.pricesRow}>
        {station.fuels.map((fuel) => (
          <div
            key={fuel.type}
            className={`${styles.priceBadge} ${
              !fuel.isAvailable ? styles.priceBadgeUnavailable : ''
            }`}
          >
            <span className={styles.priceType}>{fuel.type}:</span>
            <span>{fuel.price.toFixed(2)} ₽</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};