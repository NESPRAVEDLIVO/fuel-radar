// src/app/page.tsx
'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CrisisHeader } from '@/components/analytics/Header';
import { RegionCityBar } from '@/components/analytics/RegionCityBar';
import { MacroSvgMap } from '@/components/map/MacroSvgMap';
import { FuelFilterBar } from '@/components/filters/FuelFilterBar';
import { StationCard } from '@/components/cards/StationCard';
import { StationDetails } from '@/components/cards/StationDetails';
import { StationsViewSwitcher } from '@/components/cards/StationsViewSwitcher';
import { useFuelStore } from '@/store/useFuelStore';
import { MapPin, Navigation, Map as MapIcon } from 'lucide-react';
import styles from './page.module.css';

export default function HomePage() {
  const {
    theme,
    selectedCity,
    getFilteredStations,
    setSelectedStation,
    stationsViewMode,
  } = useFuelStore();

  const filteredStations = getFilteredStations();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className={styles.page} data-theme={theme}>
      <CrisisHeader />
      <MacroSvgMap />

      <main className={styles.mainContent}>
        {/* Интерактивный блок выбора региона и поиска городов */}
        <RegionCityBar />

        {/* Секция проверенных АЗС с переключателем Список / Карта */}
        <section className={styles.filtersSection}>
          <div className={styles.sectionHeader}>
            <div className="flex flex-col gap-1">
              <h3 className={styles.sectionTitle}>
                <MapPin className="w-4 h-4 text-emerald-500" />
                <span>
                  {selectedCity
                    ? `Проверенные АЗС города ${selectedCity}`
                    : 'Проверенные АЗС (город не выбран)'}
                </span>
              </h3>
              <span className={styles.stationsCount}>
                Найдено станций: <strong>{filteredStations.length}</strong>
              </span>
            </div>

            {/* Тумблер: Список / Карта */}
            {selectedCity && <StationsViewSwitcher />}
          </div>

          <FuelFilterBar />
        </section>

        {/* Отображение заправок: Список или Карта */}
        {selectedCity ? (
          stationsViewMode === 'list' ? (
            <motion.section layout className={styles.cardsGrid}>
              <AnimatePresence mode="popLayout">
                {filteredStations.map((station) => (
                  <StationCard
                    key={station.id}
                    station={station}
                    onClick={() => setSelectedStation(station.id)}
                  />
                ))}
              </AnimatePresence>
            </motion.section>
          ) : (
            <div className="w-full h-[520px] rounded-2xl border border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mb-3">
                <MapIcon className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-white mb-1">
                Интерактивная карта АЗС г. {selectedCity}
              </h4>
              <p className="text-xs text-zinc-400 max-w-sm mb-4">
                Готовим подключение тайлов Leaflet / OpenStreetMap и интерактивных меток станций с ценами для Этапа 4.
              </p>
              <div className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-emerald-400">
                Станций для отображения на карте: {filteredStations.length}
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800/80">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
              <Navigation className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">
              Регион и город еще не выбраны
            </h4>
            <p className="text-xs text-zinc-400 max-w-md">
              Нажмите на интересующий субъект на карте России выше или воспользуйтесь строкой поиска, чтобы открыть актуальный список проверенных заправок с ценами.
            </p>
          </div>
        )}
      </main>

      <StationDetails />
    </div>
  );
}