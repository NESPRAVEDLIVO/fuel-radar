// src/components/analytics/Header.tsx
'use client';

import React from 'react';
import styles from './Header.module.css';

export const CrisisHeader: React.FC = () => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Брендинг и статус */}
        <div>
          <div className={styles.brandGroup}>
            <span className={styles.statusDot} />
            <h1 className={styles.title}>FuelRadar</h1>
          </div>
          <p className={styles.subtitle}>
            Топливный статус регионов РФ и подтвержденное наличие бензина на АЗС
          </p>
        </div>

        {/* Дата и источник данных */}
        <div className={styles.metaGroup}>
          <span>Цены — индексы ОМТ · 21.09.2026</span>
          <a
            href="https://benzup.ru/index-region"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            Источник данных: benzup.ru ↗
          </a>
        </div>
      </div>
    </header>
  );
};