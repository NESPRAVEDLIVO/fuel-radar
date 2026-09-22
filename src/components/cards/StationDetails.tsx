// src/components/cards/StationDetails.tsx
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { X, CheckCircle2, XCircle, MapPin, Star } from 'lucide-react';
import styles from './StationDetails.module.css';

export const StationDetails: React.FC = () => {
  const { selectedStationId, stations, setSelectedStation } = useFuelStore();

  const station = stations.find((s) => s.id === selectedStationId);

  const fuelLabels: Record<string, string> = {
    ai92: 'АИ-92',
    ai95: 'АИ-95',
    ai98: 'АИ-98',
    ai100: 'АИ-100',
    dt: 'Дизель (ДТ)',
    gas: 'Газ (LPG)',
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
                <span className={styles.brandBadge}>{station.brand}</span>
                <h3 className={styles.title}>{station.name}</h3>
                <div className={styles.addressRow}>
                  <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                  <span>
                    {station.address}, г. {station.city}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStation(null)}
                className={styles.closeBtn}
                title="Закрыть"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className={styles.metaRow}>
              <div className={styles.ratingBadge}>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{station.rating}</span>
                <span className={styles.reviewsCount}>
                  ({station.reviewsCount} отзывов)
                </span>
              </div>

              <div
                className={`${styles.statusBadge} ${
                  station.status === 'open'
                    ? styles.statusOpen
                    : styles.statusLimited
                }`}
              >
                {station.status === 'open' ? 'АЗС открыта' : 'Ограниченный режим'}
              </div>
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
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          В наличии
                        </span>
                      ) : (
                        <span className={styles.fuelUnavailableTag}>
                          <XCircle className="w-3 h-3 text-rose-500" />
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

            {/* Фирменная желтая кнопка Т-Банка */}
            <button
              type="button"
              className={styles.tbankCtaBtn}
              onClick={() => {
                const [lat, lon] = station.coordinates;
                window.open(`https://yandex.ru/maps/?rtext=~${lat},${lon}`, '_blank');
              }}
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