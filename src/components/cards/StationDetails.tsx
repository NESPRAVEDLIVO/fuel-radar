'use client';

import React from 'react';
import { useFuelStore } from '../../store/useFuelStore';
import { FuelType } from '../../types/fuel';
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

  if (!selectedStationId) return null;

  const station = stations.find((s) => s.id === selectedStationId);
  if (!station) return null;

  const hasAnyAvailable = station.fuels.some((f) => f.isAvailable);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center pointer-events-none p-0 md:p-4 bg-black/60 backdrop-blur-sm transition-all">
      {/* Контейнер карточки: шторка снизу на телефонах / модальное окно на ПК */}
      <div className="pointer-events-auto w-full md:max-w-lg bg-[#121316] border-t md:border border-zinc-800 rounded-t-3xl md:rounded-2xl shadow-2xl p-5 md:p-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
        {/* Индикатор смахивания для смартфонов */}
        <div className="w-12 h-1.5 bg-zinc-700 rounded-full mx-auto mb-4 md:hidden" />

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

        {/* Статус отпуска топлива на колонках */}
        <div className="my-4">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Кассовые цены на колонках:
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {station.fuels.map((fuel) => (
              <div
                key={fuel.type}
                className={`p-3 rounded-xl border flex flex-col justify-between ${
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
                      <AlertOctagon className="w-3 h-3" /> Out of fuel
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

        {/* Инфраструктура и сервисы */}
        <div className="border-t border-zinc-800 pt-3">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Удобства на станции:
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {station.amenities.is24Hours && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                <Clock className="w-3 h-3 text-sky-400" /> Круглосуточно
              </span>
            )}
            {station.amenities.paymentFromCar && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                <Smartphone className="w-3 h-3 text-emerald-400" /> Оплата из машины
              </span>
            )}
            {station.amenities.hasAttendant && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                <UserCheck className="w-3 h-3 text-amber-400" /> Заправщик
              </span>
            )}
            {station.amenities.isAutoStation && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                <Bot className="w-3 h-3 text-purple-400" /> Автоматическая АЗС
              </span>
            )}
            {station.amenities.cafe && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                <Coffee className="w-3 h-3 text-orange-400" /> Кафе
              </span>
            )}
          </div>
        </div>

        {/* Кнопка навигатора */}
        <div className="mt-5 pt-3 border-t border-zinc-800">
          <a
            href={`https://yandex.ru/maps/?pt=${station.coordinates[0]},${station.coordinates[1]}&z=16&l=map`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs md:text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span>Построить маршрут к АЗС</span>
          </a>
        </div>
      </div>
    </div>
  );
};