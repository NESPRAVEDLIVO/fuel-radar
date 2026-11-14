// src/components/cards/StationDetails.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import { ALL_RUSSIA_REGIONS } from '@/data/allRegionsData';
import { BrandAvatar } from '@/components/ui/BrandAvatar';
import { X, Navigation } from 'lucide-react';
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
    sug: 'Пропан',
    kpg: 'Метан',
  };

  // Форматирование заголовка: бренд впереди, без кавычек (например: "Лукойл АЗС №202")
  const getFormattedTitle = (name: string, brand: string) => {
    const numberMatch = name.match(/№\s*\d+/);
    if (numberMatch) {
      return `${brand} АЗС ${numberMatch[0]}`;
    }
    // Безопасное удаление бренда из названия без динамического RegExp (защита от ReDoS и SyntaxError)
    let clean = name.replace(/«|»|"/g, '').replace(/^АЗС\s*/i, '').trim();
    if (brand && clean.toLowerCase().includes(brand.toLowerCase())) {
      const idx = clean.toLowerCase().indexOf(brand.toLowerCase());
      clean = (clean.slice(0, idx) + clean.slice(idx + brand.length)).trim();
    }
    return `${brand} АЗС ${clean}`.trim();
  };

  // Получение города и адреса
  const stationRegionId = station?.regionId || selectedRegionId;
  const regionData = stationRegionId ? ALL_RUSSIA_REGIONS[stationRegionId] : null;

  const rawCity = station?.city || selectedCity || '';

  const cleanCity = rawCity.replace(/^г\.\s*/i, '').trim();
  const regionName = regionData?.name || '';

  const escapedCity = cleanCity ? cleanCity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
  let cleanStreet = station?.address || '';
  if (escapedCity) {
    cleanStreet = cleanStreet
      .replace(new RegExp(`,?\\s*г\\.?\\s*${escapedCity}`, 'gi'), '')
      .replace(new RegExp(`г\\.?\\s*${escapedCity},?\\s*`, 'gi'), '');
  }
  cleanStreet = cleanStreet
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/,\s*,/g, ', ')
    .trim();

  const displayAddress = cleanCity
    ? (cleanStreet ? `г. ${cleanCity}, ${cleanStreet}` : `г. ${cleanCity}`)
    : (cleanStreet || 'Адрес не указан');

  // Дедупликация топлива (если есть 'sug', убираем дублирующий 'gas'):
  const hasSug = station?.fuels?.some((f) => f.type === 'sug');
  const displayFuels = (station?.fuels || []).filter((f) => {
    if (f.type === 'gas' && hasSug) return false;
    return true;
  });

  // Получение координат АЗС
  const [lat, lon] = station?.coordinates || [];
  const hasCoordinates =
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat !== 0 &&
    lon !== 0;

  // Резервный текстовый поисковый запрос (если вдруг нет координат)
  const mapSearchQuery = [station?.name || '', displayAddress, regionName]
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
              <div className={styles.headerLeft}>
                <BrandAvatar brand={station.brand} size={46} />
                <div className={styles.headerMeta}>
                  <h3 className={styles.title}>
                    {getFormattedTitle(station.name, station.brand)}
                  </h3>
                  <div className={styles.addressRow}>
                    <span>{displayAddress}</span>
                  </div>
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
              </div>

              <div className={styles.fuelsList}>
                {displayFuels.map((fuel) => (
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
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StationDetails;
