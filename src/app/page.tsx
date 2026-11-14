// src/app/page.tsx
'use client';

import React, { useEffect, useMemo } from 'react';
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
import { StationSkeleton } from '@/components/ui/StationSkeleton';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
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
    selectedRegionId,
    selectedCity,
    selectedFuel,
    selectedBrand,
    isLoadingStations,
    getFilteredStations,
    setSelectedStation,
    stationsViewMode,
    setSelectedFuel,
    setSelectedBrand,
  } = useFuelStore();

  const filteredStations = getFilteredStations();
  const currentRegion = selectedRegionId ? ALL_RUSSIA_REGIONS[selectedRegionId] : null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const minFuelPrice = useMemo(() => {
    const prices = filteredStations
      .map((s) => s.fuels.find((f) => f.type === selectedFuel))
      .filter((f) => f && f.isAvailable)
      .map((f) => f!.price);

    if (prices.length <= 1) return null;
    return Math.min(...prices);
  }, [filteredStations, selectedFuel]);

  return (
    <div className={styles.page} data-theme="dark">
      <CrisisHeader />
      <MacroSvgMap />

      <main className={styles.mainContent}>
        {/* Блок выбора региона, ТОП-10 городов и поиска */}
        <RegionCityBar />

        {/* Заправки и фильтры появляются ТОЛЬКО тогда, когда пользователь САМ нажал город */}
        {selectedCity ? (
          <>
            <section className={styles.filtersSection}>
              <div className={styles.sectionHeader}>
                <div className="flex flex-col gap-1">
                  <h3 className={styles.sectionTitle}>
                    <span>Заправки города {selectedCity}</span>
                  </h3>
                  <span className={styles.stationsCount}>
                    {isLoadingStations ? (
                      'Загрузка проверенных АЗС...'
                    ) : (
                      <>
                        Найдено АЗС: <strong>{filteredStations.length}</strong>
                      </>
                    )}
                  </span>
                </div>

                <StationsViewSwitcher />
              </div>

              <FuelFilterBar />
              <BrandFilterBar />
            </section>

            {isLoadingStations ? (
              <section className={styles.cardsGrid} aria-label="Загрузка заправок">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <StationSkeleton key={idx} />
                ))}
              </section>
            ) : stationsViewMode === 'list' ? (
              filteredStations.length > 0 ? (
                <motion.section
                  key={`${selectedCity}-${selectedFuel}-${selectedBrand}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className={styles.cardsGrid}
                >
                  {filteredStations.map((station) => {
                    const fuelItem = station.fuels.find((f) => f.type === selectedFuel);
                    const isBest =
                      minFuelPrice !== null &&
                      fuelItem?.isAvailable &&
                      fuelItem.price === minFuelPrice;

                    return (
                      <StationCard
                        key={station.id}
                        station={station}
                        isBestPrice={Boolean(isBest)}
                        onClick={() => setSelectedStation(station.id)}
                      />
                    );
                  })}
                </motion.section>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className={styles.emptyState}
                >
                  <h4 className={styles.emptyTitle}>
                    Нет заправок с выбранными параметрами
                  </h4>
                  <p className={styles.emptyDesc}>
                    Попробуйте выбрать другую марку топлива или выбрать другую сеть АЗС
                  </p>
                </motion.div>
              )
            ) : (
              <CityStationsMap />
            )}
          </>
        ) : selectedRegionId ? (
          /* Регион на карте выбран, но город пользователь пока НЕ выбрал */
          <div className={styles.guideState}>
            <h4 className={styles.guideTitle}>
              Регион выбран: {currentRegion?.name || 'Субъект РФ'}
            </h4>
            <p className={styles.guideDesc}>
              Выберите город из списка выше или воспользуйтесь поиском, чтобы открыть проверенные АЗС с актуальными ценами.
            </p>
          </div>
        ) : (
          /* Ни регион, ни город еще не выбраны */
          <div className={styles.guideState}>
            <h4 className={styles.guideTitle}>
              Регион и город не выбраны
            </h4>
            <p className={styles.guideDesc}>
              Выберите субъект на карте России выше или найдите нужный город через поиск.
            </p>
          </div>
        )}
      </main>

      <StationDetails />
    </div>
  );
}
