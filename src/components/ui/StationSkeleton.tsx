// src/components/ui/StationSkeleton.tsx
'use client';

import React from 'react';
import styles from './StationSkeleton.module.css';

export const StationSkeleton: React.FC = () => {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      {/* Левая часть: круглый аватар бренда + название и адрес */}
      <div className={styles.leftBlock}>
        <div className={styles.avatarSkeleton} />
        <div className={styles.metaInfo}>
          <div className={styles.brandSkeleton} />
          <div className={styles.addressSkeleton} />
        </div>
      </div>

      {/* Правая часть: крупная цена и подпись марки топлива */}
      <div className={styles.priceBlock}>
        <div className={styles.priceSkeleton} />
        <div className={styles.labelSkeleton} />
      </div>
    </div>
  );
};

export default StationSkeleton;
