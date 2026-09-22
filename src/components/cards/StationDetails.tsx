// src/components/cards/StationDetails.tsx
'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { X } from 'lucide-react';
import styles from './StationDetails.module.css';

export const StationDetails: React.FC = () => {
  const {
    selectedStationId,
    stations,
    setSelectedStation,
    selectedCity,
    selectedRegionId,
  } = useFuelStore();

  const station = stations.find((s) => s.id === selectedStationId);

  // Закрытие шторки по клавише Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedStation(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelectedStation]);

  const fuelLabels: Record<string, string> = {
    ai92: 'АИ-92',
    ai95: 'АИ-95',
    ai98: 'АИ-98',
    ai100: 'АИ-100',
    dt: 'Дизель (ДТ)',
    gas: 'Газ (LPG)',
  };

  // Форматирование заголовка: бренд впереди, без кавычек (например: "Лукойл АЗС №202")
  const getFormattedTitle = (name: string, brand: string) => {
    const numberMatch = name.match(/№\s*\d+/);
    if (numberMatch) {
      return `${brand} АЗС ${numberMatch[0]}`;
    }
    const clean = name
      .replace(/«|»|"/g, '')
      .replace(/^АЗС\s*/i, '')
      .replace(new RegExp(brand, 'i'), '')
      .trim();
    return `${brand} АЗС ${clean}`.trim();
  };

  // 1. ЖЕЛЕЗОБЕТОННОЕ ПОЛУЧЕНИЕ ГОРОДА ИЗ ВСЕХ СЛОЕВ МОКОВ:
  // станция -> текущий фильтр -> субъект станции -> текущий субъект карты
  const stationRegionId = station?.regionId || selectedRegionId;
  const regionData = stationRegionId ? ALL_RUSSIA_REGIONS[stationRegionId] : null;

  const rawCity =
    station?.city ||
    selectedCity ||
    regionData?.city ||
    '';

  const cleanCity = rawCity.replace(/^г\.\s*/i, '').trim();
  const regionName = regionData?.name || '';

  // Очищаем улицу от возможных случайных повторов города в строке
  let cleanStreet = (station?.address || '').trim();
  if (cleanCity) {
    cleanStreet = cleanStreet
      .replace(new RegExp(`,?\\s*г\\.?\\s*${cleanCity}`, 'gi'), '')
      .replace(new RegExp(`г\\.?\\s*${cleanCity},?\\s*`, 'gi'), '')
      .trim();
  }

  // Адрес для верхушки карточки (например: "г. Красноярск, Северное шоссе, 5Гс23")
  const displayAddress = cleanCity
    ? `г. ${cleanCity}, ${cleanStreet}`
    : cleanStreet;

  // 2. ПОСТРОЕНИЕ МАРШРУТА В ЯНДЕКС КАРТЫ
  const handleNavigate = () => {
    if (!station) return;

    // В точку Б отдаем полную геолокацию с субъектом и городом:
    // "Красноярский край, г. Красноярск, Северное шоссе 5Гс23"
    const destinationParts = [
      regionName,
      cleanCity ? `г. ${cleanCity}` : '',
      cleanStreet.replace(/,/g, ' '),
    ].filter(Boolean);

    const fullDestinationQuery = destinationParts.join(' ').replace(/\s+/g, ' ').trim();

    // rtext=~{destination}: точка А берется из GPS устройства, точка Б фиксируется жестко
    const yandexMapsUrl = `https://yandex.ru/maps/?rtext=~${encodeURIComponent(fullDestinationQuery)}&rtt=auto`;
    window.open(yandexMapsUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {station && (
        <div className={styles.overlay} onClick={() => setSelectedStation(null)}>
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className={styles.drawer}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.header}>
              <div>
                <h3 className={styles.title}>
                  {getFormattedTitle(station.name, station.brand)}
                </h3>
                <div className={styles.addressRow}>
                  <span>{displayAddress}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStation(null)}
                className={styles.closeBtn}
                title="Закрыть (ESC)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Цены и наличие топлива</h4>
              <div className={styles.fuelsList}>
                {station.fuels.map((fuel) => (
                  <div
                    key={fuel.type}
                    className={`${styles.fuelItem} ${
                      !fuel.isAvailable ? styles.fuelItemDisabled : ''
                    }`}
                  >
                    <div className={styles.fuelInfo}>
                      <span className={styles.fuelName}>
                        {fuelLabels[fuel.type] || fuel.type.toUpperCase()}
                      </span>
                      {fuel.isAvailable ? (
                        <span className={styles.fuelAvailableTag}>
                          В наличии
                        </span>
                      ) : (
                        <span className={styles.fuelUnavailableTag}>
                          Нет данных
                        </span>
                      )}
                    </div>

                    <div className={styles.fuelPrice}>
                      {fuel.isAvailable ? `${fuel.price.toFixed(2)} ₽` : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={styles.tbankCtaBtn}
              onClick={handleNavigate}
            >
              <span>Построить маршрут</span>
              <span className={styles.tbankCtaSub}>Открыть в навигаторе</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StationDetails;