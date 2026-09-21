// src/app/page.tsx
'use client';

import React from 'react';
import { CrisisHeader } from '../components/analytics/Header';
import { RegionSelector } from '../components/analytics/RegionSelector';
import { MacroRegionCard } from '../components/analytics/MacroRegionCard';
import { useFuelStore } from '../store/useFuelStore';

export default function HomePage() {
  const { selectedCity, getFilteredStations } = useFuelStore();
  const filteredStations = getFilteredStations();

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col font-sans">
      {/* 1. Шапка мониторинга кризиса */}
      <CrisisHeader />

      {/* 2. Полоса выбора региона и города */}
      <RegionSelector />

      {/* 3. Основная рабочая область */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Карточка цен и ограничений выбранного региона */}
        <MacroRegionCard />

        {/* Блок под карту АЗС (следующий этап - ветка 03) */}
        <section className="bg-[#121316] border border-[#27272a] rounded-xl p-6 text-center">
          <div className="max-w-md mx-auto">
            <h3 className="text-base md:text-lg font-bold text-white mb-2">
              АЗС города {selectedCity} со 100% подтверждением бензина
            </h3>
            <p className="text-xs md:text-sm text-zinc-400 mb-4">
              В базе активно: {filteredStations.length} проверенных станций. В следующей ветке сюда подключится минималистичная карта Яндекс v3.
            </p>
            <div className="inline-block bg-[#18181b] border border-zinc-800 rounded-lg px-4 py-2 text-xs text-zinc-300 font-mono">
              Статус модуля: Готов к интеграции карты (ветка 03)
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}