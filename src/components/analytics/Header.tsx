'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { Sun, Moon } from 'lucide-react';
import styles from './Header.module.css';

export const CrisisHeader: React.FC = () => {
  const { theme, toggleTheme } = useFuelStore();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div>
          <div className={styles.brandGroup}>
            <span className={styles.statusDot} />
            <h1 className={styles.title}>FuelRadar</h1>
          </div>
          <p className={styles.subtitle}>
            Мониторинг цен на бензин по регионам РФ и наличие на АЗС
          </p>
        </div>

        <div className={styles.rightControls}>
          <div className={styles.metaGroup}>
            <span>Цены ОМТ · 21.09.2026</span>
            <a
              href="https://benzup.ru/index-region"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceLink}
            >
              benzup.ru ↗
            </a>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className={styles.themeToggleBtn}
            title={theme === 'dark' ? 'Включить светлую тему' : 'Включить темную тему'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-600" />}
          </button>
        </div>
      </div>
    </header>
  );
};