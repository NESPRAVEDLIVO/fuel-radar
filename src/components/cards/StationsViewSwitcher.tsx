// src/components/cards/StationsViewSwitcher.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import styles from './StationsViewSwitcher.module.css';

export const StationsViewSwitcher: React.FC = () => {
  const { stationsViewMode, setStationsViewMode } = useFuelStore();

  return (
    <div className={styles.container}>
      <button
        type="button"
        onClick={() => setStationsViewMode('list')}
        className={`${styles.switchButton} ${
          stationsViewMode === 'list' ? styles.switchButtonActive : ''
        }`}
      >
        {stationsViewMode === 'list' && (
          <motion.div
            layoutId="stationsViewIndicator"
            className={styles.activeIndicator}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
          />
        )}
        <span>Списком</span>
      </button>

      <button
        type="button"
        onClick={() => setStationsViewMode('map')}
        className={`${styles.switchButton} ${
          stationsViewMode === 'map' ? styles.switchButtonActive : ''
        }`}
      >
        {stationsViewMode === 'map' && (
          <motion.div
            layoutId="stationsViewIndicator"
            className={styles.activeIndicator}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
          />
        )}
        <span>На карте</span>
      </button>
    </div>
  );
};

export default StationsViewSwitcher;