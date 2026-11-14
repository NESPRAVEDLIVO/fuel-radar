// src/components/analytics/Header.tsx
'use client';

import React from 'react';
import { OMT_DATE } from '@/data/allRegionsData';
import styles from './Header.module.css';

export const CrisisHeader: React.FC = () => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Логотип и подзаголовок */}
        <div className={styles.brandBlock}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>FuelRadar</h1>
          </div>
          <p className={styles.subtitle}>
            Мониторинг средних цен на бензин по регионам РФ и наличие на АЗС
          </p>
        </div>

        {/* Источник и единая дата ОМТ из JSON */}
        <div className={styles.rightBlock}>
          <div className={styles.metaRow}>
            <span className={styles.metaText}>
              <span className={styles.sourceText}>
                Индексы ОМТ взяты с сайта{' '}
                <a
                  href="https://benzup.ru"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  benzup.ru
                </a>
                <span className={styles.separator}>·</span>
              </span>
              <span className={styles.dateText}>{OMT_DATE}</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default CrisisHeader;
