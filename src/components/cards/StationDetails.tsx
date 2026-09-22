'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import {
  X,
  MapPin,
  Star,
  Clock,
  Smartphone,
  UserCheck,
  Bot,
  Coffee,
  CheckCircle2,
  AlertOctagon,
  Navigation,
} from 'lucide-react';
import styles from './StationDetails.module.css';

const fuelLabels: Record<FuelType, string> = {
  ai92: 'АИ-92',
  ai95: 'АИ-95',
  ai98: 'АИ-98',
  ai100: 'АИ-100',
  dt: 'Дизель (ДТ)',
  gas: 'Газ (LPG)',
};

export const StationDetails: React.FC = () => {
  const { stations, selectedStationId, setSelectedStation } = useFuelStore();

  const station = stations.find((s) => s.id === selectedStationId);

  return (
    <AnimatePresence>
      {station && (
        <div className={styles.portal}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedStation(null)}
            className={styles.backdrop}
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.5, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '100%', opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100) setSelectedStation(null);
            }}
            className={styles.modal}
          >
            <div className={styles.dragHandle} />

            <div className={styles.header}>
              <div>
                <div className={styles.metaRow}>
                  <span className={styles.brandBadge}>{station.brand}</span>
                  <div className={styles.rating}>
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{station.rating.toFixed(1)}</span>
                    <span className={styles.reviewsCount}>
                      ({station.reviewsCount} отзывов)
                    </span>
                  </div>
                </div>
                <h3 className={styles.address}>
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <span>{station.address}</span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStation(null)}
                className={styles.closeBtn}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={styles.sectionBlock}>
              <div className={styles.sectionLabel}>Кассовые цены на колонках:</div>
              <div className={styles.fuelGrid}>
                {station.fuels.map((fuel) => (
                  <div
                    key={fuel.type}
                    className={`${styles.fuelCard} ${
                      !fuel.isAvailable ? styles.fuelCardUnavailable : ''
                    }`}
                  >
                    <div className={styles.fuelCardTop}>
                      <span className={styles.fuelName}>
                        {fuelLabels[fuel.type] || fuel.type}
                      </span>
                      {fuel.isAvailable ? (
                        <span className={styles.statusAvailableMini}>
                          <CheckCircle2 className="w-3 h-3" /> В наличии
                        </span>
                      ) : (
                        <span className={styles.statusUnavailableMini}>
                          <AlertOctagon className="w-3 h-3" /> Out of fuel
                        </span>
                      )}
                    </div>
                    <div className={styles.priceValue}>
                      {fuel.price.toFixed(2)} ₽
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.amenitiesWrap}>
              <div className={styles.sectionLabel}>Удобства на станции:</div>
              <div className={styles.amenitiesList}>
                {station.amenities.is24Hours && (
                  <span className={styles.amenityTag}>
                    <Clock className="w-3 h-3 text-sky-400" /> Круглосуточно
                  </span>
                )}
                {station.amenities.paymentFromCar && (
                  <span className={styles.amenityTag}>
                    <Smartphone className="w-3 h-3 text-emerald-400" /> Оплата из машины
                  </span>
                )}
                {station.amenities.hasAttendant && (
                  <span className={styles.amenityTag}>
                    <UserCheck className="w-3 h-3 text-amber-400" /> Заправщик
                  </span>
                )}
                {station.amenities.isAutoStation && (
                  <span className={styles.amenityTag}>
                    <Bot className="w-3 h-3 text-purple-400" /> Автоматическая АЗС
                  </span>
                )}
                {station.amenities.cafe && (
                  <span className={styles.amenityTag}>
                    <Coffee className="w-3 h-3 text-orange-400" /> Кафе
                  </span>
                )}
              </div>
            </div>

            <div className={styles.footerWrap}>
              <a
                href={`https://yandex.ru/maps/?pt=${station.coordinates[0]},${station.coordinates[1]}&z=16&l=map`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.routeBtn}
              >
                <Navigation className="w-4 h-4" />
                <span>Построить маршрут к АЗС</span>
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};