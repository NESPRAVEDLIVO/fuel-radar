// src/components/cards/StationDetails.tsx
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFuelStore } from '@/store/useFuelStore';
import { FuelType } from '@/types/fuel';
import { X, MapPin, Star, Clock, Smartphone, UserCheck, Bot, Coffee, CheckCircle2, AlertOctagon, Navigation } from 'lucide-react';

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
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          {/* Полупрозрачная подложка с мягким затуханием */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedStation(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
          />

          {/* Анимированный контейнер: шторка снизу с жестом свайпа для телефонов */}
          <motion.div
            initial={{ y: '100%', opacity: 0.5, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '100%', opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              // Если водитель смахнул шторку вниз более чем на 100px — закрываем
              if (info.offset.y > 100) setSelectedStation(null);
            }}
            className="relative z-10 w-full md:max-w-lg bg-[#121316] border-t md:border border-zinc-800 rounded-t-3xl md:rounded-2xl shadow-2xl p-5 md:p-6 max-h-[85vh] overflow-y-auto"
          >
            {/* Полоска-ручка свайпа для смартфонов */}
            <div className="w-12 h-1.5 bg-zinc-700/80 rounded-full mx-auto mb-4 md:hidden cursor-grab active:cursor-grabbing" />

            {/* Шапка карточки */}
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-100 border border-zinc-700">
                    {station.brand}
                  </span>
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{station.rating.toFixed(1)}</span>
                    <span className="text-zinc-500 font-normal">({station.reviewsCount} отзывов)</span>
                  </div>
                </div>
                <h3 className="text-base md:text-lg font-bold text-white mt-1.5 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <span>{station.address}</span>
                </h3>
              </div>

              <button
                onClick={() => setSelectedStation(null)}
                className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Таблица кассовых цен колонок */}
            <div className="my-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Кассовые цены на колонках:
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {station.fuels.map((fuel) => (
                  <div
                    key={fuel.type}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition-colors ${
                      fuel.isAvailable
                        ? 'bg-[#18181b] border-zinc-800'
                        : 'bg-zinc-900/40 border-zinc-800/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-zinc-400 font-medium">{fuelLabels[fuel.type] || fuel.type}</span>
                      {fuel.isAvailable ? (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> В наличии
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] text-red-400 font-semibold line-through">
                          <AlertOctagon className="w-3 h-3" /> Out of fuel[cite: 19]
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-base font-bold text-white">
                      {fuel.price.toFixed(2)} ₽
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Услуги на АЗС */}
            <div className="border-t border-zinc-800 pt-3">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Удобства на станции:
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {station.amenities.is24Hours && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                    <Clock className="w-3 h-3 text-sky-400" /> Круглосуточно[cite: 17, 19]
                  </span>
                )}
                {station.amenities.paymentFromCar && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                    <Smartphone className="w-3 h-3 text-emerald-400" /> Оплата из машины[cite: 17, 19]
                  </span>
                )}
                {station.amenities.hasAttendant && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                    <UserCheck className="w-3 h-3 text-amber-400" /> Заправщик[cite: 17]
                  </span>
                )}
                {station.amenities.isAutoStation && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                    <Bot className="w-3 h-3 text-purple-400" /> Автоматическая АЗС[cite: 17]
                  </span>
                )}
                {station.amenities.cafe && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                    <Coffee className="w-3 h-3 text-orange-400" /> Кафе[cite: 19]
                  </span>
                )}
              </div>
            </div>

            {/* Навигатор */}
            <div className="mt-5 pt-3 border-t border-zinc-800">
              <a
                href={`https://yandex.ru/maps/?pt=${station.coordinates[0]},${station.coordinates[1]}&z=16&l=map`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs md:text-sm font-semibold py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-950/40 active:scale-[0.99]"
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