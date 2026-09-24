// src/components/analytics/Header.tsx
'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useFuelStore } from '@/store/useFuelStore';
import { OMT_DATE } from '@/data/allRegionsData';
import styles from './Header.module.css';

export const CrisisHeader: React.FC = () => {
  const store = useFuelStore() as any;
  const theme = store?.theme || 'dark';

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    if (typeof store?.toggleTheme === 'function') {
      store.toggleTheme();
    } else if (typeof store?.setTheme === 'function') {
      store.setTheme(nextTheme);
    }

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', nextTheme);
    }
  };

  const isDark = theme !== 'light';

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Логотип и подзаголовок */}
        <div className={styles.brandBlock}>
          <div className={styles.titleRow}>
            <span className={styles.statusDot} />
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
              Индексы ОМТ взяты с сайта{' '}
              <a
                href="https://benzup.ru"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                benzup.ru ↗
              </a>
              <span className={styles.separator}>·</span>
              <span className={styles.dateText}>{OMT_DATE}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            className={styles.themeToggleBtn}
            title={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            aria-label="Переключить тему"
          >
            {isDark ? (
              <Sun className={styles.themeIcon} />
            ) : (
              <Moon className={styles.themeIcon} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default CrisisHeader;