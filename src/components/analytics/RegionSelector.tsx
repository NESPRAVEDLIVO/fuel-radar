// src/components/analytics/RegionSelector.tsx
'use client';

import React from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { MapPin, Navigation } from 'lucide-react';
import styles from './RegionSelector.module.css';

export const RegionSelector: React.FC = () => {
  const {
    regions,
    selectedRegionId,
    selectedCity,
    setSelectedRegion,
    setSelectedCity,
  } = useFuelStore();

  const getCitiesForRegion = (regionId: string): string[] => {
    switch (regionId) {
      case 'khmao-yugra':
      case 'RU-KHM':
        return ['Сургут', 'Нижневартовск'];
      case 'tyumen-obl':
      case 'RU-TYU':
        return ['Тюмень'];
      case 'sverdlovsk-obl':
      case 'RU-SVE':
        return ['Екатеринбург'];
      case 'moscow-region':
      case 'RU-MOW':
        return ['Москва', 'Химки'];
      default:
        return ['Тюмень'];
    }
  };

  const cities = getCitiesForRegion(selectedRegionId);

  return (
    <div className={styles.container}>
      {/* Выбор региона */}
      <div className={styles.selectorGroup}>
        <span className={styles.label}>
          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
          Регион:
        </span>
        <div className={styles.chipsWrapper}>
          {regions.map((region) => {
            const isActive = region.id === selectedRegionId;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => {
                  setSelectedRegion(region.id);
                  const regionCities = getCitiesForRegion(region.id);
                  if (regionCities.length > 0) {
                    setSelectedCity(regionCities[0]);
                  }
                }}
                className={`${styles.chipBtn} ${isActive ? styles.chipBtnActive : ''}`}
              >
                {region.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Выбор города */}
      <div className={styles.selectorGroup}>
        <span className={styles.label}>
          <Navigation className="w-3.5 h-3.5 text-emerald-400" />
          Город:
        </span>
        <div className={styles.chipsWrapper}>
          {cities.map((city) => {
            const isActive = city === selectedCity;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`${styles.chipBtn} ${isActive ? styles.cityChipActive : ''}`}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RegionSelector;