'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import { Fuel, CheckCircle2 } from 'lucide-react';
import styles from './FuelFilterBar.module.css';

interface FuelOption {
  type: FuelType | 'all';
  label: string;
}

const FUEL_OPTIONS: FuelOption[] = [
  { type: 'all', label: 'Все виды' },
  { type: 'ai92', label: 'АИ-92' },
  { type: 'ai95', label: 'АИ-95' },
  { type: 'ai98', label: 'АИ-98' },
  { type: 'ai100', label: 'АИ-100' },
  { type: 'dt', label: 'Дизель (ДТ)' },
  { type: 'gas', label: 'Газ' },
];

export const FuelFilterBar: React.FC = () => {
  const { selectedFuel, setSelectedFuel, onlyAvailable, toggleOnlyAvailable } = useFuelStore();

  return (
    <div className={styles.container}>
      <div className={styles.flexWrapper}>
        {/* Горизонтальная лента марок топлива */}
        <div className={styles.scrollGroup}>
          <span className={styles.label}>
            <Fuel className="w-3.5 h-3.5 text-zinc-400" />
            Топливо:
          </span>

          {FUEL_OPTIONS.map((option) => {
            const isActive = selectedFuel === option.type;
            return (
              <button
                key={option.type}
                type="button"
                onClick={() => setSelectedFuel(option.type)}
                className={`${styles.chipBtn} ${isActive ? styles.chipBtnActive : ''}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Тумблер отсечения сухих баков */}
        <div className={styles.toggleArea}>
          <button
            type="button"
            onClick={toggleOnlyAvailable}
            className={`${styles.toggleBtn} ${onlyAvailable ? styles.toggleBtnActive : ''}`}
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${onlyAvailable ? 'text-emerald-400' : 'text-zinc-600'}`} />
            <span>Только в наличии (без сухих баков)</span>
          </button>
        </div>
      </div>
    </div>
  );
};