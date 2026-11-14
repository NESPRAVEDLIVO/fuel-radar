// src/components/cards/StationsViewSwitcher.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import styles from './StationsViewSwitcher.module.css';

export const StationsViewSwitcher: React.FC = () => {
  const { stationsViewMode, setStationsViewMode } = useFuelStore();

  return (
    <div className={styles.container}>
      {/* Скользящий индикатор на CSS transform */}
      <div
        className={`${styles.sliderPill} ${
          stationsViewMode === 'map' ? styles.sliderPillMap : styles.sliderPillList
        }`}
      />

      <button
        type="button"
        onClick={() => setStationsViewMode('list')}
        className={`${styles.switchButton} ${
          stationsViewMode === 'list' ? styles.switchButtonActive : ''
        }`}
      >
        Списком
      </button>

      <button
        type="button"
        onClick={() => setStationsViewMode('map')}
        className={`${styles.switchButton} ${
          stationsViewMode === 'map' ? styles.switchButtonActive : ''
        }`}
      >
        На карте
      </button>
    </div>
  );
};

export default StationsViewSwitcher;