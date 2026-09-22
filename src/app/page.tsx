// src/app/page.tsx
'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CrisisHeader } from '@/components/analytics/Header';
import { RegionSelector } from '@/components/analytics/RegionSelector';
import { MacroSvgMap } from '@/components/map/MacroSvgMap';
import { FuelFilterBar } from '@/components/filters/FuelFilterBar';
import { AmenitiesFilter } from '@/components/filters/AmenitiesFilter';
import { StationCard } from '@/components/cards/StationCard';
import { StationDetails } from '@/components/cards/StationDetails';
import { useFuelStore } from '@/store/useFuelStore';
import { MapPin } from 'lucide-react';
import styles from './page.module.css';

export default function HomePage() {
  const { theme, selectedCity, getFilteredStations, setSelectedStation } = useFuelStore();
  const filteredStations = getFilteredStations();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className={styles.page} data-theme={theme}>
      <CrisisHeader />
      <MacroSvgMap />

      <main className={styles.mainContent}>
        {/* Селектор региона и города */}
        <RegionSelector />

        {/* Фильтры и заправки выбранного города */}
        <section className={styles.filtersSection}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>Проверенные АЗС города {selectedCity}</span>
            </h3>
            <span className={styles.stationsCount}>
              Найдено станций: <strong>{filteredStations.length}</strong>
            </span>
          </div>

          <FuelFilterBar />
          <AmenitiesFilter />
        </section>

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
      </main>

      <StationDetails />
    </div>
  );
}