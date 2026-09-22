// src/components/filters/FuelFilterBar.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import { Check, Flame } from 'lucide-react';
import styles from './FuelFilterBar.module.css';

// Только конкретные марки (кнопка «Все виды» удалена)
const FUEL_OPTIONS: { type: FuelType; label: string }[] = [
  { type: 'ai92', label: 'АИ-92' },
  { type: 'ai95', label: 'АИ-95' },
  { type: 'ai98', label: 'АИ-98' },
  { type: 'ai100', label: 'АИ-100' },
  { type: 'dt', label: 'Дизель (ДТ)' },
  { type: 'gas', label: 'Газ' },
];

export const FuelFilterBar: React.FC = () => {
  const { selectedFuel, setSelectedFuel, onlyAvailable, toggleOnlyAvailable } =
    useFuelStore();

  return (
    <div className={styles.wrapper}>
      <div className={styles.leftGroup}>
        <span className={styles.label}>
          <Flame className="w-3.5 h-3.5 text-rose-500" />
          <span>Топливо:</span>
        </span>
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

      <button
        type="button"
        onClick={toggleOnlyAvailable}
        className={`${styles.toggleAvailableBtn} ${
          onlyAvailable ? styles.toggleAvailableBtnActive : ''
        }`}
      >
        <span
          className={`${styles.checkboxIndicator} ${
            onlyAvailable ? styles.checkboxIndicatorActive : ''
          }`}
        >
          {onlyAvailable && <Check className="w-3 h-3 stroke-[3]" />}
        </span>
        <span>Только в наличии (без сухих баков)</span>
      </button>
    </div>
  );
};

export default FuelFilterBar;