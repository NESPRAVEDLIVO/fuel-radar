// src/components/analytics/Header.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon, ExternalLink } from 'lucide-react';
import { useFuelStore } from '@/store/useFuelStore';
import styles from './Header.module.css';

export const CrisisHeader: React.FC = () => {
  const { theme, setTheme, toggleTheme } = useFuelStore() as {
    theme?: string;
    setTheme?: (t: 'dark' | 'light') => void;
    toggleTheme?: () => void;
  };

  const [currentDate, setCurrentDate] = useState<string>('');

  useEffect(() => {
    const now = new Date();
    const formatted = now.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    setCurrentDate(formatted);
  }, []);

  const handleToggleTheme = () => {
    if (typeof toggleTheme === 'function') {
      toggleTheme();
    } else if (typeof setTheme === 'function') {
      setTheme(theme === 'dark' ? 'light' : 'dark');
    }
  };

  const isDark = theme !== 'light';

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Левая часть: логотип и описание */}
        <div className={styles.brandBlock}>
          <div className={styles.titleRow}>
            <span className={styles.statusDot} />
            <h1 className={styles.title}>FuelRadar</h1>
          </div>
          <p className={styles.subtitle}>
            Мониторинг средних цен на бензин по регионам РФ и наличие на АЗС
          </p>
        </div>

        {/* Правая часть: источник данных в одну строку + переключатель темы */}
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
                benzup.ru
                <ExternalLink className={styles.linkIcon} />
              </a>
              {currentDate && <span className={styles.dateDot}>·</span>}
              {currentDate && <span>{currentDate}</span>}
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