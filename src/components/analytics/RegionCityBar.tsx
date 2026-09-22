// src/components/analytics/RegionCityBar.tsx
'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { getCitiesForRegion, REGION_CITIES_MAP } from '@/data/citiesData';
import { MapPin, Search, X, Check, Building2, HelpCircle } from 'lucide-react';
import styles from './RegionCityBar.module.css';

interface SearchItem {
  cityName: string;
  regionId: string;
  regionName: string;
}

export const RegionCityBar: React.FC = () => {
  const {
    selectedRegionId,
    selectedCity,
    setSelectedCity,
    setSelectedRegion,
  } = useFuelStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Информация о выбранном субъекте (если ничего не выбрано — null)
  const currentRegion = selectedRegionId ? ALL_RUSSIA_REGIONS[selectedRegionId] : null;

  // Список городов для чипов
  const regionCities = useMemo(() => {
    if (!selectedRegionId || !currentRegion) return [];
    return getCitiesForRegion(selectedRegionId, currentRegion.city);
  }, [selectedRegionId, currentRegion]);

  // Общий пул городов для глобального поиска по РФ
  const allSearchableCities = useMemo<SearchItem[]>(() => {
    const list: SearchItem[] = [];
    Object.entries(REGION_CITIES_MAP).forEach(([regId, cities]) => {
      const regName = ALL_RUSSIA_REGIONS[regId]?.name || regId;
      cities.forEach((c) => {
        list.push({
          cityName: c.name,
          regionId: regId,
          regionName: regName,
        });
      });
    });
    return list;
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      if (regionCities.length > 0 && currentRegion) {
        return regionCities.map((c) => ({
          cityName: c.name,
          regionId: selectedRegionId,
          regionName: currentRegion.name,
        }));
      }
      return allSearchableCities.slice(0, 8);
    }

    return allSearchableCities
      .filter((item) => item.cityName.toLowerCase().includes(q))
      .slice(0, 10);
  }, [searchQuery, regionCities, selectedRegionId, currentRegion, allSearchableCities]);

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
    if (item.regionId !== selectedRegionId) {
      setSelectedRegion(item.regionId);
    }
    setSelectedCity(item.cityName);
    setSearchQuery('');
    setIsOpen(false);
  };

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.topRow}>
        {/* Индикатор текущего региона */}
        <div className={styles.regionInfo}>
          <div className={styles.regionIconWrap}>
            <MapPin className="w-5 h-5" />
          </div>
          <div className={styles.regionText}>
            <span className={styles.regionLabel}>Текущий регион РФ:</span>
            <div className={styles.regionTitleRow}>
              <h3 className={styles.regionName}>
                {currentRegion ? currentRegion.name : 'Регион не выбран'}
              </h3>
              {currentRegion && (
                <span className={styles.regionBadge}>{currentRegion.id}</span>
              )}
            </div>
          </div>
        </div>

        {/* Поле поиска города */}
        <div className={styles.searchWrapper}>
          <div className={styles.inputContainer}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              className={styles.input}
              placeholder={
                selectedCity
                  ? `Поиск города (выбран: ${selectedCity})...`
                  : 'Введите название города...'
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

          {/* Автодополнение */}
          {isOpen && (
            <div className={styles.dropdown}>
              {searchResults.length > 0 ? (
                searchResults.map((item) => {
                  const isSelected = item.cityName === selectedCity;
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
                        <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{item.cityName}</span>
                        <span className={styles.itemRegionTag}>
                          ({item.regionName})
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-500" />}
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

      {/* Быстрые чипы городов или подсказка */}
      <div className={styles.bottomRow}>
        <span className={styles.chipsLabel}>Города региона:</span>
        {regionCities.length > 0 ? (
          <div className={styles.chipsScrollArea}>
            {regionCities.map((city) => {
              const isActive = city.name === selectedCity;
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => setSelectedCity(city.name)}
                  className={`${styles.cityChip} ${isActive ? styles.cityChipActive : ''}`}
                >
                  {city.name}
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