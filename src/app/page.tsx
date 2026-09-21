// src/app/page.tsx
'use client';

import React from 'react';
import { CrisisHeader } from '../components/analytics/Header';
import { RegionSelector } from '../components/analytics/RegionSelector';
import { MacroRegionCard } from '../components/analytics/MacroRegionCard';
import { MacroSvgMap } from '../components/map/MacroSvgMap';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col font-sans">
      {/* 1. Верхняя информационная плашка кризиса */}
      <CrisisHeader />

      {/* 2. Полоса выбора региона и города */}
      <RegionSelector />

      {/* 3. Основная рабочая область */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {/* Карточка розничных цен ОМТ выбранного региона */}
        <MacroRegionCard />

        {/* Интерактивная векторная карта 89 субъектов РФ */}
        <MacroSvgMap />
      </main>
    </div>
  );
}