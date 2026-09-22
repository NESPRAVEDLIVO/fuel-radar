// src/app/page.tsx
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CrisisHeader } from '@/components/analytics/Header';
import { RegionSelector } from '@/components/analytics/RegionSelector';
import { MacroRegionCard } from '@/components/analytics/MacroRegionCard';
import { MacroSvgMap } from '@/components/map/MacroSvgMap';
import { FuelFilterBar } from '@/components/filters/FuelFilterBar';
import { AmenitiesFilter } from '@/components/filters/AmenitiesFilter';
import { StationDetails } from '@/components/cards/StationDetails';
import { useFuelStore } from '@/store/useFuelStore';
import { MapPin, CheckCircle2, AlertOctagon } from 'lucide-react';

export default function HomePage() {
  const { selectedCity, getFilteredStations, setSelectedStation } = useFuelStore();
  const filteredStations = getFilteredStations();

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col font-sans">
      <CrisisHeader />
      <RegionSelector />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        <MacroRegionCard />
        <MacroSvgMap />

        {/* Панель фильтров города */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Проверенные АЗС города {selectedCity}</span>[cite: 17, 19]
            </h3>
            <span className="text-xs text-zinc-400">
              Найдено станций: <strong className="text-white">{filteredStations.length}</strong>
            </span>
          </div>

          <FuelFilterBar />
          <AmenitiesFilter />
        </section>

        {/* Сетка карточек заправок с каскадной анимацией */}
        <motion.section
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredStations.map((station) => {
              const hasFuel = station.fuels.some((f) => f.isAvailable);

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.2 }}
                  key={station.id}
                  onClick={() => setSelectedStation(station.id)}
                  className="cursor-pointer bg-[#121316] border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 transition-all hover:bg-[#18181b] active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700">
                        {station.brand}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5">{station.address}</h4>
                    </div>
                    {hasFuel ? (
                      <span className="shrink-0 flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" /> Есть
                      </span>
                    ) : (
                      <span className="shrink-0 flex items-center gap-1 text-[10px] text-zinc-400 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded line-through">
                        <AlertOctagon className="w-3 h-3 text-red-400" /> Out of fuel[cite: 19]
                      </span>
                    )}
                  </div>

                  {/* Ценники колонок */}
                  <div className="mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5">
                    {station.fuels.map((fuel) => (
                      <div
                        key={fuel.type}
                        className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                          fuel.isAvailable
                            ? 'bg-zinc-900 border border-zinc-800 text-zinc-300'
                            : 'bg-zinc-900/40 border border-zinc-800 text-zinc-600 line-through'
                        }`}
                      >
                        <span className="text-zinc-500 uppercase mr-1">{fuel.type}:</span>
                        <span>{fuel.price.toFixed(2)} ₽</span>[cite: 17]
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.section>
      </main>

      <StationDetails />
    </div>
  );
}