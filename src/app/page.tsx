// src/app/page.tsx
'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { CrisisHeader } from '@/components/analytics/Header';
import { RegionCityBar } from '@/components/analytics/RegionCityBar';
import { MacroSvgMap } from '@/components/map/MacroSvgMap';
import { FuelFilterBar } from '@/components/filters/FuelFilterBar';
import { BrandFilterBar } from '@/components/filters/BrandFilterBar';
import { StationCard } from '@/components/cards/StationCard';
import { StationDetails } from '@/components/cards/StationDetails';
import { StationsViewSwitcher } from '@/components/cards/StationsViewSwitcher';
import { useFuelStore } from '@/store/useFuelStore';
import { MapPin, Navigation, Fuel } from 'lucide-react';
import styles from './page.module.css';

const CityStationsMap = dynamic(
  () => import('@/components/map/CityStationsMap').then((mod) => mod.CityStationsMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[480px] md:h-[580px] rounded-2xl border border-zinc-800 bg-[#17212f] flex items-center justify-center text-zinc-500 text-xs">
        Загрузка карты заправок...
      </div>
    ),
  }
);

export default function HomePage() {
  const {
    theme,
    selectedCity,
    selectedFuel,
    selectedBrand,
    onlyAvailable,
    getFilteredStations,
    setSelectedStation,
    stationsViewMode,
    setSelectedFuel,
    setSelectedBrand,
  } = useFuelStore();

  const filteredStations = getFilteredStations();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleResetFilters = () => {
    setSelectedFuel('ai95');
    setSelectedBrand('all');
  };

  return (
    <div className={styles.page} data-theme={theme}>
      <CrisisHeader />
      <MacroSvgMap />

      <main className={styles.mainContent}>
        <RegionCityBar />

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

            {selectedCity && <StationsViewSwitcher />}
          </div>

          <FuelFilterBar />
          <BrandFilterBar />
        </section>

        {selectedCity ? (
          stationsViewMode === 'list' ? (
            filteredStations.length > 0 ? (
              /* Плавный фейд всего списка при смене фильтров без скачков */
              <motion.section
                key={`${selectedCity}-${selectedFuel}-${selectedBrand}-${onlyAvailable}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={styles.cardsGrid}
              >
                {filteredStations.map((station) => (
                  <StationCard
                    key={station.id}
                    station={station}
                    onClick={() => setSelectedStation(station.id)}
                  />
                ))}
              </motion.section>
            ) : (
              /* Заглушка появляется сразу на месте сетки без ожидания ухода старых карточек */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
                className={styles.emptyState}
              >
                <div className={styles.emptyIconWrap}>
                  <Fuel className="w-5 h-5" />
                </div>
                <h4 className={styles.emptyTitle}>
                  Нет заправок с выбранными параметрами
                </h4>
                <p className={styles.emptyDesc}>
                  Попробуйте выбрать другую марку топлива или сбросить фильтрацию по сети АЗС
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className={styles.resetBtn}
                >
                  Сбросить фильтры (выбрать АИ-95)
                </button>
              </motion.div>
            )
          ) : (
            <CityStationsMap />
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