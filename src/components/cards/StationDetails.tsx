// src/components/cards/StationDetails.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { X, Navigation, ShieldCheck } from 'lucide-react';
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

  // Определение мобильного экрана (< 768px)
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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

  const fuelLabels: Record<FuelType, string> = {
    ai92: 'АИ-92',
    ai95: 'АИ-95',
    ai98: 'АИ-98',
    ai100: 'АИ-100',
    dt: 'Дизель (ДТ)',
    gas: 'Газ',
    sug: 'СУГ',
    kpg: 'КПГ',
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

  if (!station) return null;

  // Получение города и адреса
  const stationRegionId = station?.regionId || selectedRegionId;
  const regionData = stationRegionId ? ALL_RUSSIA_REGIONS[stationRegionId] : null;

  const rawCity = station.city || selectedCity || '';

  const cleanCity = rawCity.replace(/^г\.\s*/i, '').trim();
  const regionName = regionData?.name || '';

  let cleanStreet = (station?.address || '').trim();
  if (cleanCity) {
    cleanStreet = cleanStreet
      .replace(new RegExp(`,?\\s*г\\.?\\s*${cleanCity}`, 'gi'), '')
      .replace(new RegExp(`г\\.?\\s*${cleanCity},?\\s*`, 'gi'), '')
      .trim();
  }

  const displayAddress = cleanCity
    ? `г. ${cleanCity}, ${cleanStreet}`
    : cleanStreet;

  // Получение координат АЗС
  const [lat, lon] = station.coordinates || [];
  const hasCoordinates =
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat !== 0 &&
    lon !== 0;

  // Резервный текстовый поисковый запрос (если вдруг нет координат)
  const mapSearchQuery = [station.name, displayAddress, regionName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
  const hasSearchQuery = mapSearchQuery.length > 0;

  // Построение маршрута в Яндекс Карты / Навигатор
  const handleOpenYandexRoute = () => {
    if (!hasCoordinates && !hasSearchQuery) return;

    // Автомобильный маршрут от текущего положения (~) до точки АЗС
    const webUrl = hasCoordinates
      ? `https://yandex.ru/maps/?rtext=~${lat}%2C${lon}&rtt=auto`
      : `https://yandex.ru/maps/?text=${encodeURIComponent(mapSearchQuery)}`;

    if (isMobile && hasCoordinates) {
      // Deeplink для мобильного приложения Яндекс Карты / Навигатор
      const appUrl = `yandexmaps://build_route_on_map?lat_to=${lat}&lon_to=${lon}`;

      const timer = window.setTimeout(() => {
        window.open(webUrl, '_blank', 'noopener,noreferrer');
      }, 1000);

      const onVisibilityChange = () => {
        if (document.hidden) {
          window.clearTimeout(timer);
          document.removeEventListener('visibilitychange', onVisibilityChange);
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      window.location.href = appUrl;
    } else {
      window.open(webUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Построение маршрута в 2ГИС
  const handleOpen2GisRoute = () => {
    if (!hasCoordinates && !hasSearchQuery) return;

    // В 2ГИС координаты передаются в формате lon,lat
    const webUrl = hasCoordinates
      ? `https://2gis.ru/routeSearch/rsType/car/to/${lon}%2C${lat}`
      : `https://2gis.ru/search/${encodeURIComponent(mapSearchQuery)}`;

    if (isMobile && hasCoordinates) {
      // Deeplink для мобильного приложения 2ГИС
      const appUrl = `dgis://2gis.ru/routeSearch/rsType/car/to/${lon}%2C${lat}`;

      const timer = window.setTimeout(() => {
        window.open(webUrl, '_blank', 'noopener,noreferrer');
      }, 1000);

      const onVisibilityChange = () => {
        if (document.hidden) {
          window.clearTimeout(timer);
          document.removeEventListener('visibilitychange', onVisibilityChange);
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      window.location.href = appUrl;
    } else {
      window.open(webUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Обработка свайпа вниз на смартфонах
  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 450) {
      setSelectedStation(null);
    }
  };

  // Анимационные варианты для десктопа (справа) и мобилок (снизу)
  const motionVariants = isMobile
    ? {
        initial: { y: '100%', opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { y: '100%', opacity: 0 },
      }
    : {
        initial: { x: '100%', opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '100%', opacity: 0 },
      };

  return (
    <AnimatePresence>
      {station && (
        <div className={styles.overlay} onClick={() => setSelectedStation(null)}>
          <motion.div
            variants={motionVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            drag={isMobile ? 'y' : false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
            className={styles.drawer}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Полоса драг-хэндла (видна только на мобильных экранах) */}
            <div className={styles.dragHandleBar}>
              <div className={styles.dragHandle} />
            </div>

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
              <div className={styles.sectionHeaderRow}>
                <h4 className={styles.sectionTitle}>Цены и наличие топлива</h4>
                <div
                  className={styles.priceSourceBadge}
                  title="Цены сформированы на основе официального биржевого индекса ОМТ региона с учётом спреда сети"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Индекс ОМТ региона</span>
                </div>
              </div>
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

            <div className={styles.footer}>
              <div className={styles.routeButtonsRow}>
                <button
                  type="button"
                  className={styles.routeBtn}
                  onClick={handleOpenYandexRoute}
                  disabled={!hasCoordinates && !hasSearchQuery}
                  aria-label={`Построить маршрут к ${station.name} в Яндекс Картах`}
                >
                  <Navigation className="w-4 h-4" />
                  <span>Яндекс Карты</span>
                </button>
                <button
                  type="button"
                  className={styles.twoGisBtn}
                  onClick={handleOpen2GisRoute}
                  disabled={!hasCoordinates && !hasSearchQuery}
                  aria-label={`Построить маршрут к ${station.name} в 2ГИС`}
                >
                  <span>2ГИС</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StationDetails;
