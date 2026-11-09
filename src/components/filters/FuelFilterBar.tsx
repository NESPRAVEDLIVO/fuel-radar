// src/components/filters/FuelFilterBar.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import styles from './FuelFilterBar.module.css';

const FUEL_OPTIONS: { type: FuelType; label: string }[] = [
  { type: 'ai92', label: 'АИ-92' },
  { type: 'ai95', label: 'АИ-95' },
  { type: 'ai98', label: 'АИ-98' },
  { type: 'ai100', label: 'АИ-100' },
  { type: 'dt', label: 'Дизель (ДТ)' },
  { type: 'gas', label: 'Газ' },
  { type: 'sug', label: 'СУГ' },
  { type: 'kpg', label: 'КПГ' },
];

export const FuelFilterBar: React.FC = () => {
  const { selectedFuel, setSelectedFuel } = useFuelStore();

  return (
    <div className={styles.wrapper}>
      {/* Без огонька */}
      <span className={styles.label}>Топливо:</span>
      <div className={styles.chipsContainer}>
        {FUEL_OPTIONS.map((item) => {
          const isActive = selectedFuel === item.type;
          return (
            <button
              key={item.type}
              type="button"
              onClick={() => setSelectedFuel(item.type)}
              className={`${styles.chip} ${isActive ? styles.chipActive : ''}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FuelFilterBar;