// src/components/analytics/RegionCityBar.tsx
'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { getCitiesForRegion, REGION_CITIES_MAP, CityInfo } from '@/data/citiesData';
import { getStationCountForCity } from '@/data/cityStationCounts';
import { MapPin, Search, X, Check, HelpCircle } from 'lucide-react';
import styles from './RegionCityBar.module.css';

interface SearchItem {
  cityName: string;
  regionId: string;
  regionName: string;
  lat?: number;
  lon?: number;
  population?: number;
  stationCount?: number;
}

// Кэшированный список всех населённых пунктов для поиска (вычисляется 1 раз при старте модуля)
const ALL_SEARCHABLE_CITIES: SearchItem[] = (() => {
  const list: SearchItem[] = [];
  Object.entries(REGION_CITIES_MAP).forEach(([regId, cities]) => {
    const regName = ALL_RUSSIA_REGIONS[regId]?.name || regId;
    cities.forEach((c) => {
      list.push({
        cityName: c.name,
        regionId: regId,
        regionName: regName,
        lat: c.lat,
        lon: c.lon,
        population: c.population || 0,
        stationCount: c.stationCount ?? getStationCountForCity(c.name, c.population),
      });
    });
  });
  return list.sort((a, b) => (b.population || 0) - (a.population || 0));
})();

export const RegionCityBar: React.FC = () => {
  const {
    selectedRegionId,
    selectedCity,
    setSelectedCity,
    setSelectedRegion,
    stations,
  } = useFuelStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentRegion = selectedRegionId ? ALL_RUSSIA_REGIONS[selectedRegionId] : null;
  const [activeChips, setActiveChips] = useState<CityInfo[]>([]);

  // Отслеживаем смену региона для сброса выбора города
  const prevRegionIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedRegionId || !currentRegion) {
      setActiveChips([]);
      return;
    }

    if (prevRegionIdRef.current !== selectedRegionId) {
      prevRegionIdRef.current = selectedRegionId;
      setSelectedCity('');
    }

    const defaultCities = getCitiesForRegion(selectedRegionId, 10);
    setActiveChips(defaultCities);
  }, [selectedRegionId, currentRegion, setSelectedCity]);

  // Все города с сортировкой по населению (взяты из статического кэша)
  const allSearchableCities = ALL_SEARCHABLE_CITIES;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    // Если поле поиска пустое
    if (!q) {
      if (activeChips.length > 0 && currentRegion) {
        return activeChips.map((c) => ({
          cityName: c.name,
          regionId: selectedRegionId,
          regionName: currentRegion.name,
          lat: c.lat,
          lon: c.lon,
          population: c.population || 0,
          stationCount: c.stationCount ?? getStationCountForCity(c.name, c.population),
        }));
      }
      return allSearchableCities.slice(0, 10);
    }

    // Если введен поисковый запрос
    const matches = allSearchableCities.filter((item) =>
      item.cityName.toLowerCase().includes(q)
    );

    return matches
      .sort((a, b) => {
        const aStarts = a.cityName.toLowerCase().startsWith(q);
        const bStarts = b.cityName.toLowerCase().startsWith(q);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return (b.population || 0) - (a.population || 0);
      })
      .slice(0, 10);
  }, [searchQuery, activeChips, selectedRegionId, currentRegion, allSearchableCities]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (item: SearchItem) => {
    prevRegionIdRef.current = item.regionId;
    setSelectedRegion(item.regionId);
    setSelectedCity(item.cityName);

    const alreadyExists = activeChips.some(
      (c) => c.name.toLowerCase() === item.cityName.toLowerCase()
    );

    if (!alreadyExists) {
      const newCityObj: CityInfo = {
        name: item.cityName,
        lat: item.lat || 56.0,
        lon: item.lon || 60.0,
        population: item.population || 0,
        stationCount: item.stationCount ?? getStationCountForCity(item.cityName, item.population),
      };
      setActiveChips((prev) => [newCityObj, ...prev].slice(0, 10));
    }

    setSearchQuery('');
    setIsOpen(false);
  };

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.topRow}>
        <div className={styles.regionInfo}>
          <div className={styles.regionIconWrap}>
            <MapPin className="w-5 h-5" />
          </div>
          <div className={styles.regionText}>
            <span className={styles.regionLabel}>Текущий регион:</span>
            <div className={styles.regionTitleRow}>
              <h3 className={styles.regionName}>
                {currentRegion ? currentRegion.name : 'Регион не выбран'}
              </h3>
            </div>
          </div>
        </div>

        <div className={styles.searchWrapper}>
          <div className={styles.inputContainer}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              className={styles.input}
              placeholder={
                selectedCity
                  ? `Поиск города (выбран: ${selectedCity})...`
                  : 'Поиск города...'
              }
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => setSearchQuery('')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {isOpen && (
            <div className={styles.dropdown}>
              {searchResults.length > 0 ? (
                searchResults.map((item) => {
                  const isSelected = item.cityName.toLowerCase() === (selectedCity || '').toLowerCase();
                  const dropdownCount =
                    isSelected && stations.length > 0
                      ? stations.length
                      : item.stationCount;

                  return (
                    <button
                      key={`${item.regionId}-${item.cityName}`}
                      type="button"
                      className={`${styles.dropdownItem} ${
                        isSelected ? styles.dropdownItemActive : ''
                      }`}
                      onClick={() => handleSelectCity(item)}
                    >
                      <div className={styles.itemCityInfo}>
                        <span>{item.cityName}</span>
                        <span className={styles.itemRegionTag}>
                          ({item.regionName})
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <div className={styles.noResults}>Город не найден</div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={styles.bottomRow}>
        <span className={styles.chipsLabel}>Выберите город:</span>
        {activeChips.length > 0 ? (
          <div className={styles.chipsScrollArea}>
            {activeChips.map((city) => {
              const isActive =
                Boolean(selectedCity) &&
                city.name.toLowerCase() === selectedCity.toLowerCase();

              const badgeCount =
                isActive && stations.length > 0
                  ? stations.length
                  : (typeof city.stationCount === 'number' && city.stationCount > 0
                      ? city.stationCount
                      : getStationCountForCity(city.name, city.population));

              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => {
                    if (selectedRegionId) {
                      setSelectedRegion(selectedRegionId);
                    }
                    setSelectedCity(city.name);
                  }}
                  className={`${styles.cityChip} ${isActive ? styles.cityChipActive : ''}`}
                >
                  <span className={styles.cityNameText}>{city.name}</span>
                  {typeof badgeCount === 'number' && badgeCount > 0 && (
                    <span className={`${styles.cityBadge} ${isActive ? styles.cityBadgeActive : ''}`}>
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 py-1">
            <HelpCircle className="w-3.5 h-3.5 text-zinc-400" />
            <span>Выберите субъект на карте выше или найдите город через поиск</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegionCityBar;