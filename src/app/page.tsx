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
import { StationSkeleton } from '@/components/ui/StationSkeleton';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { Navigation, Fuel, MapPin } from 'lucide-react';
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
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleResetFilters = () => {
    setSelectedFuel('ai92');
    setSelectedBrand('all');
  };

  const minFuelPrice = useMemo(() => {
    const prices = filteredStations
      .map((s) => s.fuels.find((f) => f.type === selectedFuel))
      .filter((f) => f && f.isAvailable)
      .map((f) => f!.price);

    if (prices.length <= 1) return null;
    return Math.min(...prices);
  }, [filteredStations, selectedFuel]);

  return (
    <div className={styles.page} data-theme={theme}>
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
                    Сбросить фильтры (выбрать АИ-92)
                  </button>
                </motion.div>
              )
            ) : (
              <CityStationsMap />
            )}
          </>
        ) : selectedRegionId ? (
          /* Регион на карте выбран, но город пользователь пока НЕ выбрал */
          <div className="flex flex-col items-center justify-center p-10 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800/80">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <MapPin className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">
              Регион выбран: {currentRegion?.name || 'Субъект РФ'}
            </h4>
            <p className="text-xs text-zinc-400 max-w-md">
              Выберите нужный город из списка ТОП-10 выше или воспользуйтесь поиском, чтобы увидеть проверенные заправки и карту.
            </p>
          </div>
        ) : (
          /* Ни регион, ни город еще не выбраны */
          <div className="flex flex-col items-center justify-center p-12 text-center bg-zinc-900/40 rounded-2xl border border-zinc-800/80">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
              <Navigation className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">
              Регион и город еще не выбраны
            </h4>
            <p className="text-xs text-zinc-400 max-w-md">
              Нажмите на интересующий субъект на карте России выше или воспользуйтесь поиском, чтобы открыть проверенные АЗС с ценами.
            </p>
          </div>
        )}
      </main>

      <StationDetails />
    </div>
  );
}
